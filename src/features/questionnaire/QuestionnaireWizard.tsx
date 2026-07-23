/**
 * @file QuestionnaireWizard.tsx
 * @description Main wizard container orchestrating all steps, state, and scoring.
 */

import { useMemo, useState } from 'react'
import { LogoHeader } from './components/LogoHeader'
import { StepProgress } from './components/StepProgress'
import { WizardNav } from './components/WizardNav'
import { MBTI_QUESTIONS, RIASEC_QUESTIONS } from './questionnaireData'
import {
  computeInternationalResult,
  computeMbtiResult,
  computePlanningResult,
  computeRiasecResult,
  hasAnySelection,
  isEnterpriseStepValid,
  isExperienceStepValid,
  isInternationalStepValid,
  isPlanningStepValid,
} from './scoring'
import type {
  AbChoice,
  ExperienceAnswers,
  InternationalAnswers,
  MbtiAnswers,
  PlanningAnswers,
  ReportData,
  RiasecAnswers,
  SortingQuestionState,
} from './types'
import { Step1Intro } from './steps/Step1Intro'
import { Step2Personality } from './steps/Step2Personality'
import { Step3Interest } from './steps/Step3Interest'
import { Step4Planning } from './steps/Step4Planning'
import { Step5Experience } from './steps/Step5Experience'
import { Step6GlobalMindset } from './steps/Step6GlobalMindset'
import { Step7Report } from './steps/Step7Report'

/**
 * @description Total number of wizard steps, including intro and final report.
 * 1: Intro
 * 2: MBTI
 * 3: RIASEC
 * 4: Planning
 * 5: Experience
 * 6: International mindset (地区/因素/专业/语言)
 * 7: Enterprise visits
 * 8: Final report
 */
const TOTAL_STEPS = 8
const CONTENT_STEPS = TOTAL_STEPS - 2

/**
 * @description Create an empty sorting question state with base options.
 */
function createInitialSortingState(
  optionDefs: { id: string; label: string; isNone?: boolean; isOther?: boolean }[],
): SortingQuestionState {
  return {
    options: optionDefs.map((o) => ({
      id: o.id,
      label: o.label,
      selected: false,
      isNone: o.isNone,
      isOther: o.isOther,
      otherText: '',
    })),
    selectedOrder: [],
  }
}

/**
 * @description Main questionnaire wizard component with navigation, state, and report generation.
 */
export function QuestionnaireWizard() {
  const [currentStep, setCurrentStep] = useState<number>(1)

  const [introAgreed, setIntroAgreed] = useState<boolean>(false)
  const [studentName, setStudentName] = useState<string>('')
  const [studentId, setStudentId] = useState<string>('')

  const [mbtiAnswers, setMbtiAnswers] = useState<MbtiAnswers>({})
  const [mbtiIndex, setMbtiIndex] = useState<number>(0)

  const [riasecAnswers, setRiasecAnswers] = useState<RiasecAnswers>({})
  const [riasecIndex, setRiasecIndex] = useState<number>(0)

  const [planningAnswers, setPlanningAnswers] = useState<PlanningAnswers>({
    likert: {},
  })

  const [experienceAnswers, setExperienceAnswers] = useState<ExperienceAnswers>({})

  const [internationalAnswers, setInternationalAnswers] =
    useState<InternationalAnswers>(() => ({
      regions: createInitialSortingState([
        { id: 'us', label: '美国' },
        { id: 'uk', label: '英国' },
        { id: 'ca', label: '加拿大' },
        { id: 'anz', label: '澳大利亚/新西兰' },
        { id: 'eu', label: '欧洲其他国家（如瑞士、荷兰、德国等）' },
        { id: 'asia', label: '亚洲国家和地区（如新加坡、日本、中国香港等）' },
        { id: 'none', label: '目前还没有明确的倾向', isNone: true },
        { id: 'other', label: '其他（请填写）：', isOther: true },
      ]),
      factors: createInitialSortingState([
        { id: 'ranking', label: '教育质量和大学排名' },
        { id: 'major', label: '专业优势和学术资源' },
        { id: 'opportunity', label: '未来的就业和移民机会' },
        { id: 'culture', label: '文化氛围和生活环境' },
        { id: 'safety', label: '安全性和对国际学生的友好程度' },
        { id: 'family', label: '家庭已有资源或亲属在那边' },
        { id: 'parentSuggestion', label: '家长的建议倾向' },
        { id: 'noThinking', label: '还没认真想过这个问题', isNone: true },
        { id: 'other', label: '其他（请填写）：', isOther: true },
      ]),
      hasPreferredMajors: undefined,
      preferredMajors: [],
      englishHasScore: undefined,
      englishExamType: undefined,
      englishScore: '',
      englishSelfEval: undefined,
      aiImpact: undefined,
      aiUsage: undefined,
      enterpriseVisits: createInitialSortingState([
        { id: 'proj1', label: '上海大学科技园“大国匠芯”芯片制造' },
        { id: 'proj2', label: '上海无人机飞行实操' },
        { id: 'proj3', label: '远望1号远洋船舶实训' },
        { id: 'proj4', label: 'VIA-HUB时尚视觉营销管理' },
        { id: 'proj5', label: '德济医院脑科神经专题' },
        { id: 'proj6', label: '德济医院医学专题' },
        { id: 'proj7', label: '大众&通用“探秘汽车之心”' },
        { id: 'proj8', label: '神仙酒庄古法酿造创意工坊' },
        { id: 'proj9', label: '光明乳业&巴比食品创意厨房' },
        { id: 'proj10', label: '阿里巴巴名企文化体验' },
        { id: 'proj11', label: '浙江大学名校与重点实验室体验' },
        { id: 'proj12', label: '宝钢&江南造船“大国重工”' },
        { id: 'proj13', label: '上海人工智能创新实践' },
      ]),
    }))

  /**
   * @description Update MBTI answer for current question and auto-advance to next question/step.
   */
  const handleMbtiSelect = (choice: AbChoice) => {
    const currentQuestion = MBTI_QUESTIONS[mbtiIndex]
    setMbtiAnswers((prev) => ({ ...prev, [currentQuestion.id]: choice }))

    // Auto-advance to next question or next step with a short delay for visual feedback.
    if (mbtiIndex < MBTI_QUESTIONS.length - 1) {
      setTimeout(() => {
        setMbtiIndex((idx) => (idx < MBTI_QUESTIONS.length - 1 ? idx + 1 : idx))
      }, 150)
    } else {
      setTimeout(() => {
        setCurrentStep(3)
      }, 200)
    }
  }

  /**
   * @description Update RIASEC answer for a given question and auto-advance to next question/step.
   */
  const handleRiasecSelect = (id: number, choice: AbChoice) => {
    setRiasecAnswers((prev) => ({ ...prev, [id]: choice }))

    // Auto-advance to next interest question or to the next step after a short delay.
    if (riasecIndex < RIASEC_QUESTIONS.length - 1) {
      setTimeout(() => {
        setRiasecIndex((idx) => (idx < RIASEC_QUESTIONS.length - 1 ? idx + 1 : idx))
      }, 150)
    } else {
      setTimeout(() => {
        setCurrentStep(4)
      }, 200)
    }
  }

  /**
   * @description Whether the current step can navigate to next step/question.
   */
  const canGoNext = useMemo(() => {
    if (currentStep === 1) {
      return introAgreed
    }
    if (currentStep === 2) {
      const q = MBTI_QUESTIONS[mbtiIndex]
      return !!mbtiAnswers[q.id]
    }
    if (currentStep === 3) {
      const q = RIASEC_QUESTIONS[riasecIndex]
      return !!riasecAnswers[q.id]
    }
    if (currentStep === 4) {
      return isPlanningStepValid(planningAnswers)
    }
    if (currentStep === 5) {
      return isExperienceStepValid(experienceAnswers)
    }
    if (currentStep === 6) {
      return isInternationalStepValid(internationalAnswers)
    }
    if (currentStep === 7) {
      return isEnterpriseStepValid(internationalAnswers)
    }
    if (currentStep === TOTAL_STEPS) {
      return false
    }
    return false
  }, [
    currentStep,
    introAgreed,
    mbtiIndex,
    mbtiAnswers,
    riasecIndex,
    riasecAnswers,
    planningAnswers,
    experienceAnswers,
    internationalAnswers,
  ])

  /**
   * @description Whether user can go back from current step.
   */
  const canGoBack = currentStep > 1

  /**
   * @description Handler for clicking "下一步" (or "查看我的报告").
   */
  const handleNext = () => {
    if (!canGoNext) return

    if (currentStep === 1) {
      setCurrentStep(2)
      return
    }
    if (currentStep === 2) {
      if (mbtiIndex < MBTI_QUESTIONS.length - 1) {
        setMbtiIndex((idx) => idx + 1)
      } else {
        setCurrentStep(3)
      }
      return
    }
    if (currentStep === 3) {
      if (riasecIndex < RIASEC_QUESTIONS.length - 1) {
        setRiasecIndex((idx) => idx + 1)
      } else {
        setCurrentStep(4)
      }
      return
    }
    if (currentStep === 4) {
      setCurrentStep(5)
      return
    }
    if (currentStep === 5) {
      setCurrentStep(6)
      return
    }
    if (currentStep === 6) {
      setCurrentStep(7)
      return
    }
    if (currentStep === 7) {
      setCurrentStep(8)
    }
  }

  /**
   * @description Handler for clicking "上一步".
   */
  const handleBack = () => {
    if (!canGoBack) return

    if (currentStep === 2) {
      if (mbtiIndex > 0) {
        setMbtiIndex((idx) => idx - 1)
      } else {
        setCurrentStep(1)
      }
      return
    }
    if (currentStep === 3) {
      if (riasecIndex > 0) {
        setRiasecIndex((idx) => idx - 1)
      } else {
        setCurrentStep(2)
        setMbtiIndex(MBTI_QUESTIONS.length - 1)
      }
      return
    }
    if (currentStep === 4) {
      setCurrentStep(3)
      setRiasecIndex(RIASEC_QUESTIONS.length - 1)
      return
    }
    if (currentStep === 5) {
      setCurrentStep(4)
      return
    }
    if (currentStep === 6) {
      setCurrentStep(5)
      return
    }
    if (currentStep === 7) {
      setCurrentStep(6)
      return
    }
    if (currentStep === 8) {
      setCurrentStep(7)
    }
  }

  /**
   * @description Pre-compute whether sorting questions have any selections for subtle UI hints.
   */
  const regionsSelected = hasAnySelection(internationalAnswers.regions)
  const factorsSelected = hasAnySelection(internationalAnswers.factors)

  /**
   * @description Aggregate report data for final step, recomputed whenever underlying answers change.
   */
  const reportData: ReportData = useMemo(() => {
    const mbti = computeMbtiResult(mbtiAnswers)
    const riasec = computeRiasecResult(riasecAnswers)
    const planning = computePlanningResult(planningAnswers.likert)
    const international = computeInternationalResult(internationalAnswers)

    return {
      mbti,
      riasec,
      planning,
      planningAnswers,
      experiences: experienceAnswers,
      international,
      studentName,
      studentId,
    }
  }, [
    mbtiAnswers,
    riasecAnswers,
    planningAnswers,
    experienceAnswers,
    internationalAnswers,
    studentName,
    studentId,
  ])

  /**
   * @description Jump back from report step to a previous step for editing.
   * @param step Target step index.
   */
  const handleEditStepFromReport = (step: number) => {
    if (step >= 1 && step <= TOTAL_STEPS - 1) {
      setCurrentStep(step)
    }
  }

  const nextLabel =
    currentStep === 1
      ? '开始'
      : currentStep === 7
      ? '查看我的报告'
      : currentStep === 2 || currentStep === 3
      ? '下一题'
      : '下一步'

  const isIntro = currentStep === 1
  const isReport = currentStep === TOTAL_STEPS
  const showStepProgress = !isIntro && !isReport

  // 将答题页视作 1–CONTENT_STEPS 步（不含首页与结果页）
  const contentStepIndex = Math.min(
    Math.max(currentStep - 1, 1),
    CONTENT_STEPS,
  )

  return (
    <div
      className={
        isIntro
          ? 'relative min-h-screen overflow-hidden bg-gradient-to-b from-[#FFEBD5] via-[#FFE1CC] to-[#FFF4E8]'
          : 'min-h-screen bg-orange-50'
      }
    >
      {/* Soft geometric background accents for the intro page */}
      {isIntro && (
        <>
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full border border-orange-100/70 bg-orange-50/20" />
          <div className="pointer-events-none absolute -left-28 top-1/3 h-72 w-72 rounded-[999px] border border-orange-100/60" />
          <div className="pointer-events-none absolute -bottom-32 right-6 h-56 w-56 rotate-6 rounded-[40%] bg-gradient-to-tr from-orange-100/40 via-transparent to-transparent" />
        </>
      )}

      {/* Header 不再放进度条，仅保留 Logo 区域 */}
      <LogoHeader />

      <main className="mx-auto flex max-w-3xl flex-col px-4 pb-24 pt-6">
        {/* 新的进度提示，仅在步骤 2–7 显示 */}
        {showStepProgress && (
          <div className="mb-4 flex justify-end">
            <StepProgress currentStep={contentStepIndex} totalSteps={CONTENT_STEPS} />
          </div>
        )}

        {currentStep === 1 && (
          <Step1Intro
            agreed={introAgreed}
            onChangeAgreed={setIntroAgreed}
            studentName={studentName}
            studentId={studentId}
            onChangeStudentName={setStudentName}
            onChangeStudentId={setStudentId}
            onStart={() => setCurrentStep(2)}
          />
        )}

        {currentStep === 2 && (
          <Step2Personality
            question={MBTI_QUESTIONS[mbtiIndex]}
            index={mbtiIndex}
            total={MBTI_QUESTIONS.length}
            currentChoice={mbtiAnswers[MBTI_QUESTIONS[mbtiIndex].id]}
            onSelect={handleMbtiSelect}
          />
        )}

        {currentStep === 3 && (
          <Step3Interest
            question={RIASEC_QUESTIONS[riasecIndex]}
            index={riasecIndex}
            total={RIASEC_QUESTIONS.length}
            currentChoice={riasecAnswers[RIASEC_QUESTIONS[riasecIndex].id]}
            onSelect={(choice) =>
              handleRiasecSelect(RIASEC_QUESTIONS[riasecIndex].id, choice)
            }
          />
        )}

        {currentStep === 4 && (
          <Step4Planning answers={planningAnswers} onChange={setPlanningAnswers} />
        )}

        {currentStep === 5 && (
          <Step5Experience
            answers={experienceAnswers}
            onChange={setExperienceAnswers}
          />
        )}

        {/* Step 6：国际视野（地区/因素/专业/语言） */}
        {currentStep === 6 && (
          <Step6GlobalMindset
            answers={internationalAnswers}
            onChange={setInternationalAnswers}
            mode="intlOnly"
          />
        )}

        {/* Step 7：企业参访活动调查 */}
        {currentStep === 7 && (
          <Step6GlobalMindset
            answers={internationalAnswers}
            onChange={setInternationalAnswers}
            mode="enterpriseOnly"
          />
        )}

        {/* Step 8：结果报告 */}
        {currentStep === 8 && (
          <Step7Report report={reportData} onEditStep={handleEditStepFromReport} />
        )}

        {!isReport && (
          <WizardNav
            canGoBack={canGoBack}
            canGoNext={canGoNext}
            onBack={handleBack}
            onNext={handleNext}
            nextLabel={nextLabel}
            backLabel={currentStep === 2 ? '上一题' : '上一步'}
          />
        )}

        {currentStep === 6 && (
          <p className="mt-2 text-xs text-gray-500">
            已选择留学地区：
            {regionsSelected ? '是' : '尚未选择'}；已选择择校因素：
            {factorsSelected ? '是' : '尚未选择'}。
          </p>
        )}
      </main>
    </div>
  )
}
