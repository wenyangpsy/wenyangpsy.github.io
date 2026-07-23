/**
 * @file Step6GlobalMindset.tsx
 * @description Step 6/7 - International vision, language, preferred majors and enterprise visit preferences.
 * Used in two modes:
 * - intlOnly: 留学地区 + 择校因素 + 心仪专业 + 语言；
 * - enterpriseOnly: 企业参访活动调查单独成页。
 */

import type { InternationalAnswers, SortingQuestionState } from '../types'

/**
 * @description 企业参访项目简介映射表。
 * key 为项目 id，对应选项的简要介绍。
 */
const ENTERPRISE_DESCRIPTIONS: Record<string, string> = {
  proj1: '参观芯片实训中心，动手组装 AI 语音助手套件，了解芯片设计与半导体产业。',
  proj2: '组装无人机、模拟飞行与实飞，参观航空展厅，了解无人机行业应用。',
  proj3: '登上功勋测量船，学习水手结、弃船逃生、旗语等，制作船模。',
  proj4: '学习品牌营销、色彩搭配与视觉陈列，制作时尚拼贴画，体验视觉营销。',
  proj5: '科普大脑发育，参观 CT/MRI/脑电图室，了解脑机接口与 SEEG 手术。',
  proj6: '模拟分诊、问诊与检验解读，实战 CPR 和包扎，体验医生工作场景。',
  proj7: '走进两大车企生产车间，观摩冲压、焊接、总装及智能化生产线。',
  proj8: '参观国家级检测中心与生产车间，DIY 无酒精饮品，体验技术与文化融合。',
  proj9: '参观智能化乳品车间与面点透明工厂，亲手 DIY 面点。',
  proj10: '走进阿里园区，参加“百年阿里”培训，体验 AIGC 工具与企业文化。',
  proj11: '参观校史馆、国家重点实验室与机器人中心，感受名校学术氛围。',
  proj12: '参观江南造船厂与宝钢热轧车间，制作船模，体验大国重工。',
  proj13: '听 AI 行业报告，使用英伟达工具实操，并参访 AI 创新企业。',
}

/**
 * @description Mode for Step6GlobalMindset rendering.
 * - intlOnly: only international mindset (regions, factors, majors, language)
 * - enterpriseOnly: only enterprise visits block
 * - full: keep all sections
 */
type GlobalMindsetMode = 'intlOnly' | 'enterpriseOnly' | 'full'

/**
 * @description Props for Step6GlobalMindset component.
 */
interface Step6GlobalMindsetProps {
  /** Current international answers state. */
  answers: InternationalAnswers
  /** Change handler to update the international answers. */
  onChange: (value: InternationalAnswers) => void
  /** Render mode: intlOnly (step 6) or enterpriseOnly (step 7) or full. */
  mode?: GlobalMindsetMode
}

/**
 * @description Helper to immutably update answers.
 */
function updateAnswers(
  base: InternationalAnswers,
  patch: Partial<InternationalAnswers>,
): InternationalAnswers {
  return {
    ...base,
    ...patch,
    regions: patch.regions ?? base.regions,
    factors: patch.factors ?? base.factors,
    enterpriseVisits: patch.enterpriseVisits ?? base.enterpriseVisits,
  }
}

/**
 * @description Toggle or select an option in a sorting question, enforcing max selection size.
 */
function toggleSortingOption(
  state: SortingQuestionState,
  optionId: string,
  maxSelected: number,
): SortingQuestionState {
  const options = state.options.map((opt) => ({ ...opt }))
  const target = options.find((o) => o.id === optionId)
  if (!target) return state

  const selectedOrder = [...state.selectedOrder]

  if (target.isNone) {
    // 选择“暂无/还没认真想过”时，清空其他选择，仅保留此项
    options.forEach((o) => {
      o.selected = o.id === optionId
    })
    return { options, selectedOrder: [optionId] }
  }

  // 若当前已有 isNone 项被选中，则先清空
  const noneIds = options.filter((o) => o.isNone && o.selected).map((o) => o.id)
  if (noneIds.length > 0 && !target.selected) {
    noneIds.forEach((id) => {
      const idx = selectedOrder.indexOf(id)
      if (idx !== -1) selectedOrder.splice(idx, 1)
    })
    options.forEach((o) => {
      if (o.isNone) o.selected = false
    })
  }

  if (target.selected) {
    target.selected = false
    const idx = selectedOrder.indexOf(optionId)
    if (idx !== -1) selectedOrder.splice(idx, 1)
  } else {
    if (selectedOrder.length >= maxSelected) {
      // 超出最大可选数量时，不再新增
      return state
    }
    target.selected = true
    selectedOrder.push(optionId)
  }

  return { options, selectedOrder }
}

/**
 * @description Update "other" text for an option.
 */
function updateOtherText(
  state: SortingQuestionState,
  optionId: string,
  text: string,
): SortingQuestionState {
  const options = state.options.map((opt) =>
    opt.id === optionId ? { ...opt, otherText: text } : { ...opt },
  )
  return { ...state, options }
}

/**
 * @description Rendering helper for sorting question.
 */
function SortingQuestionBlock(props: {
  title: string
  description: string
  state: SortingQuestionState
  maxSelected: number
  onChange: (next: SortingQuestionState) => void
  /** 可选的额外简介映射（仅企业参访项目使用）。key 为 optionId。 */
  extraDescriptions?: Record<string, string>
}) {
  const { title, description, state, maxSelected, onChange, extraDescriptions } = props

  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-amber-900">{title}</h3>
      <p className="text-xs text-gray-700">{description}</p>
      <div className="space-y-1 text-sm text-gray-800">
        {state.options.map((opt) => {
          const index = state.selectedOrder.indexOf(opt.id)
          const selected = opt.selected
          const badge = index !== -1 ? index + 1 : undefined
          const extraDesc = extraDescriptions?.[opt.id]
          return (
            <div
              key={opt.id}
              className={[
                'flex flex-col gap-1 rounded-2xl border px-3 py-2 text-xs transition',
                selected
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-orange-100 bg-orange-50/40 hover:border-orange-300',
              ].join(' ')}
            >
              <button
                type="button"
                className="flex items-center justify-between gap-2 text-left"
                onClick={() => onChange(toggleSortingOption(state, opt.id, maxSelected))}
              >
                <span className="flex items-center gap-2">
                  {selected && (
                    <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-[11px] font-semibold text-white">
                      {badge}
                    </span>
                  )}
                  <span>{opt.label}</span>
                </span>
                <span
                  className={[
                    'h-4 w-4 rounded-full border',
                    selected
                      ? 'border-orange-500 bg-orange-500'
                      : 'border-orange-200 bg-white',
                  ].join(' ')}
                />
              </button>
              {extraDesc && (
                <p className="mt-0.5 text-[11px] leading-snug text-gray-600">{extraDesc}</p>
              )}
              {opt.isOther && selected && (
                <input
                  type="text"
                  value={opt.otherText ?? ''}
                  onChange={(e) => onChange(updateOtherText(state, opt.id, e.target.value))}
                  className="mt-1 w-full rounded-full border border-orange-100 bg-white px-3 py-1 text-xs text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
                  placeholder="请简单填写“其他”选项的内容"
                />
              )}
            </div>
          )
        })}
      </div>
      <p className="text-[11px] text-gray-500">
        提示：最多可选择 {maxSelected} 项。再次点击同一行可取消选择。
      </p>
    </div>
  )
}

/**
 * @description Step 6/7 main component.
 */
export function Step6GlobalMindset({
  answers,
  onChange,
  mode = 'full',
}: Step6GlobalMindsetProps) {
  const setRegions = (state: SortingQuestionState) => {
    onChange(updateAnswers(answers, { regions: state }))
  }
  const setFactors = (state: SortingQuestionState) => {
    onChange(updateAnswers(answers, { factors: state }))
  }
  const setEnterprise = (state: SortingQuestionState) => {
    onChange(updateAnswers(answers, { enterpriseVisits: state }))
  }

  const handlePreferredToggle = (has: boolean) => {
    onChange(
      updateAnswers(answers, {
        hasPreferredMajors: has,
        preferredMajors: has ? answers.preferredMajors : [],
      }),
    )
  }

  const updatePreferredMajorAt = (index: number, value: string) => {
    const list = [...answers.preferredMajors]
    list[index] = value
    const trimmed = list.filter((s, idx) => s.trim() !== '' || idx < 1)
    onChange(updateAnswers(answers, { preferredMajors: trimmed }))
  }

  const isEnterpriseOnly = mode === 'enterpriseOnly'
  const showIntlBlocks = !isEnterpriseOnly
  const showEnterpriseBlock = mode !== 'intlOnly'

  return (
    <section className="space-y-8 rounded-3xl bg-white px-6 py-6 shadow-md ring-1 ring-orange-100 md:px-8">
      {/* Page title */}
      <div className="space-y-1">
        {isEnterpriseOnly ? (
          <h1 className="text-lg font-semibold text-amber-900">七、企业参访活动调查</h1>
        ) : (
          <>
            <h1 className="text-lg font-semibold text-amber-900">六、国际视野</h1>
            <p className="text-sm text-gray-700">
              这一部分会了解你对留学地区、择校因素、大学专业和语言的真实想法。
            </p>
          </>
        )}
      </div>

      {showIntlBlocks && (
        <>
          {/* 留学地区 & 择校因素排序 */}
          <div className="space-y-6">
            <h2 className="text-base font-semibold text-amber-900">
              一、留学地区与国家偏好
            </h2>
            <SortingQuestionBlock
              title="1. 你目前对大学阶段留学目的地的大致倾向是什么？"
              description="多选排序题。请选择你有倾向的地区，最多 3 个，并按倾向程度排序（1 为最倾向）。若选“目前还没有明确的倾向”则可不再选择其他项。"
              state={answers.regions}
              maxSelected={3}
              onChange={setRegions}
            />

            <h2 className="text-base font-semibold text-amber-900">二、择校看重因素</h2>
            <SortingQuestionBlock
              title="2. 你选择留学目的地时，最看重的因素是什么？"
              description="多选排序题。请选择你认为重要的因素，最多 3 个，并按重要程度排序。若选“还没认真想过这个问题”则可不再选择其他项。"
              state={answers.factors}
              maxSelected={3}
              onChange={setFactors}
            />
          </div>

          {/* 心仪专业 */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-amber-900">三、心仪的大学专业</h2>
            <p className="text-sm text-gray-700">
              3. 你有无心仪的大学专业？可以选择“暂无”，有的话最多写三个并排序。
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-gray-800">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
                <input
                  type="radio"
                  name="intl-major"
                  className="h-4 w-4 text-orange-500"
                  checked={answers.hasPreferredMajors === false}
                  onChange={() => handlePreferredToggle(false)}
                />
                <span>暂无特别心仪的专业方向</span>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
                <input
                  type="radio"
                  name="intl-major"
                  className="h-4 w-4 text-orange-500"
                  checked={answers.hasPreferredMajors === true}
                  onChange={() => handlePreferredToggle(true)}
                />
                <span>有一些大致感兴趣的专业</span>
              </label>
            </div>
            {answers.hasPreferredMajors && (
              <div className="mt-2 space-y-2 text-sm">
                {[0, 1, 2].map((idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-orange-700">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={answers.preferredMajors[idx] ?? ''}
                      onChange={(e) => updatePreferredMajorAt(idx, e.target.value)}
                      className="flex-1 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 text-sm text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
                      placeholder={idx === 0 ? '最心仪的专业（必填）' : '可选填的专业'}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* 语言部分 */}
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-amber-900">四、语言</h2>
            <div className="space-y-2 text-sm text-gray-800">
              <p>4. 请问你是否已经有托福或雅思分数？</p>
              <div className="flex flex-wrap items-center gap-4">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
                  <input
                    type="radio"
                    name="intl-english-score"
                    className="h-4 w-4 text-orange-500"
                    checked={answers.englishHasScore === false}
                    onChange={() =>
                      onChange(updateAnswers(answers, { englishHasScore: false }))
                    }
                  />
                  <span>暂无托福/雅思分数</span>
                </label>
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
                  <input
                    type="radio"
                    name="intl-english-score"
                    className="h-4 w-4 text-orange-500"
                    checked={answers.englishHasScore === true}
                    onChange={() =>
                      onChange(updateAnswers(answers, { englishHasScore: true }))
                    }
                  />
                  <span>已有托福或雅思成绩</span>
                </label>
              </div>

              {answers.englishHasScore && (
                <div className="mt-2 space-y-2 text-sm">
                  <div className="flex flex-wrap items-center gap-4">
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
                      <input
                        type="radio"
                        name="intl-english-exam-type"
                        className="h-4 w-4 text-orange-500"
                        checked={answers.englishExamType === 'IELTS'}
                        onChange={() =>
                          onChange(
                            updateAnswers(answers, { englishExamType: 'IELTS' }),
                          )
                        }
                      />
                      <span>雅思</span>
                    </label>
                    <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
                      <input
                        type="radio"
                        name="intl-english-exam-type"
                        className="h-4 w-4 text-orange-500"
                        checked={answers.englishExamType === 'TOEFL'}
                        onChange={() =>
                          onChange(
                            updateAnswers(answers, { englishExamType: 'TOEFL' }),
                          )
                        }
                      />
                      <span>托福</span>
                    </label>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm">成绩：</span>
                    <input
                      type="text"
                      value={answers.englishScore ?? ''}
                      onChange={(e) =>
                        onChange(
                          updateAnswers(answers, { englishScore: e.target.value }),
                        )
                      }
                      className="w-32 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-1.5 text-sm text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
                      placeholder="例如：100 / 7.5"
                    />
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm text-gray-800">
              <p>5. 简单评价一下自己的英语水平：</p>
              {[
                'A. 对自己的英语水平很有信心，完全不是问题',
                'B. 觉得自己的英语水平高于平均',
                'C. 觉得自己的英语水平还需要加把劲',
                'D. 觉得英语是自己的难关，需要付出很多努力',
              ].map((label, idx) => {
                const value = String.fromCharCode(65 + idx) as 'A' | 'B' | 'C' | 'D'
                return (
                  <label
                    key={value}
                    className="flex cursor-pointer items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 transition hover:border-orange-300"
                  >
                    <input
                      type="radio"
                      name="intl-english-level"
                      className="mt-1 h-4 w-4 text-orange-500"
                      checked={answers.englishSelfEval === value}
                      onChange={() =>
                        onChange(updateAnswers(answers, { englishSelfEval: value }))
                      }
                    />
                    <span>{label}</span>
                  </label>
                )
              })}
            </div>
          </div>
        </>
      )}

      {showEnterpriseBlock && (
        <div className="space-y-4">
          {!isEnterpriseOnly && (
            <h2 className="text-base font-semibold text-amber-900">
              七、企业参访活动调查
            </h2>
          )}
          <p className="text-sm text-gray-700">
            最后一个问题，如果有机会参加以下项目，你更愿意参加哪个？最少选择一项，最多选择五项，并按偏好排序（1
            为最想参加）。每个项目下方都有简要介绍，供你参考。
          </p>
          <SortingQuestionBlock
            title="企业参访项目列表"
            description="点击项目即可选择/取消，按选择顺序形成 1–5 名偏好排序。"
            state={answers.enterpriseVisits}
            maxSelected={5}
            onChange={setEnterprise}
            extraDescriptions={ENTERPRISE_DESCRIPTIONS}
          />
        </div>
      )}
    </section>
  )
}
