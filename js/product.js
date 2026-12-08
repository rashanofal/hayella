(function () {
  function tr(key, fallback) {
    return window.HayellaLang ? HayellaLang.t(key) : fallback;
  }

  function line(label, value) {
    if (!value) return "";
    return `<dt>${label}</dt><dd>${Rewear.esc(value)}</dd>`;
  }

  function unit(value, suffix) {
    return value ? `${value} ${suffix}` : "";
  }

  function renderMissing() {
    document.querySelector("main").innerHTML = `
      <div class="empty">
        <h1>${tr("missingTitle", "القطعة مش موجودة")}</h1>
        <p>${tr("missingText", "ممكن تكون اتباعت أو اتشالت من المتجر.")}</p>
        <a class="btn" href="shop.html">${tr("backShop", "الرجوع للمتجر")}</a>
      </div>`;
  }

  function render() {
    const params = new URLSearchParams(location.search);
    const product = Rewear.getProduct(params.get("id"));
    const preview = params.get("preview") === "1" && sessionStorage.getItem("rewear.admin") === "ok";
    if (!product || (product.status === "hidden" && !preview)) {
      renderMissing();
      return;
    }
    const name = Rewear.titleOf(product);
    const en = window.HayellaLang && HayellaLang.get() === "en";
    document.title = `${name} — HAYELLA`;
    const sold = product.status === "sold";
    const message = sold
      ? `Hello Hayella, is something like ${name} available?`
      : `Hello Hayella, I would like:\n${name}\nSize: ${product.size}\nCondition: ${product.condition}\nPrice: ${product.price} EGP`;
    const link = Rewear.waLink(message);
    const wa = link
      ? `<a class="btn light" href="${link}" target="_blank" rel="noopener">${sold ? tr("askSimilar", "اسأل عن شبيه") : tr("orderWa", "اطلبها على واتساب")}</a>`
      : "";
    const related = Rewear.products()
      .filter((item) => item.id !== product.id)
      .sort((a, b) => Number(b.collection === product.collection) - Number(a.collection === product.collection))
      .slice(0, 3);
    const photos = (product.images && product.images.length ? product.images : [product.image]).filter(Boolean);
    const cover = photos[0] || Rewear.placeholder;
    const thumbs = photos.length > 1
      ? `<div class="thumbs">${photos.map((src, index) => `<button type="button" class="${index === 0 ? "active" : ""}" data-photo="${Rewear.esc(src)}"><img src="${Rewear.esc(src)}" alt=""></button>`).join("")}</div>`
      : "";
    const measures = product.measures || {};
    const cm = en ? "cm" : "سم";
    const grams = en ? "g" : "جم";
    const collection = en ? Rewear.COLLECTIONS[product.collection].en : Rewear.COLLECTIONS[product.collection].ar;

    document.querySelector("main").innerHTML = `
      <article class="product">
        <div class="gallery${sold ? " is-sold" : ""}">
          <div class="photo-frame">
            <img class="product-photo" id="hero-photo" src="${Rewear.esc(cover)}" alt="${Rewear.esc(name)}">
            ${sold ? `<span class="sold-flag">${tr("sold", "اتباعت")}</span>` : ""}
          </div>
          ${thumbs}
        </div>
        <div class="product-info">
          <p class="crumb"><a href="shop.html">${tr("navShop", "المتجر")}</a> · <a href="shop.html?collection=${Rewear.esc(product.collection)}">${Rewear.esc(collection)}</a></p>
          <p class="eyebrow latin">${Rewear.esc(collection)}</p>
          <h1>${Rewear.esc(name)}</h1>
          <p class="price-lg">${Rewear.money(product.price)}</p>
          ${sold ? `<p class="sold-note">${tr("soldNote", "القطعة دي اتباعت. تقدر تسأل عن حاجة شبهها.")}</p>` : ""}
          <dl class="spec">
            ${line(en ? "Category" : "القسم", Rewear.categoryOf(product.category))}
            ${line(tr("sizeWord", "المقاس"), Rewear.wordOf(product.size))}
            ${line(tr("condition", "الحالة"), Rewear.conditionOf(product.condition))}
            ${line(tr("color", "اللون"), Rewear.wordOf(product.color))}
            ${line(tr("fabric", "الخامة"), Rewear.wordOf(product.fabric))}
            ${line(tr("length", "الطول"), unit(measures.length, cm))}
            ${line(tr("width", "العرض"), unit(measures.width, cm))}
            ${line(tr("chest", "الصدر"), unit(measures.chest, cm))}
            ${line(tr("waist", "الخصر"), unit(measures.waist, cm))}
            ${line(tr("shoulder", "الكتف"), unit(measures.shoulder, cm))}
            ${line(tr("weight", "الوزن"), unit(measures.weight, grams))}
            ${line(tr("notes", "ملاحظات القياس"), Rewear.noteOf(product))}
          </dl>
          <p>${Rewear.esc(Rewear.textOf(product))}</p>
          <div class="buy-row">
            <button class="btn" type="button" id="add-cart" ${sold ? "disabled" : ""}>${sold ? tr("sold", "اتباعت") : tr("addCart", "أضف للسلة")}</button>
            ${wa}
          </div>
          <p class="hint">${tr("onePiece", "القطعة فردية. الطول والعرض بالسنتيمتر، والوزن بالجرام، والقياس والقطعة مفرودة.")}</p>
          <details class="care">
            <summary>${tr("careSum", "معنى الحالة")}</summary>
            <p>${tr("careBody", "ممتازة: أثر استخدام خفيف أو مش ظاهر. جيدة جداً: استخدام واضح من غير قطع أو بقع. جيدة: استخدام أظهر، ومكتوب في الوصف.")}</p>
          </details>
        </div>
      </article>
      ${related.length ? `<section class="section" style="padding-top:0"><h2>${tr("related", "قطع قريبة")}</h2><div class="grid">${related.map(Rewear.cardHTML).join("")}</div></section>` : ""}`;

    document.querySelectorAll("[data-photo]").forEach((button) => {
      button.addEventListener("click", () => {
        document.getElementById("hero-photo").src = button.getAttribute("data-photo");
        document.querySelectorAll("[data-photo]").forEach((item) => item.classList.toggle("active", item === button));
      });
    });
    document.getElementById("add-cart")?.addEventListener("click", () => {
      const result = Rewear.addToCart(product.id);
      if (result.ok) Rewear.toast(tr("added", "اتضافت للسلة"));
      else if (result.reason === "exists") Rewear.toast(tr("already", "القطعة واحدة، وهي بالفعل في السلة"));
      else Rewear.toast(tr("unavailable", "القطعة مش متاحة"));
    });
  }

  Rewear.ready.then(() => {
    render();
    window.addEventListener("hayella:lang", render);
  });
})();
