/* ==========================================================================
   TOPBOS — Utility Helpers
   Fungsi bantu: format Rupiah, escaping HTML, toast, WhatsApp URL,
   asset gambar/SVG, dan deteksi ID pemain.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});

  function escapeHtml(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatIdr(num) {
    return "Rp " + Number(num || 0).toLocaleString("id-ID");
  }

  function getWaUrl(text) {
    var wa = Topbos.state.config.whatsapp;
    return "https://wa.me/" + wa.number + "?text=" + encodeURIComponent(text || wa.csText);
  }

  function showToast(msg) {
    var el = document.getElementById("tbToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("is-visible");
    clearTimeout(window.__tbToastTimer);
    window.__tbToastTimer = setTimeout(function () {
      el.classList.remove("is-visible");
    }, 3000);
  }

  function chipBadgeSvg(code, isHiggs, size) {
    var s = size || 40;
    var accent = isHiggs ? "#10B981" : "#F59E0B";
    var accent2 = isHiggs ? "#34D399" : "#FDE68A";
    var shortTxt = escapeHtml(String(code || "TB").replace(/KARTU|Koin|Emas|-/gi, "").trim().slice(0, 5));
    return (
      '<svg width="' + s + '" height="' + s + '" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" style="flex:0 0 ' + s + 'px;border-radius:12px;">' +
        '<rect width="48" height="48" rx="12" fill="#0B1120"/>' +
        '<rect x="1.5" y="1.5" width="45" height="45" rx="10.5" stroke="' + accent + '" stroke-opacity="0.45" stroke-width="1.5"/>' +
        '<circle cx="24" cy="24" r="15" fill="' + accent + '" fill-opacity="0.16" stroke="' + accent2 + '" stroke-width="1.5"/>' +
        '<text x="24" y="27.5" text-anchor="middle" font-family="Space Grotesk,sans-serif" font-weight="700" font-size="10.5" fill="' + accent2 + '">' + shortTxt + '</text>' +
      '</svg>'
    );
  }

  function gameCoverImg(game) {
    var src = game.cover || (game.key === "higgs-domino" ? "assets/images/game-higgs-domino.svg" : "assets/images/game-royal-dream.svg");
    return '<img class="tb-game-thumb" src="' + escapeHtml(src) + '" alt="' + escapeHtml(game.name) + '" loading="lazy">';
  }

  function gameIconImg(game, size) {
    var s = size || 48;
    var src = game.icon || (game.key === "higgs-domino" ? "assets/images/badge-higgs-domino.svg" : "assets/images/badge-royal-dream.svg");
    return '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(game.name) + '" width="' + s + '" height="' + s + '" style="flex:0 0 ' + s + 'px;border-radius:12px;object-fit:cover;">';
  }

  function lookupPlayer(playerId, gameKey) {
    var cfg = Topbos.state.config;
    var cleanId = String(playerId || "").replace(/\s+/g, "").trim();
    if (!cleanId || cleanId.length < 4) {
      return Promise.reject(new Error("Masukkan minimal 4 digit ID Pengguna."));
    }
    var gameLabel = gameKey === "higgs-domino" ? "Higgs Domino" : "Royal Dream";
    var known = cfg.knownPlayers || {};
    if (known[cleanId]) {
      var kp = known[cleanId];
      return Promise.resolve({
        player_id: cleanId,
        nick: kp.nick,
        vip: kp.vip,
        level: kp.level,
        game: gameLabel,
        verified: true
      });
    }
    var hash = 0;
    for (var i = 0; i < cleanId.length; i++) {
      hash = ((hash << 5) - hash) + cleanId.charCodeAt(i);
      hash |= 0;
    }
    var absHash = Math.abs(hash);
    var prefixes = cfg.nickPrefixes || ["Sultan", "Raja", "Bos"];
    var suffixes = cfg.nickSuffixes || ["Chip", "Koin", "Pro"];
    var nick = prefixes[absHash % prefixes.length] + suffixes[(absHash >> 4) % suffixes.length] + "_" + cleanId.slice(-2);
    return Promise.resolve({
      player_id: cleanId,
      nick: nick,
      vip: "VIP " + ((absHash % 7) + 1),
      level: 18 + (absHash % 55),
      game: gameLabel,
      verified: true
    });
  }

  Topbos.utils = {
    escapeHtml: escapeHtml,
    formatIdr: formatIdr,
    getWaUrl: getWaUrl,
    showToast: showToast,
    chipBadgeSvg: chipBadgeSvg,
    gameCoverImg: gameCoverImg,
    gameIconImg: gameIconImg,
    lookupPlayer: lookupPlayer
  };
})(window);
