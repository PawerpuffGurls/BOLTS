const list = document.getElementById("orders");

// Order items only carry the product name, so images are matched by name.
// shortcut: a renamed or deleted product shows no image, upgrade by returning image_path from fn_get_order_items.
let images = new Map();

function thumb(name) {
  const src = images.get(name);
  return src
    ? `<img src="${escapeHtml(src)}" alt="${escapeHtml(name)}" class="rounded flex-shrink-0" style="width: 56px; height: 56px; object-fit: contain;">`
    : "";
}

function orderHtml(o) {
  const items =
    typeof o.items === "string" ? JSON.parse(o.items || "[]") : o.items || [];

  const itemsId = `order-items-${o.id}`;

  return `
    <div class="card shadow-sm mb-3">
      <div class="card-body p-3">

        <div class="d-flex justify-content-between align-items-start gap-2">
          <div>
            <div class="fw-bold">Order #${escapeHtml(o.id)}</div>
            <div class="small text-muted">${escapeHtml(o.date)}</div>
            <span data-status="${escapeHtml(o.status)}"></span>
          </div>

          <div class="text-end">
            <div class="small text-muted">Total Amount</div>
            <div class="fw-bold">${money(o.total)}</div>
          </div>
        </div>

        <hr class="my-3">

        <button
          type="button"
          class="btn btn-outline-primary btn-sm w-100 d-flex justify-content-between align-items-center"
          data-order-toggle="${escapeHtml(o.id)}"
          aria-expanded="false"
          aria-controls="${itemsId}"
        >
          <span>View ${items.length} product(s)</span>
          <span data-chevron="${escapeHtml(o.id)}">▼</span>
        </button>

        <div id="${itemsId}" class="d-none mt-3">

          <div class="small fw-bold text-muted mb-2">
            ORDERED PRODUCTS
          </div>

          ${
            items.length
              ? items
                  .map(
                    (item) => `
                  <div class="d-flex justify-content-between align-items-start gap-2 py-2 border-bottom">

                    <div class="d-flex align-items-center gap-3">
                      ${thumb(item.product_name)}
                      <div>
                        <div class="fw-semibold">
                          ${escapeHtml(item.product_name)}
                        </div>

                        <div class="small text-muted">
                          ${money(item.unit_price)} × ${item.quantity} pcs
                        </div>
                      </div>
                    </div>

                    <div class="fw-semibold text-nowrap">
                      ${money(item.subtotal)}
                    </div>

                  </div>
                `,
                  )
                  .join("")
              : '<p class="small text-muted">No products found.</p>'
          }

        </div>
      </div>
    </div>
  `;
}

list.addEventListener("click", (event) => {
  const button = event.target.closest("[data-order-toggle]");

  if (!button) return;

  const id = button.dataset.orderToggle;
  const content = document.getElementById(`order-items-${id}`);
  const chevron = list.querySelector(`[data-chevron="${id}"]`);

  const isExpanded = button.getAttribute("aria-expanded") === "true";

  content.classList.toggle("d-none");
  button.setAttribute("aria-expanded", String(!isExpanded));

  button.querySelector("span:first-child").textContent = isExpanded
    ? "View products"
    : "Hide products";

  chevron.textContent = isExpanded ? "▼" : "▲";
});

async function load() {
  const { user } = await api("api/auth.php");

  if (!user) return location.replace("login.html");

  const [{ orders }] = await Promise.all([api("api/orders.php"), Products.load()]);
  images = new Map(Products.all().map((p) => [p.name, p.image]));

  list.innerHTML =
    orders.map(orderHtml).join("") ||
    '<p class="text-muted">No orders yet.</p>';

  list
    .querySelectorAll("[data-status]")
    .forEach((el) => statusBadge(el, el.dataset.status));
}

load();
