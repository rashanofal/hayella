(function () {
  const CFG = window.REWEAR_CONFIG || {};
  const COLLECTIONS = {
    new: { en: "New", ar: "وصل حديثاً" },
    vintage: { en: "Vintage", ar: "فينتج" },
    preloved: { en: "Preloved", ar: "بريلوفد" }
  };
  const DEFAULT_CATEGORIES = [
    { id: "clothes", ar: "ملابس", en: "Clothes", leadAr: "ملابس مختارة، كل واحدة بمقاس وحالة.", leadEn: "Clothes, each with size and condition." },
    { id: "bags", ar: "شنط", en: "Bags", leadAr: "شنط مختارة بنفس المعيار.", leadEn: "Bags chosen to the same standard." },
    { id: "shoes", ar: "أحذية", en: "Shoes", leadAr: "أحذية بحالتها ومقاسها مكتوبين.", leadEn: "Shoes with condition and size written down." },
    { id: "accessories", ar: "إكسسوارات", en: "Accessories", leadAr: "قطع صغيرة تكمل اللبس.", leadEn: "Small pieces that finish an outfit." }
  ];
  const CATEGORIES = {};
  const CONDITIONS = ["ممتازة", "جيدة جداً", "جيدة"];
  const CITIES = ["القاهرة", "الجيزة", "الإسكندرية", "الدقهلية", "الشرقية", "الغربية", "أخرى"];
  const PLACEHOLDER = "data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22800%22 height=%221000%22%3E%3Crect fill=%22%23E7DDD2%22 width=%22100%25%22 height=%22100%25%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 fill=%22%236B4E3D%22 font-family=%22Georgia%22 font-size=%2232%22%3EHAYELLA%3C/text%3E%3C/svg%3E";

  const SEED = [
    { id: "rw-linen", name: "فستان أبيض أوف شولدر", nameEn: "White off-shoulder dress", price: 650, collection: "vintage", category: "clothes", size: "S", condition: "ممتازة", color: "أبيض", fabric: "قطن مطرز", image: "assets/photos/linen.jpg", measurements: "قصة قصيرة فوق الركبة، أكتاف ساقطة", measurementsEn: "Short, above the knee, with dropped shoulders", description: "فستان أبيض قصير بأكتاف ساقطة وطبقات خفيفة، والتطريز على الصدر والذيل. الصورة للقطعة وهي ملبوسة.", descriptionEn: "A short white dress with dropped shoulders and light layers. Embroidery on the chest and hem. The photo shows the actual piece being worn.", source: "shop", status: "available", featured: true, createdAt: "2026-11-20T10:00:00.000Z" },
    { id: "rw-coat", name: "معطف صوف كراميل", nameEn: "Caramel wool coat", price: 1290, collection: "vintage", category: "clothes", size: "M", condition: "ممتازة", color: "كراميل", fabric: "صوف", image: "assets/photos/coat.jpg", measurements: "الطول تحت الركبة، وبيتقفل بحزام", measurementsEn: "Below the knee, and it closes with a belt", description: "معطف لف بلون كراميل، بحزام من نفس القماش. الصوف هادي والقصة تغطي لحد تحت الركبة. الصورة للقطعة وهي ملبوسة.", descriptionEn: "A wrap coat in caramel, with a matching belt. The wool is quiet and the cut falls below the knee.", source: "shop", status: "available", featured: true, createdAt: "2026-11-12T10:00:00.000Z" },
    { id: "rw-shirt", name: "قميص أزرق بقلوب صغيرة", nameEn: "Blue shirt with tiny hearts", price: 320, collection: "preloved", category: "clothes", size: "M", condition: "جيدة جداً", color: "أزرق", fabric: "قطن", image: "assets/photos/shirt.jpg", measurements: "مقاس البطاقة M", measurementsEn: "Label size M", description: "قميص أزرق برسوم قلوب صغيرة، بياقة وجيب صدر وأزرار كاملة. الصورة للقطعة وهي متعلقة.", descriptionEn: "A blue shirt printed with small hearts, a collar, a chest pocket, and a full button placket.", source: "shop", status: "available", featured: false, createdAt: "2026-12-03T10:00:00.000Z" },
    { id: "rw-blouse", name: "بلوزة بيضاء مطرزة", nameEn: "Embroidered white blouse", price: 420, collection: "new", category: "clothes", size: "S", condition: "ممتازة", color: "أبيض", fabric: "قطن", image: "assets/photos/satin.jpg", measurements: "نص كم، وبتتربط من الأمام", measurementsEn: "Elbow-length sleeve, and it ties at the front", description: "بلوزة بيضاء بتطريز ورد وأوراق، وبتتربط عند الخصر. وصلت حديثاً. الصورة للقطعة وهي ملبوسة.", descriptionEn: "A white blouse with flower and leaf embroidery, tied at the waist. Newly arrived.", source: "shop", status: "available", featured: true, createdAt: "2026-12-06T10:00:00.000Z" },
    { id: "rw-trousers", name: "بنطلون واسع وردي ترابي", nameEn: "Wide dusty-pink trousers", price: 490, collection: "preloved", category: "clothes", size: "M", condition: "جيدة جداً", color: "وردي ترابي", fabric: "مخلوط", image: "assets/photos/trousers.jpg", measurements: "خصر مطاط، وجيوب أمامية كبيرة", measurementsEn: "Elastic waist and large front pockets", description: "بنطلون مريح بلون وردي ترابي، بجيوب كبيرة وأساور عند الرجل. الصورة للقطعة وهي ملبوسة.", descriptionEn: "Easy trousers in a dusty pink, with large pockets and cuffs at the ankle.", source: "shop", status: "available", featured: false, createdAt: "2026-12-02T10:00:00.000Z" },
    { id: "rw-maxi", name: "فستان ماكسي أزرق فاتح", nameEn: "Pale blue maxi dress", price: 750, collection: "new", category: "clothes", size: "M", condition: "ممتازة", color: "أزرق فاتح", fabric: "فيسكوز", image: "assets/photos/black.jpg", measurements: "طول كامل، بفتحة جانبية ورباط عند الخصر", measurementsEn: "Full length, with a side slit and a waist tie", description: "فستان طويل أزرق فاتح منقط، بحمالات ورباط عند الخصر وفتحة جانبية. خفيف ومناسب للحر. الصورة للقطعة وهي ملبوسة.", descriptionEn: "A long pale-blue dotted dress with straps, a waist tie, and a side slit. Light enough for warm weather.", source: "shop", status: "available", featured: true, createdAt: "2026-12-04T10:00:00.000Z" },
    { id: "rw-skirt", name: "تنورة سوداء بكسرات", nameEn: "Black pleated skirt", price: 360, collection: "vintage", category: "clothes", size: "S", condition: "جيدة جداً", color: "أسود", fabric: "مخلوط", image: "assets/photos/skirt.jpg", measurements: "واسعة، بفيونكة عند الخصر", measurementsEn: "Full, with a bow at the waist", description: "تنورة سوداء واسعة بكسرات وفيونكة عند الخصر. في الصورة ظاهرة مع قميص مخطط، والقطعة المعروضة هي التنورة فقط.", descriptionEn: "A full black skirt with pleats and a bow at the waist. The photo shows it with a striped shirt; only the skirt is for sale.", source: "shop", status: "available", featured: false, createdAt: "2026-11-28T10:00:00.000Z" },
    { id: "rw-shoes", name: "حذاء جلد بني بمشبك", nameEn: "Brown leather Mary Jane", price: 590, collection: "preloved", category: "shoes", size: "38", condition: "جيدة جداً", color: "بني", fabric: "جلد", image: "assets/photos/loafers.jpg", measurements: "مقاس 38", measurementsEn: "Size 38", description: "حذاء جلد بني حريمي بمشبك واحد وكعب بسيط. المقاس 38.", descriptionEn: "A women's brown leather flat with one buckle and a low heel. Size 38.", source: "shop", status: "available", featured: false, createdAt: "2026-12-01T10:00:00.000Z" },
    { id: "rw-bag", name: "شنطة يد خضراء", nameEn: "Deep green handbag", price: 390, collection: "vintage", category: "bags", size: "فري سايز", condition: "ممتازة", color: "أخضر عميق", fabric: "جلد", image: "assets/photos/bag.jpg", measurements: "يد قصيرة، وقفل ذهبي", measurementsEn: "Short handle and a gold clasp", description: "شنطة يد صغيرة بلون أخضر عميق، بقفل ذهبي ويد قصيرة. من غير لوجو ظاهر. البطانة مش ظاهرة في الصورة، وبنراجعها قبل الشحن.", descriptionEn: "A small deep-green handbag with a gold clasp and a short handle. No visible logo.", source: "shop", status: "available", featured: false, createdAt: "2026-11-08T10:00:00.000Z" },
    { id: "rw-neck", name: "سلسلتان رفيعتان", nameEn: "Two fine necklaces", price: 140, collection: "new", category: "accessories", size: "فري سايز", condition: "ممتازة", color: "ذهبي", fabric: "معدن", image: "assets/photos/neck.jpg", measurements: "واحدة بخرز صغير، والتانية بدلّاية", measurementsEn: "One with small beads, one with a pendant", description: "سلسلتان رفيعتان بيتباعوا مع بعض. واحدة بخرز صغير، والتانية بدلّاية بيضاوية. الصورة بتوضح الطول وهما ملبوسين.", descriptionEn: "Two fine necklaces sold together. One with small beads, one with an oval pendant.", source: "shop", status: "available", featured: false, createdAt: "2026-12-06T12:00:00.000Z" }
  ];

  const WORDS = {
    "فري سايز": "Free size",
    "أبيض": "White",
    "كراميل": "Caramel",
    "أزرق": "Blue",
    "وردي ترابي": "Dusty pink",
    "أزرق فاتح": "Pale blue",
    "أسود": "Black",
    "بني": "Brown",
    "أخضر عميق": "Deep green",
    "ذهبي": "Gold",
    "ألوان متنوعة": "Mixed colors",
    "قطن مطرز": "Embroidered cotton",
    "صوف": "Wool",
    "قطن": "Cotton",
    "مخلوط": "Blend",
    "فيسكوز": "Viscose",
    "جلد": "Leather",
    "معدن": "Metal"
  };
  const DEFAULT_SHIPPING = {
    "القاهرة": 75,
    "الجيزة": 75,
    "الإسكندرية": 100,
    "الدقهلية": 100,
    "الشرقية": 100,
    "الغربية": 100,
    "أخرى": 100
  };
  const state = { mode: "local", products: [], payNumber: "01014298200", whatsapp: "01014298200", shipping: { ...DEFAULT_SHIPPING }, categories: [] };

  function applyCategories(list) {
    const source = Array.isArray(list) && list.length ? list : DEFAULT_CATEGORIES;
    const seen = new Set();
    const next = [];
    source.slice(0, 24).forEach((item, index) => {
      const ar = String(item.ar || "").trim().slice(0, 40);
      const id = String(item.id || "").trim();
      if (!ar || !/^[a-z][a-z0-9-]{0,23}$/.test(id) || seen.has(id)) return;
      seen.add(id);
      next.push({
        id,
        ar,
        en: String(item.en || "").trim().slice(0, 40),
        leadAr: String(item.leadAr || "").trim().slice(0, 160),
        leadEn: String(item.leadEn || "").trim().slice(0, 160),
        hidden: Boolean(item.hidden)
      });
    });
    state.categories = next.length ? next : DEFAULT_CATEGORIES.map((item) => ({ ...item }));
    Object.keys(CATEGORIES).forEach((key) => delete CATEGORIES[key]);
    state.categories.forEach((item) => { CATEGORIES[item.id] = item.ar; });
  }

  applyCategories(DEFAULT_CATEGORIES);

  function esc(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }

  function english() {
    return window.HayellaLang && HayellaLang.get() === "en";
  }

  function money(value) {
    const amount = Number(value || 0).toLocaleString("en-US");
    return english() ? `EGP ${amount}` : `${amount} ج.م`;
  }

  function safeImage(value) {
    const image = String(value || "").trim().slice(0, 500000);
    if (image.startsWith("assets/") && !image.includes("..")) return image;
    if (/^data:image\/(jpeg|png|webp);base64,/.test(image)) return image;
    if (/^https:\/\/.{1,2000}$/.test(image)) return image;
    return "";
  }

  function measure(value) {
    const text = String(value || "").trim().replace(",", ".").slice(0, 8);
    return /^\d{1,4}(\.\d)?$/.test(text) ? text : "";
  }

  function sanitize(input) {
    const price = Math.round(Number(input.price) || 0);
    const images = [];
    const pushImage = (value) => {
      const image = safeImage(value);
      if (image && !images.includes(image) && images.length < 8) images.push(image);
    };
    if (Array.isArray(input.images)) input.images.forEach(pushImage);
    pushImage(input.image);
    const raw = input.measures && typeof input.measures === "object" ? input.measures : {};
    return {
      id: String(input.id || uid("rw")).slice(0, 40),
      name: String(input.name || "").trim().slice(0, 120),
      nameEn: String(input.nameEn || "").trim().slice(0, 120),
      price: price > 0 ? price : 0,
      collection: COLLECTIONS[input.collection] ? input.collection : "preloved",
      category: state.categories.some((item) => item.id === input.category) ? input.category : "clothes",
      size: String(input.size || "").trim().slice(0, 24),
      condition: CONDITIONS.includes(input.condition) ? input.condition : "جيدة جداً",
      color: String(input.color || "").trim().slice(0, 40),
      fabric: String(input.fabric || "").trim().slice(0, 40),
      image: images[0] || "",
      images,
      description: String(input.description || "").trim().slice(0, 1200),
      descriptionEn: String(input.descriptionEn || "").trim().slice(0, 1200),
      measurements: String(input.measurements || "").trim().slice(0, 300),
      measurementsEn: String(input.measurementsEn || "").trim().slice(0, 300),
      measures: {
        length: measure(raw.length),
        width: measure(raw.width),
        chest: measure(raw.chest),
        waist: measure(raw.waist),
        shoulder: measure(raw.shoulder),
        weight: measure(raw.weight)
      },
      source: input.source === "consignment" ? "consignment" : "shop",
      status: ["available", "sold", "hidden"].includes(input.status) ? input.status : "available",
      featured: Boolean(input.featured),
      createdAt: String(input.createdAt || new Date().toISOString()).slice(0, 40)
    };
  }

  function sampleOf(product) {
    return SEED.find((item) => item.id === product.id) || null;
  }

  function titleOf(product) {
    if (!english()) return product.name;
    return product.nameEn || (sampleOf(product) && sampleOf(product).nameEn) || product.name;
  }

  function textOf(product) {
    if (!english()) return product.description;
    return product.descriptionEn || (sampleOf(product) && sampleOf(product).descriptionEn) || product.description;
  }

  function noteOf(product) {
    if (!english()) return product.measurements || "";
    return product.measurementsEn || (sampleOf(product) && sampleOf(product).measurementsEn) || wordOf(product.measurements);
  }

  function cityOf(city) {
    const keys = {
      "القاهرة": "cityCai",
      "الجيزة": "cityGiz",
      "الإسكندرية": "cityAlx",
      "الدقهلية": "cityDak",
      "الشرقية": "cityShr",
      "الغربية": "cityGhr",
      "أخرى": "cityOther"
    };
    const key = keys[city];
    if (english() && key && window.HayellaLang) return HayellaLang.t(key);
    return city;
  }

  function categories() {
    return state.categories.map((item) => ({ ...item }));
  }

  function categoryOf(key) {
    const found = state.categories.find((item) => item.id === key);
    if (!found) return String(key || "");
    return english() && found.en ? found.en : found.ar;
  }

  function categoryLead(key) {
    const found = state.categories.find((item) => item.id === key);
    if (!found) return "";
    if (english()) return found.leadEn || found.en || found.ar;
    return found.leadAr || found.ar;
  }

  function wordOf(value) {
    const text = String(value || "").trim();
    if (!english() || !text) return text;
    return WORDS[text] || text;
  }

  function payNumber() {
    return state.payNumber || "01014298200";
  }

  function shipping() {
    return { ...state.shipping };
  }

  function shippingFor(city) {
    const amount = state.shipping[city];
    return Number.isFinite(amount) ? amount : 100;
  }

  function conditionOf(value) {
    const labels = {
      "ممتازة": ["ممتازة", "Excellent"],
      "جيدة جداً": ["جيدة جداً", "Very good"],
      "جيدة": ["جيدة", "Good"]
    };
    const pair = labels[value] || [value, value];
    return english() ? pair[1] : pair[0];
  }

  function seed() {
    return SEED.map((item) => sanitize(item));
  }

  function token() {
    return sessionStorage.getItem("rewear.token") || "";
  }

  async function checkPassword(password) {
    if (state.mode !== "server") {
      return password === String((window.REWEAR_CONFIG || {}).adminPassword || "");
    }
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    if (response.status === 401) return false;
    if (!response.ok) throw new Error("login");
    return true;
  }

  async function changePassword(current, next) {
    if (state.mode !== "server") throw new Error("offline");
    const response = await fetch("/api/password", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
      body: JSON.stringify({ current, next })
    });
    if (response.status === 401) throw new Error("unauthorized");
    if (response.status === 400) throw new Error("bad");
    if (!response.ok) throw new Error("save");
  }

  function localMobile(value) {
    const digits = String(value || "").replace(/\D/g, "");
    const local = digits.startsWith("20") && digits.length === 12 ? `0${digits.slice(2)}` : digits;
    return /^01[0125]\d{8}$/.test(local) ? local : "";
  }

  function phoneDigits() {
    const local = localMobile(state.whatsapp || CFG.whatsapp);
    return local ? `2${local}` : "";
  }

  function hasWhatsapp() {
    return /^20\d{10,12}$/.test(phoneDigits());
  }

  function waLink(text) {
    if (!hasWhatsapp()) return "";
    return `https://wa.me/${phoneDigits()}?text=${encodeURIComponent(text)}`;
  }

  function validPhone(value) {
    const digits = String(value || "").replace(/[\s-]/g, "");
    return /^01[0125]\d{8}$/.test(digits) || /^\+201[0125]\d{8}$/.test(digits);
  }

  function cleanNote(value) {
    return String(value || "").replace(/\d(?:[ \t-]?\d){12,18}/g, "").trim().slice(0, 400);
  }

  function getCart() {
    try {
      const data = JSON.parse(localStorage.getItem("rewear.cart") || "[]");
      return Array.isArray(data) ? data.filter((item) => item && item.id) : [];
    } catch {
      return [];
    }
  }

  function setCart(items) {
    localStorage.setItem("rewear.cart", JSON.stringify(items));
    window.dispatchEvent(new CustomEvent("rewear:cart"));
  }

  function cartCount() {
    return getCart().length;
  }

  function addToCart(id) {
    const product = state.products.find((item) => item.id === id);
    if (!product || product.status !== "available") return { ok: false, reason: "unavailable" };
    const cart = getCart();
    if (cart.some((item) => item.id === id)) return { ok: false, reason: "exists" };
    cart.push({ id });
    setCart(cart);
    return { ok: true };
  }

  function removeFromCart(id) {
    setCart(getCart().filter((item) => item.id !== id));
  }

  function clearCart() {
    setCart([]);
  }

  function products() {
    return state.products.filter((item) => item.status !== "hidden");
  }

  function all() {
    return state.products.slice();
  }

  function getProduct(id) {
    return state.products.find((item) => item.id === id) || null;
  }

  async function saveProducts(list) {
    const clean = list.map(sanitize).filter((item) => item.name && item.price > 0);
    state.products = clean;
    if (state.mode === "server") {
      const response = await fetch("/api/catalog", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ products: clean })
      });
      if (response.status === 401) throw new Error("unauthorized");
      if (!response.ok) throw new Error("save");
      localStorage.removeItem("rewear.edited");
      return;
    }
    localStorage.setItem("rewear.products", JSON.stringify(clean));
    localStorage.setItem("rewear.edited", "1");
  }

  async function addRequest(request) {
    const item = {
      ...request,
      id: request.id || uid("req"),
      status: "pending",
      createdAt: new Date().toISOString()
    };
    if (state.mode === "server") {
      const response = await fetch("/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ request: item })
      });
      if (!response.ok) throw new Error("request");
      return item;
    }
    const list = JSON.parse(localStorage.getItem("rewear.requests") || "[]");
    list.unshift(item);
    localStorage.setItem("rewear.requests", JSON.stringify(list));
    return item;
  }

  async function listRequests() {
    if (state.mode === "server") {
      const response = await fetch("/api/requests", {
        headers: { "X-Admin-Token": token() },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("unauthorized");
      return response.json();
    }
    return JSON.parse(localStorage.getItem("rewear.requests") || "[]");
  }

  async function setRequestStatus(id, status, productId) {
    if (state.mode === "server") {
      const response = await fetch("/api/requests/status", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ id, status, productId })
      });
      if (!response.ok) throw new Error("unauthorized");
      return;
    }
    const list = JSON.parse(localStorage.getItem("rewear.requests") || "[]");
    const found = list.find((item) => item.id === id);
    if (found) {
      found.status = status;
      if (productId) found.productId = productId;
    }
    localStorage.setItem("rewear.requests", JSON.stringify(list));
  }

  async function deleteRequest(id) {
    if (state.mode === "server") {
      const response = await fetch("/api/requests/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ id })
      });
      if (!response.ok) throw new Error("unauthorized");
      return;
    }
    const list = JSON.parse(localStorage.getItem("rewear.requests") || "[]");
    localStorage.setItem("rewear.requests", JSON.stringify(list.filter((item) => item.id !== id)));
  }

  async function addOrder(order) {
    const item = { ...order, note: cleanNote(order.note), createdAt: new Date().toISOString(), status: "new" };
    if (state.mode === "server") {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ order: item })
      });
      if (!response.ok) throw new Error("order");
      return item;
    }
    const list = JSON.parse(localStorage.getItem("rewear.orders") || "[]");
    list.unshift(item);
    try {
      localStorage.setItem("rewear.orders", JSON.stringify(list));
    } catch {
      throw new Error("full");
    }
    return item;
  }

  async function listOrders() {
    if (state.mode === "server") {
      const response = await fetch("/api/orders", {
        headers: { "X-Admin-Token": token() },
        cache: "no-store"
      });
      if (!response.ok) throw new Error("unauthorized");
      return response.json();
    }
    return JSON.parse(localStorage.getItem("rewear.orders") || "[]");
  }

  async function setOrderStatus(id, status) {
    const next = status === "sent" ? "sent" : "new";
    if (state.mode === "server") {
      const response = await fetch("/api/orders/status", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ id, status: next })
      });
      if (!response.ok) throw new Error("unauthorized");
      return;
    }
    const list = JSON.parse(localStorage.getItem("rewear.orders") || "[]");
    const found = list.find((item) => item.id === id);
    if (found) {
      found.status = next;
      found.sentAt = next === "sent" ? new Date().toISOString() : "";
      localStorage.setItem("rewear.orders", JSON.stringify(list));
    }
  }

  async function deleteOrder(id) {
    if (state.mode === "server") {
      const response = await fetch("/api/orders/delete", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ id })
      });
      if (!response.ok) throw new Error("unauthorized");
      return;
    }
    const list = JSON.parse(localStorage.getItem("rewear.orders") || "[]");
    localStorage.setItem("rewear.orders", JSON.stringify(list.filter((item) => item.id !== id)));
  }

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      if (!file || !String(file.type || "").startsWith("image/")) {
        reject(new Error("type"));
        return;
      }
      const image = new Image();
      const url = URL.createObjectURL(file);
      image.onload = () => {
        const scale = Math.min(1, 800 / image.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        context.fillStyle = "#f6f1eb";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL("image/jpeg", 0.6));
      };
      image.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("load"));
      };
      image.src = url;
    });
  }

  function cardHTML(product) {
    const sold = product.status === "sold";
    const src = product.image || PLACEHOLDER;
    const sizeWord = english() ? "Size" : "مقاس";
    const soldWord = window.HayellaLang ? HayellaLang.t("sold") : (english() ? "Sold out" : "اتباعت");
    const name = titleOf(product);
    return `<article class="pcard${sold ? " is-sold" : ""}">
      <a href="product.html?id=${encodeURIComponent(product.id)}">
        <div class="pcard-media">
          <img src="${esc(src)}" alt="${esc(name)}" loading="lazy">
          <span class="pill">${esc(english() ? COLLECTIONS[product.collection].en : COLLECTIONS[product.collection].ar)}</span>
          ${sold ? `<span class="sold-flag">${soldWord}</span>` : ""}
        </div>
        <h3>${esc(name)}</h3>
        <p class="meta">${esc(categoryOf(product.category))} · ${sizeWord} ${esc(wordOf(product.size))} · ${esc(conditionOf(product.condition))}</p>
        <p class="price">${money(product.price)}</p>
      </a>
    </article>`;
  }

  function toast(message) {
    let node = document.querySelector(".toast");
    if (!node) {
      node = document.createElement("div");
      node.className = "toast";
      node.setAttribute("role", "status");
      document.body.appendChild(node);
    }
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(node._timer);
    node._timer = setTimeout(() => node.classList.remove("show"), 2600);
  }

  function readOverride() {
    if (localStorage.getItem("rewear.edited") !== "1") return null;
    try {
      const saved = JSON.parse(localStorage.getItem("rewear.products") || "null");
      if (Array.isArray(saved) && saved.length) return saved.map(sanitize);
    } catch { /* ignore broken local copy */ }
    return null;
  }

  async function bootstrap() {
    try {
      const health = await fetch("/api/health", { cache: "no-store" });
      if (health.ok) {
        state.mode = "server";
        const response = await fetch("/api/catalog", { cache: "no-store" });
        const data = await response.json();
        state.products = Array.isArray(data.products) && data.products.length ? data.products.map(sanitize) : seed();
        return;
      }
    } catch { /* static or file mode */ }
    const override = readOverride();
    if (override) {
      state.mode = "local";
      state.products = override;
      return;
    }
    try {
      const response = await fetch("data/catalog.json", { cache: "no-store" });
      if (response.ok) {
        const data = await response.json();
        if (Array.isArray(data.products) && data.products.length) {
          state.mode = "static";
          state.products = data.products.map(sanitize);
          return;
        }
      }
    } catch { /* file protocol */ }
    state.mode = "local";
    state.products = seed();
  }

  function takeSettings(data) {
    if (!data || typeof data !== "object") return;
    if (data.payNumber) state.payNumber = String(data.payNumber);
    if (data.whatsapp && localMobile(data.whatsapp)) state.whatsapp = localMobile(data.whatsapp);
    if (data.shipping && typeof data.shipping === "object") {
      state.shipping = { ...DEFAULT_SHIPPING, ...data.shipping };
    }
    if (Array.isArray(data.categories) && data.categories.length) applyCategories(data.categories);
  }

  async function loadSettings() {
    try {
      const response = await fetch("/api/settings", { cache: "no-store" });
      if (response.ok) {
        takeSettings(await response.json());
        return;
      }
    } catch { /* file preview below */ }
    try {
      const response = await fetch("data/settings.json", { cache: "no-store" });
      if (response.ok) takeSettings(await response.json());
    } catch { /* defaults stay */ }
  }

  async function savePayNumber(value) {
    const digits = String(value || "").replace(/\D/g, "");
    const local = digits.startsWith("20") && digits.length === 12 ? `0${digits.slice(2)}` : digits;
    if (!/^01[0125]\d{8}$/.test(local)) throw new Error("bad");
    if (state.mode === "server") {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ payNumber: local })
      });
      if (response.status === 401) throw new Error("unauthorized");
      if (!response.ok) throw new Error("save");
    }
    state.payNumber = local;
    return local;
  }

  function whatsappNumber() {
    return localMobile(state.whatsapp || CFG.whatsapp);
  }

  async function saveWhatsapp(value) {
    const local = localMobile(value);
    if (!local) throw new Error("bad");
    if (state.mode === "server") {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ whatsapp: local })
      });
      if (response.status === 401) throw new Error("unauthorized");
      if (!response.ok) throw new Error("save");
    }
    state.whatsapp = local;
    return local;
  }

  async function saveShipping(table) {
    const next = { ...DEFAULT_SHIPPING };
    Object.keys(DEFAULT_SHIPPING).forEach((city) => {
      const amount = Math.round(Number(table[city]));
      if (amount >= 0 && amount <= 5000) next[city] = amount;
    });
    if (state.mode === "server") {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ shipping: next })
      });
      if (response.status === 401) throw new Error("unauthorized");
      if (!response.ok) throw new Error("save");
    }
    state.shipping = next;
    return next;
  }

  async function saveCategories(list) {
    const snapshot = categories();
    applyCategories(list);
    if (state.mode !== "server") return categories();
    try {
      const response = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": token() },
        body: JSON.stringify({ categories: state.categories })
      });
      if (response.status === 401) throw new Error("unauthorized");
      if (!response.ok) throw new Error("save");
      const data = await response.json();
      if (Array.isArray(data.categories)) applyCategories(data.categories);
      return categories();
    } catch (error) {
      applyCategories(snapshot);
      throw error;
    }
  }

  window.Rewear = {
    ready: loadSettings().then(() => bootstrap()),
    mode: () => state.mode,
    checkPassword,
    changePassword,
    products,
    all,
    getProduct,
    saveProducts,
    seed,
    addToCart,
    removeFromCart,
    clearCart,
    getCart,
    cartCount,
    addRequest,
    listRequests,
    setRequestStatus,
    deleteRequest,
    addOrder,
    listOrders,
    setOrderStatus,
    deleteOrder,
    fileToDataUrl,
    placeholder: PLACEHOLDER,
    cardHTML,
    titleOf,
    textOf,
    noteOf,
    cityOf,
    wordOf,
    payNumber,
    savePayNumber,
    whatsappNumber,
    saveWhatsapp,
    shipping,
    shippingFor,
    saveShipping,
    categories,
    categoryOf,
    categoryLead,
    saveCategories,
    conditionOf,
    toast,
    esc,
    money,
    uid,
    waLink,
    hasWhatsapp,
    validPhone,
    cleanNote,
    COLLECTIONS,
    CATEGORIES,
    CONDITIONS,
    CITIES
  };
})();
