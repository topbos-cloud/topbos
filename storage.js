/* ==========================================================================
   TOPBOS — Storage Manager (localStorage)
   Mengelola riwayat transaksi dan jumlah badge di navigasi.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});

  function getStorageKey() {
    var cfg = Topbos.state && Topbos.state.config;
    return (cfg && cfg.storageKeys && cfg.storageKeys.transactions) || "topbos_unified_transactions_v1";
  }

  function getTransactions() {
    try {
      var raw = localStorage.getItem(getStorageKey());
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveTransaction(tx) {
    var list = getTransactions();
    list.unshift(tx);
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(list.slice(0, 50)));
    } catch (e) {}
    updateTxBadge();
    return tx;
  }

  function getTransactionByInvoice(inv) {
    var list = getTransactions();
    for (var i = 0; i < list.length; i++) {
      if (list[i].invoice === inv) return list[i];
    }
    return list[0] || null;
  }

  function updateTransaction(inv, patch) {
    var list = getTransactions();
    for (var i = 0; i < list.length; i++) {
      if (list[i].invoice === inv) {
        Object.keys(patch).forEach(function (k) {
          list[i][k] = patch[k];
        });
      }
    }
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(list));
    } catch (e) {}
    updateTxBadge();
  }

  function updateTxBadge() {
    var badge = document.getElementById("tbNavTxCount");
    if (!badge) return;
    var list = getTransactions();
    if (list.length > 0) {
      badge.textContent = list.length;
      badge.style.display = "inline-flex";
    } else {
      badge.style.display = "none";
    }
  }

  Topbos.storage = {
    getTransactions: getTransactions,
    saveTransaction: saveTransaction,
    getTransactionByInvoice: getTransactionByInvoice,
    updateTransaction: updateTransaction,
    updateTxBadge: updateTxBadge
  };
})(window);
