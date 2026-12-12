const cartEl = document.getElementById("cart");
// Ids the shopper has unticked; every other item is checked out. "Buy now" (?buy=id) starts with only that item ticked.
const unticked = new Set();
const buyId = Number(new URLSearchParams(location.search).get("buy"));

const isPicked = ({ product }) =>
  product.stock > 0 && !unticked.has(product.id);

function lineHtml(line) {
  const { product, qty } = line;

  const name = escapeHtml(product.name);
  const soldOut = product.stock <= 0;

  return `
    <li class="list-group-item d-flex align-items-center gap-3 p-3">
      <input type="checkbox" class="form-check-input pick m-0 flex-shrink-0" data-id="${product.id}" ${isPicked(line) ? "checked" : ""} ${soldOut ? "disabled" : ""} aria-label="Select ${name}">
      <div class="row align-items-center g-3 flex-grow-1">
        <div class="col-3 col-md-2">
          <img src="${escapeHtml(product.image)}" alt="${name}" class="img-fluid rounded w-100 object-fit-contain" style="height: 100px">
        </div>
        <div class="col-9 col-md-4">
          <div class="fw-bold">${name}</div>
          <small class="text-secondary">Item No. ${escapeHtml(product.itemNo)}</small>
          ${soldOut ? '<span class="badge text-bg-secondary ms-1">Out of stock</span>' : ""}
          <div class="mt-2 fw-semibold">${money(product.price)} <small class="text-secondary fw-normal">/ unit</small></div>
        </div>
        <div class="col-6 col-md-3">
          <label class="form-label small text-secondary">Quantity</label>
          <input type="number" min="1" max="${product.stock}" value="${qty}" data-id="${product.id}" class="form-control form-control-sm qty" style="max-width: 100px" aria-label="Quantity">
        </div>
        <div class="col-6 col-md-3 text-end">
          <small class="text-secondary">Total price</small>
          <div class="fw-bold fs-5">${money(qty * product.price)}</div>
          <button class="btn btn-sm btn-outline-danger mt-2" data-remove="${product.id}">Remove</button>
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

  const picked = lines.filter(isPicked);
  const buyable = lines.filter((l) => l.product.stock > 0);
  const total = picked.reduce((sum, l) => sum + l.qty * l.product.price, 0);

  cartEl.innerHTML = `
    <div class="form-check mb-2">
      <input class="form-check-input" type="checkbox" id="pick-all">
      <label class="form-check-label" for="pick-all">Select all (${lines.length})</label>
    </div>
    <ul class="list-group mb-3">${lines.map(lineHtml).join("")}</ul>
    <div class="d-flex flex-wrap justify-content-between align-items-center gap-2">
      <button class="btn btn-outline-danger" id="remove-all">Remove All</button>
      <div class="d-flex align-items-center gap-3">
        <b>Selected total ${money(total)}</b>
        <button class="btn btn-primary" id="checkout" ${picked.length ? "" : "disabled"}>Check out (${picked.length})</button>
      </div>
    </div>`;

  const all = document.getElementById("pick-all");
  all.checked = buyable.length > 0 && picked.length === buyable.length;
  all.indeterminate = picked.length > 0 && picked.length < buyable.length;
}

function showMessage(html, type) {
  document.getElementById("msg").innerHTML =
    `<div class="alert alert-${type}" role="alert">${html}</div>`;
}

async function checkout(button) {
  const { user } = await api("api/auth.php");
  if (!user) return (location.href = "login.html");

  const picked = Cart.lines().filter(isPicked);

  button.disabled = true;
  try {
    const items = Object.fromEntries(picked.map((l) => [l.product.id, l.qty]));
    const { id } = await api("api/orders.php", { items });
    // Only the ordered items leave the cart; unticked ones stay for later.
    picked.forEach((l) => Cart.set(l.product.id, 0));
    showMessage(
      `Order #${id} placed. <a href="orders.html">View orders</a>`,
      "success",
    );
    await Products.load();
  } catch (error) {
    showMessage(escapeHtml(error.message), "danger");
  }
  render();
}

cartEl.addEventListener("change", (e) => {
  if (e.target.matches(".pick")) {
    const id = Number(e.target.dataset.id);
    if (e.target.checked) unticked.delete(id);
    else unticked.add(id);
    return render();
  }

  if (e.target.id === "pick-all") {
    Cart.lines().forEach(({ product }) => {
      if (e.target.checked) unticked.delete(product.id);
      else unticked.add(product.id);
    });
    return render();
  }

  if (!e.target.matches(".qty")) return;

  const { id } = e.target.dataset;
  const typed = Math.floor(Number(e.target.value));
  const stock = Products.find(id).stock;

  // Typed above stock sets to stock and shows a warning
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
  if (e.target.id === "checkout") checkout(e.target);
});

Products.load().then(() => {
  if (buyId)
    Cart.lines().forEach(({ product }) => {
      if (product.id !== buyId) unticked.add(product.id);
    });
  render();
});
