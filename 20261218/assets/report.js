/* ============================================================
   霍兰德职业兴趣测评 · 报告渲染（纯前端，无依赖）
   从服务端 views/components.js 移植而来
   依赖：window.Holland（TYPES / TYPE_INFO）
   ============================================================ */
(function (root) {
  'use strict';

  var H = root.Holland;
  var TYPES = H.TYPES;
  var TYPE_INFO = H.TYPE_INFO;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  var CX = 190;
  var CY = 182;
  var R = 118;

  function point(i, radius) {
    var angle = (Math.PI * 2 * i) / 6 - Math.PI / 2;
    return [CX + Math.cos(angle) * radius, CY + Math.sin(angle) * radius];
  }

  function poly(radius) {
    return Array.from({ length: 6 }, function (_, i) {
      return point(i, radius).map(function (n) { return n.toFixed(1); }).join(',');
    }).join(' ');
  }

  /* ---------------- 六边形雷达图 ---------------- */
  function hexChart(result, opts) {
    var size = (opts && opts.size) || 380;
    var outer = poly(R);
    var mid = poly(R * 0.66);
    var inner = poly(R * 0.33);
    var spokes = TYPES.map(function (_, i) {
      var p = point(i, R);
      return '<line x1="' + CX + '" y1="' + CY + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) +
        '" stroke="#1D1B3A" stroke-opacity=".22" stroke-width="1.2"/>';
    }).join('');

    var scores = TYPES.map(function (t, i) {
      var pct = Math.max(0, Math.min(1, ((result.percent && result.percent[t]) || 0) / 100));
      var p = point(i, R * (0.06 + pct * 0.94));
      return { t: t, x: p[0], y: p[1], pct: pct, raw: (result.raw && result.raw[t]) || 0 };
    });
    var shape = scores.map(function (s) { return s.x.toFixed(1) + ',' + s.y.toFixed(1); }).join(' ');

    var labels = TYPES.map(function (t, i) {
      var p = point(i, R + 28);
      var info = TYPE_INFO[t];
      var anchor = Math.abs(p[0] - CX) < 12 ? 'middle' : p[0] > CX ? 'start' : 'end';
      return '<g><text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 4).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="16" font-weight="700" fill="' + (info.textColor || info.color) + '">' + t + '</text>' +
        '<text x="' + p[0].toFixed(1) + '" y="' + (p[1] + 20).toFixed(1) + '" text-anchor="' + anchor +
        '" font-size="11" fill="#5D5A82">' + esc(info.name) + '</text></g>';
    }).join('');

    var dots = scores.map(function (s) {
      return '<circle cx="' + s.x.toFixed(1) + '" cy="' + s.y.toFixed(1) + '" r="4.4" fill="' + TYPE_INFO[s.t].color +
        '" stroke="#1D1B3A" stroke-width="1.8"/>';
    }).join('');

    return '<svg class="hex" viewBox="0 0 380 372" width="100%" role="img" ' +
      'aria-label="RIASEC 六维度得分雷达图：' + TYPES.map(function (t) {
        return TYPE_INFO[t].name + ((result.percent && result.percent[t]) || 0) + '分';
      }).join('，') + '" style="max-width:' + size + 'px">' +
      '<polygon points="' + outer + '" fill="#FFFFFF" stroke="#1D1B3A" stroke-width="2.2"/>' +
      '<polygon points="' + mid + '" fill="none" stroke="#1D1B3A" stroke-opacity=".22" stroke-width="1.2"/>' +
      '<polygon points="' + inner + '" fill="none" stroke="#1D1B3A" stroke-opacity=".22" stroke-width="1.2"/>' +
      spokes +
      '<polygon points="' + shape + '" fill="#FF6A3D" fill-opacity=".55" stroke="#1D1B3A" stroke-width="2.5" stroke-linejoin="round"/>' +
      dots + labels + '</svg>';
  }

  function hexLegend() {
    return '<div class="hex-legend">' + TYPES.map(function (t) {
      return '<span><i style="background:' + TYPE_INFO[t].color + '"></i>' + esc(TYPE_INFO[t].name) + ' ' + t + '</span>';
    }).join('') + '</div>';
  }

  /* ---------------- 六维横条 ---------------- */
  function scoreBars(result) {
    return '<div class="bars">' + TYPES.map(function (t) {
      var pct = (result.percent && result.percent[t]) || 0;
      var info = TYPE_INFO[t];
      return '<div class="bar-item"><div class="nm"><b style="color:' + (info.textColor || info.color) + '">' + t + '</b>' +
        esc(info.name) + '</div><div class="track"><i style="width:' + Math.max(2, pct).toFixed(1) + '%;background:' +
        info.color + '"></i></div><div class="val">' + pct + '<small> / ' + ((result.raw && result.raw[t]) || 0) +
        '分</small></div></div>';
    }).join('') + '</div>';
  }

  /* ---------------- 前三类型卡 ---------------- */
  function typeCards(result) {
    var ranks = ['第一', '第二', '第三'];
    return '<div class="type-grid">' + result.top.map(function (info, idx) {
      var rank = ranks[idx] || ('第' + (idx + 1));
      var fr = TYPE_INFO[info.code] || info;
      return '<article class="typecard"><div class="typecard-head"><span class="big" style="background:' + info.color +
        ';color:' + (fr.onColor || '#FFFFFF') + '">' + info.code + '</span><span class="nm"><b>' + esc(info.name) +
        '</b><i>' + esc(info.en) + ' · ' + rank + '偏好</i></span></div><div class="typecard-body"><p class="sub">' +
        esc(info.tagline) + '</p><dl><dt>特质</dt><dd>' + esc(info.traits.join('；')) + '</dd><dt>优势</dt><dd>' +
        esc(info.strengths.join('；')) + '</dd><dt>专业</dt><dd>' + esc(info.majors.slice(0, 5).join('、')) +
        '</dd><dt>职业</dt><dd>' + esc(info.jobs.slice(0, 5).join('、')) + '</dd></dl></div></article>';
    }).join('') + '</div>';
  }

  /* ---------------- 结果解读 ---------------- */
  function reportSections(result) {
    var t1 = result.top[0];
    var t2 = result.top[1];
    return '<div class="stack">' +
      '<div class="metricrow">' +
      '<div class="metric"><div class="k">一致性</div><div class="v">' + esc(result.consistency.level) + '</div><div class="n">' + esc(result.consistency.note) + '</div></div>' +
      '<div class="metric"><div class="k">分化度</div><div class="v">' + esc(result.differentiation.level) + '</div><div class="n">' + esc(result.differentiation.note) + '</div></div>' +
      '<div class="metric"><div class="k">首选类型强度</div><div class="v">' + esc(result.level.text) + '</div><div class="n">首选 ' + t1.code + ' 维度得分 ' + result.percent[t1.code] + ' 分（满分 100）</div></div>' +
      '</div>' +
      '<div class="combo"><h3>双类型组合建议：' + t1.code + t2.code + ' · ' + esc(t1.name) + ' + ' + esc(t2.name) + '</h3><p>' + esc(result.combo) + '</p></div>' +
      '<div class="grid grid-2">' +
      '<div class="card card-pad"><h3 style="font-size:var(--fs-md);margin-bottom:var(--s2)">报考与专业方向</h3>' +
      '<p style="font-size:var(--fs-sm);color:var(--ink-2);line-height:1.8">' + esc(t1.school) + '</p>' +
      '<p style="font-size:var(--fs-xs);color:var(--ink-2);margin-top:var(--s3);line-height:1.8">可优先了解：' +
      esc(Array.from(new Set(t1.majors.slice(0, 4).concat(t2.majors.slice(0, 3)))).join('、')) + '</p></div>' +
      '<div class="card card-pad"><h3 style="font-size:var(--fs-md);margin-bottom:var(--s3)">下一步怎么做</h3>' +
      '<div class="tips">' +
      '<div class="tip"><span class="tip-num">1</span><span>挑 1–2 个 ' + esc(t1.name) + ' 方向的专业课或社团，去做一次真实体验</span></div>' +
      '<div class="tip"><span class="tip-num">2</span><span>找 1 位相关行业的从业者聊 30 分钟，问清"一天在做什么"</span></div>' +
      '<div class="tip"><span class="tip-num">3</span><span>把体验后的感受记录下来，一学期后复测一次，看兴趣是否稳定</span></div>' +
      '<div class="tip"><span class="tip-num">4</span><span>结合成绩与家庭条件做取舍，兴趣不是唯一决策依据</span></div>' +
      '</div></div></div>' +
      '<p class="disclaimer">说明：本报告基于霍兰德职业兴趣理论（RIASEC），60 题 5 级量表，每个维度由 10 题累加后转换为 0–100 分。测评反映的是此刻的兴趣倾向，而非能力上限，会随经历变化，建议每学期复测一次。</p>' +
      '</div>';
  }

  root.Report = {
    esc: esc,
    hexChart: hexChart,
    hexLegend: hexLegend,
    scoreBars: scoreBars,
    typeCards: typeCards,
    reportSections: reportSections,
  };
})(typeof self !== 'undefined' ? self : this);
