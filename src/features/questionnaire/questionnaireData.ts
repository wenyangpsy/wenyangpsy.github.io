/**
 * @file questionnaireData.ts
 * @description Static question text and scoring maps for CareerQuest 2026 questionnaire.
 */

import type { AbQuestion, AbChoice, RiaType } from './types'

/**
 * @description List of 12 MBTI-style personality questions (A/B).
 */
export const MBTI_QUESTIONS: AbQuestion[] = [
  {
    id: 1,
    title: '1. 周末你通常怎么恢复精力？',
    optionA: 'A. 和朋友一起活动，越热闹越有精神',
    optionB: 'B. 自己待着，安静休息才能恢复',
  },
  {
    id: 2,
    title: '2. 学新知识时，你更关注什么？',
    optionA: 'A. 具体的例子、步骤和实际用途',
    optionB: 'B. 背后的原理，以及它和其他知识的联系',
  },
  {
    id: 3,
    title: '3. 看书或电影时，什么更吸引你？',
    optionA: 'A. 具体的情节、场景和对白',
    optionB: 'B. 故事的隐喻、深层含义和开放性解读',
  },
  {
    id: 4,
    title: '4. 小组意见不合时，你倾向于？',
    optionA: 'A. 分析哪个方案更合理、更有效率',
    optionB: 'B. 考虑大家的感受，选一个大家都能接受的方案',
  },
  {
    id: 5,
    title: '5. 朋友向你倾诉烦恼，你通常会？',
    optionA: 'A. 帮他分析原因，提出解决办法',
    optionB: 'B. 先安慰他，让他感到被理解和支持',
  },
  {
    id: 6,
    title: '6. 假期出行，你更喜欢？',
    optionA: 'A. 提前做好详细的行程计划',
    optionB: 'B. 定个大方向，到了再随机应变',
  },
  {
    id: 7,
    title: '7. 面对长期项目/作业，你通常？',
    optionA: 'A. 尽早开始，按步骤推进',
    optionB: 'B. 临近截止日期才更有动力，喜欢边做边调整',
  },
  {
    id: 8,
    title: '8. 小组讨论时，你更常是？',
    optionA: 'A. 积极发言，和大家一起碰撞想法',
    optionB: 'B. 先听别人说，想清楚了再开口',
  },
  {
    id: 9,
    title: '9. 了解一个景点时，你喜欢？',
    optionA: 'A. 查它的开放时间、票价、交通等实用信息',
    optionB: 'B. 读它的历史故事、文化背景或想象那里的场景',
  },
  {
    id: 10,
    title: '10. 选社团或课外活动时，你更看重？',
    optionA: 'A. 对我未来升学或技能发展是否有实际帮助',
    optionB: 'B. 我是否真心喜欢，以及社团氛围是否友好',
  },
  {
    id: 11,
    title: '11. 遇到难题需要做决定时，你更倾向于？',
    optionA: 'A. 找别人聊，在讨论中获得思路',
    optionB: 'B. 自己安静地想，直到理出头绪',
  },
  {
    id: 12,
    title: '12. 日常学习安排，你更习惯？',
    optionA: 'A. 列好计划表，尽量按时完成',
    optionB: 'B. 看心情和状态，灵活安排',
  },
]

/**
 * @description RIASEC 18-item interest questions.
 */
export const RIASEC_QUESTIONS: AbQuestion[] = [
  {
    id: 1,
    title: '1. （R–I）',
    optionA: 'A. 动手修理家里坏掉的设备（如桌椅、闹钟）',
    optionB: 'B. 研究一道难题，尝试找出多种解法',
  },
  {
    id: 2,
    title: '2. （R–A）',
    optionA: 'A. 自己动手做一个手工模型或木工作品',
    optionB: 'B. 为校园活动设计一张有创意的宣传海报',
  },
  {
    id: 3,
    title: '3. （R–S）',
    optionA: 'A. 帮老师布置教室或活动场地（搬桌椅、挂装饰）',
    optionB: 'B. 做志愿者，帮助新生熟悉校园环境',
  },
  {
    id: 4,
    title: '4. （R–E）',
    optionA: 'A. 参加机器人社团，动手搭建或调试机械装置',
    optionB: 'B. 在商业模拟赛中担任“CEO”，向评委展示方案',
  },
  {
    id: 5,
    title: '5. （R–C）',
    optionA: 'A. 用工具修理一辆自行车的刹车或链条',
    optionB: 'B. 整理班级图书角，给所有书籍分类并贴标签',
  },
  {
    id: 6,
    title: '6. （I–A）',
    optionA: 'A. 在科学展上设计实验，收集数据来验证一个假设',
    optionB: 'B. 写一首诗、一篇小说或创作一首原创音乐',
  },
  {
    id: 7,
    title: '7. （I–S）',
    optionA: 'A. 读一篇科普或社会研究文章，写下深度分析和思考',
    optionB: 'B. 定期去社区或养老院做义工，陪伴老人',
  },
  {
    id: 8,
    title: '8. （I–E）',
    optionA: 'A. 参加学术竞赛小组，深入研究一个感兴趣的话题',
    optionB: 'B. 在团队项目中主动说服大家支持你的方案',
  },
  {
    id: 9,
    title: '9. （I–C）',
    optionA: 'A. 花时间研究一个复杂问题（如气候变化、城市交通）的成因',
    optionB: 'B. 用电子表格软件整理和分析一组数据',
  },
  {
    id: 10,
    title: '10. （A–E）',
    optionA: 'A. 为学校公众号写一篇有趣的活动报道或人物专访',
    optionB: 'B. 发起一项校园倡议（如减少塑料使用），说服大家加入',
  },
  {
    id: 11,
    title: '11. （A–C）',
    optionA: 'A. 为学校戏剧社设计舞台布景或演出服装',
    optionB: 'B. 负责记录学生会会议的详细内容和决议',
  },
  {
    id: 12,
    title: '12. （S–E）',
    optionA: 'A. 在校园开放日做引导员，热情接待来访家长',
    optionB: 'B. 组织一次班级义卖活动，协调大家的分工并确保目标达成',
  },
  {
    id: 13,
    title: '13. （S–C）',
    optionA: 'A. 加入心理咨询社，为同学提供倾听和陪伴',
    optionB: 'B. 负责管理社团的物资借用登记和归还核对',
  },
  {
    id: 14,
    title: '14. （E–C）',
    optionA: 'A. 担任小组作业的组长，分配任务并督促进度',
    optionB: 'B. 负责活动后的物资清点和费用报销整理',
  },
  {
    id: 15,
    title: '15. （R–A）',
    optionA: 'A. 参加木工或3D打印社团，亲手做出一个成品',
    optionB: 'B. 录制并剪辑一个短视频，分享你的创意想法',
  },
  {
    id: 16,
    title: '16. （A–S）',
    optionA: 'A. 为学校广播站策划一档有趣的新节目',
    optionB: 'B. 帮助班里新来的转学生尽快融入集体',
  },
  {
    id: 17,
    title: '17. （I–C）',
    optionA: 'A. 加入辩论队，深入研究辩题并准备论据',
    optionB: 'B. 用表格或清单整理你所有的学习资料和笔记',
  },
  {
    id: 18,
    title: '18. （E–S）【第二对】',
    optionA: 'A. 在校园集会上代表班级发言或做展示',
    optionB: 'B. 在小组中主动帮助进度落后的队友完成任务',
  },
]

/**
 * @description Mapping from MBTI question id and answer to dimension letter.
 * Each entry maps question id to [A-letter, B-letter].
 */
export const MBTI_SCORING_MAP: Record<number, [string, string]> = {
  1: ['E', 'I'],
  8: ['E', 'I'],
  11: ['E', 'I'],
  2: ['S', 'N'],
  3: ['S', 'N'],
  9: ['S', 'N'],
  4: ['T', 'F'],
  5: ['T', 'F'],
  10: ['T', 'F'],
  6: ['J', 'P'],
  7: ['J', 'P'],
  12: ['J', 'P'],
}

/**
 * @description Mapping from question id and A/B choice to RIASEC letter.
 */
export const RIASEC_SCORING_MAP: Record<number, { A: RiaType; B: RiaType }> = {
  1: { A: 'R', B: 'I' },
  2: { A: 'R', B: 'A' },
  3: { A: 'R', B: 'S' },
  4: { A: 'R', B: 'E' },
  5: { A: 'R', B: 'C' },
  6: { A: 'I', B: 'A' },
  7: { A: 'I', B: 'S' },
  8: { A: 'I', B: 'E' },
  9: { A: 'I', B: 'C' },
  10: { A: 'A', B: 'E' },
  11: { A: 'A', B: 'C' },
  12: { A: 'S', B: 'E' },
  13: { A: 'S', B: 'C' },
  14: { A: 'E', B: 'C' },
  15: { A: 'R', B: 'A' },
  16: { A: 'A', B: 'S' },
  17: { A: 'I', B: 'C' },
  18: { A: 'E', B: 'S' },
}

/**
 * @description Helper to map an A/B choice to its RIASEC letter for a given question.
 * @param questionId Question identifier.
 * @param choice A or B choice.
 */
export function mapRiasecChoice(questionId: number, choice: AbChoice): RiaType | undefined {
  const mapping = RIASEC_SCORING_MAP[questionId]
  if (!mapping) return undefined
  return mapping[choice]
}