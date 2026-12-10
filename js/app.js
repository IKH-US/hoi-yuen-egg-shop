(function () {
  const {
    BRAND,
    HERO_SLIDES,
    CATEGORIES,
    PRODUCTS,
    GROUP_BUY_HUBS,
    PICKUP_TIME_SLOTS,
    HK_DISTRICTS,
  } = window.HoiYuenData;

  const {
    formatCurrency,
    generateOrderId,
    calculateShippingFee,
    buildWhatsAppOrderMessage,
    buildWhatsAppWholesaleMessage,
    getWhatsAppUrl,
  } = window.HoiYuenWhatsApp;

  const Cart = window.HoiYuenCart;

  function esc(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  // State
  let activeHeroIdx = 0;
  let activeCategory = 'all';
  const productSelections = {};
  PRODUCTS.forEach((p) => {
    productSelections[p.id] = { variantId: p.variants[0].id, qty: 1 };
  });

  // Unified drawer view: 'cart' | 'checkout' | 'review'
  let drawerView = 'cart';
  let orderId = '';
  let orderMessage = '';
  let checkoutErrors = {};

  function getDefaultDate() {
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const y = tomorrow.getFullYear();
    const m = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const d = String(tomorrow.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  const checkoutForm = {
    customerName: '',
    phone: '',
    deliveryMethod: 'pickup',
    pickupDate: getDefaultDate(),
    pickupSlot: PICKUP_TIME_SLOTS[0],
    districtArea: HK_DISTRICTS[0],
    deliveryAddress: '',
    groupBuyHub: GROUP_BUY_HUBS[0],
    paymentMethod: 'fps',
    notes: '',
  };

  const wholesaleForm = {
    contactName: '',
    businessName: '',
    phone: '',
    inquiryType: 'restaurant',
    interestedItems: ['招牌松花溏心皮蛋'],
    estimatedVolume: '',
    notes: '',
  };
  let wholesaleError = '';
  let wholesaleWaUrl = '';
  let lastFocusEl = null;
  let toastTimer = null;

  // DOM References
  const liveStatusEl = document.getElementById('live-status');
  const toastEl = document.getElementById('toast');

  const headerCartBtn = document.getElementById('header-cart-btn');
  const headerCartCount = document.getElementById('header-cart-count');
  const headerCartSubtotal = document.getElementById('header-cart-subtotal');

  const mobileMenuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenuPanel = document.getElementById('mobile-nav-panel');
  const mobileMenuIconOpen = document.getElementById('mobile-menu-icon-open');
  const mobileMenuIconClose = document.getElementById('mobile-menu-icon-close');

  const heroTabsEl = document.getElementById('hero-slide-tabs');
  const heroTitleEl = document.getElementById('hero-title');
  const heroStampEl = document.getElementById('hero-stamp-tag');
  const heroLeadEl = document.getElementById('hero-lead');
  const heroPhotoImg = document.getElementById('hero-photo-img');
  const heroCaptionTitleEl = document.getElementById('hero-caption-title');
  const heroCaptionPriceEl = document.getElementById('hero-caption-price');

  const categoryTabsEl = document.getElementById('category-tabs');
  const catalogContentEl = document.getElementById('catalog-content');

  const mobileCartBarEl = document.getElementById('mobile-cart-bar');
  const mobileBarCountEl = document.getElementById('mobile-bar-count');
  const mobileBarSubtotalEl = document.getElementById('mobile-bar-subtotal');
  const mobileBarShippingEl = document.getElementById('mobile-bar-shipping');
  const mobileBarOpenBtn = document.getElementById('mobile-bar-open-btn');
  const footerEl = document.getElementById('visit');

  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerBackBtn = document.getElementById('drawer-back-btn');
  const closeDrawerBtn = document.getElementById('close-drawer-btn');
  const drawerTitleEl = document.getElementById('drawer-title');
  const drawerStepLabelEl = document.getElementById('drawer-step-label');
  const drawerShippingMeter = document.getElementById('drawer-shipping-meter');
  const shippingMeterText = document.getElementById('shipping-meter-text');
  const shippingProgressBar = document.getElementById('shipping-progressbar');
  const shippingProgressFill = document.getElementById('shipping-progress-fill');
  const drawerBodyEl = document.getElementById('drawer-body');
  const drawerFooterEl = document.getElementById('drawer-footer');

  const wholesaleBackdrop = document.getElementById('wholesale-backdrop');
  const closeWholesaleBtn = document.getElementById('close-wholesale-btn');
  const wholesaleBodyEl = document.getElementById('wholesale-body');

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  // Mobile Menu
  function setMobileMenu(open) {
    mobileMenuPanel.hidden = !open;
    mobileMenuBtn.setAttribute('aria-expanded', String(open));
    mobileMenuBtn.setAttribute('aria-label', open ? '關閉導覽選單' : '開啟導覽選單');
    mobileMenuIconOpen.hidden = open;
    mobileMenuIconClose.hidden = !open;
  }

  mobileMenuBtn.addEventListener('click', () => {
    setMobileMenu(mobileMenuPanel.hidden);
  });

  document.querySelectorAll('[data-close-mobile-menu]').forEach((el) => {
    el.addEventListener('click', () => setMobileMenu(false));
  });

  // 3-Slide Interactive Hero
  function renderHero() {
    const slide = HERO_SLIDES[activeHeroIdx] || HERO_SLIDES[0];

    heroTabsEl.innerHTML = HERO_SLIDES.map((s, idx) => {
      const selected = idx === activeHeroIdx;
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${selected}"
          class="hero-slide-tab"
          data-hero-slide="${idx}"
        >
          ${esc(s.tabLabel)}
        </button>
      `;
    }).join('');

    heroTitleEl.innerHTML = `${esc(slide.titleLines[0])}<br />${esc(slide.titleLines[1])}`;
    heroStampEl.innerHTML = esc(slide.stampText).replace(/\n/g, '<br />');
    heroLeadEl.innerHTML = slide.leadHtml;
    heroPhotoImg.src = slide.imageSrc;
    heroPhotoImg.alt = slide.imageAlt;
    heroCaptionTitleEl.textContent = slide.captionTitle;
    heroCaptionPriceEl.textContent = slide.captionPrice;
  }

  heroTabsEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-hero-slide]');
    if (!btn) return;
    activeHeroIdx = Number(btn.getAttribute('data-hero-slide')) || 0;
    renderHero();
  });

  // Catalog
  function renderCategoryTabs() {
    categoryTabsEl.innerHTML = CATEGORIES.map((cat) => {
      const isActive = activeCategory === cat.id;
      const count =
        cat.id === 'all'
          ? PRODUCTS.length
          : PRODUCTS.filter((p) => p.category === cat.id).length;

      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive}"
          class="filter-tab"
          data-category="${cat.id}"
        >
          <span>${esc(cat.label)}</span>
          <span class="filter-tab-count tabular-nums">${count}</span>
        </button>
      `;
    }).join('');
  }

  function renderProductCard(product, featuredLayout) {
    const sel = productSelections[product.id];
    const selectedVariant =
      product.variants.find((v) => v.id === sel.variantId) || product.variants[0];

    const variantHtml = product.variants
      .map((variant) => {
        const isSelected = variant.id === selectedVariant.id;
        return `
          <button
            type="button"
            class="variant-btn"
            aria-pressed="${isSelected}"
            data-action="select-variant"
            data-product-id="${product.id}"
            data-variant-id="${variant.id}"
          >
            <span style="min-width:0;">
              <span class="variant-label">
                ${
                  isSelected
                    ? '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9E3A2B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>'
                    : ''
                }
                <span>${esc(variant.label)}</span>
              </span>
              ${variant.sublabel ? `<span class="variant-sublabel">${esc(variant.sublabel)}</span>` : ''}
            </span>
            <span class="variant-price tabular-nums">${formatCurrency(variant.price)}</span>
          </button>
        `;
      })
      .join('');

    const highlightsHtml = product.highlights.map((pt) => `<li>${esc(pt)}</li>`).join('');

    const mediaHtml = `
      <figure class="photo-frame ${featuredLayout ? 'photo-frame--featured' : ''}">
        <img src="${esc(product.imageSrc)}" alt="${esc(product.imageAlt)}" />
      </figure>
    `;

    const bodyHtml = `
      <div>
        <div class="product-meta-row">
          <span class="product-cat-label">${esc(product.categoryLabel)}</span>
          ${product.badge ? `<span class="product-badge">${esc(product.badge)}</span>` : ''}
        </div>
        <h3 class="product-name ${featuredLayout ? 'product-name--featured' : ''}">${esc(product.name)}</h3>
        <p class="product-subtitle">${esc(product.subtitle)}</p>
        <p class="product-desc">${esc(product.description)}</p>
        <ul class="product-highlights">${highlightsHtml}</ul>

        <fieldset class="variant-fieldset">
          <legend class="variant-legend">選擇規格</legend>
          <div class="variant-grid">${variantHtml}</div>
        </fieldset>
      </div>

      <div class="purchase-footer">
        <div class="price-display-row">
          <span class="price-main tabular-nums">${formatCurrency(selectedVariant.price * sel.qty)}</span>
          <span class="price-unit-note tabular-nums">${esc(selectedVariant.unitNote)}</span>
        </div>

        <div class="action-row">
          <div class="qty-stepper" aria-label="選擇購買數量">
            <button
              type="button"
              class="qty-btn"
              aria-label="減少 ${esc(product.name)} 數量"
              data-action="qty-dec"
              data-product-id="${product.id}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <span class="qty-val tabular-nums">${sel.qty}</span>
            <button
              type="button"
              class="qty-btn"
              aria-label="增加 ${esc(product.name)} 數量"
              data-action="qty-inc"
              data-product-id="${product.id}"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          </div>

          <button
            type="button"
            class="btn btn-seal"
            style="flex: 1;"
            data-action="add-to-cart"
            data-product-id="${product.id}"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
              <path d="M3 6h18" />
              <path d="M16 10a4 4 0 0 1-8 0" />
            </svg>
            <span>加入購物車</span>
          </button>
        </div>

        <details class="storage-details">
          <summary class="storage-summary">
            <span>最佳食用期及切蛋食法</span>
            <svg class="storage-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </summary>
          <p class="storage-body">${esc(product.storageTip)}</p>
        </details>
      </div>
    `;

    if (featuredLayout) {
      return `
        <article class="product-showcase" data-product-card="${product.id}">
          <div class="product-showcase-media">${mediaHtml}</div>
          <div class="product-showcase-body">${bodyHtml}</div>
        </article>
      `;
    }

    return `
      <article class="product-entry" data-product-card="${product.id}">
        <div>${mediaHtml}</div>
        <div style="margin-top: 1.25rem; display: flex; flex: 1; flex-direction: column; justify-content: space-between;">
          ${bodyHtml}
        </div>
      </article>
    `;
  }

  function renderCatalog() {
    const filtered =
      activeCategory === 'all'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === activeCategory);

    const flagship =
      activeCategory === 'all' || activeCategory === 'century-egg'
        ? filtered.find((p) => p.featured)
        : null;

    const rest = flagship ? filtered.filter((p) => p.id !== flagship.id) : filtered;

    let html = '';
    if (flagship) html += renderProductCard(flagship, true);
    if (rest.length > 0) {
      html += `<div class="product-grid">${rest.map((p) => renderProductCard(p, false)).join('')}</div>`;
    }
    catalogContentEl.innerHTML = html;
  }

  categoryTabsEl.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-category]');
    if (!tab) return;
    activeCategory = tab.getAttribute('data-category');
    renderCategoryTabs();
    renderCatalog();
  });

  catalogContentEl.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-action');
    const productId = btn.getAttribute('data-product-id');
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product) return;

    const sel = productSelections[productId];

    if (action === 'select-variant') {
      sel.variantId = btn.getAttribute('data-variant-id');
      renderCatalog();
    } else if (action === 'qty-dec') {
      sel.qty = Math.max(1, sel.qty - 1);
      renderCatalog();
    } else if (action === 'qty-inc') {
      sel.qty = Math.min(99, sel.qty + 1);
      renderCatalog();
    } else if (action === 'add-to-cart') {
      const variant = product.variants.find((v) => v.id === sel.variantId) || product.variants[0];
      Cart.addItem(product, variant, sel.qty);
      showToast(`已加入：${product.name}（${variant.label}）× ${sel.qty}`);

      btn.classList.remove('btn-seal');
      btn.classList.add('btn-jade');
      btn.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg><span>已加入購物車</span>';

      window.setTimeout(() => {
        if (document.body.contains(btn)) {
          btn.classList.remove('btn-jade');
          btn.classList.add('btn-seal');
          btn.innerHTML =
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg><span>加入購物車</span>';
        }
      }, 1400);
    }
  });

  // Modal & Unified Drawer Control
  function anyOverlayOpen() {
    return !drawerBackdrop.hidden || !wholesaleBackdrop.hidden;
  }

  function syncBodyAndMobileBar() {
    const open = anyOverlayOpen();
    document.body.style.overflow = open ? 'hidden' : '';
    const snap = Cart.getSnapshot();
    mobileCartBarEl.hidden = open || snap.totalItems === 0;
  }

  function openDrawer(view = 'cart') {
    lastFocusEl = document.activeElement;
    drawerView = view;
    checkoutErrors = {};
    renderDrawer(Cart.getSnapshot());
    drawerBackdrop.hidden = false;
    syncBodyAndMobileBar();
    closeDrawerBtn.focus();
  }

  function closeDrawer() {
    drawerBackdrop.hidden = true;
    syncBodyAndMobileBar();
    if (lastFocusEl && typeof lastFocusEl.focus === 'function') {
      lastFocusEl.focus();
    }
  }

  function openWholesaleModal() {
    lastFocusEl = document.activeElement;
    wholesaleError = '';
    wholesaleWaUrl = '';
    renderWholesale();
    wholesaleBackdrop.hidden = false;
    syncBodyAndMobileBar();
    closeWholesaleBtn.focus();
  }

  function closeWholesaleModal() {
    wholesaleBackdrop.hidden = true;
    syncBodyAndMobileBar();
    if (lastFocusEl && typeof lastFocusEl.focus === 'function') {
      lastFocusEl.focus();
    }
  }

  // Unified Drawer Rendering (3 Views: cart -> checkout -> review)
  function updateShippingMeter(snap) {
    const pct = Math.min(100, Math.round((snap.subtotal / BRAND.freeShippingThreshold) * 100));
    shippingProgressBar.setAttribute('aria-valuenow', String(pct));
    shippingProgressFill.style.width = `${pct}%`;
    shippingProgressFill.classList.toggle('shipping-progress-fill--ok', snap.hasFreeShipping);

    if (snap.hasFreeShipping) {
      shippingMeterText.className = 'shipping-meter-text shipping-meter-text--ok tabular-nums';
      shippingMeterText.innerHTML =
        '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg><span>已滿 ' +
        formatCurrency(BRAND.freeShippingThreshold) +
        '，即享香港本地免運費</span>';
    } else {
      shippingMeterText.className = 'shipping-meter-text tabular-nums';
      shippingMeterText.innerHTML = `<span>買滿 ${formatCurrency(
        BRAND.freeShippingThreshold
      )} 本地免運費，尚差 <strong style="color:var(--color-seal);">${formatCurrency(
        snap.remainingForFreeShipping
      )}</strong>（西營盤自取免運）</span>`;
    }
  }

  function renderDrawerCartView(snap) {
    drawerBackBtn.hidden = true;
    drawerTitleEl.textContent = '購物籃';
    drawerStepLabelEl.textContent = `${snap.totalItems} 件貨品`;
    drawerShippingMeter.hidden = false;
    updateShippingMeter(snap);

    if (snap.items.length === 0) {
      drawerFooterEl.hidden = true;
      drawerBodyEl.innerHTML = `
        <div class="empty-cart-box">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#6E5F4E" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <path d="M3 6h18" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
          <p style="margin: 1rem 0 0; font-family: var(--font-serif); font-size: 1.125rem; font-weight: 700;">購物籃暫未有蛋品</p>
          <p style="margin: 0.375rem 0 0; max-width: 28ch; font-size: 0.875rem; color: var(--color-text-secondary);">
            先揀返幾隻 40 日松花溏心皮蛋或禾草灰鹹蛋，再經 WhatsApp 輕鬆落單。
          </p>
          <a href="#shop" id="drawer-browse-btn" class="btn btn-seal" style="margin-top: 1.5rem;">
            瀏覽蛋品目錄
          </a>
        </div>
      `;
      return;
    }

    const listHtml = snap.items
      .map(
        (item) => `
        <li class="cart-item-row">
          <div class="cart-item-thumb">
            <figure class="photo-frame photo-frame--square">
              <img src="${esc(item.imageSrc)}" alt="${esc(item.name)}" />
            </figure>
          </div>
          <div class="cart-item-main">
            <div class="cart-item-top">
              <div style="min-width: 0;">
                <h3 class="cart-item-title">${esc(item.name)}</h3>
                <p class="cart-item-meta tabular-nums">
                  ${esc(item.variantLabel)} ・ 單價 ${formatCurrency(item.price)}
                </p>
              </div>
              <button
                type="button"
                class="btn-icon"
                style="border: none; background: transparent; margin: -0.5rem -0.5rem 0 0; color: var(--color-text-muted);"
                aria-label="移除 ${esc(item.name)}（${esc(item.variantLabel)}）"
                data-cart-action="remove"
                data-key="${esc(item.key)}"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
                </svg>
              </button>
            </div>
            <div class="cart-item-bottom">
              <div class="qty-stepper">
                <button
                  type="button"
                  class="qty-btn"
                  style="min-height: 44px;"
                  aria-label="減少 ${esc(item.name)} 數量"
                  data-cart-action="dec"
                  data-key="${esc(item.key)}"
                  data-qty="${item.quantity - 1}"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </button>
                <span class="qty-val tabular-nums" style="font-size: 0.875rem;">${item.quantity}</span>
                <button
                  type="button"
                  class="qty-btn"
                  style="min-height: 44px;"
                  aria-label="增加 ${esc(item.name)} 數量"
                  data-cart-action="inc"
                  data-key="${esc(item.key)}"
                  data-qty="${item.quantity + 1}"
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
                </button>
              </div>
              <span class="cart-item-subtotal tabular-nums">${formatCurrency(item.price * item.quantity)}</span>
            </div>
          </div>
        </li>
      `
      )
      .join('');

    const gingerProduct = PRODUCTS.find((p) => p.id === 'pickled-ginger');
    const hasGinger = snap.items.some(
      (i) => i.productId === 'pickled-ginger' || i.productId === 'heritage-combo'
    );

    const crossSellHtml =
      !hasGinger && gingerProduct
        ? `
        <div class="cross-sell-card">
          <div class="cross-sell-row">
            <div style="min-width:0;">
              <p style="margin:0; font-family:var(--font-serif); font-size:0.875rem; font-weight:700;">
                老行尊食法：加配自家製酸薑（約200g）
              </p>
              <p style="margin:0.125rem 0 0; font-size:0.75rem; color:var(--color-text-secondary);">
                子薑薄切爽脆無渣，配溏心皮蛋最正宗
              </p>
            </div>
            <button
              type="button"
              class="btn btn-ink tabular-nums"
              style="min-height:44px; padding:0.5rem 0.75rem; font-size:0.75rem; flex-shrink:0;"
              data-cart-action="add-ginger"
            >
              ＋加配 ${formatCurrency(gingerProduct.variants[0].price)}
            </button>
          </div>
        </div>
      `
        : '';

    drawerBodyEl.innerHTML = `<ul class="cart-items-list">${listHtml}</ul>${crossSellHtml}`;

    drawerFooterEl.hidden = false;
    drawerFooterEl.innerHTML = `
      <div style="display: flex; align-items: baseline; justify-content: space-between;">
        <span style="font-size: 0.875rem; color: var(--color-text-secondary);">商品小計（參考價）</span>
        <span class="tabular-nums" style="font-family: var(--font-serif); font-size: 1.5rem; font-weight: 700;">${formatCurrency(snap.subtotal)}</span>
      </div>
      <p style="margin: 0.25rem 0 0; font-size: 0.75rem; color: var(--color-text-muted);">
        價錢及存貨以店方 WhatsApp 覆實為準；西營盤自取免運費
      </p>
      <div style="margin-top: 0.875rem; display: flex; flex-direction: column; gap: 0.5rem;">
        <button type="button" id="go-checkout-btn" class="btn btn-lg btn-seal btn-full">
          前往結帳（填寫交收及付款）
        </button>
        <button type="button" id="clear-cart-btn" class="btn" style="min-height:40px; font-size:0.8125rem; color:var(--color-text-muted);">
          清空購物車
        </button>
      </div>
    `;
  }

  function renderDrawerCheckoutView(snap) {
    drawerBackBtn.hidden = false;
    drawerTitleEl.textContent = '結帳資料';
    drawerStepLabelEl.textContent = '步驟 2 / 3 ・ 配送與付款';
    drawerShippingMeter.hidden = true;

    const shippingFee = calculateShippingFee(snap.subtotal, checkoutForm.deliveryMethod);
    const total = snap.subtotal + shippingFee;

    const deliveryOptions = [
      {
        id: 'pickup',
        title: '西營盤門市自取',
        fee: '免運費',
        desc: '西區副食品批發市場 1 樓 E53 號舖',
      },
      {
        id: 'delivery',
        title: '香港本地送貨 / 順豐速運',
        fee:
          snap.subtotal >= BRAND.freeShippingThreshold
            ? '已享免運費'
            : formatCurrency(BRAND.deliveryFee),
        desc: `滿 ${formatCurrency(BRAND.freeShippingThreshold)} 免運費`,
      },
      {
        id: 'groupbuy',
        title: '多區團購自取點',
        fee:
          snap.subtotal >= BRAND.freeShippingThreshold
            ? '已享免運費'
            : formatCurrency(BRAND.groupBuyFee),
        desc: '上水 / 大埔 / 粉嶺 / 屯元天 / 觀塘 / 將軍澳 / 旺角等',
      },
    ];

    const paymentOptions = [
      { id: 'fps', title: '轉數快 (FPS)', desc: 'WhatsApp 覆實後提供 FPS 過數資料' },
      { id: 'payme', title: 'PayMe', desc: '店方確認存貨後發送 PayMe 連結' },
      { id: 'card', title: '信用卡 (Visa / Mastercard)', desc: '店方發送網上付款連結或門市拍卡' },
    ];

    let conditionalDeliveryHtml = '';
    if (checkoutForm.deliveryMethod === 'pickup') {
      conditionalDeliveryHtml = `
        <div class="sub-panel">
          <p style="margin:0; font-size:0.75rem; color:var(--color-text-secondary);">
            自取地址：${esc(BRAND.address)}
          </p>
          <div class="form-grid-2">
            <div>
              <label for="pickup-date" class="field-label" style="font-size:0.75rem;">預計自取日期</label>
              <input id="pickup-date" type="date" class="field-input" value="${esc(checkoutForm.pickupDate)}" />
            </div>
            <div>
              <label for="pickup-slot" class="field-label" style="font-size:0.75rem;">預計取貨時段</label>
              <select id="pickup-slot" class="field-select">
                ${PICKUP_TIME_SLOTS.map(
                  (slot) =>
                    `<option value="${esc(slot)}" ${checkoutForm.pickupSlot === slot ? 'selected' : ''}>${esc(slot)}</option>`
                ).join('')}
              </select>
            </div>
          </div>
        </div>
      `;
    } else if (checkoutForm.deliveryMethod === 'delivery') {
      conditionalDeliveryHtml = `
        <div class="sub-panel">
          <div>
            <label for="delivery-district" class="field-label" style="font-size:0.75rem;">送貨地區</label>
            <select id="delivery-district" class="field-select">
              ${HK_DISTRICTS.map(
                (d) => `<option value="${esc(d)}" ${checkoutForm.districtArea === d ? 'selected' : ''}>${esc(d)}</option>`
              ).join('')}
            </select>
          </div>
          <div>
            <label for="delivery-address" class="field-label" style="font-size:0.75rem;">
              詳細送貨地址 <span class="field-required">*</span>
            </label>
            <input
              id="delivery-address"
              type="text"
              autocomplete="street-address"
              placeholder="屋苑／大廈、座數、樓層及室號"
              class="field-input"
              value="${esc(checkoutForm.deliveryAddress)}"
              aria-invalid="${Boolean(checkoutErrors.deliveryAddress)}"
              ${checkoutErrors.deliveryAddress ? 'aria-describedby="err-address"' : ''}
            />
            ${
              checkoutErrors.deliveryAddress
                ? `<p id="err-address" class="field-error">${esc(checkoutErrors.deliveryAddress)}</p>`
                : ''
            }
          </div>
        </div>
      `;
    } else {
      conditionalDeliveryHtml = `
        <div class="sub-panel">
          <div>
            <label for="groupbuy-hub" class="field-label" style="font-size:0.75rem;">選擇意向團購地區</label>
            <select id="groupbuy-hub" class="field-select">
              ${GROUP_BUY_HUBS.map(
                (h) => `<option value="${esc(h)}" ${checkoutForm.groupBuyHub === h ? 'selected' : ''}>${esc(h)}</option>`
              ).join('')}
            </select>
          </div>
        </div>
      `;
    }

    drawerBodyEl.innerHTML = `
      <form id="checkout-form" class="form-stack" novalidate>
        <fieldset class="form-fieldset">
          <legend class="form-legend">1. 聯絡人資料</legend>
          <div class="form-grid-2">
            <div>
              <label for="checkout-name" class="field-label">稱呼 / 姓名 <span class="field-required">*</span></label>
              <input
                id="checkout-name"
                type="text"
                autocomplete="name"
                placeholder="例如：陳小姐"
                class="field-input"
                value="${esc(checkoutForm.customerName)}"
                aria-invalid="${Boolean(checkoutErrors.customerName)}"
                ${checkoutErrors.customerName ? 'aria-describedby="err-name"' : ''}
              />
              ${checkoutErrors.customerName ? `<p id="err-name" class="field-error">${esc(checkoutErrors.customerName)}</p>` : ''}
            </div>
            <div>
              <label for="checkout-phone" class="field-label">手提電話 / WhatsApp <span class="field-required">*</span></label>
              <input
                id="checkout-phone"
                type="tel"
                inputmode="tel"
                autocomplete="tel-national"
                placeholder="例如：91234567"
                class="field-input tabular-nums"
                value="${esc(checkoutForm.phone)}"
                aria-invalid="${Boolean(checkoutErrors.phone)}"
                ${checkoutErrors.phone ? 'aria-describedby="err-phone"' : ''}
              />
              ${checkoutErrors.phone ? `<p id="err-phone" class="field-error">${esc(checkoutErrors.phone)}</p>` : ''}
            </div>
          </div>
        </fieldset>

        <fieldset class="form-fieldset">
          <legend class="form-legend">2. 配送及取貨方式</legend>
          <div class="radio-card-list">
            ${deliveryOptions
              .map((opt) => {
                const active = checkoutForm.deliveryMethod === opt.id;
                return `
                  <label class="radio-card ${active ? 'radio-card--active' : ''}">
                    <input type="radio" name="deliveryMethod" value="${opt.id}" ${active ? 'checked' : ''} />
                    <div style="min-width:0; flex:1;">
                      <div style="display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem;">
                        <span style="font-size:0.875rem; font-weight:700;">${esc(opt.title)}</span>
                        <span class="tabular-nums" style="font-size:0.75rem; font-weight:600; color:var(--color-amber-text);">${esc(opt.fee)}</span>
                      </div>
                      <p style="margin:0.125rem 0 0; font-size:0.75rem; color:var(--color-text-secondary);">${esc(opt.desc)}</p>
                    </div>
                  </label>
                `;
              })
              .join('')}
          </div>
          ${conditionalDeliveryHtml}
        </fieldset>

        <fieldset class="form-fieldset">
          <legend class="form-legend">3. 意向付款方式</legend>
          <div class="radio-card-list">
            ${paymentOptions
              .map((opt) => {
                const active = checkoutForm.paymentMethod === opt.id;
                return `
                  <label class="radio-card ${active ? 'radio-card--active' : ''}">
                    <input type="radio" name="paymentMethod" value="${opt.id}" ${active ? 'checked' : ''} />
                    <div style="min-width:0; flex:1;">
                      <span style="display:block; font-size:0.875rem; font-weight:700;">${esc(opt.title)}</span>
                      <span style="display:block; margin-top:0.125rem; font-size:0.75rem; color:var(--color-text-secondary);">${esc(opt.desc)}</span>
                    </div>
                  </label>
                `;
              })
              .join('')}
          </div>
        </fieldset>

        <div>
          <label for="checkout-notes" class="field-label">備註（選填）</label>
          <textarea id="checkout-notes" class="field-textarea" placeholder="例如：皮蛋偏好較溏心、送貨前致電等">${esc(checkoutForm.notes)}</textarea>
        </div>
      </form>
    `;

    drawerFooterEl.hidden = false;
    drawerFooterEl.innerHTML = `
      <div style="margin-bottom:0.75rem; display:flex; flex-wrap:wrap; align-items:center; justify-content:space-between; gap:0.5rem; font-size:0.875rem;">
        <span class="tabular-nums" style="color:var(--color-text-secondary);">
          商品 ${formatCurrency(snap.subtotal)} ＋ 運費 ${shippingFee === 0 ? '免運費' : formatCurrency(shippingFee)}
        </span>
        <span class="tabular-nums" style="font-family:var(--font-serif); font-size:1.25rem; font-weight:700;">
          預計總計 ${formatCurrency(total)}
        </span>
      </div>
      <button type="submit" form="checkout-form" class="btn btn-lg btn-seal btn-full">
        核對訂單並產生 WhatsApp 明細
      </button>
    `;

    const formEl = document.getElementById('checkout-form');
    formEl.addEventListener('input', (ev) => {
      const id = ev.target.id;
      if (id === 'checkout-name') checkoutForm.customerName = ev.target.value;
      if (id === 'checkout-phone') checkoutForm.phone = ev.target.value;
      if (id === 'delivery-address') checkoutForm.deliveryAddress = ev.target.value;
      if (id === 'checkout-notes') checkoutForm.notes = ev.target.value;
      if (id === 'pickup-date') checkoutForm.pickupDate = ev.target.value;
    });

    formEl.addEventListener('change', (ev) => {
      if (ev.target.name === 'deliveryMethod') {
        checkoutForm.deliveryMethod = ev.target.value;
        renderDrawer(Cart.getSnapshot());
      } else if (ev.target.name === 'paymentMethod') {
        checkoutForm.paymentMethod = ev.target.value;
        renderDrawer(Cart.getSnapshot());
      } else if (ev.target.id === 'pickup-slot') {
        checkoutForm.pickupSlot = ev.target.value;
      } else if (ev.target.id === 'delivery-district') {
        checkoutForm.districtArea = ev.target.value;
      } else if (ev.target.id === 'groupbuy-hub') {
        checkoutForm.groupBuyHub = ev.target.value;
      }
    });

    formEl.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const errs = {};
      if (!checkoutForm.customerName.trim()) {
        errs.customerName = '請輸入聯絡人姓名（例如：陳小姐）';
      }
      const cleanPhone = checkoutForm.phone.replace(/\s+/g, '');
      if (!cleanPhone || !/^\d{8}$/.test(cleanPhone)) {
        errs.phone = '請輸入 8 位香港電話或 WhatsApp 號碼（例如：91234567）';
      }
      if (checkoutForm.deliveryMethod === 'delivery' && !checkoutForm.deliveryAddress.trim()) {
        errs.deliveryAddress = '請輸入詳細香港送貨地址';
      }

      checkoutErrors = errs;
      if (Object.keys(errs).length > 0) {
        renderDrawer(Cart.getSnapshot());
        if (errs.customerName) document.getElementById('checkout-name')?.focus();
        else if (errs.phone) document.getElementById('checkout-phone')?.focus();
        else if (errs.deliveryAddress) document.getElementById('delivery-address')?.focus();
        return;
      }

      const currentSnap = Cart.getSnapshot();
      const fee = calculateShippingFee(currentSnap.subtotal, checkoutForm.deliveryMethod);
      const grandTotal = currentSnap.subtotal + fee;
      orderId = generateOrderId();
      orderMessage = buildWhatsAppOrderMessage(
        orderId,
        currentSnap.items,
        currentSnap.subtotal,
        fee,
        grandTotal,
        checkoutForm
      );
      drawerView = 'review';
      renderDrawer(currentSnap);
    });
  }

  function renderDrawerReviewView() {
    drawerBackBtn.hidden = false;
    drawerTitleEl.textContent = '核對訂單';
    drawerStepLabelEl.textContent = '步驟 3 / 3 ・ 一鍵傳送 WhatsApp';
    drawerShippingMeter.hidden = true;

    drawerBodyEl.innerHTML = `
      <div class="form-stack">
        <div class="alert-success">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2F5D46" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="flex-shrink:0; margin-top:2px;" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>
          <div>
            <p style="margin:0; font-family:var(--font-serif); font-weight:700;">
              訂單明細已準備好（編號：${esc(orderId)}）
            </p>
            <p style="margin:0.25rem 0 0; font-size:0.875rem; color:var(--color-text-secondary);">
              請核對下列資料，再按下方按鈕於 WhatsApp 發送畀開源蛋行（${BRAND.phoneDisplay}），店方會真人覆實貨量與付款安排。
            </p>
          </div>
        </div>

        <div>
          <div style="display:flex; align-items:center; justify-content:space-between;">
            <span style="font-size:0.75rem; font-weight:600; color:var(--color-text-muted);">WhatsApp 訂單明細預覽</span>
            <button type="button" id="copy-order-btn" style="min-height:44px; padding-inline:0.5rem; font-size:0.8125rem; font-weight:600; color:var(--color-seal); cursor:pointer;">
              複製訂單內容
            </button>
          </div>
          <pre class="receipt-pre">${esc(orderMessage)}</pre>
        </div>
      </div>
    `;

    drawerFooterEl.hidden = false;
    drawerFooterEl.innerHTML = `
      <div style="display:flex; flex-direction:column; gap:0.625rem;">
        <a
          href="${esc(getWhatsAppUrl(orderMessage))}"
          target="_blank"
          rel="noopener noreferrer"
          class="btn btn-lg btn-gold btn-full"
        >
          <span>開啟 WhatsApp 落單 (${BRAND.phoneDisplay})</span>
        </a>
        <button type="button" id="finish-clear-cart-btn" class="btn btn-outline btn-full">
          已傳送訂單，清空購物車並返回
        </button>
      </div>
    `;

    document.getElementById('copy-order-btn').addEventListener('click', async (ev) => {
      try {
        await navigator.clipboard.writeText(orderMessage);
        ev.currentTarget.textContent = '已複製訂單內容';
        showToast('已複製 WhatsApp 訂單內容');
      } catch {
        // Ignore clipboard errors
      }
    });

    document.getElementById('finish-clear-cart-btn').addEventListener('click', () => {
      Cart.clearCart();
      drawerView = 'cart';
      closeDrawer();
    });
  }

  function renderDrawer(snap) {
    if (drawerView === 'checkout') renderDrawerCheckoutView(snap);
    else if (drawerView === 'review') renderDrawerReviewView();
    else renderDrawerCartView(snap);
  }

  function renderCartListeners(snap) {
    headerCartCount.textContent = String(snap.totalItems);
    headerCartBtn.setAttribute('aria-label', `開啟購物車，現有 ${snap.totalItems} 件商品`);
    if (snap.totalItems > 0) {
      headerCartSubtotal.hidden = false;
      headerCartSubtotal.textContent = formatCurrency(snap.subtotal);
    } else {
      headerCartSubtotal.hidden = true;
    }

    if (snap.announcement) {
      liveStatusEl.textContent = snap.announcement;
    }

    footerEl.classList.toggle('has-mobile-cart-bar', snap.totalItems > 0);
    mobileBarCountEl.textContent = `已選 ${snap.totalItems} 件`;
    mobileBarSubtotalEl.textContent = formatCurrency(snap.subtotal);
    mobileBarShippingEl.textContent = snap.hasFreeShipping
      ? '已達本地免運費門檻'
      : `再買 ${formatCurrency(snap.remainingForFreeShipping)} 即享本地免運費`;
    syncBodyAndMobileBar();

    if (!drawerBackdrop.hidden) {
      if (snap.items.length === 0 && drawerView !== 'cart') {
        drawerView = 'cart';
      }
      renderDrawer(snap);
    }
  }

  drawerBodyEl.addEventListener('click', (e) => {
    if (e.target.closest('#drawer-browse-btn')) {
      closeDrawer();
      return;
    }
    const btn = e.target.closest('[data-cart-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-cart-action');
    const key = btn.getAttribute('data-key');

    if (action === 'remove') {
      Cart.removeItem(key);
    } else if (action === 'dec' || action === 'inc') {
      Cart.updateQuantity(key, Number(btn.getAttribute('data-qty')));
    } else if (action === 'add-ginger') {
      const ginger = PRODUCTS.find((p) => p.id === 'pickled-ginger');
      if (ginger) {
        Cart.addItem(ginger, ginger.variants[0], 1);
        showToast(`已加配：${ginger.name}（${ginger.variants[0].label}）`);
      }
    }
  });

  drawerFooterEl.addEventListener('click', (e) => {
    if (e.target.closest('#go-checkout-btn')) {
      drawerView = 'checkout';
      checkoutErrors = {};
      renderDrawer(Cart.getSnapshot());
    } else if (e.target.closest('#clear-cart-btn')) {
      Cart.clearCart();
    }
  });

  drawerBackBtn.addEventListener('click', () => {
    if (drawerView === 'review') drawerView = 'checkout';
    else if (drawerView === 'checkout') drawerView = 'cart';
    renderDrawer(Cart.getSnapshot());
  });

  // Wholesale Modal
  const WHOLESALE_PRODUCTS = [
    '招牌松花溏心皮蛋',
    '手工禾草灰包灰鹹蛋',
    '生鹹蛋黃（包糉／月餅專用）',
    '嚴選優質鮮雞蛋',
    '自家製爽脆酸薑',
  ];

  function renderWholesale() {
    wholesaleBodyEl.innerHTML = `
      <form id="wholesale-form" class="form-stack" novalidate>
        <div class="form-grid-2">
          <div>
            <label for="ws-name" class="field-label">聯絡人姓名 <span class="field-required">*</span></label>
            <input id="ws-name" type="text" class="field-input" placeholder="例如：黃師傅" value="${esc(wholesaleForm.contactName)}" />
          </div>
          <div>
            <label for="ws-phone" class="field-label">聯絡電話 / WhatsApp <span class="field-required">*</span></label>
            <input id="ws-phone" type="tel" inputmode="tel" class="field-input tabular-nums" placeholder="例如：91234567" value="${esc(wholesaleForm.phone)}" />
          </div>
        </div>

        <div class="form-grid-2">
          <div>
            <label for="ws-biz" class="field-label">商號／食肆／屋苑名稱（選填）</label>
            <input id="ws-biz" type="text" class="field-input" placeholder="例如：海傍茶餐廳" value="${esc(wholesaleForm.businessName)}" />
          </div>
          <div>
            <label for="ws-type" class="field-label">查詢類別</label>
            <select id="ws-type" class="field-select">
              <option value="restaurant" ${wholesaleForm.inquiryType === 'restaurant' ? 'selected' : ''}>酒樓／茶餐廳／粥麵店</option>
              <option value="bakery" ${wholesaleForm.inquiryType === 'bakery' ? 'selected' : ''}>烘焙餅店／包糉月餅用蛋</option>
              <option value="groupbuy" ${wholesaleForm.inquiryType === 'groupbuy' ? 'selected' : ''}>屋苑／公司／街坊團購</option>
              <option value="other" ${wholesaleForm.inquiryType === 'other' ? 'selected' : ''}>其他批發合作</option>
            </select>
          </div>
        </div>

        <fieldset class="form-fieldset">
          <legend class="field-label" style="margin-bottom:0.375rem;">意向訂購貨品</legend>
          <div style="display:flex; flex-wrap:wrap; gap:0.5rem;">
            ${WHOLESALE_PRODUCTS.map((item) => {
              const pressed = wholesaleForm.interestedItems.includes(item);
              return `<button type="button" class="chip-toggle" aria-pressed="${pressed}" data-ws-item="${esc(item)}">${esc(item)}</button>`;
            }).join('')}
          </div>
        </fieldset>

        <div>
          <label for="ws-volume" class="field-label">預計數量或每週用量（選填）</label>
          <input id="ws-volume" type="text" class="field-input" placeholder="例如：每週皮蛋 200 隻、鮮雞蛋 10 盤" value="${esc(wholesaleForm.estimatedVolume)}" />
        </div>

        <div>
          <label for="ws-notes" class="field-label">補充說明（選填）</label>
          <textarea id="ws-notes" class="field-textarea" placeholder="送貨地區、截單時間或其他要求">${esc(wholesaleForm.notes)}</textarea>
        </div>

        ${wholesaleError ? `<p role="alert" class="field-error" style="font-size:0.875rem;">${esc(wholesaleError)}</p>` : ''}

        ${
          wholesaleWaUrl
            ? `<div class="alert-success" style="flex-direction:column;">
                <p style="margin:0; font-size:0.875rem; font-weight:600;">查詢內容已整理完成，請點擊下方按鈕發送至開源蛋行 WhatsApp：</p>
                <a href="${esc(wholesaleWaUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-seal btn-full" style="margin-top:0.5rem;">
                  前往 WhatsApp 發送報價查詢 (${BRAND.phoneDisplay})
                </a>
              </div>`
            : ''
        }
      </form>
    `;

    const wsFormEl = document.getElementById('wholesale-form');
    wsFormEl.addEventListener('input', (ev) => {
      if (ev.target.id === 'ws-name') wholesaleForm.contactName = ev.target.value;
      if (ev.target.id === 'ws-phone') wholesaleForm.phone = ev.target.value;
      if (ev.target.id === 'ws-biz') wholesaleForm.businessName = ev.target.value;
      if (ev.target.id === 'ws-volume') wholesaleForm.estimatedVolume = ev.target.value;
      if (ev.target.id === 'ws-notes') wholesaleForm.notes = ev.target.value;
    });
    wsFormEl.addEventListener('change', (ev) => {
      if (ev.target.id === 'ws-type') wholesaleForm.inquiryType = ev.target.value;
    });
    wsFormEl.addEventListener('click', (ev) => {
      const chip = ev.target.closest('[data-ws-item]');
      if (!chip) return;
      const item = chip.getAttribute('data-ws-item');
      wholesaleForm.interestedItems = wholesaleForm.interestedItems.includes(item)
        ? wholesaleForm.interestedItems.filter((x) => x !== item)
        : [...wholesaleForm.interestedItems, item];
      renderWholesale();
    });
    wsFormEl.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!wholesaleForm.contactName.trim() || !wholesaleForm.phone.trim()) {
        wholesaleError = '請填寫聯絡人姓名及電話號碼。';
        renderWholesale();
        document.getElementById('ws-name')?.focus();
        return;
      }
      wholesaleError = '';
      wholesaleWaUrl = getWhatsAppUrl(buildWhatsAppWholesaleMessage(wholesaleForm));
      renderWholesale();
    });
  }

  // Global Bindings
  headerCartBtn.addEventListener('click', () => openDrawer('cart'));
  mobileBarOpenBtn.addEventListener('click', () => openDrawer('cart'));
  closeDrawerBtn.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', (e) => {
    if (e.target === drawerBackdrop) closeDrawer();
  });

  document.querySelectorAll('[data-open-wholesale]').forEach((btn) => {
    btn.addEventListener('click', openWholesaleModal);
  });
  closeWholesaleBtn.addEventListener('click', closeWholesaleModal);
  wholesaleBackdrop.addEventListener('click', (e) => {
    if (e.target === wholesaleBackdrop) closeWholesaleModal();
  });

  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (!wholesaleBackdrop.hidden) closeWholesaleModal();
    else if (!drawerBackdrop.hidden) closeDrawer();
    else if (!mobileMenuPanel.hidden) setMobileMenu(false);
  });

  // Boot
  renderHero();
  renderCategoryTabs();
  renderCatalog();
  Cart.subscribe(renderCartListeners);
})();
