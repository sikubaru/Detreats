// ===== EDIT HERE: WhatsApp number, products and prices =====
const WA = '6285775874005';
const P = {
  half:     {name:'Burnt Cheesecake Half',    price:130000, img:'size-half',    size:'10 × 10 × 7 cm'},
  quarter:  {name:'Burnt Cheesecake Quarter', price:70000,  img:'size-quarter', size:'10 × 5 × 7 cm'},
  small:    {name:'Burnt Cheesecake Small',   price:37000,  img:'size-small',   size:'10 × 2.5 × 7 cm'},
  melted:   {name:'Melted Cheesecake (cup)',  price:22000,  img:'melt-1'},
  original: {name:'Original Brownies',        price:10000,  img:'original'},
  almond:   {name:'Almond Brownies',          price:10000,  img:'almond'},
  cheese:   {name:'Cheese Brownies',          price:10000,  img:'cheese'},
  chocochip:{name:'Choco Chip Brownies',      price:10000,  img:'chocochip'},
  lotus:    {name:'Lotus Brownies',           price:12000,  img:'lotus'}
};
// ===========================================================
const $ = s => document.querySelector(s);
const rp = n => 'Rp' + n.toLocaleString('en-US');
const k = n => n / 1000 + 'k';
const src = id => `assets/${P[id].img}.webp`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

let cart = {};
try {
  const saved = JSON.parse(localStorage.getItem('detreats-cart')) || {};
  for (const id in saved) if (P[id] && saved[id] > 0) cart[id] = Math.min(99, Math.floor(saved[id]));
} catch {}

// brownies
$('#grid').innerHTML = ['original','lotus','almond','cheese','chocochip'].map(id => `
  <li class="card"><figure><img src="${src(id)}" alt="${P[id].name}" loading="lazy"></figure>
  <div><span><h3>${P[id].name.replace(' Brownies','')}</h3><p>${k(P[id].price)}</p></span>
  <button class="add" data-add="${id}" aria-label="Add ${P[id].name}">+</button></div></li>`).join('');

// size picker
let size = 'half', qty = 1;
const sizeIds = ['small','quarter','half'];
$('#sizes').innerHTML = sizeIds.map(id => `<button type="button" role="radio" data-size="${id}"><b>${P[id].name.split(' ').pop()}</b><span>${k(P[id].price)}</span></button>`).join('');
function pick(id, animate) {
  size = id;
  document.querySelectorAll('[data-size]').forEach(b => {
    const on = b.dataset.size === id;
    b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1;
  });
  const img = $('#sizeImg');
  img.src = src(id); img.alt = `${P[id].name}, ${P[id].size}`;
  if (animate) { img.classList.remove('swap'); void img.offsetWidth; img.classList.add('swap'); }
  $('#dim').textContent = 'Size ' + P[id].size;
  $('#sizePrice').textContent = k(P[id].price * qty);
}
$('#sizes').addEventListener('click', e => { const b = e.target.closest('[data-size]'); if (b) pick(b.dataset.size, true); });
$('#sizes').addEventListener('keydown', e => {
  const d = {ArrowDown:1, ArrowRight:1, ArrowUp:-1, ArrowLeft:-1}[e.key];
  if (!d) return;
  e.preventDefault();
  pick(sizeIds[(sizeIds.indexOf(size) + d + 3) % 3], true);
  $(`[data-size="${size}"]`).focus();
});
document.querySelectorAll('[data-q]').forEach(b => b.onclick = () => {
  qty = Math.max(1, Math.min(20, qty + +b.dataset.q));
  $('#sizeQty').value = qty; pick(size);
});
pick(size);

// cart
const totals = () => Object.entries(cart).reduce((t,[id,n]) => [t[0] + n, t[1] + n * P[id].price], [0,0]);
function render() {
  const [n, sum] = totals();
  $('#count').textContent = n;
  $('#lines').innerHTML = Object.entries(cart).map(([id,q]) => `<li><img src="${src(id)}" alt="">
    <span><b>${P[id].name}</b><br>${rp(P[id].price * q)}</span>
    <span class="step"><button type="button" data-id="${id}" data-d="-1" aria-label="Decrease ${P[id].name}">−</button><output>${q}</output><button type="button" data-id="${id}" data-d="1" aria-label="Increase ${P[id].name}">+</button></span></li>`).join('');
  $('#total').textContent = rp(sum);
  $('#empty').hidden = n > 0; $('#order').hidden = !n;
  $('#dock').hidden = !n || $('#cart').open;
  $('#dockInfo').textContent = `${n} item, ${rp(sum)}`;
  try { localStorage.setItem('detreats-cart', JSON.stringify(cart)); } catch {}
}
let timer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('on');
  clearTimeout(timer); timer = setTimeout(() => t.classList.remove('on'), 2200);
}
function fly(id, from) {
  if (calm || !from.animate) return;
  const a = from.getBoundingClientRect(), b = $('#openCart').getBoundingClientRect();
  const i = new Image(); i.src = src(id); i.className = 'fly'; i.alt = '';
  Object.assign(i.style, {left: a.left + a.width/2 - 35 + 'px', top: a.top - 20 + 'px', width:'70px', height:'70px'});
  document.body.append(i);
  const dx = b.left + b.width/2 - (a.left + a.width/2), dy = b.top - a.top + 10;
  i.animate([{transform:'none'}, {transform:`translate(${dx*.4}px,${dy*.7-90}px) scale(1.1)`, offset:.45}, {transform:`translate(${dx}px,${dy}px) scale(.2)`, opacity:.4}],
    {duration:750, easing:'cubic-bezier(.4,0,.2,1)'}).onfinish = () => {
      i.remove(); const c = $('#openCart'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
    };
}
function add(id, n, from) {
  cart[id] = Math.min(99, (cart[id] || 0) + n);
  render(); fly(id, from); toast(`${P[id].name} added to cart`);
}
document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]'); if (a) add(a.dataset.add, 1, a);
});
$('#addSize').onclick = e => add(size, qty, e.currentTarget);
$('#lines').addEventListener('click', e => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  const {id, d} = b.dataset;
  cart[id] = Math.min(99, cart[id] + +d); if (cart[id] < 1) delete cart[id];
  render();
  $(`#lines [data-id="${id}"][data-d="${d}"]`)?.focus();
});

const dlg = $('#cart');
const open = () => { dlg.showModal(); document.body.style.overflow = 'hidden'; render(); };
$('#openCart').onclick = $('#dock').onclick = open;
$('#closeCart').onclick = () => dlg.close();
$('#browse').onclick = () => { dlg.close(); $('#signature').scrollIntoView(); };
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { document.body.style.overflow = ''; render(); });

const form = $('#order');
const now = new Date();
form.tanggal.min = new Date(now - now.getTimezoneOffset() * 6e4).toISOString().slice(0,10);
form.addEventListener('change', () => {
  const send = form.cara.value === 'Delivery';
  $('#addr').hidden = !send; form.alamat.required = send;
});
function message() {
  const f = Object.fromEntries(new FormData(form));
  return ['Hi Detreats, I would like to order:', '',
    ...Object.entries(cart).map(([id,q]) => `• ${q}x ${P[id].name} = ${rp(P[id].price * q)}`),
    '', `Subtotal: ${rp(totals()[1])}`, '',
    `Name: ${f.nama}`, `Method: ${f.cara}`,
    f.cara === 'Delivery' ? `Address: ${f.alamat}` : null,
    `Date: ${new Date(f.tanggal + 'T00:00').toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'})}`,
    f.catatan ? `Notes: ${f.catatan}` : null
  ].filter(x => x !== null).join('\n');
}
form.addEventListener('submit', e => {
  e.preventDefault();
  const url = `https://wa.me/${WA}?text=${encodeURIComponent(message())}`;
  const w = window.open(url, '_blank');
  if (w) w.opener = null; else location.href = url;
});
$('#mitraWa').href = `https://wa.me/${WA}?text=` + encodeURIComponent('Hi Detreats, I am interested in a partnership and product samples.');

// partnership tabs
const tabs = [...document.querySelectorAll('[role=tab]')];
tabs.forEach(t => t.onclick = () => tabs.forEach(x => {
  x.setAttribute('aria-selected', x === t);
  document.getElementById(x.getAttribute('aria-controls')).hidden = x !== t;
}));

// motion
$('#track').innerHTML += $('#track').innerHTML;
const fan = $('#fan');
let ticking = false;
function onScroll() {
  ticking = false;
  const r = fan.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, (innerHeight - r.top) / (innerHeight * .75)));
  fan.style.setProperty('--s', calm ? 1 : p.toFixed(3));
  if (!calm && scrollY < innerHeight) $('#heroImg').style.transform = `translateY(${scrollY * .08}px)`;
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, {passive:true});
onScroll();
render();
