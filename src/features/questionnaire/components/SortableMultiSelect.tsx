/**
 * @file SortableMultiSelect.tsx
 * @description Multi-select component with optional ordering controls for step 6.
 */

import type { SortingOption, SortingQuestionState } from '../types'

/**
 * @description Props for SortableMultiSelect component.
 */
interface SortableMultiSelectProps {
  /** Question title text displayed above options. */
  title: string
  /** Helper description shown below title. */
  description?: string
  /** Current combined state including options and order. */
  state: SortingQuestionState
  /** Callback invoked with updated state when user changes selection or order. */
  onChange: (next: SortingQuestionState) => void
  /** Label for the "no clear tendency" or "not thought about" option id. */
  noneOptionId: string
}

/**
 * @description Sortable multi-select question with checkboxes and up/down ordering controls.
 */
export function SortableMultiSelect({
  title,
  description,
  state,
  onChange,
  noneOptionId,
}: SortableMultiSelectProps) {
  const handleToggle = (option: SortingOption) => {
    const options = state.options.map((opt) =>
      opt.id === option.id ? { ...opt, selected: !opt.selected } : opt,
    )

    let selectedOrder = [...state.selectedOrder]

    if (option.id === noneOptionId) {
      const noneSelected = !option.selected
      if (noneSelected) {
        // Selecting "none": clear all others and order.
        const nextOptions = options.map((opt) =>
          opt.id === noneOptionId ? { ...opt, selected: true } : { ...opt, selected: false },
        )
        onChange({ options: nextOptions, selectedOrder: [] })
        return
      }
      // Deselecting "none" only updates itself.
      onChange({ options, selectedOrder })
      return
    }

    // Toggling a normal option: ensure "none" is off.
    const cleanedOptions = options.map((opt) =>
      opt.id === noneOptionId ? { ...opt, selected: false } : opt,
    )

    const wasSelected = option.selected
    if (!wasSelected) {
      // Now selected: append to order if not present.
      if (!selectedOrder.includes(option.id)) {
        selectedOrder = [...selectedOrder, option.id]
      }
    } else {
      // Now unselected: remove from order.
      selectedOrder = selectedOrder.filter((id) => id !== option.id)
    }

    onChange({ options: cleanedOptions, selectedOrder })
  }

  const handleOtherTextChange = (option: SortingOption, text: string) => {
    const options = state.options.map((opt) =>
      opt.id === option.id ? { ...opt, otherText: text } : opt,
    )
    onChange({ options, selectedOrder: state.selectedOrder })
  }

  const handleMove = (id: string, direction: 'up' | 'down') => {
    const order = [...state.selectedOrder]
    const index = order.indexOf(id)
    if (index === -1) return

    if (direction === 'up' && index > 0) {
      ;[order[index - 1], order[index]] = [order[index], order[index - 1]]
    }
    if (direction === 'down' && index < order.length - 1) {
      ;[order[index + 1], order[index]] = [order[index], order[index + 1]]
    }
    onChange({ options: state.options, selectedOrder: order })
  }

  const selectedOptions = state.selectedOrder
    .map((id) => state.options.find((opt) => opt.id === id))
    .filter(Boolean) as SortingOption[]

  const noneOption = state.options.find((opt) => opt.id === noneOptionId)
  const showOrdering = selectedOptions.length >= 2 && !noneOption?.selected

  return (
    <section className="space-y-4 rounded-2xl bg-white p-4 shadow-sm">
      <div>
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        {description && <p className="mt-1 text-sm text-gray-600">{description}</p>}
      </div>

      <div className="space-y-2">
        {state.options.map((option) => (
          <div key={option.id} className="flex flex-col gap-1">
            <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-gray-200 bg-white px-3 py-2 text-sm hover:border-orange-300">
              <input
                type="checkbox"
                className="h-4 w-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                checked={option.selected}
                onChange={() => handleToggle(option)}
              />
              <span className="text-gray-900">{option.label}</span>
            </label>
            {option.isOther && option.selected && (
              <input
                type="text"
                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
                placeholder="请填写具体内容"
                value={option.otherText ?? ''}
                onChange={(e) => handleOtherTextChange(option, e.target.value)}
              />
            )}
          </div>
        ))}
      </div>

      {showOrdering && (
        <div className="mt-3 rounded-xl bg-orange-50 p-3">
          <p className="mb-2 text-sm font-medium text-orange-800">
            请按倾向程度排序（1 = 最倾向 / 最看重）：
          </p>
          <ol className="space-y-2 text-sm text-gray-900">
            {selectedOptions.map((opt, index) => (
              <li
                key={opt.id}
                className="flex items-center justify-between rounded-lg bg-white px-3 py-2 shadow-sm"
              >
                <span className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-xs font-semibold text-white">
                    {index + 1}
                  </span>
                  <span>{opt.isOther && opt.otherText ? `其他：${opt.otherText}` : opt.label}</span>
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleMove(opt.id, 'up')}
                    className="rounded-full border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:border-orange-400"
                    disabled={index === 0}
                  >
                    上移
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(opt.id, 'down')}
                    className="rounded-full border border-gray-300 px-2 py-1 text-xs text-gray-700 hover:border-orange-400"
                    disabled={index === selectedOptions.length - 1}
                  >
                    下移
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      )}
    </section>
  )
}