import { providerHomepage, resources } from './resources.ts'
import { pmt } from './model-answers.ts'

type Destination = (typeof resources)[number]['type']
type Category = 'Topic questions' | 'Daily practice' | 'Past papers' | 'Worked solutions'
  | 'Videos' | 'Challenges' | 'Exam boards' | 'iGCSE'
type Website = {
  provider: string
  destination: Destination
  action: string
  course: string
  description: string
  categories: Category[]
  shortcuts?: [Destination, string][]
  icon: 'book' | 'calendar' | 'paper' | 'pen' | 'flame' | 'calculator' | 'ruler'
  tone: number
}

// Editorial order. Pull URLs and review status from the same registry as the activities.
const directory: Website[] = [
  {
    provider: 'Maths Genie', destination: 'booklets', action: 'GCSE topics',
    course: 'GCSE grades 1–9 · Edexcel iGCSE A', icon: 'book', tone: 0,
    description: 'Choose a topic at your grade, try a booklet of exam questions, then compare your method with the worked solutions.',
    categories: ['Topic questions', 'Worked solutions', 'Past papers', 'iGCSE'],
    shortcuts: [['international-booklets', 'iGCSE topics'], ['paper-index', 'Edexcel papers']],
  },
  {
    provider: 'Corbettmaths', destination: 'daily', action: 'Open 5-a-day',
    course: 'GCSE · Foundation to Higher Plus', icon: 'calendar', tone: 1,
    description: 'Start with five short questions at your level. Check the answers afterwards and pick one skill to revisit tomorrow.',
    categories: ['Daily practice'],
  },
  {
    provider: 'Pearson Edexcel', destination: 'papers', action: 'Find Edexcel papers',
    course: 'GCSE 1MA1 · International GCSE 4MA1', icon: 'paper', tone: 2,
    description: 'Use the official paper finder to practise a full exam under timed conditions. Check the paper code before opening its mark scheme.',
    categories: ['Past papers', 'Exam boards', 'iGCSE'],
  },
  {
    provider: pmt, destination: 'paper-index', action: 'Explore past papers',
    course: 'GCSE · Edexcel iGCSE A', icon: 'pen', tone: 3,
    description: 'Find papers by board and tier. Where model answers are available, follow the working to see how a solution fits together.',
    categories: ['Past papers', 'Worked solutions', 'iGCSE'],
  },
  {
    provider: '1st Class Maths', destination: 'challenge', action: 'Try Spicy Questions',
    course: 'GCSE Higher · Stretch and challenge', icon: 'flame', tone: 3,
    description: 'Tackle a particularly difficult problem that combines several skills. Try it on paper before watching the matching video solution.',
    categories: ['Challenges', 'Videos', 'Worked solutions'],
  },
  {
    provider: 'AQA', destination: 'papers', action: 'Find AQA papers',
    course: 'GCSE 8300 · Foundation and Higher', icon: 'calculator', tone: 1,
    description: 'Choose an exam series and tier in AQA’s assessment resources. Use the matching mark scheme to check where you earned marks.',
    categories: ['Past papers', 'Exam boards'],
  },
  {
    provider: 'OCR', destination: 'papers', action: 'Find OCR papers',
    course: 'GCSE J560 · Foundation and Higher', icon: 'ruler', tone: 0,
    description: 'Practise with official OCR papers and mark schemes. For a non-calculator paper, choose 02 for Foundation or 05 for Higher.',
    categories: ['Past papers', 'Exam boards'],
  },
]

export const websites = directory.flatMap((entry) => {
  const urlFor = (type: Destination) =>
    resources.find((r) => r.provider === entry.provider && r.type === type)?.url
  const url = urlFor(entry.destination)
  if (!url || (entry.destination === 'daily' && !urlFor('terms'))) return []
  const shortcuts = entry.shortcuts?.flatMap(([type, label]) => {
    const target = urlFor(type)
    return target ? [{ label, url: target }] : []
  })
  return [{ ...entry, url, homepage: providerHomepage(entry.provider, url), shortcuts }]
})

export const categories = [...new Set(websites.flatMap((entry) => entry.categories))]
export function websitesFor(category: string) {
  return websites.filter((entry) => !category || entry.categories.some((c) => c === category))
}
