/* ============================================================
   霍兰德职业兴趣测评 · 提交同步（浏览器端）
   把学生提交的成绩通过 Cloudflare Worker 写入腾讯智能表。

   本文件只做三件事：
     1. 校验：姓名 / 学号 / 60 题是否完整
     2. 冷却：同一浏览器 5 分钟内只能提交成功一次（localStorage）
     3. 发送：POST 到 config.js 里的 endpoint，成功才返回 ok

   配置在 config.js：
     window.HOLLAND_CONFIG = { tencent: { endpoint: 'https://xxx.workers.dev', token: '' } }
   密钥（client_id / access_token / open_id / fileID / sheetID）不在这里，放在 worker.js 里。
   ============================================================ */
(function (root) {
  'use strict';

  var LOCK_KEY = 'holland:v1:submitLock';
  var CLIENT_KEY = 'holland:v1:clientId';
  var COOLDOWN_MS = 5 * 60 * 1000;

  /* 学号格式：4–30 位字母或数字（可改这一处） */
  var STUDENT_NO_RE = /^[0-9A-Za-z]{4,30}$/;
  var NAME_MAX = 30;
  var NO_MAX = 30;

  function cfg() {
    var c = root.HOLLAND_CONFIG || {};
    return c.tencent || {};
  }

  function storage() {
    try { return root.localStorage; } catch (e) { return null; }
  }

  function readLock() {
    var ls = storage();
    if (!ls) return null;
    try {
      var v = JSON.parse(ls.getItem(LOCK_KEY) || 'null');
      return v && typeof v === 'object' ? v : null;
    } catch (e) { return null; }
  }

  function writeLock(lock) {
    var ls = storage();
    if (!ls) return;
    try { ls.setItem(LOCK_KEY, JSON.stringify(lock)); } catch (e) { /* 隐私模式忽略 */ }
  }

  function clearLock() {
    var ls = storage();
    if (!ls) return;
    try { ls.removeItem(LOCK_KEY); } catch (e) { /* ignore */ }
  }

  /* 冷却剩余毫秒（>0 表示还需等待） */
  function cooldownLeft(now) {
    var lock = readLock();
    if (!lock || !lock.at) return 0;
    var t = now == null ? Date.now() : now;
    var left = COOLDOWN_MS - (t - Number(lock.at));
    return left > 0 ? left : 0;
  }

  function markSubmitted(now) {
    writeLock({ at: now == null ? Date.now() : now });
  }

  /* 浏览器实例 id，用于 Worker 端按「同一个人」限流 */
  function clientId() {
    var ls = storage();
    if (ls) {
      try {
        var v = ls.getItem(CLIENT_KEY);
        if (!v) {
          v = 'c' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10);
          ls.setItem(CLIENT_KEY, v);
        }
        return v;
      } catch (e) { /* fall through */ }
    }
    return 'c-memory';
  }

  /* 校验表单，返回 { ok, message, field } */
  function validatePerson(name, studentNo) {
    name = String(name == null ? '' : name).trim();
    studentNo = String(studentNo == null ? '' : studentNo).trim();
    if (!name) return { ok: false, field: 'name', message: '请填写姓名' };
    if (name.length > NAME_MAX) return { ok: false, field: 'name', message: '姓名不能超过 ' + NAME_MAX + ' 个字' };
    if (!studentNo) return { ok: false, field: 'studentNo', message: '请填写学号' };
    if (studentNo.length > NO_MAX) return { ok: false, field: 'studentNo', message: '学号不能超过 ' + NO_MAX + ' 位' };
    if (!STUDENT_NO_RE.test(studentNo)) return { ok: false, field: 'studentNo', message: '学号格式不正确，请填写 4–30 位字母或数字' };
    return { ok: true, name: name, studentNo: studentNo };
  }

  /* 从计分结果生成上报字段（12 个） */
  function buildRecord(rec, res) {
    var scores = {};
    (root.Holland ? root.Holland.TYPES : ['R', 'I', 'A', 'S', 'E', 'C']).forEach(function (t) {
      scores[t] = res.percent[t];
    });
    var ranked = res.ranked || [];
    return {
      name: String(rec.name || '').trim(),
      studentNo: String(rec.studentNo || '').trim(),
      scores: scores,
      consistency: res.consistency ? res.consistency.level : '',
      differentiation: res.differentiation ? res.differentiation.level : '',
      strength: res.level ? res.level.text : '',
      combo: String(ranked[0] || '') + String(ranked[1] || ''),
      submittedAt: rec.ts || new Date().toISOString(),
      clientId: clientId(),
    };
  }

  /* 发送一条成绩到 Worker。返回 Promise<{ok, error?}> */
  function send(record) {
    var c = cfg();
    var endpoint = String(c.endpoint || '').trim();
    if (!endpoint) {
      return Promise.resolve({ ok: false, error: '还没有配置腾讯文档地址（请在 config.js 里填写 endpoint）' });
    }
    if (!root.fetch) {
      return Promise.resolve({ ok: false, error: '当前浏览器不支持 fetch，无法提交' });
    }
    var headers = { 'Content-Type': 'application/json' };
    if (c.token) headers.Authorization = 'Bearer ' + c.token;

    var opts = {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({ record: record }),
    };

    return root.fetch(endpoint, opts).then(function (resp) {
      return resp.text().then(function (text) {
        var data = null;
        try { data = JSON.parse(text); } catch (e) { data = null; }
        if (!resp.ok || !data || data.ok !== true) {
          var msg = (data && (data.error || data.msg)) || ('HTTP ' + resp.status);
          return { ok: false, error: String(msg) };
        }
        return { ok: true };
      });
    }).catch(function (err) {
      return { ok: false, error: '网络错误，无法连接提交服务：' + (err && err.message ? err.message : '未知错误') };
    });
  }

  root.TencentSync = {
    COOLDOWN_MS: COOLDOWN_MS,
    validatePerson: validatePerson,
    buildRecord: buildRecord,
    cooldownLeft: cooldownLeft,
    markSubmitted: markSubmitted,
    clearLock: clearLock,
    send: send,
    clientId: clientId,
  };
})(typeof self !== 'undefined' ? self : this);
