const StoreRepository = {
  products: [],

  init() {
    const saved = localStorage.getItem(AppConfig.STORAGE_KEY);
    if (saved) {
      try {
        this.products = JSON.parse(saved);
        return;
      } catch {
        // fallback al catálogo inicial
      }
    }
    this.products = this.buildDefaultCatalog();
    this.save();
  },

  save() {
    localStorage.setItem(AppConfig.STORAGE_KEY, JSON.stringify(this.products));
  },

  reset() {
    this.products = this.buildDefaultCatalog();
    this.save();
  },

  addProduct(item) {
    this.products.unshift({
      id: "prod_" + Date.now(),
      ...item
    });
    this.save();
  },

  deleteProduct(id) {
    this.products = this.products.filter(p => p.id !== id);
    this.save();
  },

  toggleTrending(id) {
    const target = this.products.find(p => p.id === id);
    if (target) {
      target.trending = !target.trending;
      this.save();
    }
  },

  buildDefaultCatalog() {
    const shoeImages = [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80"
    ];

    const brandCatalogs = {
      Nike: [
        "Nike Zoom Vomero 5 Platinum Tint", "Nike Zoom Vomero 5 Oatmeal", "Nike Zoom Vomero 5 Triple Black",
        "Nike Zoom Vomero 5 Supersonic", "Nike Mind 001 Pure Platinum", "Nike Mind 001 Obsidian Crimson",
        "Nike Mind Mule Anthracite", "Nike Dunk Low Retro Panda", "Nike SB Dunk Low Jarritos",
        "Nike Air Force 1 '07 Triple White", "Nike Air Force 1 Supreme Black", "Nike Air Max 95 Neon",
        "Nike Air Max 90 Infrared", "Nike Air Max Plus TN Sunset", "Nike P-6000 Metallic Silver",
        "Nike Shox TL Black Metallic", "Nike Cortez Leather Classic", "Nike Blazer Mid '77 Vintage",
        "Nike Air Tech Challenge II", "Nike Killshot 2 Midnight Navy"
      ],
      Jordan: [
        "Air Jordan 1 High Lost & Found", "Air Jordan 1 Low Travis Scott Mocha", "Air Jordan 1 High University Blue",
        "Air Jordan 4 Retro Military Black", "Air Jordan 4 Bred Reimagined", "Air Jordan 4 SB Pine Green",
        "Air Jordan 4 Retro Thunder", "Air Jordan 4 Black Cat", "Air Jordan 3 White Cement Reimagined",
        "Air Jordan 3 Black Cement", "Air Jordan 5 Retro UNC", "Air Jordan 6 Carmine",
        "Air Jordan 11 Retro Concord", "Air Jordan 11 Gratitude", "Air Jordan 1 Low Wolf Grey",
        "Air Jordan 1 Mid Bred Toe", "Air Jordan 4 Frozen Moments", "Air Jordan 12 Flu Game",
        "Air Jordan 13 He Got Game", "Air Jordan Spizike Low Toro"
      ],
      "New Balance": [
        "New Balance 550 White Forest Green", "New Balance 550 UNC Blue", "New Balance 550 Sea Salt Cream",
        "New Balance 550 Burgundy", "New Balance 550 Triple White", "New Balance 9060 Sea Salt",
        "New Balance 9060 Rain Cloud", "New Balance 9060 Triple Black", "New Balance 9060 Quartz Grey",
        "New Balance 1906R Silver Metallic", "New Balance 1906D Protection Pack", "New Balance 2002R Phantom",
        "New Balance 2002R Rain Cloud", "New Balance 530 White Silver Navy", "New Balance 990v6 Grey",
        "New Balance 574 Core Grey", "New Balance 327 Moonbeam", "New Balance 991v2 Stone Island",
        "New Balance 1000 Silver Metallic", "New Balance WRPD Runner Black"
      ],
      Adidas: [
        "Adidas Campus 00s Core Black", "Adidas Campus 00s Grey White", "Adidas Campus 00s Dark Green",
        "Adidas Samba OG Cloud White", "Adidas Samba OG Core Black", "Adidas Gazelle Indoor Collegiate Green",
        "Adidas Gazelle Bold Pink Glow", "Adidas Handball Spezial Earth Strata", "Adidas Handball Spezial Light Blue",
        "Adidas AE 1 Anthony Edwards", "Adidas Forum Low White Royal", "Adidas Forum Buckle Bad Bunny",
        "Adidas Yeezy Boost 350 V2 Onyx", "Adidas Yeezy Slide Pure", "Adidas Ultraboost 1.0 Triple White",
        "Adidas Superstar Classic White", "Adidas Stan Smith Lux", "Adidas Rivalry Low 86",
        "Adidas SL 72 RS Blue", "Adidas Adimatic Core Black"
      ]
    };

    const items = [];
    let idx = 1;

    Object.entries(brandCatalogs).forEach(([brand, models]) => {
      models.forEach((modelName, mIdx) => {
        const isHot = mIdx < 2 || modelName.includes("Vomero 5") || modelName.includes("Nike Mind");
        items.push({
          id: `shoe_${idx++}`,
          name: modelName,
          brand,
          category: "tenis",
          price: 6800 + ((mIdx * 450) % 4200),
          sizes: ["7.5 US", "8 US", "8.5 US", "9 US", "9.5 US", "10 US", "10.5 US", "11 US"],
          image: shoeImages[(mIdx + brand.length) % shoeImages.length],
          trending: isHot && mIdx < 3
        });
      });
    });

    const apparel = [
      {
        id: "cloth_1",
        name: "Poloche Heavyweight Boxy RD Blanco",
        brand: "Kicks RD",
        category: "poloches",
        price: 1650,
        sizes: ["S", "M", "L", "XL"],
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80",
        trending: false
      },
      {
        id: "cloth_2",
        name: "Poloche Oversized Street Negro Obsidiana",
        brand: "Kicks RD",
        category: "poloches",
        price: 1750,
        sizes: ["S", "M", "L", "XL"],
        image: "https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?auto=format&fit=crop&w=800&q=80",
        trending: false
      },
      {
        id: "cloth_3",
        name: "Pantalón Cargo Parachute Ripstop Oliva",
        brand: "Kicks RD",
        category: "pantalones",
        price: 2950,
        sizes: ["28", "30", "32", "34", "36"],
        image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80",
        trending: false
      },
      {
        id: "cloth_4",
        name: "Jean Baggy Skater Wash Azul Claro",
        brand: "Kicks RD",
        category: "pantalones",
        price: 3200,
        sizes: ["28", "30", "32", "34", "36"],
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80",
        trending: false
      },
      {
        id: "cloth_5",
        name: "Pack 3 Pares Medias Crew Deportivas Nike Style",
        brand: "Nike",
        category: "medias",
        price: 850,
        sizes: ["Única (7-12 US)"],
        image: "https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?auto=format&fit=crop&w=800&q=80",
        trending: false
      },
      {
        id: "cloth_6",
        name: "Pack 3 Boxers Algodón Premium Elástico",
        brand: "Kicks RD",
        category: "interiores",
        price: 1350,
        sizes: ["S", "M", "L", "XL"],
        image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80",
        trending: false
      }
    ];

    return [...items, ...apparel];
  }
};
