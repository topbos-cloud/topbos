/* ==========================================================================
   TOPBOS — Application Entry Point
   Inisialisasi konfigurasi, tombol WhatsApp mengambang, badge, dan router.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});

  function syncBrandAndFloatWa() {
    var waFloat = document.getElementById("tbWaFloatBtn");
    var wa = Topbos.state.config.whatsapp;
    if (waFloat && wa) {
      waFloat.href = Topbos.utils.getWaUrl(wa.floatText || wa.csText);
    }
  }

  function init() {
    Topbos.loadData().then(function () {
      syncBrandAndFloatWa();
      Topbos.storage.updateTxBadge();

      window.addEventListener("hashchange", function () {
        Topbos.router.mount(Topbos.router.normalizeRoute(window.location.hash));
      });

      if (!window.location.hash) {
        history.replaceState(null, "", "#home");
      }
      Topbos.router.mount(Topbos.router.normalizeRoute(window.location.hash));
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
