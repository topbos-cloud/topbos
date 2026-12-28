/* ==========================================================================
   TOPBOS — View: Bongkar Chip
   Formulir bongkar chip, deteksi ID otomatis, QR tiket & verifikasi.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});
  Topbos.views = Topbos.views || {};

  Topbos.views.bongkar = function (appRoot) {
    var cfg = Topbos.state.config;
    var esc = Topbos.utils.escapeHtml;
    var formatIdr = Topbos.utils.formatIdr;
    var bkrCfg = cfg.bongkar || {};
    var CHIP_PRESETS = bkrCfg.chipPresets || [1, 2, 5, 10, 20, 50, 100];
    var PAYOUT_METHODS = bkrCfg.payoutMethods || ["DANA", "OVO", "GoPay", "ShopeePay", "BCA", "BRI", "Mandiri", "BNI"];

    var state = {
      gameKey: "royal-dream",
      playerId: Topbos.state.lastLookup.player_id || "",
      detectedProfile: null,
      chipB: 5,
      payoutMethod: PAYOUT_METHODS[0],
      payoutNumber: "",
      payoutHolder: "",
      activeTicket: null
    };
    var detectTimer = null;

    function startCountdown(targetId, expiresAt) {
      if (Topbos.state.timerInterval) clearInterval(Topbos.state.timerInterval);
      var tick = function () {
        var el = document.getElementById(targetId);
        if (!el) return;
        var diff = Math.max(0, Math.floor(((expiresAt || Date.now()) - Date.now()) / 1000));
        el.textContent = String(Math.floor(diff / 60)).padStart(2, "0") + ":" + String(diff % 60).padStart(2, "0");
      };
      tick();
      Topbos.state.timerInterval = setInterval(tick, 1000);
    }

    function renderTicketView() {
      var tk = state.activeTicket;
      var qrPayload = [
        "TOPBOS-BONGKAR",
        "INV:" + tk.invoice,
        "GAME:" + tk.game,
        "FROM_ID:" + tk.player_id,
        "TO_ID:" + tk.targetId,
        "CHIP:" + tk.chipB + "B",
        "PAYOUT:" + tk.total_price
      ].join("|");

      appRoot.innerHTML =
        '<div class="tb-bongkar-wrap">' +
          '<div class="tb-card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px;">' +
              '<div>' +
                '<span class="tb-status-pill is-warning"><i class="bi bi-hourglass-split"></i> ' + esc(tk.status) + '</span>' +
                '<h2 style="margin:8px 0 2px;font-family:\'Space Grotesk\',sans-serif;font-size:22px;">Tiket Bongkar ' + esc(tk.invoice) + '</h2>' +
                '<div style="font-size:13px;color:var(--tb-muted);">Kirim chip sesuai detail di bawah untuk pencairan otomatis</div>' +
              '</div>' +
              '<div class="tb-timer-badge"><i class="bi bi-clock"></i> <span id="tbBongkarTimer">15:00</span></div>' +
            '</div>' +
            '<div class="tb-summary-list">' +
              '<div class="tb-summary-row"><span>ID Pengirim</span><strong>' + esc(tk.player_id) + (tk.player_nick ? " (" + esc(tk.player_nick) + ")" : "") + '</strong></div>' +
              '<div class="tb-summary-row"><span>Kirim Chip Ke ID</span><strong style="color:#FDE68A;">' + esc(tk.targetId) + ' (' + esc(tk.targetNick) + ') <button type="button" id="tbCopyTargetId" class="tb-demo-pill" style="margin-left:6px;">Salin</button></strong></div>' +
              '<div class="tb-summary-row"><span>Jumlah Chip</span><strong>' + esc(tk.chipB) + 'B ' + esc(tk.game) + '</strong></div>' +
              '<div class="tb-summary-row"><span>Tujuan Pencairan</span><strong>' + esc(tk.payoutMethod) + ' &bull; ' + esc(tk.payoutNumber) + '</strong></div>' +
              '<div class="tb-summary-row"><span>Total Dana Diterima</span><strong style="color:#6EE7B7;font-size:16px;">' + esc(tk.total_price) + '</strong></div>' +
            '</div>' +
            '<div style="display:flex;flex-direction:column;align-items:center;margin:16px 0;">' +
              Topbos.qr.buildQrCard({
                payload: qrPayload,
                title: "QR BONGKAR TOPBOS",
                badge: tk.chipB + "B CHIP",
                subtitle: tk.invoice + " • " + tk.targetId,
                filename: tk.invoice + ".png"
              }) +
            '</div>' +
            '<div id="tbBongkarVerifyBox" style="display:grid;gap:10px;">' +
              '<button type="button" id="tbBongkarVerifyBtn" class="tb-btn tb-btn-emerald" style="width:100%;"><i class="bi bi-lightning-charge-fill"></i> Saya Sudah Kirim Chip &mdash; Verifikasi Otomatis</button>' +
              '<button type="button" id="tbBongkarNewBtn" class="tb-btn tb-btn-secondary" style="width:100%;">Buat Transaksi Bongkar Baru</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      Topbos.qr.bindQrActions(appRoot);
      document.getElementById("tbCopyTargetId").addEventListener("click", function () {
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(tk.targetId);
        Topbos.utils.showToast("ID tujuan " + tk.targetId + " disalin!");
      });
      document.getElementById("tbBongkarNewBtn").addEventListener("click", function () {
        state.activeTicket = null;
        renderBongkarView();
      });
      document.getElementById("tbBongkarVerifyBtn").addEventListener("click", function () {
        var box = document.getElementById("tbBongkarVerifyBox");
        box.innerHTML =
          '<div style="font-size:13px;font-weight:700;color:#FDE68A;" id="tbBkrStepTxt">Memeriksa chip masuk pada ID ' + esc(tk.targetId) + '...</div>' +
          '<div class="tb-progress"><div class="tb-progress-bar" id="tbBkrBar"></div></div>';
        setTimeout(function () {
          var bar = document.getElementById("tbBkrBar");
          if (bar) bar.style.width = "45%";
        }, 80);
        setTimeout(function () {
          var txt = document.getElementById("tbBkrStepTxt");
          var bar = document.getElementById("tbBkrBar");
          if (txt) txt.textContent = "Chip terverifikasi! Mencairkan dana ke " + tk.payoutMethod + "...";
          if (bar) bar.style.width = "85%";
        }, 850);
        setTimeout(function () {
          var bar = document.getElementById("tbBkrBar");
          if (bar) bar.style.width = "100%";
          Topbos.storage.updateTransaction(tk.invoice, { status: "Selesai (Dana Cair)", statusClass: "is-success" });
          Topbos.utils.showToast("Bongkar Chip selesai! Dana berhasil dicairkan.");
          setTimeout(function () { window.location.hash = "#transaksi"; }, 950);
        }, 1650);
      });

      startCountdown("tbBongkarTimer", tk.expires_at);
    }

    function renderBongkarView() {
      var game = cfg.games[state.gameKey];
      var totalPayout = Math.round((Number(state.chipB) || 0) * game.ratePerB);

      if (state.activeTicket) {
        renderTicketView();
        return;
      }

      appRoot.innerHTML =
        '<div class="tb-bongkar-wrap">' +
          '<div class="tb-page-header" style="margin-bottom:0;">' +
            '<a href="#home" class="tb-back-link"><i class="bi bi-arrow-left"></i> Kembali ke Beranda</a>' +
          '</div>' +
          '<div style="text-align:center;padding:8px 0;">' +
            '<h1 style="margin:0 0 8px;font-family:\'Space Grotesk\',sans-serif;font-size:clamp(24px,4vw,34px);">Bongkar Chip Langsung &amp; Instan</h1>' +
            '<p style="margin:0 auto;max-width:560px;font-size:14px;color:var(--tb-muted);">Deteksi ID otomatis, pilih nominal chip, dan dapatkan QR tiket pencairan tanpa biaya admin.</p>' +
          '</div>' +

          '<div class="tb-card">' +
            '<div class="tb-step-header"><span class="tb-step-badge">1</span><h2 class="tb-step-title">Pilih Game</h2></div>' +
            '<div class="tb-bongkar-games">' +
              Object.keys(cfg.games).map(function (k) {
                var g = cfg.games[k];
                return (
                  '<button type="button" class="tb-bongkar-game-btn' + (k === state.gameKey ? " is-active" : "") + '" data-bkr-game="' + esc(k) + '">' +
                    Topbos.utils.gameIconImg(g, 42) +
                    '<div><div style="font-weight:800;font-size:15px;">' + esc(g.name) + '</div><div style="font-size:12px;color:#FDE68A;font-weight:700;">Rate: ' + formatIdr(g.ratePerB) + ' / 1B</div></div>' +
                  '</button>'
                );
              }).join("") +
            '</div>' +
          '</div>' +

          '<div class="tb-card">' +
            '<div class="tb-step-header"><span class="tb-step-badge">2</span><h2 class="tb-step-title">ID Pengguna &amp; Deteksi Nama</h2></div>' +
            '<div class="tb-input-wrap">' +
              '<input type="text" id="bkrPid" class="tb-input" placeholder="Masukkan ID Game (contoh: 12345678)" value="' + esc(state.playerId) + '">' +
              '<button type="button" id="bkrDetectBtn" class="tb-btn tb-btn-secondary" style="border-radius:12px;padding:0 16px;white-space:nowrap;">Deteksi ID</button>' +
            '</div>' +
            '<div id="bkrBadgeBox"></div>' +
          '</div>' +

          '<div class="tb-card">' +
            '<div class="tb-step-header"><span class="tb-step-badge">3</span><h2 class="tb-step-title">Jumlah Chip Bongkar (Satuan B)</h2></div>' +
            '<div class="tb-bongkar-chips">' +
              CHIP_PRESETS.map(function (amt) {
                return (
                  '<button type="button" class="tb-chip-btn' + (Number(state.chipB) === amt ? " is-active" : "") + '" data-bkr-chip="' + amt + '">' +
                    '<span class="tb-chip-amt">' + amt + 'B</span>' +
                    '<span class="tb-chip-idr">' + formatIdr(amt * game.ratePerB) + '</span>' +
                  '</button>'
                );
              }).join("") +
            '</div>' +
            '<input type="number" step="0.5" min="1" id="bkrCustomChip" class="tb-input" placeholder="Atau ketik jumlah chip custom (misal: 15)" value="' + esc(state.chipB) + '">' +
          '</div>' +

          '<div class="tb-card">' +
            '<div class="tb-step-header"><span class="tb-step-badge">4</span><h2 class="tb-step-title">Rekening / E-Wallet Pencairan</h2></div>' +
            '<div class="tb-filter-pills" style="margin-bottom:14px;">' +
              PAYOUT_METHODS.map(function (pm) {
                return '<button type="button" class="tb-filter-pill' + (pm === state.payoutMethod ? " is-active" : "") + '" data-bkr-method="' + esc(pm) + '">' + esc(pm) + '</button>';
              }).join("") +
            '</div>' +
            '<div class="tb-form-grid" style="margin-bottom:16px;">' +
              '<input type="text" id="bkrPayNum" class="tb-input" placeholder="Nomor ' + esc(state.payoutMethod) + ' / Rekening" value="' + esc(state.payoutNumber) + '">' +
              '<input type="text" id="bkrPayHolder" class="tb-input" placeholder="Nama Pemilik Rekening" value="' + esc(state.payoutHolder) + '">' +
            '</div>' +
            '<div class="tb-summary-list">' +
              '<div class="tb-summary-row"><span>Game &amp; Rate</span><strong>' + esc(game.name) + ' (' + formatIdr(game.ratePerB) + '/B)</strong></div>' +
              '<div class="tb-summary-row"><span>Nominal Bongkar</span><strong id="bkrSumChip">' + esc(state.chipB) + 'B Chip</strong></div>' +
              '<div class="tb-summary-row"><span>Biaya Admin</span><strong style="color:#6EE7B7;">Rp 0 (Gratis)</strong></div>' +
            '</div>' +
            '<div class="tb-summary-total"><span>Total Dana Diterima</span><strong id="bkrSumTotal">' + formatIdr(totalPayout) + '</strong></div>' +
            '<button type="button" id="bkrSubmitBtn" class="tb-btn tb-btn-primary" style="width:100%;"><i class="bi bi-qr-code-scan"></i> Proses Bongkar &amp; Buat QR Otomatis</button>' +
          '</div>' +
        '</div>';

      function renderBadge() {
        var box = document.getElementById("bkrBadgeBox");
        if (!box) return;
        if (!state.detectedProfile) { box.innerHTML = ""; return; }
        if (state.detectedProfile.loading) {
          box.innerHTML = '<div class="tb-id-badge is-loading"><div class="tb-id-left"><i class="bi bi-arrow-repeat"></i><span>Mendeteksi nama pengguna...</span></div></div>';
          return;
        }
        if (state.detectedProfile.error) {
          box.innerHTML = '<div class="tb-id-badge is-error"><div class="tb-id-left"><i class="bi bi-exclamation-triangle-fill"></i><span>' + esc(state.detectedProfile.error) + '</span></div></div>';
          return;
        }
        var p = state.detectedProfile;
        box.innerHTML =
          '<div class="tb-id-badge">' +
            '<div class="tb-id-left">' +
              '<div class="tb-id-avatar">' + esc(p.nick.charAt(0).toUpperCase()) + '</div>' +
              '<div><div class="tb-id-name">' + esc(p.nick) + '</div><div class="tb-id-sub">ID: ' + esc(p.player_id) + ' &bull; ' + esc(p.vip) + ' &bull; Lv.' + esc(p.level) + '</div></div>' +
            '</div>' +
            '<span class="tb-id-pill"><i class="bi bi-patch-check-fill"></i> Terdeteksi</span>' +
          '</div>';
      }

      function runDetect(val) {
        var clean = String(val || "").trim();
        state.playerId = clean;
        if (!clean) { state.detectedProfile = null; renderBadge(); return; }
        state.detectedProfile = { loading: true };
        renderBadge();
        Topbos.utils.lookupPlayer(clean, state.gameKey).then(function (prof) {
          state.detectedProfile = prof;
          renderBadge();
        }).catch(function (err) {
          state.detectedProfile = { error: err.message };
          renderBadge();
        });
      }

      if (state.playerId && !state.detectedProfile) runDetect(state.playerId);
      else renderBadge();

      appRoot.querySelectorAll("[data-bkr-game]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.gameKey = btn.getAttribute("data-bkr-game");
          renderBongkarView();
        });
      });

      var pidEl = document.getElementById("bkrPid");
      pidEl.addEventListener("input", function () {
        state.playerId = pidEl.value.trim();
        clearTimeout(detectTimer);
        if (state.playerId.length >= 4) detectTimer = setTimeout(function () { runDetect(state.playerId); }, 380);
        else { state.detectedProfile = null; renderBadge(); }
      });
      document.getElementById("bkrDetectBtn").addEventListener("click", function () { runDetect(pidEl.value); });

      appRoot.querySelectorAll("[data-bkr-chip]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.chipB = Number(btn.getAttribute("data-bkr-chip")) || 1;
          renderBongkarView();
        });
      });

      var customEl = document.getElementById("bkrCustomChip");
      customEl.addEventListener("input", function () {
        var val = parseFloat(customEl.value);
        state.chipB = isNaN(val) || val <= 0 ? 0 : val;
        document.getElementById("bkrSumChip").textContent = state.chipB + "B Chip";
        document.getElementById("bkrSumTotal").textContent = formatIdr(state.chipB * cfg.games[state.gameKey].ratePerB);
      });

      appRoot.querySelectorAll("[data-bkr-method]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.payoutMethod = btn.getAttribute("data-bkr-method");
          renderBongkarView();
        });
      });

      var numEl = document.getElementById("bkrPayNum");
      var holderEl = document.getElementById("bkrPayHolder");
      numEl.addEventListener("input", function () { state.payoutNumber = numEl.value.trim(); });
      holderEl.addEventListener("input", function () { state.payoutHolder = holderEl.value.trim(); });

      document.getElementById("bkrSubmitBtn").addEventListener("click", function () {
        if (!state.playerId || state.playerId.length < 4) { Topbos.utils.showToast("Masukkan minimal 4 digit ID Pengguna."); pidEl.focus(); return; }
        if (!state.chipB || state.chipB < 1) { Topbos.utils.showToast("Minimal bongkar chip adalah 1B."); return; }
        if (!state.payoutNumber) { Topbos.utils.showToast("Masukkan nomor rekening atau e-wallet tujuan."); numEl.focus(); return; }

        var finalize = function (prof) {
          var g = cfg.games[state.gameKey];
          var totalStr = formatIdr(state.chipB * g.ratePerB);
          var inv = "BKR-TB-" + Date.now().toString().slice(-6);
          var nowStr = new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
          var ticket = Topbos.storage.saveTransaction({
            type: "bongkar",
            invoice: inv,
            game: g.name,
            sourceRoute: "bongkar",
            player_id: state.playerId,
            player_nick: prof ? prof.nick : "",
            phone: state.payoutNumber,
            package_name: "Bongkar " + state.chipB + "B Chip",
            price: totalStr,
            admin_fee: "Rp 0",
            total_price: totalStr,
            payment_method: state.payoutMethod + " (" + state.payoutNumber + ")",
            payoutMethod: state.payoutMethod,
            payoutNumber: state.payoutNumber,
            payoutHolder: state.payoutHolder || (prof ? prof.nick : "Pemilik Akun"),
            chipB: state.chipB,
            targetId: g.targetId,
            targetNick: g.targetNick,
            created_at: nowStr,
            expires_at: Date.now() + 15 * 60 * 1000,
            status: "Menunggu Kirim Chip",
            statusClass: "is-warning"
          });
          Topbos.state.lastLookup = { player_id: state.playerId, phone: state.payoutNumber };
          state.activeTicket = ticket;
          renderBongkarView();
          Topbos.utils.showToast("Tiket Bongkar & QR Otomatis berhasil dibuat!");
        };

        if (state.detectedProfile && state.detectedProfile.nick) finalize(state.detectedProfile);
        else Topbos.utils.lookupPlayer(state.playerId, state.gameKey).then(finalize).catch(function () { finalize(null); });
      });
    }

    renderBongkarView();
  };
})(window);
