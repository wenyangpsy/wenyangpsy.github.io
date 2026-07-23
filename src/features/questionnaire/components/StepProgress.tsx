/**
 * @file StepProgress.tsx
 * @description Visual step indicator and progress bar for the wizard.
 */

interface StepProgressProps {
  /** Current main step index (1-based). */
  currentStep: number
  /** Total number of main steps. */
  totalSteps: number
}

/**
 * @description Displays current step text and a linear progress bar.
 */
export function StepProgress({ currentStep, totalSteps }: StepProgressProps) {
  const ratio = Math.min(currentStep / totalSteps, 1)
  const percentage = `${Math.round(ratio * 100)}%`

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-end gap-2 text-sm text-gray-700">
        <span>
          第 <span className="font-semibold text-orange-600">{currentStep}</span> 步 / 共{' '}
          <span className="font-semibold">{totalSteps}</span> 步
        </span>
      </div>
      <div className="h-2 w-40 rounded-full bg-orange-100">
        <div
          className="h-2 rounded-full bg-orange-500 transition-all"
          style={{ width: percentage }}
        />
      </div>
    </div>
  )
}