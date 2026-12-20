/* ============================================================
   霍兰德职业兴趣测评 · 页面逻辑（纯前端）
   负责：本地存储、首页历史、答题页、报告页
   依赖：holland.js（window.Holland）、report.js（window.Report）
   ============================================================ */
(function (root) {
  'use strict';

  var H = root.Holland;
  var R = root.Report;

  /* -------------------------------- 存储 -------------------------------- */

  var KEY_DRAFT = 'holland:v1:draft';
  var KEY_RESULTS = 'holland:v1:results';
  var MAX_RESULTS = 50;
  var memory = {};
  var storageOk = true;

  (function detect() {
    try {
      var k = '__holland_test__';
      window.localStorage.setItem(k, '1');
      window.localStorage.removeItem(k);
    } catch (e) {
      storageOk = false;
    }
  })();

  function lsGet(key) {
    if (storageOk) {
      try { return window.localStorage.getItem(key); } catch (e) { /* fall through */ }
    }
    return Object.prototype.hasOwnProperty.call(memory, key) ? memory[key] : null;
  }

  function lsSet(key, value) {
    if (storageOk) {
      try { window.localStorage.setItem(key, value); return true; } catch (e) { /* quota 等 */ }
    }
    memory[key] = value;
    return false;
  }

  function lsRemove(key) {
    if (storageOk) {
      try { window.localStorage.removeItem(key); } catch (e) { /* ignore */ }
    }
    delete memory[key];
  }

  function readJson(key, fallback) {
    var raw = lsGet(key);
    if (!raw) return fallback;
    try {
      var v = JSON.parse(raw);
      return v === null || v === undefined ? fallback : v;
    } catch (e) {
      return fallback;
    }
  }

  function loadResults() {
    var arr = readJson(KEY_RESULTS, []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveResults(arr) {
    lsSet(KEY_RESULTS, JSON.stringify(arr.slice(0, MAX_RESULTS)));
  }

  function loadDraft() {
    var d = readJson(KEY_DRAFT, null);
    return d && typeof d === 'object' ? d : null;
  }

  function saveDraft(d) {
    lsSet(KEY_DRAFT, JSON.stringify(d));
  }

  function clearDraft() {
    lsRemove(KEY_DRAFT);
  }

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso);
    var p = function (n) { return String(n).padStart(2, '0'); };
    return d.getFullYear() + '/' + p(d.getMonth() + 1) + '/' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function fmtDuration(sec) {
    var s = Math.max(0, Math.round(Number(sec) || 0));
    if (s < 60) return s + ' 秒';
    var m = Math.floor(s / 60);
    var r = s % 60;
    return r ? m + ' 分 ' + r + ' 秒' : m + ' 分钟';
  }

  /* 计算一条记录的完整结果 */
  function resultOf(record) {
    var res = H.score(record.answers || {});
    res.name = record.name || '';
    res.studentNo = record.studentNo || '';
    res.className = record.className || '';
    return res;
  }

  /* 报告抬头里的「学号」：新记录用 studentNo，老记录（className）回退 */
  function idLabel(rec) {
    if (rec.studentNo) return '学号 ' + rec.studentNo;
    if (rec.className) return rec.className;
    return '';
  }

  /* -------------------------------- 提示 -------------------------------- */

  function toast(text, kind) {
    var el = document.getElementById('toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast';
      el.setAttribute('role', 'status');
      el.style.cssText = 'position:fixed;left:50%;transform:translateX(-50%);bottom:32px;z-index:200;' +
        'max-width:90vw;padding:10px 18px;border:2px solid var(--ink);border-radius:var(--r-sm);' +
        'background:var(--surface);color:var(--ink);font-size:var(--fs-sm);font-weight:700;' +
        'box-shadow:var(--shadow);transition:opacity .2s';
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.style.background = kind === 'error' ? '#FFDCD6' : (kind === 'ok' ? '#D6F0EA' : 'var(--surface)');
    el.style.opacity = '1';
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.style.opacity = '0'; }, 2600);
  }

  /* -------------------------------- 首页 -------------------------------- */

  function renderIndex() {
    var results = loadResults();
    var host = document.getElementById('my-results');
    if (!host) return;

    var warn = document.getElementById('storage-warn');
    if (warn) warn.hidden = storageOk;

    if (!results.length) {
      host.innerHTML =
        '<div class="empty" style="padding:var(--s5) var(--s4)">' +
        '<p class="empty-title">还没有测评记录</p>' +
        '<p class="empty-hint">完成一次测评后，结果会保存在这台设备的浏览器里，下次打开还能看到。</p>' +
        '<div class="btn-row" style="justify-content:center;margin-top:var(--s4)"><a class="btn btn--primary" href="test.html">开始测评</a></div>' +
        '</div>';
      return;
    }

    var latest = results[0];
    var code = latest.code || (latest.answers ? H.score(latest.answers).code : '—');

    var rows = results.slice(0, 8).map(function (r) {
      var res = r.code ? null : H.score(r.answers || {});
      var c = r.code || (res && res.code) || '—';
      var top3 = res ? res.top.map(function (t) { return t.name; }).join(' · ') : '';
      return '<tr>' +
        '<td class="sub">' + esc(fmtDate(r.ts)) + '</td>' +
        '<td class="code">' + esc(c) + '</td>' +
        '<td>' + esc(top3 || '—') + '</td>' +
        '<td class="num">' + (res ? res.percent[res.ranked[0]] : '') + '</td>' +
        '<td><a class="btn btn--sm" href="result.html?id=' + encodeURIComponent(r.id) + '">查看</a></td>' +
        '</tr>';
    }).join('');

    host.innerHTML =
      '<div class="card-head"><h2>我的测评记录</h2>' +
      '<span class="note">只保存在本机浏览器，不会上传</span></div>' +
      '<div class="tablewrap"><table class="data"><thead><tr>' +
      '<th>提交时间</th><th>兴趣代码</th><th>前三类型</th><th>首选得分</th><th></th>' +
      '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="card-body" style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;border-top:2px solid var(--surface-2)">' +
      '<button class="btn btn--sm btn--ghost" id="btn-export-json">导出结果文件</button>' +
      '<button class="btn btn--sm btn--ghost" id="btn-clear">清空记录</button>' +
      '<span class="note" style="font-size:var(--fs-xs);color:var(--ink-2)">共 ' + results.length + ' 条</span>' +
      '</div>';

    var btnExport = document.getElementById('btn-export-json');
    if (btnExport) btnExport.addEventListener('click', function () { exportJson(results); });
    var btnClear = document.getElementById('btn-clear');
    if (btnClear) {
      btnClear.addEventListener('click', function () {
        if (!window.confirm('确定清空所有测评记录吗？此操作不可恢复。')) return;
        lsRemove(KEY_RESULTS);
        clearDraft();
        renderIndex();
      });
    }

    var last = document.getElementById('last-result');
    if (last) {
      last.hidden = false;
      last.innerHTML =
        '<div class="card-head"><h2>上次测评结果</h2><span class="note">' + esc(fmtDate(latest.ts)) + '</span></div>' +
        '<div class="card-body" style="display:flex;align-items:center;gap:var(--s5);flex-wrap:wrap">' +
        '<span class="code" style="font-size:var(--fs-4xl)">' + esc(code) + '</span>' +
        '<span class="muted" style="flex:1;min-width:180px">' + esc(latest.name ? latest.name + ' · ' : '') + '点击右侧查看完整报告</span>' +
        '<a class="btn btn--primary" href="result.html?id=' + encodeURIComponent(latest.id) + '">查看完整报告</a>' +
        '</div>';
    }
  }

  function exportJson(results) {
    var payload = { app: 'holland-career-test', version: 1, exportedAt: new Date().toISOString(), results: results };
    var blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = '霍兰德测评记录_' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
  }

  function importJsonFile(file, done) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var data = JSON.parse(String(reader.result));
        var incoming = Array.isArray(data) ? data : (data && Array.isArray(data.results) ? data.results : null);
        if (!incoming) throw new Error('文件格式不正确');
        var existing = loadResults();
        var seen = {};
        existing.forEach(function (r) { seen[r.id] = true; });
        var added = 0;
        incoming.forEach(function (r) {
          if (!r || !r.answers || typeof r.answers !== 'object') return;
          if (!r.id) r.id = uid();
          if (seen[r.id]) return;
          seen[r.id] = true;
          existing.push(r);
          added += 1;
        });
        existing.sort(function (a, b) { return String(b.ts || '').localeCompare(String(a.ts || '')); });
        saveResults(existing);
        if (done) done(added);
      } catch (e) {
        if (done) done(-1);
      }
    };
    reader.readAsText(file);
  }

  /* -------------------------------- 答题页 ------------------------------- */

  function renderTest() {
    var form = document.getElementById('test-form');
    if (!form) return;

    var draft = loadDraft() || { answers: {}, name: '', studentNo: '', startedAt: new Date().toISOString(), updatedAt: '' };
    if (!draft.answers) draft.answers = {};

    var sections = H.sectionsWithItems();
    var shortLabels = H.LIKERT.map(function (l) { return l.label.split(' / ')[0]; });

    var sectionsHtml = sections.map(function (s) {
      var items = s.items.map(function (it) {
        var answered = draft.answers[it.id] !== undefined;
        var scale = H.LIKERT.map(function (l, idx) {
          var checked = Number(draft.answers[it.id]) === l.value;
          return '<label><input type="radio" name="q' + it.id + '" value="' + l.value + '"' + (checked ? ' checked' : '') + ' required>' +
            '<span class="dot">' + l.value + '</span><span class="lbl">' + esc(shortLabels[idx]) + '</span></label>';
        }).join('');
        return '<div class="qitem ' + (answered ? 'done' : 'is-unanswered') + '" id="q-' + it.id + '" data-qid="' + it.id + '">' +
          '<div class="qtext"><span class="qno">' + it.id + '</span><span>' + esc(it.text) + '</span></div>' +
          '<div class="scale" role="radiogroup" aria-label="第 ' + it.id + ' 题">' + scale + '</div>' +
          '</div>';
      }).join('');
      return '<section class="sticker section-block" id="sec-' + s.id + '">' +
        '<header class="section-head"><h2>' + esc(s.title) + '</h2><p>' + esc(s.hint) + '（' + esc(s.scaleHint) + '）</p></header>' +
        '<div>' + items + '</div></section>';
    }).join('');

    var navHtml = H.ITEMS.map(function (it) {
      return '<button type="button" data-goto="' + it.id + '" class="' + (draft.answers[it.id] !== undefined ? 'done' : '') + '" title="跳到第 ' + it.id + ' 题">' + it.id + '</button>';
    }).join('');

    document.getElementById('sections').innerHTML = sectionsHtml;
    document.getElementById('navmap-list').innerHTML = navHtml;

    var nameInput = document.getElementById('stu-name');
    var noInput = document.getElementById('stu-no');
    if (nameInput) nameInput.value = draft.name || '';
    if (noInput) noInput.value = draft.studentNo || '';

    function answeredCount() {
      return H.ITEMS.filter(function (it) { return draft.answers[it.id] !== undefined; }).length;
    }

    function paint() {
      var done = answeredCount();
      var pct = ((done / H.ITEMS.length) * 100).toFixed(1);
      ['done-count', 'done-count-2'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.textContent = String(done);
      });
      ['progress-bar', 'progress-bar-2'].forEach(function (id) {
        var el = document.getElementById(id);
        if (el) el.style.width = pct + '%';
      });
      H.ITEMS.forEach(function (it) {
        var el = document.getElementById('q-' + it.id);
        if (el) {
          var on = draft.answers[it.id] !== undefined;
          el.classList.toggle('done', on);
          el.classList.toggle('is-unanswered', !on);
        }
        var nb = document.querySelector('#navmap-list button[data-goto="' + it.id + '"]');
        if (nb) nb.classList.toggle('done', draft.answers[it.id] !== undefined);
      });
    }

    function persist() {
      draft.updatedAt = new Date().toISOString();
      if (nameInput) draft.name = nameInput.value.trim();
      if (noInput) draft.studentNo = noInput.value.trim();
      saveDraft(draft);
    }

    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.name && /^q\d+$/.test(t.name)) {
        var id = Number(t.name.slice(1));
        draft.answers[id] = Number(t.value);
        persist();
        paint();
      }
    });
    if (nameInput) nameInput.addEventListener('change', persist);
    if (noInput) noInput.addEventListener('change', persist);

    document.getElementById('navmap-list').addEventListener('click', function (e) {
      var btn = e.target.closest('button[data-goto]');
      if (!btn) return;
      var el = document.getElementById('q-' + btn.getAttribute('data-goto'));
      if (el && el.scrollIntoView) { try { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* ignore */ } }
    });

    /* ---------------------- 提交 ---------------------- */
    var submitBtn = document.getElementById('submit-btn');
    var submitting = false;
    var cooldownTimer = null;

    function paintCooldown() {
      if (!submitBtn) return;
      var left = root.TencentSync ? root.TencentSync.cooldownLeft() : 0;
      if (left > 0) {
        submitBtn.disabled = true;
        submitBtn.textContent = '请 ' + Math.ceil(left / 1000) + ' 秒后再提交';
        if (!cooldownTimer) {
          cooldownTimer = setInterval(function () {
            var l = root.TencentSync.cooldownLeft();
            if (l <= 0) {
              clearInterval(cooldownTimer);
              cooldownTimer = null;
              if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '提交并查看结果'; }
            } else {
              submitBtn.textContent = '请 ' + Math.ceil(l / 1000) + ' 秒后再提交';
            }
          }, 1000);
        }
      } else if (!submitting) {
        submitBtn.disabled = false;
        if (submitBtn.textContent.indexOf('秒后再提交') >= 0) submitBtn.textContent = '提交并查看结果';
      }
    }

    function stopCooldown() {
      if (cooldownTimer) { clearInterval(cooldownTimer); cooldownTimer = null; }
      if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '提交并查看结果'; }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submitting) return;   // 防双击

      // 1. 60 题必须全答
      var missing = H.ITEMS.filter(function (it) { return draft.answers[it.id] === undefined; });
      if (missing.length) {
        var first = document.getElementById('q-' + missing[0].id);
        if (first && first.scrollIntoView) { try { first.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (e) { /* jsdom/旧浏览器 */ } }
        toast('还有 ' + missing.length + ' 题未作答，已跳到第 ' + missing[0].id + ' 题', 'error');
        return;
      }

      // 2. 姓名 / 学号必填 + 学号格式
      var person = root.TencentSync
        ? root.TencentSync.validatePerson(nameInput ? nameInput.value : draft.name, noInput ? noInput.value : draft.studentNo)
        : { ok: true, name: (nameInput ? nameInput.value : draft.name || '').trim(), studentNo: (noInput ? noInput.value : draft.studentNo || '').trim() };
      if (!person.ok) {
        if (person.field === 'name' && nameInput) { nameInput.focus(); }
        if (person.field === 'studentNo' && noInput) { noInput.focus(); }
        toast(person.message, 'error');
        return;
      }

      // 3. 冷却中不允许再次提交
      if (root.TencentSync) {
        var left = root.TencentSync.cooldownLeft();
        if (left > 0) {
          toast('刚刚提交过，请 ' + Math.ceil(left / 1000) + ' 秒后再试', 'error');
          paintCooldown();
          return;
        }
      }

      // 4. 计分 → 组装记录
      var started = draft.startedAt ? new Date(draft.startedAt).getTime() : Date.now();
      var duration = Math.max(0, Math.round((Date.now() - started) / 1000));
      if (duration > 86400) duration = 0;

      var res = H.score(draft.answers);
      var record = {
        id: uid(),
        ts: new Date().toISOString(),
        durationSec: duration,
        name: person.name,
        studentNo: person.studentNo,
        answers: draft.answers,
        code: res.code,
      };

      // 5. 先上报腾讯智能表，成功才出成绩（用户要求：上传失败就不让提交）
      var sync = root.TencentSync;
      if (!sync) {
        toast('提交组件未加载，请刷新页面重试', 'error');
        return;
      }
      var payload = sync.buildRecord(record, res);

      submitting = true;
      if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = '提交中…'; }
      sync.send(payload).then(function (result) {
        submitting = false;
        if (!result.ok) {
          if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = '提交并查看结果'; }
          toast('提交失败：' + result.error + '。作答已保留，请稍后重试。', 'error');
          return;   // 不写 results、不清 draft、不跳转
        }
        sync.markSubmitted();

        var results = loadResults();
        results.unshift(record);
        saveResults(results);
        clearDraft();

        window.location.href = 'result.html?id=' + encodeURIComponent(record.id);
      });
    });

    paint();
    paintCooldown();
  }

  /* -------------------------------- 报告页 ------------------------------- */

  function getRecord() {
    var params = new URLSearchParams(window.location.search);
    var id = params.get('id');
    var results = loadResults();
    if (id) {
      for (var i = 0; i < results.length; i += 1) if (results[i].id === id) return { record: results[i], results: results };
      return { record: null, results: results };
    }
    return { record: results[0] || null, results: results };
  }

  function summaryText(rec, res) {
    var lines = [
      '霍兰德职业兴趣测评报告',
      '姓名\t' + (rec.name || ''),
      '学号\t' + (rec.studentNo || rec.className || ''),
      '提交时间\t' + fmtDate(rec.ts),
      '兴趣代码\t' + res.code,
      '前三类型\t' + res.top.map(function (t) { return t.name + '(' + t.code + ')'; }).join(' / '),
      '',
      '维度\t原始分\t百分制',
    ];
    H.TYPES.forEach(function (t) {
      lines.push(H.TYPE_INFO[t].name + '(' + t + ')\t' + res.raw[t] + '\t' + res.percent[t]);
    });
    lines.push('');
    lines.push('一致性\t' + res.consistency.level + '：' + res.consistency.note);
    lines.push('分化度\t' + res.differentiation.level + '：' + res.differentiation.note);
    lines.push('组合建议\t' + res.combo);
    return lines.join('\n');
  }

  function renderResult() {
    var host = document.getElementById('report-root');
    if (!host) return;
    var found = getRecord();
    var rec = found.record;

    if (!rec) {
      host.innerHTML =
        '<div class="sticker card-pad center" style="margin-top:var(--s5)">' +
        '<p style="font-size:var(--fs-lg);font-weight:800">找不到这条测评记录</p>' +
        '<p class="muted" style="font-size:var(--fs-sm);margin-top:var(--s2)">记录只保存在当前浏览器里。可能是换了设备、换了浏览器，或清空了浏览器数据。</p>' +
        '<div class="btn-row" style="justify-content:center;margin-top:var(--s5)">' +
        '<a class="btn btn--primary" href="test.html">重新测评</a>' +
        '<a class="btn btn--ghost" href="index.html">返回首页</a>' +
        '</div></div>';
      return;
    }

    var res = resultOf(rec);
    var top = res.top;

    document.title = '测评报告 · 霍兰德职业兴趣测评';

    var hero =
      '<div class="pagehead">' +
      '<div><h1>测评报告</h1><p class="sub">' +
      esc(rec.name || '') + (idLabel(rec) ? ' · ' + esc(idLabel(rec)) : '') +
      ' · 提交于 ' + esc(fmtDate(rec.ts)) + ' · 用时 ' + esc(fmtDuration(rec.durationSec)) + '</p></div>' +
      '<div class="pagehead-actions">' +
      '<a class="btn btn--ghost" href="index.html">返回首页</a>' +
      '<button class="btn btn--primary" type="button" id="btn-pdf">下载 PDF 报告</button>' +
      '<button class="btn btn--ghost" type="button" id="btn-print">打印</button>' +
      '</div></div>' +
      '<section class="result-hero">' +
      '<div>' +
      '<p class="who">' + esc(rec.name || '') + (idLabel(rec) ? ' · ' + esc(idLabel(rec)) : '') + '</p>' +
      '<p class="hero-label">Your Interest Code</p>' +
      '<div class="code">' + esc(res.code) + '</div>' +
      '<p class="names">' + esc(top.map(function (t) { return t.name + '（' + t.en + '）'; }).join(' · ')) + '</p>' +
      '<div class="meta">' +
      '<span>一致性：' + esc(res.consistency.level) + '</span>' +
      '<span>分化度：' + esc(res.differentiation.level) + '</span>' +
      '<span>首选强度：' + esc(res.level.text) + '</span>' +
      '</div>' +
      '</div>' +
      '<div class="hero-metrics">' +
      top.map(function (t) {
        return '<div class="metric"><span class="k">' + esc(t.name) + ' ' + t.code + '</span><span class="v">' + res.percent[t.code] + '</span></div>';
      }).join('') +
      '</div>' +
      '</section>';

    var charts =
      '<div class="grid grid-2" style="align-items:start;margin-bottom:var(--s5)">' +
      '<section class="sticker"><div class="card-head"><h2>六边形画像</h2><span class="note">越靠外表示该维度兴趣越强</span></div>' +
      '<div class="card-body"><div class="hex-wrap">' + R.hexChart(res, { size: 360 }) + '</div>' + R.hexLegend() + '</div></section>' +
      '<section class="sticker"><div class="card-head"><h2>各维度得分</h2><span class="note">百分制（原始分 10–50）</span></div>' +
      '<div class="card-body">' + R.scoreBars(res) +
      '<p class="muted" style="font-size:var(--fs-xs);margin-top:var(--s4);line-height:1.8">得分 = 该维度 10 道题的原始分之和，换算为 0–100 分。50 分表示中性（既不喜欢也不排斥），高于 50 说明有偏好，低于 50 说明不太感兴趣。</p>' +
      '</div></section></div>';

    var body =
      hero + charts +
      '<h2 class="section-title">你的前三类型</h2>' + R.typeCards(res) +
      '<h2 class="section-title">结果解读与行动建议</h2>' + R.reportSections(res) +
      '<section class="sticker" style="margin-top:var(--s6)">' +
      '<div class="card-head"><h2>保存与分享</h2></div>' +
      '<div class="card-body">' +
      '<div class="export-grid">' +
      '<div class="export-card"><h3>PDF 报告</h3><p>包含个人信息、六维得分、六边形画像、前三类型解读与行动建议，可直接打印或交给老师。</p>' +
      '<div class="btn-row"><button class="btn btn--sm btn--primary" type="button" id="btn-pdf-2">下载 PDF</button>' +
      '<button class="btn btn--sm" type="button" id="btn-print-2">打印</button></div></div>' +
      '<div class="export-card"><h3>复制摘要</h3><p>把姓名、代码、六维得分与解读复制为纯文本，可粘贴到微信、钉钉或文档里。</p>' +
      '<div class="btn-row"><button class="btn btn--sm" type="button" id="btn-copy">复制摘要</button></div></div>' +
      '<div class="export-card"><h3>再测一次</h3><p>兴趣会随经历变化，建议每学期复测一次。结果都会保存在这台设备上。</p>' +
      '<div class="btn-row"><a class="btn btn--sm" href="test.html">重新测评</a></div></div>' +
      '</div></div></section>' +
      '<p class="disclaimer">说明：本报告基于霍兰德职业兴趣理论（RIASEC），60 题 5 级量表，每个维度由 10 题累加后转换为 0–100 分。测评反映的是此刻的兴趣倾向，而非能力上限，会随经历变化，建议每学期复测一次。</p>';

    host.innerHTML = body;

    var text = summaryText(rec, res);
    function copySummary(btn) {
      function done(ok) {
        toast(ok ? '已复制摘要' : '复制失败，请手动选择文本', ok ? 'ok' : 'error');
        if (btn) btn.textContent = btn.textContent;
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(fallbackCopy(text)); });
      } else {
        done(fallbackCopy(text));
      }
    }
    function fallbackCopy(str) {
      var ta = document.createElement('textarea');
      ta.value = str;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      ta.remove();
      return ok;
    }

    ['btn-copy'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { copySummary(b); });
    });
    ['btn-print', 'btn-print-2'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { window.print(); });
    });
    ['btn-pdf', 'btn-pdf-2'].forEach(function (id) {
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () {
        if (!root.makePdf) { toast('PDF 组件未加载', 'error'); return; }
        root.makePdf(rec, res, b, ['btn-pdf', 'btn-pdf-2']);
      });
    });
  }

  /* -------------------------------- 启动 --------------------------------- */

  function boot() {
    var page = document.body.getAttribute('data-page');
    if (page === 'index') {
      renderIndex();
      var file = document.getElementById('import-file');
      var btnImport = document.getElementById('btn-import');
      if (btnImport && file) {
        btnImport.addEventListener('click', function () { file.click(); });
        file.addEventListener('change', function () {
          if (!file.files || !file.files[0]) return;
          importJsonFile(file.files[0], function (added) {
            if (added < 0) { toast('这个文件不是有效的测评记录文件', 'error'); return; }
            toast(added > 0 ? '已导入 ' + added + ' 条记录' : '没有新的记录（都已存在）', added > 0 ? 'ok' : 'info');
            renderIndex();
          });
          file.value = '';
        });
      }
    } else if (page === 'test') {
      renderTest();
    } else if (page === 'result') {
      renderResult();
    }
  }

  root.HollandApp = {
    loadResults: loadResults,
    loadDraft: loadDraft,
    clearDraft: clearDraft,
    storageOk: storageOk,
    renderIndex: renderIndex,
    renderTest: renderTest,
    renderResult: renderResult,
    fmtDate: fmtDate,
    fmtDuration: fmtDuration,
    esc: esc,
    toast: toast,
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(typeof self !== 'undefined' ? self : this);