/**
 * @file Step7Report.tsx
 * @description Final result report page aggregating scores and key answers, with screenshot-based PDF export.
 * 使用 html2canvas 将结果区域截图为图片，再通过 pdf-lib 生成单页图片式 PDF。
 */

import { useRef, useState } from 'react'
import { PDFDocument } from 'pdf-lib'
import type { ReportData } from '../types'
import { InterestRadarChart } from '../components/InterestRadarChart'

/**
 * @description 小节容器组件：带标题与可选描述的白卡片。
 * @param props.title 标题文本。
 * @param props.description 副标题说明。
 * @param props.children 内容节点。
 */
function Section({
  title,
  description,
  children,
}: {
  title: string
  description?: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-3 rounded-2xl bg-white p-4 shadow-sm">
      <div>
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        {description && <p className="mt-1 text-xs text-gray-600">{description}</p>}
      </div>
      {children}
    </section>
  )
}

/**
 * @description MBTI 性格类型对应的优势与方向简要说明。
 * @param code 四字母 MBTI 代码，如 "INFJ"。
 * @returns 包含优势与方向两句话的对象。
 */
function getMbtiSummary(code: string): { strengths: string; direction: string } {
  const map: Record<string, { strengths: string; direction: string }> = {
    ISTJ: {
      strengths: '优势：责任心强、做事可靠、注重细节。',
      direction: '方向：适合会计、审计、行政管理、法律等需要严谨与条理的领域。',
    },
    ISFJ: {
      strengths: '优势：温暖体贴、善于照顾他人感受、执行力强。',
      direction: '方向：适合教育、护理、社会工作、人力资源等服务型职业。',
    },
    INFJ: {
      strengths: '优势：洞察力强、富有同理心、追求意义与价值。',
      direction: '方向：适合心理咨询、写作、教育、非营利组织等理想主义导向的工作。',
    },
    INTJ: {
      strengths: '优势：战略思维、独立自主、善于规划长远。',
      direction:
        '方向：适合科研、数据科学、企业管理、法律等需要深度分析与前瞻性的领域。',
    },
    ISTP: {
      strengths: '优势：动手能力强、冷静灵活、擅于解决实际问题。',
      direction: '方向：适合工程、技术维修、体育、警察或消防等操作性职业。',
    },
    ISFP: {
      strengths: '优势：审美敏锐、温和友善、忠于内心感受。',
      direction: '方向：适合艺术设计、摄影、音乐、园林、手工艺等创意与自然相关的工作。',
    },
    INFP: {
      strengths: '优势：理想主义、富有创造力、善于理解他人。',
      direction:
        '方向：适合文学创作、心理咨询、教育、公益事业等强调人文关怀的职业。',
    },
    INTP: {
      strengths: '优势：逻辑严谨、好奇心强、善于抽象思考与创新。',
      direction: '方向：适合计算机编程、数学、哲学、科研、系统分析等理论型工作。',
    },
    ESTP: {
      strengths: '优势：反应敏捷、敢于冒险、人际交往能力强。',
      direction:
        '方向：适合销售、市场营销、公关、体育、创业等快节奏与社交性职业。',
    },
    ESFP: {
      strengths: '优势：热情开朗、感染力强、善于活跃氛围。',
      direction:
        '方向：适合演艺、旅游、培训、娱乐活动策划、用户体验等互动性工作。',
    },
    ENFP: {
      strengths: '优势：富有激情、想象力丰富、善于激励他人。',
      direction:
        '方向：适合广告创意、教育、咨询、新闻传媒、社会活动等充满变化的领域。',
    },
    ENTP: {
      strengths: '优势：思维敏捷、善辩且创意多、挑战传统。',
      direction:
        '方向：适合创业、产品开发、律师、策略咨询、科技创新等需要开拓的工作。',
    },
    ESTJ: {
      strengths: '优势：果断务实、组织力强、善于领导与管理。',
      direction:
        '方向：适合项目经理、企业行政管理、军官、公务员等有明确架构的职业。',
    },
    ESFJ: {
      strengths: '优势：热情友善、责任心强、善于协调团队。',
      direction:
        '方向：适合教育、社区管理、客户关系、医疗护理等注重人际和谐的工作。',
    },
    ENFJ: {
      strengths: '优势：具有感染力、善于沟通、利他主义。',
      direction:
        '方向：适合教师、培训师、公关、人力资源、社会活动家等影响他人的职业。',
    },
    ENTJ: {
      strengths: '优势：高瞻远瞩、果断自信、善于统筹全局。',
      direction:
        '方向：适合企业家、高管、政策制定、咨询顾问等战略性领导岗位。',
    },
  }

  return (
    map[code] || {
      strengths: '优势：每种性格类型都有独特的优势与潜力。',
      direction:
        '方向：可以结合自己的兴趣与学科优势，进一步探索适合的发展路径。',
    }
  )
}

/**
 * @description RIASEC 前两位兴趣组合说明映射表。
 * key 为两字母代码（如 "RI"），value 为对应文案。
 */
const RIASEC_PAIR_SUMMARY: Record<
  string,
  { codeLabel: string; desc1: string; desc2: string; majors: string }
> = {
  // R 开头（现实型主导）
  RI: {
    codeLabel: 'RI型（现实·研究）',
    desc1: '你喜欢通过动手操作和逻辑分析去解决具体的机械或技术难题。',
    desc2:
      '你擅长拆解、测试并运用科学原理排查故障，把理论变成可触摸的解决方案。',
    majors: '我们建议的相关领域/专业有：机械工程、电子技术、生物医学工程、法医科学。',
  },
  RA: {
    codeLabel: 'RA型（现实·艺术）',
    desc1: '你喜欢将材料和工具变成具有美感的实物，在动手创作中追求视觉与触觉的和谐。',
    desc2: '你擅长手工制作、雕塑或工艺设计，能巧妙平衡实用功能与艺术表达。',
    majors: '我们建议的相关领域/专业有：工艺品设计、建筑模型制作、花艺设计、工业设计（偏造型）。',
  },
  RS: {
    codeLabel: 'RS型（现实·社会）',
    desc1: '你喜欢用实际的技能和工具去直接帮助、教导或保护他人，在动手服务中获得满足。',
    desc2:
      '你擅长在需要身体力行与现场指导的情境中工作，如急救护理、户外带领或操作示范。',
    majors: '我们建议的相关领域/专业有：护理、物理治疗、消防工程、户外教育、美容美发。',
  },
  RE: {
    codeLabel: 'RE型（现实·企业）',
    desc1: '你喜欢在竞争与实干中主导结果，用具体行动推动事务，追求看得见的成果。',
    desc2:
      '你擅长调集人力、资源并把计划落地为实际项目，在销售或施工管理中表现突出。',
    majors: '我们建议的相关领域/专业有：工程项目管理、技术销售、建筑施工管理、创业管理。',
  },
  RC: {
    codeLabel: 'RC型（现实·常规）',
    desc1: '你喜欢按明确规则和程序精确地操控设备或整理实物，享受井然有序的操作过程。',
    desc2:
      '你擅长数据记录、质量检验或设备维护，在需要精准与耐心的任务中十分可靠。',
    majors: '我们建议的相关领域/专业有：质量控制、测绘、航空机械、仓储物流管理。',
  },

  // I 开头（研究型主导）
  IR: {
    codeLabel: 'IR型（研究·现实）',
    desc1: '你喜欢深入探究科学问题，并亲手实验或构建模型来验证自己的想法。',
    desc2:
      '你擅长把抽象理论转化为可操作的研究方案，在实验室或野外实地工作中尤为专注。',
    majors: '我们建议的相关领域/专业有：物理学、化学、地质勘探、数据科学、医学研究。',
  },
  IA: {
    codeLabel: 'IA型（研究·艺术）',
    desc1: '你喜欢探索知识边界，同时被富有想象力的理论或设计所吸引，追求逻辑与美感的交集。',
    desc2:
      '你擅长用严谨思维解构复杂概念，并以新颖的方式呈现，如科学可视化或创意编程。',
    majors: '我们建议的相关领域/专业有：建筑学、人机交互、认知心理学、科学插画。',
  },
  IS: {
    codeLabel: 'IS型（研究·社会）',
    desc1: '你喜欢研究和分析与人相关的课题，希望用知识洞察来改善他人的健康与生活。',
    desc2:
      '你擅长耐心搜集信息并诊断问题，以同理心传递专业建议，如心理咨询或医学诊断。',
    majors: '我们建议的相关领域/专业有：临床心理学、公共卫生、社会学、医学、社会工作。',
  },
  IE: {
    codeLabel: 'IE型（研究·企业）',
    desc1: '你喜欢运用战略思维分析市场或技术趋势，并通过调动资源来推动创新项目。',
    desc2:
      '你擅长把研究数据转化为商业洞察，在技术研发管理或咨询中发挥领导力。',
    majors: '我们建议的相关领域/专业有：技术管理、金融工程、市场研究分析、生物科技创业。',
  },
  IC: {
    codeLabel: 'IC型（研究·常规）',
    desc1: '你喜欢在清晰的数据结构和规则下钻研，享受从信息中梳理出规律与细节。',
    desc2:
      '你擅长数据处理、统计分析或编程，以严谨和精准完成系统性的智力任务。',
    majors: '我们建议的相关领域/专业有：精算、统计学、软件测试、数据库管理、财务分析。',
  },

  // A 开头（艺术型主导）
  AR: {
    codeLabel: 'AR型（艺术·现实）',
    desc1: '你喜欢把天马行空的创意变成可触摸的作品，享受用双手塑造独特质感的过程。',
    desc2:
      '你擅长雕塑、工艺品或定制家具制作，能将美学灵感与材料技术完美结合。',
    majors: '我们建议的相关领域/专业有：雕塑、陶艺、定制家具设计、展览陈列设计。',
  },
  AI: {
    codeLabel: 'AI型（艺术·研究）',
    desc1: '你喜欢沉浸在思想与美学的交叉地带，用理性的思维构建感性的世界。',
    desc2:
      '你擅长艺术理论研究、概念设计或创意写作，能用文字和意象表达深层洞见。',
    majors: '我们建议的相关领域/专业有：艺术史、创意写作、游戏原画、建筑设计（偏概念）。',
  },
  AS: {
    codeLabel: 'AS型（艺术·社会）',
    desc1: '你喜欢用创意表达触动人心、启发思考，乐于通过艺术服务并连接他人。',
    desc2:
      '你擅长艺术教学、音乐互动或社区艺术项目，能以富有感染力的方式传递技能与关怀。',
    majors: '我们建议的相关领域/专业有：艺术教育、音乐治疗、美术馆公共教育、戏剧应用。',
  },
  AE: {
    codeLabel: 'AE型（艺术·企业）',
    desc1: '你喜欢将艺术创意转化为引人注目的市场价值，在商业与创作的交叉处施展才华。',
    desc2:
      '你擅长品牌视觉打造、广告创意或演艺经纪，精于包装和推广美的产品。',
    majors: '我们建议的相关领域/专业有：广告设计、时尚营销、艺术管理、创意导演。',
  },
  AC: {
    codeLabel: 'AC型（艺术·常规）',
    desc1: '你喜欢在一定的框架内进行创作，善于整理、归类和美化信息或物件。',
    desc2:
      '你擅长排版设计、摄影后期或图书馆策展，能兼顾审美与条理，让事物井然而富有美感。',
    majors: '我们建议的相关领域/专业有：平面设计、书籍装帧设计、花艺陈列、编辑出版。',
  },

  // S 开头（社会型主导）
  SR: {
    codeLabel: 'SR型（社会·现实）',
    desc1: '你喜欢直接与人打交道，并通过具体行动去照顾、训练或保护他们。',
    desc2:
      '你擅长运动指导、康复训练或紧急救援，能用身体力行和耐心引领达成目标。',
    majors: '我们建议的相关领域/专业有：运动教练、康复治疗、特殊教育、警察、消防员。',
  },
  SI: {
    codeLabel: 'SI型（社会·研究）',
    desc1: '你喜欢用科学知识和方法去理解并帮助他人，关注人的发展与健康背后的原理。',
    desc2:
      '你擅长在咨询、教育或医疗中，将专业知识转化为体贴的个人化指导方案。',
    majors: '我们建议的相关领域/专业有：心理咨询、言语治疗、营养学、教育心理学。',
  },
  SA: {
    codeLabel: 'SA型（社会·艺术）',
    desc1: '你喜欢用温暖且有创意的方式与人连接，在表达关怀的同时激发他人的美感与潜能。',
    desc2:
      '你擅长以音乐、戏剧或手作等活动进行教学或陪伴，营造轻松共情的成长氛围。',
    majors: '我们建议的相关领域/专业有：音乐教育、戏剧治疗、早教、艺术社工。',
  },
  SE: {
    codeLabel: 'SE型（社会·企业）',
    desc1: '你喜欢在群体中鼓舞士气，以说服和感染的方式引导团队实现对社会有益的愿景。',
    desc2:
      '你擅长公关、募捐或社会活动策划，能联合人脉资源推动积极的改变。',
    majors: '我们建议的相关领域/专业有：公共关系、非营利组织管理、教育咨询、社会创业。',
  },
  SC: {
    codeLabel: 'SC型（社会·常规）',
    desc1: '你喜欢在服务他人的工作中提供稳定、友善而有序的支持，让他人感到安心和便利。',
    desc2:
      '你擅长客户服务、前台接待或社区行政，以耐心和细心处理人际事务中的细节。',
    majors: '我们建议的相关领域/专业有：客户关系管理、酒店管理、护理行政、社工助理。',
  },

  // E 开头（企业型主导）
  ER: {
    codeLabel: 'ER型（企业·现实）',
    desc1: '你喜欢在充满挑战和实际回报的环境中领航，亲手推动业务并解决现场问题。',
    desc2:
      '你擅长技术销售、承包管理或实业经营，能果断评估风险并调动资源达成目标。',
    majors: '我们建议的相关领域/专业有：房地产经纪、企业经营管理。',
  },
  EI: {
    codeLabel: 'EI型（企业·研究）',
    desc1: '你喜欢用战略眼光分析市场与机会，以数据和理念为支撑去开拓新的事业版图。',
    desc2:
      '你擅长商业分析、投资决策或高科技产品营销，能智取并引领创新项目。',
    majors: '我们建议的相关领域/专业有：战略咨询、风险投资、知识产权管理、医药产品经理。',
  },
  EA: {
    codeLabel: 'EA型（企业·艺术）',
    desc1: '你喜欢利用魅力和创意去影响他人，善于塑造品牌形象并传播动人的故事。',
    desc2:
      '你擅长广告文案、媒体策划或演艺经纪，将艺术感与商业洞察融为说服力。',
    majors: '我们建议的相关领域/专业有：广告创意总监、媒体策划、艺术经纪人、活动策划。',
  },
  ES: {
    codeLabel: 'ES型（企业·社会）',
    desc1: '你喜欢在人际网络中扮演核心角色，以热情和口才激励人们共同达成目标。',
    desc2:
      '你擅长销售培训、人才发展或社区动员，既能领导团队又能关怀个人成长。',
    majors: '我们建议的相关领域/专业有：人力资源、培训与发展、销售管理、政治竞选辅助。',
  },
  EC: {
    codeLabel: 'EC型（企业·常规）',
    desc1: '你喜欢在商业环境中以结构化方式运营，注重效率、利润和流程的完美执行。',
    desc2:
      '你擅长财务管控、合规管理或店铺运营，能在规范内精准地达成业绩指标。',
    majors: '我们建议的相关领域/专业有：银行分行管理、零售运营、采购、保险销售。',
  },

  // C 开头（常规型主导）
  CR: {
    codeLabel: 'CR型（常规·现实）',
    desc1: '你喜欢在稳定而清晰的规则下，运用工具或系统精准地处理物理或数据事务。',
    desc2:
      '你擅长账目核对、库存盘点或文档整理，在需要精确性的重复任务中高度可靠。',
    majors: '我们建议的相关领域/专业有：会计、审计、物流调度、文秘、航空管制。',
  },
  CI: {
    codeLabel: 'CI型（常规·研究）',
    desc1: '你喜欢在数字和信息的秩序中寻找规律，以严谨的方法维护数据的正确性与深度。',
    desc2:
      '你擅长统计分析、情报整理或流程优化，能将繁杂信息梳理成条理分明的报告。',
    majors: '我们建议的相关领域/专业有：数据分析、档案管理、市场研究执行、法务助理。',
  },
  CA: {
    codeLabel: 'CA型（常规·艺术）',
    desc1: '你喜欢在有条理的日常中融入美感，把常规任务转化为令人愉悦的审美体验。',
    desc2:
      '你擅长装饰陈列、活动布景或文档美化，能透过细节让环境与服务变得精致。',
    majors: '我们建议的相关领域/专业有：花艺布置、橱窗陈列、活动策划、空间设计。',
  },
  CS: {
    codeLabel: 'CS型（常规·社会）',
    desc1: '你喜欢在友善有序的氛围中协助他人，提供周到、可靠的信息或事务性帮助。',
    desc2:
      '你擅长前台接待、客户服务协调或文书支持，以温暖而规矩的方式让人感到被妥善照顾。',
    majors: '我们建议的相关领域/专业有：人力资源管理、公共事业管理、客户经理。',
  },
  CE: {
    codeLabel: 'CE型（常规·企业）',
    desc1: '你喜欢在商业体系中维护规范与效率，乐于通过精细的流程管理支持业绩增长。',
    desc2:
      '你擅长合规审查、合同管理或销售支持，能在守成中优化流程以促进商业成功。',
    majors: '我们建议的相关领域/专业有：财务管理、供应链管理、资产评估与管理、审计学、工商管理。',
  },
}

/**
 * @description 获取 RIASEC 前两位兴趣组合的解释与推荐方向。
 * @param primary 第一兴趣字母（如 "R"）。
 * @param secondary 第二兴趣字母（如 "I"）。
 * @returns 若能匹配到组合则返回说明对象，否则返回 undefined。
 */
function getRiasecPairSummary(
  primary: string | undefined,
  secondary: string | undefined,
): { codeLabel: string; desc1: string; desc2: string; majors: string } | undefined {
  if (!primary || !secondary) return undefined
  const key = `${primary}${secondary}`
  return RIASEC_PAIR_SUMMARY[key]
}

/**
 * @description 将认知与规划成熟度阶段标签映射为简要解释和建议。
 * @param stageLabel 阶段标签，如“初步觉醒期”“探索尝试期”“主动规划期”。
 * @returns 对应阶段的完整说明文字。
 */
function getPlanningSummary(stageLabel: string): string {
  switch (stageLabel) {
    case '初步觉醒期':
      return '你开始意识到“未来”与自己有关，虽然还没有清晰的方向，但已经愿意去想这件事。这是非常宝贵的起点。建议：不必急于找到答案，多留意日常中让你好奇或开心的事情，把它们记下来，作为未来探索的小线索。'
    case '探索尝试期':
      return '你已经有了朦胧的兴趣或喜欢的领域，对某些职业或专业感到好奇，但还不太确定具体是什么。这本身就是一种进步。建议：主动去做一些“小实验”，比如看一段职业体验视频、和一位你感兴趣领域的亲友聊一聊，在行动中慢慢验证感觉。'
    case '主动规划期':
      return '你对未来已经有了比较具体的想法，甚至开始思考需要做哪些准备。这说明你正在从“想”走向“做”。建议：把大目标拆成几个小步骤，比如查一门课程的要求、列一个提升计划，并为自己设定一个尝试的期限，让规划真正落地。'
    default:
      return '每个人的生涯发展节奏不同，可以结合自己的状态，选择适合自己的探索方式，慢慢找到方向。'
  }
}

/**
 * @description 最终结果报告页组件：展示 MBTI、RIASEC、规划成熟度、成长经历与国际视野，并支持截图式导出 PDF。
 * @param props.report 汇总后的报告数据。
 * @param props.onEditStep 回到指定步骤重新作答的回调。
 */
export function Step7Report({
  report,
  onEditStep,
}: {
  report: ReportData
  onEditStep: (step: number) => void
}) {
  const {
    mbti,
    riasec,
    planning,
    planningAnswers,
    experiences,
    international,
    studentName,
    studentId,
  } = report
  const mbtiSummary = getMbtiSummary(mbti.code)
  const planningSummary = getPlanningSummary(planning.stageLabel)
  const [exporting, setExporting] = useState(false)
  const [showEditLinks, setShowEditLinks] = useState(true)
  const [pdfMode, setPdfMode] = useState(false)

  // RIASEC 前两位兴趣组合说明
  const riasecPrimary = riasec.top3[0]
  const riasecSecondary = riasec.top3[1]
  const riasecPairSummary = getRiasecPairSummary(riasecPrimary, riasecSecondary)

  // 报告截图区域引用，仅截取这块生成 PDF 图片
  const reportRef = useRef<HTMLDivElement | null>(null)

  /**
   * @description 使用 html2canvas 截图报告区域，再用 pdf-lib 将截图嵌入到单页 PDF 中并下载。
   * 采用图片式 PDF 以完全规避浏览器环境下的中文字体编码与 CORS 限制。
   */
  const handleExportPdf = async () => {
    if (exporting) return
    if (!reportRef.current) {
      console.error('导出 PDF 失败：未找到报告 DOM 节点')
      return
    }

    setExporting(true)
    setShowEditLinks(false)
    setPdfMode(true)
    try {
      // 等待一帧，确保隐藏编辑链接后的布局已完成再截图
      await new Promise<void>((resolve) => {
        window.requestAnimationFrame(() => resolve())
      })

      // 动态加载 html2canvas，避免首屏体积膨胀
      const html2canvasModule = await import('html2canvas')
      const html2canvas = html2canvasModule.default

      // 截取报告主体区域，scale=2 提升清晰度
      const canvas = await html2canvas(reportRef.current, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
      })

      const imgDataUrl = canvas.toDataURL('image/png')

      // 创建 PDF 并嵌入图片
      const pdfDoc = await PDFDocument.create()
      const pngImage = await pdfDoc.embedPng(imgDataUrl)

      // 以 1:1 比例使用图片尺寸作为页面尺寸，保证比例一致
      const pngDims = pngImage.scale(1)
      const page = pdfDoc.addPage([pngDims.width, pngDims.height])

      page.drawImage(pngImage, {
        x: 0,
        y: 0,
        width: pngDims.width,
        height: pngDims.height,
      })

      const pdfBytes = await pdfDoc.save()
      const blob = new Blob([pdfBytes], { type: 'application/pdf' })
      const url = URL.createObjectURL(blob)

      const dateStr = new Date().toISOString().slice(0, 10)
      const a = document.createElement('a')
      a.href = url
      a.download = `CareerQuest-Report-${dateStr}.pdf`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)

      setShowEditLinks(true)
      setPdfMode(false)
      setExporting(false)
    } catch (error) {
      console.error('导出 PDF 失败', error)
      setShowEditLinks(true)
      setPdfMode(false)
      setExporting(false)
    }
  }

  return (
    <div className="space-y-5">
      {/* 报告主体（被截图区域） */}
      <div ref={reportRef} className="space-y-5">
        {pdfMode ? (
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-6 py-5 text-white shadow-sm">
            <h2 className="text-lg font-semibold">结果报告</h2>
            <p className="mt-3 text-xs text-white">
              姓名：{studentName ?? ''}　学号：{studentId ?? ''}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl bg-gradient-to-r from-orange-500 to-amber-400 px-6 py-5 text-white shadow-sm">
            <h2 className="text-lg font-semibold">结果报告</h2>
            <p className="mt-1 text-sm">
              以下结果基于你在本次问卷中的所有作答，仅作为了解自己的参考。若有任何疑问或想进一步讨论，可以带着本报告与老师进行一对一面谈。
            </p>
            <div className="mt-4 inline-flex items-baseline gap-3 rounded-full bg-white/10 px-4 py-2">
              <span className="text-sm">你的 MBTI 四字母性格倾向：</span>
              <span className="text-2xl font-bold tracking-widest">{mbti.code}</span>
            </div>
            {(studentName || studentId) && (
              <p className="mt-3 text-xs text-white">
                学生信息：
                {studentName && <span className="ml-1">姓名：{studentName}</span>}
                {studentId && <span className="ml-3">学号：{studentId}</span>}
              </p>
            )}
          </div>
        )}

        <Section title="1. 性格倾向摘要（MBTI）">
          <div className="space-y-2 text-sm text-gray-800">
            <p className="text-sm text-gray-900">
              你的 MBTI 是：
              <span className="ml-1 font-semibold text-orange-700">{mbti.code}</span>
            </p>
            <p className="text-sm text-gray-900">{mbtiSummary.strengths}</p>
            <p className="text-sm text-gray-900">{mbtiSummary.direction}</p>

            <div className="grid gap-3 md:grid-cols-2">
              {mbti.dimensions.map((dim) => (
                <div
                  key={dim.dimensionKey}
                  className="rounded-xl border border-orange-100 bg-orange-50 px-3 py-2 text-xs text-gray-900"
                >
                  <p className="font-semibold">
                    {dim.dimensionKey === 'EI' && '能量来源（E / I）'}
                    {dim.dimensionKey === 'SN' && '信息获取（S / N）'}
                    {dim.dimensionKey === 'TF' && '决策方式（T / F）'}
                    {dim.dimensionKey === 'JP' && '生活方式（J / P）'}
                  </p>
                  <p className="mt-1">
                    {dim.primaryLetter}: {dim.primaryCount} 题，{dim.secondaryLetter}:{' '}
                    {dim.secondaryCount} 题
                  </p>
                  <p className="mt-1 text-orange-800">
                    倾向：
                    {dim.primaryCount === dim.secondaryCount
                      ? dim.primaryLetter
                      : mbti.code[
                          (
                            {
                              EI: 0,
                              SN: 1,
                              TF: 2,
                              JP: 3,
                            } as const
                          )[dim.dimensionKey]
                        ]}
                  </p>
                </div>
              ))}
            </div>
            {showEditLinks && (
              <button
                type="button"
                className="mt-2 text-xs text-orange-700 underline"
                onClick={() => onEditStep(2)}
              >
                返回修改性格维度作答
              </button>
            )}
          </div>
        </Section>

        <Section
          title="2. 职业兴趣（RIASEC）"
          description="六种兴趣类型：现实型 R、研究型 I、艺术型 A、社会型 S、企业型 E、常规型 C。"
        >
          <div className="grid gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
            <div className="space-y-2 text-sm text-gray-800">
              <p>你的六种兴趣得分如下（数值越高表示越偏好），取前两个主导兴趣代码：</p>
              <ul className="grid grid-cols-2 gap-2 text-xs">
                {(['R', 'I', 'A', 'S', 'E', 'C'] as const).map((key) => (
                  <li
                    key={key}
                    className="flex items-center justify-between rounded-xl bg-orange-50 px-3 py-2"
                  >
                    <span className="font-semibold">{key}</span>
                    <span className="text-gray-800">{riasec.scores[key]} 分</span>
                  </li>
                ))}
              </ul>

              {riasecPairSummary && (
                <div className="mt-2 space-y-1 text-sm text-gray-900">
                  <p>
                    你的主导兴趣类型是：
                    <span className="ml-1 font-semibold text-orange-700">
                      {riasecPairSummary.codeLabel}
                    </span>
                  </p>
                  <p>{riasecPairSummary.desc1}</p>
                  <p>{riasecPairSummary.desc2}</p>
                  <p>{riasecPairSummary.majors}</p>
                </div>
              )}

              {showEditLinks && (
                <button
                  type="button"
                  className="mt-2 text-xs text-orange-700 underline"
                  onClick={() => onEditStep(3)}
                >
                  返回修改兴趣维度作答
                </button>
              )}
            </div>
            <div className="flex flex-col items-center gap-2">
              <InterestRadarChart scores={riasec.scores} />
              <p className="text-xs text-gray-500">
                图示：霍兰德六边形兴趣雷达图（相对强度）
              </p>
            </div>
          </div>
        </Section>

        <Section title="3. 认知与规划成熟度">
          <div className="space-y-2 text-sm text-gray-800">
            <p>
              根据你在 5 道量表题中的选择，总分为{' '}
              <span className="font-semibold text-orange-700">{planning.totalScore}</span>{' '}
              分（满分 25 分），对应的阶段为：
            </p>
            <p className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-sm font-semibold text-orange-800">
              {planning.stageLabel}
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-5">
              <li>0–10 分：初步觉醒期</li>
              <li>11–18 分：探索尝试期</li>
              <li>19–25 分：主动规划期</li>
            </ul>
            <p className="mt-2 text-sm text-gray-800">{planningSummary}</p>

            <div className="mt-3 space-y-1 text-xs">
              <p className="font-semibold text-gray-900">单选题摘要：</p>
              {planningAnswers.q1 && (
                <p>• 当前对未来方向的思考状态（第 1 题）：{planningAnswers.q1}</p>
              )}
              {planningAnswers.q4 && (
                <p>• 期末项目更偏好队友类型（第 4 题）：{planningAnswers.q4}</p>
              )}
              {planningAnswers.q5HasAction !== undefined && (
                <p>
                  • 是否已经为了理想未来做出努力（第 5 题）：
                  {planningAnswers.q5HasAction ? '是' : '否'}
                </p>
              )}
              {planningAnswers.q5HasAction && planningAnswers.q5Description && (
                <p>• 若“是”，已采取或计划采取的一个小行动：{planningAnswers.q5Description}</p>
              )}
            </div>
            {showEditLinks && (
              <button
                type="button"
                className="mt-2 text-xs text-orange-700 underline"
                onClick={() => onEditStep(4)}
              >
                返回修改认知与规划作答
              </button>
            )}
          </div>
        </Section>

        <Section title="4. 成长经历汇总">
          <div className="space-y-2 text-sm text-gray-800">
            <p>以下关键词和标签可以作为与老师面谈时的参考线索：</p>
            <div className="grid gap-3 md:grid-cols-2">
              <div className="space-y-1 rounded-xl bg-orange-50 px-3 py-2 text-xs">
                <p className="font-semibold text-gray-900">能力的发现</p>
                {experiences.abilityType && <p>• 类型：{experiences.abilityType}</p>}
                {experiences.abilityKeywords && (
                  <p>• 关键词：{experiences.abilityKeywords}</p>
                )}
              </div>
              <div className="space-y-1 rounded-xl bg-orange-50 px-3 py-2 text-xs">
                <p className="font-semibold text-gray-900">兴趣的起点</p>
                {experiences.interestOriginType && (
                  <p>• 来源：{experiences.interestOriginType}</p>
                )}
                {experiences.interestName && (
                  <p>• 兴趣名称：{experiences.interestName}</p>
                )}
              </div>
              <div className="space-y-1 rounded-xl bg-orange-50 px-3 py-2 text-xs md:col-span-2">
                <p className="font-semibold text-gray-900">价值观的印记</p>
                {experiences.valuesRanking && experiences.valuesRanking.length > 0 ? (
                  <p>
                    • 你目前最看重的 1–3 个关键词（按重要程度排序）：
                    <span className="ml-1 text-orange-800">
                      {experiences.valuesRanking.join(' / ')}
                    </span>
                  </p>
                ) : (
                  <p>• 你尚未选择具体的价值观关键词。</p>
                )}
              </div>
              <div className="space-y-1 rounded-xl bg-orange-50 px-3 py-2 md:col-span-2 text-xs">
                <p className="font-semibold text-gray-900">最喜欢的学科</p>
                {experiences.favoriteSubjects &&
                experiences.favoriteSubjects.length > 0 ? (
                  <p>
                    • 你目前最喜欢的学科（按喜欢程度排序）：
                    <span className="ml-1 text-orange-800">
                      {experiences.favoriteSubjects.join(' / ')}
                    </span>
                  </p>
                ) : (
                  <p>• 你尚未填写最喜欢的学科。</p>
                )}
              </div>
            </div>
            {showEditLinks && (
              <button
                type="button"
                className="mt-2 text-xs text-orange-700 underline"
                onClick={() => onEditStep(5)}
              >
                返回修改成长经历作答
              </button>
            )}
          </div>
        </Section>

        <Section title="5. 国际视野摘要">
          <div className="space-y-2 text-sm text-gray-800">
            <p>
              基于你在留学偏好、择校因素、专业意向、语言与国际化体验等题目的选择，我们整理出以下要点：
            </p>
            {international.regionOrder.length > 0 && (
              <p>
                • 最倾向的留学地区 Top3：{' '}
                <span className="font-semibold text-orange-700">
                  {international.regionOrder.slice(0, 3).join(' / ')}
                </span>
              </p>
            )}
            {international.factorOrder.length > 0 && (
              <p>
                • 最看重的择校因素 Top3：{' '}
                <span className="font-semibold text-orange-700">
                  {international.factorOrder.slice(0, 3).join(' / ')}
                </span>
              </p>
            )}
            {international.preferredMajors && international.preferredMajors.length > 0 ? (
              <p>
                • 心仪的大学专业（按偏好排序）：{' '}
                <span className="font-semibold text-orange-700">
                  {international.preferredMajors.join(' / ')}
                </span>
              </p>
            ) : (
              <p>• 心仪的大学专业：目前暂无特别明确的方向。</p>
            )}
            {international.englishExamLabel && (
              <p>• 英语考试情况：{international.englishExamLabel}</p>
            )}
            {international.englishLevelLabel && (
              <p>• 自我评价的英语水平：{international.englishLevelLabel}</p>
            )}
            {international.enterpriseTop && international.enterpriseTop.length > 0 && (
              <p>
                • 更愿意参加的企业参访项目（最多 5 项）：{' '}
                <span className="font-semibold text-orange-700">
                  {international.enterpriseTop.join(' / ')}
                </span>
              </p>
            )}

            {showEditLinks && (
              <button
                type="button"
                className="mt-2 text-xs text-orange-700 underline"
                onClick={() => onEditStep(6)}
              >
                返回修改国际视野作答
              </button>
            )}
          </div>
        </Section>
      </div>

      {/* 导出 PDF 操作区（不纳入截图） */}
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-white p-4 shadow-sm">
        <button
          type="button"
          onClick={handleExportPdf}
          disabled={exporting}
          className="min-h-[44px] rounded-full bg-orange-500 px-8 py-2.5 text-base font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {exporting ? '正在生成 PDF…' : '下载 PDF 报告'}
        </button>
        <button
          type="button"
          onClick={() =>
            alert('感谢康桥留学辅导处各位同仁和 Brayn 同学给予的帮助:)')
          }
          className="text-xs text-orange-700 underline"
        >
          致谢
        </button>
      </div>
    </div>
  )
}
