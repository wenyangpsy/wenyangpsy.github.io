/**
 * @file Home.tsx
 * @description Entry page for the CareerQuest 2026 questionnaire. Renders the main wizard.
 */

import { QuestionnaireWizard } from '../features/questionnaire/QuestionnaireWizard'

/**
 * @description Home page component that mounts the questionnaire wizard.
 */
export default function HomePage() {
  return <QuestionnaireWizard />
}