/* ==========================================================================
   TOPBOS — Hash Router
   Mengatur perpindahan halaman SPA tanpa reload menggunakan hash URL.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});

  function normalizeRoute(hash) {
    var clean = String(hash || "").replace(/^#\/?/, "").toLowerCase();
    if (
      clean === "royal-dream" ||
      clean === "higgs-domino" ||
      clean === "bongkar" ||
      clean === "transaksi" ||
      clean === "pembayaran"
    ) {
      return clean;
    }
    return "home";
  }

  function updateNav(route) {
    var navRoute =
      route === "royal-dream" || route === "higgs-domino"
        ? "royal-dream"
        : route === "pembayaran"
          ? "transaksi"
          : route;
    document.querySelectorAll("[data-route]").forEach(function (el) {
      el.classList.toggle("is-active", el.getAttribute("data-route") === navRoute);
    });
  }

  function mount(route) {
    if (Topbos.state.timerInterval) {
      clearInterval(Topbos.state.timerInterval);
      Topbos.state.timerInterval = null;
    }
    if (Topbos.state.bannerTimer) {
      clearInterval(Topbos.state.bannerTimer);
      Topbos.state.bannerTimer = null;
    }

    var appRoot = document.getElementById("tbAppRoot");
    if (!appRoot) return;

    updateNav(route);
    var views = Topbos.views || {};
    if (route === "royal-dream" || route === "higgs-domino") {
      views.topup(appRoot, route);
    } else if (route === "bongkar") {
      views.bongkar(appRoot);
    } else if (route === "pembayaran") {
      views.pembayaran(appRoot);
    } else if (route === "transaksi") {
      views.transaksi(appRoot);
    } else {
      views.home(appRoot);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  Topbos.router = {
    normalizeRoute: normalizeRoute,
    updateNav: updateNav,
    mount: mount
  };
})(window);
