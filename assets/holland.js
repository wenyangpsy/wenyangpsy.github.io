/* ============================================================
   霍兰德职业兴趣测评 · 题库与计分（浏览器 / Node 通用，无依赖）
   用法：浏览器 window.Holland / Node require('./assets/holland.js')
   ============================================================ */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Holland = factory();
})(typeof self !== 'undefined' ? self : this, function () {
/**
 * 霍兰德职业兴趣理论（Holland / RIASEC）测评定义、题库与计分
 *
 * 六个维度：
 *   R 现实型 Realistic  I 研究型 Investigative  A 艺术型 Artistic
 *   S 社会型 Social     E 企业型 Enterprising C 常规型 Conventional
 *
 * 六边形排列顺序（相邻类型相似度高于对立类型）：
 *   R - I - A - S - E - C - (回到 R)
 */

const TYPES = ['R', 'I', 'A', 'S', 'E', 'C'];

const TYPE_INFO = {
  R: {
    code: 'R',
    name: '现实型',
    en: 'Realistic',
    alias: '实践型 / 工匠型',
    color: '#2E7D6F', textColor: '#2E7D6F', onColor: '#FFFFFF',
    tagline: '喜欢动手解决具体问题，与工具、机器、自然打交道',
    traits: ['务实、踏实、行动力强', '偏好具体、可触摸的成果', '不爱空谈，更相信实践'],
    strengths: ['动手操作与机械设备', '空间感知与体能耐力', '把想法落地的执行力'],
    majors: ['机械设计制造及其自动化', '电气工程及其自动化', '土木工程', '汽车服务工程', '农业工程', '飞行器制造工程'],
    jobs: ['机械/电气维修工程师', '工程施工与现场技术员', '设备运维工程师', '飞行员、船舶驾驶员', '消防与应急救援', '智能制造操作与调试'],
    school: '以工科、农林、交通运输类专业为主，重视实训与证书（电工证、CAD 等级证书等）。',
  },
  I: {
    code: 'I',
    name: '研究型',
    en: 'Investigative',
    alias: '探索型 / 学者型',
    color: '#2F5597', textColor: '#2F5597', onColor: '#FFFFFF',
    tagline: '享受思考与探究，喜欢用观察、数据和逻辑理解世界',
    traits: ['好奇心强、爱追问原理', '独立思考、理性克制', '偏好复杂而有深度的问题'],
    strengths: ['逻辑推理与批判性思维', '数据分析与实验设计', '自主学习与研究能力'],
    majors: ['数学与应用数学', '物理学', '化学', '生物科学', '计算机科学与技术', '临床医学', '统计学'],
    jobs: ['科研人员 / 高校教师', '数据科学家、算法工程师', '医生、药师、医学检验', '研发工程师', '经济分析师', '实验室技术专家'],
    school: '理科与医学方向为主，本科之后继续深造（读研）的回报更明显，建议尽早参与课题与竞赛。',
  },
  A: {
    code: 'A',
    name: '艺术型',
    en: 'Artistic',
    alias: '创意型 / 表现型',
    color: '#B5487A', textColor: '#B5487A', onColor: '#FFFFFF',
    tagline: '渴望表达与创造，讨厌千篇一律，对美与氛围敏感',
    traits: ['有想象力、审美敏感', '重视个性与自我表达', '不喜欢被死板规则束缚'],
    strengths: ['创意构思与视觉表达', '文字、声音、画面的感染力', '把抽象感受转化为作品'],
    majors: ['视觉传达设计', '数字媒体艺术', '环境设计', '工业设计', '广播电视编导', '音乐学 / 舞蹈学', '汉语言文学（创意写作方向）'],
    jobs: ['平面 / UI / 品牌设计师', '摄影师、剪辑师、导演', '作家、编剧、文案策划', '插画师、动画师', '音乐与表演从业者', '建筑设计、展示设计'],
    school: '艺术类需要提前准备艺考或作品集；非艺考方向可走设计、传播、文学类，作品集比分数更关键。',
  },
  S: {
    code: 'S',
    name: '社会型',
    en: 'Social',
    alias: '助人型 / 教育型',
    color: '#C98A2B', textColor: '#8A6A1F', onColor: '#1D1B3A',
    tagline: '在帮助他人、沟通与协作中获得最大成就感',
    traits: ['热心、有同理心', '善于倾听与协调', '重视人际和谐与意义感'],
    strengths: ['沟通表达与共情', '教学、培训与辅导', '团队协作与组织协调'],
    majors: ['教育学 / 学前教育', '心理学', '社会工作', '护理学', '康复治疗学', '人力资源管理', '公共事业管理'],
    jobs: ['中小学教师 / 教务教研', '心理咨询师、辅导员', '护士、康复治疗师', '社会工作者、公益项目执行', '人力资源与培训专员', '客服与用户运营'],
    school: '师范、医学、心理、社工方向较对口；教学岗通常需要教师资格证，部分编制岗位需通过考试。',
  },
  E: {
    code: 'E',
    name: '企业型',
    en: 'Enterprising',
    alias: '管理型 / 开拓型',
    color: '#B5462F', textColor: '#B5462F', onColor: '#FFFFFF',
    tagline: '喜欢影响他人、争取资源，在竞争与挑战中成长',
    traits: ['有魄力、目标感强', '擅长说服与推动', '愿意承担风险与责任'],
    strengths: ['谈判、说服与资源整合', '决策与团队领导', '抗压与开拓新局'],
    majors: ['工商管理', '市场营销', '金融学', '经济学', '电子商务', '公共关系学', '法学'],
    jobs: ['销售 / 客户经理 / 商务拓展', '项目经理、产品经理', '创业者、合伙人与店长', '市场策划、品牌公关', '金融投资与经纪', '行政与运营管理'],
    school: '商科、法学、传媒方向较对口；实习与人脉积累比只看绩点更重要，鼓励参加创业与商赛。',
  },
  C: {
    code: 'C',
    name: '常规型',
    en: 'Conventional',
    alias: '事务型 / 秩序型',
    color: '#4F6B8A', textColor: '#4F6B8A', onColor: '#FFFFFF',
    tagline: '擅长把复杂的事整理得井井有条，重视规范与准确',
    traits: ['细致、可靠、守时', '喜欢明确的流程与标准', '对数字和细节敏感'],
    strengths: ['数据整理与文档规范', '流程执行与风险控制', '耐心处理繁琐事务'],
    majors: ['会计学', '财务管理', '审计学', '信息管理与信息系统', '行政管理', '档案学', '统计与大数据（偏事务方向）'],
    jobs: ['会计、审计、税务专员', '行政 / 人事 / 法务助理', '档案与图书管理', '银行柜面与风控', '供应链与仓储管理', '数据录入与质量核查'],
    school: '财经与商科事务方向为主，证书加成明显（初级会计、CPA、计算机等级等），稳定岗位竞争激烈。',
  },
};

/** Likert 量表 */
const LIKERT = [
  { value: 1, label: '完全不符合 / 很不喜欢' },
  { value: 2, label: '比较不符合 / 不太喜欢' },
  { value: 3, label: '一般 / 说不好' },
  { value: 4, label: '比较符合 / 比较喜欢' },
  { value: 5, label: '完全符合 / 非常喜欢' },
];

const SECTIONS = [
  {
    id: 'activity',
    title: '第一部分 · 活动偏好',
    hint: '你喜欢做下列事情吗？请凭第一感觉作答，不必考虑自己是否擅长。',
    scaleHint: '1 = 很不喜欢，5 = 非常喜欢',
  },
  {
    id: 'ability',
    title: '第二部分 · 能力自信',
    hint: '你有多擅长、或有多大把握做好下列事情？',
    scaleHint: '1 = 完全做不好，5 = 很有把握',
  },
  {
    id: 'occupation',
    title: '第三部分 · 职业兴趣',
    hint: '你对下列职业感兴趣吗？（即使不了解，也请凭感觉选择）',
    scaleHint: '1 = 完全没兴趣，5 = 非常感兴趣',
  },
  {
    id: 'self',
    title: '第四部分 · 自我评价',
    hint: '下列描述符合你本人吗？',
    scaleHint: '1 = 完全不符合，5 = 完全符合',
  },
];

/**
 * 60 道题：每个维度 10 题，四个部分共 15 题/部分。
 * 每个部分内维度分布：activity R3 I3 A3 S2 E2 C2；ability R2 I3 A2 S3 E2 C3；
 * occupation R3 I2 A2 S2 E3 C3；self R2 I2 A3 S3 E3 C2
 */
const ITEMS = [
  // 第一部分 活动偏好
  { id: 1, section: 'activity', type: 'R', text: '组装或修理家具、家电' },
  { id: 2, section: 'activity', type: 'I', text: '做科学小实验，或分析一组数据找规律' },
  { id: 3, section: 'activity', type: 'A', text: '绘画、摄影、做海报或剪视频' },
  { id: 4, section: 'activity', type: 'S', text: '帮同学讲题、听朋友倾诉并给建议' },
  { id: 5, section: 'activity', type: 'E', text: '组织社团活动，说服别人一起参加' },
  { id: 6, section: 'activity', type: 'C', text: '整理资料、建立档案和规范表格' },
  { id: 7, section: 'activity', type: 'R', text: '用工具做木工、模型或手工制作' },
  { id: 8, section: 'activity', type: 'I', text: '阅读科普文章或学术研究，琢磨其中的道理' },
  { id: 9, section: 'activity', type: 'A', text: '写诗、写故事、写剧本或写歌' },
  { id: 10, section: 'activity', type: 'S', text: '参加志愿服务，照顾需要帮助的人' },
  { id: 11, section: 'activity', type: 'E', text: '参加辩论、演讲或商业模拟比赛' },
  { id: 12, section: 'activity', type: 'C', text: '核对账目、统计数字，把错的地方找出来' },
  { id: 13, section: 'activity', type: 'R', text: '参加野外考察、农活或户外体力劳动' },
  { id: 14, section: 'activity', type: 'I', text: '研究数学难题，或写程序解决一个逻辑问题' },
  { id: 15, section: 'activity', type: 'A', text: '演奏乐器、唱歌或跳舞' },

  // 第二部分 能力自信
  { id: 16, section: 'ability', type: 'R', text: '看懂简单的机械图纸或电路图' },
  { id: 17, section: 'ability', type: 'I', text: '从一堆信息里推理出别人没注意到的结论' },
  { id: 18, section: 'ability', type: 'A', text: '用文字、画面或声音准确表达自己的感受' },
  { id: 19, section: 'ability', type: 'S', text: '耐心倾听，并给出让人信服的建议' },
  { id: 20, section: 'ability', type: 'E', text: '在团队里做决定，并推动大家真的动起来' },
  { id: 21, section: 'ability', type: 'C', text: '把大量零散信息整理成条理清楚的结构' },
  { id: 22, section: 'ability', type: 'R', text: '自己动手拆装设备，并把它恢复正常' },
  { id: 23, section: 'ability', type: 'I', text: '设计一个能验证想法的实验或调查方案' },
  { id: 24, section: 'ability', type: 'A', text: '做出让人眼前一亮的创意或设计作品' },
  { id: 25, section: 'ability', type: 'S', text: '把一项技能教会别人，让ta真的学会' },
  { id: 26, section: 'ability', type: 'E', text: '说服原本不同意我的人接受我的方案' },
  { id: 27, section: 'ability', type: 'C', text: '长时间专注地处理繁琐但要求零差错的事务' },
  { id: 28, section: 'ability', type: 'I', text: '用逻辑推理检查出一个说法哪里站不住脚' },
  { id: 29, section: 'ability', type: 'S', text: '在人际冲突中做中间人，把气氛缓和下来' },
  { id: 30, section: 'ability', type: 'C', text: '按既定流程把事情做到规范、可复查' },

  // 第三部分 职业兴趣
  { id: 31, section: 'occupation', type: 'R', text: '机械维修技师 / 设备运维工程师' },
  { id: 32, section: 'occupation', type: 'I', text: '科研人员 / 数据分析师' },
  { id: 33, section: 'occupation', type: 'A', text: '平面设计师 / 摄影师 / 导演' },
  { id: 34, section: 'occupation', type: 'S', text: '中小学教师 / 辅导员' },
  { id: 35, section: 'occupation', type: 'E', text: '销售经理 / 创业者' },
  { id: 36, section: 'occupation', type: 'C', text: '会计 / 审计 / 行政专员' },
  { id: 37, section: 'occupation', type: 'R', text: '工程施工现场技术员' },
  { id: 38, section: 'occupation', type: 'I', text: '医生 / 药师 / 医学检验师' },
  { id: 39, section: 'occupation', type: 'A', text: '作家 / 编剧 / 文案策划' },
  { id: 40, section: 'occupation', type: 'S', text: '护士 / 康复治疗师 / 心理咨询师' },
  { id: 41, section: 'occupation', type: 'E', text: '项目经理 / 产品经理' },
  { id: 42, section: 'occupation', type: 'C', text: '财务分析 / 银行风控' },
  { id: 43, section: 'occupation', type: 'R', text: '飞行员 / 船舶驾驶员' },
  { id: 44, section: 'occupation', type: 'E', text: '市场策划 / 品牌公关' },
  { id: 45, section: 'occupation', type: 'C', text: '人事专员 / 法务助理 / 档案管理' },

  // 第四部分 自我评价
  { id: 46, section: 'self', type: 'R', text: '我做事讲求实用，喜欢解决具体问题' },
  { id: 47, section: 'self', type: 'I', text: '我对事物的原理充满好奇，喜欢追根究底' },
  { id: 48, section: 'self', type: 'A', text: '我讨厌千篇一律，喜欢与众不同' },
  { id: 49, section: 'self', type: 'S', text: '我从帮助别人中获得很强的成就感' },
  { id: 50, section: 'self', type: 'E', text: '我喜欢竞争和挑战，也愿意承担风险' },
  { id: 51, section: 'self', type: 'C', text: '我做事有计划、守时，注重细节' },
  { id: 52, section: 'self', type: 'R', text: '比起和很多人打交道，我更愿意和工具、机器打交道' },
  { id: 53, section: 'self', type: 'I', text: '我喜欢独立思考，不爱盲从别人的看法' },
  { id: 54, section: 'self', type: 'A', text: '我对美感、氛围和细节很敏感' },
  { id: 55, section: 'self', type: 'S', text: '我关心他人的感受，容易与人建立信任' },
  { id: 56, section: 'self', type: 'E', text: '我渴望影响他人，愿意站在台前做决定' },
  { id: 57, section: 'self', type: 'C', text: '我喜欢规则明确、环境稳定的工作' },
  { id: 58, section: 'self', type: 'A', text: '我常常有一些别人想不到的点子' },
  { id: 59, section: 'self', type: 'S', text: '我愿意花时间协调关系，让大家合作得更好' },
  { id: 60, section: 'self', type: 'E', text: '看到机会我会主动争取，而不是等安排' },
];

const ITEM_BY_ID = new Map(ITEMS.map((it) => [it.id, it]));
const ITEMS_PER_TYPE = ITEMS.filter((i) => i.type === 'R').length; // 10

const SCALE_MIN = 1;
const SCALE_MAX = 5;
const RAW_MIN = ITEMS_PER_TYPE * SCALE_MIN; // 10
const RAW_MAX = ITEMS_PER_TYPE * SCALE_MAX; // 50

/** 六边形位置：相邻 = 1，隔一个 = 2，正对面 = 3 */
function hexDistance(a, b) {
  const ia = TYPES.indexOf(a);
  const ib = TYPES.indexOf(b);
  if (ia < 0 || ib < 0) return 0;
  const d = Math.abs(ia - ib);
  return Math.min(d, 6 - d);
}

/**
 * 计分
 * @param {Record<string|number, number>} answers  题目 id -> 1..5
 */
function score(answers) {
  const raw = Object.fromEntries(TYPES.map((t) => [t, 0]));
  let answered = 0;
  for (const item of ITEMS) {
    const v = Number(answers[item.id] ?? answers[String(item.id)]);
    if (Number.isInteger(v) && v >= SCALE_MIN && v <= SCALE_MAX) {
      raw[item.type] += v;
      answered += 1;
    }
  }
  const complete = answered === ITEMS.length;

  const percent = Object.fromEntries(
    TYPES.map((t) => [t, Math.round(((raw[t] - RAW_MIN) / (RAW_MAX - RAW_MIN)) * 1000) / 10]),
  );

  const ranked = [...TYPES].sort((a, b) => raw[b] - raw[a] || TYPES.indexOf(a) - TYPES.indexOf(b));
  const code = ranked.slice(0, 3).join('');

  // 一致性：前两位类型在六边形上的距离
  const dist = hexDistance(ranked[0], ranked[1]);
  const consistency = dist === 1
    ? { level: '高', score: 3, note: '前两位兴趣类型相邻，兴趣指向集中，选择方向比较明确。' }
    : dist === 2
      ? { level: '中', score: 2, note: '前两位兴趣类型相隔一位，兴趣有一定跨度，可在两个方向间做取舍。' }
      : { level: '低', score: 1, note: '前两位兴趣类型正好对立，内心可能同时被两种相反的诉求拉扯，建议结合实践体验再确定。' };

  // 分化度：最高分与最低分的差距（归一化 0-1）
  const spread = (raw[ranked[0]] - raw[ranked[5]]) / (RAW_MAX - RAW_MIN);
  const differentiation = spread >= 0.5
    ? { level: '高', score: Math.round(spread * 100) / 100, note: '兴趣轮廓清晰，六边形有明显尖角，方向感较强。' }
    : spread >= 0.25
      ? { level: '中', score: Math.round(spread * 100) / 100, note: '兴趣轮廓较为均衡，还需要通过实践进一步聚焦。' }
      : { level: '低', score: Math.round(spread * 100) / 100, note: '六个维度得分接近，兴趣尚未分化，建议多做职业体验再作答一次。' };

  const combo = comboSuggestion(ranked[0], ranked[1]);

  return {
    answered,
    total: ITEMS.length,
    complete,
    raw,
    percent,
    ranked,
    code,
    top: ranked.slice(0, 3).map((t) => TYPE_INFO[t]),
    consistency,
    differentiation,
    spread: Math.round(spread * 100) / 100,
    combo,
    level: levelOf(percent[ranked[0]]),
  };
}

function levelOf(p) {
  if (p >= 80) return { text: '非常突出', tone: 'high' };
  if (p >= 60) return { text: '明显偏好', tone: 'mid' };
  if (p >= 40) return { text: '中等偏好', tone: 'low' };
  return { text: '偏好不明显', tone: 'flat' };
}

/**
 * 双字母组合的职业方向建议（前两位类型）
 */
const COMBOS = {
  RI: '工科研发与高端制造：机电一体化、自动化、智能装备、飞行器设计，适合"动手 + 钻研"并重的人。',
  RA: '工程与设计交叉：工业设计、建筑设计、数字媒体技术、影视技术，把动手能力变成作品。',
  RS: '技术型服务与实训教学：职业院校实训教师、设备售后与技术支持、康复辅具适配。',
  RE: '工程与项目管理：施工项目经理、生产管理、供应链与设备采购，走"技术 + 管理"路线。',
  RC: '精密制造与质量管控：制造工艺、质量工程、检验检测、设备标准化。',
  IR: '应用型科研与工程研发：自动化、机器人、材料、能源动力，偏实验与工程实现。',
  IA: '科学与创意结合：数据可视化、用户研究、算法艺术、科学传播、交互设计。',
  IS: '研究与助人结合：临床医学、心理学研究、公共卫生、教育测量与评价。',
  IE: '分析与商业决策：数据科学、量化金融、管理咨询、运筹优化。',
  IC: '严谨型研究：统计、审计数据分析、信息安全、实验室质量管理。',
  AR: '设计落地：工业设计、产品设计、舞台与展陈技术。',
  AI: '创意与逻辑并重：交互设计、游戏策划、建筑学、影视特效、内容算法。',
  AS: '表达与影响他人：传媒、教育（艺术方向）、播音主持、少儿艺术教育。',
  AE: '创意与商业结合：品牌策划、广告创意、MCN 内容运营、文化产业管理。',
  AC: '秩序中的美感：排版与出版设计、UI 规范设计、文物保护与修复。',
  SR: '技能型助人：康复治疗、护理（器械方向）、特殊教育、职业培训。',
  SI: '研究型助人：临床心理、教育研究、医学、社会工作研究。',
  SA: '用创意帮助他人：艺术治疗、心理剧、青少年美育、公益传播。',
  SE: '教育与管理结合：教育管理、培训体系设计、人力资源发展、社会创业。',
  SC: '规范型服务：教育行政、教务管理、医疗管理、社会保障事务。',
  ER: '技术型创业与管理：智能制造创业、工程商务、技术销售。',
  EI: '商业分析与战略：战略咨询、投研、产品策略、创业公司合伙人。',
  EA: '商业创意：品牌营销、内容创业、文化经纪、活动策划。',
  ES: '组织与人的发展：人力资源、培训与咨询、公益组织管理、教育机构运营。',
  EC: '商业与规范：金融、财会、法务、合规、审计与税务咨询。',
  CR: '标准化技术岗：质量与标准化、设备档案、工程资料管理。',
  CI: '数据与信息管理：信息管理、数据治理、统计核算、情报分析。',
  CA: '有序的创意：出版编辑、校对与审读、设计执行与项目管理。',
  CS: '事务型服务：行政管理、教务、医务与社保事务、客户支持。',
  CE: '规范与经营：财务管理、成本控制、银行信贷与风控。',
};

function comboSuggestion(t1, t2) {
  const key = `${t1}${t2}`;
  const alt = `${t2}${t1}`;
  return COMBOS[key] || COMBOS[alt] || `${TYPE_INFO[t1].name}主导，可参考该类型的典型方向，并结合第二位类型的特征做微调。`;
}

const MAX_RAW = RAW_MAX;

/** 供导出使用的扁平数据 */
function flatResult(result) {
  const row = { code: result.code };
  for (const t of TYPES) {
    row[`${t}_raw`] = result.raw[t];
    row[`${t}_pct`] = result.percent[t];
  }
  return row;
}

/** 题目按部分分组，供渲染 */
function sectionsWithItems() {
  return SECTIONS.map((s) => ({
    ...s,
    items: ITEMS.filter((i) => i.section === s.id),
  }));
}

  return { TYPES, TYPE_INFO, LIKERT, SECTIONS, ITEMS, ITEM_BY_ID, ITEMS_PER_TYPE, SCALE_MIN, SCALE_MAX, RAW_MIN, RAW_MAX, hexDistance, score, comboSuggestion, MAX_RAW, flatResult, sectionsWithItems };
});
