// 1. Master Database of Meals
const defaultMeals = [
  {
    id: 1,
    name: "Chicken Inasal Grain Bowl",
    desc: "Quinoa Base • Grilled Inasal • ★ 4.9 (120+)",
    kcal: "520 kcal",
    protein: "42g Protein",
    fat: "18g Fat",
    price: 280,
    category: ["High Protein", "Gluten"],
    badge: "BEST SELLER",
    img: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 2,
    name: "Lean Beef Tapa Protein Rice",
    desc: "Grass-Fed Sirloin • Brown Rice • ★ 4.8 (95+)",
    kcal: "610 kcal",
    protein: "48g Protein",
    fat: "16g Fat",
    price: 320,
    category: ["High Protein"],
    badge: "HIGH PROTEIN",
    img: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 3,
    name: "Keto Bangus Belly Cauli-Rice",
    desc: "Roasted Cauliflower • Avocado • ★ 4.9 (80+)",
    kcal: "440 kcal",
    protein: "36g Protein",
    fat: "28g Fat",
    price: 295,
    category: ["Keto", "Gluten"],
    badge: "KETO APPROVED",
    img: "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: 4,
    name: "Crispy Tofu Sisig Power Bowl",
    desc: "Organic Tofu • Edamame • ★ 4.7 (64+)",
    kcal: "390 kcal",
    protein: "28g Protein",
    fat: "12g Fat",
    price: 240,
    category: ["Gluten", "Keto"],
    badge: "PLANT BASED",
    img: "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=600&q=80"
  }
];

// Order Tracking Stages Metadata
const ORDER_STAGES = [
  {
    stage: 1,
    badge: "📋 Order Confirmed",
    eta: "ETA: 25-30 mins",
    progress: 15,
    riderNote: "BGC Kitchen received your custom macro order."
  },
  {
    stage: 2,
    badge: "🍳 Preparing Macros",
    eta: "ETA: 18-22 mins",
    progress: 45,
    riderNote: "Chef is grilling & weighing your meal macros."
  },
  {
    stage: 3,
    badge: "🛵 Rider On The Way",
    eta: "ETA: 8-10 mins away",
    progress: 78,
    riderNote: "Kuya Marco picked up your order from BGC Hub!"
  },
  {
    stage: 4,
    badge: "🎉 Order Delivered",
    eta: "Arrived at Destination",
    progress: 100,
    riderNote: "Meal delivered! Enjoy your healthy macros!"
  }
];

let currentFilter = "All";

// 2. LocalStorage State Helpers
function getUsers() {
  return JSON.parse(localStorage.getItem("pb_users") || "[]");
}
function saveUser(u) {
  const users = getUsers();
  users.push(u);
  localStorage.setItem("pb_users", JSON.stringify(users));
}
function getCurrentUser() {
  return JSON.parse(localStorage.getItem("pb_current_user") || "null");
}
function setCurrentUser(u) {
  if (u) localStorage.setItem("pb_current_user", JSON.stringify(u));
  else localStorage.removeItem("pb_current_user");
}
function getCart() {
  return JSON.parse(localStorage.getItem("pb_cart") || "[]");
}
function saveCart(c) {
  localStorage.setItem("pb_cart", JSON.stringify(c));
}
function getLikes() {
  return JSON.parse(localStorage.getItem("pb_likes") || "[]");
}
function saveLikes(l) {
  localStorage.setItem("pb_likes", JSON.stringify(l));
}
function getOrders() {
  return JSON.parse(localStorage.getItem("pb_orders") || "[]");
}
function saveOrders(o) {
  localStorage.setItem("pb_orders", JSON.stringify(o));
}
function getDiscount() {
  return parseInt(localStorage.getItem("pb_discount") || "0", 10);
}
function setDiscount(d) {
  localStorage.setItem("pb_discount", d.toString());
}

// 3. Toast Helper
function showToast(msg) {
  const t = document.getElementById("toast");
  if (!t) return;
  t.innerText = msg;
  t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2300);
}

// 4. Page Router Initialization on Load
window.onload = () => {
  const page = document.body.getAttribute("data-page");

  if (page === "splash") {
    runSplashAnimation();
  } else if (page === "login") {
    const users = getUsers();
    if (users.length === 0) {
      toggleAuthBox("signup");
    }
  } else {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = "login.html";
      return;
    }

    updateFloatingCartBar();

    if (page === "dashboard") {
      document.getElementById("user-greeting").innerText = "👋 Hi, " + user.name.split(" ")[0] + "!";
      document.getElementById("header-address").innerText = user.address;
      renderDashboardMeals();
    } else if (page === "favorites") {
      renderFavoriteMeals();
    } else if (page === "orders") {
      renderOrdersPage();
      // Auto-advance active orders every 8 seconds for live tracking effect
      setInterval(() => {
        autoAdvanceActiveOrders();
      }, 8000);
    } else if (page === "profile") {
      renderProfilePage();
    } else if (page === "checkout") {
      renderCheckoutPage();
    }
  }
};

// 5. Splash Screen Animation
function runSplashAnimation() {
  const bar = document.getElementById("splash-bar");
  const txt = document.getElementById("splash-text");

  setTimeout(() => { bar.style.width = "35%"; txt.innerText = "Connecting to PulseBite PH..."; }, 300);
  setTimeout(() => { bar.style.width = "75%"; txt.innerText = "Checking login session..."; }, 900);
  setTimeout(() => { bar.style.width = "100%"; txt.innerText = "Ready!"; }, 1500);
  setTimeout(() => {
    const user = getCurrentUser();
    if (user) {
      window.location.href = "dashboard.html";
    } else {
      window.location.href = "login.html";
    }
  }, 1900);
}

// 6. Login & Sign Up Logic
function toggleAuthBox(view) {
  const loginView = document.getElementById("view-login");
  const signupView = document.getElementById("view-signup");
  if (view === "signup") {
    loginView.classList.remove("active");
    signupView.classList.add("active");
  } else {
    signupView.classList.remove("active");
    loginView.classList.add("active");
  }
}

function handleSignUp() {
  const name = document.getElementById("reg-name").value.trim();
  const email = document.getElementById("reg-email").value.trim().toLowerCase();
  const address = document.getElementById("reg-address").value.trim();
  const goal = document.getElementById("reg-goal").value;
  const pass = document.getElementById("reg-pass").value.trim();

  if (!name || !email || !address || !pass) {
    showToast("⚠️ Please fill in all fields!");
    return;
  }

  const users = getUsers();
  if (users.some(u => u.email === email)) {
    showToast("⚠️ Email already exists. Please Login!");
    toggleAuthBox("login");
    return;
  }

  const newUser = { name, email, address, goal, pass };
  saveUser(newUser);
  showToast("🎉 Account Created! Please Login.");
  document.getElementById("login-email").value = email;
  toggleAuthBox("login");
}

function handleLogin() {
  const email = document.getElementById("login-email").value.trim().toLowerCase();
  const pass = document.getElementById("login-pass").value.trim();

  if (!email || !pass) {
    showToast("⚠️ Enter email and password!");
    return;
  }

  const users = getUsers();
  const found = users.find(u => u.email === email && u.pass === pass);

  if (!found) {
    showToast("❌ Invalid email or password!");
    return;
  }

  setCurrentUser(found);
  window.location.href = "dashboard.html";
}

function handleLogout() {
  setCurrentUser(null);
  saveCart([]);
  setDiscount(0);
  window.location.href = "login.html";
}

// 7. Meal Card HTML Builder
function createMealCardHTML(meal) {
  const likes = getLikes();
  const isLiked = likes.includes(meal.id);

  return `
    <div class="meal-card">
      <div class="meal-img-container">
        <img src="${meal.img}" alt="${meal.name}">
        <div class="badge-tag">${meal.badge}</div>
        <button class="fav-btn ${isLiked ? "liked" : ""}" onclick="toggleLike(${meal.id})">♥</button>
      </div>
      <div class="meal-name">${meal.name}</div>
      <div class="meal-desc">${meal.desc}</div>
      <div class="macros-row">
        <span class="macro-pill">🔥 ${meal.kcal}</span>
        <span class="macro-pill">💪 ${meal.protein}</span>
        <span class="macro-pill">🥑 ${meal.fat}</span>
      </div>
      <div class="meal-bottom">
        <span class="meal-price">₱${meal.price}.00</span>
        <button class="btn-small" onclick="addToCart(${meal.id})">+ Add to Cart</button>
      </div>
    </div>
  `;
}

// 8. Dashboard Functions
function handleOrderNowPromo() {
  const hpPill = document.getElementById("pill-hp");
  setFilter("High Protein", hpPill);
  document.getElementById("meals-section-title").scrollIntoView({ behavior: "smooth" });
  showToast("🔥 Showing High-Protein Promo Bowls!");
}

function setFilter(category, el) {
  currentFilter = category;
  document.querySelectorAll(".pill").forEach(p => p.classList.remove("active"));
  if (el) el.classList.add("active");
  renderDashboardMeals();
}

function renderDashboardMeals() {
  const container = document.getElementById("meals-list");
  if (!container) return;

  const query = (document.getElementById("search-input")?.value || "").toLowerCase();
  const filtered = defaultMeals.filter(meal => {
    const matchesCat = currentFilter === "All" || meal.category.includes(currentFilter);
    const matchesQuery = meal.name.toLowerCase().includes(query) || meal.desc.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  if (filtered.length === 0) {
    container.innerHTML = `<div class="box-card" style="text-align:center; padding:24px;">No meals match your search.</div>`;
    return;
  }

  container.innerHTML = filtered.map(m => createMealCardHTML(m)).join("");
}

// 9. Favorites Page Rendering
function toggleLike(mealId) {
  let likes = getLikes();
  if (likes.includes(mealId)) {
    likes = likes.filter(id => id !== mealId);
    showToast("Removed from Favorites");
  } else {
    likes.push(mealId);
    showToast("❤️ Saved to Favorites!");
  }
  saveLikes(likes);

  const page = document.body.getAttribute("data-page");
  if (page === "dashboard") renderDashboardMeals();
  if (page === "favorites") renderFavoriteMeals();
}

function renderFavoriteMeals() {
  const container = document.getElementById("favorites-list");
  if (!container) return;

  const likes = getLikes();
  const favMeals = defaultMeals.filter(m => likes.includes(m.id));

  if (favMeals.length === 0) {
    container.innerHTML = `
      <div class="box-card" style="text-align:center; padding:30px; gap:12px;">
        <div style="font-size:28px;">❤️</div>
        <div style="font-weight:700;">No Favorite Meals Yet</div>
        <div style="color:var(--text-muted);">Tap the heart icon (♥) on any meal in the Home menu to save it here for quick ordering.</div>
        <a href="dashboard.html" class="btn-small" style="display:inline-block; margin:8px auto 0;">Browse Meals</a>
      </div>
    `;
    return;
  }

  container.innerHTML = favMeals.map(m => createMealCardHTML(m)).join("");
}

// 10. LIVE ORDER TRACKING SYSTEM (Orders Page)
function renderOrdersPage() {
  const container = document.getElementById("orders-list");
  if (!container) return;

  const orders = getOrders();
  const user = getCurrentUser();

  if (orders.length === 0) {
    container.innerHTML = `
      <div class="box-card" style="text-align:center; padding:30px; gap:12px;">
        <div style="font-size:28px;">📦</div>
        <div style="font-weight:700;">No Active Orders</div>
        <div style="color:var(--text-muted);">You haven't placed any orders yet. Add healthy meals to your cart to track live delivery!</div>
        <a href="dashboard.html" class="btn-small" style="display:inline-block; margin:8px auto 0;">Order Now</a>
      </div>
    `;
    return;
  }

  container.innerHTML = orders.map(o => {
    const currentStageNum = o.stage || 1;
    const stageInfo = ORDER_STAGES.find(s => s.stage === currentStageNum) || ORDER_STAGES[0];
    const itemsSummary = o.items && o.items.length > 0 ? o.items.join(", ") : "Custom Macro Meal";

    const stepsHTML = [
      { num: 1, label: "Order Confirmed & Sent to Kitchen" },
      { num: 2, label: "Chef Preparing & Weighing Macros" },
      { num: 3, label: "Rider Picked Up & On The Way" },
      { num: 4, label: "Order Arrived & Delivered" }
    ].map(step => {
      let rowClass = "step-row";
      let icon = step.num;
      if (currentStageNum > step.num || currentStageNum === 4) {
        rowClass += " done";
        icon = "✓";
      } else if (currentStageNum === step.num) {
        rowClass += " current";
      }
      return `
        <div class="${rowClass}">
          <div class="step-dot">${icon}</div>
          <div>${step.label}</div>
        </div>
      `;
    }).join("");

    return `
      <div class="tracker-card">
        <!-- Header -->
        <div class="tracker-header">
          <div>
            <div style="font-weight:800; font-size:14px; color:#FFF;">Order #${o.id}</div>
            <div style="font-size:11px; color:var(--text-muted);">Placed at ${o.time} • ${o.total} (${o.method})</div>
          </div>
          <div class="status-pill">${stageInfo.badge}</div>
        </div>

        <!-- Simulated Live Map Route -->
        <div class="live-map-box">
          <div class="map-labels">
            <span>🏪 BGC Kitchen Hub</span>
            <span style="color:var(--primary-glow);">${stageInfo.eta}</span>
            <span>📍 Destination</span>
          </div>
          <div class="route-line">
            <div class="route-progress" style="width: ${stageInfo.progress}%;"></div>
            <div class="rider-pin" style="left: ${stageInfo.progress}%;">🛵</div>
          </div>
          <div style="font-size:11px; color:#CBD5E1; margin-top:12px; text-align:center;">
            ${stageInfo.riderNote}
          </div>
        </div>

        <!-- Ordered Items & Address -->
        <div style="font-size:11px; color:var(--text-muted); background:#0F172A; padding:8px 10px; border-radius:8px;">
          <div><strong style="color:#FFF;">🥗 Items:</strong> ${itemsSummary}</div>
          <div style="margin-top:3px;"><strong style="color:#FFF;">📍 Drop-off:</strong> ${user ? user.address : "BGC, Taguig"}</div>
        </div>

        <!-- 4-Stage Status Stepper -->
        <div class="stepper-list">
          ${stepsHTML}
        </div>

        <!-- Assigned Rider Info -->
        <div class="rider-info-box">
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="font-size:20px;">ヘルメット</span>
            <div>
              <div style="font-weight:700; color:#FFF;">🛵 Kuya Marco D. (Rider)</div>
              <div style="color:var(--text-muted); font-size:10px;">Honda Click 125i • ★ 4.9 Rating</div>
            </div>
          </div>
          <button class="btn-small" onclick="openChatModal('Rider Kuya Marco')">💬 Chat</button>
        </div>

        <!-- Demo Control Button to Advance Status Live -->
        <div class="tracker-actions">
          ${
            currentStageNum < 4
              ? `<button class="btn-outline" onclick="advanceOrderStage('${o.id}')">⚡ Simulate Next Status Step ➔</button>`
              : `<button class="btn-outline" style="border-color:var(--primary); color:var(--primary);" onclick="window.location.href='dashboard.html'">🔄 Reorder Meals</button>`
          }
        </div>
      </div>
    `;
  }).join("");
}

function advanceOrderStage(orderId) {
  const orders = getOrders();
  const target = orders.find(o => o.id === orderId);
  if (!target) return;

  target.stage = (target.stage || 1) + 1;
  if (target.stage > 4) target.stage = 4;

  const stageInfo = ORDER_STAGES.find(s => s.stage === target.stage);
  saveOrders(orders);
  renderOrdersPage();
  showToast(`📦 Status Updated: ${stageInfo.badge}`);
}

function autoAdvanceActiveOrders() {
  const orders = getOrders();
  let updated = false;

  orders.forEach(o => {
    if ((o.stage || 1) < 4) {
      o.stage = (o.stage || 1) + 1;
      updated = true;
    }
  });

  if (updated) {
    saveOrders(orders);
    renderOrdersPage();
  }
}

// 11. Profile Page Rendering
function renderProfilePage() {
  const container = document.getElementById("profile-container");
  if (!container) return;

  const user = getCurrentUser();
  container.innerHTML = `
    <div class="box-card" style="gap:12px; padding:18px;">
      <div style="display:flex; align-items:center; gap:12px; border-bottom:1px solid var(--border); padding-bottom:12px;">
        <div style="width:48px; height:48px; border-radius:50%; background:var(--primary); color:#0F172A; display:flex; justify-content:center; align-items:center; font-size:20px; font-weight:800;">
          ${user.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 style="font-size:16px; color:var(--primary-glow);">${user.name}</h3>
          <div style="font-size:11px; color:var(--text-muted);">${user.email}</div>
        </div>
      </div>

      <div><strong>🎯 Primary Fitness Goal:</strong> <span style="color:var(--primary-glow);">${user.goal}</span></div>
      <div><strong>📍 Delivery Address:</strong> ${user.address}</div>
      <button class="btn-outline" onclick="editAddressPrompt()">✏️ Update Delivery Address</button>
      <button class="btn-outline" style="border-color:#EF4444; color:#EF4444; margin-top:6px;" onclick="handleLogout()">🔒 Log Out Account</button>
    </div>
  `;
}

// 12. Cart & Checkout Logic
function addToCart(mealId) {
  const cart = getCart();
  const existing = cart.find(i => i.id === mealId);
  if (existing) existing.qty += 1;
  else cart.push({ id: mealId, qty: 1 });

  saveCart(cart);
  updateFloatingCartBar();

  const meal = defaultMeals.find(m => m.id === mealId);
  showToast(`🛒 Added ${meal.name} to cart!`);
}

function updateFloatingCartBar() {
  const countEl = document.getElementById("cart-bar-count");
  const totalEl = document.getElementById("cart-bar-total");
  if (!countEl || !totalEl) return;

  const cart = getCart();
  let count = 0;
  let subtotal = 0;

  cart.forEach(item => {
    const meal = defaultMeals.find(m => m.id === item.id);
    if (meal) {
      count += item.qty;
      subtotal += meal.price * item.qty;
    }
  });

  countEl.innerText = `🛒 VIEW CART (${count} ITEM${count !== 1 ? "S" : ""})`;
  totalEl.innerText = `₱${subtotal}.00 ➔`;
}

function goToCheckout() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast("⚠️ Your cart is empty! Add a meal first.");
    return;
  }
  window.location.href = "checkout.html";
}

function renderCheckoutPage() {
  const user = getCurrentUser();
  document.getElementById("checkout-address").innerText = "📍 " + (user ? user.address : "BGC, Taguig");

  const cart = getCart();
  const listEl = document.getElementById("checkout-items-list");

  let subtotal = 0;

  if (cart.length === 0) {
    listEl.innerHTML = `<div style="text-align:center; color:var(--text-muted);">Your cart is empty.</div>`;
  } else {
    listEl.innerHTML = cart.map(item => {
      const meal = defaultMeals.find(m => m.id === item.id);
      subtotal += meal.price * item.qty;
      return `
        <div class="cart-item-row">
          <div>
            <div style="font-weight:700;">${meal.name}</div>
            <div style="color:var(--text-muted); font-size:11px;">₱${meal.price}.00 each</div>
          </div>
          <div class="qty-controls">
            <button class="qty-btn" onclick="changeCheckoutQty(${meal.id}, -1)">-</button>
            <span style="font-weight:700;">${item.qty}</span>
            <button class="qty-btn" onclick="changeCheckoutQty(${meal.id}, 1)">+</button>
          </div>
        </div>
      `;
    }).join("");
  }

  const discount = getDiscount();
  const deliveryFee = subtotal > 0 ? 49 : 0;
  const total = Math.max(0, subtotal + deliveryFee - discount);

  if (discount > 0) {
    document.getElementById("discount-row").style.display = "flex";
    document.getElementById("summary-discount").innerText = `-₱${discount}.00`;
  } else {
    document.getElementById("discount-row").style.display = "none";
  }

  document.getElementById("summary-subtotal").innerText = `₱${subtotal}.00`;
  document.getElementById("summary-delivery").innerText = `₱${deliveryFee}.00`;
  document.getElementById("summary-total").innerText = `₱${total}.00`;
  document.getElementById("btn-pay-now").innerText = `🔒 PAY ₱${total}.00 NOW`;
}

function changeCheckoutQty(mealId, delta) {
  let cart = getCart();
  const item = cart.find(i => i.id === mealId);
  if (!item) return;

  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(i => i.id !== mealId);
  }
  saveCart(cart);
  renderCheckoutPage();
}

function applyPromoCode() {
  const code = document.getElementById("promo-code-input").value.trim().toUpperCase();
  if (code === "STUDENT50" || code === "PULSE50") {
    setDiscount(50);
    showToast("🎉 Promo STUDENT50 applied! ₱50 OFF");
    renderCheckoutPage();
  } else {
    showToast("❌ Invalid Code. Try: STUDENT50");
  }
}

function editAddressPrompt() {
  const user = getCurrentUser();
  if (!user) return;
  const newAddr = prompt("Update Delivery Address:", user.address);
  if (newAddr && newAddr.trim() !== "") {
    user.address = newAddr.trim();
    setCurrentUser(user);

    const headerAddr = document.getElementById("header-address");
    if (headerAddr) headerAddr.innerText = user.address;

    const checkoutAddr = document.getElementById("checkout-address");
    if (checkoutAddr) checkoutAddr.innerText = "📍 " + user.address;

    const page = document.body.getAttribute("data-page");
    if (page === "profile") renderProfilePage();

    showToast("📍 Address updated!");
  }
}

function processOrderPayment() {
  const cart = getCart();
  if (cart.length === 0) {
    showToast("⚠️ Cart is empty!");
    return;
  }

  // Build ordered item names summary
  const orderedNames = cart.map(item => {
    const meal = defaultMeals.find(m => m.id === item.id);
    return `${item.qty}x ${meal ? meal.name : "Meal"}`;
  });

  const method = document.querySelector('input[name="paymethod"]:checked').value;
  const totalText = document.getElementById("summary-total").innerText;
  const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const orders = getOrders();
  orders.unshift({
    id: "PB-" + Math.floor(1000 + Math.random() * 9000),
    total: totalText,
    method: method,
    stage: 1,
    items: orderedNames,
    time: now
  });
  saveOrders(orders);

  saveCart([]);
  setDiscount(0);
  showToast(`✅ Paid ${totalText} via ${method}! Launching Tracker...`);

  setTimeout(() => {
    window.location.href = "orders.html";
  }, 1100);
}

// 13. Support & Driver Chat Modal
function openChatModal(target) {
  const titleEl = document.getElementById("modal-title");
  if (titleEl) titleEl.innerText = `💬 Chat with ${target}`;
  const modal = document.getElementById("chat-modal");
  if (modal) modal.classList.add("active");
}

function closeChatModal() {
  const modal = document.getElementById("chat-modal");
  if (modal) modal.classList.remove("active");
}

function sendChatMessage() {
  const input = document.getElementById("chat-input");
  const text = input.value.trim();
  if (!text) return;

  const box = document.getElementById("chat-messages");
  box.innerHTML += `<div class="msg user">${text}</div>`;
  input.value = "";
  box.scrollTop = box.scrollHeight;

  setTimeout(() => {
    box.innerHTML += `<div class="msg bot">Copy that! Note received ("${text}"). See you at the drop-off point soon! 🛵</div>`;
    box.scrollTop = box.scrollHeight;
  }, 700);
}