const form = document.getElementById("form");
const msg = document.getElementById("msg");

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  msg.innerHTML = "";
  const button = form.querySelector("button");
  button.disabled = true;

  try {
    const endpoint =
      form.dataset.action === "register" ? "api/register.php" : "api/auth.php";
    const { user } = await api(endpoint, {
      action: form.dataset.action,
      ...Object.fromEntries(new FormData(form)),
    });

    location.href =
      user.role === "ADMIN" ? "admin-products.html" : "index.html";
  } catch (error) {
    msg.innerHTML = `
            <div class="alert alert-danger" role="alert">
                ${escapeHtml(error.message)}
            </div>
        `;
  } finally {
    button.disabled = false;
  }
});
