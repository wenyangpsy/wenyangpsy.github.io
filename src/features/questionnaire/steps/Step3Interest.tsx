/**
 * @file Step3Interest.tsx
 * @description Step 3 page for 18 Holland RIASEC interest questions (A/B).
 */

import type { AbChoice, AbQuestion } from '../types'
import { OptionCard } from '../components/OptionCard'

/**
 * @description Props for Step3Interest component.
 */
interface Step3InterestProps {
  /** Current RIASEC question. */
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
 * @description Clean question title for student-facing UI by removing internal annotations.
 * Removes patterns like (R–I)、（R–I）、以及诸如【第二对】等中/英文括号内的注释。
 * @param title Original question title
 * @returns Cleaned title string
 */
function cleanQuestionTitle(title: string): string {
  // Remove parentheses containing two letters with a dash (e.g. (R-I) or （R–I）)
  let t = title.replace(/[（(][A-Za-z][\-\–—][A-Za-z][)）]/g, '').trim()

  // Remove any bracketed annotations like 【...】, [...] or 「...」, 《...》
  t = t.replace(/(?:\[+[^\]]+\]+)|(?:【[^】]+】)|(?:「[^」]+」)|(?:《[^》]+》)/g, '').trim()

  // Remove standalone marker words like "第二对" if present
  t = t.replace(/第\s*二\s*对/g, '').trim()
  t = t.replace(/第二对/g, '').trim()

  // Collapse multiple spaces and trim
  return t.replace(/\s{2,}/g, ' ').trim()
}

/**
 * @description Renders one RIASEC A/B question and supportive description.
 */
export function Step3Interest({ question, index, total, currentChoice, onSelect }: Step3InterestProps) {
  return (
    <section className="space-y-4 rounded-2xl bg-white p-6 shadow-sm">
      <header className="space-y-1">
        <h2 className="text-lg font-semibold text-gray-900">三、兴趣维度（霍兰德 2026 职业类型）</h2>
        <p className="text-sm text-gray-700">
          探索完性格偏好，现在让我们来看看你对哪些类型的工作内容天生就更感兴趣。本部分基于经典的霍兰德职业兴趣理论，帮助你识别自己是“现实型”、“研究型”、“艺术型”、“社会型”、“企业型”还是“常规型”，或是哪几种类型的组合。
        </p>
        <p className="text-sm text-gray-700">
          重要提示：请想象自己正在完成这些任务，选择你通常更偏好或更可能享受的一个选项。这里依然没有对错之分。
        </p>
      </header>

      <div className="rounded-2xl bg-orange-50 px-4 py-3 text-sm text-orange-900">
        当前题目：第 {index + 1} 题 / 共 {total} 题。每题在 A、B 中二选一，未选择时无法进入下一题。
      </div>

      <div className="space-y-3">
        <p className="text-base font-medium text-gray-900">{cleanQuestionTitle(question.title)}</p>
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
