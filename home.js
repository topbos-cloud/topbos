/* ==========================================================================
   TOPBOS — View: Home (Beranda)
   Banner carousel promo, pilihan game, spotlight bongkar, panduan & WA.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});
  Topbos.views = Topbos.views || {};

  Topbos.views.home = function (appRoot) {
    var cfg = Topbos.state.config;
    var pkgs = Topbos.state.packages;
    var wa = cfg.whatsapp;
    var rd = cfg.games["royal-dream"];
    var hd = cfg.games["higgs-domino"];
    var esc = Topbos.utils.escapeHtml;
    var waCsUrl = Topbos.utils.getWaUrl(wa.csText);
    var waBkrUrl = Topbos.utils.getWaUrl(wa.bongkarText);

    appRoot.innerHTML =
      '<section class="tb-banner-carousel" id="tbHomeBanner" aria-label="Banner Promo TOPBOS">' +
        '<div class="tb-banner-track" id="tbBannerTrack">' +
          '<div class="tb-banner-slide tb-banner-slide--gold">' +
            '<div>' +
              '<span class="tb-banner-eyebrow"><i class="bi bi-stars"></i> TOPBOS Official Store</span>' +
              '<h1 class="tb-banner-title">Top Up &amp; Bongkar Chip Otomatis 24 Jam</h1>' +
              '<p class="tb-banner-desc">Layanan resmi TOPBOS untuk Royal Dream &amp; Higgs Domino dengan deteksi ID otomatis dan pembayaran QRIS instan.</p>' +
              '<div class="tb-hero-actions" style="margin-bottom:0;">' +
                '<a href="#royal-dream" class="tb-btn tb-btn-primary"><i class="bi bi-gem"></i> Top Up Sekarang</a>' +
                '<a href="#bongkar" class="tb-btn tb-btn-secondary"><i class="bi bi-lightning-charge-fill" style="color:#FDE68A;"></i> Bongkar Chip</a>' +
              '</div>' +
            '</div>' +
            '<div class="tb-banner-visual">' +
              '<span class="tb-status-dot">Server Otomatis Online 24/7</span>' +
              '<div style="font-family:Space Grotesk,sans-serif;font-size:26px;font-weight:700;color:#FDE68A;">QRIS &amp; E-Wallet</div>' +
              '<div style="font-size:12px;color:#94A3B8;">Deteksi Nickname Akun Instan Sebelum Bayar</div>' +
            '</div>' +
          '</div>' +

          '<div class="tb-banner-slide tb-banner-slide--emerald">' +
            '<div>' +
              '<span class="tb-banner-eyebrow" style="background:rgba(16,185,129,0.16);border-color:rgba(16,185,129,0.4);color:#6EE7B7;"><i class="bi bi-lightning-charge-fill"></i> Tanpa Biaya Admin</span>' +
              '<h2 class="tb-banner-title">Bongkar Chip Langsung Cair Rp 0 Admin</h2>' +
              '<p class="tb-banner-desc">Rate tinggi Royal Dream ' + Topbos.utils.formatIdr(rd.ratePerB) + '/1B &amp; Higgs Domino ' + Topbos.utils.formatIdr(hd.ratePerB) + '/1B. Cair ke DANA, OVO, GoPay, atau rekening bank.</p>' +
              '<div class="tb-hero-actions" style="margin-bottom:0;">' +
                '<a href="#bongkar" class="tb-btn tb-btn-emerald"><i class="bi bi-cash-coin"></i> Bongkar Chip Sekarang</a>' +
              '</div>' +
            '</div>' +
            '<div class="tb-banner-visual">' +
              '<div style="font-size:12px;color:#A7F3D0;font-weight:700;">RATE BONGKAR HARI INI</div>' +
              '<div style="font-family:Space Grotesk,sans-serif;font-size:22px;font-weight:700;color:#FFFFFF;">RD: ' + Topbos.utils.formatIdr(rd.ratePerB) + ' / 1B</div>' +
              '<div style="font-family:Space Grotesk,sans-serif;font-size:22px;font-weight:700;color:#6EE7B7;">HD: ' + Topbos.utils.formatIdr(hd.ratePerB) + ' / 1B</div>' +
            '</div>' +
          '</div>' +

          '<div class="tb-banner-slide tb-banner-slide--sky">' +
            '<div>' +
              '<span class="tb-banner-eyebrow" style="background:rgba(56,189,248,0.16);border-color:rgba(56,189,248,0.4);color:#7DD3FC;"><i class="bi bi-whatsapp"></i> Layanan Pelanggan 24/7</span>' +
              '<h2 class="tb-banner-title">Butuh Bantuan? Hubungi WhatsApp TOPBOS</h2>' +
              '<p class="tb-banner-desc">Tim Customer Service kami siap membantu kendala transaksi, cek status pesanan, dan layanan VIP setiap hari.</p>' +
              '<div class="tb-hero-actions" style="margin-bottom:0;">' +
                '<a href="' + waCsUrl + '" target="_blank" rel="noopener noreferrer" class="tb-btn tb-btn-emerald"><i class="bi bi-whatsapp"></i> Chat WhatsApp Admin</a>' +
              '</div>' +
            '</div>' +
            '<div class="tb-banner-visual">' +
              '<i class="bi bi-whatsapp" style="font-size:40px;color:#25D366;"></i>' +
              '<div style="font-family:Space Grotesk,sans-serif;font-size:18px;font-weight:700;color:#FFFFFF;">' + esc(wa.display) + '</div>' +
              '<div style="font-size:12px;color:#94A3B8;">Respon Cepat &bull; Resmi TOPBOS</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="tb-banner-nav tb-banner-nav--prev" id="tbBannerPrev" aria-label="Slide sebelumnya"><i class="bi bi-chevron-left"></i></button>' +
        '<button type="button" class="tb-banner-nav tb-banner-nav--next" id="tbBannerNext" aria-label="Slide berikutnya"><i class="bi bi-chevron-right"></i></button>' +
        '<div class="tb-banner-dots" id="tbBannerDots">' +
          '<button type="button" class="tb-banner-dot is-active" data-banner-dot="0" aria-label="Slide 1"></button>' +
          '<button type="button" class="tb-banner-dot" data-banner-dot="1" aria-label="Slide 2"></button>' +
          '<button type="button" class="tb-banner-dot" data-banner-dot="2" aria-label="Slide 3"></button>' +
        '</div>' +
      '</section>' +

      '<div class="tb-section-head">' +
        '<div><h2 class="tb-section-title">Pilih Game Favorit</h2><p class="tb-section-sub">Pilih game untuk mulai top up chip instan</p></div>' +
      '</div>' +
      '<div class="tb-games-grid">' +
        [rd, hd].map(function (g) {
          var count = g.key === "royal-dream" ? pkgs.royal_dream.length : pkgs.higgs_domino.length;
          return (
            '<a href="#' + esc(g.key) + '" class="tb-game-card">' +
              Topbos.utils.gameCoverImg(g) +
              '<div class="tb-game-info">' +
                '<span class="tb-game-badge">POPULER &bull; ' + esc(g.sold) + '</span>' +
                '<h3 class="tb-game-name">' + esc(g.name) + '</h3>' +
                '<div class="tb-game-meta">' + count + ' pilihan paket mulai Rp 10.000</div>' +
                '<span class="tb-game-cta">Pesan Sekarang <i class="bi bi-arrow-right"></i></span>' +
              '</div>' +
            '</a>'
          );
        }).join("") +
      '</div>' +

      '<div class="tb-bongkar-banner">' +
        '<div>' +
          '<h3>Bongkar Chip Langsung &amp; Tanpa Admin</h3>' +
          '<p>Tukar chip Royal Dream atau Higgs Domino menjadi saldo DANA, OVO, GoPay, atau rekening bank secara mandiri dengan QR tiket otomatis.</p>' +
        '</div>' +
        '<a href="#bongkar" class="tb-btn tb-btn-emerald" style="white-space:nowrap;"><i class="bi bi-lightning-charge-fill"></i> Mulai Bongkar Chip</a>' +
      '</div>' +

      '<div class="tb-section-head">' +
        '<div><h2 class="tb-section-title">Cara Transaksi di TOPBOS</h2><p class="tb-section-sub">Tiga langkah ringkas tanpa ribet</p></div>' +
      '</div>' +
      '<div class="tb-steps-grid">' +
        '<div class="tb-step-card"><div class="tb-step-num">1</div><h4>Masukkan &amp; Cek ID</h4><p>Ketik ID game Anda untuk memverifikasi nickname akun secara otomatis sebelum transaksi.</p></div>' +
        '<div class="tb-step-card"><div class="tb-step-num">2</div><h4>Pilih Paket &amp; Metode</h4><p>Tentukan nominal chip atau jumlah bongkar serta metode pembayaran atau pencairan.</p></div>' +
        '<div class="tb-step-card"><div class="tb-step-num">3</div><h4>Selesaikan via QR</h4><p>Scan QRIS otomatis atau ikuti instruksi tiket untuk memproses pesanan dalam hitungan detik.</p></div>' +
      '</div>' +

      '<section class="tb-wa-section" aria-label="Kontak WhatsApp TOPBOS">' +
        '<div class="tb-section-head" style="margin-bottom:0;">' +
          '<div><h2 class="tb-section-title">Hubungi WhatsApp Resmi TOPBOS</h2><p class="tb-section-sub">Layanan bantuan &amp; konfirmasi cepat 24 jam</p></div>' +
        '</div>' +
        '<div class="tb-wa-grid">' +
          '<a href="' + waCsUrl + '" target="_blank" rel="noopener noreferrer" class="tb-wa-card">' +
            '<div class="tb-wa-card-left">' +
              '<div class="tb-wa-icon-box"><i class="bi bi-whatsapp"></i></div>' +
              '<div><div class="tb-wa-title">CS Top Up &amp; Bantuan</div><div class="tb-wa-sub">WhatsApp: ' + esc(wa.display) + '</div></div>' +
            '</div>' +
            '<span class="tb-wa-pill">Chat WA &rarr;</span>' +
          '</a>' +
          '<a href="' + waBkrUrl + '" target="_blank" rel="noopener noreferrer" class="tb-wa-card">' +
            '<div class="tb-wa-card-left">' +
              '<div class="tb-wa-icon-box"><i class="bi bi-whatsapp"></i></div>' +
              '<div><div class="tb-wa-title">Admin Bongkar &amp; VIP</div><div class="tb-wa-sub">Konfirmasi &amp; Pencairan Cepat</div></div>' +
            '</div>' +
            '<span class="tb-wa-pill">Chat WA &rarr;</span>' +
          '</a>' +
        '</div>' +
      '</section>';

    initBannerCarousel();
  };

  function initBannerCarousel() {
    var banner = document.getElementById("tbHomeBanner");
    var track = document.getElementById("tbBannerTrack");
    var dots = banner ? banner.querySelectorAll("[data-banner-dot]") : [];
    var prevBtn = document.getElementById("tbBannerPrev");
    var nextBtn = document.getElementById("tbBannerNext");
    if (!banner || !track) return;

    var idx = 0;
    var total = track.children.length || 3;

    function goTo(i) {
      idx = ((i % total) + total) % total;
      track.style.transform = "translateX(-" + idx * 100 + "%)";
      dots.forEach(function (d, di) {
        d.classList.toggle("is-active", di === idx);
      });
    }

    function stopAuto() {
      if (Topbos.state.bannerTimer) {
        clearInterval(Topbos.state.bannerTimer);
        Topbos.state.bannerTimer = null;
      }
    }

    function startAuto() {
      stopAuto();
      Topbos.state.bannerTimer = setInterval(function () {
        goTo(idx + 1);
      }, 4200);
    }

    if (prevBtn) prevBtn.addEventListener("click", function () { goTo(idx - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener("click", function () { goTo(idx + 1); startAuto(); });
    dots.forEach(function (d) {
      d.addEventListener("click", function () {
        goTo(parseInt(d.getAttribute("data-banner-dot") || "0", 10));
        startAuto();
      });
    });
    banner.addEventListener("mouseenter", stopAuto);
    banner.addEventListener("mouseleave", startAuto);
    startAuto();
  }
})(window);
