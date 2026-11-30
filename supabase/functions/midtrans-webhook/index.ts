import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "https://jerry2782.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function sha512Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-512", bytes);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const serverKey = Deno.env.get("MIDTRANS_SERVER_KEY");
    const isProduction = Deno.env.get("MIDTRANS_IS_PRODUCTION") === "true";

    if (!supabaseUrl || !serviceRoleKey || !serverKey) {
      console.error("Missing required Supabase or Midtrans environment secret.");
      return json({ error: "Payment service is not configured" }, 500);
    }

    const notification = await req.json();
    const orderId = String(notification.order_id ?? "");
    const statusCode = String(notification.status_code ?? "");
    const grossAmount = String(notification.gross_amount ?? "");
    const signature = String(notification.signature_key ?? "");

    if (!orderId || !statusCode || !grossAmount || !signature) {
      return json({ error: "Invalid notification payload" }, 400);
    }

    // Verify Midtrans notification signature before trusting any supplied fields.
    const expectedSignature = await sha512Hex(orderId + statusCode + grossAmount + serverKey);
    if (!constantTimeEqual(expectedSignature, signature.toLowerCase())) {
      return json({ error: "Invalid notification signature" }, 401);
    }

    const baseUrl = isProduction
      ? "https://api.midtrans.com"
      : "https://api.sandbox.midtrans.com";
    const auth = btoa(serverKey + ":");
    const statusResponse = await fetch(
      `${baseUrl}/v2/${encodeURIComponent(orderId)}/status`,
      { headers: { Authorization: `Basic ${auth}`, Accept: "application/json" } },
    );

    if (!statusResponse.ok) {
      console.error("Midtrans status lookup failed:", statusResponse.status);
      return json({ error: "Could not verify transaction with Midtrans" }, 502);
    }

    const transaction = await statusResponse.json();
    if (String(transaction.order_id ?? "") !== orderId) {
      return json({ error: "Order ID mismatch" }, 400);
    }
    if (String(transaction.gross_amount ?? "") !== grossAmount) {
      return json({ error: "Amount mismatch between notification and Midtrans status" }, 400);
    }
    if (String(transaction.currency ?? "IDR") !== "IDR") {
      return json({ error: "Unsupported currency" }, 400);
    }

    const paymentStatus = String(transaction.transaction_status ?? "");
    if (paymentStatus !== "settlement" && paymentStatus !== "capture") {
      // Pending/failed/expired notifications do not grant membership.
      return json({ received: true, activated: false, transaction_status: paymentStatus });
    }
    if (paymentStatus === "capture" && transaction.fraud_status !== "accept") {
      return json({ received: true, activated: false, reason: "Capture is not accepted by fraud check" });
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    // Compare the verified Midtrans amount against the server-side order record.
    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("order_number, amount, status")
      .eq("order_number", orderId)
      .maybeSingle();

    if (orderError) {
      console.error("Order lookup failed:", orderError.message);
      return json({ error: "Could not verify local order" }, 500);
    }
    if (!order) return json({ error: "Order not found" }, 404);
    if (Number(order.amount) !== Number(transaction.gross_amount)) {
      return json({ error: "Local order amount does not match Midtrans amount" }, 400);
    }

    const transactionId = String(transaction.transaction_id ?? "");
    if (!transactionId) return json({ error: "Missing Midtrans transaction ID" }, 400);

    const { data: confirmation, error: confirmError } = await supabase.rpc(
      "confirm_enzo_payment",
      {
        p_order_number: orderId,
        p_transaction_id: transactionId,
        p_payment_status: paymentStatus,
        p_notification: transaction,
      },
    );

    if (confirmError) {
      console.error("Payment confirmation RPC failed:", confirmError.message);
      return json({ error: "Payment verified but membership activation needs reconciliation" }, 500);
    }

    return json({
      received: true,
      verified: true,
      activated: true,
      order_id: orderId,
      transaction_status: paymentStatus,
      confirmation,
    });
  } catch (error) {
    console.error("Webhook processing error:", error);
    return json({ error: "Unexpected webhook processing error" }, 500);
  }
});
