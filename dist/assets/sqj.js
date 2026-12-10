/* Side Quest Japan shared module: favorites (localStorage) + cross-map nearby links + hash deep-linking.
   Each map page loads this file and calls SQJ.init({corner, lang, links:[{to, label}]}).
   Cards must carry data-sqj="<corner>:<id>". Pages may define window.SQJ_OPEN_HOOK(id)
   to make a deep-linked card visible/selectable before SQJ scrolls to it. */
(function () {
  var LS_KEY = 'sqj-favs';
  var PATHS = { thrift: 'hokkaido/', stay: 'stay/', onsen: 'onsen/', seichi: 'seichi/' };
  function storageOK() {
    try { localStorage.setItem('__sqj_t', '1'); localStorage.removeItem('__sqj_t'); return true; } catch (e) { return false; }
  }
  var OK = storageOK();
  if (!OK) document.documentElement.classList.add('sqj-nostorage');
  var favs = [];
  if (OK) { try { var v = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); if (Array.isArray(v)) favs = v; } catch (e) { favs = []; } }
  function saveFavs() { if (!OK) return; try { localStorage.setItem(LS_KEY, JSON.stringify(favs)); } catch (e) {} }
  function isFav(k) { return favs.indexOf(k) >= 0; }
  function hav(a, b, c, d) {
    var R = 6371, p = Math.PI / 180;
    var x = (c - a) * p, y = (d - b) * p;
    var h = Math.sin(x / 2) * Math.sin(x / 2) + Math.cos(a * p) * Math.cos(c * p) * Math.sin(y / 2) * Math.sin(y / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  function fmtD(d) {
    if (d < 0.1) { var l = cfg && cfg.lang; return l === 'en' ? '1 min walk' : (l === 'ko' ? '도보 1분' : (l === 'ja' ? '徒歩1分' : '步行1分鐘')); }
    return d < 1 ? Math.round(d * 1000) + 'm' : d.toFixed(1) + 'km';
  }

  var css = '.sqj-fav{margin-top:10px;background:none;border:1px solid #d8d0bd;color:#9a3b25;font:inherit;font-size:12.5px;line-height:1.4;padding:5px 14px;cursor:pointer;border-radius:999px}' +
    '.sqj-fav[aria-pressed="true"]{background:#9a3b25;border-color:#9a3b25;color:#fff}' +
    '.sqj-share{margin-top:10px;margin-left:8px;background:none;border:1px solid #d8d0bd;color:#9a3b25;font:inherit;font-size:12.5px;line-height:1.4;padding:5px 14px;cursor:pointer;border-radius:999px}' +
    'html.sqj-nostorage .sqj-fav{display:none}' +
    '.sqj-near{margin-top:9px;font-size:12.5px;line-height:1.7;color:#5a5348;border-top:1px dashed #d8d0bd;padding-top:8px;overflow-wrap:anywhere}' +
    '.sqj-near .sqj-near-label{font-weight:700;color:#3c372e;margin-right:2px}' +
    '.sqj-near a{color:#9a3b25;text-decoration:none;font-weight:700;overflow-wrap:anywhere;word-break:break-word}' +
    '.sqj-hl{outline:2px solid #9a3b25 !important;outline-offset:2px}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var cfg = null, PLACES = null, byKey = {}, byCorner = {};
  function pageUrl(corner, key) {
    if (cfg.lang === 'ko') {
      if (corner === 'onsen') return '/onsen/#' + key;
      return '/ko/' + PATHS[corner] + '#' + key;
    }
    if (cfg.lang === 'ja') {
      return '/ja/' + PATHS[corner] + '#' + key;
    }
    return (cfg.lang === 'en' ? '/en/' : '/') + PATHS[corner] + '#' + key;
  }
  function dispName(p) { return cfg.lang === 'en' ? p.nameEn : p.name; }

  /* The onsen corner mixes real baths (ids starting f or h) with adventure
     items (ids starting a: racecourses, shrines, bridges). "Nearby onsen"
     links must only ever list the baths — never adventure items.
     Other corners are single-kind. */
  function targetOK(corner, p) {
    if (corner !== 'onsen') return true;
    var id = (p.k.split(':')[1] || '');
    var c = id.charAt(0);
    return c === 'f' || c === 'h';
  }
  function nearest(targetCorner, from, n, maxKm) {
    var list = byCorner[targetCorner] || [];
    var out = [];
    for (var i = 0; i < list.length; i++) {
      var p = list[i]; if (p.k === from.k) continue;
      if (!targetOK(targetCorner, p)) continue;
      var d = hav(from.lat, from.lng, p.lat, p.lng);
      if (d <= maxKm) out.push({ p: p, d: d });
    }
    out.sort(function (a, b) { return a.d - b.d; });
    return out.slice(0, n);
  }
  function neighborsFor(place) {
    var blocks = [];
    (cfg.links || []).forEach(function (rule) {
      var near = nearest(rule.to, place, 3, 15);
      if (!near.length) near = nearest(rule.to, place, 2, 40);
      if (!near.length) return;
      var links = near.map(function (n) {
        return '<a href="' + pageUrl(rule.to, n.p.k) + '">' + dispName(n.p) + '（' + fmtD(n.d) + '）</a>';
      });
      blocks.push('<div class="sqj-near"><span class="sqj-near-label">' + rule.label + '：</span>' + links.join('、') + '</div>');
    });
    return blocks.join('');
  }
  var CORNER_NAMES = {
    thrift: { tc: '北海道挖寶地圖', en: 'Hokkaido Thrift Map', ko: '홋카이도 보물찾기 지도', ja: '北海道スリフトマップ' },
    stay: { tc: '平價住宿地圖', en: 'Budget Stay Map', ko: '가성비 숙소 지도', ja: 'お手頃宿地図' },
    onsen: { tc: '溫泉・冒險地圖', en: 'Onsen & Adventure Map', ko: '온천・모험 지도', ja: '温泉・冒険地図' },
    seichi: { tc: '聖地巡禮地圖', en: 'Hokkaido Pilgrimage Map', ko: '성지순례 지도', ja: '聖地巡礼地図' }
  };
  function sharePlace(place, btn) {
    var lang = cfg.lang === 'en' ? 'en' : (cfg.lang === 'ko' ? 'ko' : (cfg.lang === 'ja' ? 'ja' : 'tc'));
    var url = 'https://sidequestjapan.com' + pageUrl(place.c, place.k);
    var title = CORNER_NAMES[place.c][lang] + '｜' + dispName(place);
    if (navigator.share) {
      navigator.share({ title: title, text: title, url: url }).catch(function () {});
      return;
    }
    function done() {
      if (!btn) return;
      var old = btn.textContent;
      btn.textContent = lang === 'en' ? 'Link copied' : (lang === 'ko' ? '링크 복사됨' : (lang === 'ja' ? 'リンクをコピーしました' : '已複製連結'));
      setTimeout(function () { btn.textContent = old; }, 1600);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, done);
    } else {
      var ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove();
      done();
    }
  }
  function syncFavButtons(key) {
    var on = isFav(key);
    document.querySelectorAll('.sqj-fav[data-key="' + key + '"]').forEach(function (b) {
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.textContent = on ? (cfg.lang === 'en' ? '★ Saved' : (cfg.lang === 'ko' ? '★ 저장됨' : (cfg.lang === 'ja' ? '★ 保存済み' : '★ 已收藏'))) : (cfg.lang === 'en' ? '☆ Save' : (cfg.lang === 'ko' ? '☆ 저장' : (cfg.lang === 'ja' ? '☆ 保存' : '☆ 收藏')));
    });
  }
  function decorate() {
    if (!PLACES || !cfg) return;
    document.querySelectorAll('.card[data-sqj]').forEach(function (card) {
      if (card.classList.contains('sqj-done') && card.querySelector('.sqj-fav')) return;
      var key = card.getAttribute('data-sqj');
      var place = byKey[key];
      card.classList.add('sqj-done');
      if (!place) return;
      card.querySelectorAll('.sqj-fav,.sqj-share,.sqj-near').forEach(function (n) { n.remove(); });
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'sqj-fav'; btn.setAttribute('data-key', key);
      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var i = favs.indexOf(key);
        if (i >= 0) favs.splice(i, 1); else favs.push(key);
        saveFavs(); syncFavButtons(key);
      });
      card.appendChild(btn);
      var sb = document.createElement('button');
      sb.type = 'button'; sb.className = 'sqj-share';
      sb.textContent = cfg.lang === 'en' ? '↗ Share' : (cfg.lang === 'ko' ? '↗ 공유' : (cfg.lang === 'ja' ? '↗ シェア' : '↗ 分享'));
      (function (b, pl) {
        b.addEventListener('click', function (ev) { ev.stopPropagation(); sharePlace(pl, b); });
      })(sb, place);
      card.appendChild(sb);
      syncFavButtons(key);
      var nb = neighborsFor(place);
      if (nb) { var div = document.createElement('div'); div.innerHTML = nb; while (div.firstChild) card.appendChild(div.firstChild); }
    });
  }
  function openFromHash() {
    var h = (location.hash || '').slice(1);
    if (!h || h.indexOf(':') < 0) return;
    var id = h.split(':')[1];
    if (window.SQJ_OPEN_HOOK) { try { window.SQJ_OPEN_HOOK(id); } catch (e) {} }
    var tries = 0;
    (function poll() {
      var el = document.querySelector('.card[data-sqj="' + h + '"]');
      if (el) {
        el.scrollIntoView({ block: 'center' });
        el.classList.add('sqj-hl');
        setTimeout(function () { el.classList.remove('sqj-hl'); }, 2800);
        return;
      }
      if (++tries < 8) setTimeout(poll, 200);
    })();
  }
  var mo = null;
  window.SQJ = {
    init: function (c) {
      if (c && location.pathname.indexOf('/ko/') === 0) c.lang = 'ko';
      if (c && location.pathname.indexOf('/ja/') === 0) c.lang = 'ja';
      cfg = c;
      fetch('/assets/places.json?v=3').then(function (r) { return r.json(); }).then(function (j) {
        PLACES = j.places;
        PLACES.forEach(function (p) { byKey[p.k] = p; (byCorner[p.c] = byCorner[p.c] || []).push(p); });
        decorate();
        if (!mo) {
          mo = new MutationObserver(function () { decorate(); });
          mo.observe(document.body, { childList: true, subtree: true });
        }
        openFromHash();
      }).catch(function () {});
      window.addEventListener('hashchange', openFromHash);
    },
    favs: function () { return favs.slice(); }
  };
})();
