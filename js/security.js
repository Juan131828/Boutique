const SecurityUtils = {
  escapeHTML(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  },

  isSafeImageUrl(url) {
    if (!url) return false;
    if (url.startsWith("data:image/")) return true;
    try {
      const parsed = new URL(url);
      return parsed.protocol === "https:";
    } catch {
      return false;
    }
  },

  async hashPin(pin) {
    const encoder = new TextEncoder();
    const data = encoder.encode("KICKS_RD_SALT::" + pin);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(hashBuffer))
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
  }
};

const AdminAuthManager = {
  isAuthenticated: false,
  failedAttempts: 0,
  lockUntil: 0,
  inactivityTimer: null,

  async init() {
    if (!localStorage.getItem(AppConfig.PIN_HASH_KEY)) {
      const defaultHash = await SecurityUtils.hashPin(AppConfig.DEFAULT_PIN);
      localStorage.setItem(AppConfig.PIN_HASH_KEY, defaultHash);
    }
  },

  async verifyPin(inputPin) {
    const now = Date.now();
    if (now < this.lockUntil) {
      const secs = Math.ceil((this.lockUntil - now) / 1000);
      return { ok: false, message: `Bloqueado por seguridad. Espera ${secs}s.` };
    }

    const inputHash = await SecurityUtils.hashPin(inputPin.trim());
    const storedHash = localStorage.getItem(AppConfig.PIN_HASH_KEY);

    if (inputHash === storedHash) {
      this.isAuthenticated = true;
      this.failedAttempts = 0;
      this.resetInactivityTimer();
      return { ok: true };
    }

    this.failedAttempts += 1;
    if (this.failedAttempts >= 4) {
      this.lockUntil = Date.now() + 60000;
      this.failedAttempts = 0;
      return { ok: false, message: "4 intentos fallidos. Bloqueado por 60 segundos." };
    }
    return { ok: false, message: `PIN incorrecto (${this.failedAttempts}/4 intentos).` };
  },

  async changePin(newPin) {
    if (!/^\d{4,8}$/.test(newPin)) return false;
    const newHash = await SecurityUtils.hashPin(newPin);
    localStorage.setItem(AppConfig.PIN_HASH_KEY, newHash);
    return true;
  },

  resetInactivityTimer() {
    clearTimeout(this.inactivityTimer);
    if (this.isAuthenticated) {
      this.inactivityTimer = setTimeout(() => {
        this.logout();
        BoutiqueApp.showToast("🔒 Sesión de administrador cerrada por inactividad");
      }, 15 * 60 * 1000);
    }
  },

  logout() {
    this.isAuthenticated = false;
    clearTimeout(this.inactivityTimer);
  }
};
