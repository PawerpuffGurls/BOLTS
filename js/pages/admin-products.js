const rows = document.getElementById("rows");
const productForm = new ProductForm("product-form", "product-modal");

const LOW_STOCK_LIMIT = 10;

function stockStatus(stock) {
  if (stock <= 0) return { label: "Out of stock", color: "text-bg-danger" };
  if (stock <= LOW_STOCK_LIMIT) return { label: "Low stock", color: "text-bg-warning" };
  return { label: "In stock", color: "text-bg-success" };
}

function rowHtml(p) {
  const status = stockStatus(p.stock);
  return `
    <tr class="${p.stock <= 0 ? "table-danger" : ""}">
      <td>${escapeHtml(p.itemNo)}</td>
      <td>${escapeHtml(p.name)}</td>
      <td>${escapeHtml(p.category)}</td>
      <td class="text-end">${money(p.price)}</td>
      <td class="text-end">${p.stock.toLocaleString()}</td>
      <td class="text-end"><span class="badge ${status.color}">${status.label}</span></td>
      <td class="text-end text-nowrap">
        <button class="btn btn-sm btn-outline-primary" data-edit="${p.id}">Edit</button>
        <button class="btn btn-sm btn-outline-danger" data-delete="${p.id}">Delete</button>
      </td>
    </tr>`;
}

function render() {
  const products = Products.all();
  rows.innerHTML = products.map(rowHtml).join("");
  document.getElementById("empty").hidden = products.length > 0;
}

rows.addEventListener("click", async (e) => {
  const { edit, delete: del } = e.target.dataset;

  if (edit) productForm.open(Products.find(edit));
  if (del && confirm("Delete this product?")) {
    try {
      await Products.remove(Number(del));
      render();
    } catch (error) {
      showError(error);
    }
  }
});

document
  .getElementById("add")
  .addEventListener("click", () => productForm.open());

productForm.onSave(async (values) => {
  await Products.save(values);
  render();
});

Promise.all([Products.load(), loadCategories()]).then(() => {
  render();
  const id = new URLSearchParams(location.search).get("edit");
  const product = id && Products.find(id);
  if (product) productForm.open(product);
});
