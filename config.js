/* ============================================================
   霍兰德职业兴趣测评 · 配置（老师填写）

   这是唯一需要你改的页面配置文件。它和 index.html 一起上传到 GitHub Pages。

   只填「中转服务」的地址：腾讯文档的密钥（client_id / access_token / open_id）
   不要写在这里，请写进 worker.js（部署在 Cloudflare，学生看不到）。

   使用步骤见 worker-README.md。
   ============================================================ */
window.HOLLAND_CONFIG = {
  tencent: {
    /* 你的 Cloudflare Worker 地址，例如：
       'https://holland-tencent.你的名字.workers.dev'
       填好后点「提交并查看结果」时就会把成绩写入腾讯智能表。
       留空则页面能正常答题看报告，但提交时会提示「未配置」。 */
    endpoint: 'https://holland-tencent.wenyangpsy.workers.dev',

    /* 可选：如果 worker.js 里设置了 AUTH_TOKEN，这里填同一个值。
       不设就留空。 */
    token: '',
  },
};
