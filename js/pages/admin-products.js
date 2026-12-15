const rows = document.getElementById("rows");
const productForm = new ProductForm("product-form", "product-modal");

const LOW_STOCK_LIMIT = 500;

function stockStatus(stock) {
  if (stock <= 0) return { label: "Out of stock", color: "text-bg-danger" };
  if (stock <= LOW_STOCK_LIMIT)
    return { label: "Low stock", color: "text-bg-warning" };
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
  const button = e.target.closest("button[data-edit], button[data-delete]");

  if (!button) return;

  if (button.dataset.edit) {
    const product = Products.find(button.dataset.edit);

    if (!product) {
      showError("Product not found.");
      return;
    }

    productForm.open(product);
    return;
  }

  if (button.dataset.delete) {
    const id = Number(button.dataset.delete);

    if (!Number.isInteger(id) || id <= 0) {
      showError("Invalid product ID.");
      return;
    }

    const product = Products.find(id);

    if (!product) {
      showError("Product not found.");
      return;
    }

    if (!confirm(`Are you sure you want to delete ${product.name}?`)) {
      return;
    }

    button.disabled = true;

    try {
      await Products.remove(id);

      await Products.load();

      render();

      document.getElementById("msg").innerHTML = `
        <div class="alert alert-success">
          Product deleted successfully.
        </div>
      `;
    } catch (error) {
      console.error("Delete product error:", error);

      alert(error.message);

      button.disabled = false;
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
