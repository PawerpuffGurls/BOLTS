function categoryTile({ typeId, name, n }) {
  return `
  <div class="col-6 col-md-3">
    <a class="btn btn-outline-primary w-100 d-flex justify-content-between align-items-center text-start py-3" href="products.html?category=${typeId}">
      <span class="fw-semibold">${escapeHtml(name)}</span>
      <span class="badge rounded-pill text-bg-light">${n}</span>
    </a>
  </div>`;
}

const TOP_PRODUCT_ITEM_NOS = ["BP-361M", "GT-100L", "NT2002", "PM48"];

function featuredCard(product, rank) {
  const col = document.createElement("div");
  col.className = "col-12 col-sm-6 col-lg-3";
  col.innerHTML = `
    <article class="card featured-card h-100 shadow-sm">
      <span class="featured-rank" aria-label="Top ${rank}">#${rank}</span>

      <a class="featured-img-wrap" href="product.html?id=${product.id}" tabindex="-1" aria-hidden="true">
        <img class="featured-img" alt="" src="${escapeHtml(product.image)}" onerror="this.style.visibility='hidden'">
      </a>

      <div class="card-body d-flex flex-column">
        <div class="small text-uppercase text-muted fw-semibold">${escapeHtml(product.category)}</div>
        <h3 class="h6 fw-bold mt-1 mb-1">
          <a class="stretched-link text-decoration-none text-body" href="product.html?id=${product.id}">${escapeHtml(product.name)}</a>
        </h3>
        
        <div class="small text-muted mb-3">Item ${escapeHtml(product.itemNo)}</div>
        <div class="mt-auto d-flex justify-content-between align-items-center">
          <span class="fs-5 fw-bold">${money(product.price)}</span>
          <span class="badge ${stockColor(product.stock)}">${
            product.stock <= 0
              ? "Out of stock"
              : product.stock < LOW_STOCK
                ? "Low stock"
                : "In stock"
          }</span>
          
        </div>
      </div>
    </article>`;
  return col;
}

function showTopProducts(container) {
  const top = TOP_PRODUCT_ITEM_NOS.map((no) =>
    Products.all().find((p) => p.itemNo === no),
  ).filter(Boolean);

  if (!top.length) {
    container.innerHTML = '<p class="text-muted">No featured products yet.</p>';
    return;
  }
  container.replaceChildren(...top.map((p, i) => featuredCard(p, i + 1)));
}

Products.load()
  .then(() => {
    const types = new Map(Products.all().map((p) => [p.typeId, p.category]));
    const counts = [...types].map(([typeId, name]) => ({
      typeId,
      name,
      n: Products.search("", typeId).length,
    }));
    document.getElementById("cats").innerHTML =
      counts.map(categoryTile).join("") ||
      '<p class="text-muted">Categories appear here once products are added.</p>';

    const productList = document.getElementById("list");

    showTopProducts(productList);
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    const searchResultsSection = document.getElementById(
      "searchResultsSection",
    );

    const searchResults = document.getElementById("searchResults");

    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const query = searchInput.value.trim();

      if (!query) {
        searchResultsSection.hidden = true;
        return;
      }

      const results = Products.search(query);

      searchResultsSection.hidden = false;

      if (results.length > 0) {
        showProducts(searchResults, results);
      } else {
        searchResults.innerHTML = `
          <div class="col-12 text-center py-4">
            <h5>No products found</h5>
            <p class="text-muted">
              We couldn't find any products matching
              "${escapeHtml(query)}".
            </p>
          </div>
        `;
      }

      searchResultsSection.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  })
  .catch((error) => {
    console.error("Failed to load products:", error);

    document.getElementById("list").innerHTML = `
      <div class="col-12">
        <p class="text-danger">
          Unable to load products. Please try again.
        </p>
      </div>
    `;
  });
