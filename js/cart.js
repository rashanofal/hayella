(function () {
  const cities = [
    ["القاهرة", "cityCai"],
    ["الجيزة", "cityGiz"],
    ["الإسكندرية", "cityAlx"],
    ["الدقهلية", "cityDak"],
    ["الشرقية", "cityShr"],
    ["الغربية", "cityGhr"],
    ["أخرى", "cityOther"]
  ];
  let draft = null;

  function tr(key) {
    return window.HayellaLang ? HayellaLang.t(key) : key;
  }

  function en() {
    return window.HayellaLang && HayellaLang.get() === "en";
  }

  function rows() {
    return Rewear.getCart().map((item) => ({ id: item.id, product: Rewear.getProduct(item.id) }));
  }

  function message(order) {
    const pay = Rewear.payNumber();
    const lines = en()
      ? ["New order from HAYELLA", `Order: ${order.id}`, ""]
      : ["طلب جديد من موقع HAYELLA", `رقم الطلب: ${order.id}`, ""];
    order.items.forEach((item, index) => {
      lines.push(`${index + 1}. ${item.name}`);
      lines.push(en()
        ? `Size: ${item.size} · Condition: ${item.condition}`
        : `المقاس: ${item.size} · الحالة: ${item.condition}`);
      lines.push(en() ? `Price: ${item.price} EGP` : `السعر: ${item.price} ج.م`);
    });
    lines.push("");
    lines.push(en() ? `Total: ${order.total} EGP` : `الإجمالي: ${order.total} ج.م`);
    lines.push(en()
      ? `Transfer by InstaPay or Vodafone Cash to ${pay}`
      : `التحويل بإنستا باي أو فودافون كاش على ${pay}`);
    lines.push(en() ? "Shipping is agreed by governorate." : "الشحن يتفق عليه حسب المحافظة.");
    lines.push("");
    lines.push(en() ? `Name: ${order.customerName}` : `الاسم: ${order.customerName}`);
    lines.push(en() ? `Mobile: ${order.phone}` : `الموبايل: ${order.phone}`);
    lines.push(en() ? `Governorate: ${order.cityLabel || order.city}` : `المحافظة: ${order.city}`);
    lines.push(en() ? `Address: ${order.address || "—"}` : `العنوان: ${order.address || "—"}`);
    lines.push(en() ? `Note: ${order.note || "—"}` : `ملاحظة: ${order.note || "—"}`);
    return lines.join("\n");
  }

  function render() {
    const app = document.getElementById("cart-app");
    const items = rows();
    if (!items.length) {
      app.innerHTML = `<div class="empty"><p>${tr("emptyCart")}</p><a class="btn" href="shop.html">${tr("shopCta")}</a></div>`;
      return;
    }
    const available = items.filter((item) => item.product && item.product.status === "available");
    const itemsTotal = available.reduce((sum, item) => sum + item.product.price, 0);
    app.innerHTML = `
      <div class="cart-layout">
        <div>
          ${items.map((item) => {
            if (!item.product) {
              return `<article class="cart-row"><div></div><div><h3>${tr("gone")}</h3><button class="remove" type="button" data-remove="${Rewear.esc(item.id)}">${tr("remove")}</button></div><div></div></article>`;
            }
            const gone = item.product.status !== "available";
            return `<article class="cart-row">
              <img src="${Rewear.esc(item.product.image || Rewear.placeholder)}" alt="">
              <div>
                <h3><a href="product.html?id=${encodeURIComponent(item.product.id)}">${Rewear.esc(Rewear.titleOf(item.product))}</a></h3>
                <p class="meta">${tr("sizeWord")} ${Rewear.esc(Rewear.wordOf(item.product.size))} · ${Rewear.esc(Rewear.conditionOf(item.product.condition))}${gone ? ` · ${tr("notAvail")}` : ""}</p>
                <button class="remove" type="button" data-remove="${Rewear.esc(item.product.id)}">${tr("remove")}</button>
              </div>
              <strong>${gone ? "" : Rewear.money(item.product.price)}</strong>
            </article>`;
          }).join("")}
        </div>
        <form class="checkout" id="checkout">
          <h2>${tr("checkout")}</h2>
          <div class="pay-box">
            <p>${tr("payBox")}</p>
            <strong class="pay-number">${Rewear.esc(Rewear.payNumber())}</strong>
            <p class="hint">${tr("payMethods")}</p>
          </div>
          <p class="form-error" id="cart-error" hidden></p>
          <div class="form-grid">
            <label class="field span-2"><span>${tr("name")}</span><input name="name" required maxlength="80" autocomplete="name"></label>
            <label class="field span-2"><span>${tr("phone")}</span><input name="phone" required inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx"></label>
            <label class="field span-2"><span>${tr("city")}</span>
              <select name="city" id="cart-city" required>
                <option value="">${tr("choose")}</option>
                ${cities.map(([value, key]) => `<option value="${value}">${tr(key)}</option>`).join("")}
              </select>
            </label>
            <label class="field span-2" id="cart-city-other-wrap" hidden><span>${tr("cityName")}</span><input name="cityOther" id="cart-city-other"></label>
            <label class="field span-2"><span>${tr("address")}</span><input name="address" maxlength="200" autocomplete="street-address"></label>
            <label class="field span-2"><span>${tr("note")}</span><textarea name="note" maxlength="400" placeholder="${Rewear.esc(tr("notePh"))}"></textarea></label>
            <label class="field span-2"><span>${tr("receipt")}</span><input id="receipt" name="receipt" type="file" accept="image/*" required></label>
          </div>
          <p class="hint">${tr("receiptHint")}</p>
          <p class="total"><span>${tr("itemsTotal")}</span><strong>${Rewear.money(itemsTotal)}</strong></p>
          <p class="total"><span>${tr("shipLabel")}</span><strong id="ship-amount">—</strong></p>
          <p class="total"><span>${tr("grandTotal")}</span><strong id="grand-amount">—</strong></p>
          <p class="hint">${tr("shipHint")}</p>
          <button class="btn" type="submit" ${available.length ? "" : "disabled"}>${tr("sendReceipt")}</button>
        </form>
      </div>
      <section id="order-ready" class="success-box" hidden style="margin:1rem 0 2rem">
        <h2>${tr("sentTitle")}</h2>
        <p>${tr("sentText")}</p>
        <p class="meta" id="order-ready-id"></p>
        <div class="form-actions">
          <a class="btn" id="order-wa" href="#" target="_blank" rel="noopener" hidden>${tr("openWa")}</a>
          <a class="btn light" href="shop.html">${tr("keep")}</a>
        </div>
      </section>`;

    app.querySelectorAll("[data-remove]").forEach((button) => {
      button.addEventListener("click", () => {
        Rewear.removeFromCart(button.getAttribute("data-remove"));
        render();
      });
    });
    const city = document.getElementById("cart-city");
    const refreshTotals = () => {
      const chosen = city.value;
      const shipNode = document.getElementById("ship-amount");
      const grandNode = document.getElementById("grand-amount");
      if (!chosen) {
        shipNode.textContent = "—";
        grandNode.textContent = "—";
        return;
      }
      const ship = Rewear.shippingFor(chosen);
      shipNode.textContent = Rewear.money(ship);
      grandNode.textContent = Rewear.money(itemsTotal + ship);
    };
    city.addEventListener("change", () => {
      const other = city.value === "أخرى";
      document.getElementById("cart-city-other-wrap").hidden = !other;
      document.getElementById("cart-city-other").required = other;
      refreshTotals();
    });
    refreshTotals();
    document.getElementById("checkout").addEventListener("submit", onSubmit);
    if (draft && document.getElementById("checkout")) {
      const form = document.getElementById("checkout");
      Object.entries(draft).forEach(([key, value]) => {
        const field = form.elements[key];
        if (field && field.type !== "file") field.value = value;
      });
      const other = form.city && form.city.value === "أخرى";
      document.getElementById("cart-city-other-wrap").hidden = !other;
      document.getElementById("cart-city-other").required = other;
      refreshTotals();
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    const error = document.getElementById("cart-error");
    const notice = Rewear.hasWhatsapp() ? window.open("", "_blank") : null;
    const stop = (text) => {
      if (notice && !notice.closed) notice.close();
      error.hidden = false;
      error.textContent = text;
    };
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    const phone = String(data.get("phone") || "").trim();
    let city = String(data.get("city") || "").trim();
    const cityKey = city;
    const cityLabel = city === "أخرى"
      ? String(data.get("cityOther") || "").trim()
      : (document.getElementById("cart-city").selectedOptions[0] || {}).textContent || city;
    if (city === "أخرى") city = cityLabel;
    const file = document.getElementById("receipt").files[0];
    if (!name || !Rewear.validPhone(phone) || !city) {
      stop(tr("cartErr"));
      return;
    }
    if (!file) {
      stop(tr("receiptNeed"));
      return;
    }
    const available = rows().filter((item) => item.product && item.product.status === "available");
    if (!available.length) {
      stop(tr("noCart"));
      return;
    }
    let receipt = "";
    try {
      receipt = await Rewear.fileToDataUrl(file);
    } catch {
      stop(tr("receiptNeed"));
      return;
    }
    error.hidden = true;
    const subtotal = available.reduce((sum, item) => sum + item.product.price, 0);
    const shipping = Rewear.shippingFor(cityKey);
    const order = {
      id: Rewear.uid("ord"),
      customerName: name,
      phone,
      city,
      cityLabel,
      address: String(data.get("address") || "").trim(),
      note: Rewear.cleanNote(data.get("note")),
      items: available.map((item) => ({
        id: item.product.id,
        name: Rewear.titleOf(item.product),
        size: Rewear.wordOf(item.product.size),
        condition: Rewear.conditionOf(item.product.condition),
        price: item.product.price,
        qty: 1
      })),
      subtotal,
      shipping,
      total: subtotal + shipping,
      receipt,
      lang: en() ? "en" : "ar"
    };
    try {
      await Rewear.addOrder(order);
    } catch {
      stop(tr("receiptNeed"));
      return;
    }
    const link = Rewear.waLink(message(order));
    if (notice && link) notice.location.href = link;
    else if (notice && !notice.closed) notice.close();
    Rewear.clearCart();
    document.getElementById("cart-app").querySelector(".cart-layout")?.remove();
    const readyId = document.getElementById("order-ready-id");
    const readyWa = document.getElementById("order-wa");
    if (readyId) readyId.textContent = `${tr("orderNo")}: ${order.id}`;
    if (readyWa && link) {
      readyWa.hidden = false;
      readyWa.href = link;
    }
    document.getElementById("order-ready").hidden = false;
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      Rewear.toast(tr("copied"));
    } catch {
      Rewear.toast(tr("copyFail"));
    }
  }

  Rewear.ready.then(render);
  window.addEventListener("hayella:lang", () => {
    const form = document.getElementById("checkout");
    if (form) {
      draft = {};
      new FormData(form).forEach((value, key) => { draft[key] = value; });
    }
    render();
  });
})();
