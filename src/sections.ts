export const site = 'https://spawnpointmaths.com/'
const sections = {
  home: [
    '',
    'SpawnPoint Maths',
    'SpawnPoint Maths offers free GCSE maths revision with daily practice, topic questions and past papers for your level. Created by Youssef Bentley.',
  ],
  scroll: [
    'scroll-revision/',
    'Scroll Revision – Personalised GCSE maths questions',
    'Revise GCSE maths anywhere. Answer short exam-style questions and get a personalised revision plan with topic support and written practice.',
  ],
  recall: [
    'scroll-revision/formula-recall/',
    'Formula Recall – GCSE maths revision',
    'Test Foundation and Higher GCSE maths facts and formulae with spaced recall, diagrams and quick questions.',
  ],
  plan: [
    'scroll-revision/plan/',
    'My revision plan – Scroll Revision',
    'Turn your Scroll Revision answers into personalised topic recommendations, exam questions and worked solutions.',
  ],
  connections: [
    'connections/',
    'Maths Connections – Daily maths challenge',
    'Spot four hidden maths connections in sixteen tiles. Play the daily Foundation and Higher puzzles, compare streaks and discover the maths behind each group.',
  ],
  gauntlet: [
    'gauntlet/',
    'Grade 9 Gauntlet – Daily maths challenge',
    '9 levels. 3 lives. Can you reach Grade 9? Try a free daily non-calculator GCSE maths challenge, compare results with friends and review worked solutions.',
  ],
  forge: [
    'equation-forge/',
    'Equation Forge – Daily maths challenge',
    'Can you turn a story into an equation? Try the free daily GCSE maths challenge, with hints and worked solutions.',
  ],
  websites: [
    'recommended-websites/',
    'Recommended websites for GCSE and iGCSE Maths',
    'Find free maths revision websites for topic booklets, daily practice, past papers, worked answers and challenging questions with video explanations.',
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

// Shared by the browser loader and the static-page preload generator.
const activities = {
  dashboard: 'Learning',
  scroll: 'ScrollRevision',
  recall: 'ScrollRevision',
  plan: 'RevisionPlan',
  connections: 'Connections',
  gauntlet: 'Gauntlet',
  forge: 'EquationForge',
  websites: 'Websites',
  topics: 'Topics',
  search: 'Topics',
  topic: 'TopicPage',
  question: 'TopicQuestion',
  exam: 'Papers',
  random: 'RandomExam',
  daily: 'Daily',
  diagnostic: 'Quiz',
  boundaries: 'Boundaries',
  spicy: 'Spicy',
} as const satisfies Record<Exclude<Section, 'home'> | 'topic' | 'question', string>

export function activityFor(key: string) {
  return Object.hasOwn(activities, key) ? activities[key as keyof typeof activities] : undefined
}

export function href(section: Section) {
  return './' + sections[section][0]
}

export type Page = { key: string; path: string; title: string; description: string }
export const sectionPages = Object.entries(sections).map(([key, [path, title, description]]) => ({
  key, path, title, description,
}))

export function metadata(page: Page) {
  const home = page.key === 'home'
  const game = page.key === 'forge' || page.key === 'gauntlet' || page.key === 'connections'
  const title = page.title + (home ? '' : ' | SpawnPoint Maths')
  const url = site + page.path
  const shareTitle = home ? 'SpawnPoint Maths | Free GCSE Maths revision' : title
  const shareDescription = home
    ? 'Try Scroll Revision, get a personalised revision plan, take on daily maths challenges and practise with past papers and worked solutions.'
    : page.description
  const image = site + (game ? page.path.slice(0, -1) + '-share.png' : 'spawnpoint-maths-share.jpg')
  const imageAlt = game
    ? title
    : 'SpawnPoint Maths – Free GCSE Maths revision with personalised practice, daily maths challenges, past papers and solutions.'
  return {
    title,
    url,
    resource: page.key.startsWith('topic/') || game || page.key === 'scroll' || page.key === 'recall'
      ? JSON.stringify({
          '@context': 'https://schema.org',
          '@type': game ? ['Game', 'LearningResource'] : 'LearningResource',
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
      'og:title': shareTitle,
      'og:description': shareDescription,
      'og:image': image,
      'og:image:type': game ? 'image/png' : 'image/jpeg',
      'og:image:alt': imageAlt,
      'twitter:title': shareTitle,
      'twitter:description': shareDescription,
      'twitter:image': image,
      'twitter:image:alt': imageAlt,
    },
  }
}
