const LOW_STOCK = 100;

const STATUS_COLORS = {
  PENDING: "text-bg-warning",
  PAID: "text-bg-info",
  PACKAGING: "text-bg-primary",
  SHIPPED: "text-bg-success",
};
const ORDER_STATUSES = Object.keys(STATUS_COLORS);

function escapeHtml(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (c) => `&#${c.charCodeAt(0)};`,
  );
}

function money(amount) {
  return (
    "$" +
    Number(amount).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  );
}

function stockColor(stock) {
  if (stock <= 0) return "text-bg-secondary";
  return stock < LOW_STOCK ? "text-bg-warning" : "text-bg-success";
}

function stockLabel(stock, showCount = false) {
  if (stock <= 0) return "Out of stock";
  if (stock < LOW_STOCK) return showCount ? `Only ${stock} left` : "Low stock";
  return "In stock";
}

function stockBadge(el, stock, showCount = false) {
  el.className = "badge " + stockColor(stock);
  el.textContent = stockLabel(stock, showCount);
}

function statusBadge(el, status) {
  el.className = "badge " + STATUS_COLORS[status];
  el.textContent = status;
}
