/**
 * @file LogoHeader.tsx
 * @description Floating Kunshan Kangqiao School logo badge shown at the bottom of the questionnaire view.
 */

import type { ReactNode } from 'react'

/**
 * @description Props for the LogoHeader component.
 * Kept for backward compatibility in case parent components pass extra content.
 */
interface LogoHeaderProps {
  /** Optional extra content (currently unused). */
  rightSlot?: ReactNode
}

/**
 * @description Bottom-of-screen logo badge with "留学辅导处" label.
 * Renders as a small floating pill above the bottom edge so it does not block main controls.
 */
export function LogoHeader(_: LogoHeaderProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 sm:justify-end">
      <div className="pointer-events-auto inline-flex items-center gap-3 rounded-full bg-white/95 px-4 py-2 shadow-md shadow-orange-100 ring-1 ring-orange-200">
        <img
          src="https://pub-cdn.sider.ai/u/U0AWHR58GRV/web-coder/6a3cd99c614ae8913902e9f6/resource/22b4893c-b797-405d-9eb3-79199165589f.png"
          alt="昆山康桥学校 Logo"
          className="h-8 w-auto object-contain"
        />
        <span className="text-sm font-medium text-gray-800">留学辅导处</span>
      </div>
    </div>
  )
}