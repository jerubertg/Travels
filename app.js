(() => {
  const data = window.VELOX_DATA;
  const routesGrid = document.getElementById("routesGrid");
  const packagesGrid = document.getElementById("packagesGrid");
  const offersGrid = document.getElementById("offersGrid");
  const cityOptions = document.getElementById("cityOptions");
  const fromInput = document.getElementById("fromCity");
  const toInput = document.getElementById("toCity");
  const travelDate = document.getElementById("travelDate");
  const serviceType = document.getElementById("serviceType");
  const searchForm = document.getElementById("searchForm");
  const swapBtn = document.getElementById("swapBtn");
  const filterPills = document.querySelectorAll(".filter-pill");
  const toast = document.getElementById("toast");

  // Navbar session badge
  const userBadge = document.getElementById("userBadge");
  const userNameEl = document.getElementById("userName");
  const loginLink = document.getElementById("loginLink");
  const logoutBtn = document.getElementById("logoutBtn");
  const menuToggle = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");

  menuToggle.addEventListener("click", () => navLinks.classList.toggle("open"));

  function syncUserSession() {
    try {
      const saved = JSON.parse(localStorage.getItem("velox_user") || "null");
      if (saved && saved.name) {
        userNameEl.textContent = saved.name;
        userBadge.hidden = false;
        loginLink.textContent = "Replay Car Login";
      } else {
        userBadge.hidden = true;
        loginLink.textContent = "🚗 Car-Door Login";
      }
    } catch (_) {
      userBadge.hidden = true;
    }
  }
  syncUserSession();

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("velox_user");
    syncUserSession();
    showToast("Signed out safely.");
  });

  // Default journey date to tomorrow
  const tomorrow = new Date(Date.now() + 86400000);
  travelDate.value = tomorrow.toISOString().split("T")[0];

  // Populate city datalist
  cityOptions.innerHTML = data.cities.map((c) => `<option value="${c}"></option>`).join("");

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
  }

  // Render Routes
  let activeFilter = "ALL";
  function renderRoutes() {
    const fromQ = fromInput.value.trim().toLowerCase();
    const toQ = toInput.value.trim().toLowerCase();

    const filtered = data.routes.filter((r) => {
      const matchType = activeFilter === "ALL" || r.type === activeFilter;
      const matchFrom = !fromQ || r.from.toLowerCase().includes(fromQ);
      const matchTo = !toQ || r.to.toLowerCase().includes(toQ);
      return matchType && matchFrom && matchTo;
    });

    const list = filtered.length ? filtered : data.routes;
    routesGrid.innerHTML = list
      .map(
        (r) => `
      <article class="route-card tilt-card" data-tilt>
        <div class="route-top">
          <div>
            <div class="route-op">${r.operator}</div>
            <div class="route-type">${r.type} • ${r.from} → ${r.to}</div>
          </div>
          <span class="rating-badge">★ ${r.rating}</span>
        </div>
        <div class="route-times">
          <div class="time-col"><strong>${r.depart}</strong><span>${r.from}</span></div>
          <div class="duration-line">${r.duration}</div>
          <div class="time-col" style="text-align:right"><strong>${r.arrive}</strong><span>${r.to}</span></div>
        </div>
        <div class="route-amenities">
          ${r.amenities.map((a) => `<span class="amenity">${a}</span>`).join("")}
        </div>
        <div class="route-bottom">
          <div class="price">
            <strong>₹${r.price.toLocaleString("en-IN")}</strong>
            <span>${r.seatsLeft} seats left</span>
          </div>
          <button type="button" class="select-seats-btn" data-route-id="${r.id}">Select Seats</button>
        </div>
      </article>`
      )
      .join("");

    if (!filtered.length && (fromQ || toQ)) {
      showToast("No exact match — showing all popular express routes.");
    }
    bindTiltCards();
    document.querySelectorAll(".select-seats-btn").forEach((btn) => {
      btn.addEventListener("click", () => openSeatModal(btn.dataset.routeId));
    });
  }

  // Render Packages
  packagesGrid.innerHTML = data.packages
    .map(
      (p) => `
    <article class="pkg-card tilt-card" data-tilt style="background:${p.gradient}">
      <div>
        <span class="tag amber">${p.days}</span>
        <h3>${p.title}</h3>
        <p>${p.desc}</p>
      </div>
      <div class="pkg-meta">
        <span>From ${p.price}</span>
        <button type="button" class="copy-btn pkg-book-btn" data-title="${p.title}">Book</button>
      </div>
    </article>`
    )
    .join("");

  document.querySelectorAll(".pkg-book-btn").forEach((btn) => {
    btn.addEventListener("click", () => showToast(`Package inquiry started for ${btn.dataset.title}!`));
  });

  // Render Offers
  offersGrid.innerHTML = data.offers
    .map(
      (o) => `
    <article class="offer-card">
      <h3>${o.title}</h3>
      <p class="muted-text">${o.desc}</p>
      <div class="offer-code">
        <span>${o.code}</span>
        <button type="button" class="copy-btn" data-code="${o.code}">Copy</button>
      </div>
    </article>`
    )
    .join("");

  document.querySelectorAll(".offer-card .copy-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.code);
      } catch (_) {}
      showToast(`Promo code ${btn.dataset.code} copied!`);
    });
  });

  // Filter Pills & Search
  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      filterPills.forEach((p) => p.classList.remove("active"));
      pill.classList.add("active");
      activeFilter = pill.dataset.filter;
      serviceType.value = activeFilter;
      renderRoutes();
    });
  });

  swapBtn.addEventListener("click", () => {
    const tmp = fromInput.value;
    fromInput.value = toInput.value;
    toInput.value = tmp;
  });

  searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    activeFilter = serviceType.value;
    filterPills.forEach((p) => p.classList.toggle("active", p.dataset.filter === activeFilter));
    renderRoutes();
    document.getElementById("routes").scrollIntoView({ behavior: "smooth" });
  });

  // Interactive 3D Mouse Tilt Effect
  function bindTiltCards() {
    document.querySelectorAll("[data-tilt]").forEach((card) => {
      card.onmousemove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg) translateY(-4px)`;
      };
      card.onmouseleave = () => {
        card.style.transform = "perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0)";
      };
    });
  }

  // Interactive 3D Seat Picker Modal
  const seatModal = document.getElementById("seatModal");
  const modalRouteTitle = document.getElementById("modalRouteTitle");
  const modalOperatorMeta = document.getElementById("modalOperatorMeta");
  const busLayout = document.getElementById("busLayout");
  const selectedSeatsLabel = document.getElementById("selectedSeatsLabel");
  const totalFare = document.getElementById("totalFare");
  const closeModal = document.getElementById("closeModal");
  const confirmBookingBtn = document.getElementById("confirmBookingBtn");
  const deckTabs = document.querySelectorAll(".deck-tab");

  let currentRoute = null;
  let activeDeck = "lower";
  let selectedSeats = new Set();
  const bookedSeats = new Set(["L2", "L5", "L8", "U3", "U6", "U11"]);

  function renderSeats() {
    const prefix = activeDeck === "lower" ? "L" : "U";
    let html = "";
    for (let i = 1; i <= 12; i++) {
      const id = `${prefix}${i}`;
      const isBooked = bookedSeats.has(id);
      const isSel = selectedSeats.has(id);
      html += `<button type="button" class="seat-btn ${isSel ? "selected" : ""}" data-seat="${id}" ${
        isBooked ? "disabled" : ""
      }>${id}</button>`;
    }
    busLayout.innerHTML = html;
    busLayout.querySelectorAll(".seat-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.dataset.seat;
        if (selectedSeats.has(sid)) {
          selectedSeats.delete(sid);
        } else if (selectedSeats.size >= 6) {
          showToast("Maximum 6 seats per booking.");
          return;
        } else {
          selectedSeats.add(sid);
        }
        renderSeats();
        updateSeatSummary();
      });
    });
  }

  function updateSeatSummary() {
    const arr = Array.from(selectedSeats);
    selectedSeatsLabel.textContent = arr.length ? arr.join(", ") : "None";
    const fare = currentRoute ? arr.length * currentRoute.price : 0;
    totalFare.textContent = fare.toLocaleString("en-IN");
  }

  function openSeatModal(routeId) {
    currentRoute = data.routes.find((r) => r.id === routeId);
    if (!currentRoute) return;
    selectedSeats.clear();
    activeDeck = "lower";
    deckTabs.forEach((t) => t.classList.toggle("active", t.dataset.deck === "lower"));
    modalRouteTitle.textContent = `${currentRoute.from} → ${currentRoute.to}`;
    modalOperatorMeta.textContent = `${currentRoute.operator} • ${currentRoute.type} • Departs ${currentRoute.depart}`;
    renderSeats();
    updateSeatSummary();
    seatModal.classList.add("open");
    seatModal.setAttribute("aria-hidden", "false");
  }

  function hideSeatModal() {
    seatModal.classList.remove("open");
    seatModal.setAttribute("aria-hidden", "true");
  }

  deckTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      deckTabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      activeDeck = tab.dataset.deck;
      renderSeats();
    });
  });

  closeModal.addEventListener("click", hideSeatModal);
  seatModal.addEventListener("click", (e) => {
    if (e.target === seatModal) hideSeatModal();
  });

  confirmBookingBtn.addEventListener("click", () => {
    if (!selectedSeats.size) {
      showToast("Please select at least 1 seat first.");
      return;
    }
    const seats = Array.from(selectedSeats).join(", ");
    const total = (selectedSeats.size * currentRoute.price).toLocaleString("en-IN");
    hideSeatModal();
    showToast(`Confirmed seats ${seats} (₹${total}) on ${currentRoute.operator}!`);
  });

  renderRoutes();
  bindTiltCards();
})();
