// ENZO AI CREATIVE LAB — public Lifetime checkout + separate admin sign-in
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL='https://uyfypvngokhfkactdslh.supabase.co';
const SUPABASE_KEY='sb_publishable_N2Csy00g7Pm9hf4lPIhiUQ_uvO09oYa';
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const checkout=document.querySelector('#lifetimeCheckoutForm');
const checkoutMessage=document.querySelector('#checkoutMessage');
const membership=document.querySelector('#membership');
const accountProfile=document.querySelector('#accountProfile');
const accountLogout=document.querySelector('#accountLogout');
const accountMenuStatus=document.querySelector('#accountMenuStatus');
const setCheckoutMessage=(text,kind='')=>{if(checkoutMessage){checkoutMessage.textContent=text;checkoutMessage.dataset.kind=kind;}};
const checkoutPackage=new URLSearchParams(location.search).get('package')==='promo'?'promo':'normal';
const checkoutSubmit=checkout?.querySelector('button[type="submit"]');
let checkoutAmount=null;
const lifetimeCurrency=new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0});
const promoOffer=document.querySelector('#lifetimePromoOffer');
async function loadLifetimeOffer(){
 try{
  const {data,error}=await supabase.rpc('get_public_lifetime_offer');
  if(error)throw error;
  const normal=document.querySelector('#lifetimeNormalPrice');
  const price=document.querySelector('#lifetimePromoPrice');
  const headline=document.querySelector('#lifetimePromoHeadline');
  const message=document.querySelector('#lifetimePromoMessage');
  const quota=document.querySelector('#lifetimePromoQuota');
  const ends=document.querySelector('#lifetimePromoEnds');
  if(normal)normal.textContent=lifetimeCurrency.format(data?.normal_price||490000);
  const compare=document.querySelector('#lifetimePromoComparePrice');
  const saving=document.querySelector('#lifetimePromoSaving');
  if(compare)compare.textContent=lifetimeCurrency.format(data?.normal_price||490000);
  if(saving&&data?.promo_active){const diff=Math.max(0,(data.normal_price||490000)-data.price);const pct=Math.round(diff/(data.normal_price||490000)*100);saving.textContent='Hemat '+lifetimeCurrency.format(diff)+' ('+pct+'%)';}
  if(checkout){
   const promo=checkoutPackage==='promo';
   checkoutAmount=Number(promo?(data?.promo_active?data.price:null):data?.normal_price)||null;
   document.querySelector('#checkoutPackageLabel').textContent=promo?'Promo Lifetime':'Paket Normal';
   document.querySelector('#checkoutPackagePrice').textContent=checkoutAmount?lifetimeCurrency.format(checkoutAmount):'—';
   checkoutSubmit.disabled=!checkoutAmount;
   if(!checkoutAmount)setCheckoutMessage(promo?'Promo tidak tersedia. Kembali ke halaman paket untuk memilih Paket Normal.':'Harga belum tersedia. Muat ulang halaman.','error');
  }
  if(promoOffer)promoOffer.hidden=!data?.promo_active;
  if(data?.promo_active){
   if(price)price.textContent=lifetimeCurrency.format(data.price);
   if(headline)headline.textContent=data.headline||'PROMO LIFETIME ALL ACCESS';
   if(message)message.textContent=data.message||'Penawaran terbatas.';
   if(quota)quota.textContent='Sisa kuota: '+data.remaining_quota;
   if(ends&&data.ends_at)ends.textContent='Berakhir: '+new Date(data.ends_at).toLocaleString('id-ID',{dateStyle:'medium',timeStyle:'short'});
  }
 }catch(err){console.warn('Lifetime offer unavailable:',err);if(checkout)setCheckoutMessage('Harga belum tersedia. Muat ulang halaman.','error');}
}
loadLifetimeOffer();
if(promoOffer)window.setInterval(()=>{if(!document.hidden)loadLifetimeOffer();},15000);

const adminModal=document.createElement('div');
adminModal.className='auth-overlay';adminModal.hidden=true;
adminModal.innerHTML=`
<section class="auth-panel admin-auth-panel" role="dialog" aria-modal="true" aria-labelledby="adminAuthTitle">
 <button class="auth-close" type="button" aria-label="Tutup">×</button>
 <div class="auth-kicker">ENZO AI CREATIVE LAB / ADMIN</div>
 <h2 id="adminAuthTitle">Admin Login</h2>
 <p class="auth-intro">Halaman ini khusus administrator ENZO AI CREATIVE LAB.</p>
 <form class="auth-form">
  <label>Email administrator<input name="email" type="email" autocomplete="username" required placeholder="Email admin"></label>
  <label>Password<input name="password" type="password" autocomplete="current-password" required placeholder="Password admin"></label>
  <button class="auth-submit" type="submit">MASUK ADMIN PANEL</button>
  <button class="auth-link" id="forgotPasswordLink" type="button">Lupa password?</button>
 </form>
 <form class="auth-form" id="forgotPasswordForm" hidden>
  <p class="auth-intro">Masukkan email akun Aldo. Kami akan mengirim tautan untuk membuat password baru.</p>
  <label>Email akun<input name="recoveryEmail" type="email" autocomplete="email" required placeholder="Email akun"></label>
  <button class="auth-submit" type="submit">KIRIM TAUTAN RESET</button>
  <button class="auth-link" id="backToLogin" type="button">Kembali ke login</button>
 </form>
 <form class="auth-form" id="newPasswordForm" hidden>
  <p class="auth-intro">Buat password baru untuk akun ini.</p>
  <label>Password baru<input name="newPassword" type="password" autocomplete="new-password" minlength="10" required placeholder="Minimal 10 karakter"></label>
  <label>Ulangi password<input name="confirmPassword" type="password" autocomplete="new-password" minlength="10" required placeholder="Ulangi password baru"></label>
  <button class="auth-submit" type="submit">SIMPAN PASSWORD BARU</button>
 </form>
 <div class="auth-message" role="status" aria-live="polite"></div>
</section>`;
document.body.append(adminModal);
const adminForm=adminModal.querySelector('form');
const adminMessage=adminModal.querySelector('.auth-message');
const forgotForm=adminModal.querySelector('#forgotPasswordForm');
const newPasswordForm=adminModal.querySelector('#newPasswordForm');
const showAuthForm=form=>{[adminForm,forgotForm,newPasswordForm].forEach(x=>x.hidden=x!==form);};
const adminSubmit=adminModal.querySelector('.auth-submit');
const showAdminMessage=(s,k='')=>{adminMessage.textContent=s;adminMessage.dataset.kind=k;};
const openAdmin=()=>{adminModal.hidden=false;document.body.classList.add('auth-open');showAuthForm(adminForm);showAdminMessage('');};
const closeAdmin=()=>{adminModal.hidden=true;document.body.classList.remove('auth-open');};
adminModal.querySelector('.auth-close').addEventListener('click',closeAdmin);
adminModal.querySelector('#forgotPasswordLink').addEventListener('click',()=>{forgotForm.elements.recoveryEmail.value=adminForm.elements.email.value.trim();showAuthForm(forgotForm);showAdminMessage('');});
adminModal.querySelector('#backToLogin').addEventListener('click',()=>{showAuthForm(adminForm);showAdminMessage('');});
forgotForm.addEventListener('submit',async e=>{e.preventDefault();const button=forgotForm.querySelector('button[type=submit]');button.disabled=true;showAdminMessage('Mengirim tautan pemulihan…');try{const email=forgotForm.elements.recoveryEmail.value.trim().toLowerCase();const redirectTo=location.origin+location.pathname+'?auth=recovery';const {error}=await supabase.auth.resetPasswordForEmail(email,{redirectTo});if(error)throw error;showAdminMessage('Jika email terdaftar, tautan untuk membuat password baru akan dikirim. Periksa Inbox dan folder Spam.','success');}catch(err){showAdminMessage(err.message||'Gagal mengirim tautan pemulihan.','error');}finally{button.disabled=false;}});
newPasswordForm.addEventListener('submit',async e=>{e.preventDefault();const button=newPasswordForm.querySelector('button[type=submit]');const password=newPasswordForm.elements.newPassword.value;const confirm=newPasswordForm.elements.confirmPassword.value;if(password.length<10){showAdminMessage('Password minimal 10 karakter.','error');return;}if(password!==confirm){showAdminMessage('Konfirmasi password tidak sama.','error');return;}button.disabled=true;showAdminMessage('Menyimpan password baru…');try{const {error}=await supabase.auth.updateUser({password});if(error)throw error;await supabase.auth.signOut();history.replaceState({},'',location.pathname);showAuthForm(adminForm);adminForm.elements.password.value='';showAdminMessage('Password berhasil dibuat. Silakan login menggunakan email dan password baru.','success');}catch(err){showAdminMessage(err.message||'Gagal menyimpan password baru.','error');}finally{button.disabled=false;}});
adminModal.addEventListener('click',e=>{if(e.target===adminModal)closeAdmin();});

const memberModal=document.createElement('div');
memberModal.className='auth-overlay';
memberModal.hidden=true;
memberModal.innerHTML=`
<section class="auth-panel" role="dialog" aria-modal="true" aria-labelledby="memberAuthTitle">
 <button class="auth-close" type="button" aria-label="Tutup">×</button>
 <div class="auth-kicker member-auth-kicker">ENZO AI CREATIVE LAB / <button type="button" class="member-admin-link" id="accountAdminLogin">Login Admin</button></div>
 <h2 id="memberAuthTitle">Login Member</h2>
 <p class="auth-intro" id="memberLoginIntro">Masukkan email yang digunakan saat membeli paket. Kami akan mengirim tautan masuk ke email tersebut.</p>
 <form class="auth-form" id="memberLoginForm">
  <label>Email<input name="email" type="email" autocomplete="email" required placeholder="Email saat pembelian"></label>
  <button class="auth-submit" type="submit">KIRIM TAUTAN MASUK</button>
 </form>
 <div class="auth-message" role="status" aria-live="polite"></div>
</section>`;
document.body.append(memberModal);
const memberForm=memberModal.querySelector('#memberLoginForm');
const memberMessage=memberModal.querySelector('.auth-message');
const showMemberMessage=(message,kind='')=>{memberMessage.textContent=message;memberMessage.dataset.kind=kind;};
function openMemberLogin(){memberModal.hidden=false;document.body.classList.add('auth-open');showMemberMessage('');}
function closeMemberLogin(){memberModal.hidden=true;document.body.classList.remove('auth-open');}
memberModal.querySelector('.auth-close').addEventListener('click',closeMemberLogin);
memberModal.addEventListener('click',e=>{if(e.target===memberModal)closeMemberLogin();});
accountProfile?.addEventListener('click',openMemberLogin);
memberModal.querySelector('#accountAdminLogin').addEventListener('click',()=>{
 closeMemberLogin();
 openAdmin();
});
accountLogout?.addEventListener('click',async ()=>{
 accountLogout.disabled=true;
 accountMenuStatus.hidden=true;
 try{
  const {error}=await supabase.auth.signOut({scope:'local'});
  if(error)throw error;
  location.replace(location.pathname);
 }catch(error){
  console.error('Member logout failed:',error);
  accountMenuStatus.textContent='Gagal keluar. Coba lagi.';
  accountMenuStatus.hidden=false;
  accountLogout.disabled=false;
 }
});
memberForm.addEventListener('submit',async e=>{
 e.preventDefault();
 const button=memberForm.querySelector('button[type="submit"]');
 const email=memberForm.elements.email.value.trim().toLowerCase();
 button.disabled=true;showMemberMessage('Mengirim tautan login ke email…');
 try{
  const redirectTo=location.origin+location.pathname+'?auth=member';
  const {error}=await supabase.auth.signInWithOtp({email,options:{emailRedirectTo:redirectTo,shouldCreateUser:false}});
  if(error)throw error;
  showMemberMessage('Tautan login sudah diminta. Buka email '+email+' lalu tekan tautan dari ENZO AI CREATIVE LAB. Setelah kembali ke website, dashboard akan memeriksa status Lifetime. Periksa juga folder Spam.','success');
 }catch(err){
  console.error('Member magic-link error:',err);
  showMemberMessage(err.message||'Tautan login gagal dikirim. Coba lagi beberapa saat.','error');
 }finally{button.disabled=false;}
});
adminForm.addEventListener('submit',async e=>{
 e.preventDefault();adminSubmit.disabled=true;showAdminMessage('Memverifikasi administrator…');
 try{
  const email=adminForm.elements.email.value.trim(),password=adminForm.elements.password.value;
  const {data,error}=await supabase.auth.signInWithPassword({email,password});
  if(error)throw error;
  const {data:profile,error:profileError}=await supabase.from('profiles').select('role').eq('id',data.user.id).maybeSingle();
  if(profileError||profile?.role!=='admin'){await supabase.auth.signOut();throw new Error('Akses ditolak. Akun ini bukan administrator.');}
  window.location.assign('admin.html');
 }catch(err){showAdminMessage(err.message||'Login admin gagal.','error');}
 finally{adminSubmit.disabled=false;}
});


if(checkout){
 checkout.addEventListener('submit',async e=>{
  e.preventDefault();
  if(!checkoutAmount)return;
  const button=checkoutSubmit;
  const full_name=checkout.elements.full_name.value.trim();
  const email=checkout.elements.email.value.trim().toLowerCase();
  const phone=checkout.elements.phone.value.trim();
  if(full_name.length<2||phone.replace(/\D/g,'').length<8){setCheckoutMessage('Periksa nama dan nomor HP.','error');return;}
  button.disabled=true;button.textContent='MENYIAPKAN PEMBAYARAN…';setCheckoutMessage('Menyiapkan pesanan Lifetime…');
  try{
   const {data,error}=await supabase.functions.invoke('checkout-lifetime',{body:{full_name,email,phone,package:checkoutPackage,expected_amount:checkoutAmount}});
   if(error){
    const details=await error.context?.json?.().catch(()=>null);
    throw new Error(details?.error||error.message);
   }
   if(!data?.success||!data?.redirect_url)throw new Error(data?.error||'Tautan pembayaran belum tersedia.');
   sessionStorage.setItem('enzo_pending_email',email);
   sessionStorage.setItem('enzo_pending_order',data.order_number);
   window.location.assign(data.redirect_url);
  }catch(err){setCheckoutMessage(err.message||'Checkout gagal. Silakan coba kembali.','error');button.textContent='LANJUTKAN KE PEMBAYARAN ↗';await loadLifetimeOffer();}
 });
}

function showEmailConfirmationGate(confirmationUrl){
 let target;
 try{target=new URL(confirmationUrl);}catch{throw new Error('Tautan konfirmasi tidak valid.');}
 if(target.origin!==SUPABASE_URL||target.pathname!=='/auth/v1/verify')throw new Error('Alamat konfirmasi tidak cocok dengan layanan autentikasi ENZO.');
 const gate=document.createElement('div');
 gate.className='auth-overlay';
 gate.hidden=false;
 gate.style.zIndex='100000';
 gate.innerHTML='<section class="auth-panel" role="dialog" aria-modal="true"><div class="auth-kicker">ENZO AI CREATIVE LAB / SECURE SIGN-IN</div><h2>Konfirmasi masuk</h2><p class="auth-intro">Tekan tombol di bawah untuk melanjutkan proses masuk. Langkah ini mencegah pemindai email menggunakan tautan sekali pakai sebelum kamu membukanya.</p><button class="auth-submit" type="button">LANJUTKAN SIGN IN</button><p class="auth-intro" style="margin-top:14px">Jika kamu tidak meminta tautan ini, tutup halaman ini.</p></section>';
 document.body.append(gate);
 gate.querySelector('button').addEventListener('click',()=>{gate.querySelector('button').disabled=true;gate.querySelector('button').textContent='MEMVERIFIKASI…';window.location.assign(target.href);});
}
const membershipNotice=document.querySelector('#membershipFlowNotice');
function showMembershipNotice(title,message,{scroll=false}={}){
 if(!membershipNotice){
  setCheckoutMessage(title+' '+message,'info');
  return;
 }
 membershipNotice.querySelector('h2').textContent=title;
 membershipNotice.querySelector('p').textContent=message;
 membershipNotice.hidden=false;
 if(scroll){
  membershipNotice.focus({preventScroll:true});
  membershipNotice.scrollIntoView({block:'start'});
 }
}
async function showVerifiedDashboard(waitForPayment){
 const dashboard=document.querySelector('#memberDashboard');
 if(waitForPayment)showMembershipNotice('Sedang memeriksa aktivasi','Email sudah dikonfirmasi. Kami sedang memeriksa status pembayaran Anda. Tidak perlu membayar ulang.',{scroll:true});
 for(let attempt=0;attempt<(waitForPayment?13:1);attempt++){
  const active=await refreshMemberState({linkOrders:attempt===0});
  if(active){
   closeMemberLogin();
   if(membershipNotice)membershipNotice.hidden=true;
   dashboard?.scrollIntoView({behavior:'smooth',block:'start'});
   return;
  }
  if(!waitForPayment)break;
  if(attempt<12)await new Promise(resolve=>setTimeout(resolve,5000));
 }
 showMembershipNotice('Paket belum aktif','Jika Anda sudah membayar, tunggu verifikasi pembayaran lalu muat ulang dashboard. Tidak perlu membayar ulang.',{scroll:!waitForPayment});
}
async function handleReturn(){
 const params=new URLSearchParams(location.search);
 if(params.get('payment')==='finish'){
  showMembershipNotice('Cek email Anda','Setelah pembayaran terverifikasi, kami akan mengirim tautan ke email yang Anda gunakan saat checkout. Buka email terbaru dan klik Confirm Email untuk mengaktifkan paket. Cek folder Spam jika email belum terlihat.',{scroll:true});
  history.replaceState({},'',location.pathname+'#membershipFlowNotice');
  return;
 }
 const authFlow=params.get('auth');
 const confirmLink=params.get('confirm_link');
 if(confirmLink){
  try{showEmailConfirmationGate(confirmLink);}catch(err){console.warn('Email confirmation gate:',err.message);setCheckoutMessage(err.message,'error');}
  return;
 }
 const code=params.get('code');
 const tokenHash=params.get('token_hash');
 const tokenType=params.get('type')||'email';
 let session=null;
 // Prefer a TokenHash link: email scanners may consume Supabase's one-time
 // /verify URL before the member opens it. A TokenHash link is verified here.
 if(tokenHash){
  const {data,error}=await supabase.auth.verifyOtp({token_hash:tokenHash,type:tokenType});
  if(error){
   console.warn('Auth token-hash verification:',error.message);
  }else{
   session=data?.session||null;
  }
 }else if(code){
  const {data,error}=await supabase.auth.exchangeCodeForSession(code);
  if(error)console.warn('Auth code exchange:',error.message);
  session=data?.session||null;
 }else{
  const {data,error}=await supabase.auth.getSession();
  if(error)console.warn('Auth session restore:',error.message);
  session=data?.session||null;
 }
 if(authFlow==='verified'||authFlow==='member'){
  if(!session&&!tokenHash&&!code){
   await new Promise(resolve=>setTimeout(resolve,800));
   const {data}=await supabase.auth.getSession();
   session=data?.session||null;
  }
  if(session){
   history.replaceState({},'',location.pathname);
   await showVerifiedDashboard(authFlow==='verified');
  }else{
   history.replaceState({},'',location.pathname);
   openMemberLogin();
   showMemberMessage('Tautan ini tidak berhasil membuka sesi. Minta tautan masuk baru dan buka dari email terbaru.','error');
  }
 }
}
async function refreshMemberState({linkOrders=true}={}){
 const dashboard=document.querySelector('#memberDashboard');
 const modules=document.querySelector('#modules');
 const {data:{user}}=await supabase.auth.getUser();
 memberForm.hidden=Boolean(user);
 memberModal.querySelector('#memberAuthTitle').textContent=user?'Akun':'Login Member';
 memberModal.querySelector('#memberLoginIntro').textContent=user
  ? 'Anda sudah masuk. Gunakan tombol Logout di bagian atas untuk keluar.'
  : 'Masukkan email yang digunakan saat membeli paket. Kami akan mengirim tautan masuk ke email tersebut.';
 if(accountLogout)accountLogout.hidden=!user;
 if(!user){
  document.querySelector('#studioPreview')?.removeAttribute('hidden');
  if(dashboard)dashboard.hidden=true;
  if(modules)modules.hidden=true;
  document.querySelectorAll('[data-member-nav]').forEach(el=>el.hidden=true);
  if(membership)membership.hidden=false;
  return;
 }
 const {data:profile}=await supabase.from('profiles').select('full_name,role').eq('id',user.id).maybeSingle();
 if(profile?.role==='admin')return;
 if(linkOrders&&user.email){
  try {
   const {error}=await supabase.rpc('link_enzo_paid_orders_for_current_user');
   if(error)console.warn('Paid order linking:',error);
  } catch(error) {
   console.warn('Paid order linking:',error);
  }
 }
 const [{data:member},{data:access}] = await Promise.all([
  supabase.from('memberships').select('status').eq('user_id',user.id).maybeSingle(),
  supabase.from('user_module_access').select('module_key').eq('user_id',user.id)
 ]);
 const active=member?.status==='lifetime';
 const moduleKeys=(access||[]).map(x=>x.module_key);
 const hasAccess=active||moduleKeys.length>0;
 const publicPreview=document.querySelector('#studioPreview');
 if(publicPreview)publicPreview.hidden=!hasAccess;
 if(dashboard)dashboard.hidden=!hasAccess;
 if(modules)modules.hidden=!hasAccess;
 document.querySelectorAll('[data-member-nav]').forEach(el=>el.hidden=!hasAccess);
 if(membership)membership.hidden=hasAccess;
 document.querySelectorAll('#moduleGrid [data-module]').forEach(card=>{
  const key=card.dataset.module;
  if(key==='materials-tools')return;
  const unlocked=active||moduleKeys.includes(key);
  card.classList.toggle('module-locked',!unlocked);
  const status=card.querySelector('.module-status');
  if(status&&status.textContent.trim()==='AVAILABLE'&&!unlocked)status.textContent='LOCKED';
  else if(status&&status.textContent.trim()==='LOCKED'&&unlocked)status.textContent='AVAILABLE';
 });
 if(hasAccess){
  const name=profile?.full_name||user.user_metadata?.full_name||user.email||'Member';
  const nameEl=document.querySelector('#dashboardMemberName');
  if(nameEl)nameEl.textContent=name;
 }
 window.enzoMemberAccess={lifetime:active,modules:moduleKeys};
 return active;
}

function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
window.enzoRequireLifetimeAccess=async function(){return window.enzoRequireModuleAccess('all');};
window.enzoRequireModuleAccess=async function(moduleKey){
 try{
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){setCheckoutMessage('Silakan login atau pilih paket modul terlebih dahulu.','info');membership?.scrollIntoView({behavior:'smooth',block:'start'});return false;}
  const [{data:member,error:memberError},{data:access,error:accessError}]=await Promise.all([
   supabase.from('memberships').select('status').eq('user_id',user.id).maybeSingle(),
   supabase.from('user_module_access').select('module_key').eq('user_id',user.id)
  ]);
  if(memberError||accessError)throw memberError||accessError;
  const allowed=member?.status==='lifetime'||(moduleKey==='all'?(access||[]).length>0:(access||[]).some(x=>x.module_key===moduleKey));
  if(!allowed){setCheckoutMessage('Modul ini belum termasuk paket yang kamu beli. Pilih modul ini di paket pembelian atau aktifkan Lifetime All Access.','info');membership?.scrollIntoView({behavior:'smooth',block:'start'});return false;}
  return true;
 }catch(e){console.error('Module access check',e);return false;}
};
supabase.auth.onAuthStateChange((event)=>{if(event==='PASSWORD_RECOVERY'){adminModal.hidden=false;document.body.classList.add('auth-open');showAuthForm(newPasswordForm);showAdminMessage('Tautan pemulihan berhasil diverifikasi. Silakan buat password baru.','success');}if(event==='SIGNED_IN'||event==='INITIAL_SESSION')setTimeout(refreshMemberState,100);});
handleReturn().then(refreshMemberState).catch(e=>console.error('Member session check',e));
