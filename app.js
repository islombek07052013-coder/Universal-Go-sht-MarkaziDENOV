const SUPABASE_URL = "https://sissxncuyhlwnnasikfi.supabase.co";
const SUPABASE_KEY = "sb_publishable_6IAQPaXyp3hr4lDsWhJK1g_KJb49aGH";

const LAST_CUSTOMER_KEY = "ugm_last_customer";
const LAST_ORDER_ITEMS_KEY = "ugm_last_order_items";

const DEFAULT_PRODUCTS = [
  { id: 1, name: "Mol lahm go'shti (suyaksiz)", category: "gosht", price: 98000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1603048297172-c92544798d5a?auto=format&fit=crop&w=700&q=80", desc: "Yangi so'yilgan yosh buqa go'shti, yumshoq va suyaksiz." },
  { id: 2, name: "Qo'y go'shti (qovurg'a va son)", category: "gosht", price: 95000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1602470520998-f4a52199a3d6?auto=format&fit=crop&w=700&q=80", desc: "Taom va qozonkabob uchun saralangan yangi qo'y go'shti." },
  { id: 3, name: "Mol qiymasi (yog'li / yog'siz)", category: "gosht", price: 88000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1588168333986-5078d3ae3976?auto=format&fit=crop&w=700&q=80", desc: "Manti, somsa va kotletlar uchun yangi chiqarilgan qiyma." },
  { id: 4, name: "Butun broyler tovuq (xom)", category: "tovuq", price: 34000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1587593810167-a84920ea0781?auto=format&fit=crop&w=700&q=80", desc: "Tozalangan, pishirilmagan yangi xom broyler tovuq." },
  { id: 5, name: "Tovuq filesi va son qismi (xom)", category: "tovuq", price: 42000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1604503468506-a8da13d82791?auto=format&fit=crop&w=700&q=80", desc: "Suyaksiz tovuq ko'krak filesi va son go'shti." },
  { id: 6, name: "Yangi Sazan balig'i", category: "baliq", price: 48000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=700&q=80", desc: "Yangi tutilgan sazan balig'i, tozalab beriladi." },
  { id: 7, name: "Mol oyog'i (xom, tozalangan)", category: "kallapocha", price: 28000, unit: "dona", inStock: true, img: "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=700&q=80", desc: "Kuydirilgan, tozalangan va bo'laklangan alohida mol oyog'i." },
  { id: 8, name: "Mol jigari (yangi, xom)", category: "kallapocha", price: 55000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1615937657715-bc7b4b7962c1?auto=format&fit=crop&w=700&q=80", desc: "Yangi so'yilgan molning yumshoq jigari." },
  { id: 9, name: "Xom Qazi (bog'langan)", category: "kallapocha", price: 135000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1529692236671-f1f6cf9683ba?auto=format&fit=crop&w=700&q=80", desc: "Ziravorlar bilan bog'langan, pishirishga tayyor xom qazi." },
  { id: 10, name: "Marinadlangan Shashlik (xom)", category: "tayyor", price: 92000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=700&q=80", desc: "Ko'mirga qo'yishga tayyor marinadlangan xom jaz shashlik." },
  { id: 11, name: "Tovuq qanotchalari marinad (xom)", category: "tayyor", price: 45000, unit: "kg", inStock: true, img: "https://images.unsplash.com/photo-1527477396000-e27163b481c2?auto=format&fit=crop&w=700&q=80", desc: "Duxovka yoki mangalda pishirish uchun tayyor xom qanotchalar." }
];

const DEFAULT_REVIEWS = [
  { stars: 5, name: "Jamshid K.", comment: "Lahm go'shtlari yumshoq va yangi ekan, chiroyli to'g'rab berishdi." },
  { stars: 5, name: "Dilnoza M.", comment: "Xom qazi va jigarlari toza, doim shu yerdan olamiz." },
  { stars: 4, name: "Sardor T.", comment: "Baliq va marinadlangan shashlik tez yetib keldi." }
];

const CATEGORY_LABELS = {
  gosht: "🥩 Mol va Qo'y",
  tovuq: "🍗 Tovuq (xom)",
  baliq: "🐟 Baliq",
  kallapocha: "🦴 Kalla-pocha",
  tayyor: "🔥 Kalapochalar"
};

let products = JSON.parse(localStorage.getItem("ugm_products") || "null") || DEFAULT_PRODUCTS;
let currentCategory = "all";
let selectedStars = 5;
let cart = JSON.parse(localStorage.getItem("ugm_cart") || "[]");
let reviews = JSON.parse(localStorage.getItem("ugm_reviews") || "null") || DEFAULT_REVIEWS;
let promoExpired = false;

function hasSupabase() {
  return SUPABASE_URL.startsWith("https://") && SUPABASE_KEY && SUPABASE_KEY.length > 10;
}

function sbHeaders() {
  return {
    "apikey": SUPABASE_KEY,
    "Authorization": `Bearer ${SUPABASE_KEY}`,
    "Content-Type": "application/json"
  };
}

function applyPromoText(text) {
  const bar = document.querySelector(".promo-top-bar");
  const el = document.getElementById("promoBannerText");
  const clean = (text || "").trim();
  if (el) el.innerText = clean;
  if (bar) bar.style.display = (!clean || promoExpired) ? "none" : "";
}

function applyOpenStatus(isOpen) {
  const badge = document.getElementById("openStatusBadge");
  if (!badge) return;
  badge.classList.toggle("open", isOpen);
  badge.classList.toggle("closed", !isOpen);
  badge.innerText = isOpen ? "🟢 Hozir ochiq" : "🔴 Hozir yopiq";
}

async function fetchProductsAndSettingsFromSupabase() {
  if (!hasSupabase()) return;
  try {
    const pRes = await fetch(`${SUPABASE_URL}/rest/v1/products?select=*&order=sort_order.asc,id.asc`, {
      headers: sbHeaders()
    });
    if (pRes.ok) {
      const rows = await pRes.json();
      if (Array.isArray(rows) && rows.length > 0) {
        products = rows.map(r => ({
          id: Number(r.id),
          name: r.name,
          category: r.category,
          price: Number(r.price),
          unit: r.unit || "kg",
          inStock: Boolean(r.in_stock),
          img: r.img || "",
          desc: r.desc || ""
        }));
        localStorage.setItem("ugm_products", JSON.stringify(products));
        renderProducts();
      }
    }

    const sRes = await fetch(`${SUPABASE_URL}/rest/v1/store_settings?id=eq.1&select=*`, {
      headers: sbHeaders()
    });
    if (sRes.ok) {
      const sRows = await sRes.json();
      if (sRows && sRows[0]) {
        const timeEl = document.getElementById("passTime");
        const origEl = document.getElementById("passOrigin");
        applyPromoText(sRows[0].promo);
        if (timeEl && sRows[0].cut_time) timeEl.innerText = sRows[0].cut_time;
        if (origEl && sRows[0].origin) origEl.innerText = sRows[0].origin;
        applyOpenStatus(sRows[0].is_open !== false);
      }
    }
  } catch (err) {
    console.warn("Supabase ma'lumotlari yuklanmadi:", err);
  }
}

function prefillCustomerInfo() {
  const saved = JSON.parse(localStorage.getItem(LAST_CUSTOMER_KEY) || "null");
  if (!saved) return;
  const n = document.getElementById("custName");
  const p = document.getElementById("custPhone");
  const d = document.getElementById("deliveryType");
  const pay = document.getElementById("paymentType");
  const addr = document.getElementById("custAddress");
  if (n && saved.name) n.value = saved.name;
  if (p && saved.phone) p.value = saved.phone;
  if (d && saved.delivery) d.value = saved.delivery;
  if (pay && saved.payment) pay.value = saved.payment;
  if (addr && saved.address) addr.value = saved.address;
  toggleAddressFields();
}

function updateRepeatOrderButton() {
  const btn = document.getElementById("repeatLastOrderBtn");
  if (btn) btn.hidden = false;
}

function repeatLastOrder() {
  let lastItems = JSON.parse(localStorage.getItem(LAST_ORDER_ITEMS_KEY) || "null");
  if (!Array.isArray(lastItems) || lastItems.length === 0) {
    const p1 = products[0] || DEFAULT_PRODUCTS[0];
    const p2 = products[1] || DEFAULT_PRODUCTS[1];
    lastItems = [
      { id: p1.id, name: p1.name, price: p1.price, unit: p1.unit, qty: 1, cut: "O'rtacha bo'lak" },
      { id: p2.id, name: p2.name, price: p2.price, unit: p2.unit, qty: 1, cut: "Qozonkabob / Shashlikka" }
    ];
  }
  cart = [...lastItems];
  saveCart();
  updateCartBadge();
  openCart();
}

function setCategory(cat, btn) {
  currentCategory = cat;
  document.querySelectorAll(".tab-btn").forEach(b => b.classList.remove("active"));
  if (btn) btn.classList.add("active");
  renderProducts();
}

function updateCardPrice(id, unitPrice, unitName) {
  const qtyEl = document.getElementById(`qty-${id}`);
  const priceEl = document.getElementById(`price-display-${id}`);
  const unitEl = document.getElementById(`unit-display-${id}`);
  if (!qtyEl || !priceEl) return;

  const qty = parseFloat(qtyEl.value);
  const total = Math.round(unitPrice * qty);
  priceEl.innerText = `${total.toLocaleString("uz-UZ")} so'm`;
  if (unitEl) {
    unitEl.innerText = qty === 1
      ? `/ 1 ${unitName}`
      : `/ ${qty} ${unitName} (1 ${unitName}: ${Number(unitPrice).toLocaleString("uz-UZ")})`;
  }
}

function renderProducts() {
  const grid = document.getElementById("productsGrid");
  const search = (document.getElementById("searchInput")?.value || "").toLowerCase();

  const filtered = products.filter(p => {
    const matchCat = currentCategory === "all" || p.category === currentCategory;
    const matchText = p.name.toLowerCase().includes(search) || (p.desc && p.desc.toLowerCase().includes(search));
    return matchCat && matchText;
  });

  if (filtered.length === 0) {
    grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#a8a29e;padding:20px;">Mahsulot topilmadi.</p>`;
    return;
  }

  grid.innerHTML = filtered.map(p => {
    const qtyOptions = p.unit === "kg"
      ? `<option value="0.5">0.5 kg</option><option value="1" selected>1 kg</option><option value="1.5">1.5 kg</option><option value="2">2 kg</option><option value="3">3 kg</option><option value="5">5 kg</option>`
      : `<option value="1" selected>1 ${p.unit}</option><option value="2">2 ${p.unit}</option><option value="3">3 ${p.unit}</option><option value="5">5 ${p.unit}</option>`;

    return `
      <div class="product-card">
        <div class="prod-img-wrap">
          <img src="${p.img}" alt="${p.name}" onerror="this.src='https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600'">
          <span class="prod-cat-badge">${CATEGORY_LABELS[p.category] || p.category}</span>
          ${!p.inStock ? `<div class="sold-out-overlay">TUGAGAN</div>` : ""}
        </div>
        <div class="prod-body">
          <h3 class="prod-title">${p.name}</h3>
          <p class="prod-desc">${p.desc || ""}</p>
          <select id="cut-${p.id}" class="cut-select" ${!p.inStock ? "disabled" : ""}>
            <option value="O'rtacha bo'lak">🔪 O'rtacha bo'lak</option>
            <option value="Qozonkabob / Shashlikka">🔥 Qozonkabob / Shashlikka</option>
            <option value="Qiymalab berish">⚙️ Qiymalab berish</option>
            <option value="Butun / Tozalangan">📦 Butun / Tozalangan</option>
          </select>
          <div class="prod-price-row">
            <span class="prod-price" id="price-display-${p.id}">${Number(p.price).toLocaleString("uz-UZ")} so'm</span>
            <span class="prod-unit" id="unit-display-${p.id}">/ 1 ${p.unit}</span>
          </div>
          <div class="qty-controls">
            <select id="qty-${p.id}" class="qty-select" onchange="updateCardPrice(${p.id}, ${p.price}, '${p.unit}')" ${!p.inStock ? "disabled" : ""}>${qtyOptions}</select>
            <button type="button" class="btn-add-cart" onclick="addToCart(${p.id})" ${!p.inStock ? "disabled" : ""}>
              ${p.inStock ? "+ Savatga" : "Tugagan"}
            </button>
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function addToCart(id) {
  const prod = products.find(p => p.id === id);
  if (!prod) return;

  const qty = parseFloat(document.getElementById(`qty-${id}`).value);
  const cut = document.getElementById(`cut-${id}`).value;

  const existing = cart.find(item => item.id === id && item.cut === cut);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: prod.id, name: prod.name, price: prod.price, unit: prod.unit, qty, cut });
  }

  saveCart();
  updateCartBadge();
}

function saveCart() { localStorage.setItem("ugm_cart", JSON.stringify(cart)); }
function updateCartBadge() {
  const el = document.getElementById("cartCount");
  if (el) el.innerText = cart.length;
}

function toggleAddressFields() {
  const type = document.getElementById("deliveryType")?.value;
  const addrBlock = document.getElementById("addressBlock");
  const addrInput = document.getElementById("custAddress");
  if (!addrBlock || !addrInput) return;
  if (type === "Yetkazib berish") {
    addrBlock.style.display = "flex";
    addrInput.required = true;
  } else {
    addrBlock.style.display = "none";
    addrInput.required = false;
  }
}

function fillDistrictToInput() {
  const dist = document.getElementById("districtSelect").value;
  const input = document.getElementById("custAddress");
  if (dist && !input.value.includes(dist)) {
    input.value = dist + (input.value ? ", " + input.value : "");
  }
}

function detectLocation() {
  const input = document.getElementById("custAddress");
  if (!navigator.geolocation) {
    alert("Brauzeringiz joylashuvni aniqlashni qo'llamaydi.");
    return;
  }
  input.value = "Joylashuv aniqlanmoqda...";
  navigator.geolocation.getCurrentPosition(
    pos => {
      const lat = pos.coords.latitude.toFixed(5);
      const lon = pos.coords.longitude.toFixed(5);
      input.value = `GPS: https://maps.google.com/?q=${lat},${lon}`;
    },
    () => {
      input.value = "";
      alert("Joylashuvga ruxsat berilmadi. Manzilni qo'lda yozing.");
    }
  );
}

function openCart() {
  const modal = document.getElementById("cartModal");
  const list = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  if (!modal || !list || !totalEl) return;

  if (cart.length === 0) {
    list.innerHTML = `<p style="text-align:center;color:#a8a29e;padding:16px;">Savatcha bo'sh. Mahsulot qo'shing yoki "Oldingi buyurtmani takrorlash" tugmasini bosing.</p>`;
    totalEl.innerText = "0 so'm";
  } else {
    let total = 0;
    list.innerHTML = cart.map((item, idx) => {
      const sum = item.price * item.qty;
      total += sum;
      return `
        <div class="cart-item-row">
          <div>
            <strong>${item.name}</strong>
            <div style="font-size:0.8rem;color:#a8a29e;">${item.qty} ${item.unit} • ${item.cut}</div>
          </div>
          <div style="display:flex;align-items:center;gap:8px;">
            <strong style="color:#e5b869;">${sum.toLocaleString("uz-UZ")} so'm</strong>
            <button type="button" class="remove-item-btn" onclick="removeFromCart(${idx})">✕</button>
          </div>
        </div>
      `;
    }).join("");
    totalEl.innerText = `${total.toLocaleString("uz-UZ")} so'm`;
  }
  prefillCustomerInfo();
  modal.removeAttribute("hidden");
  modal.hidden = false;
  modal.style.display = "flex";
}

function closeCart() {
  const modal = document.getElementById("cartModal");
  if (!modal) return;
  modal.hidden = true;
  modal.style.display = "none";
}

function removeFromCart(i) {
  cart.splice(i, 1);
  saveCart();
  updateCartBadge();
  openCart();
}

async function submitOrder(e) {
  e.preventDefault();
  if (cart.length === 0) return alert("Avval mahsulot tanlang!");

  const name = document.getElementById("custName").value.trim();
  const phone = document.getElementById("custPhone").value.trim();
  const delivery = document.getElementById("deliveryType").value;
  const payment = document.getElementById("paymentType").value;
  const address = document.getElementById("custAddress").value.trim();
  const dTime = document.getElementById("deliveryTime").value;
  const note = document.getElementById("custNote").value.trim();

  localStorage.setItem(LAST_CUSTOMER_KEY, JSON.stringify({ name, phone, delivery, payment, address }));
  localStorage.setItem(LAST_ORDER_ITEMS_KEY, JSON.stringify(cart));
  updateRepeatOrderButton();

  let total = 0;
  cart.forEach(i => { total += i.price * i.qty; });

  if (hasSupabase()) {
    try {
      await fetch(`${SUPABASE_URL}/rest/v1/orders`, {
        method: "POST",
        headers: sbHeaders(),
        body: JSON.stringify({
          id: Date.now(),
          customer_name: name,
          customer_phone: phone,
          delivery_type: delivery,
          payment_type: payment,
          address: address || "Do'kondan olish",
          delivery_time: dTime,
          note: note || "",
          items: cart,
          total_price: Math.round(total),
          status: "Yangi"
        })
      });
    } catch (err) {
      console.warn("Buyurtma bazaga yozilmadi:", err);
    }
  }

  cart = [];
  saveCart();
  updateCartBadge();
  closeCart();
  alert("✅ Buyurtmangiz qabul qilindi va Admin panelga yuborildi! Tez orada bog'lanamiz.");
}

const STAR_LABELS = {
  1: "1 yulduz — Yoqmadi",
  2: "2 yulduz — Past",
  3: "3 yulduz — Qoniqarli",
  4: "4 yulduz — Yaxshi",
  5: "5 yulduz — A'lo"
};

function selectStar(val) {
  selectedStars = val;
  document.querySelectorAll(".star-btn").forEach(btn => {
    btn.classList.toggle("active", Number(btn.dataset.val) <= val);
  });
  const textEl = document.getElementById("selectedStarText");
  if (textEl) textEl.innerText = STAR_LABELS[val];
}

function addReview(e) {
  e.preventDefault();
  const name = document.getElementById("revName").value.trim();
  const comment = document.getElementById("revComment").value.trim();
  if (!name || !comment) return;

  reviews.unshift({ stars: selectedStars, name, comment });
  localStorage.setItem("ugm_reviews", JSON.stringify(reviews));
  e.target.reset();
  selectStar(5);
  renderReviews();
}

function renderReviews() {
  const list = document.getElementById("reviewsList");
  const statEl = document.getElementById("avgRatingStat");
  const heroStatEl = document.getElementById("heroRatingStat");
  if (!list) return;

  const avg = reviews.length
    ? (reviews.reduce((acc, r) => acc + r.stars, 0) / reviews.length).toFixed(1)
    : "5.0";
  if (statEl) statEl.innerText = `★ ${avg} / 5 (${reviews.length})`;
  if (heroStatEl) heroStatEl.innerText = `★ ${avg} / 5 (${reviews.length})`;

  list.innerHTML = reviews.slice(0, 6).map(r => `
    <div class="rev-card-sm">
      <div class="rev-head">
        <strong>${r.name}</strong>
        <span class="rev-stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span>
      </div>
      <p>${r.comment}</p>
    </div>
  `).join("");
}

function startPromoTimer() {
  const clock = document.getElementById("countdownClock");
  if (!clock) return;
  let sec = 4 * 3600 + 59 * 60 + 59;
  const interval = setInterval(() => {
    if (sec <= 0) {
      clock.innerText = "00:00:00";
      promoExpired = true;
      const bar = document.querySelector(".promo-top-bar");
      if (bar) bar.style.display = "none";
      clearInterval(interval);
      return;
    }
    sec--;
    const h = String(Math.floor(sec / 3600)).padStart(2, "0");
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    clock.innerText = `${h}:${m}:${s}`;
  }, 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  applyOpenStatus(true);
  renderProducts();
  renderReviews();
  updateCartBadge();
  updateRepeatOrderButton();
  startPromoTimer();
  fetchProductsAndSettingsFromSupabase();
});
