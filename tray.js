const $ = s => document.querySelector(s);
const rp = n => 'Rp' + n.toLocaleString('en-US');
const cut = id => `assets/cut-${id}.webp`;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- intro story: [product, x%, y%, width%, step when it lands] -----
const SHOW = [
  ['melted',22,31,27,1], ['half',56,30,33,2], ['small',80,57,31,2],
  ['lotus',20,68,26,3], ['almond',43,72,21,3], ['cheese',63,76,20,3], ['original',83,23,21,3]
];
$('#show').innerHTML = SHOW.map(([id,x,y,w,s]) => `<span class="item" data-step="${s}" style="left:${x}%;top:${y}%;width:${w}%"><img src="${cut(id)}" alt="${P[id].name}"></span>`).join('');
const story = $('#story'), lines = [...$('#lines').children], items = [...$('#show').children];
function onScroll() {
  const r = story.getBoundingClientRect();
  const p = Math.max(0, Math.min(1, -r.top / (r.height - innerHeight)));
  const step = Math.min(4, Math.floor(p * 5));
  lines.forEach((l,i) => l.classList.toggle('on', i === step));
  items.forEach(el => el.classList.toggle('on', step >= +el.dataset.step));
  // close-up first, then pull back at the end
  const zoom = p < .72 ? 1.08 - p * .05 : Math.max(.74, 1.044 - (p - .72) * 1.6);
  $('#show').style.setProperty('--zoom', calm ? 1 : zoom.toFixed(3));
  bar();
}

// ----- shelf and your own tray -----
let cart = loadCart();
const ORDER = ['melted','small','quarter','half','original','almond','cheese','chocochip','lotus'];
const isCake = id => ['melted','small','quarter','half'].includes(id);
const label = id => P[id].name.replace('Burnt Cheesecake','Burnt').replace(' (cup)',' cup').replace(' Brownies','');
$('#shelf').innerHTML = ORDER.map(id => `<li data-cat="${isCake(id) ? 'cake' : 'brownie'}">
  <button class="treat" data-id="${id}" data-d="1" aria-label="Add ${P[id].name}, ${rp(P[id].price)}"><span><img src="${cut(id)}" alt=""></span><b>${label(id)}</b><small>${rp(P[id].price)}</small></button>
  <div class="ctl"><button data-id="${id}" data-d="-1" aria-label="Remove one ${P[id].name}">−</button><output data-out="${id}">0</output><button data-id="${id}" data-d="1" aria-label="Add one ${P[id].name}">+</button></div></li>`).join('');

function render(added) {
  const units = Object.entries(cart).flatMap(([id,n]) => Array(n).fill(id));
  const room = units.length > 12 ? 11 : 12;
  const newest = added ? units.lastIndexOf(added) : -1;
  let shown = units.map((id,i) => [id,i]).slice(0, room);
  if (newest >= room) shown[room - 1] = [added, newest];
  $('#mine').innerHTML = units.length
    ? shown.map(([id,i]) => `<button class="item${i === newest ? ' new' : ''}" data-id="${id}" data-d="-1" aria-label="Remove ${P[id].name}"><img src="${cut(id)}" alt=""></button>`).join('')
      + (units.length > room ? `<span class="more">+${units.length - room} more</span>` : '')
    : '<p class="hint">Your tray is empty</p>';
  ORDER.forEach(id => $(`[data-out="${id}"]`).value = cart[id] || 0);
  const sum = units.reduce((t,id) => t + P[id].price, 0);
  $('#view').innerHTML = units.length ? `View order<br>${units.length} item, ${rp(sum)}` : 'Tray is empty';
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-id]'); if (!b) return;
  const {id, d} = b.dataset;
  cart = loadCartSafe();
  cart[id] = Math.max(0, Math.min(99, (cart[id] || 0) + +d));
  if (!cart[id]) delete cart[id];
  saveCart(cart);
  render(+d > 0 ? id : null);
});
// if the browser blocks storage, keep the in-memory cart
function loadCartSafe() { try { localStorage.getItem(CART_KEY); return loadCart(); } catch { return cart; } }

$('.tabs').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  document.querySelectorAll('.tabs button').forEach(x => x.setAttribute('aria-pressed', x === t));
  document.querySelectorAll('#shelf li').forEach(li => li.hidden = t.dataset.cat !== 'all' && li.dataset.cat !== t.dataset.cat);
  $('#shelf').scrollLeft = 0;
});

function bar() {
  const picking = $('#pick').getBoundingClientRect().top < innerHeight * .5;
  $('#start').hidden = picking; $('#order').hidden = !picking;
}
const resync = () => { cart = loadCart(); render(); };
addEventListener('pageshow', e => { if (e.persisted) resync(); });
addEventListener('storage', resync);
addEventListener('scroll', onScroll, {passive:true});
addEventListener('resize', onScroll);
render(); onScroll();
