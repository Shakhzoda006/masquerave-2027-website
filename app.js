document.addEventListener("DOMContentLoaded", () => {
  // Mobile menu
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => mobileNav.classList.toggle("open"));
    mobileNav.querySelectorAll("a").forEach((a) =>
      a.addEventListener("click", () => mobileNav.classList.remove("open"))
    );
  }

  function formatKRW(n) {
    return "₩" + Number(n).toLocaleString("ko-KR");
  }

  // 1. Ticket Reservation + Direct Redirect to Ticket Image
  const ticketForm = document.getElementById("ticketForm");
  const ticketDay = document.getElementById("ticketDay");
  const ticketQty = document.getElementById("ticketQty");
  const guestName = document.getElementById("guestName");
  const shippingGroup = document.getElementById("shippingGroup");
  const shippingAddress = document.getElementById("shippingAddress");
  const ticketTotalDisplay = document.getElementById("ticketTotalDisplay");

  const previewFormat = document.getElementById("previewFormat");
  const previewSerial = document.getElementById("previewSerial");
  const previewTier = document.getElementById("previewTier");
  const previewDate = document.getElementById("previewDate");
  const previewGuest = document.getElementById("previewGuest");
  const previewQtyPrice = document.getElementById("previewQtyPrice");
  const bookingSuccessBox = document.getElementById("bookingSuccessBox");
  const bookingSuccessMsg = document.getElementById("bookingSuccessMsg");

  let currentSerial = "MSQ-2027-0419";

  function syncTicketState() {
    const tierInput = document.querySelector('input[name="ticketTier"]:checked');
    const formatInput = document.querySelector('input[name="ticketFormat"]:checked');
    const unitPrice = Number(tierInput.dataset.price || 89000);
    const qty = Number(ticketQty.value || 1);
    const total = unitPrice * qty;

    document.getElementById("tier1Label").classList.toggle("selected", tierInput.value === "1-Day Pass");
    document.getElementById("tier2Label").classList.toggle("selected", tierInput.value === "2-Day Pass");
    document.getElementById("fmtMailLabel").classList.toggle("selected", formatInput.value === "Mailed Paper Ticket");
    document.getElementById("fmtOnsiteLabel").classList.toggle("selected", formatInput.value === "Onsite Wristband");

    const isMail = formatInput.value === "Mailed Paper Ticket";
    shippingGroup.classList.toggle("hidden", !isMail);
    shippingAddress.required = isMail;

    ticketTotalDisplay.textContent = formatKRW(total);
    previewFormat.textContent = formatInput.value.toUpperCase();
    previewTier.textContent = tierInput.value;
    previewDate.textContent = ticketDay.value;
    previewGuest.textContent = guestName.value.trim() ? guestName.value.trim().toUpperCase() : "—";
    previewQtyPrice.textContent = `${qty} × ${formatKRW(total)}`;

    const ticketData = {
      serial: currentSerial,
      tier: tierInput.value,
      date: ticketDay.value,
      format: formatInput.value,
      guest: guestName.value.trim() ? guestName.value.trim().toUpperCase() : "GUEST",
      qty,
      total: formatKRW(total)
    };
    localStorage.setItem("masquerave_last_ticket", JSON.stringify(ticketData));
  }

  document.querySelectorAll('input[name="ticketTier"]').forEach((el) => el.addEventListener("change", syncTicketState));
  document.querySelectorAll('input[name="ticketFormat"]').forEach((el) => el.addEventListener("change", syncTicketState));
  ticketDay.addEventListener("change", syncTicketState);
  ticketQty.addEventListener("change", syncTicketState);
  guestName.addEventListener("input", syncTicketState);

  ticketForm.addEventListener("submit", (e) => {
    e.preventDefault();
    currentSerial = "MSQ-2027-" + Math.floor(1000 + Math.random() * 9000);
    previewSerial.textContent = "#" + currentSerial;
    syncTicketState();
    bookingSuccessMsg.textContent = `Reserved — #${currentSerial}`;
    bookingSuccessBox.classList.remove("hidden");
  });

  // 2. Timetable Filter
  document.querySelectorAll(".pill[data-stage]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pill[data-stage]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const target = btn.dataset.stage;
      document.querySelectorAll(".stage-col").forEach((col) => {
        col.classList.toggle("hidden", target !== "all" && col.dataset.stageCol !== target);
      });
    });
  });

  // 3. Mask Gallery (Upload, Like, Rate, Sort)
  const INITIAL_GALLERY = [
    {
      id: "m0237",
      label: "MASK #0237",
      category: "MOST CREATIVE",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_MASK_0237.jpg",
      likes: 128,
      liked: false,
      ratingSum: 196,
      ratingCount: 40,
      userRating: 0,
      createdAt: 1700000100000
    },
    {
      id: "m0114",
      label: "MASK #0114",
      category: "BEST HANDMADE",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_MASK_0114.jpg",
      likes: 94,
      liked: false,
      ratingSum: 141,
      ratingCount: 30,
      userRating: 0,
      createdAt: 1700000200000
    },
    {
      id: "m0482",
      label: "MASK #0482",
      category: "BEST ALTER EGO",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_MASK_0482.jpg",
      likes: 76,
      liked: false,
      ratingSum: 112,
      ratingCount: 24,
      userRating: 0,
      createdAt: 1700000300000
    },
    {
      id: "m0309",
      label: "MASK #0309",
      category: "MOST CREATIVE",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_MASK_0309.jpg",
      likes: 61,
      liked: false,
      ratingSum: 88,
      ratingCount: 19,
      userRating: 0,
      createdAt: 1700000400000
    }
  ];

  const GALLERY_KEY = "masquerave_gallery_v2";
  let galleryItems = JSON.parse(localStorage.getItem(GALLERY_KEY) || "null") || structuredClone(INITIAL_GALLERY);

  const galleryGrid = document.getElementById("galleryGrid");
  const gallerySortSelect = document.getElementById("gallerySortSelect");

  function saveGallery() {
    try {
      localStorage.setItem(GALLERY_KEY, JSON.stringify(galleryItems));
    } catch (e) {}
  }

  function avgScore(item) {
    return item.ratingCount ? item.ratingSum / item.ratingCount : 0;
  }

  function renderGallery() {
    const mode = gallerySortSelect.value;
    const list = [...galleryItems].sort((a, b) => {
      if (mode === "most-liked") return b.likes - a.likes;
      if (mode === "highest-rated") return avgScore(b) - avgScore(a);
      return b.createdAt - a.createdAt;
    });

    galleryGrid.innerHTML = list
      .map((item, idx) => {
        const avg = avgScore(item).toFixed(1);
        const stars = [1, 2, 3, 4, 5]
          .map((s) => {
            const on = s <= Math.round(item.userRating || Number(avg));
            return `<button type="button" class="star-btn ${on ? "on" : ""}" data-id="${item.id}" data-star="${s}">★</button>`;
          })
          .join("");

        return `
          <article class="gallery-item ${idx === 0 && mode === "most-liked" ? "top-item" : ""}">
            <div class="gallery-thumb">
              <img src="${item.image}" alt="${item.label}" />
              <span class="rank-tag">#${idx + 1}</span>
            </div>
            <div class="gallery-info">
              <h3 class="serif-title">${item.label}</h3>
              <span class="gallery-cat">${item.category}</span>
              <div class="gallery-bar">
                <button type="button" class="like-btn ${item.liked ? "liked" : ""}" data-like="${item.id}">
                  ${item.liked ? "♥" : "♡"} ${item.likes}
                </button>
                <div class="stars">
                  ${stars}
                  <span class="avg-num">${avg}</span>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    galleryGrid.querySelectorAll(".like-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = galleryItems.find((g) => g.id === btn.dataset.like);
        if (!item) return;
        item.liked = !item.liked;
        item.likes += item.liked ? 1 : -1;
        saveGallery();
        renderGallery();
      });
    });

    galleryGrid.querySelectorAll(".star-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = galleryItems.find((g) => g.id === btn.dataset.id);
        const val = Number(btn.dataset.star);
        if (!item) return;
        if (item.userRating > 0) {
          item.ratingSum = item.ratingSum - item.userRating + val;
        } else {
          item.ratingSum += val;
          item.ratingCount += 1;
        }
        item.userRating = val;
        saveGallery();
        renderGallery();
      });
    });
  }

  gallerySortSelect.addEventListener("change", renderGallery);
  renderGallery();

  // Upload modal
  const uploadModal = document.getElementById("uploadModal");
  const photoFileInput = document.getElementById("photoFileInput");
  const uploadPreviewBox = document.getElementById("uploadPreviewBox");
  const uploadPreviewImg = document.getElementById("uploadPreviewImg");
  const galleryUploadForm = document.getElementById("galleryUploadForm");
  let uploadedDataUrl = "";

  document.getElementById("openUploadModalBtn").addEventListener("click", () => uploadModal.classList.remove("hidden"));
  document.getElementById("closeUploadModalBtn").addEventListener("click", () => uploadModal.classList.add("hidden"));

  photoFileInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      uploadedDataUrl = ev.target.result;
      uploadPreviewImg.src = uploadedDataUrl;
      uploadPreviewBox.classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });

  galleryUploadForm.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!uploadedDataUrl) return;
    const num = String(Math.floor(500 + Math.random() * 499)).padStart(4, "0");
    galleryItems.unshift({
      id: "m_" + Date.now(),
      label: `MASK #${num}`,
      category: document.getElementById("photoCategoryInput").value,
      image: uploadedDataUrl,
      likes: 1,
      liked: true,
      ratingSum: 5,
      ratingCount: 1,
      userRating: 5,
      createdAt: Date.now()
    });
    saveGallery();
    renderGallery();
    galleryUploadForm.reset();
    uploadPreviewBox.classList.add("hidden");
    uploadedDataUrl = "";
    uploadModal.classList.add("hidden");
  });

  // 4. Merch Storefront (Real uploaded merch photos + 1 onsite-only item)
  const MERCH = [
    {
      id: "stickers",
      name: "Temporary Tattoo & Sticker Sheet",
      price: 12000,
      mode: "online",
      image: "assets/merch-stickers.jpg"
    },
    {
      id: "pouch",
      name: "Satin Drawstring Mask Pouch",
      price: 24000,
      mode: "online",
      image: "assets/merch-mask-pouch.jpg"
    },
    {
      id: "wristband",
      name: "Neon Glow Wristband Set",
      price: 15000,
      mode: "online",
      image: "assets/merch-wristband.jpg"
    },
    {
      id: "tote",
      name: "Masquerave Neon Tote Bag",
      price: 32000,
      mode: "online",
      image: "assets/merch-tote-bag.jpg"
    },
    {
      id: "onsite-mask",
      name: "Limited Neon Masquerave Mask",
      price: 45000,
      mode: "onsite",
      image: "assets/placeholders/REPLACE_WITH_MERCH_ONSITE_MASK.jpg"
    }
  ];

  let merchFilter = "all";
  let bag = [];
  const merchGrid = document.getElementById("merchGrid");
  const cartCount = document.getElementById("cartCount");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const merchCheckoutMsg = document.getElementById("merchCheckoutMsg");

  function renderMerch() {
    const items = MERCH.filter((m) => merchFilter === "all" || m.mode === merchFilter);
    merchGrid.innerHTML = items
      .map(
        (m) => `
        <article class="merch-item">
          <img src="${m.image}" alt="${m.name}" />
          <div class="merch-meta">
            <span class="merch-tag ${m.mode === "online" ? "text-green" : "text-pink"}">
              ${m.mode === "online" ? "ONLINE + ONSITE" : "ONSITE ONLY"}
            </span>
            <h3 class="serif-title">${m.name}</h3>
            <div class="merch-foot">
              <strong class="text-green">${formatKRW(m.price)}</strong>
              ${
                m.mode === "online"
                  ? `<button type="button" class="btn btn-outline btn-sm add-bag" data-id="${m.id}">Add to Bag</button>`
                  : `<span class="section-sub">At Festival Booth</span>`
              }
            </div>
          </div>
        </article>
      `
      )
      .join("");

    merchGrid.querySelectorAll(".add-bag").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = MERCH.find((m) => m.id === btn.dataset.id);
        if (!item) return;
        const found = bag.find((b) => b.id === item.id);
        if (found) found.qty += 1;
        else bag.push({ ...item, qty: 1 });
        renderBag();
      });
    });
  }

  function renderBag() {
    const count = bag.reduce((s, b) => s + b.qty, 0);
    const total = bag.reduce((s, b) => s + b.price * b.qty, 0);
    cartCount.textContent = String(count);
    cartSubtotal.textContent = formatKRW(total);

    if (!bag.length) {
      cartItemsContainer.innerHTML = '<p class="section-sub">Your bag is empty.</p>';
      return;
    }

    cartItemsContainer.innerHTML = bag
      .map(
        (b) => `
        <div class="bag-row">
          <div>
            <strong>${b.name}</strong>
            <div class="section-sub">${b.qty} × ${formatKRW(b.price)}</div>
          </div>
          <button type="button" class="pill rm-bag" data-id="${b.id}">Remove</button>
        </div>
      `
      )
      .join("");

    cartItemsContainer.querySelectorAll(".rm-bag").forEach((btn) => {
      btn.addEventListener("click", () => {
        bag = bag.filter((b) => b.id !== btn.dataset.id);
        renderBag();
      });
    });
  }

  document.querySelectorAll(".pill[data-merch-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pill[data-merch-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      merchFilter = btn.dataset.merchFilter;
      renderMerch();
    });
  });

  document.getElementById("openCartBtn").addEventListener("click", () => {
    merchCheckoutMsg.classList.add("hidden");
    cartDrawer.classList.remove("hidden");
  });
  document.getElementById("closeCartBtn").addEventListener("click", () => cartDrawer.classList.add("hidden"));

  document.getElementById("checkoutMerchBtn").addEventListener("click", () => {
    if (!bag.length) return;
    merchCheckoutMsg.textContent = "Pre-order confirmed.";
    merchCheckoutMsg.classList.remove("hidden");
    bag = [];
    renderBag();
  });

  syncTicketState();
  renderMerch();
  renderBag();
});
