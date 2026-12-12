const params = new URLSearchParams(location.search);
const query = params.get("q") || "";
const category = params.get("category") || "";
const form = document.getElementById("filters");
const title = document.getElementById("title");
const list = document.getElementById("list");

function updateProducts() {
  const search = form.q.value;
  const selectedCategory = form.category.value;
  const results = Products.search(search, selectedCategory);
  const categoryName = form.category.selectedOptions[0].textContent;

  title.textContent = `${categoryName} (${results.length})`;

  showProducts(
    list,
    results,
    "Sorry, the product you are looking for is currently not available yet."
  );
}

form.addEventListener("submit", function(event) {
    event.preventDefault();
    updateProducts();
});

Products.load().then(async () => {
  await loadCategories();

  fillCategories(form.category, category);
  form.q.value = query;

  updateProducts();

  form.q.addEventListener("input", updateProducts);
  form.category.addEventListener("change", updateProducts);
});