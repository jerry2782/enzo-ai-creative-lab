const cors = {
  "Access-Control-Allow-Origin": "https://jerry2782.github.io",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json",
};
const reply = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: cors });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const url = Deno.env.get("SUPABASE_URL");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    const server = Deno.env.get("MIDTRANS_SERVER_KEY");
    const production = Deno.env.get("MIDTRANS_IS_PRODUCTION") === "true";
    if (!url || !service || !server) return reply({ error: "Layanan pembayaran belum dikonfigurasi." }, 503);

    const body = await req.json();
    const name = String(body.full_name ?? "").trim().replace(/\s+/g, " ");
    const email = String(body.email ?? "").trim().toLowerCase();
    const phone = String(body.phone ?? "").trim();
    if (name.length < 2 || name.length > 120 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        phone.replace(/\D/g, "").length < 8 || phone.length > 30) {
      return reply({ error: "Periksa kembali nama, email, dan nomor HP." }, 400);
    }

    const selected = body.package;
    if (selected !== undefined &&
        ((selected !== "normal" && selected !== "promo") ||
         !Number.isSafeInteger(body.expected_amount) || body.expected_amount < 1 || body.expected_amount > 2147483647)) {
      return reply({ error: "Pilihan paket atau harga tidak valid." }, 400);
    }
    const reserve = selected === undefined ? "reserve_enzo_guest_order" : "reserve_enzo_guest_order_for_package";
    const orderNumber = "ENZO-" + Date.now() + "-" + crypto.randomUUID().slice(0, 8);
    const rpc = await fetch(url + "/rest/v1/rpc/" + reserve, {
      method: "POST",
      headers: { apikey: service, "Content-Type": "application/json" },
      body: JSON.stringify({
        p_order_number: orderNumber,
        p_full_name: name,
        p_email: email,
        p_phone: phone,
        ...(selected === undefined ? {} : { p_package: selected, p_expected_amount: body.expected_amount }),
      }),
    });
    const order = await rpc.json();
    if (!rpc.ok || !order?.amount) {
      if (order?.message === "promo_unavailable") {
        return reply({ error: "Promo sudah habis atau berakhir. Silakan pilih Paket Normal." }, 409);
      }
      if (order?.message === "price_changed") {
        return reply({ error: "Harga paket baru saja berubah. Periksa harga terbaru sebelum melanjutkan." }, 409);
      }
      console.error("Guest order reservation failed:", rpc.status, order);
      return reply({ error: "Pesanan belum dapat dibuat. Pastikan email belum memiliki Lifetime Access." }, 409);
    }

    const endpoint = production
      ? "https://app.midtrans.com/snap/v1/transactions"
      : "https://app.sandbox.midtrans.com/snap/v1/transactions";
    const paymentResponse = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: "Basic " + btoa(server + ":"),
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        transaction_details: { order_id: orderNumber, gross_amount: Number(order.amount) },
        customer_details: { first_name: name, email, phone },
        callbacks: { finish: "https://jerry2782.github.io/enzo-ai-creative-lab/?payment=finish" },
      }),
    });
    const payment = await paymentResponse.json();
    if (!paymentResponse.ok || !payment.redirect_url) {
      await fetch(url + "/rest/v1/rpc/expire_enzo_order", {
        method: "POST",
        headers: { apikey: service, Authorization: "Bearer " + service, "Content-Type": "application/json" },
        body: JSON.stringify({ p_order_number: orderNumber }),
      });
      console.error("Midtrans Snap rejected order:", payment.status_message ?? paymentResponse.status);
      return reply({ error: "Gerbang pembayaran belum dapat membuat transaksi." }, 502);
    }
    return reply({ success: true, order_number: orderNumber, amount: Number(order.amount), redirect_url: payment.redirect_url });
  } catch (error) {
    console.error("Public checkout error:", error instanceof Error ? error.message : "unknown");
    return reply({ error: "Checkout belum berhasil. Silakan coba kembali." }, 500);
  }
});