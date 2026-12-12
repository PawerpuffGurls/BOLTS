function categoryTile({ typeId, name, n }) {
  return `
  <div class="col-6 col-md-3">
    <a class="btn btn-outline-primary w-100 d-flex justify-content-between align-items-center text-start py-3" href="products.html?category=${typeId}">
      <span class="fw-semibold">${escapeHtml(name)}</span>
      <span class="badge rounded-pill text-bg-light">${n}</span>
    </a>
  </div>`;
}

Products.load().then(() => {
  const types = new Map(Products.all().map((p) => [p.typeId, p.category]));
  const counts = [...types].map(([typeId, name]) => ({
    typeId,
    name,
    n: Products.search("", typeId).length,
  }));
  document.getElementById("cats").innerHTML =
    counts.map(categoryTile).join("") ||
    '<p class="text-muted">Categories appear here once products are added.</p>';

  showProducts(document.getElementById("list"), Products.all().slice(0, 4));
});
