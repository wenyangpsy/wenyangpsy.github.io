/**
 * @file Step4Planning.tsx
 * @description Step 4 - Cognitive planning maturity: mixed question types including
 * single choice, conditional text, Likert matrix, team preference, and action check.
 */

import type { PlanningAnswers } from '../types'
import { useId } from 'react'

/**
 * @description Props for Step4Planning component.
 */
interface Step4PlanningProps {
  /** Current planning answers state. */
  answers: PlanningAnswers
  /** Change handler to update the planning answers. */
  onChange: (value: PlanningAnswers) => void
}

/**
 * @description Helper to update answers immutably.
 */
function updateAnswers(base: PlanningAnswers, patch: Partial<PlanningAnswers>): PlanningAnswers {
  return { ...base, ...patch, likert: { ...base.likert, ...(patch.likert ?? {}) } }
}

/**
 * @description Step 4 component: cognitive planning maturity questions.
 */
export function Step4Planning({ answers, onChange }: Step4PlanningProps) {
  const likertNameBase = useId()

  /**
   * @description Update a single Likert item score.
   */
  const setLikert = (key: keyof PlanningAnswers['likert'], value: number) => {
    onChange(updateAnswers(answers, { likert: { ...answers.likert, [key]: value } }))
  }

  /**
   * @description Handle change for Q1 single choice; reset directions when switching back to A/B.
   */
  const handleQ1Change = (value: 'A' | 'B' | 'C' | 'D') => {
    const resetDirections = value === 'A' || value === 'B'
    onChange(
      updateAnswers(answers, {
        q1: value,
        q1Directions: resetDirections ? '' : answers.q1Directions,
      }),
    )
  }

  /**
   * @description Handle toggle for Q5 action yes/no, clearing description when choosing "否".
   */
  const handleQ5Toggle = (hasAction: boolean) => {
    onChange(
      updateAnswers(answers, {
        q5HasAction: hasAction,
        q5Description: hasAction ? answers.q5Description : '',
      }),
    )
  }

  return (
    <section className="space-y-8 rounded-3xl bg-white px-6 py-6 shadow-md ring-1 ring-orange-100 md:px-8">
      {/* Page title */}
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-amber-900">四、我对未来的规划</h1>
        <p className="text-sm text-gray-700">
          这一部分想了解你目前对未来方向的思考状态，以及是否已经开始为理想中的自己做一些小尝试。
        </p>
      </div>

      {/* Q1 + Q2 */}
      <div className="space-y-4">
        <h2 className="text-base font-semibold text-amber-900">
          1. 当你考虑未来可能的职业或专业方向时，你通常处于以下哪种状态？（单选）
        </h2>
        <div className="space-y-2 text-sm text-gray-800">
          {[
            'A. 还没有具体的想法，感觉有点遥远。',
            'B. 有一些模糊的兴趣或向往的领域，但不确定具体是什么。',
            'C. 已经将兴趣与几个具体的职业或专业名称联系起来。',
            'D. 不仅有了具体方向，还开始思考需要为此做哪些准备。',
          ].map((label, idx) => {
            const value = String.fromCharCode(65 + idx) as 'A' | 'B' | 'C' | 'D'
            return (
              <label
                key={value}
                className="flex cursor-pointer items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 transition hover:border-orange-300"
              >
                <input
                  type="radio"
                  name="planning-q1"
                  className="mt-1 h-4 w-4 text-orange-500"
                  checked={answers.q1 === value}
                  onChange={() => handleQ1Change(value)}
                />
                <span>{label}</span>
              </label>
            )
          })}
        </div>

        {(answers.q1 === 'C' || answers.q1 === 'D') && (
          <div className="space-y-2 text-sm">
            <p className="font-medium text-amber-900">
              2. 如果选择 C 或 D，你可以简要写下 1–2 个你目前考虑过的方向吗？（如果选 A 或 B，请跳过）
            </p>
            <textarea
              value={answers.q1Directions ?? ''}
              onChange={(e) =>
                onChange(updateAnswers(answers, { q1Directions: e.target.value }))
              }
              rows={3}
              className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 text-sm text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
              placeholder="例如：心理学相关专业；数据分析相关工作等。"
            />
          </div>
        )}
      </div>

      {/* Q3 Likert matrix */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-amber-900">
          3. 你对以下陈述的认同程度如何？（1 = 非常不同意，5 = 非常同意）
        </h2>
        <div className="overflow-x-auto rounded-2xl border border-orange-100 bg-orange-50/40 p-3 text-sm">
          <table className="w-full text-center text-xs text-gray-700">
            <thead>
              <tr>
                <th className="w-1/2 py-2 text-left text-[13px] font-medium">陈述</th>
                {[1, 2, 3, 4, 5].map((v) => (
                  <th key={v} className="px-1 py-1 font-medium">
                    {v}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="align-middle">
              {[
                {
                  key: 'strengths' as const,
                  label: '我认真思考过我的优势（擅长什么）和想提升的方面。',
                },
                {
                  key: 'careerInfo' as const,
                  label:
                    '除了兴趣，我也了解某些职业的实际要求（如所需学历、技能）。',
                },
                {
                  key: 'familyInfluence' as const,
                  label: '我认为家庭的意见对我未来的选择有重要影响。',
                },
                {
                  key: 'infoChannels' as const,
                  label:
                    '我知道可以通过多种途径（如网络搜索、访谈从业者）了解职业信息。',
                },
                {
                  key: 'flexibility' as const,
                  label: '我觉得未来的计划可以根据实际情况和新发现灵活调整。',
                },
              ].map((row, rowIdx) => (
                <tr key={row.key} className={rowIdx % 2 === 0 ? 'bg-white/60' : ''}>
                  <td className="p-2 text-left text-[13px]">{row.label}</td>
                  {[1, 2, 3, 4, 5].map((v) => (
                    <td key={v} className="px-1 py-1">
                      <input
                        type="radio"
                        name={`${likertNameBase}-${row.key}`}
                        className="h-3.5 w-3.5 text-orange-500"
                        checked={answers.likert[row.key] === v}
                        onChange={() => setLikert(row.key, v)}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Q4 team preference */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-amber-900">
          4. 想象你需要和一位朋友组队完成一个重要的期末项目，你会更倾向于选择以下哪类朋友作为队友？（单选）
        </h2>
        <div className="grid gap-2 text-sm text-gray-800 md:grid-cols-2">
          {[
            'A. 兴趣相投型：他/她和我喜欢同样的话题，一起工作会很愉快。',
            'B. 能力互补型：他/她擅长我不太行的部分，能确保项目质量。',
            'C. 务实可靠型：他/她做事有条理、守时，能保证项目按时完成。',
            'D. 未决定/看具体情况：我还没有固定的偏好，会根据项目要求决定。',
          ].map((label, idx) => {
            const value = String.fromCharCode(65 + idx) as 'A' | 'B' | 'C' | 'D'
            return (
              <label
                key={value}
                className="flex cursor-pointer items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 transition hover:border-orange-300"
              >
                <input
                  type="radio"
                  name="planning-q4"
                  className="mt-1 h-4 w-4 text-orange-500"
                  checked={answers.q4 === value}
                  onChange={() => onChange(updateAnswers(answers, { q4: value }))}
                />
                <span>{label}</span>
              </label>
            )
          })}
        </div>
      </div>

      {/* Q5 action check */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-amber-900">
          5. 你是否已经为了自己理想中的未来而做出努力？
        </h2>
        <p className="text-sm text-gray-700">
          若是，请简要描述；若否，此题结束即可。这题没有对错，只是帮助我们了解你目前的行动状态。
        </p>
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-800">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
            <input
              type="radio"
              name="planning-q5"
              className="h-4 w-4 text-orange-500"
              checked={answers.q5HasAction === true}
              onChange={() => handleQ5Toggle(true)}
            />
            <span>是，我已经有（或正在计划）具体行动</span>
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5">
            <input
              type="radio"
              name="planning-q5"
              className="h-4 w-4 text-orange-500"
              checked={answers.q5HasAction === false}
              onChange={() => handleQ5Toggle(false)}
            />
            <span>否，还没有开始行动</span>
          </label>
        </div>

        {answers.q5HasAction && (
          <textarea
            value={answers.q5Description ?? ''}
            onChange={(e) =>
              onChange(updateAnswers(answers, { q5Description: e.target.value }))
            }
            rows={3}
            className="mt-2 w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 text-sm text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
            placeholder="例如：上网搜索某个职业的一天；和父母聊聊他们的工作；选修一门相关课程；参加一个相关社团等。"
          />
        )}
      </div>
    </section>
  )
}
