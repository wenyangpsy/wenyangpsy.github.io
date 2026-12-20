/**
 * 霍兰德测评 → 腾讯智能表 中转服务（Cloudflare Worker）
 *
 * 为什么需要它：腾讯文档开放接口没有开放跨域（浏览器直接调用会被拦），
 * 而且 access_token 不能写进公开的网页里。这个小服务替页面调用腾讯接口，
 * 密钥只存在 Cloudflare 的 Worker 里。
 *
 * 部署：见 worker-README.md（Cloudflare 网站 → Workers → 新建 → 粘贴本文件 → 改下面常量 → 部署）
 */

/* ============================ 要你填的部分 ============================ */

// 腾讯文档开放平台应用信息
const CLIENT_ID = '填你的 client_id';
const ACCESS_TOKEN = '填你的 access_token';   // 有效期约 30 天，过期后重新获取并改这里再部署
const OPEN_ID = '填你的 open_id';

// 智能表定位：从腾讯智能表链接里取
// 本表链接：https://docs.qq.com/smartsheet/DTHFtZmZEdFVBYmRx?tab=t00i2h
//   fileID = domainId + '$' + padId = 300000000$LqmffDtUAbdq
//   sheetID = ?tab= 后面那段 = t00i2h（不要带 viewId 参数）
const FILE_ID = '300000000$LqmffDtUAbdq';
const SHEET_ID = 't00i2h';

// 可选：防止别人乱调你的 Worker。填了之后 config.js 里的 token 要填同一个值。
const AUTH_TOKEN = '';

// 允许哪些网页来调用（CORS）。'*' 表示任何来源都能调（靠 AUTH_TOKEN 防护）。
const ALLOW_ORIGIN = '*';

// 智能表的列名（要和表里的表头完全一致；不一致就改这里）
const FIELDS = {
  name: '姓名',
  studentNo: '学号',
  R: 'R',
  I: 'I',
  A: 'A',
  S: 'S',
  E: 'E',
  C: 'C',
  consistency: '一致性',
  differentiation: '分化度',
  strength: '首选强度',
  combo: '双类型组合',
};

// Worker 端的冷却（秒）。前端也用同样的 5 分钟冷却；这里是服务端兜底。
const COOLDOWN_SECONDS = 300;

/* ==================================================================== */

const TENCENT_URL = 'https://docs.qq.com/openapi/smartbook/v2/files/' +
  encodeURIComponent(FILE_ID) + '/sheets/' + encodeURIComponent(SHEET_ID);

const RIASEC = ['R', 'I', 'A', 'S', 'E', 'C'];

function corsHeaders(extra) {
  const h = {
    'Access-Control-Allow-Origin': ALLOW_ORIGIN,
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
  };
  return Object.assign(h, extra || {});
}

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: corsHeaders({ 'Content-Type': 'application/json; charset=utf-8' }),
  });
}

/* 把一条 record 转成腾讯 addRecords 的 values */
function toValues(record) {
  const textCell = (v) => [{ type: 'text', text: String(v == null ? '' : v) }];
  const values = {};
  values[FIELDS.name] = textCell(record.name);
  values[FIELDS.studentNo] = textCell(record.studentNo);
  for (const t of RIASEC) {
    values[FIELDS[t]] = Number(record.scores[t]);
  }
  values[FIELDS.consistency] = textCell(record.consistency);
  values[FIELDS.differentiation] = textCell(record.differentiation);
  values[FIELDS.strength] = textCell(record.strength);
  values[FIELDS.combo] = textCell(record.combo);
  return values;
}

function validateRecord(record) {
  if (!record || typeof record !== 'object') return '缺少记录';
  const name = String(record.name || '').trim();
  const no = String(record.studentNo || '').trim();
  if (!name) return '姓名为空';
  if (!/^[0-9A-Za-z]{4,30}$/.test(no)) return '学号格式不正确';
  if (!record.scores || typeof record.scores !== 'object') return '缺少六个维度分数';
  for (const t of RIASEC) {
    const v = Number(record.scores[t]);
    if (!Number.isFinite(v) || v < 0 || v > 100) return `维度 ${t} 的分数不合法`;
  }
  const combo = String(record.combo || '');
  if (!/^[RIASEC]{2}$/.test(combo)) return '双类型组合不合法（应为两个字母）';
  for (const k of ['consistency', 'differentiation', 'strength']) {
    if (!String(record[k] || '').trim()) return `字段 ${k} 为空`;
  }
  return '';
}

export default {
  async fetch(request, env) {
    // env 里可以覆盖上面的常量（Cloudflare 控制台的 Variables / Secrets），优先用 env
    const e = env || {};
    const clientId = e.CLIENT_ID || CLIENT_ID;
    const accessToken = e.ACCESS_TOKEN || ACCESS_TOKEN;
    const openId = e.OPEN_ID || OPEN_ID;
    const fileId = e.FILE_ID || FILE_ID;
    const sheetId = e.SHEET_ID || SHEET_ID;
    const authToken = e.AUTH_TOKEN || AUTH_TOKEN;

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    if (request.method === 'GET') {
      return json({ ok: true, service: 'holland-tencent-sync', configured: !!(clientId && accessToken && openId && fileId && sheetId) });
    }

    if (request.method !== 'POST') {
      return json({ ok: false, error: 'Method Not Allowed' }, 405);
    }

    if (authToken) {
      const got = (request.headers.get('Authorization') || '').replace(/^Bearer\s+/i, '');
      if (got !== authToken) return json({ ok: false, error: '未授权（token 不匹配）' }, 401);
    }

    let body;
    try {
      body = await request.json();
    } catch (err) {
      return json({ ok: false, error: '请求体不是合法 JSON' }, 400);
    }

    const record = body && body.record;
    const bad = validateRecord(record);
    if (bad) return json({ ok: false, error: bad }, 400);

    // 服务端冷却：同一个 (clientId + 学号) 5 分钟内只写一次
    if (e.KV && COOLDOWN_SECONDS > 0) {
      const key = 'cool:' + String(record.clientId || '') + ':' + String(record.studentNo);
      try {
        const prev = await e.KV.get(key);
        if (prev) {
          const wait = Math.max(1, Math.ceil((Number(prev) + COOLDOWN_SECONDS * 1000 - Date.now()) / 1000));
          return json({ ok: false, error: `请 ${wait} 秒后再提交` }, 429);
        }
        await e.KV.put(key, String(Date.now()), { expirationTtl: COOLDOWN_SECONDS });
      } catch (err) {
        /* KV 不可用就不做服务端冷却，前端冷却仍在 */
      }
    }

    let tencent;
    try {
      tencent = await fetch(
        'https://docs.qq.com/openapi/smartbook/v2/files/' + encodeURIComponent(fileId) + '/sheets/' + encodeURIComponent(sheetId),
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'Access-Token': accessToken,
            'Client-Id': clientId,
            'Open-Id': openId,
          },
          body: JSON.stringify({ addRecords: { records: [{ values: toValues(record) }] } }),
        }
      );
    } catch (err) {
      return json({ ok: false, error: '连接腾讯文档失败：' + (err && err.message ? err.message : '网络错误') }, 502);
    }

    let text;
    try { text = await tencent.text(); } catch (err) { text = ''; }
    let data = null;
    try { data = JSON.parse(text); } catch (err) { data = null; }

    if (!tencent.ok || !data || data.ret !== 0) {
      const ret = data && data.ret;
      const msg = (data && data.msg) || ('HTTP ' + tencent.status);
      let hint = '';
      if (ret === 37019 || ret === 10301) hint = '（腾讯文档授权可能已过期，请联系老师）';
      return json({ ok: false, error: '腾讯文档返回失败：' + msg + (ret != null ? '（ret ' + ret + '）' : '') + hint, ret: ret }, 502);
    }

    return json({ ok: true });
  },
};
