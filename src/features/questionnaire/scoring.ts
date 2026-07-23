/**
 * @file scoring.ts
 * @description Scoring utilities and step validation for the CareerQuest 2026 questionnaire.
 */

import {
  MBTI_SCORING_MAP,
  RIASEC_SCORING_MAP,
  mapRiasecChoice,
} from './questionnaireData'
import type {
  AbChoice,
  ExperienceAnswers,
  InternationalAnswers,
  InternationalResult,
  MbtiAnswers,
  MbtiResult,
  MbtiDimensionResult,
  PlanningAnswers,
  PlanningLikertAnswers,
  PlanningResult,
  ReportData,
  RiasecAnswers,
  RiasecResult,
  RiaType,
  SortingQuestionState,
} from './types'

/**
 * @description Helper: sum all defined Likert values (1–5), treating undefined as 0.
 * @param likert PlanningLikertAnswers object.
 */
function sumLikert(likert: PlanningLikertAnswers): number {
  return (
    (likert.strengths ?? 0) +
    (likert.careerInfo ?? 0) +
    (likert.familyInfluence ?? 0) +
    (likert.infoChannels ?? 0) +
    (likert.flexibility ?? 0)
  )
}

/**
 * @description Compute MBTI result (four-letter code + per-dimension stats) from 12 A/B answers.
 * @param answers Map of question id to choice 'A' | 'B'.
 */
export function computeMbtiResult(answers: MbtiAnswers): MbtiResult {
  const letterCounts: Record<string, number> = {
    E: 0,
    I: 0,
    S: 0,
    N: 0,
    T: 0,
    F: 0,
    J: 0,
    P: 0,
  }

  Object.entries(answers).forEach(([idStr, choice]) => {
    if (!choice) return
    const id = Number(idStr)
    const mapping = MBTI_SCORING_MAP[id]
    if (!mapping) return
    const letter = choice === 'A' ? mapping[0] : mapping[1]
    if (letter in letterCounts) {
      letterCounts[letter] += 1
    }
  })

  const dimensionConfig: Record<MbtiDimensionResult['dimensionKey'], [string, string]> =
    {
      EI: ['E', 'I'],
      SN: ['S', 'N'],
      TF: ['T', 'F'],
      JP: ['J', 'P'],
    }

  const dimensions: MbtiDimensionResult[] = (['EI', 'SN', 'TF', 'JP'] as const).map(
    (key) => {
      const [l1, l2] = dimensionConfig[key]
      const c1 = letterCounts[l1] ?? 0
      const c2 = letterCounts[l2] ?? 0
      const primaryLetter = c1 >= c2 ? l1 : l2
      const secondaryLetter = primaryLetter === l1 ? l2 : l1
      const primaryCount = primaryLetter === l1 ? c1 : c2
      const secondaryCount = primaryLetter === l1 ? c2 : c1
      return {
        dimensionKey: key,
        primaryLetter,
        secondaryLetter,
        primaryCount,
        secondaryCount,
      }
    },
  )

  const code = dimensions
    .map((dim) => dim.primaryLetter)
    .join('')

  return { code, dimensions }
}

/**
 * @description Compute RIASEC scores and Top3 codes from 18 A/B answers.
 * @param answers Map of question id to choice 'A' | 'B'.
 */
export function computeRiasecResult(answers: RiasecAnswers): RiasecResult {
  const scores: Record<RiaType, number> = {
    R: 0,
    I: 0,
    A: 0,
    S: 0,
    E: 0,
    C: 0,
  }

  Object.entries(answers).forEach(([idStr, choice]) => {
    if (!choice) return
    const id = Number(idStr)
    const letter = mapRiasecChoice(id, choice as AbChoice)
    if (!letter) return
    scores[letter] += 1
  })

  const sortedKeys = (Object.keys(scores) as RiaType[]).sort((a, b) => {
    return scores[b] - scores[a]
  })

  return {
    scores,
    top3: sortedKeys.slice(0, 3),
  }
}

/**
 * @description Compute planning maturity score and stage label from 5 Likert items.
 * @param likert Likert answers (1–5 per item).
 */
export function computePlanningResult(likert: PlanningLikertAnswers): PlanningResult {
  const totalScore = sumLikert(likert)
  let stageLabel = '初步觉醒期'
  if (totalScore >= 19) {
    stageLabel = '主动规划期'
  } else if (totalScore >= 11) {
    stageLabel = '探索尝试期'
  }
  return { totalScore, stageLabel }
}

/**
 * @description Convert a sortable multi-select state into an ordered label list.
 * Handles "other" options by appending filled text.
 * @param state Sorting question state.
 * @param maxItems Optional maximum number of items to return.
 */
function mapSortingStateToLabels(
  state: SortingQuestionState,
  maxItems?: number,
): string[] {
  if (!state) return []
  const map = new Map(state.options.map((o) => [o.id, o]))
  const result: string[] = []

  for (const id of state.selectedOrder) {
    const opt = map.get(id)
    if (!opt) continue
    let label = opt.label
    if (opt.isOther && opt.otherText && opt.otherText.trim().length > 0) {
      label = `${label}${opt.otherText.trim()}`
    }
    result.push(label)
    if (maxItems && result.length >= maxItems) break
  }

  return result
}

/**
 * @description Map English self-evaluation choice (A–D) to a full Chinese label.
 * @param value Four-choice letter.
 */
function mapEnglishLevelLabel(value: string | undefined): string | undefined {
  switch (value) {
    case 'A':
      return 'A. 对自己的英语水平很有信心，完全不是问题'
    case 'B':
      return 'B. 觉得自己的英语水平高于平均'
    case 'C':
      return 'C. 觉得自己的英语水平还需要加把劲'
    case 'D':
      return 'D. 觉得英语是自己的难关，需要付出很多努力'
    default:
      return undefined
  }
}

/**
 * @description Map AI impact choice (若存在) to a descriptive label。
 * 虽然当前问卷已删除 AI 题目，但保留映射以兼容旧数据。
 * @param value Four-choice letter.
 */
function mapAiImpactLabel(value: string | undefined): string | undefined {
  switch (value) {
    case 'A':
      return '会，我正在关注 AI 相关的专业或行业（如计算机、数据科学、AI 伦理等）'
    case 'B':
      return '可能会，我还没确定具体方向，但觉得应该避免被 AI 替代的领域'
    case 'C':
      return '可能不会，我有自己明确感兴趣的方向，和 AI 关系不大'
    case 'D':
      return '还没仔细想过这个问题'
    default:
      return undefined
  }
}

/**
 * @description Map AI usage choice (若存在) to a descriptive label。
 * @param value Four-choice letter.
 */
function mapAiUsageLabel(value: string | undefined): string | undefined {
  switch (value) {
    case 'A':
      return '经常用，我觉得 AI 很高效，能帮我节省时间'
    case 'B':
      return '偶尔用，在某些场景下会借助 AI（如翻译、查资料）'
    case 'C':
      return '尝试过，但不太依赖，更喜欢自己完成'
    case 'D':
      return '几乎没用过，不太了解'
    default:
      return undefined
  }
}

/**
 * @description Compute international mindset result:
 * regions / factors ordering, preferred majors, language, AI (若有) and enterprise visits.
 * @param answers International step raw answers.
 */
export function computeInternationalResult(
  answers: InternationalAnswers,
): InternationalResult {
  const regionOrder = mapSortingStateToLabels(answers.regions)
  const factorOrder = mapSortingStateToLabels(answers.factors)
  const enterpriseTop = mapSortingStateToLabels(answers.enterpriseVisits, 5)

  const preferredMajors =
    answers.preferredMajors?.filter((m) => m.trim().length > 0) ?? []

  let englishExamLabel: string | undefined
  if (answers.englishHasScore === true) {
    const score = answers.englishScore?.trim()
    if (answers.englishExamType === 'IELTS') {
      englishExamLabel = score ? `雅思 ${score}` : '已有雅思成绩'
    } else if (answers.englishExamType === 'TOEFL') {
      englishExamLabel = score ? `托福 ${score}` : '已有托福成绩'
    } else {
      englishExamLabel = score || '已有英语考试成绩'
    }
  } else if (answers.englishHasScore === false) {
    englishExamLabel = '暂无托福/雅思成绩'
  } else {
    englishExamLabel = undefined
  }

  const englishLevelLabel = mapEnglishLevelLabel(answers.englishSelfEval)
  const aiImpactLabel = mapAiImpactLabel(answers.aiImpact)
  const aiUsageLabel = mapAiUsageLabel(answers.aiUsage)

  return {
    regionOrder,
    factorOrder,
    preferredMajors,
    englishExamLabel,
    englishLevelLabel,
    aiImpactLabel,
    aiUsageLabel,
    enterpriseTop,
  }
}

/**
 * @description Check whether a sorting question has any selection.
 * @param state Sorting question state.
 */
export function hasAnySelection(state: SortingQuestionState): boolean {
  if (!state) return false
  if (state.selectedOrder && state.selectedOrder.length > 0) return true
  return state.options?.some((o) => o.selected) ?? false
}

/**
 * @description Validate planning step (Step 4) answers.
 * Requires:
 * - q1 answered;
 * - if q1 is C/D then q1Directions non-empty;
 * - all 5 Likert items answered (1–5);
 * - q4 answered;
 * - q5HasAction defined, and if true then q5Description non-empty.
 * @param answers Planning answers.
 */
export function isPlanningStepValid(answers: PlanningAnswers): boolean {
  if (!answers.q1) return false

  if ((answers.q1 === 'C' || answers.q1 === 'D') && !answers.q1Directions?.trim()) {
    return false
  }

  const likert = answers.likert || {}
  const likertKeys: (keyof PlanningLikertAnswers)[] = [
    'strengths',
    'careerInfo',
    'familyInfluence',
    'infoChannels',
    'flexibility',
  ]

  const allLikertFilled = likertKeys.every((k) => {
    const v = likert[k]
    return typeof v === 'number' && v >= 1 && v <= 5
  })
  if (!allLikertFilled) return false

  if (!answers.q4) return false

  if (answers.q5HasAction === undefined) return false
  if (answers.q5HasAction) {
    if (!answers.q5Description || !answers.q5Description.trim()) return false
  }

  return true
}

/**
 * @description Validate growth experience step (Step 5) answers.
 * Requires:
 * - abilityType & abilityKeywords;
 * - interestOriginType & interestName;
 * - valuesRanking 至少 1 个词;
 * - favoriteSubjects 至少 1 个学科。
 * @param answers Experience answers.
 */
export function isExperienceStepValid(answers: ExperienceAnswers): boolean {
  const hasText = (v?: string) => !!v && v.trim().length > 0
  const hasNonEmptyItem = (arr?: string[]) =>
    !!arr && arr.some((v) => v.trim().length > 0)

  if (!hasText(answers.abilityType)) return false
  if (!hasText(answers.abilityKeywords)) return false
  if (!hasText(answers.interestOriginType)) return false
  if (!hasText(answers.interestName)) return false
  if (!hasNonEmptyItem(answers.valuesRanking)) return false
  if (!hasNonEmptyItem(answers.favoriteSubjects)) return false

  return true
}

/**
 * @description Validate international mindset step (Step 6) answers（不含企业参访）。
 * Requires:
 * - regions 至少选择 1 项（包括“暂无倾向”也算）；
 * - factors 至少选择 1 项（包括“还没认真想过”也算）；
 * - hasPreferredMajors 已作答；若为 true，则至少填写 1 个专业名称；
 * - englishHasScore 已作答；若为 true，则需填写考试类型和成绩；
 * - englishSelfEval 已作答。
 * 企业参访项目在单独一步校验。
 * @param answers International answers.
 */
export function isInternationalStepValid(
  answers: InternationalAnswers,
): boolean {
  if (!answers) return false

  if (!hasAnySelection(answers.regions)) return false
  if (!hasAnySelection(answers.factors)) return false

  if (answers.hasPreferredMajors === undefined) return false
  if (answers.hasPreferredMajors) {
    const majors =
      answers.preferredMajors
        ?.map((m) => m.trim())
        .filter((m) => m.length > 0) ?? []
    if (majors.length === 0) return false
  }

  if (answers.englishHasScore === undefined) return false
  if (answers.englishHasScore) {
    if (!answers.englishExamType) return false
    if (!answers.englishScore || !answers.englishScore.trim()) return false
  }

  if (!answers.englishSelfEval) return false

  return true
}

/**
 * @description Validate enterprise visit step (Step 7) answers.
 * Requires:
 * - enterpriseVisits 至少选择 1 个项目（1–5 个并排序）。
 * @param answers International answers.
 */
export function isEnterpriseStepValid(answers: InternationalAnswers): boolean {
  if (!answers) return false
  return hasAnySelection(answers.enterpriseVisits)
}

/**
 * @description Aggregate full report data from individual step answers.
 * This helper is unused directly here but kept for potential future refactor.
 * @param mbtiAnswers MBTI answers.
 * @param riasecAnswers RIASEC answers.
 * @param planningAnswers Planning step answers.
 * @param experienceAnswers Experience answers.
 * @param internationalAnswers International answers.
 * @param studentName Optional student name.
 * @param studentId Optional student ID.
 */
export function buildReportData(
  mbtiAnswers: MbtiAnswers,
  riasecAnswers: RiasecAnswers,
  planningAnswers: PlanningAnswers,
  experienceAnswers: ExperienceAnswers,
  internationalAnswers: InternationalAnswers,
  studentName?: string,
  studentId?: string,
): ReportData {
  const mbti = computeMbtiResult(mbtiAnswers)
  const riasec = computeRiasecResult(riasecAnswers)
  const planning = computePlanningResult(planningAnswers.likert)
  const international = computeInternationalResult(internationalAnswers)

  return {
    mbti,
    riasec,
    planning,
    planningAnswers,
    experiences: experienceAnswers,
    international,
    studentName,
    studentId,
  }
}
