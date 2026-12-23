import { genieTopics, gradeLabel } from './maths-genie.ts'
import { igcseTopics } from './igcse-topics.ts'
import { topicExercises } from './topic-exercises.ts'

export const site = 'https://spawnpointmaths.com/'
const sections = {
  home: [
    '',
    'SpawnPoint Maths',
    'SpawnPoint Maths offers free GCSE maths revision with daily practice, topic questions and past papers for your level. Created by Youssef Bentley.',
  ],
  topics: [
    'topics/',
    'GCSE Maths topics',
    'Browse GCSE and Edexcel iGCSE Maths A by grade. Find prerequisites, Maths Genie resources, Edexcel questions with worked solutions and suggested next steps.',
  ],
  dashboard: [
    'dashboard/',
    'Dashboard',
    'Choose a GCSE maths revision activity for your practice level.',
  ],
  daily: [
    'daily-warm-up/',
    'Daily warm-up',
    'Find today’s Corbettmaths 5-a-day GCSE maths worksheet and solutions, or choose a different date and practice level.',
  ],
  boundaries: [
    'grade-boundaries/',
    'Grade boundary explorer',
    'Calculate a GCSE Maths grade across a full set of papers and compare historical Edexcel, AQA and Edexcel iGCSE Maths A boundaries by tier and series.',
  ],
  exam: [
    'past-papers/',
    'GCSE and IGCSE Maths past papers',
    'Find GCSE and IGCSE maths past papers, mark schemes and available model answers by exam board, tier, year and paper.',
  ],
  random: [
    'random-exam-questions/',
    'Random exam questions',
    'Try a random Edexcel GCSE maths question at your chosen grade and check your answer.',
  ],
  spicy: [
    'spicy-questions/',
    'Spicy Questions',
    'Challenge yourself with 1st Class Maths Spicy Questions and video solutions for GCSE maths.',
  ],
  diagnostic: [
    'find-your-level/',
    'Find your level',
    'Try a free GCSE maths diagnostic and get a suggested starting level and topics to revisit.',
  ],
  search: [
    'search/',
    'Search topics',
    'Search GCSE maths topics by skill, grade or Maths Genie topic code.',
  ],
}

export type Section = keyof typeof sections
export function href(section: Section) {
  return './' + sections[section][0]
}

function slug(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

// Keep these paths stable when the directory is edited. Disambiguate shared titles.
const topicPaths = new Map(
  genieTopics.map(({ code, title, grade }) => {
    const suffix = ['2.12', '4.19', '5.2', '7.3'].includes(code) ? '-grade-' + grade : ''
    return [code, 'topics/' + slug(title) + suffix + '/']
  }),
)

for (const { code, title, grade } of igcseTopics) {
  const repeated = igcseTopics.some((t) => t.code !== code && t.title === title)
  const suffix = repeated ? '-grade-' + grade : ''
  topicPaths.set(code, 'topics/igcse/' + slug(title) + suffix + '/')
}

export function topicHref(code: string, index = 0) {
  const name = index > 0 && genieTopics.find((t) => t.code === code)?.booklets[index]?.name
  return './' + topicPaths.get(code) + (name ? '?booklet=' + slug(name) : '')
}

export type Page = { key: string; path: string; title: string; description: string }
export const pages: Page[] = [
  ...Object.entries(sections).map(([key, [path, title, description]]) => ({
    key,
    path,
    title,
    description,
  })),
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
      genieTopics.find((t) => t.code === q.topic)!.title +
      '.',
  })),
]

export const byKey = new Map(pages.map((page) => [page.key, page]))
export const byPath = new Map(pages.map((page) => [page.path, page]))

export function bookletNumber(key: string, name: string | null) {
  if (!name || !key.startsWith('topic/')) return
  const topic = genieTopics.find((t) => 'topic/' + t.code === key)
  const index = topic?.booklets.findIndex((b) => b.name && slug(b.name) === name) ?? -1
  if (index > 0) return String(index + 1)
}

export function metadata(page: Page) {
  const home = page.key === 'home'
  const title = page.title + (home ? '' : ' | SpawnPoint Maths')
  const url = site + page.path
  return {
    title,
    url,
    resource: page.key.startsWith('topic/')
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'LearningResource',
          name: page.title,
          url,
          description: page.description,
          inLanguage: 'en-GB',
          educationalLevel: page.path.startsWith('topics/igcse/') ? 'International GCSE' : 'GCSE',
          isAccessibleForFree: true,
          isPartOf: { '@id': site + '#website' },
          creator: { '@id': 'https://youssefmaths.com/#person' },
        }).replaceAll('<', '\\u003c')
      : '',
    tags: {
      description: page.description,
      'og:url': url,
      'og:title': home ? "Don't know where to begin?" : title,
      'og:description': home ? 'Start here.' : page.description,
      'twitter:title': home ? "Don't know where to begin?" : title,
      'twitter:description': home ? 'Start here.' : page.description,
    },
  }
}
