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
  setCheckoutMessage('Terima kasih. Pembayaran sedang dikonfirmasi oleh Midtrans. Setelah terverifikasi, tautan aktivasi dan bukti pembayaran akan dikirim ke '+(email||'email checkout')+'.','info');
  history.replaceState({},'',location.pathname+'#membership');
 }
 if(params.get('auth')==='verified'){
  history.replaceState({},'',location.pathname);
  setCheckoutMessage('Email berhasil diverifikasi. Memeriksa status Lifetime Membership…','success');
  await refreshMemberState();
 }
}
async function refreshMemberState(){
 const dashboard=document.querySelector('#memberDashboard');
 const modules=document.querySelector('#modules');
 const {data:{user}}=await supabase.auth.getUser();
 if(!user){
  if(dashboard)dashboard.hidden=true;
  if(modules)modules.hidden=true;
  document.querySelectorAll('[data-member-nav]').forEach(el=>el.hidden=true);
  if(membership)membership.hidden=false;
  return;
 }
 const [{data:profile},{data:member}] = await Promise.all([
  supabase.from('profiles').select('full_name,role').eq('id',user.id).maybeSingle(),
  supabase.from('memberships').select('status').eq('user_id',user.id).maybeSingle()
 ]);
 if(profile?.role==='admin')return;
 const active=member?.status==='lifetime';
 if(dashboard)dashboard.hidden=!active;
 if(modules)modules.hidden=!active;
 document.querySelectorAll('[data-member-nav]').forEach(el=>el.hidden=!active);
 if(membership)membership.hidden=active;
 if(active){
  const name=profile?.full_name||user.user_metadata?.full_name||user.email||'Member';
  const nameEl=document.querySelector('#dashboardMemberName');
  if(nameEl)nameEl.textContent=name;
 }
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
window.enzoRequireLifetimeAccess=async function(){
 try{
  const {data:{user}}=await supabase.auth.getUser();
  if(!user){setCheckoutMessage('Silakan selesaikan pembelian Lifetime dan verifikasi email terlebih dahulu.','info');membership?.scrollIntoView({behavior:'smooth',block:'start'});return false;}
  const {data:member,error}=await supabase.from('memberships').select('status').eq('user_id',user.id).maybeSingle();
  if(error||member?.status!=='lifetime'){setCheckoutMessage('Akses modul akan terbuka setelah pembayaran berhasil dan email diverifikasi.','info');membership?.scrollIntoView({behavior:'smooth',block:'start'});return false;}
  return true;
 }catch(e){console.error('Lifetime access check',e);return false;}
};
supabase.auth.onAuthStateChange(()=>{setTimeout(refreshMemberState,0);});
handleReturn().then(refreshMemberState).catch(e=>console.error('Member session check',e));
