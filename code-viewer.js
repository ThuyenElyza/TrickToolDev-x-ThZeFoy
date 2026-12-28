/**
 * TTD x TZF — XWorld Giftcode Show & Live Checker (Mẫu 617 Beta • GitHub Link /code/ABC)
 * - Trang /code/ABC ẩn hoàn toàn thanh bar ở trên, chỉ hiện thẻ bao lì xì 617 Beta sạch đẹp.
 * - Tích hợp sẵn Head Test (đọc từ head_config.json & cấu hình mặc định, đổi nhanh bằng set_head_key.py)
 *   để tự động gọi server XWorld kiểm tra trực tiếp mọi mã /code/ABC ngay khi mở link.
 * - Ẩn hoàn toàn JSON thô. Share link chuẩn GitHub /code/ABC.
 */
(function () {
  "use strict";

  var GH_BASE = "https://thuyenelyza.github.io/TrickToolDev-x-ThZeFoy";
  var RAW_BASE = "https://raw.githubusercontent.com/ThuyenElyza/TrickToolDev-x-ThZeFoy/main";
  var XW_DETAIL_API = "https://web3task.3games.io/v1/task/redcode/detail";

  /* === XW_HEAD_CONFIG_START === */
  var DEFAULT_HEAD = {
    cua: "1",
    userId: "3431527",
    secretKey: "046c879765c93c1b3a906de31e9f61880577d4e9fe5c0693273d86cc8ff9f37e",
    country: "vn"
  };
  /* === XW_HEAD_CONFIG_END === */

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
    gift_af_link: ""
  };

  var resolvedHeadPromise = null;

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

  function loadHeadConfig() {
    if (resolvedHeadPromise) return resolvedHeadPromise;
    var ts = "?t=" + Date.now();
    var localPath = window.location.pathname.indexOf("/TrickToolDev-x-ThZeFoy") >= 0
      ? "/TrickToolDev-x-ThZeFoy/head_config.json" + ts
      : "./head_config.json" + ts;

    function normalize(obj) {
      if (obj && obj.userId && obj.secretKey) {
        return {
          cua: String(obj.cua || "1"),
          userId: String(obj.userId).trim(),
          secretKey: String(obj.secretKey).trim(),
          country: String(obj.country || "vn").toLowerCase()
        };
      }
      return null;
    }

    // Ưu tiên raw GitHub (cập nhật ngay sau khi chạy set_head_key.py), fallback same-origin -> DEFAULT_HEAD
    resolvedHeadPromise = fetch(RAW_BASE + "/head_config.json" + ts)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var h = normalize(d);
        if (h) return h;
        return fetch(localPath).then(function (r2) { return r2.ok ? r2.json() : null; })
          .then(function (d2) { return normalize(d2) || DEFAULT_HEAD; })
          .catch(function () { return DEFAULT_HEAD; });
      })
      .catch(function () {
        return fetch(localPath).then(function (r2) { return r2.ok ? r2.json() : null; })
          .then(function (d2) { return normalize(d2) || DEFAULT_HEAD; })
          .catch(function () { return DEFAULT_HEAD; });
      });
    return resolvedHeadPromise;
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
      gift_af_link: ""
    };
  }

  function callXWorldDetail(code, auth) {
    if (!auth || !auth.userId || !auth.secretKey) {
      return Promise.resolve({ ok: false, message: "Thiếu Head" });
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
        appname: "app"
      })
    }).then(function (r) { return r.json(); }).then(function (root) {
      if (root && root.code === 0 && root.data) {
        var d = root.data;
        var val = Number(d.value) || 0;
        var adShow = Number(d.ad_show_value) || val;
        var adminUid = Number(d.admin_uid) || 0;
        if (d.data && d.data.admin) {
          adminUid = Number(d.data.admin.admin_uid) || adminUid;
          if ((!adShow || adShow <= 0) && Number(d.data.admin.ad_show_value) > 0) {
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
            gift_af_link: d.gift_af_link || ""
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

    return fetch(RAW_BASE + "/codes.json" + ts)
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var hit = pickFromJson(d);
        if (hit) return hit;
        return fetch(basePath).then(function (r2) { return r2.ok ? r2.json() : null; }).then(pickFromJson).catch(function () { return null; });
      })
      .catch(function () {
        return fetch(basePath).then(function (r2) { return r2.ok ? r2.json() : null; }).then(pickFromJson).catch(function () { return null; });
      });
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

    // Trên trang /code/ABC (standalone): ẩn hoàn toàn thanh bar ở trên theo yêu cầu!
    // Trên trang chủ index.html: chỉ hiện 1 thanh ô nhập tìm mã siêu gọn.
    var topSearchHtml = isStandalone ? "" : (
      ''
      + '  <div class="xw617-bar" style="padding:10px 12px;">'
      + '    <div class="xw617-search-row">'
      + '      <input class="xw617-input" id="xw617CodeInput" placeholder="Nhập mã Giftcode cần kiểm tra..." />'
      + '      <button type="button" class="xw617-mini-btn accent" id="xw617CheckBtn">🔎 Check</button>'
      + '    </div>'
      + '  </div>'
    );

    container.innerHTML = ''
      + '<div class="xw617-wrap">'
      + topSearchHtml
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
      + '      <div class="xw617-amount" id="xw617AmountTxt">⏳ Đang kiểm tra mã...</div>'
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
      + '    <div class="xw617-preview" id="xw617SharePreview"></div>'
      + '  </div>'
      + '</div>';

    var elInput = container.querySelector("#xw617CodeInput");
    var elCodeTxt = container.querySelector("#xw617CodeTxt");
    var elAmountTxt = container.querySelector("#xw617AmountTxt");
    var elMetaTxt = container.querySelector("#xw617MetaTxt");
    var elNoticeTxt = container.querySelector("#xw617NoticeTxt");
    var elSharePreview = container.querySelector("#xw617SharePreview");

    function renderCard(info, noteOverride) {
      currentInfo = info;
      var code = (info.code || "-").trim();
      var coin = coinName(info.currency);
      var shown = Number(info.ad_show_value) > 0 ? Number(info.ad_show_value) : (Number(info.value) || 0);
      var usd = Number(info.usd_estimate) > 0 ? Number(info.usd_estimate) : estimateUsd(info.currency, shown);

      elCodeTxt.textContent = code;
      if (shown > 0) {
        elAmountTxt.textContent = coinIcon(coin) + " " + formatVnNum(shown) + " " + coin + "  ≈ " + formatUsd(usd);
      } else {
        elAmountTxt.textContent = noteOverride || ("🧧 Mã Giftcode: " + code);
      }

      var statusStr = info.status === 2 ? "Hết hạn" : (info.status === 3 ? "Đã nhận hết" : (info.status === 0 ? "Không tồn tại" : "Đang hoạt động"));
      var lines = [];
      var topParts = [];
      if (info.nickname) {
        topParts.push("Chủ mã: " + info.nickname + (info.owner_uid > 0 ? " (UID " + info.owner_uid + ")" : ""));
      } else if (info.owner_uid > 0) {
        topParts.push("UID chủ mã: " + info.owner_uid);
      }
      if (info.user_cnt > 0) topParts.push("Tiến độ: " + (info.progress || 0) + "/" + info.user_cnt);
      if (topParts.length > 0 || shown > 0) {
        topParts.push(statusStr);
        lines.push(topParts.join("  •  "));
      } else if (noteOverride) {
        lines.push(noteOverride);
      }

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

      elSharePreview.textContent = buildGithubShareText(code);
      if (isStandalone) {
        document.title = "Giftcode " + code + " — XWorld 617 Beta • TTD x TZF";
      }
    }

    function checkCode(rawCode) {
      var code = (rawCode || "").trim();
      if (!code) { toast("Nhập mã Giftcode trước!"); return; }
      if (elInput) elInput.value = code;

      elCodeTxt.textContent = code;
      elAmountTxt.textContent = "⏳ Đang kiểm tra mã...";
      elSharePreview.textContent = buildGithubShareText(code);

      // Hiện trước dữ liệu URL snapshot nếu có trong lúc đợi XWorld server phản hồi
      var snap = parseUrlSnapshot(code);
      if (snap) renderCard(snap);

      loadHeadConfig().then(function (headAuth) {
        return callXWorldDetail(code, headAuth);
      }).then(function (liveRes) {
        if (liveRes && liveRes.ok && liveRes.info) {
          renderCard(liveRes.info);
          return;
        }
        return fetchGithubRegistry(code).then(function (ghHit) {
          if (ghHit) {
            renderCard(ghHit);
            return;
          }
          if (snap) {
            renderCard(snap);
            return;
          }
          renderCard({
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
            title: "",
            nickname: "",
            owner_uid: 0,
            admin_uid: 0,
            only_new_user: false,
            country: "vn",
            gift_af_link: ""
          }, (liveRes && liveRes.message) ? ("⚠ " + liveRes.message) : "Không tìm thấy thông tin mã");
        });
      });
    }

    if (elInput) {
      elInput.value = initialCode;
      elInput.addEventListener("keydown", function (e) {
        if (e.key === "Enter") checkCode(elInput.value);
      });
    }
    var btnCheck = container.querySelector("#xw617CheckBtn");
    if (btnCheck) {
      btnCheck.addEventListener("click", function () {
        if (elInput) checkCode(elInput.value);
      });
    }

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
    container.querySelector("#xw617BtnOpenLink").addEventListener("click", function () {
      window.open(buildXWorldOfficialLink(currentInfo.code, currentInfo.country), "_blank", "noopener");
    });
    container.querySelector("#xw617BtnRedeem").addEventListener("click", function () {
      var code = (currentInfo && currentInfo.code) ? currentInfo.code.trim() : "";
      if (!code) return;
      copyStr(code, "mã " + code);
      var target = (currentInfo.gift_af_link && currentInfo.gift_af_link.indexOf("http") === 0)
        ? currentInfo.gift_af_link
        : buildXWorldOfficialLink(code, currentInfo.country);
      window.open(target, "_blank", "noopener");
    });

    checkCode(initialCode);
  }

  window.XW617CodeViewer = {
    mount: mountWidget,
    extractCode: extractCodeFromLocation,
    buildGithubCodeLink: buildGithubCodeLink,
    buildGithubShareText: buildGithubShareText
  };
})();
