import{createClient}from'https://esm.sh/@supabase/supabase-js@2';
const db=createClient('https://uyfypvngokhfkactdslh.supabase.co','sb_publishable_N2Csy00g7Pm9hf4lPIhiUQ_uvO09oYa'),$=s=>document.querySelector(s);
const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),money=v=>new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(v||0),pill=v=>'<span class="pill">'+esc(v)+'</span>',membershipLabel=v=>({lifetime:'Lifetime Active',suspended:'Lifetime Non Active',pending:'Lifetime Pending',locked:'Lifetime Non Active'}[v]||'Lifetime Non Active');
let cache={users:[],orders:[],payments:[],promos:[],logs:[]};let selectedUserId=null;let userQuery='';let isSuperAdmin=false;
function notice(t,err=false){const n=$('#pageMessage');n.textContent=t;n.classList.toggle('error',err);n.hidden=false}
async function load(){notice('Memuat data administrasi…');const [u,m,o,p,pr,lg]=await Promise.all([db.functions.invoke('admin-user-management',{body:{action:'list_users'}}),db.from('memberships').select('user_id,status').limit(500),db.from('orders').select('id,user_id,order_number,amount,status,customer_name,customer_email,customer_phone,created_at,paid_at').order('created_at',{ascending:false}).limit(500),db.from('payments').select('order_id,provider,transaction_id,payment_status,payment_method,verified_at,created_at').order('created_at',{ascending:false}).limit(500),db.from('promo_campaigns').select('id,name,normal_price,promo_price,quota,sold_count,reserved_count,is_active,starts_at,ends_at,promo_headline,promo_message,created_at').order('created_at',{ascending:false}).limit(100),db.from('admin_logs').select('id,admin_id,action,target_user_id,details,created_at').order('created_at',{ascending:false}).limit(200)]);
const bad=[u,m,o,p,pr,lg].find(x=>x.error);if(bad){notice('Tidak dapat memuat data: '+bad.error.message,true);return}
cache.users=(u.data?.users||[]).map(x=>({...x,full_name:x.full_name||(x.role==='admin'?'Admin ENZO':'—'),membership:x.membership||m.data.find(y=>y.user_id===x.id)?.status||'locked'}));cache.orders=o.data;cache.payments=p.data;cache.promos=pr.data;cache.logs=lg.data||[];if(cache.promos.length)fillPromoForm(cache.promos[0]);
$('#statUsers').textContent=cache.users.length;$('#statMembers').textContent=m.data.filter(x=>x.status==='lifetime').length;$('#statOrders').textContent=cache.orders.length;$('#statRevenue').textContent=money(cache.orders.filter(x=>x.status==='paid').reduce((s,x)=>s+(x.amount||0),0));
$('#pageMessage').hidden=true;$('#dashboard').hidden=false;render('orders')}
function toLocalDateTimeInput(value){if(!value)return '';const d=new Date(value);if(Number.isNaN(d.getTime()))return '';const local=new Date(d.getTime()-d.getTimezoneOffset()*60000);return local.toISOString().slice(0,16)}
function fillPromoForm(p){
 if(!p)return;
 $('#normalPackagePrice').value=p.normal_price;
 $('#promoPrice').value=p.promo_price;
 $('#promoQuota').value=p.quota??'';
 $('#promoStartsAt').value=toLocalDateTimeInput(p.starts_at);
 $('#promoEndsAt').value=toLocalDateTimeInput(p.ends_at);
 $('#savedPromoName').textContent=p.name;
 const remaining=Math.max(0,(p.quota??0)-p.sold_count-p.reserved_count);
 const start=p.starts_at?new Date(p.starts_at).toLocaleString('id-ID'):'—';
 const end=p.ends_at?new Date(p.ends_at).toLocaleString('id-ID'):'—';
 $('#savedPromoDetails').textContent=money(p.promo_price)+' · '+start+' sampai '+end+' · Kuota '+(p.quota??'—')+' · Tersedia '+remaining+' · '+(p.is_active?'Aktif':'Nonaktif');
 const toggle=$('#togglePromoBtn');
 toggle.hidden=!isSuperAdmin;
 toggle.textContent=p.is_active?'Nonaktifkan':'Aktifkan';
}
async function updatePackage(payload,controls,expected){
 const campaign=cache.promos[0];
 if(!isSuperAdmin||!campaign)return;
 controls.forEach(control=>control.disabled=true);
 try{
  let update=db.from('promo_campaigns').update(payload).eq('id',campaign.id);
  for(const key of expected){
   update=campaign[key]===null?update.is(key,null):update.eq(key,campaign[key]);
  }
  const {data,error}=await update.select().maybeSingle();
  if(error)throw error;
  if(!data){
   await load();
   notice('Data promo berubah. Periksa nilai terbaru sebelum menyimpan lagi.',true);
   return;
  }
  cache.promos[0]=data;
  fillPromoForm(data);
  notice('Pengaturan paket berhasil disimpan.');
 }catch(error){
  notice('Gagal menyimpan pengaturan: '+error.message,true);
 }finally{
  controls.forEach(control=>control.disabled=false);
 }
}
const validPackageNumber=value=>Number.isInteger(value)&&value>0&&value<=2147483647;
function saveNormalPrice(event){
 event.preventDefault();
 const campaign=cache.promos[0];
 if(!campaign)return;
 const price=Number($('#normalPackagePrice').value);
 if(!validPackageNumber(price)||price<campaign.promo_price){
  notice('Harga normal harus valid dan minimal sama dengan harga promo.',true);
  return;
 }
 return updatePackage({normal_price:price},[event.submitter],['normal_price','promo_price']);
}
function savePromo(event){
 event.preventDefault();
 const campaign=cache.promos[0];
 if(!campaign)return;
 const price=Number($('#promoPrice').value);
 const quota=Number($('#promoQuota').value);
 const starts=new Date($('#promoStartsAt').value);
 const ends=new Date($('#promoEndsAt').value);
 if(!validPackageNumber(price)||price>campaign.normal_price||!validPackageNumber(quota)||!(ends>starts)){
  notice('Periksa harga promo, kuota, dan rentang tanggal.',true);
  return;
 }
 if(quota<campaign.sold_count+campaign.reserved_count){
  notice('Kuota minimal sebesar jumlah terjual dan reservasi aktif.',true);
  return;
 }
 return updatePackage({promo_price:price,quota,starts_at:starts.toISOString(),ends_at:ends.toISOString()},[event.submitter],
  ['normal_price','promo_price','quota','sold_count','reserved_count','starts_at','ends_at']);
}
function togglePromo(event){
 const campaign=cache.promos[0];
 if(!campaign)return;
 if(!campaign.is_active&&(!campaign.starts_at||!campaign.ends_at||new Date(campaign.ends_at)<=new Date()||campaign.quota<=campaign.sold_count+campaign.reserved_count)){
  notice('Simpan masa berlaku dan kuota yang tersedia sebelum mengaktifkan promo.',true);
  return;
 }
 return updatePackage({is_active:!campaign.is_active},[event.currentTarget],
  ['is_active','quota','sold_count','reserved_count','starts_at','ends_at']);
}
function render(which){const sets={
orders:{panel:'ordersPanel',head:['Order','Pelanggan','Kontak','Jumlah','Status','Metode','Dibuat'],rows:cache.orders.map(o=>{const p=cache.payments.find(x=>x.order_id===o.id);return[esc(o.order_number),esc(o.customer_name||'—'),esc([o.customer_email,o.customer_phone].filter(Boolean).join(' · ')||'—'),money(o.amount),pill(o.status),esc(p?.payment_method||'—'),esc(o.created_at?new Date(o.created_at).toLocaleString('id-ID'):'—')]})},
users:{panel:'usersPanel',head:['Nama','Nomor HP','User ID','Role','Membership','Bergabung'],rows:cache.users.filter(u=>[u.full_name,u.id,u.role,u.membership].join(' ').toLowerCase().includes(userQuery)).map(u=>'<tr data-user-id="'+esc(u.id)+'" style="cursor:pointer"><td>'+esc(u.full_name||'—')+'</td><td>'+esc(u.phone||'—')+'</td><td>'+esc(u.id)+'</td><td>'+pill(u.role)+'</td><td>'+pill(u.membership)+'</td><td>'+esc(u.created_at?new Date(u.created_at).toLocaleDateString('id-ID'):'—')+'</td></tr>')},
normal:{panel:'normalPanel',head:[],rows:[]},promo:{panel:'promoPanel',head:[],rows:[]},admins:{panel:'adminsPanel',head:[],rows:[]},activity:{panel:'activityPanel',head:['Waktu','Admin','Aktivitas','Target','Detail'],rows:cache.logs.map(log=>{const actor=cache.users.find(x=>x.id===log.admin_id);const target=cache.users.find(x=>x.id===log.target_user_id);const details=log.details||{};const labels={user_profile_updated:'Perubahan profil pengguna',user_account_deleted:'Penghapusan akun pengguna',admin_account_created:'Pembuatan akun admin',membership_status_changed:'Perubahan status membership',membership_activated_manually:'Aktivasi Lifetime manual',membership_suspended_manually:'Penangguhan Lifetime manual'};const detailText=Object.entries(details).map(([k,v])=>k+': '+(Array.isArray(v)?v.join(', '):typeof v==='object'?JSON.stringify(v):String(v))).join(' · ');return[esc(log.created_at?new Date(log.created_at).toLocaleString('id-ID'):'—'),esc(actor?.full_name||log.admin_id||'—'),esc(labels[log.action]||log.action),esc(target?.full_name||details.deleted_name||details.email||log.target_user_id||'—'),esc(detailText||'—')]})}};
Object.values(sets).forEach(s=>$('#'+s.panel).hidden=true);const s=sets[which];$('#'+s.panel).hidden=false;if(which==='admins'||which==='promo'||which==='normal')return;const table=$('#'+s.panel+' tbody'),head=$('#'+s.panel+' thead');if(head)head.innerHTML='<tr>'+s.head.map(x=>'<th>'+x+'</th>').join('')+'</tr>';if(which==='users'){table.innerHTML=s.rows.length?s.rows.join(''):'<tr><td class="empty" colspan="'+s.head.length+'">Tidak ada pengguna yang cocok.</td></tr>';if(selectedUserId)showUserDetail(selectedUserId)}else{table.innerHTML=s.rows.length?s.rows.map(row=>'<tr>'+row.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join(''):'<tr><td class="empty" colspan="'+s.head.length+'">Belum ada data.</td></tr>'}}
async function deleteUser(id){const u=cache.users.find(x=>x.id===id);if(!u)return;if(id===(await db.auth.getUser()).data.user?.id){alert('Akun yang sedang digunakan tidak dapat dihapus.');return}const phrase=prompt('PERINGATAN: akun '+(u.email||u.full_name)+' akan dihapus permanen. Pesanan dan pembayaran tetap disimpan sebagai riwayat, tetapi tautan akun akan dilepas. Ketik HAPUS untuk melanjutkan:');if(phrase!=='HAPUS')return;if(!confirm('Konfirmasi terakhir: hapus akun '+(u.email||u.full_name)+' secara permanen?'))return;const b=$('#deleteUserBtn');if(b)b.disabled=true;try{const{data,error}=await db.functions.invoke('admin-user-management',{body:{action:'delete_user',user_id:id,confirmation:'HAPUS'}});if(error)throw error;if(data?.error)throw new Error(data.error);selectedUserId=null;$('#userDetail').innerHTML='<strong>Akun berhasil dihapus.</strong>';notice('Akun pengguna berhasil dihapus. Riwayat pesanan dan pembayaran tetap tersimpan.');await load();render('users')}catch(e){notice('Gagal menghapus akun: '+e.message,true);if(b)b.disabled=false}}
function showUserDetail(id){const u=cache.users.find(x=>x.id===id);if(!u)return;selectedUserId=id;const count=cache.orders.filter(o=>o.user_id===id).length;const isActive=u.membership==='lifetime';const isSuspended=u.membership==='suspended';$('#userDetail').innerHTML='<strong>Edit Data Pengguna</strong><p><b>User ID:</b> '+esc(u.id)+'</p><p><b>Total pesanan:</b> '+count+' · <b>Bergabung:</b> '+esc(u.created_at?new Date(u.created_at).toLocaleDateString('id-ID'):'—')+'</p><div class="edit-grid"><label>Nama lengkap<input id="editFullName" value="'+esc(u.full_name==='—'?'':u.full_name)+'"></label><label>Email<input id="editEmail" type="email" value="'+esc(u.email)+'"></label><label>Nomor HP<input id="editPhone" value="'+esc(u.phone||'')+'"></label><label>Role<select id="editRole" '+(isSuperAdmin?'':'disabled title="Hanya Super Admin yang dapat mengubah role"')+'><option value="member" '+(u.role==='member'?'selected':'')+'>Member</option><option value="admin" '+(u.role==='admin'?'selected':'')+'>Admin</option></select></label></div><div class="membership-status"><b>Status Membership:</b> <span class="membership-pill '+(isActive?'active':'inactive')+'">'+membershipLabel(u.membership)+'</span></div><div class="user-action-rows"><div class="user-actions"><button id="activateMembershipBtn" class="success" type="button" '+(isActive?'disabled':'')+'>Active Lifetime</button><button id="suspendMembershipBtn" class="danger" type="button" '+(isSuspended?'disabled':'')+'>Nonactive Lifetime</button></div><div class="user-actions"><button id="saveUserBtn" class="success" type="button">Simpan Perubahan</button><button id="deleteUserBtn" class="danger" type="button" '+(u.role==='admin'&&!isSuperAdmin?'disabled title="Hanya Super Admin yang dapat menghapus akun Admin"':'')+'>Hapus Akun</button></div></div><p class="muted" style="font-size:12px;margin-top:10px">Perubahan manual akan dicatat di Admin Activity Log.</p>';$('#saveUserBtn').addEventListener('click',()=>saveUser(id));$('#activateMembershipBtn').addEventListener('click',()=>changeMembership(id,'lifetime'));$('#suspendMembershipBtn').addEventListener('click',()=>changeMembership(id,'suspended'));$('#deleteUserBtn').addEventListener('click',()=>deleteUser(id))}
async function changeMembership(userId,status){const u=cache.users.find(x=>x.id===userId);if(!u)return;const action=status==='lifetime'?'mengaktifkan Lifetime Membership':'menangguhkan Lifetime Membership';if(!confirm('Yakin ingin '+action+' untuk '+(u.full_name||u.id)+'?'))return;const reason=prompt('Alasan perubahan (wajib untuk audit):');if(reason===null)return;if(!reason.trim()){alert('Alasan perubahan wajib diisi.');return}const buttons=[$('#activateMembershipBtn'),$('#suspendMembershipBtn')].filter(Boolean);buttons.forEach(b=>b.disabled=true);try{const{data,error}=await db.rpc('admin_set_membership_status',{p_target_user_id:userId,p_new_status:status,p_reason:reason.trim()});if(error)throw error;if(!data?.success)throw new Error('Perubahan status tidak berhasil.');notice('Status membership berhasil diubah menjadi '+status+'.');await load();render('users');showUserDetail(userId)}catch(e){notice('Gagal mengubah membership: '+e.message,true);buttons.forEach(b=>b.disabled=false)}}
async function saveUser(id){const payload={action:'update_user',user_id:id,full_name:$('#editFullName').value.trim(),email:$('#editEmail').value.trim(),phone:$('#editPhone').value.trim(),role:$('#editRole').value};if(!payload.full_name||!payload.email){alert('Nama dan email wajib diisi.');return}if(!confirm('Simpan perubahan data pengguna ini?'))return;const b=$('#saveUserBtn');b.disabled=true;try{const{data,error}=await db.functions.invoke('admin-user-management',{body:payload});if(error)throw error;if(data?.error)throw new Error(data.error);notice('Data pengguna berhasil diperbarui.');await load();render('users');showUserDetail(id)}catch(e){notice('Gagal menyimpan data: '+e.message,true);b.disabled=false}}
async function createAdmin(){const full_name=$('#newAdminName').value.trim(),email=$('#newAdminEmail').value.trim(),password=$('#newAdminPassword').value;if(!full_name||!email||password.length<10){alert('Nama, email, dan password minimal 10 karakter wajib diisi.');return}if(!confirm('Buat akun Admin baru untuk '+email+'?'))return;const b=$('#createAdminBtn');b.disabled=true;try{const{data,error}=await db.functions.invoke('admin-user-management',{body:{action:'create_admin',full_name,email,password,phone:$('#newAdminPhone').value.trim()}});if(error)throw error;if(data?.error)throw new Error(data.error);$('#newAdminForm').reset();notice('Akun Admin berhasil dibuat.');await load();render('users')}catch(e){notice('Gagal membuat Admin: '+e.message,true)}finally{b.disabled=false}}
async function init(){const{data:{user},error}=await db.auth.getUser();if(error||!user){notice('Sesi login tidak ditemukan. Login sebagai Admin di website lalu buka kembali panel.',true);return}const{data:profile,error:pe}=await db.from('profiles').select('role,full_name,is_super_admin').eq('id',user.id).maybeSingle();if(pe||profile?.role!=='admin'){notice('Akses ditolak. Halaman ini khusus akun dengan role Admin.',true);return}isSuperAdmin=profile.is_super_admin===true;$('#adminIdentity').textContent=(profile.full_name||user.email)+' · '+(isSuperAdmin?'Super Admin utama':'Admin terverifikasi');$('#createAdminBtn').hidden=!isSuperAdmin;$('#promoSettingsForm').hidden=!isSuperAdmin;$('#normalPriceForm').hidden=!isSuperAdmin;$('#normalAdminOnly').hidden=isSuperAdmin;$('#promoAdminOnly').hidden=isSuperAdmin;$('#logoutBtn').hidden=false;await load()}
$('#userSearch').addEventListener('input',e=>{userQuery=e.target.value.trim().toLowerCase();render('users')});
$('#usersRows').addEventListener('click',e=>{const row=e.target.closest('tr[data-user-id]');if(row)showUserDetail(row.dataset.userId)});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));render(b.dataset.tab)}));$('#refreshBtn').addEventListener('click',load);$('#createAdminBtn').addEventListener('click',createAdmin);$('#promoSettingsForm').addEventListener('submit',savePromo);$('#normalPriceForm').addEventListener('submit',saveNormalPrice);$('#togglePromoBtn').addEventListener('click',togglePromo);$('#logoutBtn').addEventListener('click',async()=>{if(!confirm('Logout dari Admin Panel?'))return;const b=$('#logoutBtn');b.disabled=true;b.textContent='Keluar…';try{const{error}=await db.auth.signOut();if(error)throw error;window.location.replace('index.html');}catch(e){notice('Logout gagal: '+e.message,true);b.disabled=false;b.textContent='Logout';}});await init();