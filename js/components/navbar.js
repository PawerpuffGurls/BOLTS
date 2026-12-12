class Navbar {
  // Hex-nut mark, also used by the footer.
  static mark = `<svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path d="M16 2l12 7v14l-12 7L4 23V9z" fill="#ffc107"/><circle cx="16" cy="16" r="6" fill="#12263f"/></svg>`;

  static html() {
    return `
      <nav class="navbar navbar-expand-md navbar-dark bpf-nav" data-bs-theme="dark">
        <div class="container">
          <a class="navbar-brand d-flex align-items-center gap-2 fw-bold" href="index.html">${this.mark}<span>Blue Point Fasteners</span></a>
          <button class="navbar-toggler" data-bs-toggle="collapse" data-bs-target="#nav" aria-label="Menu">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="nav">
            <ul class="navbar-nav ms-auto align-items-md-center gap-md-1">
              <li class="nav-item"><a class="nav-link py-2 py-md-3" href="products.html">Products</a></li>
              <li class="nav-item"><a class="nav-link py-2 py-md-3" href="cart.html">Cart <span id="cart-count" class="badge rounded-pill text-bg-warning"></span></a></li>
              <li class="nav-item"><a class="nav-link py-2 py-md-3" href="orders.html">My orders</a></li>
              <li class="nav-item dropdown d-none" id="admin-menu">
                <a class="nav-link py-2 py-md-3 dropdown-toggle" href="#" data-bs-toggle="dropdown">Admin</a>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li><a class="dropdown-item" href="admin-products.html">Products</a></li>
                  <li><a class="dropdown-item" href="admin-orders.html">Orders</a></li>
                </ul>
              </li>
              <li class="nav-item ms-md-2 my-2 my-md-0"><a class="btn btn-warning btn-sm fw-semibold px-3" href="login.html" id="auth-link">Log in</a></li>
            </ul>
          </div>
        </div>
      </nav>`;
  }

  static updateCount() {
    document.getElementById("cart-count").textContent = Cart.count() || "";
  }

  static async showUser() {
    const { user } = await api("api/auth.php");
    const isAdmin = user?.role === "ADMIN";

    if (document.body.hasAttribute("data-admin") && !isAdmin)
      return location.replace("login.html");

    document.body.classList.toggle("signed-in", !!user);
    document.getElementById("admin-menu").classList.toggle("d-none", !isAdmin);
    if (!user) return;

    const link = document.getElementById("auth-link");
    link.textContent = "Log out";
    link.className = "btn btn-outline-light btn-sm px-3";
    link.addEventListener("click", async (e) => {
      e.preventDefault();
      await api("api/auth.php", { action: "logout" });
      location.href = "index.html";
    });
  }

  static render() {
    const page = location.pathname.split("/").pop() || "index.html";

    document.getElementById("navbar").innerHTML = this.html();
    document
      .querySelectorAll("#nav a")
      .forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === page),
      );
    this.updateCount();
    this.showUser();
    document.addEventListener("cartchange", () => this.updateCount());
  }
}

Navbar.render();
