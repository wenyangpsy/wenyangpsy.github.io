# 把成绩写入腾讯智能表（一次性配置，约 20 分钟）

网页本身是纯静态的，浏览器不能直接调用腾讯文档接口（腾讯那端没有开放跨域，而且 access_token 不能写进公开网页）。所以多了一个很小的中转服务：

```
学生浏览器  ──POST──▶  Cloudflare Worker  ──POST──▶  腾讯文档智能表
（config.js 里填地址）  （密钥存这里，学生看不到）      （docs.qq.com）
```

你要做 4 件事：**① 准备智能表 ② 拿腾讯的授权 ③ 部署 Worker ④ 把地址填进 config.js**。

---

## ① 腾讯文档：智能表（你已经建好）

你的表：**「康桥霍兰德量表后台」**，链接
`https://docs.qq.com/smartsheet/DTHFtZmZEdFVBYmRx?tab=t00i2h`

已经填进 `worker.js` 的两个 ID（不用你再改）：

| 常量 | 值 | 来源 |
|---|---|---|
| `FILE_ID` | `300000000$LqmffDtUAbdq` | 链接页面信息里的 `domainId` + `$` + `padId`（`DTHFtZmZEdFVBYmRx` 解出来是 `LqmffDtUAbdq`） |
| `SHEET_ID` | `t00i2h` | 链接里 `?tab=` 后面那段（`viewId` 不用） |

**你只需要确认表头（第一行）是这 12 个名字**（大小写、字面都要一样）：

| 列名 | 类型 | 说明 |
|---|---|---|
| 姓名 | 文本 | |
| 学号 | 文本 | |
| R | 数字 | 0–100 |
| I | 数字 | |
| A | 数字 | |
| S | 数字 | |
| E | 数字 | |
| C | 数字 | |
| 一致性 | 文本 | 高 / 中 / 低 |
| 分化度 | 文本 | 高 / 中 / 低 |
| 首选强度 | 文本 | 非常突出 / 明显偏好 / 中等偏好 / 偏好不明显 |
| 双类型组合 | 文本 | 两个字母，如 IR |

如果表头已经建好但名字不一样，改 `worker.js` 里的 `FIELDS` 映射即可，不用改表。
如果以后换了一张表：把新链接发我，或者按「`domainId` + `$` + `padId`」和 `?tab=` 自己填 `FILE_ID` / `SHEET_ID` 两个常量。

## ② 腾讯文档开放平台：拿 client_id / access_token / open_id

1. 打开 https://docs.qq.com/open/developers/ ，用 QQ 或微信登录，创建应用，拿到 **client_id** 和 **client_secret**。
2. 在应用里申请权限：至少要有 `scope.smartsheet`（读写智能表）。
3. 按官方的用户授权流程拿 `access_token`（30 天有效）：
   - 浏览器打开：`https://docs.qq.com/oauth/v2/authorize?client_id=你的client_id&redirect_uri=你的回调地址&new_login=1&response_type=code&scope=all&state=123`
   - 扫码授权后，回调地址会带上 `code`。
   - 用 code 换 token：
     ```
     GET https://docs.qq.com/oauth/v2/token?client_id=...&client_secret=...&redirect_uri=...&grant_type=authorization_code&code=...
     ```
   - 回包里的 `access_token` 和 `user_id`（**user_id 就是 Open-Id**）。

> access_token 约 **30 天**过期。过期后页面会提示「腾讯文档授权可能已过期，请联系老师」，按上面第 3 步重新拿一个，改 `worker.js` 的 `ACCESS_TOKEN` 重新部署即可。

## ③ 部署 Cloudflare Worker（免费）

1. 打开 https://dash.cloudflare.com/ → 注册 / 登录（免费计划就够）。
2. 左侧 **Workers & Pages** → **Create** → **Create Worker**，名字随便起（比如 `holland-tencent`）。
3. 把默认的代码删掉，粘贴 `worker.js` 的全部内容。
4. 改文件顶部这几个常量：

   ```js
   const CLIENT_ID = '你的 client_id';
   const ACCESS_TOKEN = '你的 access_token';
   const OPEN_ID = '你的 open_id';
   const FILE_ID = '你的 fileID（300000000$... 格式）';
   const SHEET_ID = '你的 sheetID';
   ```

   可选：
   - `AUTH_TOKEN`：填一串随机字符，防止别人乱调你的 Worker（填了之后 `config.js` 的 `token` 要填同一个值）。
   - `ALLOW_ORIGIN`：默认 `'*'`；想收紧可以填你的 Pages 域名，如 `'https://<你的用户名>.github.io'`（不带路径）。
5. 点 **Deploy**，得到地址 `https://holland-tencent.你的名字.workers.dev`。
6. 自检：浏览器打开这个地址（GET），应看到 `{"ok":true,"service":"holland-tencent-sync","configured":true}`。

**更省事的方式**：在 Cloudflare 里不把密钥写在代码里，而是用 Worker 的 Variables/Secrets：`CLIENT_ID`、`ACCESS_TOKEN`、`OPEN_ID`、`FILE_ID`、`SHEET_ID`、`AUTH_TOKEN`（worker.js 里 `env.XXX` 会优先用它们）。代码里保持占位符也可以。

**可选（推荐）**：给 Worker 绑一个 KV 命名空间并在 Variables 里绑定成 `KV`，这样 Worker 端也会按 `clientId + 学号` 做 5 分钟限流，防止清浏览器数据绕过冷却。不绑也能用，只是少这层兜底。

## ④ 把 Worker 地址填进 config.js

打开根目录的 `config.js`：

```js
window.HOLLAND_CONFIG = {
  tencent: {
    endpoint: 'https://holland-tencent.你的名字.workers.dev',
    token: '',   // 只有 worker.js 里设置了 AUTH_TOKEN 才需要填，填同一个值
  },
};
```

保存，把新的 `config.js` 上传到 GitHub Pages（和其他文件一起）。刷新网页，填姓名、学号，做完提交试试——智能表里应该会出现一行。

---

## 常见问题

- **提交后提示「还没有配置腾讯文档地址」**：`config.js` 里的 `endpoint` 还是空的，按第 ④ 步填。
- **提示「腾讯文档返回失败：……（ret 10301/37019）」**：access_token 错了或过期了，按第 ② 步重新拿。
- **提示「腾讯文档返回失败：……（ret 10302/10303）」**：client_id 或 open_id 和 token 不匹配，检查这三个值是不是来自同一次授权（open_id = token 回包里的 user_id）。
- **提示「腾讯文档返回失败：……（ret 10102）」**：fileID 不存在——是不是把链接里的 `D...` 直接当成 fileID 了？要用第 ① 步的转换接口换成 `300000000$...`。
- **提示「提交失败：请 300 秒后再提交」**：这是冷却（同一个浏览器 + 学号 5 分钟内只能交一次）。等一会儿再试，或换学号（不同学号可以立即交）。
- **上传失败会不会丢答案？** 不会。失败时页面会保留全部作答和姓名学号，提示原因，改好后直接再点提交即可。
- **我想改冷却时间**：改 `tencent-sync.js` 的 `COOLDOWN_MS`（默认 5 分钟）和 `worker.js` 的 `COOLDOWN_SECONDS`。
