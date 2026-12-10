window.HoiYuenWhatsApp = (function () {
  function formatCurrency(amount) {
    return 'HK$' + Number(amount).toLocaleString('en-HK');
  }

  function generateOrderId() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    const rand = Math.floor(1000 + Math.random() * 9000);
    return `HY-${y}${m}${d}-${rand}`;
  }

  function calculateShippingFee(subtotal, method) {
    const { freeShippingThreshold, deliveryFee, groupBuyFee } = window.HoiYuenData.BRAND;
    if (method === 'pickup') return 0;
    if (subtotal >= freeShippingThreshold) return 0;
    return method === 'delivery' ? deliveryFee : groupBuyFee;
  }

  const DELIVERY_LABELS = {
    pickup: '西營盤門市自取（西區副食品批發市場1樓 E53號舖）',
    delivery: '香港本地送貨 / 順豐速運',
    groupbuy: '多區團購自取點',
  };

  const PAYMENT_LABELS = {
    fps: '轉數快 (FPS)',
    payme: 'PayMe',
    card: '信用卡 (Visa / Mastercard)',
  };

  function buildWhatsAppOrderMessage(orderId, items, subtotal, shippingFee, total, form) {
    const itemLines = items
      .map(
        (item, idx) =>
          `${idx + 1}. ${item.name}（${item.variantLabel}） × ${item.quantity} — ${formatCurrency(
            item.price * item.quantity
          )}`
      )
      .join('\n');

    let deliveryDetail = '';
    if (form.deliveryMethod === 'pickup') {
      deliveryDetail = `自取日期：${form.pickupDate || '待與店方確認'}\n自取時段：${form.pickupSlot}`;
    } else if (form.deliveryMethod === 'delivery') {
      deliveryDetail = `送貨地區：${form.districtArea}\n送貨地址：${form.deliveryAddress.trim()}`;
    } else {
      deliveryDetail = `意向團購地區：${form.groupBuyHub}`;
    }

    const lines = [
      '開源蛋行你好，我想訂以下蛋品：',
      `訂單編號：${orderId}`,
      '──────────────',
      itemLines,
      '──────────────',
      `商品小計（參考價）：${formatCurrency(subtotal)}`,
      `配送方式：${DELIVERY_LABELS[form.deliveryMethod]}`,
      deliveryDetail,
      `預計運費：${shippingFee === 0 ? '免運費' : formatCurrency(shippingFee)}`,
      `預計總額：${formatCurrency(total)}`,
      `意向付款方式：${PAYMENT_LABELS[form.paymentMethod]}`,
      '',
      `稱呼：${form.customerName.trim()}`,
      `聯絡電話 / WhatsApp：${form.phone.trim()}`,
    ];

    if (form.notes && form.notes.trim()) {
      lines.push(`備註：${form.notes.trim()}`);
    }

    lines.push('', '麻煩幫忙覆實最新存貨、金額同交收安排，唔該！');
    return lines.join('\n');
  }

  const INQUIRY_LABELS = {
    restaurant: '酒樓／茶餐廳／粥麵店用蛋',
    bakery: '烘焙餅店／包糉月餅鹹蛋黃',
    groupbuy: '屋苑／公司／街坊團購',
    other: '其他批發合作',
  };

  function buildWhatsAppWholesaleMessage(form) {
    const lines = [
      '開源蛋行你好，我想查詢批發／團購報價：',
      '──────────────',
      `聯絡人：${form.contactName.trim()}`,
      `商號／團體名稱：${(form.businessName || '').trim() || '個人／街坊團購'}`,
      `聯絡電話：${form.phone.trim()}`,
      `查詢類別：${INQUIRY_LABELS[form.inquiryType] || '批發查詢'}`,
      `意向貨品：${(form.interestedItems || []).join('、') || '請協助介紹'}`,
      `預計訂購數量：${(form.estimatedVolume || '').trim() || '待商議'}`,
    ];

    if (form.notes && form.notes.trim()) {
      lines.push(`補充說明：${form.notes.trim()}`);
    }

    lines.push('', '麻煩提供批發價目及送貨安排，唔該！');
    return lines.join('\n');
  }

  function getWhatsAppUrl(message) {
    const digits = window.HoiYuenData.BRAND.whatsappDigits;
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  }

  return {
    formatCurrency,
    generateOrderId,
    calculateShippingFee,
    buildWhatsAppOrderMessage,
    buildWhatsAppWholesaleMessage,
    getWhatsAppUrl,
  };
})();
