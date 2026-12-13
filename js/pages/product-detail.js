let product;
const msg = document.getElementById("msg");

function showMessage(text, type) {
  msg.className = `mt-2 text-${type}`;
  msg.innerHTML = text;
}

function addItem() {
  const qty = Math.max(1, Number(document.getElementById("qty").value) || 1);
  const total = (Cart.items()[product.id] || 0) + qty;

  if (total > product.stock) {
    showMessage(`Only ${product.stock} available.`, "danger");
    return false;
  }
  Cart.add(product.id, qty);
  return true;
}

let signedIn = false;

function askToLogIn() {
  const el = document.getElementById("login-modal");
  bootstrap.Modal.getOrCreateInstance(el).show();
}

function addToCart(e) {
  e.preventDefault();
  if (!signedIn) return askToLogIn();
  if (addItem())
    showMessage(`Added to cart. <a href="cart.html">View cart</a>`, "success");
}

document.body.insertAdjacentHTML(
  "beforeend",
  `<div class="modal fade" id="login-modal" tabindex="-1" aria-labelledby="login-modal-title" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
      <div class="modal-content">
        <div class="modal-header">
          <h2 class="modal-title h5" id="login-modal-title">Log in to continue</h2>
          <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
        </div>
        <div class="modal-body">You need to be logged in to add items to your cart.</div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
          <a href="login.html" class="btn btn-primary">Log in</a>
        </div>
      </div>
    </div>
  </div>`,
);

Promise.all([Products.load(), api("api/auth.php")]).then(([, { user }]) => {
  Cart.useUser(user);

  signedIn = !!user;
  const isAdmin = user?.role === "ADMIN";
  product = Products.find(new URLSearchParams(location.search).get("id"));

  if (!product) {
    document.getElementById("page").innerHTML =
      '<h1 class="h4">Product not found</h1><a href="products.html">Back to products</a>';
  } else {
    document.title = `${product.name} · Blue Point Fasteners`;
    document.getElementById("image").src = product.image;
    document.getElementById("name").textContent = product.name;
    document.getElementById("itemNo").textContent = product.itemNo;
    document.getElementById("category").textContent = product.category;
    document.getElementById("price").textContent = money(product.price);
    stockBadge(document.getElementById("stock"), product.stock);

    const form = document.getElementById("add-form");
    form.qty.max = product.stock;
    form.addEventListener("submit", addToCart);
    document.getElementById("buy-now").addEventListener("click", () => {
      if (!signedIn) return askToLogIn();
      if (addItem()) location.href = `cart.html?buy=${product.id}`;
    });
    form
      .querySelectorAll("input, button")
      .forEach((el) => (el.disabled = product.stock <= 0));

    if (isAdmin) {
      form.remove();
      const edit = document.getElementById("edit-product");
      edit.href = `admin-products.html?edit=${product.id}`;
      edit.hidden = false;
    }
  }
});
