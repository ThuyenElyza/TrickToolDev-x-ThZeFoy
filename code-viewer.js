/**
 * TTD x TZF — XWorld Giftcode Show & Live Checker (Mẫu 617 Beta • GitHub Share Link)
 * Hỗ trợ đường dẫn:
 *   - https://thuyenelyza.github.io/TrickToolDev-x-ThZeFoy/code/ABC
 *   - https://thuyenelyza.github.io/TrickToolDev-x-ThZeFoy/?code=ABC
 *   - https://thuyenelyza.github.io/TrickToolDev-x-ThZeFoy/#/code/ABC
 * Ẩn hoàn toàn JSON thô — chỉ hiển thị thẻ Giftcode 617 Beta sạch đẹp & kiểm tra live.
 */
(function () {
  "use strict";

  var GH_BASE = "https://thuyenelyza.github.io/TrickToolDev-x-ThZeFoy";
  var RAW_CODES_URL = "https://raw.githubusercontent.com/ThuyenElyza/TrickToolDev-x-ThZeFoy/main/codes.json";
  var XW_DETAIL_API = "https://web3task.3games.io/v1/task/redcode/detail";
  var XW_EXCHANGE_API = "https://web3task.3games.io/v1/task/redcode/exchange";
  var STORAGE_HEAD = "xw617_head_auth_v1";
  var STORAGE_CACHE = "xw617_codes_cache_v1";

  var DEFAULT_SAMPLE = {
    code: "rehireview1234",
    currency: "build",
    value: 10000,
    ad_show_value: 80000,
    usd_estimate: 8,
    user_cnt: 100,
    progress: 17,
    expired_days: 31,
    expired_ts: 1736507460,
    status: 2,
    title: "Cung hỉ phát tài",
    nickname: "Admin ThZefoy",
    owner_uid: 7449231,
    admin_uid: 4221597,
    only_new_user: true,
    country: "vn",
    source: "Mẫu 617 Beta"
  };

  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "toast";
      el.className = "toast";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () {
      el.classList.remove("show");
    }, 2200);
  }

  function copyStr(text, label) {
    function ok() { toast("✓ Đã sao chép " + (label || "nội dung") + "!"); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok).catch(function () { fallbackCopy(text, ok); });
    } else {
      fallbackCopy(text, ok);
    }
  }

  function fallbackCopy(text, cb) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); if (cb) cb(); } catch (e) {}
    document.body.removeChild(ta);
  }

  function getHeadAuth() {
    try {
      var raw = localStorage.getItem(STORAGE_HEAD);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { userId: "", secretKey: "", cua: "1", country: "vn" };
  }

  function saveHeadAuth(auth) {
    try { localStorage.setItem(STORAGE_HEAD, JSON.stringify(auth)); } catch (e) {}
  }

  function parseHeadString(str) {
    var out = getHeadAuth();
    if (!str) return out;
    var q = str.trim();
    if (q.indexOf("?") >= 0) q = q.slice(q.indexOf("?") + 1);
    q.split(/[&\n;,]/).forEach(function (pair) {
      var eq = pair.indexOf("=");
      if (eq <= 0) return;
      var k = pair.slice(0, eq).trim().toLowerCase();
      var v = decodeURIComponent(pair.slice(eq + 1).trim());
      if (k === "userid" || k === "user_id" || k === "uid" || k === "user-id") out.userId = v;
      else if (k === "secretkey" || k === "secret_key" || k === "key" || k === "user-secret-key") out.secretKey = v;
      else if (k === "cua") out.cua = v;
      else if (k === "country" || k === "country_code") out.country = v.toLowerCase();
    });
    return out;
  }

  function buildGithubCodeLink(code) {
    var clean = encodeURIComponent((code || "").trim());
    return GH_BASE + "/code/" + clean;
  }

  function buildGithubShareText(code) {
    var clean = (code || "").trim();
    var link = buildGithubCodeLink(clean);
    return "Tôi vừa dùng Xworld gửi một mã giftcode「" + clean
      + "」, nhanh đến mở link kiểm tra & nhận lấy lì xì; link: " + link;
  }

  function buildXWorldOfficialLink(code, country) {
    return "https://xworld-app.com/vi-VN/giftcode/share?code="
      + encodeURIComponent((code || "").trim())
      + "&country=" + encodeURIComponent((country || "vn").toLowerCase());
  }

  function formatVnNum(n) {
    var num = Number(n) || 0;
    if (Math.abs(num - Math.round(num)) < 1e-6) {
      return Math.round(num).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    }
    var parts = num.toFixed(2).replace(/\.?0+$/, "").split(".");
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    return parts.join(",");
  }

  function formatUsd(u) {
    var num = Number(u) || 0;
    if (num <= 0) return "$0";
    if (num >= 1 && Math.abs(num - Math.round(num)) < 0.05) return "$" + Math.round(num);
    return "$" + num.toFixed(2);
  }

  function formatTs(ts) {
    if (!ts || Number(ts) <= 0) return "";
    var ms = Number(ts) < 100000000000 ? Number(ts) * 1000 : Number(ts);
    var d = new Date(ms);
    if (isNaN(d.getTime())) return "";
    function pad(x) { return x < 10 ? "0" + x : "" + x; }
    return pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear()
      + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function coinName(cur) {
    var c = (cur || "build").toLowerCase();
    if (c === "xusdt" || c === "kusdt" || c === "usdt") return "USDT";
    if (c === "world" || c === "kther") return "WORLD";
    return "BUILD";
  }

  function coinIcon(coin) {
    if (coin === "USDT") return "₮";
    if (coin === "WORLD") return "Ⓦ";
    return "Ⓑ";
  }

  function estimateUsd(cur, amount) {
    var coin = coinName(cur);
    if (coin === "USDT") return amount;
    if (coin === "WORLD") return amount * 0.025;
    return amount * 0.0001;
  }

  function extractCodeFromLocation() {
    var path = window.location.pathname || "";
    var m = path.match(/\/code\/([^/?#]+)/i);
    if (m && m[1]) {
      var decoded = decodeURIComponent(m[1]).trim();
      if (decoded && decoded.toLowerCase() !== "index.html") return decoded;
    }
    var params = new URLSearchParams(window.location.search || "");
    var qCode = params.get("code");
    if (qCode && qCode.trim()) return qCode.trim();
    var h = (window.location.hash || "").trim();
    var hm = h.match(/^#\/?code\/([^/?#]+)/i);
    if (hm && hm[1]) return decodeURIComponent(hm[1]).trim();
    return "";
  }

  function parseUrlSnapshot(code) {
    var params = new URLSearchParams(window.location.search || "");
    if (!params.get("v") && !params.get("av") && !params.get("n") && !params.get("t")) {
      return null;
    }
    var cur = params.get("c") || "build";
    var val = parseFloat(params.get("v") || "0") || 0;
    var adShow = parseFloat(params.get("av") || "0") || val;
    var usd = parseFloat(params.get("usd") || "0") || estimateUsd(cur, adShow);
    return {
      code: code,
      currency: cur,
      value: val,
      ad_show_value: adShow,
      usd_estimate: usd,
      user_cnt: parseInt(params.get("u") || "0", 10) || 0,
      progress: parseInt(params.get("p") || "0", 10) || 0,
      expired_days: parseInt(params.get("d") || "31", 10) || 31,
      expired_ts: parseInt(params.get("exp") || "0", 10) || 0,
      status: parseInt(params.get("st") || "1", 10) || 1,
      title: params.get("t") || "Cung hỉ phát tài",
      nickname: params.get("n") || "",
      owner_uid: parseInt(params.get("uid") || "0", 10) || 0,
      admin_uid: parseInt(params.get("auid") || "0", 10) || 0,
      only_new_user: params.get("new") === "1" || params.get("new") === "true",
      country: params.get("cc") || "vn",
      source: "Dữ liệu Link Share GitHub"
    };
  }

  function randomNonce() {
    var chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
    var out = "";
    for (var i = 0; i < 5; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
    return out;
  }

  function callXWorldDetail(code, auth) {
    if (!auth || !auth.userId || !auth.secretKey) {
      return Promise.resolve({ ok: false, noAuth: true });
    }
    return fetch(XW_DETAIL_API, {
      method: "POST",
      headers: {
        "Accept": "application/json, text/plain, */*",
        "Content-Type": "application/json; charset=UTF-8",
        "Country-Code": auth.country || "vn",
        "Xb-Language": "vi-VN",
        "User-Login": "login_v2",
        "User-Id": String(auth.userId),
        "User-Secret-Key": String(auth.secretKey)
      },
      body: JSON.stringify({
        code: code,
        os_ver: "android",
        platform: "h5",
        appname: "app",
        nonce: randomNonce()
      })
    }).then(function (r) { return r.json(); }).then(function (root) {
      if (root && root.code === 0 && root.data) {
        var d = root.data;
        var val = Number(d.value) || 0;
        var adShow = Number(d.ad_show_value) || val;
        var adminUid = Number(d.admin_uid) || 0;
        if (d.data && d.data.admin) {
          adminUid = Number(d.data.admin.admin_uid) || adminUid;
          if (!adShow && Number(d.data.admin.ad_show_value) > 0) {
            adShow = Number(d.data.admin.ad_show_value);
          }
        }
        var cur = d.currency || "build";
        return {
          ok: true,
          info: {
            code: d.code || code,
            currency: cur,
            value: val,
            ad_show_value: adShow,
            usd_estimate: estimateUsd(cur, adShow),
            user_cnt: Number(d.user_cnt) || 0,
            progress: Number(d.progress) || 0,
            expired_days: Number(d.expired_days) || 31,
            expired_ts: Number(d.expired_ts) || 0,
            status: Number(d.status) || 1,
            title: d.title || "Cung hỉ phát tài",
            nickname: d.nickname || "",
            owner_uid: Number(d.uid) || 0,
            admin_uid: adminUid,
            only_new_user: d.only_new_user === 1 || d.only_new_user === true,
            country: auth.country || "vn",
            source: "XWorld Server Live ✓"
          }
        };
      }
      return { ok: false, message: (root && root.message) || "Không tìm thấy mã trên XWorld" };
    }).catch(function () {
      return { ok: false, message: "Không kết nối được server XWorld" };
    });
  }

  function fetchGithubRegistry(code) {
    var key = (code || "").trim().toLowerCase();
    var ts = "?t=" + Date.now();
    var basePath = window.location.pathname.indexOf("/TrickToolDev-x-ThZeFoy") >= 0
      ? "/TrickToolDev-x-ThZeFoy/codes.json" + ts
      : "./codes.json" + ts;

    function pickFromJson(obj) {
      if (!obj || !obj.codes) return null;
      var map = obj.codes;
      if (map[code]) return map[code];
      if (map[key]) return map[key];
      var found = null;
      Object.keys(map).forEach(function (k) {
        if (!found && k.toLowerCase() === key) found = map[k];
      });
      return found;
    }

    return fetch(basePath).then(function (r) {
      if (!r.ok) throw new Error("not ok");
      return r.json();
    }).then(function (data) {
      var hit = pickFromJson(data);
      if (hit) return Object.assign({}, hit, { source: "GitHub Registry ✓" });
      return fetch(RAW_CODES_URL + ts).then(function (r2) { return r2.json(); }).then(function (d2) {
        var hit2 = pickFromJson(d2);
        return hit2 ? Object.assign({}, hit2, { source: "GitHub Live ✓" }) : null;
      }).catch(function () { return null; });
    }).catch(function () {
      return fetch(RAW_CODES_URL + ts).then(function (r2) { return r2.json(); }).then(function (d2) {
        var hit2 = pickFromJson(d2);
        return hit2 ? Object.assign({}, hit2, { source: "GitHub Live ✓" }) : null;
      }).catch(function () { return null; });
    });
  }

  function loadLocalCache(code) {
    try {
      var map = JSON.parse(localStorage.getItem(STORAGE_CACHE) || "{}");
      return map[(code || "").toLowerCase()] || null;
    } catch (e) { return null; }
  }

  function saveLocalCache(info) {
    if (!info || !info.code) return;
    try {
      var map = JSON.parse(localStorage.getItem(STORAGE_CACHE) || "{}");
      map[info.code.toLowerCase()] = info;
      localStorage.setItem(STORAGE_CACHE, JSON.stringify(map));
    } catch (e) {}
  }

  function envelopeSvg() {
    return ''
      + '<svg class="xw617-env" viewBox="0 0 160 144" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'
      + '  <rect x="30" y="10" width="100" height="122" rx="20" fill="#ffdf2b" stroke="#1b1d24" stroke-width="2.4"/>'
      + '  <rect x="35" y="15" width="90" height="112" rx="15" fill="#ff4e3a"/>'
      + '  <path d="M35 33 Q80 86 125 33 L125 23 Q125 15 113 15 L47 15 Q35 15 35 23 Z" fill="#ff6138"/>'
      + '  <path d="M35 35 Q80 84 125 35" fill="none" stroke="#ffdf2b" stroke-width="3"/>'
      + '  <circle cx="80" cy="59" r="12" fill="#ffdf2b" stroke="#1b1d24" stroke-width="2.2"/>'
      + '  <circle cx="80" cy="57.5" r="2.8" fill="#d97706"/>'
      + '  <rect x="78.5" y="59" width="3" height="5.5" rx="1" fill="#d97706"/>'
      + '  <path d="M34 76 Q14 92 48 103 L43 90 Q27 87 37 76 Z" fill="#2cd3f6" stroke="#1b1d24" stroke-width="2"/>'
      + '  <text x="80" y="114" text-anchor="middle" fill="#ffd84d" font-size="13" font-weight="900" font-family="sans-serif" letter-spacing="1.2">XWORLD</text>'
      + '  <path d="M18 105 Q18 114 27 114 Q18 114 18 123 Q18 114 9 114 Q18 114 18 105 Z" fill="#ffffff" stroke="#1b1d24" stroke-width="1.6"/>'
      + '  <path d="M142 36 Q142 43 149 43 Q142 43 142 50 Q142 43 135 43 Q142 43 142 36 Z" fill="#ffffff" stroke="#1b1d24" stroke-width="1.6"/>'
      + '</svg>';
  }

  function mountWidget(container, opts) {
    if (!container) return;
    opts = opts || {};
    var isStandalone = !!opts.standalone;
    var routeCode = extractCodeFromLocation();
    var initialCode = routeCode || opts.defaultCode || DEFAULT_SAMPLE.code;
    var currentInfo = Object.assign({}, DEFAULT_SAMPLE, { code: initialCode });

    container.innerHTML = ''
      + '<div class="xw617-wrap">'
      + '  <div class="xw617-bar">'
      + '    <div class="xw617-bar-top">'
      + '      <div>'
      + '        <div class="xw617-title">🧧 SHOW &amp; CHECK GIFTCODE • MẪU 617 BETA</div>'
      + '        <div class="xw617-sub" id="xw617AuthLine">Check qua link /code/ABC • Share chuẩn GitHub</div>'
      + '      </div>'
      + '      <div class="xw617-bar-actions">'
      + '        <button type="button" class="xw617-mini-btn" id="xw617HeadBtn">🔑 Head</button>'
      + '        <button type="button" class="xw617-mini-btn" id="xw617RefreshBtn" title="Kiểm tra lại">↻</button>'
      + (isStandalone ? '<a class="xw617-mini-btn accent" href="' + GH_BASE + '/">🏠 Home</a>' : '')
      + '      </div>'
      + '    </div>'
      + '    <div class="xw617-search-row">'
      + '      <input class="xw617-input" id="xw617CodeInput" placeholder="Nhập mã Giftcode (vd: rehireview1234)..." />'
      + '      <button type="button" class="xw617-mini-btn accent" id="xw617CheckBtn">🔎 Check</button>'
      + '    </div>'
      + '    <div class="xw617-status-pill" id="xw617StatusPill">'
      + '      <span id="xw617StatusTxt">⏳ Đang kiểm tra mã...</span>'
      + '      <span id="xw617SourceTag">617 Beta</span>'
      + '    </div>'
      + '  </div>'
      + '  <div class="xw617-card">'
      + '    <div class="xw617-white">'
      + '      <span class="xw617-corner tl"></span><span class="xw617-corner tr"></span>'
      + '      <span class="xw617-corner bl"></span><span class="xw617-corner br"></span>'
      +        envelopeSvg()
      + '      <div class="xw617-label">✦ &nbsp;Mã giftcode&nbsp; ✦</div>'
      + '      <div class="xw617-code-box">'
      + '        <span class="xw617-code-bar"></span>'
      + '        <span class="xw617-code-txt" id="xw617CodeTxt">-</span>'
      + '      </div>'
      + '      <div class="xw617-amount" id="xw617AmountTxt">Ⓑ 80.000 BUILD ≈ $8</div>'
      + '      <div class="xw617-meta" id="xw617MetaTxt"></div>'
      + '      <div class="xw617-notice" id="xw617NoticeTxt"></div>'
      + '    </div>'
      + '    <button type="button" class="xw617-btn-copy" id="xw617BtnCopyCode">Sao chép mã</button>'
      + '    <button type="button" class="xw617-btn-share" id="xw617BtnShareLink">Chia sẻ link</button>'
      + '    <div class="xw617-quick-row">'
      + '      <button type="button" class="xw617-qbtn" id="xw617BtnCopyMsg">📋 Copy Mẫu<br/>Share</button>'
      + '      <button type="button" class="xw617-qbtn" id="xw617BtnOpenLink">🌐 Mở Link<br/>Share</button>'
      + '      <button type="button" class="xw617-qbtn gold" id="xw617BtnRedeem">🎁 Nhận<br/>Code</button>'
      + '    </div>'
      + '    <div class="xw617-gh-pill">'
      + '      <span id="xw617GhUrl"></span>'
      + '      <button type="button" class="xw617-mini-btn" id="xw617CopyUrlBtn" style="padding:4px 8px;font-size:11px;">Copy Link</button>'
      + '    </div>'
      + '    <div class="xw617-preview" id="xw617SharePreview"></div>'
      + '  </div>'
      + '</div>';

    // Head Auth Modal
    var modalBg = document.getElementById("xw617HeadModal");
    if (!modalBg) {
      modalBg = document.createElement("div");
      modalBg.id = "xw617HeadModal";
      modalBg.className = "xw617-modal-bg";
      modalBg.innerHTML = ''
        + '<div class="xw617-modal">'
        + '  <h3>🔑 Kết Nối Head XWorld (Soi Live &amp; Nhận Code)</h3>'
        + '  <p style="font-size:12px;color:#94a3b8;line-height:1.45;">Dán chuỗi <code class="inline">cua=1&amp;userId=...&amp;secretKey=...</code> hoặc nhập trực tiếp. Thông tin chỉ lưu cục bộ trong trình duyệt của bạn.</p>'
        + '  <div><label>Dán nhanh Head / Link game:</label><textarea id="xw617HeadQuick" rows="2" placeholder="cua=1&amp;userId=...&amp;secretKey=..."></textarea></div>'
        + '  <div><label>User-Id:</label><input id="xw617HeadUid" placeholder="Nhập UID XWorld..." /></div>'
        + '  <div><label>User-Secret-Key:</label><input id="xw617HeadKey" placeholder="Nhập Secret Key..." /></div>'
        + '  <div class="xw617-modal-btns">'
        + '    <button type="button" id="xw617HeadClear">Xóa Head</button>'
        + '    <button type="button" id="xw617HeadCancel">Đóng</button>'
        + '    <button type="button" class="primary" id="xw617HeadSave">💾 Lưu &amp; Check Live</button>'
        + '  </div>'
        + '</div>';
      document.body.appendChild(modalBg);
    }

    var elInput = container.querySelector("#xw617CodeInput");
    var elAuthLine = container.querySelector("#xw617AuthLine");
    var elStatusPill = container.querySelector("#xw617StatusPill");
    var elStatusTxt = container.querySelector("#xw617StatusTxt");
    var elSourceTag = container.querySelector("#xw617SourceTag");
    var elCodeTxt = container.querySelector("#xw617CodeTxt");
    var elAmountTxt = container.querySelector("#xw617AmountTxt");
    var elMetaTxt = container.querySelector("#xw617MetaTxt");
    var elNoticeTxt = container.querySelector("#xw617NoticeTxt");
    var elGhUrl = container.querySelector("#xw617GhUrl");
    var elSharePreview = container.querySelector("#xw617SharePreview");

    function updateAuthLabel() {
      var a = getHeadAuth();
      if (a.userId && a.secretKey) {
        elAuthLine.textContent = "Đã kết nối Head • UID " + a.userId + " • Check XWorld Live";
      } else {
        elAuthLine.textContent = "Link chuẩn /code/ABC • Bấm 🔑 Head để soi trực tiếp XWorld";
      }
    }

    function setStatus(text, kind, srcTag) {
      elStatusTxt.textContent = text;
      elStatusPill.className = "xw617-status-pill" + (kind ? " " + kind : "");
      if (srcTag) elSourceTag.textContent = srcTag;
    }

    function renderCard(info) {
      currentInfo = info;
      var code = (info.code || "-").trim();
      var coin = coinName(info.currency);
      var shown = Number(info.ad_show_value) > 0 ? Number(info.ad_show_value) : (Number(info.value) || 0);
      var usd = Number(info.usd_estimate) > 0 ? Number(info.usd_estimate) : estimateUsd(info.currency, shown);

      elCodeTxt.textContent = code;
      if (shown > 0) {
        elAmountTxt.textContent = coinIcon(coin) + " " + formatVnNum(shown) + " " + coin + "  ≈ " + formatUsd(usd);
      } else {
        elAmountTxt.textContent = "🧧 Mã Giftcode XWorld • /code/" + code;
      }

      var statusStr = info.status === 2 ? "Hết hạn" : (info.status === 3 ? "Đã nhận hết" : (info.status === 0 ? "Chờ check live" : "Đang hoạt động"));
      var lines = [];
      var topParts = [];
      if (info.nickname) {
        topParts.push("Chủ mã: " + info.nickname + (info.owner_uid > 0 ? " (UID " + info.owner_uid + ")" : ""));
      } else if (info.owner_uid > 0) {
        topParts.push("UID chủ mã: " + info.owner_uid);
      }
      if (info.user_cnt > 0) topParts.push("Tiến độ: " + (info.progress || 0) + "/" + info.user_cnt);
      topParts.push(statusStr);
      lines.push(topParts.join("  •  "));

      if (Number(info.ad_show_value) > 0 && Number(info.value) > 0 && Math.abs(info.ad_show_value - info.value) > 0.01) {
        var l2 = "Giá trị thực: " + formatVnNum(info.value) + " " + coin
          + "  |  Hiển thị Admin: " + formatVnNum(info.ad_show_value) + " " + coin;
        if (info.admin_uid > 0) l2 += " (Admin UID " + info.admin_uid + ")";
        lines.push(l2);
      }
      if (info.title) {
        lines.push('Lời chúc: "' + info.title + '"' + (info.only_new_user ? "  •  Chỉ user mới" : ""));
      }
      if (info.expired_ts > 0) {
        lines.push("Hết hạn: " + formatTs(info.expired_ts));
      }
      elMetaTxt.textContent = lines.join("\n");

      var days = info.expired_days > 0 ? info.expired_days : 31;
      elNoticeTxt.textContent = "Thời hạn mã giftcode là " + days
        + " ngày, bạn bè thông qua link của bạn nhận lấy mã giftcode đồng thời thành người chơi của Xworld, bạn có thể nhận được phần thưởng mời cao nhất 50$.";

      var ghLink = buildGithubCodeLink(code);
      elGhUrl.textContent = ghLink;
      elSharePreview.textContent = buildGithubShareText(code);
      if (isStandalone) {
        document.title = "Giftcode " + code + " — XWorld 617 Beta • TTD x TZF";
      }
    }

    function checkCode(rawCode, pushRoute) {
      var code = (rawCode || "").trim();
      if (!code) { toast("Nhập mã Giftcode trước!"); return; }
      elInput.value = code;

      if (pushRoute && window.history && window.history.replaceState) {
        try {
          if (window.location.pathname.indexOf("/TrickToolDev-x-ThZeFoy") >= 0) {
            window.history.replaceState({}, "", "/TrickToolDev-x-ThZeFoy/code/" + encodeURIComponent(code));
          }
        } catch (e) {}
      }

      setStatus("⏳ Đang kiểm tra mã " + code + "...", "", "Đang tải...");

      // 1) Immediate snapshot preview if URL has params or local cache
      var snap = parseUrlSnapshot(code) || loadLocalCache(code);
      if (snap) renderCard(snap);

      var auth = getHeadAuth();
      callXWorldDetail(code, auth).then(function (liveRes) {
        if (liveRes && liveRes.ok && liveRes.info) {
          saveLocalCache(liveRes.info);
          renderCard(liveRes.info);
          var stLabel = liveRes.info.status === 2 ? "Hết hạn" : (liveRes.info.status === 3 ? "Đã hết lượt" : "Đang hoạt động");
          setStatus("✓ Xác thực XWorld Live: " + code + " (" + stLabel + ")", liveRes.info.status === 1 ? "live" : "warn", liveRes.info.source);
          return;
        }
        return fetchGithubRegistry(code).then(function (ghHit) {
          if (ghHit) {
            renderCard(ghHit);
            setStatus("✓ Đã tìm thấy mã " + code + " trong kho GitHub", "live", ghHit.source || "GitHub ✓");
            return;
          }
          if (snap) {
            renderCard(snap);
            setStatus("✓ Đã nạp thẻ mã " + code + " từ link chia sẻ", "live", snap.source || "Link Share");
            return;
          }
          var fallback = {
            code: code,
            currency: "build",
            value: 0,
            ad_show_value: 0,
            usd_estimate: 0,
            user_cnt: 0,
            progress: 0,
            expired_days: 31,
            expired_ts: 0,
            status: 0,
            title: "Cung hỉ phát tài",
            nickname: "",
            owner_uid: 0,
            admin_uid: 0,
            only_new_user: false,
            country: "vn",
            source: "Link /code/" + code
          };
          renderCard(fallback);
          if (liveRes && !liveRes.noAuth && liveRes.message) {
            setStatus("⚠ XWorld: " + liveRes.message, "warn", "Chưa khớp server");
          } else {
            setStatus("ℹ Mã " + code + " sẵn sàng • Bấm 🔑 Head để soi chi tiết live từ XWorld", "warn", "617 Beta");
          }
        });
      });
    }

    function redeemCurrent() {
      var code = (currentInfo && currentInfo.code) ? currentInfo.code.trim() : "";
      if (!code) return;
      var auth = getHeadAuth();
      if (!auth.userId || !auth.secretKey) {
        copyStr(code, "mã " + code);
        window.open(buildXWorldOfficialLink(code, currentInfo.country), "_blank", "noopener");
        return;
      }
      setStatus("⏳ Đang gửi yêu cầu nhận mã " + code + "...", "", "Đang nhận...");
      fetch(XW_EXCHANGE_API, {
        method: "POST",
        headers: {
          "Accept": "application/json, text/plain, */*",
          "Content-Type": "application/json; charset=UTF-8",
          "Country-Code": auth.country || "vn",
          "Xb-Language": "vi-VN",
          "User-Login": "login_v2",
          "User-Id": String(auth.userId),
          "User-Secret-Key": String(auth.secretKey)
        },
        body: JSON.stringify({ code: code, os_ver: "android", platform: "h5", appname: "app" })
      }).then(function (r) { return r.json(); }).then(function (res) {
        if (res && res.code === 0) {
          toast("🎉 Nhận giftcode " + code + " thành công!");
          setStatus("🎉 Đã nhận giftcode " + code + " thành công!", "live", "XWorld Live");
          checkCode(code, false);
        } else {
          var m = (res && (res.message || res.msg)) || "Không thể nhận mã lúc này";
          toast("XWorld: " + m);
          setStatus("⚠ " + m, "err", "XWorld Live");
        }
      }).catch(function () {
        toast("Không kết nối được server — mở trang XWorld!");
        window.open(buildXWorldOfficialLink(code, currentInfo.country), "_blank", "noopener");
      });
    }

    // Bind button events
    container.querySelector("#xw617CheckBtn").addEventListener("click", function () {
      checkCode(elInput.value, isStandalone);
    });
    elInput.addEventListener("keydown", function (e) {
      if (e.key === "Enter") checkCode(elInput.value, isStandalone);
    });
    container.querySelector("#xw617RefreshBtn").addEventListener("click", function () {
      checkCode(elInput.value || currentInfo.code, false);
    });
    container.querySelector("#xw617BtnCopyCode").addEventListener("click", function () {
      copyStr(currentInfo.code, "mã " + currentInfo.code);
    });
    container.querySelector("#xw617BtnShareLink").addEventListener("click", function () {
      var msg = buildGithubShareText(currentInfo.code);
      var url = buildGithubCodeLink(currentInfo.code);
      copyStr(msg, "link GitHub " + currentInfo.code);
      if (navigator.share) {
        navigator.share({ title: "Giftcode XWorld: " + currentInfo.code, text: msg, url: url }).catch(function () {});
      }
    });
    container.querySelector("#xw617BtnCopyMsg").addEventListener("click", function () {
      copyStr(buildGithubShareText(currentInfo.code), "mẫu share GitHub");
    });
    container.querySelector("#xw617CopyUrlBtn").addEventListener("click", function () {
      copyStr(buildGithubCodeLink(currentInfo.code), "link /code/" + currentInfo.code);
    });
    container.querySelector("#xw617BtnOpenLink").addEventListener("click", function () {
      window.open(buildXWorldOfficialLink(currentInfo.code, currentInfo.country), "_blank", "noopener");
    });
    container.querySelector("#xw617BtnRedeem").addEventListener("click", redeemCurrent);

    // Head modal wiring
    var qEl = modalBg.querySelector("#xw617HeadQuick");
    var uEl = modalBg.querySelector("#xw617HeadUid");
    var kEl = modalBg.querySelector("#xw617HeadKey");

    container.querySelector("#xw617HeadBtn").addEventListener("click", function () {
      var a = getHeadAuth();
      uEl.value = a.userId || "";
      kEl.value = a.secretKey || "";
      qEl.value = (a.userId && a.secretKey) ? ("cua=1&userId=" + a.userId + "&secretKey=" + a.secretKey) : "";
      modalBg.classList.add("open");
    });
    qEl.addEventListener("input", function () {
      var parsed = parseHeadString(qEl.value);
      if (parsed.userId) uEl.value = parsed.userId;
      if (parsed.secretKey) kEl.value = parsed.secretKey;
    });
    modalBg.querySelector("#xw617HeadCancel").addEventListener("click", function () {
      modalBg.classList.remove("open");
    });
    modalBg.querySelector("#xw617HeadClear").addEventListener("click", function () {
      saveHeadAuth({ userId: "", secretKey: "", cua: "1", country: "vn" });
      uEl.value = "";
      kEl.value = "";
      qEl.value = "";
      updateAuthLabel();
      toast("Đã xóa Head đã lưu");
      modalBg.classList.remove("open");
    });
    modalBg.querySelector("#xw617HeadSave").addEventListener("click", function () {
      var parsed = parseHeadString(qEl.value);
      var uid = (uEl.value || parsed.userId || "").trim();
      var key = (kEl.value || parsed.secretKey || "").trim();
      saveHeadAuth({ userId: uid, secretKey: key, cua: parsed.cua || "1", country: parsed.country || "vn" });
      updateAuthLabel();
      modalBg.classList.remove("open");
      toast("✓ Đã lưu Head & đang check live!");
      checkCode(elInput.value || currentInfo.code, false);
    });
    modalBg.addEventListener("click", function (e) {
      if (e.target === modalBg) modalBg.classList.remove("open");
    });

    updateAuthLabel();
    elInput.value = initialCode;
    checkCode(initialCode, false);
  }

  window.XW617CodeViewer = {
    mount: mountWidget,
    extractCode: extractCodeFromLocation,
    buildGithubCodeLink: buildGithubCodeLink,
    buildGithubShareText: buildGithubShareText
  };
})();
