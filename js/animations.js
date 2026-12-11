const AnimationEngine = {
  init() {
    this.initLiquidNav();
    this.initRipples();
    this.initMagneticButtons();
  },

  initLiquidNav() {
    const container = document.getElementById("nav-links-container");
    const pill = document.getElementById("liquid-pill");
    if (!container || !pill) return;

    const links = container.querySelectorAll("[data-nav]");
    const movePill = (el) => {
      pill.style.width = `${el.offsetWidth}px`;
      pill.style.left = `${el.offsetLeft}px`;
    };

    const active = container.querySelector(".nav-item.active") || links[0];
    if (active) movePill(active);

    links.forEach(link => {
      link.addEventListener("mouseenter", () => movePill(link));
      link.addEventListener("click", () => {
        links.forEach(l => l.classList.remove("active"));
        link.classList.add("active");
        movePill(link);
      });
    });

    container.addEventListener("mouseleave", () => {
      const current = container.querySelector(".nav-item.active") || links[0];
      if (current) movePill(current);
    });
  },

  initRipples() {
    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".btn-dynamic");
      if (!btn) return;

      const circle = document.createElement("span");
      const diameter = Math.max(btn.clientWidth, btn.clientHeight);
      const rect = btn.getBoundingClientRect();

      circle.style.width = circle.style.height = `${diameter}px`;
      circle.style.left = `${e.clientX - rect.left - diameter / 2}px`;
      circle.style.top = `${e.clientY - rect.top - diameter / 2}px`;
      circle.classList.add("ripple-wave");

      const existing = btn.querySelector(".ripple-wave");
      if (existing) existing.remove();
      btn.appendChild(circle);
    });
  },

  initMagneticButtons() {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    document.querySelectorAll("[data-magnetic]").forEach(btn => {
      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const x = (e.clientX - rect.left - rect.width / 2) * 0.2;
        const y = (e.clientY - rect.top - rect.height / 2) * 0.2;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.transform = "translate(0px, 0px)";
      });
    });
  }
};
