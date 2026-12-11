const BoutiqueApp = {
  selectedBrand: "Nike",
  selectedCategory: "todos",
  searchQuery: "",
  sortBy: "featured",
  slideIndex: 0,
  selectedSizes: {},

  async init() {
    await AdminAuthManager.init();
    StoreRepository.init();
    CartManager.init();

    this.renderTrendingSlider();
    this.renderBrandsSection();
    this.renderCatalog();
    this.renderCart();
    this.bindEvents();
    AnimationEngine.init();
  },

  formatRD(amount) {
    return `${AppConfig.CURRENCY} ${Number(amount).toLocaleString("es-DO")}`;
  },

  bindEvents() {
    document.getElementById("global-search")?.addEventListener("input", (e) => {
      this.searchQuery = e.target.value.toLowerCase().trim();
      this.renderCatalog();
    });

    document.getElementById("sort-select")?.addEventListener("change", (e) => {
      this.sortBy = e.target.value;
      this.renderCatalog();
    });

    document.querySelectorAll(".cat-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".cat-btn").forEach(b => {
          b.className = "cat-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-white text-slate-700 border border-slate-200 hover:border-[#002D62]";
        });
        btn.className = "cat-btn active px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-[#002D62] text-white shadow";
        this.selectedCategory = btn.dataset.cat;
        this.renderCatalog();
      });
    });

    document.addEventListener("click", () => {
      if (AdminAuthManager.isAuthenticated) AdminAuthManager.resetInactivityTimer();
    });
  },

  renderTrendingSlider() {
    const trending = StoreRepository.products.filter(p => p.trending).slice(0, 8);
    const track = document.getElementById("trending-track");
    const dots = document.getElementById("trending-dots");
    if (!track || !dots) return;

    track.innerHTML = trending.map(item => {
      const currentSize = this.selectedSizes[item.id] || item.sizes[0];
      return `
        <div class="w-full shrink-0 grid md:grid-cols-2 gap-6 p-6 sm:p-10 items-center">
          <div class="relative bg-slate-100 rounded-2xl overflow-hidden h-64 sm:h-80">
            <span class="absolute top-3 left-3 z-10 px-3 py-1 rounded-full bg-[#CE1126] text-white text-xs font-extrabold">🔥 TENDENCIA RD</span>
            <img src="${SecurityUtils.escapeHTML(item.image)}" alt="${SecurityUtils.escapeHTML(item.name)}" class="w-full h-full object-cover" />
          </div>
          <div class="space-y-4">
            <span class="text-xs font-extrabold uppercase tracking-wider text-[#002D62]">${SecurityUtils.escapeHTML(item.brand)}</span>
            <h3 class="text-2xl sm:text-3xl font-extrabold text-slate-900">${SecurityUtils.escapeHTML(item.name)}</h3>
            <p class="text-2xl font-extrabold text-[#CE1126]">${this.formatRD(item.price)}</p>
            <div>
              <p class="text-xs font-bold text-slate-500 mb-2">Selecciona tu talla:</p>
              <div class="flex flex-wrap gap-2">
                ${item.sizes.map(sz => `
                  <button onclick="BoutiqueApp.selectProductSize('${item.id}', '${SecurityUtils.escapeHTML(sz)}')"
                    class="px-3 py-1.5 rounded-xl text-xs font-bold border ${currentSize === sz ? "bg-[#002D62] text-white border-[#002D62]" : "bg-white text-slate-700 border-slate-200"}">
                    ${SecurityUtils.escapeHTML(sz)}
                  </button>
                `).join("")}
              </div>
            </div>
            <button onclick="BoutiqueApp.addToCart('${item.id}')"
              class="btn-dynamic px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#002D62] to-[#CE1126] text-white font-extrabold text-sm shadow-lg">
              🛒 Agregar al Bulto
            </button>
          </div>
        </div>
      `;
    }).join("");

    dots.innerHTML = trending.map((_, i) => `
      <button onclick="BoutiqueApp.goToSlide(${i})" class="h-2.5 rounded-full transition-all ${i === this.slideIndex ? "w-8 bg-[#CE1126]" : "w-2.5 bg-slate-300"}"></button>
    `).join("");

    track.style.transform = `translateX(-${this.slideIndex * 100}%)`;
  },

  nextSlide() {
    const count = Math.min(8, StoreRepository.products.filter(p => p.trending).length);
    if (!count) return;
    this.slideIndex = (this.slideIndex + 1) % count;
    this.renderTrendingSlider();
  },

  prevSlide() {
    const count = Math.min(8, StoreRepository.products.filter(p => p.trending).length);
    if (!count) return;
    this.slideIndex = (this.slideIndex - 1 + count) % count;
    this.renderTrendingSlider();
  },

  goToSlide(idx) {
    this.slideIndex = idx;
    this.renderTrendingSlider();
  },

  renderBrandsSection() {
    const brandsGrid = document.getElementById("brands-grid");
    if (!brandsGrid) return;

    brandsGrid.innerHTML = AppConfig.BRANDS.map(b => {
      const count = StoreRepository.products.filter(p => p.brand === b.name && p.category === "tenis").length;
      const isSelected = this.selectedBrand === b.name;
      return `
        <button onclick="BoutiqueApp.selectBrand('${b.name}')"
          class="btn-dynamic text-left p-5 rounded-2xl border transition-all ${isSelected ? `bg-gradient-to-br ${b.accent} text-white shadow-xl scale-[1.02]` : "bg-white text-slate-900 border-slate-200 hover:border-[#002D62]"}">
          <div class="flex items-center justify-between mb-2">
            <span class="font-extrabold text-lg">${b.name}</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-extrabold ${isSelected ? "bg-white/20 text-white" : "bg-slate-100 text-[#002D62]"}">${count} pares</span>
          </div>
          <p class="text-xs ${isSelected ? "text-white/80" : "text-slate-500"}">${b.tagline}</p>
        </button>
      `;
    }).join("");

    const brandShoes = StoreRepository.products.filter(p => p.brand === this.selectedBrand && p.category === "tenis");
    document.getElementById("selected-brand-title").textContent = `Tenis ${this.selectedBrand} Disponibles`;
    document.getElementById("brand-count-pill").textContent = `${brandShoes.length} modelos`;
    document.getElementById("brand-shoes-grid").innerHTML = brandShoes.map(p => this.renderProductCard(p)).join("");
  },

  selectBrand(brandName) {
    this.selectedBrand = brandName;
    this.renderBrandsSection();
  },

  renderCatalog() {
    let list = [...StoreRepository.products];
    if (this.selectedCategory !== "todos") {
      list = list.filter(p => p.category === this.selectedCategory);
    }
    if (this.searchQuery) {
      list = list.filter(p =>
        p.name.toLowerCase().includes(this.searchQuery) ||
        p.brand.toLowerCase().includes(this.searchQuery)
      );
    }
    if (this.sortBy === "price-asc") list.sort((a, b) => a.price - b.price);
    if (this.sortBy === "price-desc") list.sort((a, b) => b.price - a.price);

    const grid = document.getElementById("catalog-grid");
    if (!grid) return;
    grid.innerHTML = list.length
      ? list.map(p => this.renderProductCard(p)).join("")
      : `<p class="col-span-full text-center py-10 text-slate-500 font-semibold">No encontramos artículos con esa búsqueda.</p>`;
  },

  renderProductCard(product) {
    const currentSize = this.selectedSizes[product.id] || product.sizes[0];
    return `
      <article class="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col">
        <div class="relative h-52 bg-slate-100 overflow-hidden">
          <span class="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-slate-900/80 text-white text-[11px] font-bold">
            ${SecurityUtils.escapeHTML(product.brand)}
          </span>
          ${product.trending ? `<span class="absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-[#CE1126] text-white text-[11px] font-extrabold">🔥 HOT</span>` : ""}
          <img src="${SecurityUtils.escapeHTML(product.image)}" alt="${SecurityUtils.escapeHTML(product.name)}" loading="lazy" class="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
        </div>
        <div class="p-4 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <h4 class="font-extrabold text-sm text-slate-900 line-clamp-2">${SecurityUtils.escapeHTML(product.name)}</h4>
            <p class="font-extrabold text-base text-[#CE1126] mt-1">${this.formatRD(product.price)}</p>
          </div>
          <div class="flex flex-wrap gap-1">
            ${product.sizes.slice(0, 5).map(sz => `
              <button onclick="BoutiqueApp.selectProductSize('${product.id}', '${SecurityUtils.escapeHTML(sz)}')"
                class="px-2 py-1 rounded-lg text-[11px] font-bold border ${currentSize === sz ? "bg-[#002D62] text-white border-[#002D62]" : "bg-slate-50 text-slate-600 border-slate-200"}">
                ${SecurityUtils.escapeHTML(sz)}
              </button>
            `).join("")}
          </div>
          <button onclick="BoutiqueApp.addToCart('${product.id}')"
            class="btn-dynamic w-full py-2.5 rounded-xl bg-slate-900 hover:bg-[#002D62] text-white text-xs font-extrabold transition-colors">
            + Agregar al Bulto
          </button>
        </div>
      </article>
    `;
  },

  selectProductSize(productId, size) {
    this.selectedSizes[productId] = size;
    this.renderTrendingSlider();
    this.renderBrandsSection();
    this.renderCatalog();
  },

  addToCart(productId) {
    const product = StoreRepository.products.find(p => p.id === productId);
    if (!product) return;
    const size = this.selectedSizes[product.id] || product.sizes[0];
    CartManager.add(product, size);
    this.renderCart();
    this.showToast(`✅ ${product.name} (${size}) agregado al bulto`);
  },

  toggleCart(open) {
    const drawer = document.getElementById("cart-drawer");
    if (!drawer) return;
    drawer.classList.toggle("hidden", !open);
  },

  renderCart() {
    const badge = document.getElementById("cart-badge");
    const list = document.getElementById("cart-items");
    const zone = document.getElementById("delivery-zone")?.value || "sd";
    if (!badge || !list) return;

    badge.textContent = CartManager.getTotalCount();

    if (!CartManager.items.length) {
      list.innerHTML = `<p class="text-center text-slate-400 text-sm py-12">Tu bulto está vacío todavía, de lo mío.</p>`;
    } else {
      list.innerHTML = CartManager.items.map(item => `
        <div class="flex gap-3 items-center bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
          <img src="${SecurityUtils.escapeHTML(item.image)}" class="w-16 h-16 rounded-xl object-cover" />
          <div class="flex-1 min-w-0">
            <h5 class="font-bold text-xs text-slate-900 truncate">${SecurityUtils.escapeHTML(item.name)}</h5>
            <p class="text-[11px] text-slate-500">Talla: ${SecurityUtils.escapeHTML(item.size)}</p>
            <p class="font-extrabold text-xs text-[#CE1126]">${this.formatRD(item.price * item.qty)}</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button onclick="BoutiqueApp.changeCartQty('${item.key}', -1)" class="w-7 h-7 rounded-lg bg-white border font-bold">-</button>
            <span class="text-xs font-extrabold w-5 text-center">${item.qty}</span>
            <button onclick="BoutiqueApp.changeCartQty('${item.key}', 1)" class="w-7 h-7 rounded-lg bg-white border font-bold">+</button>
          </div>
        </div>
      `).join("");
    }

    const totals = CartManager.getTotals(zone);
    document.getElementById("cart-subtotal").textContent = this.formatRD(totals.subtotal);
    document.getElementById("cart-shipping").textContent = totals.shipping === 0 ? "GRATIS" : this.formatRD(totals.shipping);
    document.getElementById("cart-total").textContent = this.formatRD(totals.total);
  },

  changeCartQty(key, delta) {
    CartManager.updateQty(key, delta);
    this.renderCart();
  },

  checkoutWhatsApp() {
    if (!CartManager.items.length) {
      this.showToast("⚠️ Agrega al menos un artículo primero");
      return;
    }
    const zoneEl = document.getElementById("delivery-zone");
    const zone = zoneEl?.value || "sd";
    const zoneLabel = zoneEl?.options[zoneEl.selectedIndex]?.text || "Santo Domingo";
    const totals = CartManager.getTotals(zone);

    const lines = CartManager.items.map(
      i => `• ${i.qty}x ${i.name} (Talla: ${i.size}) - ${this.formatRD(i.price * i.qty)}`
    );
    const msg = [
      "🇩🇴 *¡KLK Kicks & Style RD!* Quiero hacer este pedido:",
      "",
      ...lines,
      "",
      `📍 *Entrega:* ${zoneLabel}`,
      `💵 *Total:* ${this.formatRD(totals.total)}`,
      "¿Me confirman disponibilidad y cuenta para transferir?"
    ].join("\n");

    window.open(`https://wa.me/${AppConfig.WHATSAPP_PHONE}?text=${encodeURIComponent(msg)}`, "_blank");
  },

  handleAdminButtonClick() {
    if (AdminAuthManager.isAuthenticated) {
      this.openAdminModal();
    } else {
      document.getElementById("login-modal").classList.replace("hidden", "flex");
      document.getElementById("admin-pin-input").focus();
    }
  },

  closeLoginModal() {
    document.getElementById("login-modal").classList.replace("flex", "hidden");
    document.getElementById("login-error-msg").textContent = "";
    document.getElementById("admin-pin-input").value = "";
  },

  async submitAdminLogin() {
    const pin = document.getElementById("admin-pin-input").value;
    const res = await AdminAuthManager.verifyPin(pin);
    if (res.ok) {
      this.closeLoginModal();
      document.getElementById("admin-lock-icon").textContent = "🔓";
      this.openAdminModal();
      this.showToast("🔓 Modo Administrador desbloqueado");
    } else {
      document.getElementById("login-error-msg").textContent = res.message;
    }
  },

  openAdminModal() {
    document.getElementById("admin-modal").classList.replace("hidden", "flex");
    this.renderAdminInventory();
  },

  closeAdminModal() {
    document.getElementById("admin-modal").classList.replace("flex", "hidden");
  },

  logoutAdmin() {
    AdminAuthManager.logout();
    document.getElementById("admin-lock-icon").textContent = "🔒";
    this.closeAdminModal();
    this.showToast("🔒 Panel bloqueado");
  },

  switchAdminTab(tab) {
    const addForm = document.getElementById("new-product-form");
    const invTab = document.getElementById("admin-inventory-tab");
    const addBtn = document.getElementById("tab-add-btn");
    const invBtn = document.getElementById("tab-inv-btn");

    if (tab === "add") {
      addForm.classList.remove("hidden");
      invTab.classList.add("hidden");
      addBtn.className = "px-4 py-2 rounded-t-xl bg-white text-[#002D62] font-extrabold text-xs border-t border-x border-slate-200";
      invBtn.className = "px-4 py-2 rounded-t-xl text-slate-600 font-bold text-xs";
    } else {
      addForm.classList.add("hidden");
      invTab.classList.remove("hidden");
      invBtn.className = "px-4 py-2 rounded-t-xl bg-white text-[#002D62] font-extrabold text-xs border-t border-x border-slate-200";
      addBtn.className = "px-4 py-2 rounded-t-xl text-slate-600 font-bold text-xs";
      this.renderAdminInventory();
    }
  },

  previewUploadedImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 3 * 1024 * 1024) {
      this.showToast("⚠️ Solo imágenes JPG/PNG/WebP menores a 3 MB");
      event.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      document.getElementById("prod-preview").src = e.target.result;
    };
    reader.readAsDataURL(file);
  },

  handleNewProductSubmit(e) {
    e.preventDefault();
    if (!AdminAuthManager.isAuthenticated) return;

    const name = document.getElementById("prod-name").value.trim();
    const price = Number(document.getElementById("prod-price").value);
    const category = document.getElementById("prod-category").value;
    const brand = document.getElementById("prod-brand").value;
    const sizes = document.getElementById("prod-sizes").value.split(",").map(s => s.trim()).filter(Boolean);
    const urlInput = document.getElementById("prod-image-url").value.trim();
    const previewSrc = document.getElementById("prod-preview").src;
    const image = SecurityUtils.isSafeImageUrl(urlInput) ? urlInput : previewSrc;
    const trending = document.getElementById("prod-trending").checked;

    StoreRepository.addProduct({ name, price, category, brand, sizes: sizes.length ? sizes : ["Única"], image, trending });
    e.target.reset();
    this.renderTrendingSlider();
    this.renderBrandsSection();
    this.renderCatalog();
    this.renderAdminInventory();
    this.showToast("✅ Artículo publicado en la tienda");
  },

  renderAdminInventory() {
    document.getElementById("admin-inv-count").textContent = StoreRepository.products.length;
    const list = document.getElementById("admin-inventory-list");
    list.innerHTML = StoreRepository.products.map(p => `
      <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
        <div class="min-w-0">
          <p class="font-extrabold truncate">${SecurityUtils.escapeHTML(p.name)}</p>
          <p class="text-slate-500">${SecurityUtils.escapeHTML(p.brand)} • ${this.formatRD(p.price)}</p>
        </div>
        <div class="flex items-center gap-1.5 shrink-0">
          <button onclick="BoutiqueApp.toggleProductTrending('${p.id}')" class="px-2.5 py-1 rounded-lg font-bold ${p.trending ? "bg-amber-400 text-slate-950" : "bg-slate-200 text-slate-600"}">
            🔥
          </button>
          <button onclick="BoutiqueApp.deleteProductAdmin('${p.id}')" class="px-2.5 py-1 rounded-lg bg-red-600 text-white font-bold">
            Eliminar
          </button>
        </div>
      </div>
    `).join("");
  },

  toggleProductTrending(id) {
    if (!AdminAuthManager.isAuthenticated) return;
    StoreRepository.toggleTrending(id);
    this.renderTrendingSlider();
    this.renderCatalog();
    this.renderAdminInventory();
  },

  deleteProductAdmin(id) {
    if (!AdminAuthManager.isAuthenticated) return;
    StoreRepository.deleteProduct(id);
    this.renderTrendingSlider();
    this.renderBrandsSection();
    this.renderCatalog();
    this.renderAdminInventory();
    this.showToast("🗑️ Producto eliminado");
  },

  async promptChangePin() {
    const newPin = prompt("Escribe tu nuevo PIN numérico (4 a 8 dígitos):");
    if (!newPin) return;
    const ok = await AdminAuthManager.changePin(newPin.trim());
    this.showToast(ok ? "🔑 PIN actualizado correctamente" : "⚠️ El PIN debe tener de 4 a 8 números");
  },

  resetDefaultCatalog() {
    if (!AdminAuthManager.isAuthenticated) return;
    StoreRepository.reset();
    this.renderTrendingSlider();
    this.renderBrandsSection();
    this.renderCatalog();
    this.renderAdminInventory();
    this.showToast("↺ Catálogo restaurado con 80 tenis + ropa");
  },

  showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("opacity-0");
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => toast.classList.add("opacity-0"), 3000);
  }
};

document.addEventListener("DOMContentLoaded", () => BoutiqueApp.init());
