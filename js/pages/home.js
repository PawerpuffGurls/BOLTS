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

   const productList = document.getElementById("list");

    showProducts(productList, Products.all().slice(0, 4));
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    const searchResultsSection =
      document.getElementById("searchResultsSection");

    const searchResults =
      document.getElementById("searchResults");

    // Search functionality
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();

      const query = searchInput.value.trim();

      // Empty search
      if (!query) {
        searchResultsSection.hidden = true;
        return;
      }

      // Find matching products
      const results = Products.search(query);

      // Show search results section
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

      // Scroll to search results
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
