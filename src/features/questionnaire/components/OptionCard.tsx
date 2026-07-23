/**
 * @file OptionCard.tsx
 * @description Reusable card-style option components for single and dual choice questions.
 */

import type { ReactNode } from 'react'

/**
 * @description Props for a selectable option card.
 */
interface OptionCardProps {
  /** Whether the card is currently selected. */
  selected: boolean
  /** Callback when user clicks the card. */
  onClick: () => void
  /** Main label content. */
  children: ReactNode
}

/**
 * @description Rounded, accessible card used for answer options.
 */
export function OptionCard({ selected, onClick, children }: OptionCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-start gap-3 rounded-2xl border px-4 py-3 text-left text-base shadow-sm transition
      ${selected ? 'border-orange-500 bg-white ring-2 ring-orange-200' : 'border-gray-200 bg-white hover:border-orange-300 hover:shadow-md'}`}
    >
      <div
        className={`mt-1 h-4 w-4 flex-shrink-0 rounded-full border-2 ${
          selected ? 'border-orange-500 bg-orange-500' : 'border-gray-300 bg-white'
        }`}
      />
      <div className="flex-1 text-gray-900">{children}</div>
    </button>
  )
}

/**
 * @description Props for a four-choice pill-style radio button.
 */
interface PillOptionProps {
  /** Display label text. */
  label: string
  /** Selected state. */
  selected: boolean
  /** Callback on click. */
  onClick: () => void
}

/**
 * @description Compact pill-shaped radio button for A/B/C/D choices.
 */
export function PillOption({ label, selected, onClick }: PillOptionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[44px] rounded-full border px-4 py-2 text-sm font-medium transition
      ${selected ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-300 bg-white text-gray-800 hover:border-orange-300'}`}
    >
      {label}
    </button>
  )
}