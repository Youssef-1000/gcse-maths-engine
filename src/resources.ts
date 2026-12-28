import { genieIndex, pmtIndex, pmt } from './model-answers.ts'

export const igcseDirectory = 'https://mathsgenie.co.uk/igcse/maths/edexcel/worksheets'

// Third-party destinations only. A link stays hidden until a successful check is reviewed.
export type Board = 'AQA' | 'Pearson Edexcel' | 'OCR'
type Resource = {
  title: string
  provider: string
  url: string
  topic: string
  difficulty: string
  type: 'daily' | 'booklets' | 'international-booklets' | 'challenge' | 'papers' | 'terms' | 'paper-index'
  attribution: string
  terms: string
  expectedTitle: RegExp
  verified: string | null
}

const corbett = 'Free, non-commercial signposting only. No copying, hosting or embedding.'
const linkOnly = 'Link to the provider only. Their own terms apply.'
const papers = 'Link to public papers only. No hosting or embedding. Some sessions require school access.'

export const registry: Resource[] = [
  {
    title: '5-a-day GCSE',
    provider: 'Corbettmaths',
    url: 'https://corbettmaths.com/5-a-day/gcse/',
    topic: 'Mixed',
    difficulty: 'All levels',
    type: 'daily',
    attribution: 'Corbettmaths',
    terms: corbett,
    expectedTitle: /5-a-day.*GCSE/i,
    verified: '2026-12-14',
  },
  {
    title: 'Terms and Conditions',
    provider: 'Corbettmaths',
    url: 'https://corbettmaths.com/2018/05/17/terms-and-conditions/',
    topic: 'Resource use',
    difficulty: 'All levels',
    type: 'terms',
    attribution: 'Corbettmaths',
    terms: corbett,
    expectedTitle: /Terms and Conditions.*Corbettmaths/i,
    verified: '2026-12-14',
  },
  {
    title: 'GCSE exam questions and solutions by grade',
    provider: 'Maths Genie',
    url: 'https://old.mathsgenie.co.uk/gcse.php',
    topic: 'All topics',
    difficulty: 'Grades 1–9',
    type: 'booklets',
    attribution: 'Maths Genie',
    terms: linkOnly,
    expectedTitle: /Maths Genie/i,
    verified: '2026-12-14',
  },
  {
    title: 'Edexcel iGCSE Maths A exam questions and solutions by grade',
    provider: 'Maths Genie',
    url: igcseDirectory,
    topic: 'All topics',
    difficulty: 'Grades 1–9',
    type: 'international-booklets',
    attribution: 'Maths Genie',
    terms: linkOnly,
    expectedTitle: /Edexcel IGCSE Maths Exam Booklets.*MathsGenie/i,
    verified: '2026-12-23',
  },
  {
    title: 'Edexcel GCSE past papers and worked answers',
    provider: 'Maths Genie',
    url: genieIndex,
    topic: 'Past papers',
    difficulty: 'Both tiers',
    type: 'paper-index',
    attribution: 'Maths Genie',
    terms: papers,
    expectedTitle: /Maths Genie/i,
    verified: '2026-12-27',
  },
  {
    title: 'GCSE and IGCSE past papers and model answers',
    provider: pmt,
    url: pmtIndex,
    topic: 'Past papers',
    difficulty: 'Both tiers',
    type: 'paper-index',
    attribution: pmt,
    terms: papers,
    expectedTitle: /GCSE Math.*Paper/i,
    verified: '2026-12-27',
  },
  {
    title: 'Spicy Questions',
    provider: '1st Class Maths',
    url: 'https://www.1stclassmaths.com/spicy-questions',
    topic: 'Mixed',
    difficulty: 'Higher Plus',
    type: 'challenge',
    attribution: '1st Class Maths',
    terms: linkOnly,
    expectedTitle: /Spicy Questions.*1st Class Maths/i,
    verified: '2026-12-19',
  },
  {
    title: 'GCSE Maths assessment resources',
    provider: 'AQA',
    url: 'https://www.aqa.org.uk/subjects/mathematics/gcse/mathematics-8300/assessment-resources',
    topic: 'Mixed',
    difficulty: 'Foundation and Higher',
    type: 'papers',
    attribution: 'AQA',
    terms: papers,
    expectedTitle: /assessment resources/i,
    verified: '2026-12-14',
  },
  {
    title: 'Past paper finder',
    provider: 'Pearson Edexcel',
    url: 'https://qualifications.pearson.com/en/support/support-topics/exams/past-papers.html',
    topic: 'Mixed',
    difficulty: 'Foundation and Higher',
    type: 'papers',
    attribution: 'Pearson Edexcel',
    terms: papers,
    expectedTitle: /past papers/i,
    verified: '2026-12-14',
  },
  {
    title: 'GCSE Mathematics assessment',
    provider: 'OCR',
    url: 'https://www.ocr.org.uk/qualifications/gcse/mathematics-j560-from-2015/assessment/',
    topic: 'Mixed',
    difficulty: 'Foundation and Higher',
    type: 'papers',
    attribution: 'OCR',
    terms: papers,
    expectedTitle: /GCSE Maths.*J560/i,
    verified: '2026-12-14',
  },
]
export const resources = registry.filter((resource) => resource.verified)

// The paper and topic links can point to a legacy host or a course subpage.
export function providerHomepage(provider: string, destination: string) {
  if (provider === 'Maths Genie') return new URL('/', igcseDirectory).href
  if (provider === 'Pearson Edexcel') return new URL('/en/home.html', destination).href
  return new URL('/', destination).href
}
