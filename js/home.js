function soldLast(list) {
  return list.slice().sort((a, b) => Number(a.status === "sold") - Number(b.status === "sold"));
}

function paintHome() {
  const available = Rewear.products().filter((item) => item.status === "available");
  const count = document.getElementById("home-count");
  if (count) {
    count.textContent = window.HayellaLang
      ? HayellaLang.t("piecesNow", { n: available.length })
      : `${available.length} قطعة متاحة الآن`;
  }
  const featuredPool = Rewear.products().filter((item) => item.featured);
  const featured = soldLast(featuredPool.filter((item) => item.status !== "sold")).slice(0, 4)
    .concat(featuredPool.filter((item) => item.status === "sold"));
  const featuredBox = document.getElementById("featured");
  const featuredSection = document.getElementById("featured-section");
  if (featuredSection) featuredSection.hidden = !featured.length;
  if (featuredBox) featuredBox.innerHTML = featured.map(Rewear.cardHTML).join("");
  const extra = Rewear.categories().filter((item) => item.id !== "clothes" && !item.hidden).map((item) => item.id);
  const more = soldLast(Rewear.products().filter((item) => extra.includes(item.category)));
  const moreBox = document.getElementById("more");
  const moreSection = document.getElementById("more-section");
  if (moreSection) moreSection.hidden = !more.length && !extra.length;
  if (moreBox) moreBox.innerHTML = more.map(Rewear.cardHTML).join("");
  const links = document.getElementById("more-links");
  if (links) {
    links.innerHTML = Rewear.categories()
      .filter((item) => item.id !== "clothes" && !item.hidden)
      .map((item) => `<a href="shop.html?category=${encodeURIComponent(item.id)}">${Rewear.esc(Rewear.categoryOf(item.id))}</a>`)
      .join("");
  }
}

Rewear.ready.then(() => {
  paintHome();
  window.addEventListener("hayella:lang", paintHome);
});
