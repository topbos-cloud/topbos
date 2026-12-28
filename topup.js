/* ==========================================================================
   TOPBOS — View: Top Up Chip (Royal Dream & Higgs Domino)
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});
  Topbos.views = Topbos.views || {};

  function openConfirmModal(data) {
    var modal = document.getElementById("tbConfirmModal");
    var body = document.getElementById("tbConfirmBody");
    var submitBtn = document.getElementById("tbConfirmSubmitBtn");
    var closeBtn = document.getElementById("tbCloseModalBtn");
    var cancelBtn = document.getElementById("tbCancelModalBtn");
    var esc = Topbos.utils.escapeHtml;

    body.innerHTML =
      '<div class="tb-summary-row"><span>Game</span><strong>' + esc(data.game.name) + '</strong></div>' +
      '<div class="tb-summary-row"><span>ID Pengguna</span><strong>' + esc(data.playerId) + '</strong></div>' +
      '<div class="tb-summary-row"><span>Nickname</span><strong>' + esc(data.nick) + '</strong></div>' +
      '<div class="tb-summary-row"><span>WhatsApp</span><strong>' + esc(data.phone) + '</strong></div>' +
      '<div class="tb-summary-row"><span>Nominal</span><strong>' + esc(data.pkg.label) + '</strong></div>' +
      '<div class="tb-summary-row"><span>Metode</span><strong>' + esc(data.paymentMethod) + '</strong></div>' +
      '<div class="tb-summary-row"><span>Total Bayar</span><strong style="color:#FDE68A;font-size:16px;">' + esc(data.pkg.total) + '</strong></div>';

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");

    function onKeyDown(e) {
      if (e.key === "Escape") close();
    }

    function close() {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.removeEventListener("keydown", onKeyDown);
    }

    document.addEventListener("keydown", onKeyDown);
    closeBtn.onclick = close;
    cancelBtn.onclick = close;
    modal.onclick = function (e) { if (e.target === modal) close(); };

    submitBtn.onclick = function () {
      var inv = "INV-TB-" + Date.now().toString().slice(-6);
      var nowStr = new Date().toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" });
      var tx = Topbos.storage.saveTransaction({
        type: "topup",
        invoice: inv,
        game: data.game.name,
        sourceRoute: data.game.key,
        player_id: data.playerId,
        player_nick: data.nick,
        phone: data.phone,
        package_name: data.pkg.label,
        price: data.pkg.price,
        admin_fee: data.pkg.adminFee,
        total_price: data.pkg.total,
        payment_method: data.paymentMethod,
        created_at: nowStr,
        expires_at: Date.now() + 15 * 60 * 1000,
        status: "Menunggu Pembayaran",
        statusClass: "is-warning",
        proofName: "",
        proofDataUrl: ""
      });
      Topbos.state.activeInvoice = tx.invoice;
      Topbos.state.lastLookup = { player_id: tx.player_id, phone: tx.phone };
      close();
      window.location.hash = "#pembayaran";
    };
  }

  Topbos.views.topup = function (appRoot, gameKey) {
    var cfg = Topbos.state.config;
    var pkgs = Topbos.state.packages;
    var esc = Topbos.utils.escapeHtml;
    var game = cfg.games[gameKey] || cfg.games["royal-dream"];
    var pkgList = gameKey === "higgs-domino" ? pkgs.higgs_domino : pkgs.royal_dream;
    var paymentMethods = cfg.paymentMethods || [];

    var state = {
      playerId: Topbos.state.lastLookup.player_id || "",
      phone: Topbos.state.lastLookup.phone || "",
      profile: null,
      filter: "all",
      search: "",
      selectedPkg: pkgList[0],
      paymentMethod: paymentMethods[0] ? paymentMethods[0].id : "QRIS"
    };

    var detectTimer = null;

    function getFilteredPackages() {
      return pkgList.filter(function (p) {
        var q = state.search.trim().toLowerCase();
        var matchSearch = !q || p.label.toLowerCase().indexOf(q) !== -1 || p.code.toLowerCase().indexOf(q) !== -1;
        var isLarge = /B$/i.test(p.code) || /B\b/i.test(p.baseLabel);
        var matchFilter = state.filter === "all" || (state.filter === "large" ? isLarge : !isLarge);
        return matchSearch && matchFilter;
      });
    }

    function renderPkgCards(list) {
      return list.map(function (p) {
        var isSel = state.selectedPkg && state.selectedPkg.code === p.code;
        return (
          '<button type="button" class="tb-pkg-card' + (isSel ? " is-selected" : "") + '" data-pkg-code="' + esc(p.code) + '">' +
            Topbos.utils.chipBadgeSvg(p.code, gameKey === "higgs-domino", 40) +
            '<div class="tb-pkg-info">' +
              '<div class="tb-pkg-title">' + esc(p.baseLabel) + '</div>' +
              '<div class="tb-pkg-price">' + esc(p.total) + '</div>' +
            '</div>' +
          '</button>'
        );
      }).join("");
    }

    function renderView() {
      var filtered = getFilteredPackages();
      appRoot.innerHTML =
        '<div class="tb-page-header">' +
          '<a href="#home" class="tb-back-link"><i class="bi bi-arrow-left"></i> Kembali ke Beranda</a>' +
          '<div class="tb-game-switcher">' +
            '<a href="#royal-dream" class="tb-game-switch-btn' + (gameKey === "royal-dream" ? " is-active" : "") + '">Royal Dream</a>' +
            '<a href="#higgs-domino" class="tb-game-switch-btn' + (gameKey === "higgs-domino" ? " is-active" : "") + '">Higgs Domino</a>' +
          '</div>' +
        '</div>' +

        '<div class="tb-topup-layout">' +
          '<div class="tb-topup-main">' +
            '<div class="tb-card" style="display:flex;align-items:center;gap:16px;padding:18px 22px;">' +
              Topbos.utils.gameIconImg(game, 56) +
              '<div>' +
                '<h1 style="margin:0;font-family:\'Space Grotesk\',sans-serif;font-size:22px;">Top Up ' + esc(game.name) + '</h1>' +
                '<div style="font-size:13px;color:var(--tb-muted);margin-top:2px;">' + esc(game.subtitle) + ' &bull; Proses Otomatis 24 Jam</div>' +
              '</div>' +
            '</div>' +

            '<div class="tb-card">' +
              '<div class="tb-step-header"><span class="tb-step-badge">1</span><h2 class="tb-step-title">Data Akun &amp; Kontak</h2></div>' +
              '<div class="tb-form-grid">' +
                '<div class="tb-field">' +
                  '<label class="tb-label" for="tbPlayerId">ID Pengguna ' + esc(game.name) + '</label>' +
                  '<div class="tb-input-wrap">' +
                    '<input type="text" id="tbPlayerId" class="tb-input" placeholder="Contoh: 12345678" value="' + esc(state.playerId) + '">' +
                    '<button type="button" id="tbCheckIdBtn" class="tb-btn tb-btn-secondary" style="padding:0 14px;border-radius:12px;font-size:12px;white-space:nowrap;">Cek ID</button>' +
                  '</div>' +
                '</div>' +
                '<div class="tb-field">' +
                  '<label class="tb-label" for="tbPhone">Nomor WhatsApp</label>' +
                  '<input type="tel" id="tbPhone" class="tb-input" placeholder="08xxxxxxxxxx" value="' + esc(state.phone) + '">' +
                '</div>' +
              '</div>' +
              '<div class="tb-demo-pills">' +
                '<span style="font-size:11px;color:#64748B;">Coba ID cepat:</span>' +
                '<button type="button" class="tb-demo-pill" data-demo-id="12345678">12345678</button>' +
                '<button type="button" class="tb-demo-pill" data-demo-id="88888888">88888888</button>' +
                '<button type="button" class="tb-demo-pill" data-demo-id="55667788">55667788</button>' +
              '</div>' +
              '<div id="tbTopUpIdResult"></div>' +
            '</div>' +

            '<div class="tb-card">' +
              '<div class="tb-step-header"><span class="tb-step-badge">2</span><h2 class="tb-step-title">Pilih Nominal Chip</h2></div>' +
              '<div class="tb-pkg-toolbar">' +
                '<div class="tb-filter-pills">' +
                  '<button type="button" class="tb-filter-pill' + (state.filter === "all" ? " is-active" : "") + '" data-pkg-filter="all">Semua (' + pkgList.length + ')</button>' +
                  '<button type="button" class="tb-filter-pill' + (state.filter === "small" ? " is-active" : "") + '" data-pkg-filter="small">Paket M</button>' +
                  '<button type="button" class="tb-filter-pill' + (state.filter === "large" ? " is-active" : "") + '" data-pkg-filter="large">Paket B</button>' +
                '</div>' +
                '<input type="search" id="tbPkgSearch" class="tb-pkg-search" placeholder="Cari nominal..." value="' + esc(state.search) + '">' +
              '</div>' +
              '<div class="tb-pkg-grid" id="tbPkgGrid">' + renderPkgCards(filtered) + '</div>' +
            '</div>' +

            '<div class="tb-card">' +
              '<div class="tb-step-header"><span class="tb-step-badge">3</span><h2 class="tb-step-title">Metode Pembayaran</h2></div>' +
              '<div class="tb-pay-methods">' +
                paymentMethods.map(function (m) {
                  return (
                    '<button type="button" class="tb-pay-method' + (state.paymentMethod === m.id ? " is-selected" : "") + '" data-pay-method="' + esc(m.id) + '">' +
                      '<span class="tb-pay-method-name">' + esc(m.name) + '</span>' +
                      '<span class="tb-pay-method-sub">' + esc(m.sub) + '</span>' +
                    '</button>'
                  );
                }).join("") +
              '</div>' +
            '</div>' +
          '</div>' +

          '<aside class="tb-topup-sidebar">' +
            '<div class="tb-card">' +
              '<h3 style="margin:0 0 4px;font-family:\'Space Grotesk\',sans-serif;font-size:18px;">Ringkasan Pesanan</h3>' +
              '<div style="font-size:12px;color:var(--tb-muted);">Periksa detail sebelum membuat QR</div>' +
              '<div class="tb-summary-list">' +
                '<div class="tb-summary-row"><span>Game</span><strong>' + esc(game.name) + '</strong></div>' +
                '<div class="tb-summary-row"><span>ID Pengguna</span><strong id="tbSumPid">' + esc(state.playerId || "-") + '</strong></div>' +
                '<div class="tb-summary-row"><span>Nickname</span><strong id="tbSumNick">' + esc(state.profile && state.profile.nick ? state.profile.nick : "-") + '</strong></div>' +
                '<div class="tb-summary-row"><span>Paket</span><strong id="tbSumPkg">' + esc(state.selectedPkg ? state.selectedPkg.label : "-") + '</strong></div>' +
                '<div class="tb-summary-row"><span>Harga Paket</span><strong id="tbSumPrice">' + esc(state.selectedPkg ? state.selectedPkg.price : "-") + '</strong></div>' +
                '<div class="tb-summary-row"><span>Biaya Layanan</span><strong id="tbSumFee">' + esc(state.selectedPkg ? state.selectedPkg.adminFee : "-") + '</strong></div>' +
                '<div class="tb-summary-row"><span>Pembayaran</span><strong id="tbSumMethod">' + esc(state.paymentMethod) + '</strong></div>' +
              '</div>' +
              '<div class="tb-summary-total"><span>Total Bayar</span><strong id="tbSumTotal">' + esc(state.selectedPkg ? state.selectedPkg.total : "-") + '</strong></div>' +
              '<button type="button" id="tbCheckoutBtn" class="tb-btn tb-btn-primary" style="width:100%;"><i class="bi bi-shield-check"></i> Lanjutkan Pembayaran</button>' +
            '</div>' +
          '</aside>' +
        '</div>';

      bindTopUpEvents();
    }

    function renderIdBadge() {
      var box = document.getElementById("tbTopUpIdResult");
      var sumNick = document.getElementById("tbSumNick");
      if (!box) return;
      if (!state.profile) {
        box.innerHTML = "";
        if (sumNick) sumNick.textContent = "-";
        return;
      }
      if (state.profile.loading) {
        box.innerHTML = '<div class="tb-id-badge is-loading"><div class="tb-id-left"><i class="bi bi-arrow-repeat"></i><span>Mendeteksi nickname akun...</span></div></div>';
        return;
      }
      if (state.profile.error) {
        box.innerHTML = '<div class="tb-id-badge is-error"><div class="tb-id-left"><i class="bi bi-exclamation-triangle-fill"></i><span>' + esc(state.profile.error) + '</span></div></div>';
        if (sumNick) sumNick.textContent = "-";
        return;
      }
      var p = state.profile;
      if (sumNick) sumNick.textContent = p.nick;
      box.innerHTML =
        '<div class="tb-id-badge">' +
          '<div class="tb-id-left">' +
            '<div class="tb-id-avatar">' + esc(p.nick.charAt(0).toUpperCase()) + '</div>' +
            '<div><div class="tb-id-name">' + esc(p.nick) + '</div><div class="tb-id-sub">' + esc(p.game) + ' &bull; ' + esc(p.vip) + ' &bull; Lv.' + esc(p.level) + '</div></div>' +
          '</div>' +
          '<span class="tb-id-pill"><i class="bi bi-patch-check-fill"></i> Terdeteksi</span>' +
        '</div>';
    }

    function runDetect(val) {
      var clean = String(val || "").trim();
      state.playerId = clean;
      var sumPid = document.getElementById("tbSumPid");
      if (sumPid) sumPid.textContent = clean || "-";
      if (!clean) {
        state.profile = null;
        renderIdBadge();
        return;
      }
      state.profile = { loading: true };
      renderIdBadge();
      Topbos.utils.lookupPlayer(clean, gameKey).then(function (prof) {
        state.profile = prof;
        renderIdBadge();
      }).catch(function (err) {
        state.profile = { error: err.message };
        renderIdBadge();
      });
    }

    function bindTopUpEvents() {
      var pidEl = document.getElementById("tbPlayerId");
      var phoneEl = document.getElementById("tbPhone");
      var searchEl = document.getElementById("tbPkgSearch");

      if (state.playerId && !state.profile) runDetect(state.playerId);
      else renderIdBadge();

      pidEl.addEventListener("input", function () {
        state.playerId = pidEl.value.trim();
        var sumPid = document.getElementById("tbSumPid");
        if (sumPid) sumPid.textContent = state.playerId || "-";
        clearTimeout(detectTimer);
        if (state.playerId.length >= 4) {
          detectTimer = setTimeout(function () { runDetect(state.playerId); }, 380);
        } else {
          state.profile = null;
          renderIdBadge();
        }
      });

      phoneEl.addEventListener("input", function () {
        state.phone = phoneEl.value.trim();
      });

      document.getElementById("tbCheckIdBtn").addEventListener("click", function () {
        if (!pidEl.value.trim()) {
          Topbos.utils.showToast("Masukkan ID Pengguna terlebih dahulu.");
          pidEl.focus();
          return;
        }
        runDetect(pidEl.value);
      });

      appRoot.querySelectorAll("[data-demo-id]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          pidEl.value = btn.getAttribute("data-demo-id");
          runDetect(pidEl.value);
        });
      });

      appRoot.querySelectorAll("[data-pkg-filter]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.filter = btn.getAttribute("data-pkg-filter");
          renderView();
        });
      });

      searchEl.addEventListener("input", function () {
        state.search = searchEl.value;
        var grid = document.getElementById("tbPkgGrid");
        grid.innerHTML = renderPkgCards(getFilteredPackages());
        bindPkgClicks();
      });

      function bindPkgClicks() {
        appRoot.querySelectorAll("[data-pkg-code]").forEach(function (btn) {
          btn.addEventListener("click", function () {
            var code = btn.getAttribute("data-pkg-code");
            var found = pkgList.find(function (x) { return x.code === code; });
            if (found) {
              state.selectedPkg = found;
              appRoot.querySelectorAll("[data-pkg-code]").forEach(function (b) {
                b.classList.toggle("is-selected", b.getAttribute("data-pkg-code") === code);
              });
              document.getElementById("tbSumPkg").textContent = found.label;
              document.getElementById("tbSumPrice").textContent = found.price;
              document.getElementById("tbSumFee").textContent = found.adminFee;
              document.getElementById("tbSumTotal").textContent = found.total;
            }
          });
        });
      }
      bindPkgClicks();

      appRoot.querySelectorAll("[data-pay-method]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          state.paymentMethod = btn.getAttribute("data-pay-method");
          appRoot.querySelectorAll("[data-pay-method]").forEach(function (b) {
            b.classList.toggle("is-selected", b.getAttribute("data-pay-method") === state.paymentMethod);
          });
          document.getElementById("tbSumMethod").textContent = state.paymentMethod;
        });
      });

      document.getElementById("tbCheckoutBtn").addEventListener("click", function () {
        if (!state.playerId || state.playerId.length < 4) {
          Topbos.utils.showToast("Masukkan minimal 4 digit ID Pengguna.");
          pidEl.focus();
          return;
        }
        if (!state.phone || state.phone.length < 8) {
          Topbos.utils.showToast("Masukkan nomor WhatsApp yang valid.");
          phoneEl.focus();
          return;
        }
        openConfirmModal({
          game: game,
          playerId: state.playerId,
          nick: state.profile && state.profile.nick ? state.profile.nick : "Player_" + state.playerId.slice(-4),
          phone: state.phone,
          pkg: state.selectedPkg,
          paymentMethod: state.paymentMethod
        });
      });
    }

    renderView();
  };
})(window);
