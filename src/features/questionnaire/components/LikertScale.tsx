/**
 * @file LikertScale.tsx
 * @description 5-point Likert scale row component for the planning step.
 */

interface LikertScaleRowProps {
  /** Statement label shown in the first column. */
  label: string
  /** Current numeric value (1–5) or undefined if not selected. */
  value?: number
  /** Change handler called with the selected value. */
  onChange: (value: number) => void
}

/**
 * @description Single table row representing one Likert-scale statement.
 */
export function LikertScaleRow({ label, value, onChange }: LikertScaleRowProps) {
  return (
    <tr className="border-b last:border-b-0">
      <td className="px-3 py-3 text-left text-sm text-gray-900">{label}</td>
      {[1, 2, 3, 4, 5].map((score) => (
        <td key={score} className="px-2 py-3 text-center">
          <button
            type="button"
            onClick={() => onChange(score)}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-full border text-sm font-medium transition
            ${
              value === score
                ? 'border-orange-500 bg-orange-500 text-white'
                : 'border-gray-300 bg-white text-gray-700 hover:border-orange-300'
            }`}
            aria-label={`${score} 分`}
          >
            {score}
          </button>
        </td>
      ))}
    </tr>
  )
}

/**
 * @description Header row for the Likert table.
 */
export function LikertScaleHeader() {
  return (
    <thead className="bg-orange-50">
      <tr>
        <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700">陈述</th>
        <th className="px-2 py-2 text-center text-xs font-semibold text-gray-700">1<br />非常不同意</th>
        <th className="px-2 py-2 text-center text-xs font-semibold text-gray-700">2</th>
        <th className="px-2 py-2 text-center text-xs font-semibold text-gray-700">3</th>
        <th className="px-2 py-2 text-center text-xs font-semibold text-gray-700">4</th>
        <th className="px-2 py-2 text-center text-xs font-semibold text-gray-700">5<br />非常同意</th>
      </tr>
    </thead>
  )
}