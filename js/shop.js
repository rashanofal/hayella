(function () {
  const COPY = {
    shop: ["Shop", "المتجر", "قطع مختارة، كل واحدة بمقاس وحالة واضحين."],
    new: ["New Arrivals", "وصل حديثاً", "آخر القطع اللي راجعناها ونزلت على هايلا."],
    vintage: ["Vintage", "فينتج", "قطع بشخصية أوضح، مختارة عشان تكمل مش عشان تتستوك."],
    preloved: ["Preloved", "بريلوفد", "مستعملة بحالة مكتوبة بصراحة، وجاهزة لحياة جديدة."],
    bags: ["Bags", "شنط", "شنط مختارة بنفس المعيار."],
    shoes: ["Shoes", "أحذية", "أحذية بحالتها ومقاسها مكتوبين."],
    accessories: ["Accessories", "إكسسوارات", "قطع صغيرة تكمل اللبس."]
  };

  const filters = { collection: "", category: "", size: "", condition: "", sort: "new", q: "" };
  let built = false;

  function readUrl() {
    const params = new URLSearchParams(location.search);
    filters.collection = params.get("collection") || "";
    filters.category = params.get("category") || "";
    filters.size = params.get("size") || "";
    filters.condition = params.get("condition") || "";
    filters.sort = params.get("sort") || "new";
    filters.q = params.get("q") || "";
  }

  function writeUrl() {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
      if (value && !(key === "sort" && value === "new")) params.set(key, value);
    });
    const query = params.toString();
    history.replaceState(null, "", query ? `?${query}` : location.pathname);
  }

  function chip(label, active, attrs) {
    return `<button type="button" class="chip${active ? " active" : ""}" ${attrs}>${label}</button>`;
  }

  function en() {
    return window.HayellaLang && HayellaLang.get() === "en";
  }

  function build() {
    const sizes = [...new Set(Rewear.products().map((item) => item.size).filter(Boolean))];
    const toolbar = document.getElementById("toolbar");
    toolbar.innerHTML = `
      <div class="chips" id="collection-chips">
        ${chip(en() ? "All" : "الكل", !filters.collection, 'data-collection=""')}
        ${chip(en() ? "New arrivals" : "وصل حديثاً", filters.collection === "new", 'data-collection="new"')}
        ${chip(en() ? "Vintage" : "فينتج", filters.collection === "vintage", 'data-collection="vintage"')}
        ${chip(en() ? "Preloved" : "بريلوفد", filters.collection === "preloved", 'data-collection="preloved"')}
      </div>
      <div class="chips" id="category-chips">
        ${chip(en() ? "All categories" : "كل الأقسام", !filters.category, 'data-category=""')}
        ${Rewear.categories().filter((item) => !item.hidden).map((item) => chip(Rewear.esc(Rewear.categoryOf(item.id)), filters.category === item.id, `data-category="${Rewear.esc(item.id)}"`)).join("")}
      </div>
      <div class="toolbar-row">
        <label>${en() ? "Size" : "المقاس"}
          <select id="size-filter">
            <option value="">${en() ? "All" : "الكل"}</option>
            ${sizes.map((size) => `<option value="${Rewear.esc(size)}"${size === filters.size ? " selected" : ""}>${Rewear.esc(Rewear.wordOf(size))}</option>`).join("")}
          </select>
        </label>
        <label>${en() ? "Condition" : "الحالة"}
          <select id="condition-filter">
            <option value="">${en() ? "All" : "الكل"}</option>
            ${Rewear.CONDITIONS.map((item) => `<option value="${item}"${item === filters.condition ? " selected" : ""}>${Rewear.conditionOf(item)}</option>`).join("")}
          </select>
        </label>
        <label>${en() ? "Sort" : "الترتيب"}
          <select id="sort-filter">
            <option value="new"${filters.sort === "new" ? " selected" : ""}>${en() ? "Newest" : "الأحدث"}</option>
            <option value="price-asc"${filters.sort === "price-asc" ? " selected" : ""}>${en() ? "Price: low" : "السعر: الأقل"}</option>
            <option value="price-desc"${filters.sort === "price-desc" ? " selected" : ""}>${en() ? "Price: high" : "السعر: الأعلى"}</option>
          </select>
        </label>
        <label>${en() ? "Search" : "بحث"}
          <input id="search-filter" type="search" value="${Rewear.esc(filters.q)}" placeholder="${en() ? "Name or color" : "اسم أو لون"}">
        </label>
      </div>`;

    if (!toolbar.dataset.bound) {
      toolbar.dataset.bound = "1";
      toolbar.addEventListener("click", (event) => {
        const button = event.target.closest("button");
        if (!button) return;
        if (button.hasAttribute("data-collection")) filters.collection = button.getAttribute("data-collection");
        if (button.hasAttribute("data-category")) filters.category = button.getAttribute("data-category");
        markChips();
        writeUrl();
        render();
        markNav();
      });
      toolbar.addEventListener("change", (event) => {
        if (event.target.id === "size-filter") filters.size = event.target.value;
        if (event.target.id === "condition-filter") filters.condition = event.target.value;
        if (event.target.id === "sort-filter") filters.sort = event.target.value;
        writeUrl();
        render();
      });
      toolbar.addEventListener("input", (event) => {
        if (event.target.id !== "search-filter") return;
        filters.q = event.target.value.trim();
        writeUrl();
        render();
      });
    }
    built = true;
  }

  function markChips() {
    document.querySelectorAll("[data-collection]").forEach((button) => {
      button.classList.toggle("active", button.getAttribute("data-collection") === filters.collection);
    });
    document.querySelectorAll("[data-category]").forEach((button) => {
      button.classList.toggle("active", button.getAttribute("data-category") === filters.category);
    });
  }

  function markNav() {
    document.querySelectorAll(".nav-links a").forEach((link) => link.classList.remove("active"));
    const href = filters.collection ? `shop.html?collection=${filters.collection}` : "shop.html";
    document.querySelector(`.nav-links a[href="${href}"]`)?.classList.add("active");
  }

  function current() {
    const query = filters.q.trim().toLowerCase();
    let items = Rewear.products().filter((item) => {
      if (filters.collection && item.collection !== filters.collection) return false;
      if (filters.category && item.category !== filters.category) return false;
      if (filters.size && item.size !== filters.size) return false;
      if (filters.condition && item.condition !== filters.condition) return false;
      if (query) {
        const blob = `${item.name} ${item.nameEn || ""} ${item.color} ${item.fabric} ${item.description} ${item.descriptionEn || ""}`.toLowerCase();
        if (!blob.includes(query)) return false;
      }
      return true;
    });
    items.sort((a, b) => {
      const soldA = a.status === "sold" ? 1 : 0;
      const soldB = b.status === "sold" ? 1 : 0;
      if (soldA !== soldB) return soldA - soldB;
      if (filters.sort === "price-asc") return a.price - b.price;
      if (filters.sort === "price-desc") return b.price - a.price;
      return String(b.createdAt).localeCompare(String(a.createdAt));
    });
    return items;
  }

  function heading() {
    if (filters.category && filters.category !== "clothes") {
      const name = Rewear.categoryOf(filters.category);
      return [name, name, Rewear.categoryLead(filters.category)];
    }
    const key = filters.collection || "shop";
    const row = COPY[key] || COPY.shop;
    const english = window.HayellaLang && HayellaLang.get() === "en";
    if (!english) return row;
    const leads = {
      shop: "Chosen pieces, each with size and condition written down.",
      new: "The latest pieces we reviewed and listed.",
      vintage: "Pieces with a clearer character, chosen to be worn.",
      preloved: "Preloved, with the condition written plainly."
    };
    return [row[0], row[0], leads[key] || leads.shop];
  }

  function render() {
    const [kicker, title, lead] = heading();
    document.getElementById("shop-kicker").textContent = kicker;
    document.getElementById("shop-title").textContent = title;
    document.getElementById("shop-lead").textContent = lead;
    document.title = `${title} — HAYELLA`;
    const items = current();
    const en = window.HayellaLang && HayellaLang.get() === "en";
    document.getElementById("count").textContent = items.length ? (en ? `${items.length} pieces` : `${items.length} قطعة`) : "";
    document.getElementById("grid").innerHTML = items.length
      ? items.map(Rewear.cardHTML).join("")
      : `<p class="empty">${en ? "Nothing matches. Try another edit or clear a filter." : "لا توجد قطع بهذه المواصفات. جرّبي قسماً آخر أو أزيلي التصفية."}</p>`;
  }

  function boot() {
    readUrl();
    build();
    markNav();
    render();
  }

  Rewear.ready.then(() => {
    boot();
    window.addEventListener("hayella:lang", boot);
  });
})();
