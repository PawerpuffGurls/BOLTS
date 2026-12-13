const tabs = document.getElementById("tabs");
const list = document.getElementById("orders");
const pager = document.getElementById("pager");

const orderModal = new bootstrap.Modal(
  document.getElementById("orderModal"),
);

const orderDetails = document.getElementById("orderDetails");

let current = "";
let page = 1;

function tabsHtml() {
  return ["", ...ORDER_STATUSES]
    .map(
      (s) => `
        <li class="nav-item">
          <button
            class="nav-link rounded-pill border ${
              s === current ? "active" : "bg-white"
            }"
            data-status="${s}"
          >
            ${s || "All"}
          </button>
        </li>
      `,
    )
    .join("");
}

function orderHtml(o) {
  const options = ORDER_STATUSES.map(
    (s) => `
      <option value="${s}" ${s === o.status ? "selected" : ""}>
        ${s}
      </option>
    `,
  ).join("");

  const itemCount = Number(o.items) || 0;

  return `
    <tr class="order-row" data-order-id="${o.id}" role="button">
      <td class="ps-3 fw-semibold">#${o.id}</td>
      <td>${escapeHtml(o.customer_name)}</td>
      <td>${escapeHtml(o.date)}</td>
      <td>${itemCount} ${itemCount === 1 ? "item" : "items"}</td>
      <td class="fw-semibold">${money(o.total)}</td>
      <td>
        <select
          class="form-select form-select-sm"
          data-order="${o.id}"
          aria-label="Update order status"
        >
          ${options}
        </select>
      </td>
    </tr>
  `;
}

async function render() {
  tabs.innerHTML = tabsHtml();

  const query = new URLSearchParams({
    all: 1,
    status: current,
    page,
  });

  const { orders, hasNext } = await api(
    `api/admin-orders.php?${query}`,
  );

  list.innerHTML =
    orders.map(orderHtml).join("") ||
    `<tr>
      <td colspan="6" class="text-center text-muted py-4">
        No orders found.
      </td>
    </tr>`;

  pager.querySelector("span").textContent = `Page ${page}`;
  pager.querySelector("[data-step='-1']").disabled = page === 1;
  pager.querySelector("[data-step='1']").disabled = !hasNext;
}

tabs.addEventListener("click", (e) => {
  const button = e.target.closest("[data-status]");

  if (!button) return;

  current = button.dataset.status;
  page = 1;
  render();
});

pager.addEventListener("click", (e) => {
  const button = e.target.closest("[data-step]");

  if (!button || button.disabled) return;

  page += Number(button.dataset.step);
  render();
});

list.addEventListener("click", async (e) => {
  if (e.target.closest("select")) return;

  const row = e.target.closest(".order-row");

  if (!row) return;

  const id = row.dataset.orderId;

  orderDetails.innerHTML = `
    <div class="text-center text-muted py-4">
      Loading order details...
    </div>
  `;

  document.getElementById("orderModalLabel").textContent =
    `Order #${id}`;

  orderModal.show();

  const data = await api(`api/admin-orders.php?id=${id}`);

  const { order, customer, items } = data;

  document.getElementById("modalOrderDate").textContent =
    `Order date: ${order.date}`;

  const productRows = items
    .map(
      (item) => `
        <tr>
          <td>${escapeHtml(item.product_name)}</td>
          <td class="text-center">${item.quantity}</td>
          <td class="text-end">${money(item.unit_price)}</td>
          <td class="text-end">${money(item.subtotal)}</td>
        </tr>
      `,
    )
    .join("");

  orderDetails.innerHTML = `
    <div class="mb-4">
      <h6 class="fw-bold mb-3">Order Information</h6>
      <div class="row g-3">
        <div class="col-md-6">
          <div class="text-muted small">Order ID</div>
          <div class="fw-semibold">#${order.id}</div>
        </div>
        <div class="col-md-6">
          <div class="text-muted small">Status</div>
          <span class="badge ${STATUS_COLORS[order.status] || "text-bg-secondary"}">
            ${escapeHtml(order.status)}
          </span>
        </div>
        <div class="col-md-6">
          <div class="text-muted small">Order Date</div>
          <div>${escapeHtml(order.date)}</div>
        </div>
        <div class="col-md-6">
          <div class="text-muted small">Total Amount</div>
          <div class="fw-bold">${money(order.total)}</div>
        </div>
      </div>
    </div>

    <hr>

    <div class="mb-4">
      <h6 class="fw-bold mb-3">Customer Information</h6>
      <div class="row g-3">
        <div class="col-md-6">
          <div class="text-muted small">Customer Name</div>
          <div>${escapeHtml(customer.name)}</div>
        </div>
        <div class="col-md-6">
          <div class="text-muted small">Email Address</div>
          <div>${escapeHtml(customer.email || "Not provided")}</div>
        </div>
        <div class="col-md-6">
          <div class="text-muted small">Date Registered</div>
          <div>${escapeHtml(customer.date_registered || "Not available")}</div>
        </div>
      </div>
    </div>

    <hr>

    <div>
      <h6 class="fw-bold mb-3">Ordered Products</h6>

      <div class="table-responsive">
        <table class="table table-sm align-middle">
          <thead class="table-light">
            <tr>
              <th>Product</th>
              <th class="text-center">Qty</th>
              <th class="text-end">Unit Price</th>
              <th class="text-end">Subtotal</th>
            </tr>
          </thead>
          <tbody>
            ${productRows || `
              <tr>
                <td colspan="4" class="text-center text-muted">
                  No products found.
                </td>
              </tr>
            `}
          </tbody>
          <tfoot>
            <tr>
              <th colspan="3" class="text-end">Total</th>
              <th class="text-end">${money(order.total)}</th>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  `;
});

list.addEventListener("change", async (e) => {
  const select = e.target.closest("select[data-order]");

  if (!select) return;

  await api("api/admin-orders.php", {
    action: "status",
    id: Number(select.dataset.order),
    status: select.value,
  });

  render();
});

render();