/**
 * @file types.ts
 * @description Shared TypeScript types for the CareerQuest 2026 questionnaire wizard,
 * including answer models, scoring results, and final report data structures.
 */

/**
 * @description Two-choice option type used in A/B questions.
 */
export type AbChoice = 'A' | 'B'

/**
 * @description Four-choice option type used in A/B/C/D questions.
 */
export type FourChoice = 'A' | 'B' | 'C' | 'D'

/**
 * @description RIASEC interest code type.
 */
export type RiaType = 'R' | 'I' | 'A' | 'S' | 'E' | 'C'

/**
 * @description Common structure for A/B questions.
 */
export interface AbQuestion {
  /** Question id, used for mapping and scoring. */
  id: number
  /** Question stem text. */
  title: string
  /** Full label for option A, usually starts with "A." */
  optionA: string
  /** Full label for option B, usually starts with "B." */
  optionB: string
}

/**
 * @description Answer map for MBTI-style A/B questions.
 */
export type MbtiAnswers = Record<number, AbChoice | undefined>

/**
 * @description Answer map for RIASEC A/B questions.
 */
export type RiasecAnswers = Record<number, AbChoice | undefined>

/**
 * @description Likert-scale answers (1–5) for cognitive planning step.
 */
export interface PlanningLikertAnswers {
  strengths?: number
  careerInfo?: number
  familyInfluence?: number
  infoChannels?: number
  flexibility?: number
}

/**
 * @description Answers for the cognitive planning maturity step.
 */
export interface PlanningAnswers {
  /** Q1: 当前对未来方向的思考状态（A/B/C/D 单选）。 */
  q1?: FourChoice
  /** Q2: 若 Q1 选 C 或 D，填写的 1–2 个具体方向。 */
  q1Directions?: string
  /** Q3: 5 个 Likert 量表题分数。 */
  likert: PlanningLikertAnswers
  /** Q4: 期末项目更偏好队友类型（A/B/C/D 单选）。 */
  q4?: FourChoice
  /**
   * Q5: 是否已经为了理想中的未来而做出努力。
   * true 表示“是”，false 表示“否”，undefined 表示尚未作答。
   */
  q5HasAction?: boolean
  /**
   * Q5 补充描述：若 q5HasAction 为 true，则需简要描述已采取或计划采取的行动。
   */
  q5Description?: string
}

/**
 * @description Answers for each growth experience question group.
 */
export interface ExperienceAnswers {
  /** Q1a: 能力的发现类型。 */
  abilityType?: string
  /** Q1b: 能力相关的关键词简述。 */
  abilityKeywords?: string
  /** Q2a: 兴趣的起点来源类型。 */
  interestOriginType?: string
  /** Q2b: 兴趣名称。 */
  interestName?: string
  /**
   * Q3: 价值观的印记排序结果（按重要程度从高到低，最多 3 个）。
   * 值为所选价值词本身，例如 "公平"、"责任"。
   */
  valuesRanking?: string[]
  /**
   * Q4: 最喜欢的学科排序结果（按喜欢程度从高到低，1–3 个）。
   * 值为学生填写的学科名称。
   */
  favoriteSubjects?: string[]
}

/**
 * @description Single option within a sortable multi-select question.
 */
export interface SortingOption {
  id: string
  label: string
  selected: boolean
  isNone?: boolean
  isOther?: boolean
  otherText?: string
}

/**
 * @description Aggregate state for a sortable multi-select question.
 */
export interface SortingQuestionState {
  options: SortingOption[]
  /** Ordered list of option ids representing preference ranking. */
  selectedOrder: string[]
}

/**
 * @description Answers for the international mindset and related preferences step.
 */
export interface InternationalAnswers {
  /** 留学地区偏好排序题。 */
  regions: SortingQuestionState
  /** 择校因素排序题。 */
  factors: SortingQuestionState
  /**
   * 是否已有心仪大学专业：
   * true 表示有心仪专业，false 表示暂无，undefined 表示未作答。
   */
  hasPreferredMajors?: boolean
  /**
   * 心仪大学专业名称列表（按偏好排序，最多 3 个）。
   * 当 hasPreferredMajors 为 false 时应为空数组。
   */
  preferredMajors: string[]
  /** 是否已有托福/雅思成绩。 */
  englishHasScore?: boolean
  /** 英语考试类型（托福 / 雅思），仅在 englishHasScore 为 true 时有效。 */
  englishExamType?: 'TOEFL' | 'IELTS'
  /** 英语考试成绩文本（如 "100" 或 "7.5"）。 */
  englishScore?: string
  /**
   * 英语自评水平（A–D）：
   * A: 很有信心；B: 高于平均；C: 需要加把劲；D: 难关，需要努力。
   */
  englishSelfEval?: FourChoice
  /**
   * AI 对专业选择的影响判断（A–D 单选）。
   */
  aiImpact?: FourChoice
  /**
   * AI 工具使用频率（A–D 单选）。
   */
  aiUsage?: FourChoice
  /**
   * 企业参访活动偏好排序题。
   */
  enterpriseVisits: SortingQuestionState
}

/**
 * @description Result details for a single MBTI dimension.
 */
export interface MbtiDimensionResult {
  dimensionKey: 'EI' | 'SN' | 'TF' | 'JP'
  primaryLetter: string
  secondaryLetter: string
  primaryCount: number
  secondaryCount: number
}

/**
 * @description Aggregated MBTI scoring result.
 */
export interface MbtiResult {
  code: string
  dimensions: MbtiDimensionResult[]
}

/**
 * @description Aggregated RIASEC scoring result.
 */
export interface RiasecResult {
  scores: Record<RiaType, number>
  top3: RiaType[]
}

/**
 * @description Result for cognitive planning maturity.
 */
export interface PlanningResult {
  totalScore: number
  stageLabel: string
}

/**
 * @description Result for international mindset, language, AI, and enterprise visit preferences.
 */
export interface InternationalResult {
  /** 留学地区偏好顺序（已转为可读标签）。 */
  regionOrder: string[]
  /** 择校因素偏好顺序（已转为可读标签）。 */
  factorOrder: string[]
  /** 心仪大学专业（按偏好排序，最多 3 个）。 */
  preferredMajors: string[]
  /** 英语类考试情况说明（如“暂无成绩”“雅思 7.5”）。 */
  englishExamLabel?: string
  /** 英语自评水平说明。 */
  englishLevelLabel?: string
  /** AI 影响判断说明。 */
  aiImpactLabel?: string
  /** AI 使用频率说明。 */
  aiUsageLabel?: string
  /** 企业参访项目偏好列表（已转为可读标签，最多 5 个）。 */
  enterpriseTop: string[]
}

/**
 * @description Combined report data for the final report step.
 */
export interface ReportData {
  mbti: MbtiResult
  riasec: RiasecResult
  planning: PlanningResult
  planningAnswers: PlanningAnswers
  experiences: ExperienceAnswers
  international: InternationalResult
  /** Optional student name collected on the intro step. */
  studentName?: string
  /** Optional student ID collected on the intro step. */
  studentId?: string
}