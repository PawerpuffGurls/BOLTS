document.body.classList.add("d-flex", "flex-column", "min-vh-100");
document.getElementById("footer").classList.add("mt-auto");
document.getElementById("footer").innerHTML = `
  <footer class="bpf-footer text-white-50 border-top border-3 border-warning mt-5">
    <div class="container py-5">
      <div class="row g-4">
        <div class="col-md-6">
          <div class="d-flex align-items-center gap-2 mb-2">${Navbar.mark}<span class="fs-5 fw-bold text-white">Blue Point Fasteners</span></div>
          <p class="mb-0" style="max-width: 34ch">Construction fastening products, with live stock so you can order what is on the shelf.</p>
        </div>
        <nav class="col-6 col-md-3" aria-label="Shop">
          <h2 class="h6 fw-bold text-white mb-3">Shop</h2>
          <ul class="list-unstyled mb-0 d-grid gap-2">
            <li><a class="link-light link-opacity-75 link-opacity-100-hover link-underline-opacity-0 link-underline-opacity-100-hover" href="products.html">All products</a></li>
            <li><a class="link-light link-opacity-75 link-opacity-100-hover link-underline-opacity-0 link-underline-opacity-100-hover" href="cart.html">Cart</a></li>
          </ul>
        </nav>
        <nav class="col-6 col-md-3" aria-label="Account">
          <h2 class="h6 fw-bold text-white mb-3">Account</h2>
          <ul class="list-unstyled mb-0 d-grid gap-2">
            <li><a class="link-light link-opacity-75 link-opacity-100-hover link-underline-opacity-0 link-underline-opacity-100-hover" href="orders.html">My orders</a></li>
            <li class="guest-link"><a class="link-light link-opacity-75 link-opacity-100-hover link-underline-opacity-0 link-underline-opacity-100-hover" href="login.html">Log in</a></li>
            <li class="guest-link"><a class="link-light link-opacity-75 link-opacity-100-hover link-underline-opacity-0 link-underline-opacity-100-hover" href="register.html">Create account</a></li>
          </ul>
        </nav>
      </div>
    </div>
    <div class="border-top border-light border-opacity-10">
      <div class="container py-3 small">© ${new Date().getFullYear()} Blue Point Fasteners</div>
    </div>
  </footer>`;
