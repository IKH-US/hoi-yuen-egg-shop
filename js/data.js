window.HoiYuenData = (function () {
  const BRAND = {
    nameZh: '開源蛋行',
    nameEn: 'Hoi Yuen Egg Shop',
    licenseNo: '2918811297',
    address: '香港西環西營盤豐物道8號 西區副食品批發市場1樓蛋品市場 E53號舖',
    mtrNote: '港鐵西營盤站 B3 出口，步行約 14 分鐘',
    hours: '星期一至六 09:00 – 18:00 · 星期日休息',
    phoneDisplay: '9728 9835',
    whatsappDigits: '85297289835',
    facebookUrl: 'https://www.facebook.com/hoiyueneggshop/',
    instagramHandle: '@hoiyuen_eggcellent',
    openriceUrl:
      'https://www.openrice.com/zh/hongkong/r-%E9%96%8B%E6%BA%90%E8%9B%8B%E8%A1%8C-%E8%A5%BF%E7%92%B0-%E6%B8%AF%E5%BC%8F-r702881',
    mapsUrl:
      'https://www.google.com/maps/search/?api=1&query=%E8%A5%BF%E5%8D%80%E5%89%AF%E9%A3%9F%E5%93%81%E6%89%B9%E7%99%BC%E5%B8%82%E5%A0%B4+%E8%B1%90%E7%89%A9%E9%81%938%E8%99%9F',
    freeShippingThreshold: 399,
    deliveryFee: 45,
    groupBuyFee: 15,
  };

  const HERO_SLIDES = [
    {
      id: 'century',
      tabLabel: '松花溏心皮蛋',
      titleLines: ['一刀切開，', '琥珀流心。'],
      stampText: '古法\n手藝',
      leadHtml:
        '創立於 1950 年代末上環「鴨蛋街」，開源蛋行係<strong>香港唯一自設持牌工場嘅皮蛋蛋行</strong>。茶葉、鹽、小蘇打醃足 40 日——蛋白琥珀剔透如果凍，蛋黃八成流心，<strong>絕無刺鼻阿摩尼亞味、食落唔「乸」喉</strong>。',
      imageSrc: './images/real-pidan-hero.webp',
      imageAlt: '青花瓷碟上兩瓣琥珀色松花溏心皮蛋，後方為開源蛋行牛皮紙盒實拍',
      captionTitle: '招牌松花溏心皮蛋（醃足 40 日・唔「乸」喉）',
      captionPrice: 'HK$35 起（4隻裝 / 6隻裝 / 禮盒裝）',
    },
    {
      id: 'salted',
      tabLabel: '禾草灰鹹蛋',
      titleLines: ['禾草包灰，', '起沙漏油。'],
      stampText: '手工\n包灰',
      leadHtml:
        '摒棄坊間一般紅土泥漿，老師傅堅持用<strong>天然禾草灰調鹽漿逐隻包製足 30 日</strong>。透氣度高令鹽分溫和滲透，蒸熟後蛋白幼滑唔死鹹，蛋黃紅潤起沙、切開自然漏油，送白粥蒸肉餅一流。',
      imageSrc: './images/real-salted.webp',
      imageAlt: '開源蛋行煮熟切開的手工包灰鹹蛋實拍，蛋白嫩白包住金橙色起沙漏油蛋黃',
      captionTitle: '手工禾草灰包灰鹹蛋（天然草木灰・唔死鹹）',
      captionPrice: 'HK$16 起（4隻裝 / 6隻裝 / 12隻裝）',
    },
    {
      id: 'ginger',
      tabLabel: '自家製酸薑',
      titleLines: ['嫩薑薄切，', '爽脆回甘。'],
      stampText: '皮蛋\n絕配',
      leadHtml:
        '老香港食皮蛋講究「一啖皮蛋、一片酸薑」。每日選用鮮嫩子薑薄切，以秘製糖醋比例慢漬，<strong>纖維細嫩無渣、爽脆多汁唔過酸</strong>，微辛清甜剛好吊起溏心皮蛋嘅甘香。',
      imageSrc: './images/real-ginger.webp',
      imageAlt: '開源蛋行 EGG CELLENT 自家製酸薑片原裝袋實拍，可見粉橙色爽脆薑片',
      captionTitle: '自家製秘製爽脆酸薑（約 200g 密實裝）',
      captionPrice: 'HK$22（配皮蛋絕配組合 HK$61）',
    },
  ];

  const CATEGORIES = [
    { id: 'all', label: '全部蛋品' },
    { id: 'century-egg', label: '松花皮蛋' },
    { id: 'salted-egg', label: '禾草灰鹹蛋' },
    { id: 'pairing-combo', label: '酸薑及組合' },
    { id: 'fresh-wholesale', label: '鮮雞蛋・批發' },
  ];

  const PRODUCTS = [
    {
      id: 'century-egg',
      sku: 'HY-CE-01',
      name: '招牌松花溏心皮蛋',
      subtitle: '40日古法茶葉醃製・八成流心唔「乸」喉',
      category: 'century-egg',
      categoryLabel: '鎮店招牌',
      badge: '最多街坊回購',
      featured: true,
      description:
        '嚴選自養鮮鴨蛋，以茶葉、海鹽及食品級小蘇打古法醃足 40 日，絕不添加重金屬。冇石灰泥包覆，剝殼乾爽方便；蛋白呈晶瑩琥珀凍並綻放松花紋，蛋黃八成流心、入口綿密甘香，完全冇刺鼻氨水味。',
      highlights: [
        '茶葉、鹽、小蘇打古法醃足 40 日，唔「乸」喉',
        '30 日內溏心度最高，琥珀凍蛋白配天然松花結晶',
        '持牌工場（牌照 2918811297）一條龍品檢',
      ],
      storageTip:
        '醃好後約 30 日內溏心效果及琥珀色澤最佳，置陰涼通風處可存約 1 至 2 個月（之後會慢慢轉為沙心）。切蛋時用棉線拉切，或以刀身沾少許凍滾水下刀，溏心蛋黃更完整唔黏刀。',
      imageSrc: './images/real-pidan-hero.webp',
      imageAlt: '開源蛋行招牌松花溏心皮蛋實拍，青花瓷碟盛載流心皮蛋與牛皮紙盒',
      variants: [
        { id: 'ce-4', label: '4隻裝', sublabel: '嚐鮮盒（OpenRice/寄賣參考價）', price: 35, unitNote: '約 HK$8.8 / 隻' },
        { id: 'ce-6', label: '6隻裝', sublabel: '門市及團購最常買', price: 39, unitNote: '約 HK$6.5 / 隻' },
        { id: 'ce-12', label: '12隻裝', sublabel: '兩盒家庭用', price: 76, unitNote: '約 HK$6.3 / 隻' },
        { id: 'ce-24', label: '24隻禮盒裝', sublabel: '送禮或派街坊', price: 148, unitNote: '約 HK$6.2 / 隻' },
      ],
    },
    {
      id: 'salted-egg',
      sku: 'HY-SE-02',
      name: '手工禾草灰包灰鹹蛋',
      subtitle: '摒棄一般紅土・天然禾草灰包足 30 日',
      category: 'salted-egg',
      categoryLabel: '古法包灰鹹蛋',
      badge: '老師傅手藝',
      description:
        '開源堅持棄用一般紅土泥漿，改以天然禾草灰混鹽水逐隻手工包灰醃製 30 日。草木灰透氣細緻，令蛋黃真正起沙漏油、鹹香帶回甘，蛋白幼滑唔死鹹，無論煲金銀蛋瘦肉粥、蒸肉餅或包糉同樣出色。',
      highlights: [
        '天然禾草灰手工滾灰包製，非一般紅土浸泡',
        '蛋黃紅潤油亮、起沙兼漏油',
        '最佳食用期為醃後 30–40 日，蛋白嫩滑唔死鹹',
      ],
      storageTip:
        '收到後置陰涼處即可，最佳食用期為 30 至 40 日內。烹煮前先用水沖走表面禾草灰，冷水下鍋慢火煮約 12 分鐘，蛋黃油香最出。',
      imageSrc: './images/real-salted.webp',
      imageAlt: '開源蛋行切開煮熟的包灰鹹蛋實拍，白色蛋白包住金橙色起油起沙蛋黃',
      variants: [
        { id: 'se-4', label: '4隻裝', sublabel: '經典小盒', price: 16, unitNote: '約 HK$4.0 / 隻' },
        { id: 'se-6', label: '6隻裝', sublabel: '家常推介', price: 24, unitNote: '約 HK$4.0 / 隻' },
        { id: 'se-12', label: '12隻裝', sublabel: '煲粥蒸肉餅夠用', price: 46, unitNote: '約 HK$3.8 / 隻' },
      ],
    },
    {
      id: 'pickled-ginger',
      sku: 'HY-PG-03',
      name: '自家製秘製爽脆酸薑',
      subtitle: '鮮嫩子薑薄切・清甜爽脆唔過酸',
      category: 'pairing-combo',
      categoryLabel: '秘製配料',
      badge: '皮蛋絕配',
      description:
        '食家於 OpenRice 一致大讚「薑本身好爽脆、一啲渣都冇」。每日嚴選嫩芽子薑薄切，以自家秘方糖醋慢漬，濕潤多汁，酸甜帶微微辛香，既解膩又可配搭皮蛋做港式冷盤或送飯。',
      highlights: [
        '鮮嫩子薑薄切，爽脆細緻無硬渣',
        '酸甜平衡帶微辣，濕潤多汁唔刺喉',
        '密實拉鍊袋／密封裝，衛生易存',
      ],
      storageTip:
        '未開封置於陰涼處；拆封後請用乾淨筷子夾取並放雪櫃下格冷藏，建議 3 星期內享用。',
      imageSrc: './images/real-ginger.webp',
      imageAlt: '開源蛋行 EGG CELLENT 自家製爽脆酸薑片原裝袋實拍',
      variants: [
        { id: 'pg-200', label: '約 200g 密實裝', sublabel: '配 4–6 隻皮蛋剛好', price: 22, unitNote: '單包參考價' },
        { id: 'pg-400', label: '約 400g 雙包裝', sublabel: '200g × 2 包', price: 42, unitNote: '嗜薑必選' },
      ],
    },
    {
      id: 'heritage-combo',
      sku: 'HY-CB-04',
      name: '老字號精選組合（湊免運推介）',
      subtitle: '皮蛋＋鹹蛋＋酸薑一盒齊全・家庭囤貨最抵',
      category: 'pairing-combo',
      categoryLabel: '精選組合',
      badge: '方便湊 HK$399 免運',
      description:
        '針對跨區客人及辦公室／屋苑合購設計，一次配齊松花溏心皮蛋、禾草灰鹹蛋與自家製酸薑。想直接享 HK$399 香港本地免運費，可揀「免運家庭大滿足組」，一按即達免運門檻。',
      highlights: [
        '一次嚐盡溏心皮蛋、起沙鹹蛋與爽脆酸薑',
        '提供 HK$399 一鍵免運大組合，省卻逐件湊單',
        '隨單附上開源切皮蛋及保存小貼士',
      ],
      storageTip: '皮蛋及鹹蛋置陰涼通風處即可；酸薑開袋後請冷藏。',
      imageSrc: './images/real-packaging.webp',
      imageAlt: '開源蛋行原裝盒裝溏心皮蛋及禾草灰鹹蛋包裝實拍',
      variants: [
        { id: 'cb-duo', label: '皮蛋酸薑絕配組', sublabel: '皮蛋6隻＋酸薑200g', price: 61, unitNote: '人氣入門組' },
        { id: 'cb-trio', label: '鎮店三寶組', sublabel: '皮蛋6隻＋鹹蛋6隻＋酸薑200g', price: 83, unitNote: '三寶一次試齊' },
        {
          id: 'cb-free',
          label: '免運家庭大滿足組',
          sublabel: '皮蛋24隻＋鹹蛋24隻＋酸薑4包＋東北啡蛋30隻',
          price: 399,
          unitNote: '即達 HK$399 本地免運門檻',
        },
      ],
    },
    {
      id: 'fresh-eggs',
      sku: 'HY-FE-05',
      name: '嚴選優質鮮雞蛋（零售及批發）',
      subtitle: '西區批發市場每日挑選・東北啡蛋 / 美國白蛋 / 湖北蛋',
      category: 'fresh-wholesale',
      categoryLabel: '鮮雞蛋・批發',
      badge: '團購參考價',
      description:
        '依托西區副食品批發市場每日到貨優勢，供應東北啡蛋、美國白蛋及湖北鮮雞蛋等優質鮮蛋，蛋黃飽滿濃香，煎炒烘焙不易散黃。零售價按 2024 年團購資料作參考，實際批發／當日鮮蛋價以店方 WhatsApp 報價為準。',
      highlights: [
        '蛋品批發市場每日新鮮分揀到貨',
        '支援茶餐廳、酒樓、粥麵店及烘焙店長期批發',
        '亦歡迎屋苑、公司或街坊合購整盤訂購',
      ],
      storageTip: '鮮雞蛋收到後請大頭朝上放入雪櫃蛋格冷藏，可保持新鮮約 2 至 3 星期。',
      imageSrc: './images/real-fresh.webp',
      imageAlt: '開源蛋行專訪蛋托並排展示的啡殼雞蛋與白殼雞蛋實拍',
      variants: [
        { id: 'fe-ne15', label: '東北啡蛋 15隻裝', sublabel: '2024 團購參考價', price: 15, unitNote: '約 HK$1.0 / 隻（以WhatsApp實價為準）' },
        { id: 'fe-us15', label: '美國白蛋 15隻裝', sublabel: '2024 團購參考價', price: 20, unitNote: '約 HK$1.3 / 隻（以WhatsApp實價為準）' },
        { id: 'fe-hb30', label: '湖北鮮雞蛋 30隻原盤', sublabel: '整盤更實惠', price: 48, unitNote: '約 HK$1.6 / 隻' },
      ],
    },
  ];

  const GROUP_BUY_HUBS = [
    '旺角自取點（港鐵站附近合作店）',
    '觀塘自取點（開源道／地鐵站附近）',
    '將軍澳自取點（寶琳／坑口）',
    '沙田／大圍自取點',
    '上水／粉嶺／大埔自取點',
    '屯門／元朗／天水圍／荃灣自取點',
    '銅鑼灣／港島區自取點',
  ];

  const PICKUP_TIME_SLOTS = [
    '上午 09:00 – 12:00',
    '下午 12:00 – 15:00',
    '下午 15:00 – 18:00',
  ];

  const HK_DISTRICTS = [
    '香港島',
    '九龍',
    '新界（偏遠地區／離島另議）',
  ];

  return {
    BRAND,
    HERO_SLIDES,
    CATEGORIES,
    PRODUCTS,
    GROUP_BUY_HUBS,
    PICKUP_TIME_SLOTS,
    HK_DISTRICTS,
  };
})();
