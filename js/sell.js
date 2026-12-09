(function () {
  const form = document.getElementById("sell-form");
  const city = document.getElementById("sell-city");
  const photos = [];
  city.addEventListener("change", () => {
    const other = city.value === "أخرى";
    document.getElementById("sell-city-other-wrap").hidden = !other;
    document.getElementById("sell-city-other").required = other;
  });

  function tr(key, fallback) {
    return window.HayellaLang ? HayellaLang.t(key) : fallback;
  }

  function modeOf(category) {
    if (category === "shoes") return "shoes";
    if (category === "bags") return "bags";
    if (category === "accessories") return "accessories";
    return "clothes";
  }

  function setField(id, visible, required) {
    const wrap = document.getElementById(id);
    if (!wrap) return;
    wrap.hidden = !visible;
    const input = wrap.querySelector("input");
    if (input) input.required = Boolean(visible && required);
  }

  function syncMeasures() {
    const category = form.querySelector("[name=category]").value;
    const mode = modeOf(category);
    const size = form.querySelector("[name=size]");
    const guide = document.getElementById("measure-guide");
    const clothes = mode === "clothes";
    setField("len-wrap", clothes || mode === "bags" || mode === "accessories", clothes || mode === "bags");
    setField("chest-wrap", clothes, clothes);
    setField("waist-wrap", clothes, clothes);
    setField("shoulder-wrap", clothes, clothes);
    setField("width-wrap", mode === "bags", mode === "bags");
    if (mode === "shoes") size.placeholder = "38";
    else if (mode === "bags" || mode === "accessories") size.placeholder = tr("optional", "اختياري");
    else size.placeholder = tr("sizePh", "M أو 38");
    size.required = mode === "clothes" || mode === "shoes";
    const key = { clothes: "measureClothes", shoes: "measureShoes", bags: "measureBags", accessories: "measureAccessories" }[mode];
    if (guide) guide.textContent = tr(key, "");
  }

  function cm(value) {
    const text = String(value || "").trim().replace(",", ".");
    return /^\d{1,3}(\.\d)?$/.test(text) ? text : "";
  }

  function renderShots() {
    const box = document.getElementById("sell-shots");
    box.innerHTML = photos.map((src, index) => `
      <div class="shot">
        <img src="${Rewear.esc(src)}" alt="">
        <button type="button" data-drop="${index}">${tr("remove", "إزالة")}</button>
      </div>`).join("");
  }

  function textOf(request) {
    const english = window.HayellaLang && HayellaLang.get() === "en";
    const m = request.measures || {};
    const unit = english ? "cm" : "سم";
    const lines = [
      m.length ? `${english ? "Length" : "الطول"}: ${m.length} ${unit}` : "",
      m.chest ? `${english ? "Chest" : "الصدر"}: ${m.chest} ${unit}` : "",
      m.waist ? `${english ? "Waist" : "الخصر"}: ${m.waist} ${unit}` : "",
      m.shoulder ? `${english ? "Shoulder" : "الكتف"}: ${m.shoulder} ${unit}` : "",
      m.width ? `${english ? "Width" : "العرض"}: ${m.width} ${unit}` : ""
    ].filter(Boolean);
    const hand = {
      "أوصلها لهايلا بنفسي": "I will bring it to Hayella",
      "أشحنها لهايلا": "I will ship it to Hayella",
      "نتفق على موعد الاستلام": "We will agree a pickup time"
    };
    const washed = request.washed === "نعم" ? (english ? "Yes" : "نعم") : (english ? "No" : "لا");
    if (english) {
      return [
        "Consignment request — HAYELLA",
        `Name: ${request.name}`,
        `Mobile: ${request.phone}`,
        `Governorate: ${Rewear.cityOf(request.city)}`,
        request.instagram ? `Instagram: @${request.instagram}` : "",
        `Piece: ${request.title}`,
        `Type: ${Rewear.categoryOf(request.category) || request.category}`,
        `Size: ${request.size || "—"}`,
        ...lines,
        `Condition: ${Rewear.conditionOf(request.condition)}`,
        request.price ? `Suggested price: EGP ${request.price}` : "Suggested price: not given",
        `Washed: ${washed}`,
        `Handover: ${hand[request.handover] || request.handover}`,
        `Photos: ${request.images.length} uploaded with the request`,
        "",
        request.description
      ].filter(Boolean).join("\n");
    }
    return [
      "طلب بيع بالعمولة — HAYELLA",
      `الاسم: ${request.name}`,
      `الموبايل: ${request.phone}`,
      `المحافظة: ${request.city}`,
      request.instagram ? `إنستغرام: @${request.instagram}` : "",
      `القطعة: ${request.title}`,
      `النوع: ${Rewear.categoryOf(request.category) || request.category}`,
      `المقاس: ${request.size || "—"}`,
      ...lines,
      `الحالة: ${request.condition}`,
      request.price ? `السعر المقترح: ${request.price} ج.م` : "السعر المقترح: لم يُذكر",
      `متغسلة: ${washed}`,
      `الاستلام: ${request.handover}`,
      `الصور: ${request.images.length} صور مرفوعة مع الطلب`,
      "",
      request.description
    ].filter(Boolean).join("\n");
  }

  function fillSellCategories() {
    const select = form.querySelector("[name=category]");
    if (!select || !window.Rewear) return;
    const current = select.value;
    const list = Rewear.categories().filter((item) => !item.hidden);
    select.innerHTML = list.map((item) => `<option value="${Rewear.esc(item.id)}">${Rewear.esc(Rewear.categoryOf(item.id))}</option>`).join("");
    if (list.some((item) => item.id === current)) select.value = current;
    syncMeasures();
  }

  Rewear.ready.then(() => {
    fillSellCategories();
    window.addEventListener("hayella:lang", () => {
      fillSellCategories();
      renderShots();
    });
  });

  form.querySelector("[name=category]").addEventListener("change", syncMeasures);
  document.getElementById("sell-photos").addEventListener("change", async (event) => {
    const files = [...event.target.files].slice(0, 6 - photos.length);
    for (const file of files) {
      try {
        photos.push(await Rewear.fileToDataUrl(file));
      } catch {
        Rewear.toast(tr("photoFail", "صورة ما تحملتش"));
      }
    }
    event.target.value = "";
    if (photos.length > 6) photos.length = 6;
    renderShots();
  });
  document.getElementById("sell-shots").addEventListener("click", (event) => {
    const drop = event.target.closest("[data-drop]");
    if (!drop) return;
    photos.splice(Number(drop.getAttribute("data-drop")), 1);
    renderShots();
  });

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const error = document.getElementById("sell-error");
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    let cityName = String(data.get("city") || "").trim();
    if (cityName === "أخرى") cityName = String(data.get("cityOther") || "").trim();
    const title = String(data.get("title") || "").trim();
    const washed = String(data.get("washed") || "");
    const handover = String(data.get("handover") || "");
    const description = String(data.get("description") || "").trim();
    const category = String(data.get("category") || "clothes");
    const mode = modeOf(category);
    const measures = {
      length: cm(data.get("length")),
      chest: cm(data.get("chest")),
      waist: cm(data.get("waist")),
      shoulder: cm(data.get("shoulder")),
      width: cm(data.get("width"))
    };
    const fail = (key, fallback) => {
      error.hidden = false;
      error.textContent = tr(key, fallback);
    };
    if (!name || !Rewear.validPhone(phone) || !cityName || !title || !handover || !description) {
      fail("sellErr", "كمّل الاسم، وموبايل مصري صحيح، والمحافظة، وبيانات القطعة.");
      return;
    }
    if (washed !== "نعم") {
      fail("sellWash", "اغسل القطعة الأول، وبعدين ابعت الطلب.");
      return;
    }
    if (photos.length < 3) {
      fail("sellPhotosErr", "ارفع 3 صور على الأقل.");
      return;
    }
    const clothesOk = measures.length && measures.chest && measures.waist && measures.shoulder;
    const bagsOk = measures.length && measures.width;
    const shoeText = String(data.get("size") || "").trim().replace(",", ".");
    const shoeNumber = Number(shoeText);
    const shoesOk = shoeNumber >= 35 && shoeNumber <= 42 ? shoeText : "";
    if ((mode === "clothes" && !clothesOk) || (mode === "bags" && !bagsOk) || (mode === "shoes" && !shoesOk) || (mode === "accessories" && !measures.length && !shoesOk)) {
      fail("sellMeasureErr", "كمّل المقاسات المطلوبة بالسم.");
      return;
    }
    error.hidden = true;
    const request = {
      id: Rewear.uid("req"),
      name,
      phone,
      city: cityName,
      instagram: String(data.get("instagram") || "").replace(/^@/, "").trim(),
      title,
      category,
      size: String(data.get("size") || "").trim(),
      condition: String(data.get("condition") || ""),
      price: Number(data.get("price")) || "",
      washed,
      handover,
      description,
      measures,
      images: photos.slice(0, 6)
    };
    const text = textOf(request);
    const link = Rewear.waLink(text);
    if (link) window.open(link, "_blank", "noopener");
    let saved = true;
    try { await Rewear.addRequest(request); } catch { saved = false; }
    document.getElementById("sell-form-wrap").hidden = true;
    const done = document.getElementById("sell-done");
    done.hidden = false;
    document.getElementById("sell-text").textContent = text;
    document.getElementById("sell-done-note").textContent = saved ? tr("sellDoneNote") : tr("sellFailNote");
    const anchor = document.getElementById("sell-wa");
    if (link) {
      anchor.hidden = false;
      anchor.href = link;
    }
    document.getElementById("sell-copy").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(text);
        Rewear.toast(tr("copied", "الرسالة اتنسخت"));
      } catch {
        Rewear.toast(tr("copyFail", "انسخ الرسالة من المربع"));
      }
    });
  });
})();
