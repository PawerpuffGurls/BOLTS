const cartEl = document.getElementById("cart");

function lineHtml({ product, qty }) {
  return `
    <li class="list-group-item p-3">
      <div class="row align-items-center g-3">

        <div class="col-3 col-md-2">
          <img
            src="${escapeHtml(product.image)}"
            alt="${escapeHtml(product.name)}"
            class="img-fluid rounded"
            style="width: 100%; height: 100px; object-fit: contain;"
          >
        </div>

        <div class="col-9 col-md-4">
          <div class="fw-bold">${escapeHtml(product.name)}</div>
          <small class="text-secondary">
            Item No. ${escapeHtml(product.itemNo)}
          </small>
          <div class="mt-2 fw-semibold">
            ${money(product.price)}
            <small class="text-secondary fw-normal">/ unit</small>
          </div>
        </div>

        <div class="col-6 col-md-3">
          <label class="form-label small text-secondary">
            Quantity
          </label>
          <input
            type="number"
            min="1"
            max="${product.stock}"
            value="${qty}"
            data-id="${product.id}"
            class="form-control form-control-sm qty"
            style="max-width: 100px;"
            aria-label="Quantity"
          >
        </div>

        <div class="col-6 col-md-3 text-end">
          <small class="text-secondary">Total price</small>
          <div class="fw-bold fs-5">
            ${money(qty * product.price)}
          </div>
          <button
            class="btn btn-sm btn-outline-danger mt-2"
            data-remove="${product.id}"
          >
            Remove
          </button>
        </div>

      </div>
    </li>`;
}

function render() {
  const lines = Cart.lines();

  if (!lines.length) {
    cartEl.innerHTML =
      '<p>Your cart is empty. <a href="products.html">Browse products</a></p>';
    return;
  }

  cartEl.innerHTML = `
    <ul class="list-group mb-3">${lines.map(lineHtml).join("")}</ul>
    <div class="d-flex justify-content-between align-items-center">
      <button class="btn btn-outline-danger" id="remove-all">
        Remove All
      </button>

    <div class="d-flex align-items-center gap-3">
        <b>Total ${money(Cart.total())}</b>
        <button class="btn btn-primary" id="place">Place order</button>
      </div>
    </div>
  `;
}

function showMessage(html, type) {
  document.getElementById("msg").innerHTML =
    `<div class="alert alert-${type}" role = "alert" > ${html}</div> `;
}

async function placeOrder(button) {
  const { user } = await api("api/auth.php");
  if (!user) return (location.href = "login.html");

  button.disabled = true;
  try {
    const items = Object.fromEntries(
      Cart.lines().map((l) => [l.product.id, l.qty]),
    );
    const { id } = await api("api/orders.php", { items });
    Cart.clear();
    showMessage(
      `Order #${id} placed. 
      <a href="orders.html" class="alert-link ms-1">View orders</a>`,
      "success",
    );
    await Products.load();
  } catch (error) {
    showMessage(escapeHtml(error.message), "danger");
  }
  render();
}

cartEl.addEventListener("change", (e) => {
  if (!e.target.matches(".qty")) return;

  const { id } = e.target.dataset;
  const typed = Math.floor(Number(e.target.value));
  const stock = Products.find(id).stock;

  if (typed >= 1) Cart.set(id, Math.min(typed, stock));
  if (typed > stock) showMessage(`Only ${stock} available.`, "warning");
  render();
});

cartEl.addEventListener("click", (e) => {
  if (e.target.dataset.remove) {
    Cart.set(e.target.dataset.remove, 0);
    render();
  }

  if (e.target.id === "remove-all") {
    Cart.clear();
    render();
  }

  if (e.target.id === "place") placeOrder(e.target);
});

Promise.all([Products.load(), api("api/auth.php")]).then(
  ([, { user }]) => {
    Cart.useUser(user);
    render();
  },
);