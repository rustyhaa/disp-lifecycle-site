/* 휴대폰 맛보기 화면. 질문 하나, 그림 하나, 눌러 볼 버튼만 둔다. 자세한 화면은 PC용 본문에 있다.
 * 폭 700px 이하(가로로 눕힌 휴대폰 포함)에서만 보인다(mobile.css). 둘러보기(?tour=)로 들어오면 원래 화면을 쓴다. */
(function () {
  if (/[?&]tour=/.test(location.search)) return;
  var root = document.documentElement, n = function (v) { return Math.round(v).toLocaleString('ko-KR'); };
  root.classList.add('m-on');
  var page = document.createElement('div');
  page.className = 'm-page';
  document.body.insertBefore(page, document.body.firstChild);
  function shell(o) {
    page.innerHTML = '<div class="m-top"><a href="https://rustyhaa.github.io/">← 박성하 홈</a><span>' + o.name + '</span></div>' +
      '<h1 class="m-h1">' + o.q + '</h1><p class="m-lead">' + o.lead + '</p>' +
      '<div class="m-card"><p class="m-say" aria-live="polite"></p><div class="m-pic"></div></div>' +
      '<div class="m-tabs" role="group" aria-label="' + o.pick + '"></div><div class="m-more"></div><p class="m-foot">' + o.foot + '</p>';
    var tabs = page.querySelector('.m-tabs');
    function show(k) {
      Array.prototype.forEach.call(tabs.children, function (b, i) { b.setAttribute('aria-pressed', String(i === k)); });
      var v = o.view(k);
      page.querySelector('.m-say').innerHTML = '<b>' + v.big + '</b><span>' + v.say + '</span>';
      page.querySelector('.m-pic').innerHTML = v.pic;
      page.querySelector('.m-more').innerHTML = v.rows ? '<div class="m-card"><h2 class="m-h2">' + v.title + '</h2>' + v.rows.map(function (r) { return '<div class="m-row"><span>' + r[0] + '</span><b' + (v.date ? ' class="d"' : '') + '>' + r[1] + '</b></div>'; }).join('') + '</div>' : '';
    }
    o.tabs.forEach(function (t, i) { var b = document.createElement('button'); b.type = 'button'; b.innerHTML = '<span>' + t[0] + '</span>' + (t[1] != null ? '<b>' + t[1] + '</b>' : ''); b.onclick = function () { show(i); }; tabs.appendChild(b); });
    show(0);
  }
  // 그리지 못하면 원래 화면으로 돌아간다
  function fail() { root.classList.remove('m-on'); page.remove(); window.dispatchEvent(new Event('resize')); }
  function run(f) { document.addEventListener('DOMContentLoaded', function () { try { var p = f(); if (p && p.catch) p.catch(fail); } catch (e) { fail(); } }); }

  run(function () {
    return fetch('lifecycle.json').then(function (r) { if (!r.ok) throw r.status; return r.json(); }).then(function (j) {
      // 계산은 본문과 같은 policy.js. '정리 기한(Z)'만 바꿔 본다
      var M = window.DispPolicy, A = M.DEFAULT_ASSUME, Z = [8, 12, 16, 20], W = 350, H = 220;
      var d = j.items.find(function (x) { return x.name === '미니 블루투스 스피커'; }), it = M.prepItem(d, A), a = M.actual(it, A), t0 = it.t0 - 1, last = d.weeks.length - 1;
      var top = d.stock[t0] * 1.1, x = function (i) { return (i - t0) / (last - t0) * W; }, y = function (v) { return H - v / top * H; };
      var line = function (s, e) { var o = ''; for (var i = t0; i <= e; i++) o += (o ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(s[i] == null ? it.s0 : s[i]).toFixed(1); return o; };
      shell({
        name: '처분 시뮬레이터', q: '언제 털어야 하나', lead: '안 팔리는 스피커를 할인합니다. 몇 주까지 기다렸다가 정리할지 골라 보세요.',
        pick: '정리 기한 고르기', tabs: Z.map(function (z) { return [z + '주까지']; }),
        foot: '모두 가상 데이터이고 결과는 가정에 따른 추정입니다. 할인율과 다른 상품은 PC 화면에서 바꿔 볼 수 있습니다.',
        view: function (k) {
          var p = M.simulate(it, Object.assign({}, M.DEFAULT_POLICY, { Z: Z[k] }), A), e = p.term, real = last + 1 - it.t0, wk = (p.clear >= 0 ? p.clear : last + 1) - it.t0, diff = Math.round((p.total - a.total) / 1e4);
          return {
            big: (real - wk) + '주', say: '더 빨리 재고를 비웁니다',
            pic: '<div class="m-ax"><span>↑ 재고</span></div><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="규칙이 없을 때와 있을 때의 재고"><rect width="' + W + '" height="' + H + '" rx="6" fill="#eef0f2"/><path d="' + line(d.stock, last) + 'V' + H + 'H0Z" fill="#b4bbc2"/><path d="' + line(p.stock, e - 1) + 'V' + (H - 2) + 'H' + W + '" fill="none" stroke="#e8431f" stroke-width="4" stroke-linejoin="round"/></svg><div class="m-ax"><span>발주를 끝낸 때</span><span>' + real + '주 뒤</span></div><p class="m-key"><span><i class="g"></i>규칙 없이</span><span><i></i>규칙대로</span></p>',
            title: '대신 이만큼 듭니다', rows: [['정리할 때 남은 수량', n(p.termStock) + '개'], ['규칙이 없을 때보다 손실(추정)', (diff > 0 ? '+' : '−') + n(Math.abs(diff)) + '만원']]
          };
        }
      });
    });
  });
})();
