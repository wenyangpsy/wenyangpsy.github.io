/**
 * @file Step1Intro.tsx
 * @description Introductory guidance page for the questionnaire with warm gradient card, segmented content, and consent/start controls.
 */

import { useEffect, useState } from 'react'
import { Clock3, Monitor, Smile, Compass } from 'lucide-react'

/**
 * @description Props for Step1Intro component.
 */
interface Step1IntroProps {
  /** Whether the consent checkbox is currently checked. */
  agreed: boolean
  /** Callback to update consent state. */
  onChangeAgreed: (value: boolean) => void
  /** Student name text, collected before starting the questionnaire. */
  studentName: string
  /** Student ID text, collected before starting the questionnaire. */
  studentId: string
  /** Update handler for student name field. */
  onChangeStudentName: (value: string) => void
  /** Update handler for student ID field. */
  onChangeStudentId: (value: string) => void
  /** Callback when user clicks the primary "开始" button after consenting. */
  onStart?: () => void
}

/**
 * @description Intro page explaining purpose and usage of the questionnaire with enhanced layout and visuals.
 * This variant intentionally renders all text in the same style (no special highlighted spans for theory terms)
 * and ensures the consent label is long enough to stay on a single line where space allows.
 */
export function Step1Intro({
  agreed,
  onChangeAgreed,
  studentName,
  studentId,
  onChangeStudentName,
  onChangeStudentId,
  onStart,
}: Step1IntroProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setVisible(true)
  }, [])

  /**
   * @description Handle clicking the "开始" button, guarded by consent state.
   */
  const handleStartClick = () => {
    if (!agreed) return
    onStart?.()
  }

  const previewTags: { label: string; description: string }[] = [
    { label: '性格倾向', description: '你在日常生活中的性格特点和思考方式。' },
    { label: '职业兴趣', description: '你对哪些类型的活动或领域更感兴趣。' },
    { label: '认知与规划', description: '你目前对未来的思考状态以及初步的规划想法。' },
    { label: '成长经历', description: '那些塑造了你价值观、能力与偏好的关键事件与片段。' },
    { label: '国际视野', description: '你在国际学校环境下的体验、语言能力与对留学的思考。' },
    { label: '综合报告', description: '将多维度结果整合成清晰摘要，便于后续与老师深度对话。' },
  ]

  return (
    <section
      className={[
        'relative mx-auto w-full max-w-3xl rounded-3xl bg-white/70 px-6 py-7 shadow-xl ring-1 ring-white/60 backdrop-blur-md',
        'lg:px-10 lg:py-9',
        'transition-all duration-500',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
      ].join(' ')}
    >
      {/* Top-right compact progress hint bubble */}
      <div className="absolute right-5 top-5 flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-[11px] font-medium text-orange-700 shadow-sm">
        <span className="inline-flex h-2 w-2 rounded-full bg-orange-500" />
        <span>进度提示 · 第 1 步 / 共 7 步</span>
      </div>

      {/* Header with compass icon and main title */}
      <header className="mb-6 flex items-start gap-3">
        <div className="mt-1 flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-500 shadow-inner">
          <Compass className="h-6 w-6" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-amber-900">
            开启一场关于自我的探索之旅
          </h1>
          <div className="mt-2 h-1 w-24 origin-left rounded-full bg-gradient-to-r from-orange-400 to-amber-500" />
        </div>
      </header>

      {/* Main text content sections */}
      <div className="space-y-7 text-[15px] leading-relaxed text-gray-800">
        {/* Welcome & purpose - no special highlight spans */}
        <section className="space-y-2">
          <p className="indent-6">
            亲爱的同学，你好！欢迎你参加本次职业生涯探索问卷。这份问卷旨在帮助你开启一场关于自我的探索之旅，更好地了解自己的性格特点、兴趣方向以及对未来的初步想法。
          </p>
          <p className="indent-6">
            作为康桥的学生，你正站在一个思考未来的新起点。本次问卷有助于更了解自己，也将为后续你与老师进行一对一的生涯面谈提供有价值的参考，帮助你更清晰地思考高中及以后的发展方向。
          </p>
        </section>

        {/* How to answer */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold tracking-wide text-amber-900">作答小提示</h2>
          <ul className="space-y-2 text-sm">
            <li className="flex gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-xs font-semibold text-orange-700">
                ①
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Clock3 className="h-4 w-4 text-orange-500" aria-hidden="true" />
                  <p>全程预计用时约 25–30 分钟，建议在相对安静、不被打扰的环境中完成。</p>
                </div>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-xs font-semibold text-orange-700">
                ②
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Monitor className="h-4 w-4 text-orange-500" aria-hidden="true" />
                  <p>请优先使用电脑或平板设备作答，并尽量在同一次登录中完成问卷。</p>
                </div>
              </div>
            </li>
            <li className="flex gap-3">
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-xs font-semibold text-orange-700">
                ③
              </div>
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Smile className="h-4 w-4 text-orange-500" aria-hidden="true" />
                  <p>所有题目都没有“对”或“错”，只要根据你最真实、最常见的情况选择或填写即可。</p>
                </div>
              </div>
            </li>
          </ul>
        </section>

        {/* Questionnaire preview tags */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold tracking-wide text-amber-900">问卷内容预览</h2>
          <div className="flex flex-wrap gap-2">
            {previewTags.map((tag) => (
              <div
                key={tag.label}
                className="group cursor-default rounded-2xl bg-gradient-to-br from-orange-50 to-amber-50 px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm transition-transform duration-200 hover:scale-105"
                title={tag.description}
              >
                {tag.label}
              </div>
            ))}
          </div>
        </section>

        {/* Confidentiality and result summary note */}
        <section className="mt-1 rounded-2xl bg-orange-50/80 p-4 text-sm text-gray-800 shadow-inner">
          <div className="border-l-4 border-orange-300 pl-3">
            <p className="mb-1">
              你的所有回答将被 <span className="font-semibold text-orange-700">严格保密</span>，只用于你与教师之间的沟通与支持。
            </p>
            <p>
              完成问卷后，系统会为你生成一个结构化的 <span className="font-semibold text-orange-700">结果摘要</span>，帮助你更清晰地看到自己的多面可能，并为后续的师生对话做好准备。
            </p>
          </div>
        </section>
      </div>

      {/* Bottom consent and start button area */}
      <div className="mt-6 border-t border-orange-100 pt-4 space-y-3">
        {/* Basic student info fields */}
        <div className="grid gap-3 md:grid-cols-2">
          <div className="flex flex-col gap-1 text-sm">
            <label htmlFor="student-name" className="text-gray-800">
              姓名
            </label>
            <input
              id="student-name"
              type="text"
              value={studentName}
              onChange={(e) => onChangeStudentName(e.target.value)}
              className="h-9 rounded-full border border-orange-200 bg-white px-3 text-sm text-gray-900 shadow-inner focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
              placeholder="请输入你的姓名"
            />
          </div>
          <div className="flex flex-col gap-1 text-sm">
            <label htmlFor="student-id" className="text-gray-800">
              学号
            </label>
            <input
              id="student-id"
              type="text"
              value={studentId}
              onChange={(e) => onChangeStudentId(e.target.value)}
              className="h-9 rounded-full border border-orange-200 bg-white px-3 text-sm text-gray-900 shadow-inner focus:border-orange-400 focus:outline-none focus:ring-1 focus:ring-orange-400"
              placeholder="请输入你的学号"
            />
          </div>
        </div>

        {/* Custom circular checkbox with label on the left side - label widened to avoid wrapping */}
        <label
          htmlFor="intro-agree"
          className="flex cursor-pointer items-center gap-3 text-sm text-gray-900"
        >
          <span className="flex-1 text-sm text-gray-700 whitespace-nowrap">
            我已阅读以上说明，并愿意根据自己的真实想法完成本问卷。
          </span>
          <span className="flex items-center gap-2">
            <input
              id="intro-agree"
              type="checkbox"
              className="peer sr-only"
              checked={agreed}
              onChange={(e) => onChangeAgreed(e.target.checked)}
            />
            <span className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-orange-400 bg-white shadow-sm transition peer-checked:border-orange-500 peer-checked:bg-orange-500">
              <span className="text-xs font-semibold text-white opacity-0 transition peer-checked:opacity-100">
                ✓
              </span>
            </span>
          </span>
        </label>

        {/* Primary start button and helper text */}
        <div className="flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={handleStartClick}
            disabled={!agreed}
            className={[
              'inline-flex min-w-[160px] items-center justify-center rounded-full px-8 py-2.5 text-sm font-semibold transition',
              agreed
                ? 'bg-orange-400 text-amber-900 shadow-[0_6px_18px_rgba(249,115,22,0.12)] hover:bg-orange-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 focus-visible:ring-offset-2'
                : 'cursor-not-allowed bg-orange-100 text-orange-300',
            ].join(' ')}
          >
            开始
          </button>
          <p className="text-[11px] italic text-gray-500">预计用时 25–30 分钟，请安心作答。</p>
        </div>
      </div>
    </section>
  )
}