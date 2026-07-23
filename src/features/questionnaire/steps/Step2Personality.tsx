/**
 * @file Step2Personality.tsx
 * @description Step 2 page for 12 MBTI-style personality questions (A/B).
 */

import type { AbChoice, AbQuestion } from '../types'
import { OptionCard } from '../components/OptionCard'

/**
 * @description Props for Step2Personality component.
 */
interface Step2PersonalityProps {
  /** Current question data. */
  question: AbQuestion
  /** Index of current question (0-based). */
  index: number
  /** Total question count. */
  total: number
  /** Currently selected choice for this question, if any. */
  currentChoice?: AbChoice
  /** Handler to set choice for this question. */
  onSelect: (choice: AbChoice) => void
}

/**
 * @description Renders one MBTI question with A/B options and basic guidance.
 */
export function Step2Personality({
  question,
  index,
  total,
  currentChoice,
  onSelect,
}: Step2PersonalityProps) {
  return (
    <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <header className="space-y-1">
        <h2 className="text-lg font-semibold text-gray-900">二、性格维度</h2>
        <p className="text-sm text-gray-700">
          在以下场景中，请思考你最自然、最真实的反应。这里没有标准答案，目的只是为了帮你了解自己在不同情况下的行为偏好。就像习惯用左手或右手一样，每种偏好都有其独特价值。
        </p>
        <p className="text-sm text-gray-700">请放松心情，根据你的实际情况作答。</p>
      </header>

      <div className="rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-900">
        当前题目：第 {index + 1} 题 / 共 {total} 题。请选择更符合你的选项后，再点击页面底部“下一步”。
      </div>

      <div className="space-y-3">
        <p className="text-base font-medium text-gray-900">{question.title}</p>
        <div className="space-y-3">
          <OptionCard selected={currentChoice === 'A'} onClick={() => onSelect('A')}>
            {question.optionA}
          </OptionCard>
          <OptionCard selected={currentChoice === 'B'} onClick={() => onSelect('B')}>
            {question.optionB}
          </OptionCard>
        </div>
      </div>
    </section>
  )
}