(() => {
  const CART_KEY = "amazon_clone_cart";
  const USER_KEY = "amazon_clone_user";

  const DEFAULT_CART = [
    { name: "Diamond Jewelry Set", price: 25.99, qty: 1, image: "image/womenj.jpg" },
    { name: "Classic Women Bag", price: 15.49, qty: 2, image: "image/womenp.jpg" }
  ];

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (!raw) {
        localStorage.setItem(CART_KEY, JSON.stringify(DEFAULT_CART));
        return DEFAULT_CART.map(item => ({ ...item }));
      }
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return DEFAULT_CART.map(item => ({ ...item }));
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartBadge(cart);
  }

  function updateCartBadge(cart = getCart()) {
    const badge = document.getElementById("navCartCount");
    if (!badge) return;
    const totalQty = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    badge.textContent = String(totalQty);
  }

  function updateGreeting() {
    const greeting = document.getElementById("navGreeting");
    if (!greeting) return;
    const savedName = localStorage.getItem(USER_KEY);
    if (savedName) {
      greeting.textContent = `Hello, ${savedName}`;
    }
  }

  function filterItems(inputEl, itemSelector) {
    if (!inputEl) return;
    const query = inputEl.value.trim().toLowerCase();
    document.querySelectorAll(itemSelector).forEach(el => {
      const text = el.textContent.toLowerCase();
      el.style.display = !query || text.includes(query) ? "" : "none";
    });
  }

  function initSearch() {
    const homeInput = document.getElementById("homeSearchInput");
    const homeBtn = document.getElementById("homeSearchBtn");
    if (homeInput) {
      homeInput.addEventListener("input", () => filterItems(homeInput, "#productCards .card"));
      if (homeBtn) {
        homeBtn.addEventListener("click", () => filterItems(homeInput, "#productCards .card"));
      }
    }

    const pageInput = document.getElementById("pageSearchInput");
    const pageBtn = document.getElementById("pageSearchBtn");
    if (pageInput) {
      const selector = document.querySelector(".product-grid")
        ? ".product-card"
        : (document.querySelector(".menu-grid") ? ".menu-item" : ".cart-item");
      pageInput.addEventListener("input", () => filterItems(pageInput, selector));
      if (pageBtn) {
        pageBtn.addEventListener("click", () => filterItems(pageInput, selector));
      }
    }
  }

  function initBestSellers() {
    document.querySelectorAll(".add-to-cart-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const card = btn.closest(".product-card");
        if (!card) return;
        const name = card.dataset.name;
        const price = parseFloat(card.dataset.price || "0");
        const image = card.dataset.image || "image/logo1.jpg";

        const cart = getCart();
        const existing = cart.find(item => item.name === name);
        if (existing) {
          existing.qty += 1;
        } else {
          cart.push({ name, price, qty: 1, image });
        }
        saveCart(cart);

        const prevText = btn.textContent;
        btn.textContent = "Added to Cart!";
        setTimeout(() => { btn.textContent = prevText; }, 1000);
      });
    });
  }

  function renderCart() {
    const container = document.getElementById("cartItemsContainer");
    const countEl = document.getElementById("cartItemCount");
    const subtotalEl = document.getElementById("cartSubtotal");
    const checkoutBtn = document.getElementById("checkoutBtn");
    const checkoutMsg = document.getElementById("checkoutMessage");
    if (!container) return;

    const cart = getCart();
    container.innerHTML = "";

    if (cart.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = "Your shopping cart is empty.";
      empty.style.padding = "20px 0";
      container.appendChild(empty);
    }

    let totalItems = 0;
    let subtotal = 0;

    cart.forEach((item, index) => {
      const qty = Math.max(1, Number(item.qty) || 1);
      const lineTotal = item.price * qty;
      totalItems += qty;
      subtotal += lineTotal;

      const row = document.createElement("div");
      row.className = "cart-item";

      const imgWrap = document.createElement("div");
      imgWrap.className = "item-image";
      const img = document.createElement("img");
      img.src = item.image;
      img.alt = item.name;
      imgWrap.appendChild(img);

      const details = document.createElement("div");
      details.className = "item-details";
      const title = document.createElement("h3");
      title.textContent = item.name;
      const priceP = document.createElement("p");
      priceP.textContent = `$${item.price.toFixed(2)}`;

      const qtyWrap = document.createElement("div");
      qtyWrap.className = "item-quantity";
      const label = document.createElement("label");
      label.textContent = "Quantity:";
      const input = document.createElement("input");
      input.type = "number";
      input.min = "1";
      input.value = String(qty);
      input.addEventListener("change", () => {
        const nextQty = Math.max(1, parseInt(input.value, 10) || 1);
        cart[index].qty = nextQty;
        saveCart(cart);
        renderCart();
      });

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.textContent = "Remove";
      removeBtn.style.marginLeft = "12px";
      removeBtn.style.padding = "4px 8px";
      removeBtn.style.cursor = "pointer";
      removeBtn.addEventListener("click", () => {
        cart.splice(index, 1);
        saveCart(cart);
        renderCart();
      });

      qtyWrap.append(label, input, removeBtn);
      details.append(title, priceP, qtyWrap);

      const totalWrap = document.createElement("div");
      totalWrap.className = "item-total";
      const totalP = document.createElement("p");
      totalP.textContent = `Total: $${lineTotal.toFixed(2)}`;
      totalWrap.appendChild(totalP);

      row.append(imgWrap, details, totalWrap);
      container.appendChild(row);
    });

    if (countEl) countEl.textContent = String(totalItems);
    if (subtotalEl) subtotalEl.textContent = `$${subtotal.toFixed(2)}`;

    if (checkoutBtn) {
      checkoutBtn.onclick = () => {
        if (cart.length === 0) return;
        saveCart([]);
        renderCart();
        if (checkoutMsg) {
          checkoutMsg.textContent = "Demo order placed! Redirecting to Orders...";
          checkoutMsg.style.display = "block";
        }
        setTimeout(() => { window.location.href = "order.html"; }, 900);
      };
    }
  }

  function initForms() {
    const signInForm = document.getElementById("signInForm");
    if (signInForm) {
      signInForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const emailVal = (document.getElementById("email")?.value || "").trim();
        const displayName = emailVal.includes("@") ? emailVal.split("@")[0] : (emailVal || "User");
        localStorage.setItem(USER_KEY, displayName);
        window.location.href = "index.html";
      });
    }

    const createAccountForm = document.getElementById("createAccountForm");
    if (createAccountForm) {
      createAccountForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const name = (document.getElementById("name")?.value || "").trim();
        const pw1 = document.getElementById("password")?.value || "";
        const pw2 = document.getElementById("password-check")?.value || "";
        const msg = document.getElementById("accountMsg");

        if (pw1 !== pw2) {
          if (msg) {
            msg.textContent = "Passwords do not match.";
            msg.style.display = "block";
          }
          return;
        }
        localStorage.setItem(USER_KEY, name || "User");
        window.location.href = "index.html";
      });
    }

    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
      contactForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const msg = document.getElementById("contactMsg");
        if (msg) {
          msg.textContent = "Demo request submitted! Our support team will follow up.";
          msg.style.display = "block";
        }
        contactForm.reset();
      });
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge();
    updateGreeting();
    initSearch();
    initBestSellers();
    renderCart();
    initForms();
  });
})();
