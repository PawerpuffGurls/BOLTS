class Favicon {
  static path = "images/favicon/logo.svg";

  static render() {
    const link = document.createElement("link");
    link.rel = "icon";
    link.type = "image/svg+xml";
    link.href = this.path;
    document.head.appendChild(link);
  }
}

Favicon.render();
