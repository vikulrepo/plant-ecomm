const products = [
  { id: 1, name: "Monstera Deliciosa", cat: "Large", price: 48, emoji: "🌿", bg: "#A9BFA0", meta: "Bright, indirect light", tag: "Bestseller" },
  { id: 2, name: "Snake Plant", cat: "Low light", price: 32, emoji: "🪴", bg: "#F2C9B8", meta: "Water every 3 weeks" },
  { id: 3, name: "Golden Barrel Cactus", cat: "Succulents", price: 22, emoji: "🌵", bg: "#EBD9A6", meta: "Full sun, little water" },
  { id: 4, name: "Calathea Orbifolia", cat: "Pet safe", price: 38, emoji: "🍃", bg: "#CFDCC8", meta: "Humid, shaded spots", tag: "Pet safe" },
  { id: 5, name: "Fiddle Leaf Fig", cat: "Large", price: 64, emoji: "🌳", bg: "#BFD3B8", meta: "Bright light, steady routine" },
  { id: 6, name: "ZZ Plant", cat: "Low light", price: 34, emoji: "🌱", bg: "#F6DCCF", meta: "Thrives on neglect" },
  { id: 7, name: "Echeveria Trio", cat: "Succulents", price: 18, emoji: "🪷", bg: "#F2C9B8", meta: "Sunny windowsill", tag: "New" },
  { id: 8, name: "Boston Fern", cat: "Pet safe", price: 28, emoji: "☘️", bg: "#A9BFA0", meta: "Keep soil moist" }
];

const $ = (s) => document.querySelector(s);
const money = (n) => `$${n.toFixed(2)}`;
let filter = "All";
let query = "";
let cart = load();

function load() {
  try { return JSON.parse(localStorage.getItem("fernhouse-cart")) || {}; }
  catch { return {}; }
}
function save() {
  try { localStorage.setItem("fernhouse-cart", JSON.stringify(cart)); } catch {}
}

function renderFilters() {
  const cats = ["All", ...new Set(products.map(p => p.cat))];
  $("#filters").innerHTML = cats.map(c =>
    `<button class="chip" role="tab" aria-selected="${c === filter}" data-cat="${c}">${c}</button>`
  ).join("");
}

function renderGrid() {
  const list = products.filter(p =>
    (filter === "All" || p.cat === filter) &&
    p.name.toLowerCase().includes(query)
  );
  $("#grid").innerHTML = list.map(p => `
    <article class="card">
      <div class="card-art" style="background:${p.bg}">
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
        <span>${p.emoji}</span>
      </div>
      <h3>${p.name}</h3>
      <p class="meta">${p.meta}</p>
      <div class="card-foot">
        <span class="price">${money(p.price)}</span>
        <button class="btn add" data-id="${p.id}">Add to cart</button>
      </div>
    </article>`).join("");
  $("#empty").hidden = list.length > 0;
}

function renderCart() {
  const entries = Object.entries(cart);
  const count = entries.reduce((s, [, q]) => s + q, 0);
  const total = entries.reduce((s, [id, q]) => s + products.find(p => p.id == id).price * q, 0);

  $("#cartCount").textContent = count;
  $("#cartTotal").textContent = money(total);
  $("#checkout").disabled = count === 0;

  $("#cartItems").innerHTML = entries.length
    ? entries.map(([id, q]) => {
        const p = products.find(x => x.id == id);
        return `<li class="cart-item">
          <div class="thumb" style="background:${p.bg}">${p.emoji}</div>
          <div>
            <strong>${p.name}</strong>
            <div class="qty">
              <button data-dec="${id}" aria-label="Decrease">−</button>
              <span>${q}</span>
              <button data-inc="${id}" aria-label="Increase">+</button>
            </div>
          </div>
          <div style="text-align:right">
            <div>${money(p.price * q)}</div>
            <button class="remove" data-remove="${id}">Remove</button>
          </div>
        </li>`;
      }).join("")
    : `<li class="empty">Your cart is empty. Add a plant from the greenhouse to get started.</li>`;
  save();
}

function toast(msg) {
  const t = $("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 2200);
}

function setCart(open) { document.body.classList.toggle("open", open); }

// Events
$("#filters").addEventListener("click", e => {
  if (!e.target.dataset.cat) return;
  filter = e.target.dataset.cat;
  renderFilters(); renderGrid();
});

$("#search").addEventListener("input", e => {
  query = e.target.value.trim().toLowerCase();
  renderGrid();
});

$("#grid").addEventListener("click", e => {
  const id = e.target.dataset.id;
  if (!id) return;
  cart[id] = (cart[id] || 0) + 1;
  renderCart();
  const badge = $("#cartCount");
  badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
  toast(`Added ${products.find(p => p.id == id).name} to cart`);
});

$("#cartItems").addEventListener("click", e => {
  const { inc, dec, remove } = e.target.dataset;
  if (inc) cart[inc]++;
  if (dec && --cart[dec] <= 0) delete cart[dec];
  if (remove) delete cart[remove];
  renderCart();
});

$("#openCart").onclick = () => setCart(true);
$("#closeCart").onclick = () => setCart(false);
$("#overlay").onclick = () => setCart(false);
document.addEventListener("keydown", e => e.key === "Escape" && setCart(false));

$("#checkout").onclick = () => {
  cart = {};
  renderCart();
  setCart(false);
  toast("Order placed. Your plants ship within 2 days.");
};

$("#newsletter").addEventListener("submit", e => {
  e.preventDefault();
  e.target.reset();
  toast("Subscribed. Watch your inbox next month.");
});

renderFilters();
renderGrid();
renderCart();
