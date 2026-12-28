/* ==========================================================================
   TOPBOS — View: Pembayaran QRIS
   Detail invoice, countdown timer, upload bukti transfer & konfirmasi.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});
  Topbos.views = Topbos.views || {};

  Topbos.views.pembayaran = function (appRoot) {
    var esc = Topbos.utils.escapeHtml;
    var tx = Topbos.storage.getTransactionByInvoice(Topbos.state.activeInvoice);

    if (!tx) {
      appRoot.innerHTML =
        '<div class="tb-card" style="max-width:560px;margin:0 auto;text-align:center;">' +
          '<i class="bi bi-receipt" style="font-size:36px;color:var(--tb-gold-light);"></i>' +
          '<h2 style="font-family:\'Space Grotesk\',sans-serif;">Belum Ada Tagihan Aktif</h2>' +
          '<p style="color:var(--tb-muted);font-size:14px;">Silakan lakukan pesanan Top Up terlebih dahulu.</p>' +
          '<a href="#royal-dream" class="tb-btn tb-btn-primary">Mulai Top Up Chip</a>' +
        '</div>';
      return;
    }

    var qrPayload = [
      "00020101021226610014ID.CO.TOPBOS.WWW",
      "INV:" + tx.invoice,
      "GAME:" + tx.game,
      "ID:" + tx.player_id,
      "ITEM:" + tx.package_name,
      "TOTAL:" + (tx.total_price || tx.price)
    ].join("|");

    appRoot.innerHTML =
      '<div style="max-width:920px;margin:0 auto 16px;">' +
        '<a href="#transaksi" class="tb-back-link"><i class="bi bi-arrow-left"></i> Lihat Riwayat Transaksi</a>' +
      '</div>' +
      '<div class="tb-payment-grid">' +
        '<div class="tb-card">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">' +
            '<div>' +
              '<span class="tb-status-pill ' + esc(tx.statusClass || "is-warning") + '" id="tbPayStatus">' + esc(tx.status) + '</span>' +
              '<h2 style="margin:8px 0 2px;font-family:\'Space Grotesk\',sans-serif;font-size:21px;">' + esc(tx.invoice) + '</h2>' +
              '<div style="font-size:12px;color:var(--tb-muted);">' + esc(tx.created_at) + '</div>' +
            '</div>' +
            '<div class="tb-timer-badge"><i class="bi bi-clock"></i> <span id="tbPayTimer">15:00</span></div>' +
          '</div>' +
          '<div class="tb-summary-list">' +
            '<div class="tb-summary-row"><span>Game</span><strong>' + esc(tx.game) + '</strong></div>' +
            '<div class="tb-summary-row"><span>ID Pengguna</span><strong>' + esc(tx.player_id) + (tx.player_nick ? " (" + esc(tx.player_nick) + ")" : "") + '</strong></div>' +
            '<div class="tb-summary-row"><span>Paket</span><strong>' + esc(tx.package_name) + '</strong></div>' +
            '<div class="tb-summary-row"><span>Metode</span><strong>' + esc(tx.payment_method) + '</strong></div>' +
            '<div class="tb-summary-row"><span>Total Pembayaran</span><strong style="color:#FDE68A;font-size:16px;">' + esc(tx.total_price || tx.price) + '</strong></div>' +
          '</div>' +
          '<div style="display:grid;gap:10px;">' +
            '<label class="tb-label" for="tbProofInput">Upload Bukti Transfer (Opsional)</label>' +
            '<input type="file" id="tbProofInput" accept="image/*" class="tb-input" style="padding:9px 12px;font-size:12px;">' +
            '<div id="tbProofPreview" style="font-size:12px;color:#6EE7B7;">' + (tx.proofName ? "Bukti terlampir: " + esc(tx.proofName) : "") + '</div>' +
            '<button type="button" id="tbPayDoneBtn" class="tb-btn tb-btn-emerald" style="width:100%;"><i class="bi bi-check-circle-fill"></i> Saya Sudah Bayar &mdash; Proses Chip</button>' +
          '</div>' +
        '</div>' +

        '<div class="tb-card" style="display:flex;flex-direction:column;align-items:center;text-align:center;">' +
          '<h3 style="margin:0 0 6px;font-family:\'Space Grotesk\',sans-serif;font-size:18px;">Scan QRIS Pembayaran</h3>' +
          '<p style="margin:0 0 16px;font-size:12px;color:var(--tb-muted);">Mendukung DANA, OVO, GoPay, ShopeePay, dan Mobile Banking</p>' +
          Topbos.qr.buildQrCard({
            payload: qrPayload,
            title: "QRIS TOPBOS",
            badge: tx.payment_method,
            subtitle: "NMID: ID1026340098123 • TOPBOS",
            filename: tx.invoice + "-qris.png"
          }) +
        '</div>' +
      '</div>';

    Topbos.qr.bindQrActions(appRoot);

    var proofIn = document.getElementById("tbProofInput");
    proofIn.addEventListener("change", function () {
      var file = proofIn.files && proofIn.files[0];
      if (!file) return;
      Topbos.storage.updateTransaction(tx.invoice, { proofName: file.name, status: "Menunggu Verifikasi", statusClass: "is-info" });
      document.getElementById("tbProofPreview").textContent = "Bukti terlampir: " + file.name;
      var st = document.getElementById("tbPayStatus");
      st.textContent = "Menunggu Verifikasi";
      st.className = "tb-status-pill is-info";
      Topbos.utils.showToast("Bukti transfer berhasil dilampirkan.");
    });

    document.getElementById("tbPayDoneBtn").addEventListener("click", function () {
      Topbos.storage.updateTransaction(tx.invoice, { status: "Selesai (Chip Terkirim)", statusClass: "is-success" });
      var st = document.getElementById("tbPayStatus");
      st.textContent = "Selesai (Chip Terkirim)";
      st.className = "tb-status-pill is-success";
      Topbos.utils.showToast("Pembayaran dikonfirmasi! Chip sedang dikirim ke ID " + tx.player_id);
      setTimeout(function () { window.location.hash = "#transaksi"; }, 1100);
    });

    if (Topbos.state.timerInterval) clearInterval(Topbos.state.timerInterval);
    var tick = function () {
      var el = document.getElementById("tbPayTimer");
      if (!el) return;
      var diff = Math.max(0, Math.floor(((tx.expires_at || Date.now()) - Date.now()) / 1000));
      el.textContent = String(Math.floor(diff / 60)).padStart(2, "0") + ":" + String(diff % 60).padStart(2, "0");
    };
    tick();
    Topbos.state.timerInterval = setInterval(tick, 1000);
  };
})(window);
