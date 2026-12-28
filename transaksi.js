/* ==========================================================================
   TOPBOS — View: Cek & Riwayat Transaksi
   Pencarian transaksi berdasarkan ID, WhatsApp/Rekening, Invoice & tipe.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});
  Topbos.views = Topbos.views || {};

  Topbos.views.transaksi = function (appRoot) {
    var esc = Topbos.utils.escapeHtml;
    var filterType = "all";
    var qId = Topbos.state.lastLookup.player_id || "";
    var qPhone = Topbos.state.lastLookup.phone || "";

    appRoot.innerHTML =
      '<div style="max-width:860px;margin:0 auto;">' +
        '<div class="tb-page-header">' +
          '<a href="#home" class="tb-back-link"><i class="bi bi-arrow-left"></i> Kembali ke Beranda</a>' +
        '</div>' +
        '<div class="tb-card" style="margin-bottom:18px;">' +
          '<h1 style="margin:0 0 6px;font-family:\'Space Grotesk\',sans-serif;font-size:24px;">Cek &amp; Riwayat Transaksi</h1>' +
          '<p style="margin:0 0 16px;font-size:13px;color:var(--tb-muted);">Cari transaksi berdasarkan ID Pengguna, nomor WhatsApp, atau Invoice.</p>' +
          '<div class="tb-form-grid" style="margin-bottom:14px;">' +
            '<input type="text" id="tbTxSearchId" class="tb-input" placeholder="ID Pengguna / Invoice..." value="' + esc(qId) + '">' +
            '<input type="text" id="tbTxSearchPhone" class="tb-input" placeholder="Nomor WhatsApp / Rekening..." value="' + esc(qPhone) + '">' +
          '</div>' +
          '<div class="tb-filter-pills">' +
            '<button type="button" class="tb-filter-pill is-active" data-tx-type="all">Semua</button>' +
            '<button type="button" class="tb-filter-pill" data-tx-type="topup">Top Up Chip</button>' +
            '<button type="button" class="tb-filter-pill" data-tx-type="bongkar">Bongkar Chip</button>' +
          '</div>' +
        '</div>' +
        '<div id="tbTxResults" class="tb-tx-list"></div>' +
      '</div>';

    var idIn = document.getElementById("tbTxSearchId");
    var phIn = document.getElementById("tbTxSearchPhone");
    var resultsEl = document.getElementById("tbTxResults");

    function renderList() {
      var all = Topbos.storage.getTransactions();
      var sId = idIn.value.trim().toLowerCase();
      var sPh = phIn.value.replace(/\D/g, "");
      var filtered = all.filter(function (tx) {
        var t = tx.type || "topup";
        var mType = filterType === "all" || t === filterType;
        var mId = !sId || (tx.player_id || "").toLowerCase().indexOf(sId) !== -1 || (tx.invoice || "").toLowerCase().indexOf(sId) !== -1;
        var mPh = !sPh || String(tx.phone || "").replace(/\D/g, "").indexOf(sPh) !== -1;
        return mType && mId && mPh;
      });

      if (all.length === 0) {
        resultsEl.innerHTML = '<div class="tb-card" style="text-align:center;color:var(--tb-muted);padding:36px 20px;"><i class="bi bi-receipt" style="font-size:32px;display:block;margin-bottom:8px;"></i>Belum ada transaksi tersimpan. Silakan lakukan Top Up atau Bongkar Chip terlebih dahulu.</div>';
        return;
      }
      if (filtered.length === 0) {
        resultsEl.innerHTML = '<div class="tb-card" style="text-align:center;color:var(--tb-muted);padding:32px 20px;">Tidak ditemukan transaksi yang sesuai filter.</div>';
        return;
      }

      resultsEl.innerHTML = filtered.map(function (tx) {
        var isBkr = tx.type === "bongkar";
        return (
          '<div class="tb-tx-item">' +
            '<div class="tb-tx-head">' +
              '<div>' +
                '<div style="font-weight:800;font-size:15px;">' + (isBkr ? "[BONGKAR] " : "[TOP UP] ") + esc(tx.game) + ' &mdash; ' + esc(tx.package_name) + '</div>' +
                '<div style="font-size:12px;color:var(--tb-muted);margin-top:3px;">Invoice: <b>' + esc(tx.invoice) + '</b> &bull; ' + esc(tx.created_at) + '</div>' +
              '</div>' +
              '<span class="tb-status-pill ' + esc(tx.statusClass || "is-warning") + '">' + esc(tx.status) + '</span>' +
            '</div>' +
            '<div class="tb-tx-metrics">' +
              '<div class="tb-tx-metric"><div class="tb-tx-metric-lbl">ID &amp; Nickname</div><div class="tb-tx-metric-val">' + esc(tx.player_id) + (tx.player_nick ? " (" + esc(tx.player_nick) + ")" : "") + '</div></div>' +
              '<div class="tb-tx-metric"><div class="tb-tx-metric-lbl">Metode</div><div class="tb-tx-metric-val">' + esc(tx.payment_method) + '</div></div>' +
              '<div class="tb-tx-metric"><div class="tb-tx-metric-lbl">' + (isBkr ? "Dana Cair" : "Total Bayar") + '</div><div class="tb-tx-metric-val" style="color:#FDE68A;">' + esc(tx.total_price || tx.price) + '</div></div>' +
            '</div>' +
            (!isBkr ? '<div><button type="button" class="tb-btn tb-btn-primary" style="padding:9px 16px;font-size:12px;" data-open-pay="' + esc(tx.invoice) + '"><i class="bi bi-qr-code"></i> ' + (tx.status === "Menunggu Pembayaran" ? "Lanjutkan Pembayaran &amp; QR" : "Lihat Detail &amp; QR") + '</button></div>' : '') +
          '</div>'
        );
      }).join("");

      resultsEl.querySelectorAll("[data-open-pay]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          Topbos.state.activeInvoice = btn.getAttribute("data-open-pay");
          window.location.hash = "#pembayaran";
        });
      });
    }

    idIn.addEventListener("input", renderList);
    phIn.addEventListener("input", renderList);
    appRoot.querySelectorAll("[data-tx-type]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        filterType = btn.getAttribute("data-tx-type");
        appRoot.querySelectorAll("[data-tx-type]").forEach(function (b) {
          b.classList.toggle("is-active", b.getAttribute("data-tx-type") === filterType);
        });
        renderList();
      });
    });

    renderList();
  };
})(window);
