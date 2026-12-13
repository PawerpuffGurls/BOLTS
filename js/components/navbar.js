class Navbar {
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
              <li class="nav-item" id="home-item"><a class="nav-link py-2 py-md-3" href="index.html">Home</a></li>
              <li class="nav-item"><a class="nav-link py-2 py-md-3" href="products.html">Products</a></li>
              <li class="nav-item" id="cart-item"><a class="nav-link py-2 py-md-3" href="cart.html">Cart <span id="cart-count" class="badge rounded-pill text-bg-warning"></span></a></li>
              <li class="nav-item"><a class="nav-link py-2 py-md-3" href="orders.html" id="orders-link">My orders</a></li>
              <li class="nav-item d-none" id="admin-menu"><a class="nav-link py-2 py-md-3" href="admin-products.html">Manage products</a></li>
              <li class="nav-item ms-md-2 my-2 my-md-0"><a class="btn btn-warning btn-sm fw-semibold px-3" href="login.html" id="auth-link">Log in</a></li>
            </ul>
          </div>
        </div>
      </nav>`;
  }

  static markActive() {
    const page = location.pathname.split("/").pop() || "index.html";
    document
      .querySelectorAll("#nav a")
      .forEach((a) =>
        a.classList.toggle("active", a.getAttribute("href") === page),
      );
  }

  static updateCount() {
    const badge = document.getElementById("cart-count");
    if (badge) badge.textContent = Cart.count() || "";
  }

  static async showUser() {
    const { user } = await api("api/auth.php");

    Cart.useUser(user);
    this.updateCount();

    const isAdmin = user?.role === "ADMIN";

    document.getElementById("home-item").classList.toggle("d-none", isAdmin);

    if (document.body.hasAttribute("data-admin") && !isAdmin)
      return location.replace("login.html");

    document.body.classList.toggle("signed-in", !!user);
    document.body.classList.toggle("is-admin", isAdmin);
    document.getElementById("admin-menu").classList.toggle("d-none", !isAdmin);

    if (isAdmin) {
      document.getElementById("cart-item").remove();
      const orders = document.getElementById("orders-link");
      orders.textContent = "Orders";
      orders.href = "admin-orders.html";
      const here = location.pathname.split("/").pop();
      if (here === "orders.html") return location.replace("admin-orders.html");
      if (here === "cart.html") return location.replace("products.html");
    }
    this.markActive();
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

    if (page === "index.html")
      document.getElementById("home-item").classList.add("d-none");
    this.markActive();
    this.showUser();
    this.showUser();
    document.addEventListener("cartchange", () => this.updateCount());
  }
}

Navbar.render();
