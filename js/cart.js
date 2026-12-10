window.HoiYuenCart = (function () {
  const STORAGE_KEY = 'hoi_yuen_cart_v2';
  const listeners = new Set();
  let items = loadStoredCart();
  let lastAnnouncement = '';

  function loadStoredCart() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function persist() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore private browsing quota errors
    }
  }

  function getSnapshot() {
    const threshold = window.HoiYuenData.BRAND.freeShippingThreshold;
    const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const remainingForFreeShipping = Math.max(0, threshold - subtotal);
    const hasFreeShipping = subtotal >= threshold;

    return {
      items: items.slice(),
      totalItems,
      subtotal,
      remainingForFreeShipping,
      hasFreeShipping,
      announcement: lastAnnouncement,
    };
  }

  function notify(message) {
    if (message) lastAnnouncement = message;
    persist();
    const snap = getSnapshot();
    listeners.forEach((fn) => fn(snap));
  }

  function subscribe(fn) {
    listeners.add(fn);
    fn(getSnapshot());
    return () => listeners.delete(fn);
  }

  function addItem(product, variant, quantity) {
    const safeQty = Math.max(1, Math.min(99, Number(quantity) || 1));
    const key = `${product.id}__${variant.id}`;
    const existing = items.find((item) => item.key === key);

    if (existing) {
      items = items.map((item) =>
        item.key === key ? { ...item, quantity: Math.min(99, item.quantity + safeQty) } : item
      );
    } else {
      items = [
        ...items,
        {
          key,
          productId: product.id,
          variantId: variant.id,
          name: product.name,
          variantLabel: variant.label,
          price: variant.price,
          quantity: safeQty,
          imageSrc: product.imageSrc,
          imageAlt: product.imageAlt,
        },
      ];
    }
    notify(`已將 ${safeQty} 份 ${product.name}（${variant.label}）加入購物車。`);
  }

  function updateQuantity(key, quantity) {
    const nextQty = Number(quantity);
    if (nextQty <= 0) {
      removeItem(key);
      return;
    }
    items = items.map((item) =>
      item.key === key ? { ...item, quantity: Math.min(99, nextQty) } : item
    );
    notify('');
  }

  function removeItem(key) {
    const target = items.find((item) => item.key === key);
    items = items.filter((item) => item.key !== key);
    notify(target ? `已移除 ${target.name}（${target.variantLabel}）。` : '');
  }

  function clearCart() {
    items = [];
    notify('已清空購物車。');
  }

  return {
    getSnapshot,
    subscribe,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  };
})();
