/* ==========================================================================
   TOPBOS — QR Code Generator & Download Helper
   Membuat QR Code SVG dinamis, tombol salin payload, dan unduh sebagai PNG.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});

  function generateQrSvg(payloadText) {
    var text = String(payloadText || "TOPBOS-OFFICIAL");
    if (typeof window.qrcode === "function") {
      try {
        var qr = window.qrcode(0, "M");
        qr.addData(text);
        qr.make();
        var count = qr.getModuleCount();
        var cell = 6;
        var margin = 12;
        var totalSize = count * cell + margin * 2;
        var rects = ['<rect width="' + totalSize + '" height="' + totalSize + '" fill="#FFFFFF"/>'];
        for (var r = 0; r < count; r++) {
          for (var c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              rects.push(
                '<rect x="' + (margin + c * cell) + '" y="' + (margin + r * cell) + '" width="' + cell + '" height="' + cell + '" rx="1.2" fill="#0F172A"/>'
              );
            }
          }
        }
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + totalSize + ' ' + totalSize + '" width="184" height="184" aria-label="QR Code TOPBOS">' + rects.join("") + '</svg>';
      } catch (e) {}
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 184 184" width="184" height="184"><rect width="184" height="184" fill="#FFFFFF"/><text x="92" y="96" text-anchor="middle" font-size="14" font-weight="bold" fill="#0F172A">TOPBOS QR</text></svg>';
  }

  function buildQrCard(opts) {
    var esc = Topbos.utils.escapeHtml;
    var payload = opts.payload || "TOPBOS-OFFICIAL";
    var title = opts.title || "QRIS TOPBOS";
    var badge = opts.badge || "OTOMATIS";
    var subtitle = opts.subtitle || "NMID: ID1026340098123 • TOPBOS";
    var filename = opts.filename || "topbos-qr.png";
    var cardId = "qrCard_" + Math.random().toString(36).slice(2, 8);

    return (
      '<div class="tb-qr-card" id="' + cardId + '">' +
        '<div class="tb-qr-head"><span>' + esc(title) + '</span><span class="tb-qr-pill">' + esc(badge) + '</span></div>' +
        '<div class="tb-qr-svg-wrap">' + generateQrSvg(payload) + '<div class="tb-qr-center">TB</div></div>' +
        '<div class="tb-qr-foot">' + esc(subtitle) + '</div>' +
      '</div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:10px;">' +
        '<button type="button" class="tb-btn tb-btn-secondary" style="padding:8px 14px;font-size:12px;" data-qr-download="' + cardId + '" data-qr-filename="' + esc(filename) + '"><i class="bi bi-download"></i> Unduh QR</button>' +
        '<button type="button" class="tb-btn tb-btn-secondary" style="padding:8px 14px;font-size:12px;" data-qr-copy="' + esc(payload) + '"><i class="bi bi-qr-code"></i> Salin Kode QR</button>' +
      '</div>'
    );
  }

  function bindQrActions(root) {
    if (!root) return;
    var showToast = Topbos.utils.showToast;

    root.querySelectorAll("[data-qr-copy]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var val = btn.getAttribute("data-qr-copy") || "";
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(val);
        }
        showToast("Kode QR berhasil disalin!");
      });
    });

    root.querySelectorAll("[data-qr-download]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var card = document.getElementById(btn.getAttribute("data-qr-download"));
        var filename = btn.getAttribute("data-qr-filename") || "topbos-qr.png";
        if (!card) return;
        var svg = card.querySelector("svg");
        if (!svg) return;
        var xml = new XMLSerializer().serializeToString(svg);
        var svg64 = btoa(unescape(encodeURIComponent(xml)));
        var img = new Image();
        img.onload = function () {
          var canvas = document.createElement("canvas");
          canvas.width = 480;
          canvas.height = 540;
          var ctx = canvas.getContext("2d");
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.fillStyle = "#0F172A";
          ctx.font = "bold 20px sans-serif";
          ctx.textAlign = "center";
          ctx.fillText("TOPBOS OFFICIAL QR", 240, 42);
          ctx.drawImage(img, 50, 64, 380, 380);
          ctx.fillStyle = "#475569";
          ctx.font = "bold 14px sans-serif";
          ctx.fillText(filename.replace(/\.png$/i, "").toUpperCase(), 240, 485);
          var link = document.createElement("a");
          link.download = filename;
          link.href = canvas.toDataURL("image/png");
          link.click();
          showToast("QR berhasil diunduh!");
        };
        img.src = "data:image/svg+xml;base64," + svg64;
      });
    });
  }

  Topbos.qr = {
    generateQrSvg: generateQrSvg,
    buildQrCard: buildQrCard,
    bindQrActions: bindQrActions
  };
})(window);
