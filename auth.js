// ENZO AI CREATIVE LAB — public Lifetime checkout + separate admin sign-in
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const SUPABASE_URL='https://uyfypvngokhfkactdslh.supabase.co';
const SUPABASE_KEY='sb_publishable_N2Csy00g7Pm9hf4lPIhiUQ_uvO09oYa';
const supabase=createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const checkout=document.querySelector('#lifetimeCheckoutForm');
const checkoutMessage=document.querySelector('#checkoutMessage');
const membership=document.querySelector('#membership');
const profileButton=document.querySelector('.profile');
const setCheckoutMessage=(text,kind='')=>{if(checkoutMessage){checkoutMessage.textContent=text;checkoutMessage.dataset.kind=kind;}};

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
 </form>
 <div class="auth-message" role="status" aria-live="polite"></div>
</section>`;
document.body.append(adminModal);
const adminForm=adminModal.querySelector('form');
const adminMessage=adminModal.querySelector('.auth-message');
const adminSubmit=adminModal.querySelector('.auth-submit');
const showAdminMessage=(s,k='')=>{adminMessage.textContent=s;adminMessage.dataset.kind=k;};
const openAdmin=()=>{adminModal.hidden=false;document.body.classList.add('auth-open');showAdminMessage('');};
const closeAdmin=()=>{adminModal.hidden=true;document.body.classList.remove('auth-open');};
adminModal.querySelector('.auth-close').addEventListener('click',closeAdmin);
adminModal.addEventListener('click',e=>{if(e.target===adminModal)closeAdmin();});
profileButton?.addEventListener('click',openAdmin);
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

async function sendMemberAccessEmail(email){
 const {error}=await supabase.auth.signInWithOtp({email,options:{shouldCreateUser:false,emailRedirectTo:'https://jerry2782.github.io/enzo-ai-creative-lab/?auth=verified'}});
 if(error)throw error;
}

if(checkout){
 checkout.addEventListener('submit',async e=>{
  e.preventDefault();
  const button=checkout.querySelector('button[type="submit"]');
  const full_name=checkout.elements.full_name.value.trim();
  const email=checkout.elements.email.value.trim().toLowerCase();
  const phone=checkout.elements.phone.value.trim();
  if(full_name.length<2||phone.replace(/\D/g,'').length<8){setCheckoutMessage('Periksa nama dan nomor HP.','error');return;}
  button.disabled=true;button.textContent='MENYIAPKAN PEMBAYARAN…';setCheckoutMessage('Menyiapkan pesanan Lifetime…');
  try{
   const {data,error}=await supabase.functions.invoke('checkout-lifetime',{body:{full_name,email,phone}});
   if(error)throw error;
   if(!data?.success||!data?.redirect_url)throw new Error(data?.error||'Tautan pembayaran belum tersedia.');
   sessionStorage.setItem('enzo_pending_email',email);
   sessionStorage.setItem('enzo_pending_order',data.order_number);
   window.location.assign(data.redirect_url);
  }catch(err){setCheckoutMessage(err.message||'Checkout gagal. Silakan coba kembali.','error');button.disabled=false;button.textContent='LANJUTKAN KE PEMBAYARAN ↗';}
 });
}

async function handleReturn(){
 const params=new URLSearchParams(location.search);
 if(params.get('payment')==='finish'){
  const email=sessionStorage.getItem('enzo_pending_email');
  const order=sessionStorage.getItem('enzo_pending_order');
  if(email){
   setCheckoutMessage('Pembayaran sedang diverifikasi. Mengirim tautan verifikasi email…','info');
   try{await sendMemberAccessEmail(email);setCheckoutMessage('Periksa email '+email+' untuk tautan verifikasi dan akses member. Akun akan terbuka setelah pembayaran terkonfirmasi dan email diverifikasi.','success');}
   catch(e){setCheckoutMessage('Pembayaran kembali ke website. Jika pembayaran berhasil, minta tautan akses melalui email. '+(e.message||''),'error');}
  }else{
   setCheckoutMessage('Kembali dari halaman pembayaran. Periksa email yang digunakan saat checkout untuk verifikasi dan bukti transaksi.','info');
  }
  history.replaceState({},'',location.pathname+'#membership');
 }
 if(params.get('auth')==='verified'){
  history.replaceState({},'',location.pathname);
  setCheckoutMessage('Email berhasil diverifikasi. Memeriksa status Lifetime Membership…','success');
  await refreshMemberState();
 }
}
async function refreshMemberState(){
 const {data:{user}}=await supabase.auth.getUser();
 if(!user)return;
 const [{data:profile},{data:member}]=await Promise.all([
  supabase.from('profiles').select('full_name,role').eq('id',user.id).maybeSingle(),
  supabase.from('memberships').select('status').eq('user_id',user.id).maybeSingle()
 ]);
 if(profile?.role==='admin')return;
 if(member?.status==='lifetime'){
  if(membership){membership.innerHTML='<div class="member-active-banner"><span>✦ LIFETIME MEMBER ACTIVE</span><h2>Selamat datang, '+escapeHtml(profile?.full_name||user.email||'Member')+'</h2><p>Seluruh modul ENZO AI CREATIVE LAB sudah terbuka. Selamat berkarya!</p></div>';membership.classList.add('member-active');}
  document.querySelectorAll('.module-open[href="#membership"]').forEach(a=>{a.textContent='BUKA MODUL ↗';a.href='materials.html';});
 }
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
supabase.auth.onAuthStateChange(()=>{setTimeout(refreshMemberState,0);});
handleReturn().then(refreshMemberState).catch(e=>console.error('Member session check',e));
