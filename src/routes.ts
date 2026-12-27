import { gcseByCode, genieTopics, gradeLabel } from './maths-genie.ts'
import { igcseTopics } from './igcse-topics.ts'
import { topicExercises } from './topic-exercises.ts'
import { sectionPages, type Page } from './sections.ts'
import { topicPaths } from './topic-links.ts'

export { topicByCode, internationalByCode, internationalFor } from './igcse-topics.ts'
export { metadata, site, type Page } from './sections.ts'
export { topicHref, bookletNumber } from './topic-links.ts'

export const pages: Page[] = [
  ...sectionPages,
  ...genieTopics.map(({ code, title, grade, lesson }) => ({
    key: 'topic/' + code,
    path: topicPaths.get(code)!,
    title: title + ' – GCSE Maths ' + gradeLabel(grade),
    description:
      'Revise ' +
      title +
      ' (' +
      gradeLabel(grade) +
      ') with ' +
      (lesson ? 'a Maths Genie lesson' : 'Maths Genie questions and solutions') +
      ', Edexcel past questions, prerequisite skills and what to learn next.',
  })),
  ...igcseTopics.map(({ code, title, grade }) => ({
    key: 'topic/' + code,
    path: topicPaths.get(code)!,
    title: title + ' – Edexcel iGCSE Maths A ' + gradeLabel(grade),
    description: 'Revise ' + title + ' for Edexcel International GCSE Maths A with Maths Genie exam questions, solutions and suggested next steps.',
  })),
  ...topicExercises.map((q) => ({
    key: 'question/' + q.id,
    path: 'past-papers/edexcel/' + q.id + '/',
    title: 'Edexcel ' + q.session + ' Paper ' + q.paper + ' Question ' + q.number,
    description:
      'Open the original Edexcel GCSE maths question and follow the worked solution for ' +
      gcseByCode.get(q.topic)!.title +
      '.',
  })),
]

export const byKey = new Map(pages.map((page) => [page.key, page]))
export const byPath = new Map(pages.map((page) => [page.path, page]))
