// ENZO AI CREATIVE LAB — Supabase email authentication
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL = 'https://uyfypvngokhfkactdslh.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_N2Csy00g7Pm9hf4lPIhiUQ_uvO09oYa';
const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const profileButton = document.querySelector('.profile');
const topActions = document.querySelector('.top-actions');

const modal = document.createElement('div');
modal.className = 'auth-overlay';
modal.hidden = true;
modal.innerHTML = `
  <section class="auth-panel" role="dialog" aria-modal="true" aria-labelledby="authTitle">
    <button class="auth-close" type="button" aria-label="Tutup">×</button>
    <div class="auth-kicker">ENZO AI CREATIVE LAB</div>
    <h2 id="authTitle">Akun Kreator</h2>
    <p class="auth-intro">Daftar atau masuk menggunakan email untuk menyiapkan akun ENZO kamu.</p>
    <div class="auth-tabs">
      <button type="button" class="auth-tab active" data-mode="login">Masuk</button>
      <button type="button" class="auth-tab" data-mode="register">Daftar</button>
    </div>
    <form class="auth-form">
      <label class="auth-name">Nama lengkap<input name="full_name" autocomplete="name" required minlength="2" placeholder="Nama lengkap"></label>
      <label>Nomor HP<input name="phone" type="tel" autocomplete="tel" required placeholder="08xxxxxxxxxx"></label>
      <label>Email<input name="email" type="email" autocomplete="email" required placeholder="nama@email.com"></label>
      <label>Password<input name="password" type="password" autocomplete="current-password" minlength="8" required placeholder="Minimal 8 karakter"></label>
      <button class="auth-submit" type="submit">Masuk</button>
    </form>
    <div class="auth-message" role="status" aria-live="polite"></div>
    <div class="auth-account" hidden></div>
    <button class="auth-signout" type="button" hidden>Keluar dari akun</button>
    <p class="auth-footnote">Pendaftaran akun belum mengaktifkan Membership Lifetime. Akses berbayar baru diberikan setelah pembayaran diverifikasi.</p>
  </section>`;
document.body.append(modal);

const form = modal.querySelector('.auth-form');
const message = modal.querySelector('.auth-message');
const nameField = modal.querySelector('.auth-name');
const submit = modal.querySelector('.auth-submit');
const account = modal.querySelector('.auth-account');
const signout = modal.querySelector('.auth-signout');
const adminLink = document.createElement('a');
adminLink.href = 'admin.html';
adminLink.textContent = 'Buka Admin Panel';
adminLink.className = 'auth-signout';
adminLink.style.cssText = 'display:block;width:100%;box-sizing:border-box;margin:12px 0 0;padding:13px 14px;text-align:center;text-decoration:none;border-radius:8px;background:#2868cf;color:#fff;font-weight:700;line-height:1.4;position:static;';
adminLink.hidden = true;
account.insertAdjacentElement('afterend', adminLink);
let mode = 'login';
let pendingCheckoutAfterAuth = false;

function showMessage(text, kind = '') {
  message.textContent = text;
  message.dataset.kind = kind;
}
function openModal() {
  modal.hidden = false;
  document.body.classList.add('auth-open');
  showMessage('');
}
function closeModal() {
  modal.hidden = true;
  document.body.classList.remove('auth-open');
}
function setMode(nextMode) {
  mode = nextMode;
  modal.querySelectorAll('.auth-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.mode === mode));
  nameField.hidden = false;
  form.elements.password.autocomplete = mode === 'register' ? 'new-password' : 'current-password';
  submit.textContent = mode === 'register' ? 'Buat akun' : 'Masuk';
  showMessage('');
}
modal.querySelector('.auth-close').addEventListener('click', closeModal);
modal.addEventListener('click', event => { if (event.target === modal) closeModal(); });
modal.querySelectorAll('.auth-tab').forEach(tab => tab.addEventListener('click', () => setMode(tab.dataset.mode)));
profileButton?.addEventListener('click', openModal);

// Start a Lifetime checkout through the authenticated Supabase Edge Function.
const purchaseButton = document.querySelector('#purchaseLifetime');

async function startLifetimeCheckout() {
  if (!purchaseButton) {
    showMessage('Akun berhasil masuk. Silakan kembali ke halaman paket untuk melanjutkan pembayaran.', 'success');
    closeModal();
    return;
  }

  purchaseButton.disabled = true;
  const originalText = purchaseButton.textContent;
  purchaseButton.textContent = 'Menyiapkan pembayaran…';
  closeModal();

  try {
    const { data, error } = await supabase.functions.invoke('create-payment', { body: {} });
    if (error) throw error;
    if (!data?.success || !data?.redirect_url) {
      throw new Error(data?.error || 'Tautan pembayaran belum tersedia.');
    }
    window.location.assign(data.redirect_url);
  } catch (error) {
    openModal();
    showMessage(error.message || 'Gagal menyiapkan pembayaran. Silakan coba lagi.', 'error');
    purchaseButton.disabled = false;
    purchaseButton.textContent = originalText;
  }
}

purchaseButton?.addEventListener('click', async () => {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    pendingCheckoutAfterAuth = true;
    openModal();
    showMessage('Silakan masuk atau daftar. Setelah berhasil, kamu akan langsung diarahkan ke pembayaran.', 'info');
    return;
  }
  await startLifetimeCheckout();
});

form.addEventListener('submit', async event => {
  event.preventDefault();
  submit.disabled = true;
  showMessage('Memproses akun…');
  const email = form.elements.email.value.trim();
  const password = form.elements.password.value;
  const fullName = form.elements.full_name.value.trim();
  const phone = form.elements.phone.value.trim();
  if (fullName.length < 2) { showMessage('Isi nama lengkap terlebih dahulu.', 'error'); submit.disabled = false; return; }
  if (phone.replace(/\\D/g, '').length < 8) { showMessage('Masukkan nomor HP yang valid.', 'error'); submit.disabled = false; return; }
  try {
    if (mode === 'register') {
      const { data, error } = await supabase.auth.signUp({
        email, password,
        options: { data: { full_name: fullName, phone } }
      });
      if (error) throw error;
      if (data.session) {
        showMessage('Akun berhasil dibuat. Mengarahkan ke pembayaran…', 'success');
      } else {
        pendingCheckoutAfterAuth = false;
        showMessage('Pendaftaran diterima. Periksa email untuk konfirmasi akun. Setelah konfirmasi, masuk kembali untuk melanjutkan pembayaran.', 'success');
        return;
      }
    } else {
      const { data: loginData, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      const { error: profileUpdateError } = await supabase.from('profiles').upsert({ id: loginData.user.id, full_name: fullName, phone }, { onConflict: 'id' });
      if (profileUpdateError) throw profileUpdateError;
      showMessage('Berhasil masuk. Mengarahkan ke pembayaran…', 'success');
    }
    await refreshAccount();

    // Admin accounts go straight to the Admin Panel after successful login.
    if (mode === 'login') {
      const { data: { user: signedInUser } } = await supabase.auth.getUser();
      if (signedInUser) {
        const { data: signedInProfile, error: profileCheckError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', signedInUser.id)
          .maybeSingle();
        if (!profileCheckError && signedInProfile?.role === 'admin') {
          window.location.assign('admin.html');
          return;
        }
      }
    }

    if (pendingCheckoutAfterAuth) {
      pendingCheckoutAfterAuth = false;
      await startLifetimeCheckout();
    } else {
      closeModal();
    }
  } catch (error) {
    showMessage(error.message || 'Terjadi kesalahan. Coba lagi.', 'error');
  } finally {
    submit.disabled = false;
  }
});

signout.addEventListener('click', async () => {
  const { error } = await supabase.auth.signOut();
  if (error) showMessage(error.message, 'error');
  else {
    showMessage('Kamu sudah keluar dari akun.', 'success');
    await refreshAccount();
  }
});

async function refreshAccount() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    account.hidden = true;
    signout.hidden = true;
    if (profileButton) profileButton.textContent = 'E';
    return;
  }
  let role = 'member';
  let membership = 'locked';
  const [{ data: profile }, { data: member }] = await Promise.all([
    supabase.from('profiles').select('full_name, phone, role').eq('id', user.id).maybeSingle(),
    supabase.from('memberships').select('status').eq('user_id', user.id).maybeSingle()
  ]);
  if (profile?.role) role = profile.role;
  if (member?.status) membership = member.status;
  const displayName = profile?.full_name || user.user_metadata?.full_name || (role === 'admin' ? 'Admin ENZO' : user.email);
  account.hidden = false;
  account.textContent = `${displayName} · ${role === 'admin' ? 'Admin' : 'Member'} · Membership: ${membership === 'lifetime' ? 'Lifetime aktif' : 'Belum aktif'}`;
  signout.hidden = false;
  adminLink.hidden = role !== 'admin';
  if (profileButton) profileButton.textContent = (displayName.trim()[0] || 'E').toUpperCase();
  showMessage('Status akun berhasil diperbarui.', 'success');
}

supabase.auth.onAuthStateChange(() => {
  // Defer profile queries until after the auth event callback completes.
  setTimeout(() => refreshAccount(), 0);
});
refreshAccount().catch(error => showMessage(error.message || 'Gagal membaca status akun.', 'error'));


// Central access check: admin role is independent from paid membership.
window.enzoRequireLifetimeAccess = async function () {
  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) {
    openModal();
    showMessage('Silakan masuk terlebih dahulu untuk membuka area member.', 'error');
    return false;
  }
  const [{ data: profile, error: profileError }, { data: member, error: memberError }] = await Promise.all([
    supabase.from('profiles').select('role').eq('id', user.id).maybeSingle(),
    supabase.from('memberships').select('status').eq('user_id', user.id).maybeSingle()
  ]);
  if (profileError || memberError) {
    openModal();
    showMessage('Status akses belum dapat diverifikasi. Coba lagi sebentar.', 'error');
    return false;
  }
  if (profile?.role === 'admin' || member?.status === 'lifetime') return true;
  openModal();
  showMessage('Membership Lifetime belum aktif. Silakan selesaikan pembayaran untuk membuka konten member.', 'error');
  return false;
};

// Learning Center is not served to accounts without a verified entitlement.
if (location.pathname.endsWith('/materials.html') || location.pathname.endsWith('materials.html')) {
  window.enzoRequireLifetimeAccess().then(allowed => {
    if (!allowed) {
      const page = document.querySelector('.learning-page');
      if (page) page.innerHTML = '<section class="member-lock"><div class="member-lock-icon">✦</div><div class="section-kicker">LIFETIME MEMBER ACCESS</div><h2>Area ini khusus Member Lifetime.</h2><p>Akun kamu belum memiliki akses aktif. Admin dapat masuk melalui role Admin. Member akan memperoleh akses setelah pembayaran berhasil diverifikasi.</p><a class="membership-cta" href="index.html#membership">Kembali ke Paket Lifetime ↗</a></section>';
    }
  });
}
