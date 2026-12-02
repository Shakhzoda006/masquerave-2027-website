/* ==========================================================================
   MASQUERAVE 2027 — INTERACTIVE APPLICATION LOGIC
   Includes:
   - Eye-Glitch Toggle & Mobile Drawer
   - Dynamic Early-Bird Ticket Reservation (v1 Mailed Paper / v2 Wristband)
   - Interactive 2-Day Timetable & Mystery Guest Prediction
   - Nami Island Interactive Zone Map
   - Mask Gallery with Real File Upload, Likes, 1-5 Star Ratings & Sorting
   - Merch Storefront with Online Pre-Order Bag & Onsite-Only Items
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  // 1. Mobile Navigation & Eye-Glitch Toggle
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (mobileMenuBtn && mobileNav) {
    mobileMenuBtn.addEventListener("click", () => {
      const isOpen = mobileNav.classList.toggle("open");
      mobileMenuBtn.setAttribute("aria-expanded", String(isOpen));
    });
    mobileNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => mobileNav.classList.remove("open"));
    });
  }

  const toggleGlitchBtn = document.getElementById("toggleGlitchBtn");
  const eyeGlitchBand = document.getElementById("eyeGlitchBand");
  if (toggleGlitchBtn && eyeGlitchBand) {
    toggleGlitchBtn.addEventListener("click", () => {
      const paused = eyeGlitchBand.classList.toggle("paused");
      toggleGlitchBtn.textContent = paused ? "Eye-Glitch Scan: OFF" : "Eye-Glitch Scan: ON";
    });
  }

  // 2. Ticket Reservation (Ticket 2 v1 & v2)
  const ticketForm = document.getElementById("ticketForm");
  const tierRadios = document.querySelectorAll('input[name="ticketTier"]');
  const formatRadios = document.querySelectorAll('input[name="ticketFormat"]');
  const ticketDay = document.getElementById("ticketDay");
  const ticketQty = document.getElementById("ticketQty");
  const guestName = document.getElementById("guestName");
  const shippingGroup = document.getElementById("shippingGroup");
  const shippingAddress = document.getElementById("shippingAddress");
  const ticketTotalDisplay = document.getElementById("ticketTotalDisplay");

  // Live Voucher Elements
  const previewFormatBadge = document.getElementById("previewFormatBadge");
  const previewTier = document.getElementById("previewTier");
  const previewDate = document.getElementById("previewDate");
  const previewGuest = document.getElementById("previewGuest");
  const previewQtyPrice = document.getElementById("previewQtyPrice");
  const previewSerial = document.getElementById("previewSerial");
  const bookingSuccessBox = document.getElementById("bookingSuccessBox");
  const bookingSuccessMsg = document.getElementById("bookingSuccessMsg");

  function formatKRW(amount) {
    return "₩" + Number(amount).toLocaleString("ko-KR");
  }

  function updateTicketPreview() {
    const selectedTier = document.querySelector('input[name="ticketTier"]:checked');
    const selectedFormat = document.querySelector('input[name="ticketFormat"]:checked');
    const unitPrice = Number(selectedTier.dataset.price || 89000);
    const qty = Number(ticketQty.value || 1);
    const total = unitPrice * qty;

    // Highlight selected cards
    document.querySelectorAll(".tier-option").forEach((el) => {
      el.classList.toggle("selected", el.querySelector("input").checked);
    });
    document.getElementById("fmtV1Label").classList.toggle("selected", selectedFormat.value === "v1-mail");
    document.getElementById("fmtV2Label").classList.toggle("selected", selectedFormat.value === "v2-wristband");

    // Toggle shipping address visibility
    if (selectedFormat.value === "v1-mail") {
      shippingGroup.classList.remove("hidden");
      shippingAddress.required = true;
      previewFormatBadge.textContent = "TICKET 2 • VERSION 1 (MAILED PAPER EDITION)";
    } else {
      shippingGroup.classList.add("hidden");
      shippingAddress.required = false;
      previewFormatBadge.textContent = "TICKET 2 • VERSION 2 (ONSITE NEON WRISTBAND)";
    }

    ticketTotalDisplay.textContent = formatKRW(total);
    previewTier.textContent = selectedTier.value;
    previewDate.textContent = ticketDay.value;
    previewGuest.textContent = guestName.value.trim() ? guestName.value.trim().toUpperCase() : "UNMASKED GUEST";
    previewQtyPrice.textContent = `${qty}x • ${formatKRW(total)}`;
  }

  tierRadios.forEach((r) => r.addEventListener("change", updateTicketPreview));
  formatRadios.forEach((r) => r.addEventListener("change", updateTicketPreview));
  ticketDay.addEventListener("change", updateTicketPreview);
  ticketQty.addEventListener("change", updateTicketPreview);
  guestName.addEventListener("input", updateTicketPreview);

  ticketForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const randomCode = "MSQ-2027-" + Math.floor(1000 + Math.random() * 9000);
    previewSerial.textContent = "NO. " + randomCode;
    const isMail = document.querySelector('input[name="ticketFormat"]:checked').value === "v1-mail";
    const deliveryNote = isMail
      ? `Your foil-stamped Paper Invitation Ticket (Version 1) will be mailed to ${shippingAddress.value}.`
      : "Present this voucher + your 19+ ID at Gapyeong Wharf Gate 01 for your Neon RFID Wristband (Version 2).";
    bookingSuccessMsg.textContent = `Booking ${randomCode} confirmed for ${guestName.value}! ${deliveryNote}`;
    bookingSuccessBox.classList.remove("hidden");
  });

  // 3. Lineup Timetable & Mystery Guest Prediction
  const SCHEDULE_DATA = {
    day1: [
      { time: "18:00 – 19:30", stage: "house", stageName: "House Stage", artist: "SUNSET FERRY WARMUP", note: "Masked welcome grooves as boats arrive" },
      { time: "19:30 – 21:15", stage: "techno", stageName: "Techno Stage", artist: "BORIS BREJCHA", note: "High-Tech Minimal • Signature Mask Set" },
      { time: "21:00 – 22:45", stage: "house", stageName: "House Stage", artist: "PEGGY GOU", note: "Nami Island Nocturnal Club Set" },
      { time: "22:30 – 00:15", stage: "edm", stageName: "EDM Mainstage", artist: "DAVID GUETTA", note: "Future Rave Riverside Production" },
      { time: "00:00 – 01:45", stage: "techno", stageName: "Techno Stage", artist: "CHARLOTTE DE WITTE", note: "Midnight Forest Acid Techno" },
      { time: "01:30 – 03:00", stage: "edm", stageName: "EDM Mainstage", artist: "LADY GAGA", note: "Theatrical Chromatica Masquerade Ball" }
    ],
    day2: [
      { time: "18:00 – 19:30", stage: "edm", stageName: "EDM Mainstage", artist: "TWILIGHT MASK PARADE", note: "Best Mask Showcase & Runway" },
      { time: "19:30 – 21:15", stage: "house", stageName: "House Stage", artist: "CHARLI XCX", note: "Brat-Noir Midnight DJ Set" },
      { time: "21:15 – 22:45", stage: "house", stageName: "House Stage", artist: "[ ??? — MYSTERY HEADLINER ]", note: "Blank Lineup Slot • Revealed Feb 2027" },
      { time: "22:30 – 00:15", stage: "techno", stageName: "Techno Stage", artist: "ANYMA", note: "Genesys Visual & Melodic Techno" },
      { time: "00:00 – 01:30", stage: "house", stageName: "House Stage", artist: "FRED AGAIN..", note: "Live Emotional UK Garage Finale" },
      { time: "01:15 – 03:00", stage: "edm", stageName: "EDM Mainstage", artist: "MARTIN GARRIX", note: "Closing Laser & Pyrotechnic Finale" }
    ]
  };

  let activeDay = "day1";
  let activeStageFilter = "all";
  const scheduleList = document.getElementById("scheduleList");

  function renderSchedule() {
    const rows = SCHEDULE_DATA[activeDay].filter(
      (item) => activeStageFilter === "all" || item.stage === activeStageFilter
    );
    scheduleList.innerHTML = rows
      .map(
        (item) => `
        <div class="schedule-row stage-${item.stage}">
          <span class="sched-time">${item.time}</span>
          <span class="sched-stage">${item.stageName}</span>
          <span class="sched-artist">${item.artist}</span>
          <span class="sched-note">${item.note}</span>
        </div>
      `
      )
      .join("");
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeDay = btn.dataset.day;
      renderSchedule();
    });
  });

  document.querySelectorAll(".filter-chip[data-stage]").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip[data-stage]").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      activeStageFilter = chip.dataset.stage;
      renderSchedule();
    });
  });

  renderSchedule();

  const mysteryForm = document.getElementById("mysteryForm");
  const mysteryGuessInput = document.getElementById("mysteryGuessInput");
  const mysteryFeedback = document.getElementById("mysteryFeedback");
  mysteryForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const guess = mysteryGuessInput.value.trim();
    if (!guess) return;
    mysteryFeedback.textContent = `Prediction locked: "${guess}". You'll be notified when the 10th mask drops!`;
    mysteryGuessInput.value = "";
  });

  // 4. Interactive Nami Island Map Zones
  const MAP_ZONES = [
    {
      code: "01",
      title: "Ferry Pier & Main Gate",
      desc: "5-minute ferry crossing from Gapyeong Wharf. Present your mailed paper ticket (v1) or QR voucher alongside your physical 19+ ID to receive your RFID wristband (v2).",
      meta: "Hours: 16:30 – 03:30 • Night shuttles every 20 min"
    },
    {
      code: "02",
      title: "Techno Stage (Metasequoia Forest)",
      desc: "Surrounded by towering metasequoia trees with laser canopies and spatial bass arrays. Hosting Anyma, Charlotte de Witte, and Boris Brejcha.",
      meta: "Sound: L-Acoustics 360° • Capacity: 3,500"
    },
    {
      code: "03",
      title: "EDM Mainstage (Riverside Amphitheater)",
      desc: "Open-air riverside arena overlooking the Bukhan River. Hosting Lady Gaga, David Guetta, and Martin Garrix with synchronized water-screen projections.",
      meta: "Pyrotechnics & Laser Finale • Capacity: 6,000"
    },
    {
      code: "04",
      title: "House Stage (Secret Garden Clearing)",
      desc: "Intimate lantern-lit forest clearing for Peggy Gou, Charli XCX, Fred again.., and the blank mystery headliner slot.",
      meta: "Vibe: Underground Club • Capacity: 2,500"
    },
    {
      code: "05",
      title: "Mask Gallery Booth & Photo Wall",
      desc: "Step into our neon infinity mirror booth, snap your masked portrait, and upload it straight to the MASQUERAVE website gallery.",
      meta: "Free High-Res Portraits • Live Leaderboard Screen"
    },
    {
      code: "06",
      title: "Merch Pavilion (Onsite Exclusives)",
      desc: "Pick up online pre-orders or purchase onsite-only hand-sculpted neon Venetian masks, mask cases, and glow wristbands.",
      meta: "Open 17:00 – 02:30 • RFID Wristband Pay Enabled"
    },
    {
      code: "07",
      title: "Hydration & Night Market",
      desc: "Free electrolyte water refill stations, late-night Korean street food, and non-alcoholic botanical elixirs.",
      meta: "Free Water Refills • Reusable Cups Only"
    },
    {
      code: "08",
      title: "Medical & Emergency Tent",
      desc: "24/7 licensed paramedics, quiet decompression lounge, lost & found, and direct emergency dispatch.",
      meta: "Hotline: +82-31-580-8199 • Staffed All Night"
    }
  ];

  const zoneCodeBadge = document.getElementById("zoneCodeBadge");
  const zoneTitle = document.getElementById("zoneTitle");
  const zoneDesc = document.getElementById("zoneDesc");
  const zoneMeta = document.getElementById("zoneMeta");
  const zoneQuickList = document.getElementById("zoneQuickList");

  function selectZone(code) {
    const z = MAP_ZONES.find((item) => item.code === code) || MAP_ZONES[0];
    zoneCodeBadge.textContent = `ZONE ${z.code}`;
    zoneTitle.textContent = z.title;
    zoneDesc.textContent = z.desc;
    zoneMeta.innerHTML = `<strong>Details:</strong> ${z.meta}`;

    document.querySelectorAll(".map-pin").forEach((pin) => {
      pin.classList.toggle("active-pin", pin.dataset.zone === code);
    });
    document.querySelectorAll(".zone-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.zone === code);
    });
  }

  zoneQuickList.innerHTML = MAP_ZONES.map(
    (z) => `<button type="button" class="zone-btn" data-zone="${z.code}"><strong>${z.code}</strong> ${z.title.split("(")[0].trim()}</button>`
  ).join("");

  document.querySelectorAll(".map-pin").forEach((pin) => {
    pin.addEventListener("click", () => selectZone(pin.dataset.zone));
  });
  document.querySelectorAll(".zone-btn").forEach((btn) => {
    btn.addEventListener("click", () => selectZone(btn.dataset.zone));
  });
  selectZone("01");

  // 5. Mask Gallery (Upload, Like, 1-5 Star Rate & Sort)
  const INITIAL_GALLERY = [
    {
      id: "g1",
      title: "Venetian Cyber-Lace",
      author: "@kyra_masked",
      stage: "Techno Stage",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_PHOTO_1.png",
      likes: 142,
      liked: false,
      ratingSum: 245,
      ratingCount: 50,
      userRating: 0,
      createdAt: 1700000100000
    },
    {
      id: "g2",
      title: "Chrome Phantom Visor",
      author: "@seoul_raver99",
      stage: "EDM Mainstage",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_PHOTO_2.png",
      likes: 118,
      liked: false,
      ratingSum: 192,
      ratingCount: 40,
      userRating: 0,
      createdAt: 1700000200000
    },
    {
      id: "g3",
      title: "Glitch Domino Silhouette",
      author: "@velvet_echo",
      stage: "Mask Photo Wall",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_PHOTO_4.png",
      likes: 96,
      liked: false,
      ratingSum: 171,
      ratingCount: 35,
      userRating: 0,
      createdAt: 1700000300000
    },
    {
      id: "g4",
      title: "Midnight Ferry Arrival",
      author: "@minho_nights",
      stage: "Nami Ferry Pier",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_PHOTO_3.png",
      likes: 84,
      liked: false,
      ratingSum: 138,
      ratingCount: 30,
      userRating: 0,
      createdAt: 1700000400000
    },
    {
      id: "g5",
      title: "Acid Forest Laser Canopy",
      author: "@dj_shadowmask",
      stage: "House Stage",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_PHOTO_5.png",
      likes: 73,
      liked: false,
      ratingSum: 115,
      ratingCount: 25,
      userRating: 0,
      createdAt: 1700000500000
    },
    {
      id: "g6",
      title: "Baroque Hologram Half-Mask",
      author: "@nocturne_kr",
      stage: "EDM Mainstage",
      image: "assets/placeholders/REPLACE_WITH_GALLERY_PHOTO_6.png",
      likes: 65,
      liked: false,
      ratingSum: 96,
      ratingCount: 20,
      userRating: 0,
      createdAt: 1700000600000
    }
  ];

  const STORAGE_KEY = "masquerave_2027_gallery_v1";
  let galleryItems = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null") || structuredClone(INITIAL_GALLERY);

  const galleryGrid = document.getElementById("galleryGrid");
  const gallerySortSelect = document.getElementById("gallerySortSelect");
  const resetGalleryBtn = document.getElementById("resetGalleryBtn");

  function saveGallery() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(galleryItems));
    } catch (err) {
      console.warn("Storage quota reached for uploaded images:", err);
    }
  }

  function getAvgRating(item) {
    return item.ratingCount > 0 ? item.ratingSum / item.ratingCount : 0;
  }

  function renderGallery() {
    const sortMode = gallerySortSelect.value;
    const sorted = [...galleryItems].sort((a, b) => {
      if (sortMode === "most-liked") return b.likes - a.likes;
      if (sortMode === "highest-rated") return getAvgRating(b) - getAvgRating(a);
      return b.createdAt - a.createdAt;
    });

    galleryGrid.innerHTML = sorted
      .map((item, idx) => {
        const avg = getAvgRating(item).toFixed(1);
        const isTop = idx === 0 && sortMode === "most-liked";
        const starsHtml = [1, 2, 3, 4, 5]
          .map((star) => {
            const filled = star <= Math.round(item.userRating || Number(avg));
            return `<button type="button" class="star-btn ${filled ? "filled" : ""}" data-id="${item.id}" data-star="${star}" aria-label="Rate ${star} stars">★</button>`;
          })
          .join("");

        return `
          <article class="gallery-card ${isTop ? "top-ranked" : ""}">
            <div class="gallery-img-wrap">
              <img src="${item.image}" alt="${item.title} by ${item.author}" />
              ${isTop ? '<span class="rank-ribbon">#1 MOST LIKED</span>' : `<span class="rank-ribbon">#${idx + 1}</span>`}
            </div>
            <div class="gallery-card-body">
              <div class="gallery-card-top">
                <div>
                  <h3 class="serif-masquerade">${item.title}</h3>
                  <span class="gallery-meta">${item.author} • ${item.stage}</span>
                </div>
              </div>
              <div class="gallery-actions-row">
                <button type="button" class="like-btn ${item.liked ? "liked" : ""}" data-like-id="${item.id}">
                  <span>${item.liked ? "♥" : "♡"}</span>
                  <span>${item.likes}</span>
                </button>
                <div class="star-rating" title="Click stars to rate">
                  ${starsHtml}
                  <span class="rating-score">${avg} (${item.ratingCount})</span>
                </div>
              </div>
            </div>
          </article>
        `;
      })
      .join("");

    // Bind Like buttons
    galleryGrid.querySelectorAll(".like-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = galleryItems.find((g) => g.id === btn.dataset.likeId);
        if (!target) return;
        target.liked = !target.liked;
        target.likes += target.liked ? 1 : -1;
        saveGallery();
        renderGallery();
      });
    });

    // Bind Star Rating buttons
    galleryGrid.querySelectorAll(".star-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const target = galleryItems.find((g) => g.id === btn.dataset.id);
        const starVal = Number(btn.dataset.star);
        if (!target) return;
        if (target.userRating > 0) {
          target.ratingSum = target.ratingSum - target.userRating + starVal;
        } else {
          target.ratingSum += starVal;
          target.ratingCount += 1;
        }
        target.userRating = starVal;
        saveGallery();
        renderGallery();
      });
    });
  }

  gallerySortSelect.addEventListener("change", renderGallery);
  resetGalleryBtn.addEventListener("click", () => {
    galleryItems = structuredClone(INITIAL_GALLERY);
    saveGallery();
    renderGallery();
  });
  renderGallery();

  // Upload Modal Logic
  const uploadModal = document.getElementById("uploadModal");
  const openUploadModalBtn = document.getElementById("openUploadModalBtn");
  const closeUploadModalBtn = document.getElementById("closeUploadModalBtn");
  const photoFileInput = document.getElementById("photoFileInput");
  const uploadPreviewBox = document.getElementById("uploadPreviewBox");
  const uploadPreviewImg = document.getElementById("uploadPreviewImg");
  const galleryUploadForm = document.getElementById("galleryUploadForm");

  let uploadedDataUrl = "";

  openUploadModalBtn.addEventListener("click", () => uploadModal.classList.remove("hidden"));
  closeUploadModalBtn.addEventListener("click", () => uploadModal.classList.add("hidden"));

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
    const newEntry = {
      id: "g_" + Date.now(),
      title: document.getElementById("photoTitleInput").value.trim(),
      author: document.getElementById("photoAuthorInput").value.trim() || "@anonymous_mask",
      stage: document.getElementById("photoStageInput").value,
      image: uploadedDataUrl,
      likes: 1,
      liked: true,
      ratingSum: 5,
      ratingCount: 1,
      userRating: 5,
      createdAt: Date.now()
    };
    galleryItems.unshift(newEntry);
    saveGallery();
    renderGallery();
    galleryUploadForm.reset();
    uploadPreviewBox.classList.add("hidden");
    uploadedDataUrl = "";
    uploadModal.classList.add("hidden");
  });

  // 6. Merch Storefront & Pre-Order Cart Drawer
  const MERCH_ITEMS = [
    {
      id: "m1",
      name: "Masquerave Serif Crest Pin & Lanyard",
      desc: "Brushed black-nickel mask pin with neon green woven lanyard.",
      price: 15000,
      mode: "online",
      image: "assets/placeholders/REPLACE_WITH_MERCH_PIN_SET.png"
    },
    {
      id: "m2",
      name: "Glitch-Eye Temporary Tattoo & Sticker Pack",
      desc: "12 holographic UV-reactive stickers + metallic eye-glitch face decals.",
      price: 12000,
      mode: "online",
      image: "assets/placeholders/REPLACE_WITH_MERCH_STICKERS.png"
    },
    {
      id: "m3",
      name: "Hardshell Neon Mask Case",
      desc: "Crush-proof molded carrying shell with carabiner clip for ferry & rave transit.",
      price: 28000,
      mode: "online",
      image: "assets/placeholders/REPLACE_WITH_MERCH_MASK_CASE.png"
    },
    {
      id: "m4",
      name: "Sound-Reactive LED Glow Wristband",
      desc: "Syncs to stage bass frequencies in green, pink, and electric blue.",
      price: 18000,
      mode: "online",
      image: "assets/placeholders/REPLACE_WITH_MERCH_WRISTBAND.png"
    },
    {
      id: "m5",
      name: "Iridescent Ripstop Festival Tote Bag",
      desc: "Water-resistant nocturnal crossbody/tote with inner mask pocket.",
      price: 35000,
      mode: "online",
      image: "assets/placeholders/REPLACE_WITH_MERCH_BAG.png"
    },
    {
      id: "m6",
      name: "Nami Island Exclusive Hand-Sculpted Neon Mask",
      desc: "Limited numbered edition available strictly at Zone 06 Merch Pavilion on Nami Island.",
      price: 55000,
      mode: "onsite",
      image: "assets/placeholders/REPLACE_WITH_MERCH_ONSITE_MASK.png"
    }
  ];

  let merchFilter = "all";
  let cart = [];
  const merchGrid = document.getElementById("merchGrid");
  const cartCount = document.getElementById("cartCount");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartItemsContainer = document.getElementById("cartItemsContainer");
  const cartSubtotal = document.getElementById("cartSubtotal");
  const merchCheckoutMsg = document.getElementById("merchCheckoutMsg");

  function renderMerch() {
    const filtered = MERCH_ITEMS.filter((m) => merchFilter === "all" || m.mode === merchFilter);
    merchGrid.innerHTML = filtered
      .map(
        (item) => `
        <article class="merch-card">
          <img src="${item.image}" alt="${item.name}" class="merch-img" />
          <div class="merch-body">
            <div>
              ${
                item.mode === "online"
                  ? '<span class="badge badge-green">ONLINE PRE-ORDER + ONSITE</span>'
                  : '<span class="badge badge-pink">ONSITE PURCHASE ONLY (ZONE 06)</span>'
              }
            </div>
            <h3 class="serif-masquerade">${item.name}</h3>
            <p>${item.desc}</p>
            <div class="merch-bottom">
              <span class="merch-price">${formatKRW(item.price)}</span>
              ${
                item.mode === "online"
                  ? `<button type="button" class="btn btn-outline btn-sm add-cart-btn" data-id="${item.id}">+ Add to Bag</button>`
                  : `<span class="muted-text">Buy at Nami Gate</span>`
              }
            </div>
          </div>
        </article>
      `
      )
      .join("");

    merchGrid.querySelectorAll(".add-cart-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const product = MERCH_ITEMS.find((m) => m.id === btn.dataset.id);
        if (!product) return;
        const existing = cart.find((c) => c.id === product.id);
        if (existing) existing.qty += 1;
        else cart.push({ ...product, qty: 1 });
        updateCartUI();
      });
    });
  }

  function updateCartUI() {
    const totalQty = cart.reduce((acc, c) => acc + c.qty, 0);
    const totalPrice = cart.reduce((acc, c) => acc + c.price * c.qty, 0);
    cartCount.textContent = String(totalQty);
    cartSubtotal.textContent = formatKRW(totalPrice);

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = '<p class="muted-text">Your pre-order bag is empty. Add online-eligible merch items to reserve.</p>';
      return;
    }

    cartItemsContainer.innerHTML = cart
      .map(
        (item) => `
        <div class="cart-item-row">
          <div>
            <strong>${item.name}</strong>
            <span>${item.qty} × ${formatKRW(item.price)}</span>
          </div>
          <button type="button" class="btn-chip remove-cart-btn" data-id="${item.id}">Remove</button>
        </div>
      `
      )
      .join("");

    cartItemsContainer.querySelectorAll(".remove-cart-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        cart = cart.filter((c) => c.id !== btn.dataset.id);
        updateCartUI();
      });
    });
  }

  document.querySelectorAll(".filter-chip[data-merch-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".filter-chip[data-merch-filter]").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      merchFilter = chip.dataset.merchFilter;
      renderMerch();
    });
  });

  document.getElementById("openCartBtn").addEventListener("click", () => {
    merchCheckoutMsg.classList.add("hidden");
    cartDrawer.classList.remove("hidden");
  });
  document.getElementById("closeCartBtn").addEventListener("click", () => cartDrawer.classList.add("hidden"));

  document.getElementById("checkoutMerchBtn").addEventListener("click", () => {
    if (cart.length === 0) return;
    merchCheckoutMsg.textContent = "Pre-order reserved! Show your confirmation email at Zone 06 Merch Pavilion or select shipping at checkout.";
    merchCheckoutMsg.classList.remove("hidden");
    cart = [];
    updateCartUI();
  });

  renderMerch();
  updateCartUI();
});
