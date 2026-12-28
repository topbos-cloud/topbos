/* ==========================================================================
   TOPBOS — Configuration & Data Loader
   Memuat konfigurasi dari assets/data/config.json & packages.json saat
   dijalankan di server HTTP/HTTPS, dengan fallback otomatis agar tetap
   berfungsi lancar jika dibuka langsung via file://.
   ========================================================================== */
(function (global) {
  var Topbos = (global.Topbos = global.Topbos || {});

  var DEFAULT_CONFIG = {
  "brand": {
    "name": "TOPBOS",
    "tagline": "Chip Store 24/7",
    "logo": "assets/images/logo-topbos.svg",
    "logoSmall": "assets/images/logo-topbos-sm.svg",
    "favicon": "assets/images/favicon.svg"
  },
  "whatsapp": {
    "number": "6282375570067",
    "display": "0823-7557-0067",
    "csText": "Halo Admin TOPBOS, saya ingin bertanya seputar Top Up / Transaksi.",
    "bongkarText": "Halo Admin TOPBOS, saya ingin konfirmasi Bongkar Chip.",
    "floatText": "Halo Admin TOPBOS, saya butuh bantuan transaksi."
  },
  "storageKeys": {
    "transactions": "topbos_unified_transactions_v1",
    "directory": "topbos_player_directory_v1"
  },
  "games": {
    "royal-dream": {
      "key": "royal-dream",
      "name": "Royal Dream",
      "subtitle": "Koin Emas Royal Dream",
      "ratePerB": 60000,
      "targetId": "889900112",
      "targetNick": "TOPBOS_VAULT_RD",
      "icon": "assets/images/badge-royal-dream.svg",
      "cover": "assets/images/game-royal-dream.svg",
      "sold": "Terjual 1rb+"
    },
    "higgs-domino": {
      "key": "higgs-domino",
      "name": "Higgs Domino",
      "subtitle": "Kartu & Koin Higgs Domino",
      "ratePerB": 50000,
      "targetId": "776655443",
      "targetNick": "TOPBOS_VAULT_HD",
      "icon": "assets/images/badge-higgs-domino.svg",
      "cover": "assets/images/game-higgs-domino.svg",
      "sold": "Terjual 3rb+"
    }
  },
  "paymentMethods": [
    {
      "id": "QRIS",
      "name": "QRIS All Payment",
      "sub": "Scan semua e-wallet & bank"
    },
    {
      "id": "DANA",
      "name": "DANA",
      "sub": "Verifikasi instan"
    },
    {
      "id": "OVO",
      "name": "OVO",
      "sub": "Verifikasi instan"
    },
    {
      "id": "GoPay",
      "name": "GoPay",
      "sub": "Verifikasi instan"
    },
    {
      "id": "ShopeePay",
      "name": "ShopeePay",
      "sub": "Verifikasi instan"
    },
    {
      "id": "BCA",
      "name": "Transfer Bank",
      "sub": "BCA / BRI / Mandiri"
    }
  ],
  "bongkar": {
    "chipPresets": [
      1,
      2,
      5,
      10,
      20,
      50,
      100
    ],
    "payoutMethods": [
      "DANA",
      "OVO",
      "GoPay",
      "ShopeePay",
      "BCA",
      "BRI",
      "Mandiri",
      "BNI"
    ]
  },
  "knownPlayers": {
    "12345678": {
      "nick": "SultanTopbos_88",
      "vip": "VIP 6",
      "level": 48
    },
    "88888888": {
      "nick": "RajaHoki_ID",
      "vip": "VIP 8",
      "level": 65
    },
    "7777777": {
      "nick": "BosChip_77",
      "vip": "VIP 5",
      "level": 39
    },
    "11223344": {
      "nick": "DewiJackpot99",
      "vip": "VIP 4",
      "level": 32
    },
    "99887766": {
      "nick": "KingDomino_Pro",
      "vip": "VIP 7",
      "level": 54
    },
    "55667788": {
      "nick": "TopbosMaster_01",
      "vip": "VIP 5",
      "level": 41
    }
  },
  "nickPrefixes": [
    "Sultan",
    "Raja",
    "Bos",
    "Master",
    "King",
    "Queen",
    "Dewi",
    "Pangeran",
    "Jagoan",
    "Hoki",
    "Juragan",
    "Bintang",
    "Naga",
    "Garuda",
    "Kaisar",
    "Sakti"
  ],
  "nickSuffixes": [
    "Chip",
    "Koin",
    "Jackpot",
    "Royal",
    "Domino",
    "Pro",
    "ID",
    "VIP",
    "Nusantara",
    "Indo",
    "Lucky",
    "Gold",
    "Ace",
    "Top",
    "X",
    "Prime"
  ]
};

  var DEFAULT_PACKAGES = {
  "royal_dream": [
    {
      "code": "100M",
      "label": "100M Koin Emas - 100M",
      "baseLabel": "100M",
      "price": "IDR 10.000",
      "total": "Rp 10.000",
      "tab": "gold"
    },
    {
      "code": "200M",
      "label": "200M Koin Emas - 200M",
      "baseLabel": "200M",
      "price": "IDR 15.000",
      "adminFee": "Rp 300",
      "total": "Rp 15.300",
      "tab": "gold"
    },
    {
      "code": "300M",
      "label": "300M Koin Emas - 300M",
      "baseLabel": "300M",
      "price": "IDR 25.000",
      "adminFee": "Rp 500",
      "total": "Rp 25.500",
      "tab": "gold"
    },
    {
      "code": "400M",
      "label": "400M Koin Emas - 400M",
      "baseLabel": "400M",
      "price": "IDR 30.000",
      "adminFee": "Rp 600",
      "total": "Rp 30.600",
      "tab": "gold"
    },
    {
      "code": "500M",
      "label": "500M Koin Emas - 500M",
      "baseLabel": "500M",
      "price": "IDR 34.000",
      "adminFee": "Rp 680",
      "total": "Rp 34.680",
      "tab": "gold"
    },
    {
      "code": "600M",
      "label": "600M Koin Emas - 600M",
      "baseLabel": "600M",
      "price": "IDR 44.000",
      "adminFee": "Rp 880",
      "total": "Rp 44.880",
      "tab": "gold"
    },
    {
      "code": "700M",
      "label": "700M Koin Emas - 700M",
      "baseLabel": "700M",
      "price": "IDR 49.000",
      "adminFee": "Rp 980",
      "total": "Rp 49.980",
      "tab": "gold"
    },
    {
      "code": "800M",
      "label": "800M Koin Emas - 800M",
      "baseLabel": "800M",
      "price": "IDR 54.000",
      "adminFee": "Rp 1.080",
      "total": "Rp 55.080",
      "tab": "gold"
    },
    {
      "code": "900M",
      "label": "900M Koin Emas - 900M",
      "baseLabel": "900M",
      "price": "IDR 58.000",
      "adminFee": "Rp 1.160",
      "total": "Rp 59.160",
      "tab": "gold"
    },
    {
      "code": "1B",
      "label": "1B Koin Emas - 1B",
      "baseLabel": "1B",
      "price": "IDR 62.500",
      "adminFee": "Rp 1.250",
      "total": "Rp 63.750",
      "tab": "gold"
    },
    {
      "code": "1,5B",
      "label": "1.5B Koin Emas - 1,5B",
      "baseLabel": "1,5B",
      "price": "IDR 96.500",
      "adminFee": "Rp 1.930",
      "total": "Rp 98.430",
      "tab": "gold"
    },
    {
      "code": "2B",
      "label": "2B Koin Emas - 2B",
      "baseLabel": "2B",
      "price": "IDR 125.000",
      "adminFee": "Rp 2.500",
      "total": "Rp 127.500",
      "tab": "gold"
    },
    {
      "code": "3B",
      "label": "3B Koin Emas - 3B",
      "baseLabel": "3B",
      "price": "IDR 187.500",
      "adminFee": "Rp 3.750",
      "total": "Rp 191.250",
      "tab": "gold"
    },
    {
      "code": "4B",
      "label": "4B Koin Emas - 4B",
      "baseLabel": "4B",
      "price": "IDR 250.000",
      "adminFee": "Rp 5.000",
      "total": "Rp 255.000",
      "tab": "gold"
    },
    {
      "code": "5B",
      "label": "5B Koin Emas - 5B",
      "baseLabel": "5B",
      "price": "IDR 312.500",
      "adminFee": "Rp 6.250",
      "total": "Rp 318.750",
      "tab": "gold"
    },
    {
      "code": "6B",
      "label": "6B Koin Emas - 6B",
      "baseLabel": "6B",
      "price": "IDR 375.000",
      "adminFee": "Rp 7.500",
      "total": "Rp 382.500",
      "tab": "gold"
    },
    {
      "code": "7B",
      "label": "7B Koin Emas - 7B",
      "baseLabel": "7B",
      "price": "IDR 437.500",
      "adminFee": "Rp 8.750",
      "total": "Rp 446.250",
      "tab": "gold"
    },
    {
      "code": "8B",
      "label": "8B Koin Emas - 8B",
      "baseLabel": "8B",
      "price": "IDR 500.000",
      "adminFee": "Rp 10.000",
      "total": "Rp 510.000",
      "tab": "gold"
    },
    {
      "code": "9B",
      "label": "9B Koin Emas - 9B",
      "baseLabel": "9B",
      "price": "IDR 562.500",
      "adminFee": "Rp 11.250",
      "total": "Rp 573.750",
      "tab": "gold"
    },
    {
      "code": "10B",
      "label": "10B Koin Emas - 10B",
      "baseLabel": "10B",
      "price": "IDR 625.000",
      "adminFee": "Rp 12.500",
      "total": "Rp 637.500",
      "tab": "gold"
    },
    {
      "code": "15B",
      "label": "15B Koin Emas - 15B",
      "baseLabel": "15B",
      "price": "IDR 937.500",
      "adminFee": "Rp 18.750",
      "total": "Rp 956.250",
      "tab": "gold"
    },
    {
      "code": "20B",
      "label": "20B Koin Emas - 20B",
      "baseLabel": "20B",
      "price": "IDR 1.250.000",
      "adminFee": "Rp 25.000",
      "total": "Rp 1.275.000",
      "tab": "gold"
    },
    {
      "code": "30B",
      "label": "30B Koin Emas - 30B",
      "baseLabel": "30B",
      "price": "IDR 1.875.000",
      "adminFee": "Rp 37.500",
      "total": "Rp 1.912.500",
      "tab": "gold"
    },
    {
      "code": "40B",
      "label": "40B Koin Emas - 40B",
      "baseLabel": "40B",
      "price": "IDR 2.500.000",
      "adminFee": "Rp 50.000",
      "total": "Rp 2.550.000",
      "tab": "gold"
    },
    {
      "code": "50B",
      "label": "50B Koin Emas - 50B",
      "baseLabel": "50B",
      "price": "IDR 3.125.000",
      "adminFee": "Rp 62.500",
      "total": "Rp 3.187.500",
      "tab": "gold"
    }
  ],
  "higgs_domino": [
    {
      "code": "200M",
      "label": "200M KARTU",
      "baseLabel": "200M",
      "price": "IDR 15.000",
      "adminFee": "Rp 400",
      "total": "Rp 15.400",
      "tab": "gold"
    },
    {
      "code": "500M",
      "label": "500M KARTU",
      "baseLabel": "500M",
      "price": "IDR 30.000",
      "adminFee": "Rp 850",
      "total": "Rp 30.850",
      "tab": "gold"
    },
    {
      "code": "1B",
      "label": "1B KARTU",
      "baseLabel": "1B",
      "price": "IDR 56.000",
      "adminFee": "Rp 1.620",
      "total": "Rp 57.620",
      "tab": "gold"
    },
    {
      "code": "1,5B",
      "label": "1,5B KARTU",
      "baseLabel": "1,5B",
      "price": "IDR 86.000",
      "adminFee": "Rp 2.470",
      "total": "Rp 88.470",
      "tab": "gold"
    },
    {
      "code": "2B",
      "label": "2B KARTU",
      "baseLabel": "2B",
      "price": "IDR 112.000",
      "adminFee": "Rp 3.240",
      "total": "Rp 115.240",
      "tab": "gold"
    },
    {
      "code": "2,5B",
      "label": "2,5B KARTU",
      "baseLabel": "2,5B",
      "price": "IDR 142.000",
      "adminFee": "Rp 4.090",
      "total": "Rp 146.090",
      "tab": "gold"
    },
    {
      "code": "3B",
      "label": "3B KARTU",
      "baseLabel": "3B",
      "price": "IDR 168.000",
      "adminFee": "Rp 4.860",
      "total": "Rp 172.860",
      "tab": "gold"
    },
    {
      "code": "3,5B",
      "label": "3,5B KARTU",
      "baseLabel": "3,5B",
      "price": "IDR 198.000",
      "adminFee": "Rp 5.710",
      "total": "Rp 203.710",
      "tab": "gold"
    },
    {
      "code": "4B",
      "label": "4B KARTU",
      "baseLabel": "4B",
      "price": "IDR 224.000",
      "adminFee": "Rp 6.480",
      "total": "Rp 230.480",
      "tab": "gold"
    },
    {
      "code": "4,5B",
      "label": "4,5B KARTU",
      "baseLabel": "4,5B",
      "price": "IDR 254.000",
      "adminFee": "Rp 7.330",
      "total": "Rp 261.330",
      "tab": "gold"
    },
    {
      "code": "5B",
      "label": "5B KARTU",
      "baseLabel": "5B",
      "price": "IDR 280.000",
      "adminFee": "Rp 8.100",
      "total": "Rp 288.100",
      "tab": "gold"
    },
    {
      "code": "6B",
      "label": "6B KARTU",
      "baseLabel": "6B",
      "price": "IDR 336.000",
      "adminFee": "Rp 9.720",
      "total": "Rp 345.720",
      "tab": "gold"
    },
    {
      "code": "7B",
      "label": "7B KARTU",
      "baseLabel": "7B",
      "price": "IDR 392.000",
      "adminFee": "Rp 11.340",
      "total": "Rp 403.340",
      "tab": "gold"
    },
    {
      "code": "8B",
      "label": "8B KARTU",
      "baseLabel": "8B",
      "price": "IDR 448.000",
      "adminFee": "Rp 12.960",
      "total": "Rp 460.960",
      "tab": "gold"
    },
    {
      "code": "9B",
      "label": "9B KARTU",
      "baseLabel": "9B",
      "price": "IDR 504.000",
      "adminFee": "Rp 14.580",
      "total": "Rp 518.580",
      "tab": "gold"
    },
    {
      "code": "10B",
      "label": "10B KARTU",
      "baseLabel": "10B",
      "price": "IDR 560.000",
      "adminFee": "Rp 16.200",
      "total": "Rp 576.200",
      "tab": "gold"
    },
    {
      "code": "20B",
      "label": "20B KARTU",
      "baseLabel": "20B",
      "price": "IDR 1.120.000",
      "adminFee": "Rp 32.400",
      "total": "Rp 1.152.400",
      "tab": "gold"
    },
    {
      "code": "30B",
      "label": "30B KARTU",
      "baseLabel": "30B",
      "price": "IDR 1.680.000",
      "adminFee": "Rp 48.600",
      "total": "Rp 1.728.600",
      "tab": "gold"
    }
  ]
};

  Topbos.state = {
    config: DEFAULT_CONFIG,
    packages: DEFAULT_PACKAGES,
    activeInvoice: "",
    lastLookup: { player_id: "", phone: "" },
    timerInterval: null
  };

  Topbos.loadData = function () {
    if (typeof fetch !== "function" || window.location.protocol === "file:") {
      return Promise.resolve();
    }
    return Promise.all([
      fetch("assets/data/config.json", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; }),
      fetch("assets/data/packages.json", { cache: "no-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .catch(function () { return null; })
    ]).then(function (results) {
      if (results[0]) Topbos.state.config = Object.assign({}, DEFAULT_CONFIG, results[0]);
      if (results[1]) Topbos.state.packages = Object.assign({}, DEFAULT_PACKAGES, results[1]);
    });
  };
})(window);
