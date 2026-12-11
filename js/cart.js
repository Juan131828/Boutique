const CartManager = {
  items: [],

  init() {
    const saved = localStorage.getItem(AppConfig.CART_KEY);
    if (saved) {
      try {
        this.items = JSON.parse(saved);
      } catch {
        this.items = [];
      }
    }
  },

  save() {
    localStorage.setItem(AppConfig.CART_KEY, JSON.stringify(this.items));
  },

  add(product, size) {
    const key = `${product.id}_${size}`;
    const existing = this.items.find(i => i.key === key);
    if (existing) {
      existing.qty += 1;
    } else {
      this.items.push({
        key,
        id: product.id,
        name: product.name,
        brand: product.brand,
        price: product.price,
        image: product.image,
        size,
        qty: 1
      });
    }
    this.save();
  },

  updateQty(key, delta) {
    const item = this.items.find(i => i.key === key);
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) {
      this.items = this.items.filter(i => i.key !== key);
    }
    this.save();
  },

  getTotalCount() {
    return this.items.reduce((acc, item) => acc + item.qty, 0);
  },

  getTotals(zone = "sd") {
    const subtotal = this.items.reduce((acc, item) => acc + item.price * item.qty, 0);
    let shipping = AppConfig.SHIPPING_RATES[zone] ?? 250;
    if (subtotal === 0 || (zone === "sd" && subtotal >= AppConfig.FREE_SHIPPING_SD_MIN)) {
      shipping = 0;
    }
    return {
      subtotal,
      shipping,
      total: subtotal + shipping
    };
  }
};
