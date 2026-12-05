// ===== EDIT HERE: WhatsApp number, products and prices (used by both pages) =====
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
// ===============================================================================

// One cart shared by index.html and shop.html
const CART_KEY = 'detreats-cart';
function loadCart() {
  const cart = {};
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY)) || {};
    for (const id in saved) if (P[id] && saved[id] > 0) cart[id] = Math.min(99, Math.floor(saved[id]));
  } catch {}
  return cart;
}
function saveCart(cart) { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} }
