/* ============================================================
   霍兰德职业兴趣测评 · 浏览器端 PDF 报告
   依赖：html2canvas（html2canvas.min.js）
        jsPDF（jspdf.umd.min.js）
        渲染组件：window.Report
   思路：把报告渲染到一个 794px 宽的离屏容器 → html2canvas 截图 →
   jsPDF 按 A4 分页（尽量在区块边界切页）→ 直接下载
   ============================================================ */
(function (root) {
  'use strict';

  var A4_W = 210;   // mm
  var A4_H = 297;   // mm
  var MARGIN = 12;  // mm
  var CONTENT_W = A4_W - MARGIN * 2;
  var CONTENT_H = A4_H - MARGIN * 2;
  var PX_PER_MM = 96 / 25.4;                    // 3.7795
  var ROOT_W = Math.round(CONTENT_W * PX_PER_MM); // ≈ 703px 内容宽

  function esc(s) {
    return root.Report.esc(s);
  }

  function pad(n) { return String(n).padStart(2, '0'); }

  function fmtDate(iso) {
    if (!iso) return '—';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    return d.getFullYear() + '年' + pad(d.getMonth() + 1) + '月' + pad(d.getDate()) + '日 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function fmtDuration(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    return Math.floor(s / 60) + ' 分 ' + (s % 60) + ' 秒';
  }

  /* ---------- 生成用于截图/打印的报告 DOM ---------- */

  function buildReportDom(rec, res) {
    var R = root.Report;
    var top = res.top;
    var wrap = document.createElement('div');
    wrap.id = 'pdf-root';
    wrap.className = 'pdf-root';
    wrap.setAttribute('aria-hidden', 'true');

    var hero =
      '<div class="pdf-hero">' +
      '<div class="pdf-hero-left">' +
      '<p class="pdf-who">' + esc(rec.name || '') + (rec.studentNo ? ' · 学号 ' + esc(rec.studentNo) : (rec.className ? ' · ' + esc(rec.className) : '')) + '</p>' +
      '<p class="pdf-eyebrow">YOUR INTEREST CODE</p>' +
      '<div class="pdf-code">' + esc(res.code) + '</div>' +
      '<p class="pdf-names">' + esc(top.map(function (t) { return t.name + '（' + t.en + '）'; }).join(' · ')) + '</p>' +
      '<div class="pdf-meta">' +
      '<span>一致性：' + esc(res.consistency.level) + '</span>' +
      '<span>分化度：' + esc(res.differentiation.level) + '</span>' +
      '<span>首选强度：' + esc(res.level.text) + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="pdf-hero-right">' +
      top.map(function (t) {
        return '<div class="pdf-metric"><span>' + esc(t.name) + ' ' + t.code + '</span><b>' + res.percent[t.code] + '</b></div>';
      }).join('') +
      '</div>' +
      '</div>';

    var info =
      '<div class="pdf-info">' +
      '<span>提交时间：' + esc(fmtDate(rec.ts)) + '</span>' +
      '<span>作答用时：' + esc(fmtDuration(rec.durationSec)) + '</span>' +
      '<span>测评时间：' + esc(fmtDate(new Date().toISOString())) + '</span>' +
      '</div>';

    var charts =
      '<div class="pdf-two-col">' +
      '<div class="pdf-block"><h2>六边形画像</h2><div class="pdf-hex">' + R.hexChart(res, { size: ROOT_W / 2 - 40 }) + '</div>' + R.hexLegend() + '</div>' +
      '<div class="pdf-block"><h2>各维度得分</h2>' + R.scoreBars(res) + '</div>' +
      '</div>';

    var types = '<h2 class="pdf-section">前三类型解读</h2>' + typeCardsCompact(res);
    var read = '<h2 class="pdf-section">结果解读与行动建议</h2>' + R.reportSections(res);

    var foot =
      '<p class="pdf-foot">基于霍兰德职业兴趣理论（RIASEC）· 60 题 5 级量表 · 结果仅用于生涯探索参考，不构成专业咨询意见</p>';

    wrap.innerHTML = hero + info + charts + types + read + foot;
    return wrap;
  }

  /* ---------- PDF 专用：紧凑版前三类型（每类型一行；去掉「职业」与「优势」，只留特质与专业） ----------
     目的：整份报告压进 2 页 A4（正反两面打印）。页面上的完整版不受影响。 */
  function typeCardsCompact(res) {
    var T = root.Holland.TYPE_INFO;
    var ranks = ['第一', '第二', '第三'];
    return '<div class="pdf-types">' + res.top.map(function (info, idx) {
      var full = T[info.code] || info;
      return '<div class="pdf-typerow">' +
        '<span class="pdf-typecode" style="background:' + info.color + ';color:' + (full.onColor || '#FFFFFF') + '">' + info.code + '</span>' +
        '<span class="pdf-typename"><b>' + esc(info.name) + '</b><i>' + esc(info.en) + ' · ' + (ranks[idx] || '') + '偏好</i></span>' +
        '<span class="pdf-typedesc">' +
        '<span><b>特质</b>' + esc(info.traits.slice(0, 3).join('、')) + '</span>' +
        '<span><b>专业</b>' + esc(info.majors.slice(0, 4).join('、')) + '</span>' +
        '</span>' +
        '</div>';
    }).join('') + '</div>';
  }

  /* ---------- 主要入口 ---------- */

  function makePdf(rec, res, btn, btnIds) {
    if (!root.html2canvas || !(root.jspdf && root.jspdf.jsPDF)) {
      root.HollandApp.toast('PDF 组件未加载，已切换为打印模式', 'error');
      window.print();
      return;
    }
    var buttons = (btnIds || []).map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (btn) buttons.push(btn);
    buttons.forEach(function (b) { b.disabled = true; });

    var oldText = btn ? btn.textContent : '';
    if (btn) btn.textContent = '生成中…';

    var wrap = buildReportDom(rec, res);
    wrap.style.cssText = 'position:fixed;left:-100000px;top:0;width:' + ROOT_W + 'px;background:#fff;';
    document.body.appendChild(wrap);

    var restore = function () {
      wrap.remove();
      buttons.forEach(function (b) { b.disabled = false; });
      if (btn) btn.textContent = oldText;
    };

    var run = function () {
      return root.html2canvas(wrap, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: false,
        logging: false,
        windowWidth: ROOT_W,
      }).then(function (canvas) {
        var jsPDF = root.jspdf.jsPDF;
        var pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });

        var pagePx = Math.floor(CONTENT_H * PX_PER_MM * 2); // canvas 是 2 倍图
        var imgW = CONTENT_W;

        // 可切页的边界：所有「卡片/段落级」元素的底边（CSS px → canvas px 乘 2）
        // 这样贪心找 limit 之前最近的边界时，会尽量落在卡片与卡片之间，而不是卡片中间。
        var rootRect = wrap.getBoundingClientRect();
        var SELECTOR = '.pdf-hero, .pdf-info, .pdf-two-col, .pdf-block, .typecard, .pdf-typerow, .pdf-types, .card, .combo, .metric, .metricrow, .tips, .tip, .disclaimer';
        var boundarySet = {};
        boundarySet[0] = true;
        Array.prototype.forEach.call(wrap.querySelectorAll(SELECTOR), function (el) {
          var r = el.getBoundingClientRect();
          var bottom = Math.round((r.bottom - rootRect.top) * 2);
          if (bottom > 0) boundarySet[bottom] = true;
        });
        var boundaries = Object.keys(boundarySet).map(Number).sort(function (a, b) { return a - b; });

        var totalH = canvas.height;
        var y = 0;
        var page = 0;
        while (y < totalH - 1) {
          var limit = Math.min(y + pagePx, totalH);
          var cut = limit;
          if (limit < totalH) {
            // 找 limit 之前最近的边界；必须比当前 y 前进足够多，避免死循环
            var best = -1;
            for (var i = 0; i < boundaries.length; i += 1) {
              if (boundaries[i] <= limit && boundaries[i] > y + pagePx * 0.25) best = boundaries[i];
            }
            if (best > y) cut = best;
          }
          var sliceH = cut - y;

          var tmp = document.createElement('canvas');
          tmp.width = canvas.width;
          tmp.height = sliceH;
          var ctx = tmp.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, tmp.width, tmp.height);
          ctx.drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);

          var img = tmp.toDataURL('image/jpeg', 0.92);
          var hMm = sliceH / (PX_PER_MM * 2);
          if (page > 0) pdf.addPage();
          pdf.addImage(img, 'JPEG', MARGIN, MARGIN, imgW, Math.min(hMm, CONTENT_H));
          page += 1;
          y = cut;
        }

        // 页脚页码
        var total = pdf.internal.getNumberOfPages();
        pdf.setFontSize(8);
        pdf.setTextColor(120);
        for (var p = 1; p <= total; p += 1) {
          pdf.setPage(p);
          pdf.text(p + ' / ' + total, A4_W - MARGIN, A4_H - 6, { align: 'right' });
        }

        var name = (rec.name || '测评结果').replace(/[\\/:*?"<>|\s]+/g, '_');
        var d = new Date();
        var dateStr = d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
        pdf.save('霍兰德职业兴趣测评报告_' + name + '_' + res.code + '_' + dateStr + '.pdf');
      });
    };

    run().catch(function (err) {
      console.error(err);
      root.HollandApp.toast('PDF 生成失败，已切换为打印模式（在打印对话框里选「另存为 PDF」）', 'error');
      setTimeout(function () { window.print(); }, 400);
    }).then(restore, restore);
  }

  root.makePdf = makePdf;
  root.PdfReport = { buildReportDom: buildReportDom };
})(typeof self !== 'undefined' ? self : this);
