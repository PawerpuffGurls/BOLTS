class Products {
  static list = [];

  static async load() {
    const data = await api("api/products.php");

    this.list = data.products.map(p => ({
      id: Number(p.product_id),
      itemNo: p.item_no,
      name: p.product_name,
      typeId: Number(p.type_id),
      category: String(p.type_name),
      image: p.image_path,
      price: Number(p.unit_price),
      stock: Number(p.stock_qty)
    }));

    CATEGORIES.splice(
      0,
      CATEGORIES.length,
      ...new Set(this.list.map(p => p.category))
    );
  }

  static all() {
    return this.list;
  }

  static find(id) {
    return this.list.find((p) => p.id === Number(id));
  }

  static search(query = "", category = "") {
    const q = query.toLowerCase();
    return this.list.filter(
      (p) =>
        (!category || Number(p.typeId) === Number(category)) &&
        (p.name.toLowerCase().includes(q) ||
          p.itemNo.toLowerCase().includes(q)),
    );
  }

  static async save(product) {
    await api("api/products.php", product);
    await this.load();
  }

  static async remove(id) {
    await api("api/products.php", { action: "delete", id });
    await this.load();
  }
}