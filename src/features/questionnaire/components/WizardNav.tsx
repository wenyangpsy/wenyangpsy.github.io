/**
 * @file WizardNav.tsx
 * @description Bottom navigation bar with previous/next actions for the wizard.
 */

interface WizardNavProps {
  /** Whether previous button is enabled. */
  canGoBack: boolean
  /** Whether next button is enabled. */
  canGoNext: boolean
  /** Callback for back action. */
  onBack: () => void
  /** Callback for next action. */
  onNext: () => void
  /** Text label for the next button. */
  nextLabel?: string
  /** Text label for the back button. */
  backLabel?: string
}

/**
 * @description Sticky bottom navigation with configurable previous and main action buttons.
 */
export function WizardNav({ canGoBack, canGoNext, onBack, onNext, nextLabel, backLabel }: WizardNavProps) {
  return (
    <div className="sticky bottom-0 mt-8 border-t bg-white/95 px-4 py-3">
      <div className="mx-auto flex max-w-3xl items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={!canGoBack}
          className="rounded-full border border-gray-300 px-5 py-2.5 text-base font-medium text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:border-gray-200 disabled:text-gray-400"
        >
          {backLabel ?? '上一步'}
        </button>
        <button
          type="button"
          onClick={onNext}
          disabled={!canGoNext}
          className="rounded-full bg-orange-500 px-8 py-2.5 text-base font-semibold text-white shadow-sm transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:bg-orange-200"
        >
          {nextLabel ?? '下一步'}
        </button>
      </div>
    </div>
  )
}
