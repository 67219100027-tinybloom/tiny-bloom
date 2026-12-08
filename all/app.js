/* ===== Tiny Bloom (ไม่มีระบบสมัครสมาชิก) ===== */
const ADMIN_USER = 'Admintinybloom';
const ADMIN_PASS = 'tinybloom0027'; // หมายเหตุ: โค้ดฝั่งหน้าเว็บอย่างเดียว ไม่ปลอดภัยจริง ดู README

const SIZES = [{k:'S',m:1},{k:'M',m:1.5},{k:'L',m:2},{k:'XL',m:2.6},{k:'XXL',m:3.4}];
const WRAPS = [{n:'กระดาษคราฟท์',e:'📜',p:0},{n:'กระดาษเกาหลีสีพาสเทล',e:'🎀',p:30},{n:'กล่องดอกไม้',e:'🎁',p:60},{n:'ห่อผ้าลินิน',e:'🧣',p:40}];
const PRODUCTS = [
 {id:'b1',name:'ช่อดอกไม้ทั่วไป',e:'💐',base:350,type:'bouquet',tag:'ยอดนิยม',flowers:[['กุหลาบ','🌹'],['ทานตะวัน','🌻'],['ทิวลิป','🌷'],['ลิลลี่','🌸'],['เดซี่','🌼']]},
 {id:'w1',name:'พวงหรีดงานศพ',e:'🪦',base:900,type:'wreath',tag:'งานศพ',flowers:[['เบญจมาศขาว','🌼'],['ลิลลี่ขาว','🤍'],['กุหลาบขาว','🥀'],['ดอกรัก','🕊️']]},
 {id:'g1',name:'ช่อรับปริญญา',e:'🎓',base:450,type:'bouquet',tag:'แนะนำ',flowers:[['ทานตะวัน','🌻'],['กุหลาบ','🌹'],['เดซี่','🌼'],['ยิปโซ','☁️']]},
 {id:'v1',name:'ช่อวันวาเลนไทน์/วันครบรอบ',e:'❤️',base:590,type:'bouquet',tag:'แนะนำ',flowers:[['กุหลาบแดง','🌹'],['กุหลาบชมพู','🌷'],['ลิลลี่','🌸'],['ยิปโซ','☁️']]},
 {id:'k1',name:'กระเช้าเยี่ยมไข้ / ยินดีเปิดร้าน',e:'🧺',base:700,type:'basket',tag:'แนะนำ',flowers:[['แกลดิโอลัส','🌺'],['ลิลลี่','🌸'],['ยูคาลิปตัส','🌿'],['คาร์เนชั่น','💮']]},
 {id:'m1',name:'ช่อวันแม่ (คาร์เนชั่น)',e:'👩‍👧',base:420,type:'bouquet',tag:'แนะนำ',flowers:[['คาร์เนชั่น','💮'],['มะลิ','🤍'],['กุหลาบ','🌹']]},
];
const DELIVERY = [{k:'delivery',n:'เดลิเวอรี่ (ส่งด่วนในวัน)',fee:80},{k:'normal',n:'จัดส่งปกติ (1-3 วัน)',fee:40},{k:'pickup',n:'รับหน้าร้าน',fee:0}];
const PAYMENTS = ['โอนผ่านธนาคาร','พร้อมเพย์ (PromptPay)','บัตรเครดิต/เดบิต','เก็บเงินปลายทาง'];
const STATUS = ['รับออเดอร์แล้ว','ชำระเงินแล้ว','กำลังจัดดอกไม้','เตรียมจัดส่ง','กำลังจัดส่ง','จัดส่งสำเร็จ'];
const STATUS_PICKUP = ['รับออเดอร์แล้ว','ชำระเงินแล้ว','กำลังจัดดอกไม้','พร้อมรับที่ร้าน','รับสินค้าแล้ว'];

/* ---------- storage ---------- */
const ls = {get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set:(k,v)=>localStorage.setItem(k,JSON.stringify(v))};
const orders = () => ls.get('tb_orders',[]);
const saveOrders = o => ls.set('tb_orders',o);
let cart = ls.get('tb_cart',[]);
let role = sessionStorage.getItem('tb_role');
let page = 'shop', sel = null, lastCheckout = null;
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const baht = n => '฿'+Math.round(n).toLocaleString();
const now = () => new Date().toLocaleString('th-TH',{dateStyle:'short',timeStyle:'short'});
const statusList = o => o.delivery==='pickup'?STATUS_PICKUP:STATUS;

function toast(t){const d=document.createElement('div');d.className='toast';d.textContent=t;$('toasts').append(d);setTimeout(()=>d.remove(),5000)}

/* ---------- เข้าสู่ระบบ ---------- */
function enterCustomer(){role='customer';sessionStorage.setItem('tb_role',role);start()}
function showAdminLogin(){$('adminForm').classList.toggle('hidden')}
function adminLogin(e){e.preventDefault();
  if($('adminUser').value===ADMIN_USER && $('adminPass').value===ADMIN_PASS){role='admin';sessionStorage.setItem('tb_role',role);start()}
  else $('adminErr').textContent='ชื่อแอดมินหรือรหัสผ่านไม่ถูกต้อง'}
function logout(){sessionStorage.removeItem('tb_role');location.reload()}
function start(){$('gate').classList.add('hidden');$('app').classList.remove('hidden');go(role==='admin'?'admin':'shop')}

/* ---------- นำทาง ---------- */
function go(p){page=p;renderNav();({shop,cart:viewCart,checkout,done,track,admin,notifs})[p]()}
function renderNav(){
  const cnt=cart.reduce((a,i)=>a+i.qty,0);
  const tabs = role==='admin'
    ? [['admin','📋 จัดการออเดอร์']]
    : [['shop','🌷 สินค้า'],['cart',`🛒 ตะกร้า<span class="badge">${cnt}</span>`],['track','📦 ติดตามสินค้า'],['notifs','🔔 แจ้งเตือน']];
  $('nav').innerHTML = tabs.map(([k,l])=>`<button class="${page===k?'on':''}" onclick="go('${k}')">${l}</button>`).join('')+`<button onclick="logout()">ออก</button>`;
}

/* ---------- หน้าสินค้า ---------- */
function shop(){
  $('view').innerHTML = `<h1>เลือกดอกไม้ที่ใช่</h1><p>ไม่ต้องสมัครสมาชิก เลือก ใส่ตะกร้า แล้วสั่งได้เลย</p>
  <div class="grid">${PRODUCTS.map(p=>`<div class="card"><div class="pimg">${p.e}</div><span class="tag">${p.tag}</span>
  <h3>${p.name}</h3><div class="price">เริ่ม ${baht(p.base)}</div>
  <p>${p.flowers.map(f=>f[1]).join(' ')}</p><button class="btn sm" onclick="openProduct('${p.id}')">เลือกสินค้า</button></div>`).join('')}</div>`;
}
function openProduct(id){
  const p=PRODUCTS.find(x=>x.id===id);
  sel={p,flowers:[p.flowers[0][0]],wrap:0,size:0,qty:1,note:''};
  renderModal();$('modal').classList.remove('hidden');
}
function closeModal(){$('modal').classList.add('hidden')}
function selPrice(){return (sel.p.base*SIZES[sel.size].m)+WRAPS[sel.wrap].p+(sel.flowers.length-1)*20}
function renderModal(){
  const p=sel.p;
  $('modalBox').innerHTML=`<div class="pimg">${p.e}</div><h2>${p.name}</h2>
  <b>เลือกดอกไม้ (เลือกได้หลายชนิด)</b><div class="opts">${p.flowers.map(([n,e])=>`<div class="opt ${sel.flowers.includes(n)?'sel':''}" onclick="toggleFlower('${n}')"><span class="e">${e}</span>${n}</div>`).join('')}</div>
  <b>เลือกการห่อ</b><div class="opts">${WRAPS.map((w,i)=>`<div class="opt ${sel.wrap===i?'sel':''}" onclick="sel.wrap=${i};renderModal()"><span class="e">${w.e}</span>${w.n}<br><small>${w.p?'+'+w.p:'ฟรี'}</small></div>`).join('')}</div>
  <b>ไซส์</b><div class="opts">${SIZES.map((s,i)=>`<div class="opt ${sel.size===i?'sel':''}" onclick="sel.size=${i};renderModal()">${s.k}</div>`).join('')}</div>
  <b>จำนวน</b><input type="number" min="1" value="${sel.qty}" onchange="sel.qty=Math.max(1,+this.value||1);renderModal()">
  <b>ข้อความการ์ด/หมายเหตุ</b><textarea rows="2" oninput="sel.note=this.value">${esc(sel.note)}</textarea>
  <h3 class="price">รวม ${baht(selPrice()*sel.qty)}</h3>
  <div class="row"><button class="btn ghost" onclick="addToCart(false)">เพิ่มลงตะกร้า</button><button class="btn" onclick="addToCart(true)">สั่งซื้อเลย</button></div>`;
}
function toggleFlower(n){const i=sel.flowers.indexOf(n);if(i>-1){if(sel.flowers.length>1)sel.flowers.splice(i,1)}else sel.flowers.push(n);renderModal()}
function addToCart(buyNow){
  const {p}=sel;
  const item={name:p.name,e:p.e,flowers:[...sel.flowers],wrap:WRAPS[sel.wrap].n,size:SIZES[sel.size].k,qty:sel.qty,note:sel.note,unit:selPrice()};
  cart.push(item);ls.set('tb_cart',cart);closeModal();
  if(buyNow)go('checkout');else{toast('เพิ่มลงตะกร้าแล้ว 🛒');renderNav()}
}

/* ---------- ตะกร้า ---------- */
const subtotal=()=>cart.reduce((a,i)=>a+i.unit*i.qty,0);
function viewCart(){
  $('view').innerHTML=`<h1>ตะกร้าของคุณ</h1>`+(cart.length?cart.map((i,x)=>`<div class="line"><div style="font-size:2.4rem">${i.e}</div>
  <div style="flex:1"><b>${i.name}</b> (ไซส์ ${i.size}) × ${i.qty}<br><small>${i.flowers.join(', ')} | ห่อ: ${i.wrap}</small></div>
  <div class="price">${baht(i.unit*i.qty)}</div><button class="btn sm ghost" onclick="cart.splice(${x},1);ls.set('tb_cart',cart);go('cart')">ลบ</button></div>`).join('')+
  `<h2>รวม ${baht(subtotal())}</h2><div class="row"><button class="btn ghost" onclick="go('shop')">เลือกเพิ่ม</button><button class="btn" onclick="go('checkout')">ไปจัดส่ง</button></div>`
  :`<p>ตะกร้ายังว่างอยู่ ไปเลือกดอกไม้กันเลย</p><button class="btn" onclick="go('shop')">ดูสินค้า</button>`);
}

/* ---------- ชำระเงิน/จัดส่ง ---------- */
function checkout(){
  if(!cart.length){go('cart');return}
  $('view').innerHTML=`<h1>ข้อมูลการจัดส่ง</h1><form id="cf" onsubmit="placeOrder(event)">
  <div class="card"><h3>ผู้สั่ง</h3><input name="sender" placeholder="ชื่อผู้สั่ง" required><input name="phone" type="tel" placeholder="เบอร์โทร" required>
  <textarea name="address" rows="3" placeholder="ที่อยู่บ้านของคุณ" required></textarea>
  <h3>ผู้รับ</h3><input name="receiver" placeholder="ชื่อผู้รับ" required></div>
  <div class="card"><h3>วิธีจัดส่ง</h3>${DELIVERY.map((d,i)=>`<label class="radio"><input type="radio" name="delivery" value="${d.k}" ${i?'':'checked'} onchange="updTotal()"> ${d.n} (${d.fee?baht(d.fee):'ฟรี'})</label>`).join('')}
  <h3>ช่องทางชำระเงิน</h3>${PAYMENTS.map((p,i)=>`<label class="radio"><input type="radio" name="pay" value="${p}" ${i?'':'checked'}> ${p}</label>`).join('')}</div>
  <h2 id="tot"></h2><button class="btn">ยืนยันการสั่งซื้อ</button></form>`;
  updTotal();
}
function updTotal(){const d=DELIVERY.find(x=>x.k===document.querySelector('[name=delivery]:checked').value);$('tot').textContent=`ยอดรวม ${baht(subtotal()+d.fee)} (สินค้า ${baht(subtotal())} + ส่ง ${baht(d.fee)})`}
function genCode(){const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<6;i++)s+=c[Math.floor(Math.random()*c.length)];return 'TB-'+s}
function placeOrder(e){
  e.preventDefault();const f=new FormData(e.target);const d=DELIVERY.find(x=>x.k===f.get('delivery'));
  const o={code:genCode(),items:cart,sender:f.get('sender'),phone:f.get('phone'),address:f.get('address'),receiver:f.get('receiver'),
    delivery:d.k,deliveryName:d.n,pay:f.get('pay'),total:subtotal()+d.fee,status:0,
    log:[{s:'รับออเดอร์แล้ว',t:now()}],msgs:[],unread:false};
  const all=orders();all.push(o);saveOrders(all);
  const mine=ls.get('tb_mine',{});mine[o.code]=1;ls.set('tb_mine',mine);
  cart=[];ls.set('tb_cart',cart);lastCheckout=o;go('done');
}
function done(){
  const o=lastCheckout;if(!o){go('shop');return}
  $('view').innerHTML=`<h1>สั่งซื้อสำเร็จ 🎉</h1><p>ขอบคุณที่ไว้ใจ Tiny Bloom ค่ะ</p><p>รหัสติดตามสินค้าของคุณ</p><div class="code">${o.code}</div>
  <div class="notice">📸 <b>กรุณาแคปหน้าจอ (Screenshot) หน้านี้เก็บไว้ทันที!</b><br>
  เราไม่มีระบบสมาชิก หากไม่มีรหัสนี้ คุณจะไม่สามารถติดตามสถานะหรือสอบถามแอดมินได้ ถ้ารหัสหายเราไม่สามารถค้นหาให้ได้</div>
  <p>ยอดชำระ ${baht(o.total)} | ${o.deliveryName} | ชำระด้วย ${o.pay}</p>
  <button class="btn" onclick="go('track');$('tc').value='${o.code}';doTrack()">ติดตามสถานะ</button> <button class="btn ghost" onclick="go('shop')">กลับหน้าร้าน</button>`;
}

/* ---------- ติดตามสินค้า (ลูกค้า) ---------- */
function track(){
  $('view').innerHTML=`<h1>ติดตามสินค้า</h1><div class="row"><input id="tc" placeholder="กรอกรหัสสินค้า เช่น TB-AB12CD" style="flex:1"><button class="btn" onclick="doTrack()">ค้นหา</button></div><div id="tr"></div>`;
}
function doTrack(){
  const code=$('tc').value.trim().toUpperCase();const o=orders().find(x=>x.code===code);
  if(!o){$('tr').innerHTML='<p class="err">ไม่พบรหัสนี้ ตรวจสอบรหัสจากภาพหน้าจออีกครั้ง</p>';return}
  const mine=ls.get('tb_mine',{});mine[code]=1;ls.set('tb_mine',mine);
  const st=statusList(o);
  $('tr').innerHTML=`<div class="card"><h2>${o.code}</h2><p>ผู้รับ: ${esc(o.receiver)} | ${o.deliveryName} | ${baht(o.total)}</p>
  <div class="steps">${st.map((s,i)=>`<div class="step ${i<o.status?'done':i===o.status?'now':''}">${i<=o.status?'✔':'○'} ${s}</div>`).join('')}</div>
  <h3>ถามแอดมิน / ส่งสถานะให้แอดมินดู</h3>${chatHtml(o)}
  <div class="row"><input id="cm" placeholder="เช่น สินค้าถึงไหนแล้วคะ" style="flex:1"><button class="btn sm" onclick="sendMsg('${o.code}','customer','cm')">ส่ง</button></div></div>`;
}
const chatHtml=o=>`<div class="chat">${o.msgs.length?o.msgs.map(m=>`<div class="m ${m.from}">${esc(m.text)}<small>${m.from==='admin'?'แอดมิน':'ลูกค้า'} • ${m.t}</small></div>`).join(''):'<small>ยังไม่มีข้อความ</small>'}</div>`;
function sendMsg(code,from,inputId){
  const t=$(inputId).value.trim();if(!t)return;
  const all=orders();const o=all.find(x=>x.code===code);o.msgs.push({from,text:t,t:now()});
  if(from==='customer')o.unread=true;else{o.log.push({s:'💬 แอดมินตอบข้อความ',t:now()})}
  saveOrders(all);from==='customer'?doTrack():admin();
}

/* ---------- แจ้งเตือน (ลูกค้า) ---------- */
function notifs(){
  const mine=ls.get('tb_mine',{});const list=orders().filter(o=>mine[o.code]);
  const items=list.flatMap(o=>o.log.map(l=>({c:o.code,...l}))).reverse();
  const seen=ls.get('tb_seen',{});list.forEach(o=>seen[o.code]=o.log.length);ls.set('tb_seen',seen);
  $('view').innerHTML=`<h1>การแจ้งเตือน</h1>`+(items.length?items.map(i=>`<div class="line"><span>🔔 <b>${i.c}</b> — ${i.s}</span><small>${i.t}</small></div>`).join(''):'<p>ยังไม่มีการแจ้งเตือน (ติดตามสินค้าด้วยรหัสเพื่อรับแจ้งเตือน)</p>');
}
function pollNotifs(){ // เช็คสถานะใหม่ทุก 2 วินาที
  if(role==='customer'){
    const mine=ls.get('tb_mine',{}),seen=ls.get('tb_seen',{});
    orders().filter(o=>mine[o.code]).forEach(o=>{
      if(seen[o.code]===undefined)seen[o.code]=o.log.length;
      if(o.log.length>seen[o.code]){toast(`🔔 ${o.code}: ${o.log[o.log.length-1].s}`);seen[o.code]=o.log.length}});
    ls.set('tb_seen',seen);
  }
  if(role==='admin'){const n=orders().filter(o=>o.unread).length;if(n>(pollNotifs.n||0))toast('💬 มีข้อความใหม่จากลูกค้า');pollNotifs.n=n}
}
setInterval(pollNotifs,2000);

/* ---------- แอดมิน ---------- */
function admin(){
  const all=orders().slice().reverse();
  $('view').innerHTML=`<h1>จัดการออเดอร์ (แอดมิน)</h1>`+(all.length?all.map(o=>{
    const st=statusList(o);
    return `<div class="card" style="margin-bottom:14px"><h3>รหัส ${o.code} ${o.unread?'<span class="badge">ข้อความใหม่</span>':''}</h3>
    <p>สินค้า: ${o.items.map(i=>`${i.e} ${i.name} (${i.size}) ×${i.qty} [${i.flowers.join(', ')} / ห่อ ${i.wrap}]${i.note?' การ์ด: '+esc(i.note):''}`).join('<br>')}</p>
    <p>ผู้สั่ง: ${esc(o.sender)} โทร ${esc(o.phone)}<br>ที่อยู่: ${esc(o.address)}<br>ผู้รับ: ${esc(o.receiver)}<br>${o.deliveryName} | ${o.pay} | <b>${baht(o.total)}</b></p>
    <label><b>สถานะสินค้า (ลูกค้าจะเห็นและได้รับแจ้งเตือน)</b></label>
    <select onchange="setStatus('${o.code}',+this.value)">${st.map((s,i)=>`<option value="${i}" ${i===o.status?'selected':''}>${s}</option>`).join('')}</select>
    ${chatHtml(o)}<div class="row"><input id="a_${o.code}" placeholder="ตอบลูกค้า" style="flex:1"><button class="btn sm green" onclick="sendMsg('${o.code}','admin','a_${o.code}')">ตอบ</button></div></div>`}).join('')
  :'<p>ยังไม่มีออเดอร์</p>');
  const a=orders();a.forEach(o=>o.unread=false);saveOrders(a);
}
function setStatus(code,i){
  const all=orders();const o=all.find(x=>x.code===code);o.status=i;o.log.push({s:statusList(o)[i],t:now()});saveOrders(all);toast('อัปเดตสถานะแล้ว');
}

if(role)start();
