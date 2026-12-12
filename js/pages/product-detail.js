let product;
const msg = document.getElementById("msg");

function showMessage(text, type) {
  msg.className = `mt-2 text-${type}`;
  msg.innerHTML = text;
}

// Adds the typed quantity to the cart; returns false (with a message) if it would go over stock.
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

function addToCart(e) {
  e.preventDefault();
  if (addItem())
    showMessage(`Added to cart. <a href="cart.html">View cart</a>`, "success");
}

Products.load().then(() => {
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
    // Buy now: the cart opens with only this item ticked.
    document.getElementById("buy-now").addEventListener("click", () => {
      if (addItem()) location.href = `cart.html?buy=${product.id}`;
    });
    form
      .querySelectorAll("input, button")
      .forEach((el) => (el.disabled = product.stock <= 0));
  }
});
