/* Ember & Moshla — menu, ordering, reservation, AI Assistant chat and admin panel.
   All data lives in localStorage, so admin changes show up on the website. */
"use strict";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const taka = n => "৳" + Number(n).toLocaleString("en-IN");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const uid = p => p + "-" + Date.now().toString(36).toUpperCase().slice(-6);

/* ---------- default data ---------- */
const DEFAULT_MENU = [
  { id: "m1", name: "Mutton Kacchi Biryani", cat: "Biryani", price: 420, oldPrice: 480, emoji: "🍛", tag: "Bestseller", available: true,
    desc: "Sealed-handi kacchi with tender mutton, aloo and saffron rice. Served with borhani." },
  { id: "m2", name: "Chicken Biryani", cat: "Biryani", price: 280, oldPrice: 0, emoji: "🍗", tag: "", available: true,
    desc: "Dum-cooked chicken layered with basmati, fried onion and mint." },
  { id: "m3", name: "Beef Tehari", cat: "Biryani", price: 320, oldPrice: 0, emoji: "🥘", tag: "", available: true, spicy: true,
    desc: "Old-Dhaka style tehari, mustard-oil tempering, green chilli kick." },
  { id: "m4", name: "Beef Sheek Kebab (4 pc)", cat: "Kebab & Grill", price: 340, oldPrice: 0, emoji: "🍢", tag: "Charcoal", available: true,
    desc: "Hand-minced beef, raw papaya and garam moshla, grilled over real charcoal." },
  { id: "m5", name: "Chicken Tikka (Half)", cat: "Kebab & Grill", price: 360, oldPrice: 400, emoji: "🍗", tag: "", available: true,
    desc: "Overnight-marinated tikka, basted with mustard oil, served with naan." },
  { id: "m6", name: "Mutton Boti Kebab", cat: "Kebab & Grill", price: 460, oldPrice: 0, emoji: "🥩", tag: "Chef's pick", available: true,
    desc: "Charred mutton cubes with onion, capsicum and lemon." },
  { id: "m7", name: "Beef Kala Bhuna", cat: "Curries", price: 380, oldPrice: 0, emoji: "🍲", tag: "Spicy", available: true, spicy: true,
    desc: "Slow-darkened beef curry, Chittagong style. Best with plain rice or naan." },
  { id: "m8", name: "Chicken Roast (Quarter)", cat: "Curries", price: 300, oldPrice: 0, emoji: "🍗", tag: "", available: true,
    desc: "Biye-bari style roast in a rich onion-yoghurt gravy." },
  { id: "m9", name: "Dal Makhani & Mixed Veg", cat: "Curries", price: 220, oldPrice: 0, emoji: "🥦", tag: "Vegetarian", available: true, veg: true,
    desc: "Black dal simmered overnight with seasonal vegetables." },
  { id: "m10", name: "Butter Naan", cat: "Breads & Rice", price: 60, oldPrice: 0, emoji: "🫓", tag: "", available: true, veg: true,
    desc: "Tandoor naan brushed with butter and kalonji." },
  { id: "m11", name: "Plain Polao", cat: "Breads & Rice", price: 150, oldPrice: 0, emoji: "🍚", tag: "", available: true, veg: true,
    desc: "Ghee polao with beresta — the roast's best friend." },
  { id: "m12", name: "Borhani (Glass)", cat: "Drinks & Dessert", price: 90, oldPrice: 0, emoji: "🥛", tag: "", available: true, veg: true,
    desc: "Spiced yoghurt drink, whisked fresh in small batches." },
  { id: "m13", name: "Sweet Lassi", cat: "Drinks & Dessert", price: 120, oldPrice: 0, emoji: "🥤", tag: "", available: true, veg: true,
    desc: "Thick curd lassi with a malai top." },
  { id: "m14", name: "Firni (Clay Pot)", cat: "Drinks & Dessert", price: 110, oldPrice: 130, emoji: "🍮", tag: "", available: true, veg: true,
    desc: "Slow-set rice firni in a clay pot, pistachio on top." },
  { id: "m15", name: "Jali Kebab (2 pc)", cat: "Kebab & Grill", price: 180, oldPrice: 0, emoji: "🧆", tag: "", available: false,
    desc: "Lacy-egg wrapped beef kebab. Back on the grill this weekend." },
];

const DEFAULT_SETTINGS = {
  announcement: "Free delivery inside Savar on orders over ৳800",
  hours: "11:00 AM – 11:00 PM",
  phone: "+880 1700-000000",
  address: "House 12, Bank Colony Road, Savar, Dhaka 1340",
  deliveryFee: 60,
  freeOver: 800,
};

const store = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem("emberMoshla_" + key);
      return raw ? JSON.parse(raw) : structuredClone(fallback);
    } catch { return structuredClone(fallback); }
  },
  set(key, value) { localStorage.setItem("emberMoshla_" + key, JSON.stringify(value)); },
  has(key) { return localStorage.getItem("emberMoshla_" + key) !== null; },
};

/* Seed a little sample activity the first time, so the admin dashboard is alive. */
function seed() {
  if (!store.has("orders")) store.set("orders", [
    { id: "ORD-DEMO1", name: "Tanvir Hasan", phone: "01712345678", address: "Bank Colony, Savar",
      items: [{ name: "Mutton Kacchi Biryani", qty: 2, price: 420 }], total: 900, status: "Delivered",
      at: "Today, 1:20 PM" },
    { id: "ORD-DEMO2", name: "Sharmin Akter", phone: "01812345678", address: "Ashulia, near EPZ gate",
      items: [{ name: "Beef Sheek Kebab (4 pc)", qty: 1, price: 340 }, { name: "Butter Naan", qty: 4, price: 60 }],
      total: 640, status: "Preparing", at: "Today, 6:45 PM" },
  ]);
  if (!store.has("reservations")) store.set("reservations", [
    { id: "RSV-DEMO1", name: "Rahim Uddin", phone: "01912345678", date: "Tomorrow", time: "7:30 PM",
      guests: "6", note: "Family dinner, first floor if possible", status: "Confirmed" },
  ]);
  if (!store.has("messages")) store.set("messages", [
    { id: "MSG-DEMO1", name: "Nusrat Jahan", contact: "01612345678",
      text: "Do you take catering orders for 40 people?", status: "New", at: "Today, 11:05 AM" },
  ]);
}
seed();

/* promo codes: percent off (capped) or flat off over a minimum subtotal */
const PROMOS = {
  EMBER10: { label: "10% off (up to ৳200)", off: sub => Math.min(200, Math.round(sub * 0.10)) },
  KACCHI50: { label: "৳50 off orders over ৳500", min: 500, off: () => 50 },
  FREEDEL: { label: "Free delivery", freeDelivery: true, off: () => 0 },
};

const getMenu = () => store.get("menu", DEFAULT_MENU);
const getSettings = () => ({ ...DEFAULT_SETTINGS, ...store.get("settings", {}) });

/* taste helpers — explicit flags win, keywords are the fallback for admin-added dishes */
const isSpicy = m => m.spicy ?? /spicy|chilli|kala bhuna|tehari/i.test(m.name + " " + m.tag + " " + m.desc);
const isVeg = m => m.veg ?? /vegetarian|dal|mixed veg|naan|polao|borhani|lassi|firni/i.test(m.name + " " + m.tag);

/* ================= WEBSITE ================= */
if ($("#menuGrid")) initSite();

function initSite() {
  const settings = getSettings();
  $("#announceBar").textContent = settings.announcement;
  $("#factHours").textContent = settings.hours.replace(":00", "").replace(":00", "");
  $("#visitHours").textContent = "Open daily, " + settings.hours;
  $("#visitAddress").textContent = settings.address;
  $("#visitPhone").textContent = settings.phone;
  $("#visitPhone").href = "tel:" + settings.phone.replace(/[^+\d]/g, "");
  $("#visitFee").textContent = taka(settings.deliveryFee);
  $("#year").textContent = new Date().getFullYear();

  /* mobile nav */
  $("#navToggle").addEventListener("click", e => {
    const open = $("#mainNav").classList.toggle("open");
    e.currentTarget.setAttribute("aria-expanded", String(open));
  });
  $$("#mainNav a").forEach(a => a.addEventListener("click", () => $("#mainNav").classList.remove("open")));

  /* reveal on scroll */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: .12 });
  $$(".reveal").forEach(el => io.observe(el));

  /* ----- menu ----- */
  let activeCat = "All", query = "", sortBy = "featured", diet = "all", favOnly = false;
  const favourites = new Set(store.get("favourites", []));
  const menu = getMenu();
  const cats = ["All", ...new Set(menu.map(m => m.cat))];
  $("#chipRow").innerHTML = cats.map(c =>
    `<button class="chip${c === "All" ? " active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
  $$("#chipRow .chip").forEach(chip => chip.addEventListener("click", () => {
    activeCat = chip.dataset.cat;
    $$("#chipRow .chip").forEach(c => c.classList.toggle("active", c === chip));
    renderMenu();
  }));
  $("#menuSearch").addEventListener("input", e => { query = e.target.value.trim().toLowerCase(); renderMenu(); });
  $("#menuSort").addEventListener("change", e => { sortBy = e.target.value; renderMenu(); });
  $("#printMenuBtn").addEventListener("click", () => window.print());
  $("#favToggle").addEventListener("click", e => {
    favOnly = !favOnly;
    e.currentTarget.classList.toggle("active", favOnly);
    e.currentTarget.setAttribute("aria-pressed", String(favOnly));
    renderMenu();
  });
  $$("#dietRow .chip").forEach(chip => chip.addEventListener("click", () => {
    diet = chip.dataset.diet;
    $$("#dietRow .chip").forEach(c => c.classList.toggle("active", c === chip));
    renderMenu();
  }));

  function renderMenu() {
    const list = menu.filter(m =>
      (activeCat === "All" || m.cat === activeCat) &&
      (!query || (m.name + " " + m.desc + " " + m.cat).toLowerCase().includes(query)) &&
      (diet === "all" || (diet === "spicy" ? isSpicy(m) : isVeg(m))) &&
      (!favOnly || favourites.has(m.id)));
    if (sortBy === "price-low") list.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-high") list.sort((a, b) => b.price - a.price);
    else if (sortBy === "name") list.sort((a, b) => a.name.localeCompare(b.name));
    $("#menuGrid").innerHTML = list.map(m => `
      <article class="dish${m.available ? "" : " sold-out"}">
        <button class="fav-btn${favourites.has(m.id) ? " on" : ""}" data-fav="${esc(m.id)}"
          aria-pressed="${favourites.has(m.id)}" aria-label="Save ${esc(m.name)} as favourite">${favourites.has(m.id) ? "❤️" : "🤍"}</button>
        <div class="dish-top"><span class="dish-emoji">${esc(m.emoji || "🍽️")}</span>
          ${m.tag ? `<span class="dish-tag">${esc(m.tag)}</span>` : ""}</div>
        <h3>${esc(m.name)}</h3>
        ${(isSpicy(m) || isVeg(m)) ? `<div class="dish-badges">${isSpicy(m) ? '<span class="dish-badge spicy">🌶️ Spicy</span>' : ""}${isVeg(m) ? '<span class="dish-badge veg">🥦 Vegetarian</span>' : ""}</div>` : ""}
        <p>${esc(m.desc)}</p>
        <div class="dish-foot">
          <span class="dish-price">${m.oldPrice > m.price ? `<s>${taka(m.oldPrice)}</s>` : ""}${taka(m.price)}</span>
          <span class="dish-actions">
            <button class="details-btn" data-details="${esc(m.id)}">Details</button>
            <button class="add-btn" data-add="${esc(m.id)}" ${m.available ? "" : "disabled"}>
              ${m.available ? "Add +" : "Sold out"}</button>
          </span>
        </div>
      </article>`).join("");
    $("#menuEmpty").hidden = list.length > 0;
    if (!list.length) $("#menuEmpty").textContent = favOnly && !favourites.size
      ? "No favourites yet — tap the 🤍 on any dish to save it here."
      : "Nothing matches that search. Try “kacchi” or clear the filter.";
    $$("[data-add]").forEach(b => b.addEventListener("click", () => addToCart(b.dataset.add)));
    $$("[data-details]").forEach(b => b.addEventListener("click", () => openDishModal(b.dataset.details)));
    $$("[data-fav]").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.fav, item = menu.find(m => m.id === id);
      if (favourites.has(id)) { favourites.delete(id); toast(item.name + " removed from favourites"); }
      else { favourites.add(id); toast(item.name + " saved to favourites ❤️"); }
      store.set("favourites", [...favourites]);
      renderMenu();
    }));
  }
  renderMenu();

  /* ----- dish detail modal ----- */
  let modalDish = null, modalQty = 1;
  function openDishModal(id) {
    modalDish = menu.find(m => m.id === id);
    if (!modalDish) return;
    modalQty = 1;
    $("#dishModalEmoji").textContent = modalDish.emoji || "🍽️";
    $("#dishModalCat").textContent = modalDish.cat + (modalDish.tag ? " · " + modalDish.tag : "");
    $("#dishModalName").textContent = modalDish.name;
    $("#dishModalBadges").innerHTML =
      (isSpicy(modalDish) ? '<span class="dish-badge spicy">🌶️ Spicy</span>' : "") +
      (isVeg(modalDish) ? '<span class="dish-badge veg">🥦 Vegetarian</span>' : "");
    $("#dishModalDesc").textContent = modalDish.desc;
    $("#dishModalQty").textContent = modalQty;
    $("#dishModalPrice").innerHTML =
      (modalDish.oldPrice > modalDish.price ? `<s>${taka(modalDish.oldPrice)}</s>` : "") + taka(modalDish.price);
    const addBtn = $("#dishModalAdd");
    addBtn.disabled = !modalDish.available;
    addBtn.textContent = modalDish.available ? "Add to order" : "Sold out right now";
    $("#dishModal").hidden = false;
    $("#dishModalClose").focus();
  }
  const closeDishModal = () => { $("#dishModal").hidden = true; };
  $("#dishModalClose").addEventListener("click", closeDishModal);
  $("#dishModal").addEventListener("click", e => { if (e.target.id === "dishModal") closeDishModal(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDishModal(); });
  $("#dishModalInc").addEventListener("click", () => { modalQty = Math.min(20, modalQty + 1); $("#dishModalQty").textContent = modalQty; });
  $("#dishModalDec").addEventListener("click", () => { modalQty = Math.max(1, modalQty - 1); $("#dishModalQty").textContent = modalQty; });
  $("#dishModalAdd").addEventListener("click", () => {
    if (!modalDish || !modalDish.available) return;
    for (let i = 0; i < modalQty; i++) addToCart(modalDish.id);
    closeDishModal();
  });

  /* ----- cart / order ----- */
  const cart = new Map(); // id -> qty
  let appliedPromo = null; // key of PROMOS
  const drawer = $("#drawer"), scrim = $("#scrim");
  const openDrawer = () => { drawer.classList.add("open"); scrim.hidden = false; };
  const closeDrawer = () => { drawer.classList.remove("open"); scrim.hidden = true; };
  $("#cartBtn").addEventListener("click", openDrawer);
  $("#drawerClose").addEventListener("click", closeDrawer);
  scrim.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeDrawer(); });

  function addToCart(id) {
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    const item = menu.find(m => m.id === id);
    toast(`${item.name} added to your order 🧺`);
  }
  function renderCart() {
    const lines = [...cart.entries()].map(([id, qty]) => ({ item: menu.find(m => m.id === id), qty }))
      .filter(l => l.item);
    $("#cartCount").textContent = lines.reduce((s, l) => s + l.qty, 0);
    $("#drawerItems").innerHTML = lines.length ? lines.map(({ item, qty }) => `
      <div class="cart-line">
        <div><strong>${esc(item.emoji)} ${esc(item.name)}</strong><small>${taka(item.price)} each</small></div>
        <div class="qty">
          <button data-dec="${esc(item.id)}" aria-label="Remove one">−</button><b>${qty}</b>
          <button data-inc="${esc(item.id)}" aria-label="Add one">+</button>
        </div>
        <b>${taka(item.price * qty)}</b>
      </div>`).join("")
      : `<p class="muted">Your order is empty. Add something tasty from the menu.</p>`;
    const subtotal = lines.reduce((s, l) => s + l.item.price * l.qty, 0);
    const promo = appliedPromo ? PROMOS[appliedPromo] : null;
    const discount = promo && subtotal >= (promo.min || 0) ? promo.off(subtotal) : 0;
    const fee = subtotal === 0 || subtotal >= settings.freeOver || promo?.freeDelivery
      ? 0 : settings.deliveryFee;
    $("#subTotal").textContent = taka(subtotal);
    $("#discountRow").hidden = discount === 0;
    $("#discountTotal").textContent = "−" + taka(discount);
    $("#deliveryFee").textContent = subtotal && fee === 0 ? "FREE" : taka(fee);
    $("#grandTotal").textContent = taka(subtotal - discount + fee);
    const pct = Math.min(100, Math.round(subtotal / settings.freeOver * 100));
    $("#freeDelFill").style.width = pct + "%";
    $("#freeDelTrack").setAttribute("aria-valuemax", settings.freeOver);
    $("#freeDelTrack").setAttribute("aria-valuenow", Math.min(subtotal, settings.freeOver));
    $("#freeDelBox").classList.toggle("done", subtotal >= settings.freeOver);
    $("#freeDelText").textContent = subtotal >= settings.freeOver
      ? "🎉 You unlocked FREE delivery!"
      : `Add ${taka(settings.freeOver - subtotal)} more for FREE delivery 🛵`;
    $$("[data-inc]").forEach(b => b.onclick = () => { cart.set(b.dataset.inc, cart.get(b.dataset.inc) + 1); renderCart(); });
    $$("[data-dec]").forEach(b => b.onclick = () => {
      const q = cart.get(b.dataset.dec) - 1;
      q <= 0 ? cart.delete(b.dataset.dec) : cart.set(b.dataset.dec, q);
      renderCart();
    });
    return { lines, subtotal, fee, discount };
  }
  renderCart();

  $("#promoApply").addEventListener("click", () => {
    const code = $("#promoInput").value.trim().toUpperCase(), msg = $("#promoMsg");
    const { subtotal } = renderCart();
    if (!code) { msg.textContent = "Write a promo code first."; msg.className = "form-msg err"; return; }
    if (!PROMOS[code]) {
      appliedPromo = null; renderCart();
      msg.textContent = "That code is not valid. Try EMBER10."; msg.className = "form-msg err"; return;
    }
    if (subtotal < (PROMOS[code].min || 0)) {
      msg.textContent = `${code} needs a subtotal of at least ${taka(PROMOS[code].min)}.`; msg.className = "form-msg err"; return;
    }
    appliedPromo = code; renderCart();
    msg.textContent = `✅ ${code} applied — ${PROMOS[code].label}.`; msg.className = "form-msg ok";
  });

  const validPhone = p => /^01[3-9]\d{8}$/.test(p.replace(/[\s-]/g, ""));

  $("#checkoutForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), msg = $("#checkoutMsg");
    const { lines, subtotal, fee, discount } = renderCart();
    const form = e.target;
    $$(".field-error", form).forEach(el => el.classList.remove("field-error"));
    const fail = (t, field) => {
      msg.textContent = t; msg.className = "form-msg err";
      if (field && form[field]) { form[field].classList.add("field-error"); form[field].focus(); }
    };
    if (!lines.length) return fail("Add at least one item first.");
    if (String(f.get("name")).trim().length < 3) return fail("Please write your full name.", "name");
    if (!validPhone(String(f.get("phone")))) return fail("Write a valid 11-digit mobile number (01XXXXXXXXX).", "phone");
    if (String(f.get("address")).trim().length < 10)
      return fail("Please write a fuller delivery address (house, road, area).", "address");
    if (!f.get("slot")) return fail("Please choose a delivery time slot.", "slot");
    const order = {
      id: uid("ORD"), name: f.get("name").trim(), phone: f.get("phone").trim(),
      address: f.get("address").trim(), slot: f.get("slot"),
      note: String(f.get("note") || "").trim(),
      items: lines.map(l => ({ name: l.item.name, qty: l.qty, price: l.item.price })),
      total: subtotal - discount + fee, status: "New",
      promo: appliedPromo || "", discount,
      at: new Date().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }),
    };
    const orders = store.get("orders", []); orders.unshift(order); store.set("orders", orders);
    cart.clear(); appliedPromo = null; $("#promoInput").value = ""; $("#promoMsg").textContent = "";
    renderCart(); e.target.reset();
    msg.textContent = `✅ Order ${order.id} placed! Total ${taka(order.total)} (cash on delivery), delivery: ${order.slot}. We will call ${order.phone} to confirm.`;
    msg.className = "form-msg ok";
    toast("Order placed — thank you! 🎉");
  });

  $$("#checkoutForm input, #checkoutForm textarea, #checkoutForm select").forEach(el =>
    el.addEventListener("input", () => el.classList.remove("field-error")));

  /* ----- reservation ----- */
  const dateInput = $('#reserveForm [name="date"]');
  const today = new Date(), in30 = new Date(Date.now() + 30 * 864e5);
  dateInput.min = today.toISOString().slice(0, 10);
  dateInput.max = in30.toISOString().slice(0, 10); // bookings open 30 days ahead
  $("#reserveForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), msg = $("#reserveMsg");
    const form = e.target;
    $$(".field-error", form).forEach(el => el.classList.remove("field-error"));
    const fail = (t, field) => {
      msg.textContent = t; msg.className = "form-msg wide err";
      if (field && form[field]) { form[field].classList.add("field-error"); form[field].focus(); }
    };
    if (String(f.get("name")).trim().length < 3) return fail("Please write your full name.", "name");
    if (!validPhone(String(f.get("phone")))) return fail("Write a valid 11-digit mobile number (01XXXXXXXXX).", "phone");
    if (!f.get("date")) return fail("Please choose a date.", "date");
    if (f.get("date") < dateInput.min) return fail("That date has already passed — please pick today or later.", "date");
    if (f.get("date") > dateInput.max) return fail("We take bookings up to 30 days ahead — please pick an earlier date.", "date");
    if (!f.get("time")) return fail("Please choose a time.", "time");
    const guests = Number(f.get("guests"));
    if (!guests) return fail("Please choose the number of guests.", "guests");
    if (guests > 10) return fail("For more than 10 guests, please call us so we can arrange the family hall.", "guests");
    const rsv = { id: uid("RSV"), name: f.get("name").trim(), phone: f.get("phone").trim(),
      date: f.get("date"), time: f.get("time"), guests: f.get("guests"),
      occasion: f.get("occasion") || "",
      note: String(f.get("note") || "").trim(), status: "New" };
    const list = store.get("reservations", []); list.unshift(rsv); store.set("reservations", list);
    e.target.reset();
    const niceDate = new Date(rsv.date + "T00:00:00").toLocaleDateString("en-GB",
      { weekday: "long", day: "numeric", month: "long" });
    msg.textContent = `✅ Table requested for ${rsv.guests} guests on ${niceDate} at ${rsv.time}${rsv.occasion ? " (" + rsv.occasion + ")" : ""}. Booking ref ${rsv.id} — we will SMS ${rsv.phone} to confirm.`;
    msg.className = "form-msg wide ok";
  });

  /* ----- message ----- */
  $("#messageForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target), msg = $("#messageMsg");
    if (!String(f.get("name")).trim() || !String(f.get("contact")).trim() || !String(f.get("text")).trim()) {
      msg.textContent = "Please fill in name, contact and message."; msg.className = "form-msg wide err"; return;
    }
    const list = store.get("messages", []);
    list.unshift({ id: uid("MSG"), name: f.get("name").trim(), contact: f.get("contact").trim(),
      text: f.get("text").trim(), status: "New",
      at: new Date().toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) });
    store.set("messages", list);
    e.target.reset();
    msg.textContent = "✅ Message sent. We usually reply within a few hours.";
    msg.className = "form-msg wide ok";
  });

  initChat(menu, settings, addToCart);
}

/* ================= AI ASSISTANT CHAT ================= */
function initChat(menu, settings, addToCart) {
  const box = $("#chatBox"), log = $("#chatLog");
  let greeted = false;
  $("#chatFab").addEventListener("click", () => {
    box.hidden = false; $("#chatFab").style.display = "none";
    if (!greeted) {
      greeted = true;
      botSay("Assalamu alaikum! 🔥 I'm the Ember & Moshla assistant.\nAsk me about the menu, prices, delivery, opening hours or table booking — English, Bangla or Roman Bangla, jeta iccha.");
    }
    $("#chatText").focus();
  });
  $("#chatClose").addEventListener("click", () => { box.hidden = true; $("#chatFab").style.display = ""; });

  const quick = ["🍛 Kacchi price?", "🛵 Delivery charge?", "🎁 Promo code?", "🕚 Opening hours", "📅 Book a table", "📍 Address", "🎉 Party / catering"];
  $("#chatQuick").innerHTML = quick.map(q => `<button class="quick-chip" type="button">${q}</button>`).join("");
  $$("#chatQuick .quick-chip").forEach(c => c.addEventListener("click", () => ask(c.textContent)));

  $("#chatForm").addEventListener("submit", e => {
    e.preventDefault();
    const text = $("#chatText").value.trim();
    if (!text) return;
    $("#chatText").value = "";
    ask(text);
  });

  function bubble(text, who) {
    const div = document.createElement("div");
    div.className = "bubble " + who; div.textContent = text;
    log.appendChild(div); log.scrollTop = log.scrollHeight;
    return div;
  }
  function botSay(text) { bubble(text, "bot"); }
  function ask(text) {
    bubble(text, "me");
    const typing = bubble("•••", "bot typing");
    setTimeout(() => { typing.remove(); botSay(answer(text)); }, 550 + Math.random() * 450);
  }

  function answer(raw) {
    const q = raw.toLowerCase();
    const has = (...words) => words.some(w => q.includes(w));

    /* a specific dish mentioned? answer with its live price */
    const dish = menu.find(m => {
      const name = m.name.toLowerCase();
      return q.includes(name) || name.split(" ").filter(w => w.length > 3).some(w => q.includes(w)) &&
        has("price", "dam", "কত", "cost", "order", "ache", "আছে", "kacchi", "kebab", "biryani", "borhani", "firni", "lassi", "naan", "tehari", "bhuna", "roast", "tikka");
    });
    if (dish && has("order", "add", "chai", "চাই", "din", "দিন") && dish.available) {
      addToCart(dish.id);
      return `Added ${dish.emoji} ${dish.name} (${taka(dish.price)}) to your order 🧺\nTap the Order button at the top to check out. Aro kichu lagbe?`;
    }
    if (dish && !has("delivery", "hour", "address", "book", "reserve")) {
      return dish.available
        ? `${dish.emoji} ${dish.name} — ${taka(dish.price)}${dish.oldPrice > dish.price ? ` (was ${taka(dish.oldPrice)})` : ""}.\n${dish.desc}\nTap “Add +” on the menu to order, or tell me “order ${dish.name.toLowerCase()}” and I'll add it for you.`
        : `${dish.emoji} ${dish.name} (${taka(dish.price)}) is sold out right now. ${dish.desc}`;
    }

    if (has("salam", "hello", "hi", "hey", "আসসালামু", "হ্যালো"))
      return "Wa alaikum assalam! 😊 Ki khete chan ajke? Kacchi, kebab, naki table book korben?";
    if (has("thank", "dhonnobad", "ধন্যবাদ", "shukriya"))
      return "You're most welcome! 🔥 Aro kichu lagle bolben.";
    if (has("promo", "coupon", "code", "প্রোমো", "কুপন", "voucher"))
      return "🎁 Promo codes for the order drawer:\n• EMBER10 — 10% off (up to ৳200)\n• KACCHI50 — ৳50 off orders over ৳500\n• FREEDEL — free delivery\nCode-ta cart-e likhe Apply chap din!";
    if (has("cancel", "change booking", "বাতিল", "পরিবর্তন") && has("book", "reserve", "table", "order", "বুকিং", "অর্ডার", "cancel", "বাতিল"))
      return `↩️ Booking ba order cancel/change korte hole booking ref (RSV-…) ba order id (ORD-…) niye call korun: ${settings.phone}.\nTable amra booked time-er 15 minute porjonto dhore rakhi.`;
    if (has("slot", "koto somoy", "koto khon", "how long", "delivery time", "কতক্ষণ", "কত সময়"))
      return "⏱️ Home delivery average 35 minute. Checkout-e slot-o choose korte parben — ekhoni (ASAP), ba ajke 1–2 PM / 6–10 PM-er moddhe jekono ghonta.";
    if (has("wifi", "wi-fi", "internet"))
      return "📶 Hya, dine-in guest-der jonno free Wi-Fi ache. Password counter theke niye niben.";
    if (has("favourite", "favorite", "pochondo", "পছন্দ"))
      return "❤️ Menu-te prottek dish-er pashe 🤍 ache — chap dile favourite save hoye jabe. Pore “My favourites” filter diye shudhu pochonder khabar dekhte parben.";
    if (has("sort", "sosta age", "dam onujayi", "সাজাও"))
      return "↕️ Menu-r upore “Sort by” ache — dam kom theke beshi, beshi theke kom, ba naam onujayi sajate parben.";
    if (has("hour", "open", "close", "kokhon", "সময়", "খোলা", "কখন", "time"))
      return `🕚 We are open every day, ${settings.hours}.\nKacchi handi opens at 1 PM and 7 PM — ashle oi somoy ashle gorom paben!`;
    if (has("address", "location", "kothay", "ঠিকানা", "কোথায়", "where", "map", "direction", "যাবো কিভাবে", "jabo kivabe"))
      return `📍 ${settings.address}\nBank Colony road-e, Savar bus stand theke 5 minute. Samne parking, upore family hall. Ashulia/Hemayetpur thekeo delivery jay 🛵`;
    if (has("delivery", "deliver", "home", "charge", "fee", "ডেলিভারি", "বাসায়", "pathao", "পাঠাও"))
      return `🛵 Home delivery: Savar, Ashulia & Hemayetpur.\nCharge ${taka(settings.deliveryFee)} — FREE on orders over ${taka(settings.freeOver)}.\nAverage time 35 minutes, cash on delivery. Order from the menu above 👆`;
    if (has("book", "reserve", "reservation", "table", "বুকিং", "টেবিল", "seat", "রিজার্ভেশন"))
      return "📅 Table booking is easy — scroll to “Reserve a table”, choose date (today to 30 days ahead), time, guests and occasion.\nWe hold the table 15 minutes past your time. 10+ guests hole family hall-er jonno call korun: " + settings.phone;
    if (has("menu", "ki ki", "কি কি", "item", "food", "khabar", "খাবার", "list")) {
      const byCat = {};
      menu.filter(m => m.available).forEach(m => (byCat[m.cat] ||= []).push(`${m.name} ${taka(m.price)}`));
      return "🍽️ Our menu:\n" + Object.entries(byCat)
        .map(([c, items]) => `\n${c}:\n• ` + items.join("\n• ")).join("\n") +
        "\n\nFull menu with photos is in the Menu section above.";
    }
    if (has("price", "dam", "কত", "cost", "rate", "cheap", "budget", "sosta"))
      return `💰 Kacchi ${taka(menu.find(m => m.id === "m1")?.price || 420)}, chicken biryani ${taka(menu.find(m => m.id === "m2")?.price || 280)}, sheek kebab ${taka(menu.find(m => m.id === "m4")?.price || 340)}.\nKon item-er dam jante chan? Naam likhlei bolbo.`;
    if (has("offer", "discount", "ছাড়", "অফার", "free"))
      return `🎁 ${settings.announcement}.\nAlso today's kacchi handi opens 1 PM & 7 PM — fresh and hot!`;
    if (has("party", "catering", "event", "birthday", "office", "পার্টি", "অনুষ্ঠান", "biye"))
      return `🎉 We do party trays & catering for 10–200 people (kacchi, roast, kebab, firni).\nBook at least 1 day ahead — call ${settings.phone} or send a message in the Visit section.`;
    if (has("vegetarian", "veg", "সবজি", "dal"))
      return "🥦 Vegetarian options: Dal Makhani & Mixed Veg (৳220), Butter Naan (৳60), Plain Polao (৳150), plus borhani, lassi and firni.";
    if (has("spicy", "jhal", "ঝাল", "chilli"))
      return "🌶️ Jhal khete chaile Beef Kala Bhuna and Beef Tehari try korun. Kom jhal chaile order-er somoy note diye diben, amra komiye dibo.";
    if (has("pay", "payment", "bkash", "nagad", "card", "cash", "পেমেন্ট", "টাকা"))
      return "💵 Cash on delivery, and bKash/Nagad at the counter. Card machine-o ache dine-in-e.";
    if (has("phone", "call", "number", "contact", "নম্বর", "ফোন", "যোগাযোগ"))
      return `📞 Call us: ${settings.phone}\nOpen daily ${settings.hours}.`;
    if (has("best", "popular", "recommend", "suggest", "valo", "ভালো", "famous", "special"))
      return "⭐ Guest favourites: Mutton Kacchi Biryani (৳420), Beef Sheek Kebab (৳340) and Firni (৳110).\nFirst time hole kacchi + borhani combo-ta try korun!";
    if (has("parking", "family", "kids", "baccha"))
      return "👨‍👩‍👧 Family hall upstairs (60 guests), parking for 8 cars in front. Bacchader jonno chicken biryani kom jhal-e kore deya jay.";
    return "Hmm, eta bujhlam na 🙏 Ami menu, dam, delivery, somoy, address ar table booking niye help korte pari.\nTry: “kacchi price?”, “delivery charge koto?” or tap a button below. Beshi kichu lagle call: " + settings.phone;
  }
}

/* ================= ADMIN ================= */
if ($("#loginForm")) initAdmin();

function initAdmin() {
  const ADMIN_USER = "admin", ADMIN_PASS = "admin123";
  const loggedIn = () => sessionStorage.getItem("emberMoshla_admin") === "1";

  function showApp() {
    $("#loginCard").hidden = true;
    $("#adminApp").hidden = false;
    renderAll();
  }
  if (loggedIn()) showApp();

  $("#loginForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    if (f.get("user").trim() === ADMIN_USER && f.get("pass") === ADMIN_PASS) {
      sessionStorage.setItem("emberMoshla_admin", "1");
      showApp();
    } else {
      $("#loginMsg").textContent = "Wrong username or password. Demo login: admin / admin123";
      $("#loginMsg").className = "form-msg err";
    }
  });
  $("#logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("emberMoshla_admin");
    location.reload();
  });

  /* tabs */
  $$(".admin-tabs .chip").forEach(chip => chip.addEventListener("click", () => {
    $$(".admin-tabs .chip").forEach(c => c.classList.toggle("active", c === chip));
    $$(".admin-panel").forEach(p => p.hidden = p.id !== "panel-" + chip.dataset.tab);
  }));

  function renderAll() { renderStats(); renderMenuTable(); renderOrders(); renderReservations(); renderMessages(); fillSettings(); }

  function renderStats() {
    const orders = store.get("orders", []), rsv = store.get("reservations", []),
      msgs = store.get("messages", []), menu = getMenu();
    const revenue = orders.filter(o => o.status !== "Cancelled").reduce((s, o) => s + o.total, 0);
    $("#statGrid").innerHTML = [
      ["🍽️", menu.length, "Menu items (" + menu.filter(m => m.available).length + " available)"],
      ["🧺", orders.length, "Orders (" + orders.filter(o => o.status === "New").length + " new)"],
      ["💰", taka(revenue), "Order value (excl. cancelled)"],
      ["📅", rsv.length, "Reservations (" + rsv.filter(r => r.status === "New").length + " new)"],
      ["✉️", msgs.length, "Messages (" + msgs.filter(m => m.status === "New").length + " unread)"],
    ].map(([icon, val, label]) =>
      `<div class="stat"><span>${icon}</span><b>${val}</b><small>${label}</small></div>`).join("");
  }

  /* --- menu CRUD --- */
  let editingId = null;
  function renderMenuTable() {
    const menu = getMenu();
    $("#menuTable tbody").innerHTML = menu.map(m => `
      <tr>
        <td>${esc(m.emoji)} <strong>${esc(m.name)}</strong><small>${esc(m.cat)}${m.tag ? " · " + esc(m.tag) : ""}</small></td>
        <td>${taka(m.price)}${m.oldPrice > m.price ? `<small>was ${taka(m.oldPrice)}</small>` : ""}</td>
        <td><span class="pill ${m.available ? "done" : "cancelled"}">${m.available ? "Available" : "Sold out"}</span></td>
        <td>
          <button class="mini-btn" data-edit="${esc(m.id)}">Edit</button>
          <button class="mini-btn" data-toggle="${esc(m.id)}">${m.available ? "Mark sold out" : "Mark available"}</button>
          <button class="mini-btn danger" data-del="${esc(m.id)}">Delete</button>
        </td>
      </tr>`).join("") || `<tr><td colspan="4">No menu items yet. Add one above.</td></tr>`;

    $$("[data-edit]").forEach(b => b.onclick = () => {
      const m = getMenu().find(x => x.id === b.dataset.edit);
      editingId = m.id;
      const f = $("#menuForm");
      f.name.value = m.name; f.cat.value = m.cat; f.price.value = m.price;
      f.oldPrice.value = m.oldPrice || ""; f.emoji.value = m.emoji || "";
      f.tag.value = m.tag || ""; f.desc.value = m.desc;
      $("#menuFormTitle").textContent = "Edit: " + m.name;
      $("#menuSubmit").textContent = "Save changes";
      f.scrollIntoView({ behavior: "smooth" });
    });
    $$("[data-toggle]").forEach(b => b.onclick = () => {
      const menu2 = getMenu();
      const m = menu2.find(x => x.id === b.dataset.toggle);
      m.available = !m.available; store.set("menu", menu2); renderAll();
      toast(m.name + (m.available ? " is available again" : " marked sold out"));
    });
    $$("[data-del]").forEach(b => b.onclick = () => {
      const menu2 = getMenu();
      const m = menu2.find(x => x.id === b.dataset.del);
      if (!confirm(`Delete “${m.name}” from the menu?`)) return;
      store.set("menu", menu2.filter(x => x.id !== m.id)); renderAll();
      toast(m.name + " deleted");
    });
  }

  $("#menuForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    const data = {
      name: f.name.value.trim(), cat: f.cat.value.trim() || "Specials",
      price: Number(f.price.value), oldPrice: Number(f.oldPrice.value) || 0,
      emoji: f.emoji.value.trim() || "🍽️", tag: f.tag.value.trim(),
      desc: f.desc.value.trim(), available: true,
    };
    if (!data.name || !(data.price > 0)) { toast("Name and a valid price are required."); return; }
    const menu = getMenu();
    if (editingId) {
      const i = menu.findIndex(m => m.id === editingId);
      menu[i] = { ...menu[i], ...data, available: menu[i].available };
      toast(data.name + " updated — live on the website ✔");
    } else {
      menu.push({ id: uid("m"), ...data });
      toast(data.name + " added — live on the website ✔");
    }
    store.set("menu", menu);
    editingId = null; f.reset();
    $("#menuFormTitle").textContent = "Add a new dish";
    $("#menuSubmit").textContent = "Add dish";
    renderAll();
  });
  $("#menuCancelEdit").addEventListener("click", () => {
    editingId = null; $("#menuForm").reset();
    $("#menuFormTitle").textContent = "Add a new dish";
    $("#menuSubmit").textContent = "Add dish";
  });

  /* --- orders / reservations / messages --- */
  const statusSelect = (kind, id, current, options) =>
    `<select class="status-select" data-status="${kind}:${esc(id)}">` +
    options.map(o => `<option${o === current ? " selected" : ""}>${o}</option>`).join("") + "</select>";

  let orderQuery = "", orderStatus = "All";
  $("#orderSearch").addEventListener("input", e => { orderQuery = e.target.value.trim().toLowerCase(); renderOrders(); });
  $("#orderStatusFilter").addEventListener("change", e => { orderStatus = e.target.value; renderOrders(); });

  function renderOrders() {
    const all = store.get("orders", []);
    const orders = all.filter(o =>
      (orderStatus === "All" || o.status === orderStatus) &&
      (!orderQuery || (o.id + " " + o.name + " " + o.phone + " " + o.address + " " +
        o.items.map(i => i.name).join(" ")).toLowerCase().includes(orderQuery)));
    $("#orderCount").textContent = `Showing ${orders.length} of ${all.length} orders`;
    $("#ordersTable tbody").innerHTML = orders.map(o => `
      <tr>
        <td><strong>${esc(o.id)}</strong><small>${esc(o.at || "")}</small></td>
        <td>${esc(o.name)}<small>${esc(o.phone)} · ${esc(o.address)}</small>
          ${o.slot ? `<small>🕚 ${esc(o.slot)}</small>` : ""}${o.note ? `<small>📝 ${esc(o.note)}</small>` : ""}</td>
        <td>${o.items.map(i => `${esc(i.name)} × ${i.qty}`).join("<br>")}</td>
        <td><b>${taka(o.total)}</b>${o.promo ? `<small>🎁 ${esc(o.promo)} (−${taka(o.discount || 0)})</small>` : ""}</td>
        <td>${statusSelect("orders", o.id, o.status, ["New", "Preparing", "On the way", "Delivered", "Cancelled"])}</td>
        <td><button class="mini-btn danger" data-remove="orders:${esc(o.id)}">Delete</button></td>
      </tr>`).join("") || `<tr><td colspan="6">${all.length ? "No orders match that search/filter." : "No orders yet."}</td></tr>`;
    bindRowActions();
  }
  /* export orders as a CSV download (opens in Excel / Google Sheets) */
  $("#exportOrdersBtn").addEventListener("click", () => {
    const orders = store.get("orders", []);
    if (!orders.length) { toast("No orders to export yet."); return; }
    const cell = v => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const rows = [["Order ID", "Placed", "Customer", "Phone", "Address", "Delivery slot",
                   "Items", "Promo", "Discount (BDT)", "Total (BDT)", "Status", "Note"]];
    orders.forEach(o => rows.push([
      o.id, o.at || "", o.name, o.phone, o.address, o.slot || "",
      o.items.map(i => `${i.name} x${i.qty}`).join("; "),
      o.promo || "", o.discount || 0, o.total, o.status, o.note || "",
    ]));
    const csv = "\uFEFF" + rows.map(r => r.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = "ember-moshla-orders-" + new Date().toISOString().slice(0, 10) + ".csv";
    a.click();
    URL.revokeObjectURL(a.href);
    toast(`Exported ${orders.length} orders to CSV ⬇`);
  });

  function renderReservations() {
    const list = store.get("reservations", []);
    $("#rsvTable tbody").innerHTML = list.map(r => `
      <tr>
        <td><strong>${esc(r.id)}</strong></td>
        <td>${esc(r.name)}<small>${esc(r.phone)}</small></td>
        <td>${esc(r.date)} · ${esc(r.time)}<small>${esc(r.guests)} guests${r.note ? " · " + esc(r.note) : ""}</small></td>
        <td>${statusSelect("reservations", r.id, r.status, ["New", "Confirmed", "Completed", "Cancelled"])}</td>
        <td><button class="mini-btn danger" data-remove="reservations:${esc(r.id)}">Delete</button></td>
      </tr>`).join("") || `<tr><td colspan="5">No reservations yet.</td></tr>`;
    bindRowActions();
  }
  function renderMessages() {
    const list = store.get("messages", []);
    $("#msgTable tbody").innerHTML = list.map(m => `
      <tr>
        <td>${esc(m.name)}<small>${esc(m.contact)} · ${esc(m.at || "")}</small></td>
        <td>${esc(m.text)}</td>
        <td>${statusSelect("messages", m.id, m.status, ["New", "Read", "Replied"])}</td>
        <td><button class="mini-btn danger" data-remove="messages:${esc(m.id)}">Delete</button></td>
      </tr>`).join("") || `<tr><td colspan="4">No messages yet.</td></tr>`;
    bindRowActions();
  }
  function bindRowActions() {
    $$("[data-status]").forEach(sel => sel.onchange = () => {
      const [kind, id] = sel.dataset.status.split(":");
      const list = store.get(kind, []);
      const row = list.find(x => x.id === id);
      if (row) { row.status = sel.value; store.set(kind, list); renderStats(); toast(id + " → " + sel.value); }
    });
    $$("[data-remove]").forEach(b => b.onclick = () => {
      const [kind, id] = b.dataset.remove.split(":");
      if (!confirm("Delete " + id + "?")) return;
      store.set(kind, store.get(kind, []).filter(x => x.id !== id));
      renderAll(); toast(id + " deleted");
    });
  }

  /* --- settings --- */
  function fillSettings() {
    const s = getSettings(), f = $("#settingsForm");
    f.announcement.value = s.announcement; f.hours.value = s.hours;
    f.phone.value = s.phone; f.address.value = s.address;
    f.deliveryFee.value = s.deliveryFee; f.freeOver.value = s.freeOver;
  }
  $("#settingsForm").addEventListener("submit", e => {
    e.preventDefault();
    const f = e.target;
    store.set("settings", {
      announcement: f.announcement.value.trim(), hours: f.hours.value.trim(),
      phone: f.phone.value.trim(), address: f.address.value.trim(),
      deliveryFee: Number(f.deliveryFee.value) || 0, freeOver: Number(f.freeOver.value) || 0,
    });
    toast("Settings saved — the website now shows the new info ✔");
    renderStats();
  });
  $("#resetDataBtn").addEventListener("click", () => {
    if (!confirm("Reset menu, orders, reservations, messages and settings back to the demo data?")) return;
    ["menu", "orders", "reservations", "messages", "settings"].forEach(k =>
      localStorage.removeItem("emberMoshla_" + k));
    seed(); renderAll();
    toast("Demo data restored ✔");
  });
}

/* toast (both pages) */
let toastTimer;
function toast(text) {
  const el = $("#toast");
  if (!el) return;
  el.textContent = text; el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
}
