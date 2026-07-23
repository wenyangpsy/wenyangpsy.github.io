/**
 * @file Step5Experience.tsx
 * @description Step 5 - Growth experiences and key events:
 * ability discovery, interest origin, value ranking, and favourite subjects.
 */

import type { ExperienceAnswers } from '../types'

/**
 * @description Props for Step5Experience component.
 */
interface Step5ExperienceProps {
  /** Current experience answers state. */
  answers: ExperienceAnswers
  /** Change handler to update the experience answers. */
  onChange: (value: ExperienceAnswers) => void
}

/**
 * @description Helper to immutably update answers.
 */
function updateAnswers(base: ExperienceAnswers, patch: Partial<ExperienceAnswers>): ExperienceAnswers {
  return { ...base, ...patch }
}

/**
 * @description All value keywords for Q3.
 */
const VALUE_KEYWORDS = [
  '公平',
  '责任',
  '善良',
  '独立',
  '诚实',
  '尊重',
  '勇气',
  '合作',
  '自由',
  '智慧',
  '坚持',
]

/**
 * @description Step 5 component implementation.
 */
export function Step5Experience({ answers, onChange }: Step5ExperienceProps) {
  const valuesRanking = answers.valuesRanking ?? []
  const favoriteSubjects = answers.favoriteSubjects ?? []

  /**
   * @description Toggle a single value keyword in ranking list (max 3, click order = ranking).
   */
  const toggleValueKeyword = (keyword: string) => {
    let next = [...valuesRanking]
    const idx = next.indexOf(keyword)
    if (idx !== -1) {
      next.splice(idx, 1)
    } else {
      if (next.length >= 3) {
        return
      }
      next.push(keyword)
    }
    onChange(updateAnswers(answers, { valuesRanking: next }))
  }

  /**
   * @description Update a favourite subject at given index, trimming trailing empties but keeping at least 1 input.
   */
  const updateSubjectAt = (index: number, value: string) => {
    const next = [...favoriteSubjects]
    next[index] = value
    const trimmed = next.filter((s, idx) => s.trim() !== '' || idx < 1)
    onChange(updateAnswers(answers, { favoriteSubjects: trimmed }))
  }

  return (
    <section className="space-y-8 rounded-3xl bg-white px-6 py-6 shadow-md ring-1 ring-orange-100 md:px-8">
      {/* Page title */}
      <div className="space-y-1">
        <h1 className="text-lg font-semibold text-amber-900">五、我的爱好和价值观</h1>
        <p className="text-sm text-gray-700">
          这一部分会通过几个小问题，帮助你回顾自己擅长什么、喜欢什么，以及你在乎的价值和学科。
        </p>
      </div>

      {/* Q1 能力的发现 */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-amber-900">1. 能力的发现</h2>
        <p className="text-sm text-gray-700">
          回想一次你成功完成某件事的经历，让你对自己的某种能力有了新的认识。
        </p>
        <div className="space-y-2 text-sm text-gray-800">
          {[
            '动手制作/修理类（如做模型、修东西、搭乐高、我的世界建房子）',
            '学术/思考类（如解出难题、完成研究项目、竞赛获奖）',
            '创意/表达类（如创作作品、写同人文、做视频、画图、设计皮肤）',
            '组织/协调类（如策划活动、带团队、在游戏里当团长/指挥）',
            '服务/助人类（如帮助他人解决问题、带新生、志愿服务）',
            '竞技/操作类（如体育比赛、舞蹈、游戏排位赛高段位、速通记录）',
          ].map((label) => (
            <label
              key={label}
              className="flex cursor-pointer items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 transition hover:border-orange-300"
            >
              <input
                type="radio"
                name="exp-ability-type"
                className="mt-1 h-4 w-4 text-orange-500"
                checked={answers.abilityType === label}
                onChange={() => onChange(updateAnswers(answers, { abilityType: label }))}
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <div className="space-y-1 text-sm">
          <p className="font-medium text-amber-900">1b. 请用几个关键词简单描述这件事：</p>
          <input
            type="text"
            value={answers.abilityKeywords ?? ''}
            onChange={(e) =>
              onChange(updateAnswers(answers, { abilityKeywords: e.target.value }))
            }
            className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 text-sm text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
            placeholder="例如：MC 建了一座城堡；校庆义卖；机器人比赛等。"
          />
        </div>
      </div>

      {/* Q2 兴趣的起点 */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-amber-900">2. 兴趣的起点</h2>
        <p className="text-sm text-gray-700">
          回忆一下，你某个持续至今的兴趣爱好或特别关注的话题，最初是怎样开始的。
        </p>
        <div className="space-y-2 text-sm text-gray-800">
          {[
            '偶然接触到（如刷视频看到、朋友拉着一起玩/看）',
            '受朋友或网友影响（被推荐、一起入坑）',
            '受家人影响（如家人带着玩、推荐）',
            '受老师或某次课堂启发（如一堂课、一次讲座）',
            '自己主动寻找并发现的（如上网搜索、看攻略、自己研究）',
            '其他',
          ].map((label) => (
            <label
              key={label}
              className="flex cursor-pointer items-start gap-3 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 transition hover:border-orange-300"
            >
              <input
                type="radio"
                name="exp-interest-origin"
                className="mt-1 h-4 w-4 text-orange-500"
                checked={answers.interestOriginType === label}
                onChange={() =>
                  onChange(updateAnswers(answers, { interestOriginType: label }))
                }
              />
              <span>{label}</span>
            </label>
          ))}
        </div>
        <div className="space-y-1 text-sm">
          <p className="font-medium text-amber-900">2b. 请写出这个兴趣的名称：</p>
          <input
            type="text"
            value={answers.interestName ?? ''}
            onChange={(e) => onChange(updateAnswers(answers, { interestName: e.target.value }))}
            className="w-full rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 text-sm text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
            placeholder="例如：篮球、做手账、编程等。"
          />
        </div>
      </div>

      {/* Q3 价值观排序 */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-amber-900">
          3. 价值观的印记（选择并排序）
        </h2>
        <p className="text-sm text-gray-700">
          你有没有思考过，什么对于你来说是“重要”的？请选出你最看重的三个东西，并给它们排序。
          （点击选择/取消，按点击顺序确定排序，最多 3 个）
        </p>
        <div className="flex flex-wrap gap-2 text-sm">
          {VALUE_KEYWORDS.map((keyword) => {
            const index = valuesRanking.indexOf(keyword)
            const selected = index !== -1
            const rankLabel = selected ? index + 1 : undefined
            return (
              <button
                key={keyword}
                type="button"
                onClick={() => toggleValueKeyword(keyword)}
                className={[
                  'inline-flex items-center gap-1 rounded-full border px-3 py-1 transition',
                  selected
                    ? 'border-orange-500 bg-orange-100 text-orange-800'
                    : 'border-orange-100 bg-orange-50 text-gray-700 hover:border-orange-300',
                ].join(' ')}
              >
                {selected && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-orange-500 text-xs font-semibold text-white">
                    {rankLabel}
                  </span>
                )}
                <span>{keyword}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Q4 最喜欢的学科排序 */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-amber-900">
          4. 请写出你最喜欢的学科并排序（最少写一个，最多写三个）
        </h2>
        <p className="text-sm text-gray-700">
          按照你目前的喜欢程度，从高到低填写 1–3 门学科。例如：语文、数学、历史、物理、艺术等。
        </p>
        <div className="space-y-2 text-sm">
          {[0, 1, 2].map((idx) => (
            <div key={idx} className="flex items-center gap-3">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-sm font-semibold text-orange-700">
                {idx + 1}
              </span>
              <input
                type="text"
                value={favoriteSubjects[idx] ?? ''}
                onChange={(e) => updateSubjectAt(idx, e.target.value)}
                className="flex-1 rounded-2xl border border-orange-100 bg-orange-50/40 px-3 py-2 text-sm text-gray-900 outline-none ring-orange-200 focus:border-orange-400 focus:ring-2"
                placeholder={idx === 0 ? '最喜欢的学科（必填）' : '可选填的学科'}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
