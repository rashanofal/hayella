(function () {
  const CFG = window.REWEAR_CONFIG || {};
  let photos = [];
  let editing = null;

  function $(id) {
    return document.getElementById(id);
  }

  function en() {
    return window.HayellaLang && HayellaLang.get() === "en";
  }

  function tx(ar, enText) {
    return en() ? enText : ar;
  }

  function applyChrome() {
    document.querySelectorAll("[data-en]").forEach((node) => {
      if (node.matches("input, textarea, select") && !node.hasAttribute("data-ph")) return;
      const next = en() ? node.getAttribute("data-en") : node.getAttribute("data-ar");
      if (next == null) return;
      if (node.hasAttribute("data-ph")) node.placeholder = next;
      else node.textContent = next;
    });
  }

  function form() {
    return $("product-form");
  }

  function authed() {
    return sessionStorage.getItem("rewear.admin") === "ok";
  }

  function showDash(on) {
    $("login-panel").hidden = on;
    $("dash").hidden = !on;
    document.body.classList.toggle("admin-in", on);
    if (!on) closeNotify();
  }

  function closeNotify() {
    const panel = $("notify-panel");
    const button = $("notify-btn");
    if (panel) panel.hidden = true;
    if (button) button.setAttribute("aria-expanded", "false");
  }

  function syncMeasures() {
    const clothes = form().category.value === "clothes";
    form().querySelectorAll(".clothes-only").forEach((node) => {
      node.hidden = !clothes;
    });
  }

  function renderShots() {
    const box = $("shots");
    box.innerHTML = photos.map((src, index) => `
      <figure class="shot">
        <img src="${Rewear.esc(src)}" alt="">
        <button type="button" data-cover="${index}">${index === 0 ? tx("الغلاف", "Cover") : tx("اجعلها الغلاف", "Make cover")}</button>
        <button type="button" data-drop="${index}">${tx("حذف", "Delete")}</button>
      </figure>`).join("");
  }

  function fillForm(product) {
    const node = form();
    editing = product ? product.id : null;
    node.name.value = product ? product.name : "";
    node.nameEn.value = product ? product.nameEn || "" : "";
    node.price.value = product ? product.price : "";
    node.collection.value = product ? product.collection : "preloved";
    node.category.value = product ? product.category : "clothes";
    node.size.value = product ? product.size : "";
    node.condition.value = product ? product.condition : "ممتازة";
    node.color.value = product ? product.color : "";
    node.fabric.value = product ? product.fabric : "";
    const measures = product && product.measures ? product.measures : {};
    ["length", "width", "chest", "waist", "shoulder", "weight"].forEach((key) => {
      node[key].value = measures[key] || "";
    });
    node.measurements.value = product ? product.measurements || "" : "";
    node.measurementsEn.value = product ? product.measurementsEn || "" : "";
    node.description.value = product ? product.description : "";
    node.descriptionEn.value = product ? product.descriptionEn || "" : "";
    node.source.value = product && product.source === "consignment" ? "consignment" : "shop";
    node.status.value = product ? product.status : "available";
    node.featured.checked = Boolean(product && product.featured);
    photos = product && product.images && product.images.length ? product.images.slice() : (product && product.image ? [product.image] : []);
    $("form-title").textContent = product ? tx("تعديل القطعة", "Edit piece") : tx("إضافة قطعة", "Add a piece");
    $("cancel-edit").hidden = !product;
    const link = $("preview-link");
    if (product) {
      link.hidden = false;
      link.href = `product.html?id=${encodeURIComponent(product.id)}&preview=1`;
    } else {
      link.hidden = true;
    }
    syncMeasures();
    renderShots();
    node.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function productFromForm() {
    const node = form();
    const current = editing ? Rewear.getProduct(editing) : null;
    return {
      id: editing || Rewear.uid("rw"),
      name: node.name.value,
      nameEn: node.nameEn.value,
      price: node.price.value,
      collection: node.collection.value,
      category: node.category.value,
      size: node.size.value,
      condition: node.condition.value,
      color: node.color.value,
      fabric: node.fabric.value,
      measures: {
        length: node.length.value,
        width: node.width.value,
        chest: node.chest.value,
        waist: node.waist.value,
        shoulder: node.shoulder.value,
        weight: node.weight.value
      },
      measurements: node.measurements.value,
      measurementsEn: node.measurementsEn.value,
      description: node.description.value,
      descriptionEn: node.descriptionEn.value,
      images: photos.slice(0, 8),
      image: photos[0] || "",
      source: node.source.value,
      status: node.status.value,
      featured: node.featured.checked,
      createdAt: current ? current.createdAt : new Date().toISOString()
    };
  }

  async function persist(list) {
    await Rewear.saveProducts(list);
    await paint();
  }

  async function paintProducts() {
    const query = ($("product-search").value || "").trim().toLowerCase();
    const items = Rewear.all().filter((item) => {
      if (!query) return true;
      return `${item.name} ${item.nameEn} ${item.color}`.toLowerCase().includes(query);
    });
    $("product-list").innerHTML = items.map((item) => `
      <article class="admin-item">
        <img src="${Rewear.esc(item.image || Rewear.placeholder)}" alt="">
        <div>
          <h3>${Rewear.esc(en() ? Rewear.titleOf(item) : item.name)}</h3>
          <p class="meta">${Rewear.esc(Rewear.wordOf(item.size))} · ${item.images ? item.images.length : 1} ${tx("صور", "photos")}</p>
          <div class="admin-line">
            <label>${tx("السعر", "Price")} <input class="price-input" type="number" min="1" data-price="${Rewear.esc(item.id)}" value="${item.price}"></label>
            <button class="btn light" type="button" data-edit="${Rewear.esc(item.id)}">${tx("تعديل", "Edit")}</button>
            <button class="btn light" type="button" data-sold="${Rewear.esc(item.id)}">${item.status === "sold" ? tx("إتاحة", "Mark available") : tx("مباعة", "Sold")}</button>
            <button class="btn light" type="button" data-hide="${Rewear.esc(item.id)}">${item.status === "hidden" ? tx("أظهر", "Show") : tx("أخفِ", "Hide")}</button>
            <button class="btn light danger" type="button" data-delete="${Rewear.esc(item.id)}">${tx("حذف", "Delete")}</button>
          </div>
        </div>
      </article>`).join("") || `<p class='empty'>${tx("لا توجد قطع.", "No pieces.")}</p>`;
  }

  function statusLabel(status) {
    const labels = {
      pending: tx("قيد المراجعة", "In review"),
      approved: tx("مقبولة", "Accepted"),
      rejected: tx("مرفوضة", "Declined"),
      new: tx("جديدة", "New")
    };
    return labels[status] || status;
  }

  function measureLine(item) {
    const m = item.measures || {};
    return [
      item.size ? `${tx("المقاس", "Size")} ${item.size}` : "",
      m.length ? `${tx("الطول", "Length")} ${m.length} ${tx("سم", "cm")}` : "",
      m.chest ? `${tx("الصدر", "Chest")} ${m.chest} ${tx("سم", "cm")}` : "",
      m.waist ? `${tx("الخصر", "Waist")} ${m.waist} ${tx("سم", "cm")}` : "",
      m.shoulder ? `${tx("الكتف", "Shoulder")} ${m.shoulder} ${tx("سم", "cm")}` : "",
      m.width ? `${tx("العرض", "Width")} ${m.width} ${tx("سم", "cm")}` : ""
    ].filter(Boolean).join(" · ");
  }

  async function paintRequests() {
    const items = await Rewear.listRequests();
    $("tab-requests").innerHTML = items.map((item) => {
      const photos = Array.isArray(item.images) ? item.images : [];
      const shots = photos.length
        ? `<div class="shots">${photos.map((src) => `<button type="button" class="shot receipt-open"><img src="${Rewear.esc(src)}" alt="${tx("صورة القطعة", "Piece photo")}"></button>`).join("")}</div>`
        : `<p class='notice'>${tx("لا توجد صور مع الطلب.", "No photos with this request.")}</p>`;
      return `
      <article class="admin-item">
        <div></div>
        <div>
          <h3>${Rewear.esc(item.title)}</h3>
          <p>${Rewear.esc(item.name)} · ${Rewear.esc(item.phone)} · ${Rewear.esc(item.city)} · ${statusLabel(item.status)}</p>
          <p>${Rewear.esc(measureLine(item))}${item.handover ? ` · ${Rewear.esc(item.handover)}` : ""}</p>
          <p>${Rewear.esc(item.description)}</p>
          ${shots}
          <div class="admin-line">
            <button class="btn light" type="button" data-req="${Rewear.esc(item.id)}" data-status="approved">${tx("قبول", "Accept")}</button>
            <button class="btn light" type="button" data-req="${Rewear.esc(item.id)}" data-status="rejected">${tx("رفض", "Decline")}</button>
            <button class="btn light danger" type="button" data-del-req="${Rewear.esc(item.id)}">${tx("حذف", "Delete")}</button>
          </div>
        </div>
      </article>`;
    }).join("") || `<p class='empty'>${tx("لا توجد طلبات بيع.", "No sell requests.")}</p>`;
    requests = items;
    showStudioAlert();
  }

  let orders = [];
  let requests = [];

  function prettyDate(value, lang) {
    const date = new Date(`${value}T12:00:00`);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleDateString(lang === "en" ? "en-GB" : "ar-EG", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric"
    });
  }

  function confirmMessage(order, date) {
    const when = prettyDate(date, order.lang);
    const name = String(order.customerName || "").trim();
    const pieces = (order.items || []).map((piece, index) => `${index + 1}. ${piece.name} — ${piece.price}`).join("\n");
    if (order.lang === "en") {
      return [
        name ? `Hello ${name},` : "Hello,",
        "",
        "Welcome to Hayella. Your payment is in, and the order is confirmed.",
        "We are preparing the piece, and it will be with you on the date below.",
        "",
        `Order: ${order.id}`,
        pieces,
        "",
        `Shipping: EGP ${order.shipping}`,
        `Total: EGP ${order.total}`,
        "",
        `Delivery: ${when}`,
        "",
        "If the date changes, we will message this number.",
        "Thank you for giving this piece a new story."
      ].join("\n");
    }
    return [
      name ? `أهلاً ${name}،` : "أهلاً،",
      "",
      "أهلاً بيك في هايلا. الدفع وصل، والطلب اتأكد.",
      "بنجهّز القطعة بهدوء، وهتوصلك في الموعد المكتوب تحت.",
      "",
      `رقم الطلب: ${order.id}`,
      pieces,
      "",
      `سعر الشحن: ${order.shipping} ج.م`,
      `الإجمالي: ${order.total} ج.م`,
      "",
      `موعد التسليم: ${when}`,
      "",
      "لو حصل تغيير في الموعد، هنكلمك على نفس الرقم.",
      "شكراً إنك اخترت قطعة من هايلا، ونتمنى لها حياة أجمل عندك."
    ].join("\n");
  }

  function phoneLink(item) {
    const hello = item.lang === "en"
      ? `Hello, this is Hayella about order ${item.id}`
      : `أهلاً، هايلا بخصوص الطلب ${item.id}`;
    const link = customerWa(item.phone, hello);
    const number = Rewear.esc(item.phone);
    return link ? `<a href="${Rewear.esc(link)}" target="_blank" rel="noopener">${number}</a>` : number;
  }

  function customerWa(phone, text) {
    let digits = String(phone || "").replace(/\D/g, "");
    if (digits.startsWith("01")) digits = `2${digits}`;
    if (!/^201[0125]\d{8}$/.test(digits)) return "";
    return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  }

  function orderSent(item) {
    return item.status === "sent";
  }

  function csvCell(value) {
    const text = String(value ?? "");
    const safe = /^[=+\-@]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  }

  function downloadCustomers() {
    if (!orders.length) {
      Rewear.toast(tx("لا توجد بيانات عملاء بعد", "No customer data yet"));
      return;
    }
    const header = en()
      ? ["Name", "Mobile", "Governorate", "Address", "Pieces", "Pieces price", "Shipping", "Total", "Order date", "Delivery date", "Message"]
      : ["الاسم", "الموبايل", "المحافظة", "العنوان", "القطع", "سعر القطع", "الشحن", "الإجمالي", "تاريخ الطلب", "موعد التسليم", "حالة الرسالة"];
    const rows = orders.map((item) => [
      item.customerName,
      item.phone,
      item.city,
      item.address || "",
      (item.items || []).map((piece) => piece.name).join(" | "),
      item.subtotal || item.total || 0,
      item.shipping || 0,
      item.total || 0,
      String(item.createdAt || "").slice(0, 10),
      item.deliveryDate || "",
      orderSent(item) ? tx("تم إرسال الرسالة", "Message sent") : tx("لم تُرسل الرسالة بعد", "Message not sent yet")
    ]);
    const body = [header, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
    const blob = new Blob([`\uFEFF${body}`], { type: "text/csv;charset=utf-8" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "hayella-customers.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  async function paintOrders() {
    const list = await Rewear.listOrders();
    orders = list.slice().sort((a, b) => Number(orderSent(a)) - Number(orderSent(b)));
    const cards = orders.map((item) => `
      <article class="panel order-card">
        <header class="order-head">
          <div>
            <h3>${Rewear.esc(item.customerName)}</h3>
            <p class="meta">${tx("موبايل العميل", "Customer mobile")}: ${phoneLink(item)} · ${Rewear.esc(en() && item.cityLabel ? item.cityLabel : Rewear.cityOf(item.city))}</p>
          </div>
          <span class="order-flag${orderSent(item) ? " is-sent" : ""}">${orderSent(item) ? tx("تم إرسال الرسالة", "Message sent") : tx("لم تُرسل الرسالة بعد", "Message not sent yet")}</span>
        </header>
        <dl class="order-money">
          <div><dt>${tx("سعر القطع", "Pieces")}</dt><dd>${Rewear.money(item.subtotal || item.total)}</dd></div>
          <div><dt>${tx("سعر الشحن", "Shipping")}</dt><dd>${Rewear.money(item.shipping || 0)}</dd></div>
          <div><dt>${tx("الإجمالي", "Total")}</dt><dd>${Rewear.money(item.total)}</dd></div>
        </dl>
        <p>${(item.items || []).map((piece) => Rewear.esc(piece.name)).join(" · ")}</p>
        ${item.receipt ? `<button type="button" class="receipt-open"><img class="receipt" src="${Rewear.esc(item.receipt)}" alt="${tx("إيصال الدفع", "Payment receipt")}"><span>${tx("افتح الإيصال", "Open the receipt")}</span></button>` : `<p class='notice'>${tx("لا يوجد إيصال.", "No receipt.")}</p>`}
        <div class="admin-line">
          <label>${tx("موعد التسليم", "Delivery date")} <input type="date" data-date value="${Rewear.esc(item.deliveryDate || "")}"></label>
          <button class="btn light" type="button" data-act="copy" data-id="${Rewear.esc(item.id)}">${tx("نسخ الرسالة", "Copy message")}</button>
          <button class="btn" type="button" data-act="wa" data-id="${Rewear.esc(item.id)}">${tx("واتساب", "WhatsApp")}</button>
          <button class="btn light" type="button" data-act="${orderSent(item) ? "unsent" : "sent"}" data-id="${Rewear.esc(item.id)}">${orderSent(item) ? tx("إلغاء التأكيد", "Mark unsent") : tx("تأكيد الإرسال", "Mark as sent")}</button>
          <button class="btn light danger" type="button" data-act="delete" data-id="${Rewear.esc(item.id)}">${tx("حذف الطلب", "Delete order")}</button>
        </div>
        <pre class="confirm-text" hidden></pre>
      </article>`).join("");
    $("tab-orders").innerHTML = `
      <div class="admin-line orders-tools">
        <button class="btn light" type="button" data-act="customers">${tx("تنزيل بيانات العملاء", "Download customer data")}</button>
        <p class="hint">${tx("ملف يضم الاسم ورقم الموبايل والعنوان والقطع. يبقى الإيصال مع الطلب ولا يُدرج في الملف.", "A file with the name, mobile, address, and pieces. The receipt stays on the order and is not in the file.")}</p>
      </div>
      ${cards || `<p class='empty'>${tx("لا توجد طلبات شراء.", "No orders.")}</p>`}`;
    showStudioAlert();
  }

  const noteGoneKey = "hayella.notify.gone";
  const noteSeenKey = "hayella.notify.seen";

  function noteSet(key) {
    try {
      const list = JSON.parse(localStorage.getItem(key) || "[]");
      return new Set(Array.isArray(list) ? list : []);
    } catch {
      return new Set();
    }
  }

  function saveNoteSet(key, set) {
    localStorage.setItem(key, JSON.stringify([...set].slice(-200)));
  }

  function noteId(kind, id) {
    return `${kind}:${id}`;
  }

  function currentNotes() {
    const gone = noteSet(noteGoneKey);
    return [
      ...orders.filter((item) => !orderSent(item) && !gone.has(noteId("order", item.id))).map((item) => ({
        id: noteId("order", item.id),
        tab: "orders",
        text: `${tx("طلب شراء", "Order")}: ${item.customerName} · ${item.phone}`
      })),
      ...requests.filter((item) => (!item.status || item.status === "pending") && !gone.has(noteId("request", item.id))).map((item) => ({
        id: noteId("request", item.id),
        tab: "requests",
        text: `${tx("طلب بيع", "Sell request")}: ${item.name} · ${item.phone}`
      }))
    ];
  }

  function markNotesSeen(items) {
    if (!items.length) return;
    const seen = noteSet(noteSeenKey);
    items.forEach((item) => seen.add(item.id));
    saveNoteSet(noteSeenKey, seen);
  }

  function dismissNotes(ids) {
    const gone = noteSet(noteGoneKey);
    ids.forEach((id) => gone.add(id));
    saveNoteSet(noteGoneKey, gone);
    showStudioAlert();
  }

  function showStudioAlert() {
    const items = currentNotes();
    const seen = noteSet(noteSeenKey);
    const unread = items.filter((item) => !seen.has(item.id)).length;
    const count = $("notify-count");
    const box = $("notify-panel");
    const button = $("notify-btn");
    if (button) button.setAttribute("aria-label", tx("الإشعارات", "Notifications"));
    if (count) {
      count.hidden = unread === 0;
      count.textContent = unread > 9 ? "9+" : String(unread);
    }
    const baseTitle = en() ? "Studio — HAYELLA" : "لوحة التحكم — HAYELLA";
    document.title = unread ? `(${unread}) ${baseTitle}` : baseTitle;
    if (!box) return;
    box.innerHTML = items.length
      ? `${items.slice(0, 12).map((item) => `<div class="note-row">
          <button type="button" class="note-item" data-open-tab="${item.tab}">${Rewear.esc(item.text)}</button>
          <button type="button" class="note-x" data-dismiss="${Rewear.esc(item.id)}">${tx("حذف", "Delete")}</button>
        </div>`).join("")}
        <button type="button" class="note-clear" data-dismiss-all>${tx("حذف الإشعارات", "Delete notifications")}</button>`
      : `<p class="hint">${tx("لا توجد إشعارات", "No notifications")}</p>`;
  }

  function fillCategorySelect(preferred) {
    const node = form().category;
    const current = preferred || node.value;
    const list = Rewear.categories();
    node.innerHTML = list.map((item) => `<option value="${Rewear.esc(item.id)}">${Rewear.esc(Rewear.categoryOf(item.id))}</option>`).join("");
    node.value = list.some((item) => item.id === current) ? current : (list[0] ? list[0].id : "");
    syncMeasures();
  }

  function catRow(item) {
    return `<div class="cat-row" data-id="${Rewear.esc(item.id)}">
      <label class="field"><span>${tx("الاسم بالعربي", "Arabic name")}</span><input data-ar maxlength="40" required value="${Rewear.esc(item.ar || "")}"></label>
      <label class="field"><span>${tx("الاسم بالإنجليزي", "English name")}</span><input data-en maxlength="40" value="${Rewear.esc(item.en || "")}"></label>
      <label class="field"><span>${tx("سطر في المتجر", "Shop line")}</span><input data-lead maxlength="160" value="${Rewear.esc(item.leadAr || "")}"></label>
      <label class="field"><span>${tx("السطر بالإنجليزي", "English line")}</span><input data-leaden maxlength="160" value="${Rewear.esc(item.leadEn || "")}"></label>
      <label class="check"><input data-show type="checkbox"${item.hidden ? "" : " checked"}> ${tx("يظهر", "Visible")}</label>
      <button class="btn light danger" type="button" data-cat-remove>${tx("حذف", "Delete")}</button>
    </div>`;
  }

  function paintCategories() {
    const box = $("cat-fields");
    if (!box || box.contains(document.activeElement)) return;
    box.innerHTML = Rewear.categories().map(catRow).join("");
  }

  function readCategories() {
    return [...$("cat-fields").querySelectorAll(".cat-row")].map((row) => ({
      id: row.getAttribute("data-id"),
      ar: row.querySelector("[data-ar]").value,
      en: row.querySelector("[data-en]").value,
      leadAr: row.querySelector("[data-lead]").value,
      leadEn: row.querySelector("[data-leaden]").value,
      hidden: !row.querySelector("[data-show]").checked
    }));
  }

  function paintShipping() {
    const box = $("ship-fields");
    if (!box || box.contains(document.activeElement)) return;
    const table = Rewear.shipping();
    box.innerHTML = Object.entries(table).map(([city, price]) => `
      <label class="field"><span>${Rewear.esc(Rewear.cityOf(city))}</span><input data-city="${Rewear.esc(city)}" type="number" min="0" max="5000" step="1" value="${price}"></label>`).join("");
  }

  async function paint() {
    const list = Rewear.all();
    $("stats").innerHTML = `
      <div class="stat"><b>${list.filter((item) => item.status === "available").length}</b><span>${tx("متاحة", "Available")}</span></div>
      <div class="stat"><b>${list.filter((item) => item.status === "sold").length}</b><span>${tx("مباعة", "Sold")}</span></div>
      <div class="stat"><b>${list.filter((item) => item.featured).length}</b><span>${tx("مختارات", "Edit")}</span></div>
      <div class="stat"><b>${tx(Rewear.mode() === "server" ? "على الجهاز" : "على المتصفح", Rewear.mode() === "server" ? "On this computer" : "On this browser")}</b><span>${tx("الحفظ", "Saving")}</span></div>`;
    const note = $("mode-note");
    note.textContent = Rewear.mode() === "server"
      ? tx("تُحفظ التعديلات في ملف المتجر على الجهاز.", "Edits are saved in the shop file on this computer.")
      : tx("الحفظ غير متصل بالملفات حالياً.", "Saving is not connected to the files right now.");
    const payInput = $("pay-number");
    if (payInput && document.activeElement !== payInput) payInput.value = Rewear.payNumber();
    const waInput = $("wa-number");
    if (waInput && document.activeElement !== waInput) waInput.value = Rewear.whatsappNumber();
    paintShipping();
    paintCategories();
    fillCategorySelect();
    const onServer = Rewear.mode() === "server";
    const passOffline = $("pass-offline");
    const passFields = $("pass-fields");
    if (passOffline) passOffline.hidden = onServer;
    if (passFields) passFields.hidden = !onServer;
    $("whatsapp-note").hidden = Rewear.hasWhatsapp();
    if (!Rewear.hasWhatsapp()) $("whatsapp-note").textContent = tx("رقم واتساب غير مضاف في الإعدادات، لذلك لا يمكن للعملاء فتح المحادثة.", "The WhatsApp number in Settings is still empty, so customers cannot open a chat.");
    await paintProducts();
    try { await paintRequests(); } catch { $("tab-requests").innerHTML = `<p class='notice'>${tx("طلبات البيع تحتاج إلى الاتصال بالخادم.", "Sell requests need the server.")}</p>`; }
    try { await paintOrders(); } catch { $("tab-orders").innerHTML = `<p class='notice'>${tx("طلبات الشراء تحتاج إلى الاتصال بالخادم.", "Orders need the server.")}</p>`; }
  }

  async function saveCurrent(next, resetForm) {
    const list = Rewear.all();
    const index = list.findIndex((item) => item.id === next.id);
    if (index >= 0) list[index] = next;
    else list.unshift(next);
    await persist(list);
    if (resetForm) fillForm(null);
    Rewear.toast(tx("تم الحفظ", "Saved"));
  }

  $("show-password").addEventListener("click", () => {
    const input = $("password");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    const label = $("show-password").querySelector("span");
    label.setAttribute("data-ar", show ? "إخفاء كلمة المرور" : "إظهار كلمة المرور");
    label.setAttribute("data-en", show ? "Hide password" : "Show password");
    label.textContent = en() ? label.getAttribute("data-en") : label.getAttribute("data-ar");
    const button = $("show-password");
    button.setAttribute("aria-pressed", show ? "true" : "false");
    const openEye = button.querySelector(".eye-open");
    const shutEye = button.querySelector(".eye-shut");
    if (openEye) openEye.hidden = show;
    if (shutEye) shutEye.hidden = !show;
    input.focus();
  });

  $("pass-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    if (Rewear.mode() !== "server") {
      Rewear.toast(tx("تغيير كلمة الدخول يحتاج إلى السيرفر.", "Changing the password needs the server."));
      return;
    }
    const current = $("pass-current").value;
    const next = $("pass-next").value;
    const again = $("pass-again").value;
    if (next.length < 8) {
      Rewear.toast(tx("الكلمة الجديدة 8 أحرف على الأقل.", "The new password needs at least 8 characters."));
      return;
    }
    if (next !== again) {
      Rewear.toast(tx("تأكيد الكلمة غير مطابق.", "The confirmation does not match."));
      return;
    }
    try {
      await Rewear.changePassword(current, next);
      sessionStorage.setItem("rewear.token", next);
      $("pass-form").reset();
      Rewear.toast(tx("تم تغيير كلمة الدخول.", "The password was changed."));
    } catch (error) {
      const message = error.message === "unauthorized"
        ? tx("الكلمة الحالية غير مطابقة.", "The current password does not match.")
        : error.message === "offline"
          ? tx("تغيير كلمة الدخول يحتاج إلى السيرفر.", "Changing the password needs the server.")
          : tx("تعذر تغيير كلمة الدخول.", "The password could not be changed.");
      Rewear.toast(message);
    }
  });
  $("login-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const password = $("password").value;
    let accepted = false;
    try {
      accepted = await Rewear.checkPassword(password);
    } catch {
      $("login-error").hidden = false;
      $("login-error").textContent = tx("تعذر التحقق من كلمة الدخول.", "The password could not be checked.");
      return;
    }
    if (!accepted) {
      $("login-error").hidden = false;
      $("login-error").textContent = tx("كلمة المرور غير مطابقة.", "The password does not match.");
      return;
    }
    sessionStorage.setItem("rewear.admin", "ok");
    sessionStorage.setItem("rewear.token", password);
    $("login-error").hidden = true;
    showDash(true);
    if (window.Notification && Notification.permission === "default") Notification.requestPermission().catch(() => {});
    await paint();
    startWatch();
  });

  form().addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!photos.length) {
      Rewear.toast(tx("أضف صورة واحدة على الأقل", "Add at least one photo"));
      return;
    }
    try {
      await saveCurrent(productFromForm(), true);
    } catch (error) {
      Rewear.toast(error.message === "unauthorized" ? tx("انتهت الجلسة. سجّلي الدخول مرة أخرى", "Sign in again") : tx("تعذر الحفظ", "It did not save"));
    }
  });

  $("cancel-edit").addEventListener("click", () => fillForm(null));
  form().category.addEventListener("change", syncMeasures);
  $("photo-files").addEventListener("change", async (event) => {
    const files = [...event.target.files].slice(0, 8 - photos.length);
    for (const file of files) {
      try {
        photos.push(await Rewear.fileToDataUrl(file));
      } catch {
        Rewear.toast(tx("تعذر تحميل الصورة", "A photo did not load"));
      }
    }
    event.target.value = "";
    photos = photos.slice(0, 8);
    renderShots();
  });
  $("shots").addEventListener("click", (event) => {
    const cover = event.target.closest("[data-cover]");
    const drop = event.target.closest("[data-drop]");
    if (cover) {
      const index = Number(cover.getAttribute("data-cover"));
      const [photo] = photos.splice(index, 1);
      photos.unshift(photo);
      renderShots();
    }
    if (drop) {
      photos.splice(Number(drop.getAttribute("data-drop")), 1);
      renderShots();
    }
  });
  $("cat-add").addEventListener("click", () => {
    const id = `c${Date.now().toString(36)}`;
    $("cat-fields").insertAdjacentHTML("beforeend", catRow({ id, ar: "", en: "", leadAr: "", leadEn: "", hidden: false }));
    const input = $("cat-fields").lastElementChild.querySelector("[data-ar]");
    if (input) input.focus();
  });
  $("cat-fields").addEventListener("click", (event) => {
    const button = event.target.closest("[data-cat-remove]");
    if (!button) return;
    const row = button.closest(".cat-row");
    const id = row.getAttribute("data-id");
    if ($("cat-fields").children.length < 2) {
      Rewear.toast(tx("أبقِ قسماً واحداً على الأقل", "Keep at least one category"));
      return;
    }
    if (Rewear.all().some((item) => item.category === id)) {
      Rewear.toast(tx("توجد قطع في هذا القسم. غيّري قسمها أو أخفي القسم", "Pieces still use this category. Move them, or hide it"));
      return;
    }
    row.remove();
  });
  $("cat-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const list = readCategories().filter((item) => item.ar.trim());
    if (!list.length) {
      Rewear.toast(tx("اكتب اسم قسم واحد على الأقل", "Write at least one category name"));
      return;
    }
    try {
      await Rewear.saveCategories(list);
      paintCategories();
      fillCategorySelect();
      Rewear.toast(tx("تم حفظ الأقسام", "Categories saved"));
    } catch (error) {
      Rewear.toast(error.message === "unauthorized" ? tx("انتهت الجلسة. سجّلي الدخول مرة أخرى", "Sign in again") : tx("تعذر الحفظ", "It did not save"));
    }
  });
  $("ship-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const table = {};
    $("ship-fields").querySelectorAll("[data-city]").forEach((input) => {
      table[input.getAttribute("data-city")] = input.value;
    });
    try {
      await Rewear.saveShipping(table);
      Rewear.toast(tx("تم حفظ أسعار الشحن", "Shipping prices saved"));
    } catch {
      Rewear.toast(tx("تعذر الحفظ", "It did not save"));
    }
  });
  function openReceipt(src) {
    const view = $("receipt-view");
    const image = $("receipt-full");
    if (!view || !image || !src) return;
    image.src = src;
    view.hidden = false;
  }

  function closeReceipt() {
    const view = $("receipt-view");
    if (!view) return;
    view.hidden = true;
    $("receipt-full").removeAttribute("src");
  }

  $("receipt-close").addEventListener("click", closeReceipt);
  $("receipt-view").addEventListener("click", (event) => {
    if (event.target.id === "receipt-view") closeReceipt();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeReceipt();
  });
  $("tab-orders").addEventListener("click", async (event) => {
    const opener = event.target.closest(".receipt-open");
    if (opener) {
      const image = opener.querySelector("img");
      if (image) openReceipt(image.getAttribute("src"));
      return;
    }
    const button = event.target.closest("[data-act]");
    if (!button) return;
    const act = button.getAttribute("data-act");
    if (act === "customers") {
      downloadCustomers();
      return;
    }
    const order = orders.find((item) => item.id === button.getAttribute("data-id"));
    if (act === "sent" || act === "unsent") {
      if (!order) return;
      try {
        await Rewear.setOrderStatus(order.id, act === "sent" ? "sent" : "new");
        await paintOrders();
        Rewear.toast(act === "sent" ? tx("تم تسجيل إرسال الرسالة", "Marked as sent") : tx("أُلغي تأكيد الإرسال", "Marked as not sent"));
      } catch {
        Rewear.toast(tx("تعذر حفظ الحالة", "The status did not save"));
      }
      return;
    }
    if (act === "delete") {
      if (!order || !window.confirm(tx("حذف طلب الشراء؟ سيُحذف الإيصال معه.", "Delete this order? The receipt goes with it."))) return;
      try {
        await Rewear.deleteOrder(order.id);
        await paintOrders();
        Rewear.toast(tx("تم حذف الطلب", "Order deleted"));
      } catch {
        Rewear.toast(tx("تعذر الحذف", "It did not delete"));
      }
      return;
    }
    const card = button.closest("article");
    const date = card.querySelector("[data-date]").value;
    if (!order || !date) {
      Rewear.toast(tx("اختار موعد التسليم", "Choose a delivery date"));
      return;
    }
    const text = confirmMessage(order, date);
    const box = card.querySelector(".confirm-text");
    box.hidden = false;
    box.textContent = text;
    try {
      await fetch("/api/orders/delivery", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Admin-Token": sessionStorage.getItem("rewear.token") || "" },
        body: JSON.stringify({ id: order.id, deliveryDate: date })
      });
    } catch { /* النسخ يفضل متاح حتى لو الحفظ تأخر */ }
    if (act === "wa") {
      const link = customerWa(order.phone, text);
      if (!link) {
        Rewear.toast(tx("رقم الموبايل غير صالح لواتساب", "This mobile cannot open WhatsApp"));
        return;
      }
      window.open(link, "_blank", "noopener");
      try {
        await Rewear.setOrderStatus(order.id, "sent");
        await paintOrders();
      } catch { /* الحالة تتعلم يدوي لو الحفظ تأخر */ }
    }
    try {
      await navigator.clipboard.writeText(text);
      Rewear.toast(act === "wa" ? tx("فُتحت رسالة واتساب وسُجّل إرسالها", "WhatsApp opened, and the message is marked sent") : tx("تم نسخ الرسالة", "Message copied"));
    } catch {
      Rewear.toast(act === "wa" ? tx("فُتح واتساب. انسخي الرسالة من المربع عند الحاجة", "WhatsApp opened. Copy the message from the box if you need it") : tx("انسخي الرسالة من المربع", "Copy the message from the box"));
    }
  });
  $("wa-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const saved = await Rewear.saveWhatsapp($("wa-number").value);
      $("wa-number").value = saved;
      $("whatsapp-note").hidden = true;
      Rewear.toast(tx("تم حفظ رقم واتساب", "WhatsApp number saved"));
    } catch (error) {
      Rewear.toast(error.message === "bad" ? tx("اكتب رقم موبايل مصري من 11 رقم", "Write an 11-digit Egyptian mobile") : error.message === "unauthorized" ? tx("انتهت الجلسة. سجّلي الدخول مرة أخرى", "Sign in again") : tx("تعذر الحفظ", "It did not save"));
    }
  });
  $("pay-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      const saved = await Rewear.savePayNumber($("pay-number").value);
      $("pay-number").value = saved;
      Rewear.toast(tx("تم حفظ رقم التحويل", "Transfer number saved"));
    } catch (error) {
      Rewear.toast(error.message === "bad" ? tx("اكتب رقم موبايل مصري من 11 رقم", "Write an 11-digit Egyptian mobile") : tx("تعذر الحفظ", "It did not save"));
    }
  });
  $("product-list").addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit]");
    const sold = event.target.closest("[data-sold]");
    const hide = event.target.closest("[data-hide]");
    const remove = event.target.closest("[data-delete]");
    const id = (edit || sold || hide || remove || {}).getAttribute?.((edit && "data-edit") || (sold && "data-sold") || (hide && "data-hide") || "data-delete");
    if (!id) return;
    if (remove) {
      if (!window.confirm(tx("حذف هذه القطعة من المتجر؟", "Delete this piece from the shop?"))) return;
      try {
        await persist(Rewear.all().filter((item) => item.id !== id));
        Rewear.toast(tx("تم الحذف", "Deleted"));
      } catch {
        Rewear.toast(tx("تعذر الحذف", "It did not delete"));
      }
      return;
    }
    const product = Rewear.getProduct(id);
    if (!product) return;
    if (edit) {
      fillForm(product);
      return;
    }
    const next = { ...product, measures: { ...product.measures }, images: (product.images || []).slice() };
    if (sold) next.status = product.status === "sold" ? "available" : "sold";
    if (hide) next.status = product.status === "hidden" ? "available" : "hidden";
    try { await saveCurrent(next, false); } catch { Rewear.toast(tx("تعذر الحفظ", "It did not save")); }
  });
  $("product-list").addEventListener("change", async (event) => {
    const input = event.target.closest("[data-price]");
    if (!input) return;
    const product = Rewear.getProduct(input.getAttribute("data-price"));
    const price = Math.round(Number(input.value) || 0);
    if (!product || price <= 0) return;
    try {
      await saveCurrent({ ...product, price, measures: { ...product.measures }, images: (product.images || []).slice() }, false);
    } catch {
      Rewear.toast(tx("تعذر حفظ السعر", "The price did not save"));
    }
  });
  $("product-search").addEventListener("input", () => { paintProducts(); });
  document.addEventListener("click", (event) => {
    const bell = event.target.closest("#notify-btn");
    if (bell) {
      event.stopPropagation();
      const panel = $("notify-panel");
      if (!panel) return;
      const open = panel.hidden;
      panel.hidden = !open;
      bell.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        markNotesSeen(currentNotes());
        showStudioAlert();
      }
      return;
    }
    const dismissOne = event.target.closest("#notify-panel [data-dismiss]");
    if (dismissOne) {
      event.stopPropagation();
      dismissNotes([dismissOne.getAttribute("data-dismiss")]);
      return;
    }
    const dismissAll = event.target.closest("#notify-panel [data-dismiss-all]");
    if (dismissAll) {
      event.stopPropagation();
      dismissNotes(currentNotes().map((item) => item.id));
      return;
    }
    const note = event.target.closest("#notify-panel [data-open-tab]");
    if (note) {
      const tab = document.querySelector(`.tabs [data-tab="${note.getAttribute("data-open-tab")}"]`);
      if (tab) tab.click();
      closeNotify();
      return;
    }
    if (event.target.closest(".notify")) return;
    closeNotify();
  });
  document.querySelector(".tabs").addEventListener("click", (event) => {
    const button = event.target.closest("[data-tab]");
    if (!button) return;
    document.querySelectorAll(".tabs button").forEach((item) => item.classList.toggle("active", item === button));
    ["products", "requests", "orders", "settings"].forEach((name) => {
      $(`tab-${name}`).hidden = button.getAttribute("data-tab") !== name;
    });
  });
  $("tab-requests").addEventListener("click", async (event) => {
    const opener = event.target.closest(".receipt-open");
    if (opener) {
      const image = opener.querySelector("img");
      if (image) openReceipt(image.getAttribute("src"));
      return;
    }
    const remove = event.target.closest("[data-del-req]");
    if (remove) {
      const id = remove.getAttribute("data-del-req");
      if (!window.confirm(tx("حذف طلب البيع؟", "Delete this sell request?"))) return;
      try {
        await Rewear.deleteRequest(id);
        await paintRequests();
        Rewear.toast(tx("تم حذف الطلب", "Request deleted"));
      } catch {
        Rewear.toast(tx("تعذر الحذف", "It did not delete"));
      }
      return;
    }
    const button = event.target.closest("[data-req]");
    if (!button) return;
    try {
      await Rewear.setRequestStatus(button.getAttribute("data-req"), button.getAttribute("data-status"));
      await paintRequests();
    } catch {
      Rewear.toast(tx("هذا التحديث يحتاج إلى الخادم", "This update needs the server"));
    }
  });
  $("logout-btn").addEventListener("click", () => {
    sessionStorage.removeItem("rewear.admin");
    sessionStorage.removeItem("rewear.token");
    showDash(false);
  });
  $("export-btn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify({ products: Rewear.all() }, null, 2)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "hayella-catalog.json";
    link.click();
    URL.revokeObjectURL(link.href);
  });
  $("import-file").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      const products = Array.isArray(data.products) ? data.products : data;
      await persist(products);
      Rewear.toast(tx("تم استيراد الملف", "File imported"));
    } catch {
      Rewear.toast(tx("الملف غير صالح", "This file is not valid"));
    }
    event.target.value = "";
  });
  $("reset-btn").addEventListener("click", async () => {
    if (!confirm(tx("استعادة العينات ومسح تعديلات القطع؟", "Restore the samples and clear piece edits?"))) return;
    try { await persist(Rewear.seed()); } catch { Rewear.toast(tx("تعذرت الاستعادة", "Restore did not finish")); }
  });

  applyChrome();
  window.addEventListener("hayella:lang", () => {
    applyChrome();
    if ($("form-title")) $("form-title").textContent = editing ? tx("تعديل القطعة", "Edit piece") : tx("إضافة قطعة", "Add a piece");
    renderShots();
    if (authed()) paint();
  });

  const seen = { orders: new Set(), requests: new Set(), ready: false };

  function alertAdmin(title, body) {
    Rewear.toast(title);
    if (!window.Notification || Notification.permission !== "granted") return;
    try { new Notification(title, { body }); } catch { /* المتصفح رفض الإشعار */ }
  }

  async function watchNew() {
    if (!authed()) return;
    let orders = null;
    let requests = null;
    try { orders = await Rewear.listOrders(); } catch { orders = null; }
    try { requests = await Rewear.listRequests(); } catch { requests = null; }
    if (!seen.ready) {
      (orders || []).forEach((item) => seen.orders.add(item.id));
      (requests || []).forEach((item) => seen.requests.add(item.id));
      seen.ready = true;
      return;
    }
    const freshOrders = (orders || []).filter((item) => !seen.orders.has(item.id));
    const freshRequests = (requests || []).filter((item) => !seen.requests.has(item.id));
    freshOrders.forEach((item) => seen.orders.add(item.id));
    freshRequests.forEach((item) => seen.requests.add(item.id));
    if (freshOrders.length) {
      alertAdmin(
        tx("طلب شراء جديد", "New order"),
        freshOrders.map((item) => `${item.customerName} · ${item.phone}`).join("\n")
      );
      try { await paintOrders(); } catch { /* اللوحة تتحدث في الجولة الجاية */ }
    }
    if (freshRequests.length) {
      alertAdmin(
        tx("طلب بيع جديد", "New sell request"),
        freshRequests.map((item) => `${item.name} · ${item.phone}`).join("\n")
      );
      try { await paintRequests(); } catch { /* اللوحة تتحدث في الجولة الجاية */ }
    }
  }

  let watching = false;

  function startWatch() {
    seen.ready = false;
    watchNew();
    if (watching) return;
    watching = true;
    setInterval(watchNew, 20000);
  }

  Rewear.ready.then(async () => {
    syncMeasures();
    applyChrome();
    if (!authed()) return;
    showDash(true);
    await paint();
    startWatch();
  });
})();
