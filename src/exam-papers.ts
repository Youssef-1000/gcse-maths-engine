import { gcseAnswer } from './model-answers.ts'
import type { Board } from './resources.ts'

// June GCSE Mathematics. Link metadata reviewed 14 December 2026.
// Rows contain the board paper code, question paper and matching mark scheme.
// Keep only public pairs. The host is explicit because publishers move older series.
export const years = ['2025', '2024', '2023', '2022', '2019', '2018'] as const
export type ExamYear = (typeof years)[number]
export type Tier = 'Foundation' | 'Higher'

const hosts = {
  AQA: 'https://cdn.sanity.io/files/p28bar15/green/',
  OCR: 'https://www.ocr.org.uk/Images/',
  Pearson: 'https://qualifications.pearson.com/content/dam/pdf/GCSE/Mathematics/2015/Exam-materials/',
  Genie: 'https://assets.mathsgenie.co.uk/past-papers/',
} as const

type Pair = [code: string, paper: string, scheme: string]
type Series = { host: keyof typeof hosts; Foundation: Pair[]; Higher: Pair[] }

const archive: Record<Board, Record<ExamYear, Series>> = {
  'Pearson Edexcel': {
    2025: {
      host: 'Pearson',
      Foundation: [
        ['1MA1/1F', '1ma1-1f-que-20250516.pdf', '1ma1-1f-rms-20250821.pdf'],
        ['1MA1/2F', '1ma1-2f-que-20250605.pdf', '1ma1-2f-rms-20250821.pdf'],
        ['1MA1/3F', '1ma1-3f-que-20250612.pdf', '1ma1-3f-rms-20250821.pdf'],
      ],
      Higher: [
        ['1MA1/1H', '1ma1-1h-que-20250516.pdf', '1ma1-1h-rms-20250821.pdf'],
        ['1MA1/2H', '1ma1-2h-que-20250605.pdf', '1ma1-2h-rms-20250821.pdf'],
        ['1MA1/3H', '1ma1-3h-que-20250612.pdf', '1ma1-3h-rms-20250821.pdf'],
      ],
    },
    2024: {
      host: 'Pearson',
      Foundation: [
        ['1MA1/1F', '1ma1-1f-que-20240517.pdf', '1ma1-1f-rms-20240822.pdf'],
        ['1MA1/2F', '1ma1-2f-que-20240604.pdf', '1ma1-2f-rms-20240822.pdf'],
        ['1MA1/3F', '1ma1-3f-que-20240611.pdf', '1ma1-3f-rms-20240822.pdf'],
      ],
      Higher: [
        ['1MA1/1H', '1ma1-1h-que-20240517.pdf', '1ma1-1h-rms-20240822.pdf'],
        ['1MA1/2H', '1ma1-2h-que-20240604.pdf', '1ma1-2h-rms-20240822.pdf'],
        ['1MA1/3H', '1ma1-3h-que-20240611.pdf', '1ma1-3h-rms-20240822.pdf'],
      ],
    },
    2023: {
      host: 'Pearson',
      Foundation: [
        ['1MA1/1F', '1ma1-1f-que-20230520.pdf', '1ma1-1f-rms-20230824.pdf'],
        ['1MA1/2F', '1ma1-2f-que-20230608.pdf', '1ma1-2f-rms-20230824.pdf'],
        ['1MA1/3F', '1ma1-3f-que-20230615.pdf', '1ma1-3f-rms-20230824.pdf'],
      ],
      Higher: [
        ['1MA1/1H', '1ma1-1h-que-20230520.pdf', '1ma1-1h-rms-20230824.pdf'],
        ['1MA1/2H', '1ma1-2h-que-20230608.pdf', '1ma1-2h-rms-20230824.pdf'],
        ['1MA1/3H', '1ma1-3h-que-20230615.pdf', '1ma1-3h-rms-20230824.pdf'],
      ],
    },
    2022: {
      host: 'Genie',
      Foundation: [
        ['1MA1/1F', '01a-1ma1-1f-may-2022-examination-paper-pdf.pdf', '01c-1ma1-1f-may-2022-mark-scheme-pdf.pdf'],
        ['1MA1/2F', '02a-1ma1-2f-june-2022-examination-paper-fixed.pdf', '02c-1ma1-2f-may-2022-mark-scheme-pdf.pdf'],
        ['1MA1/3F', '03a-1ma1-3f-june-2022-examination-paper-pdf.pdf', '03c-1ma1-3f-june-2022-mark-scheme-pdf.pdf'],
      ],
      Higher: [
        ['1MA1/1H', '04a-1ma1-1h-may-2022-examination-paper-pdf.pdf', '04c-1ma1-1h-june-2022-mark-scheme-pdf.pdf'],
        ['1MA1/2H', '05a-1ma1-2h-june2022-examination-paper-fixed.pdf', '05c-1ma1-2h-june-2022-mark-scheme-pdf.pdf'],
        ['1MA1/3H', '06a-1ma1-3h-june-2022-examination-paper-pdf.pdf', '06c-1ma1-3h-june-2022-mark-scheme-pdf.pdf'],
      ],
    },
    2019: {
      host: 'Genie',
      Foundation: [
        ['1MA1/1F', '1ma1-1f-que-20190522.pdf', '1ma1-1f-rms-20190522.pdf'],
        ['1MA1/3F', '1ma1-3f-que-20190522.pdf', '1ma1-3f-rms-20190522.pdf'],
      ],
      Higher: [
        ['1MA1/1H', 'W4QH3gBI_1ma1-1h-que-20190522.pdf', 'yik0HDDb_1ma1-1h-rms-20190822.pdf'],
        ['1MA1/2H', '1ma1-2h-que-20190607.pdf', '1ma1-2h-rms-20190822.pdf'],
        ['1MA1/3H', '1ma1-3h-que-20190612.pdf', '1ma1-3h-rms-20190822.pdf'],
      ],
    },
    2018: {
      host: 'Genie',
      Foundation: [
        ['1MA1/1F', '1ma1-1f-june18-qp.pdf', '1ma1-1f-june18-ms.pdf'],
        ['1MA1/2F', '1ma1-2f-june18-qp.pdf', '1ma1-2f-june18-ms.pdf'],
        ['1MA1/3F', '1ma1-3f-june18-qp.pdf', '1ma1-3f-june18-ms.pdf'],
      ],
      Higher: [
        ['1MA1/1H', '1ma1-1h-june18-qp.pdf', '1ma1-1h-june18-ms.pdf'],
        ['1MA1/2H', '1ma1-2h-june18-qp.pdf', '1ma1-2h-june18-ms.pdf'],
        ['1MA1/3H', '1ma1-3h-june18-qp.pdf', '1ma1-3h-june18-ms.pdf'],
      ],
    },
  },
  AQA: {
    2025: {
      host: 'AQA',
      Foundation: [
        ['8300/1F', 'e1b7736f029e91ae154d9a08fd85dfeed7d83e84.pdf', 'df541b2ac63c4254ed316deef9a7d1d4ce4b2cf4.pdf'],
        ['8300/2F', '98aa5c29eb33cb6f531f21d21cb1c5d3e22e53e2.pdf', '160bcc8ad092fccc801db066db7da1fefa3adb18.pdf'],
        ['8300/3F', '7636c65f12cb16a821c69d974095a33258f18749.pdf', '834353e057c98c2ff077d7ffa300331353229c95.pdf'],
      ],
      Higher: [
        ['8300/1H', 'ef44bde7a57ba657aa1fb1927098c8bb9a68314c.pdf', '1233ce24afc243694455719b6ee7ef3995669b37.pdf'],
        ['8300/2H', '1a0db540fc1f58053c5b625dc2c1d29d5ae58c32.pdf', 'bcace24cb633eb5d7af4b9da3c957226e39bd8c9.pdf'],
        ['8300/3H', '0fc3fb7c4be1f9c9dcb7b54e43a398f59e19d1df.pdf', '4ad44eb0baff4fb3eec8e7cbc773b5bb7616473f.pdf'],
      ],
    },
    2024: {
      host: 'AQA',
      Foundation: [
        ['8300/1F', 'bd60c628aa17a534bae2727489938280a6c31b5b.pdf', '521d6af53968d8e3ddb1ce1440448f1493e8823c.pdf'],
        ['8300/2F', '63461bda4970dae7086e06650c754cfa20e4ae17.pdf', 'd42ad08014c82480aa770ddd5617ef9521763315.pdf'],
        ['8300/3F', 'daf9cb2457bc6ff4adbd36c2aa01b4e94edb40d4.pdf', '5b3ca49e26a2f3ff94a2982e2ac6f572cc1925f5.pdf'],
      ],
      Higher: [
        ['8300/1H', '1b58e5d232e14318e35b984a2b4b2595dc4052e0.pdf', '7d3ae106104a7d132991c9503cef65caef31adc3.pdf'],
        ['8300/2H', '8e8aa692e965f0ef83fc92b68d04e9d106e1b9e0.pdf', '58748640acbbc7d5de2e25fd8a300555474f7b01.pdf'],
        ['8300/3H', '9f96cbe1202c4c94fb02462b8d394e6db72da113.pdf', '71e91d711d3cb9568f8854d738cd14396fb2d081.pdf'],
      ],
    },
    2023: {
      host: 'AQA',
      Foundation: [
        ['8300/1F', 'fcdbf36e862a5bace99010065418381a4c2955d0.pdf', '9895aad847a086daf97cfe42b2994af21be7e293.pdf'],
        ['8300/2F', '1170ee44760aa53249c184343b19e67944c49a52.pdf', '510a0105dec2ae0440be1720a5a95d68d8731de1.pdf'],
        ['8300/3F', 'ecd22bc86812e1d31d182d51aabd7c22f292f2e5.pdf', 'e3d64b3dcdfdad3c397a262638ff7cf6752ed0ac.pdf'],
      ],
      Higher: [
        ['8300/1H', 'fc9ef8262b581fcc2228663a1afda68985a45db0.pdf', '3b60d379dab28d26a1082c46e2ed156d13cfb5b9.pdf'],
        ['8300/2H', 'd84b7dbd0b490f4c348b7cf95592c236d79cd4e0.pdf', '246006cd02bf3948d20fd1a5ac680a96c4c35738.pdf'],
        ['8300/3H', '04d21cd4c6c7a1e6a062d1a26c5f77bcbc1e8062.pdf', 'd95baef269d7520e87614d7647e6fafe0563ae53.pdf'],
      ],
    },
    2022: {
      host: 'AQA',
      Foundation: [
        ['8300/1F', 'faf7cc92694c8344a395654ff22c45dc2717b32e.pdf', '3ff9bbc60dcb34f9c5c1705704734f22bbd40318.pdf'],
        ['8300/2F', 'c15a597637a2c807245dc25ab30120894f50c7a8.pdf', '68c9e4aafcea069a64ab48a433b0c044e8c46a0f.pdf'],
        ['8300/3F', 'f3ada63fb344b6e4de9225d12f44b369741204e1.pdf', 'd8372cf74f570d9073c5ef7b2e9d4e0ff1f13693.pdf'],
      ],
      Higher: [
        ['8300/1H', '49379fdd39ff4aedf606f9c03d1a65f34dfd9218.pdf', '0e5f921d675d6ffc3ec2117ff6e207910af8c999.pdf'],
        ['8300/2H', '14b8a5e4ab245167d37d331e6bf63e6a57224a40.pdf', 'e299d5a5e6af50c99c6e1ac0460d399687465678.pdf'],
        ['8300/3H', 'fdf19dab12ef2d9155534d6eb06ababd77bfbb18.pdf', 'e44dc2324592361b3f59886c4a167306fa10fb06.pdf'],
      ],
    },
    2019: {
      host: 'AQA',
      Foundation: [
        ['8300/1F', '1e4d6ba333c842d5abd5ab4c37e47da768de97dd.pdf', '567ca84d379e5f7d22956c9ee70ff75ce0e87966.pdf'],
        ['8300/2F', 'bef417f4581cde58fc61fa8107924c95c3594de1.pdf', '1fac1801df96e6c5a92ed8dd9c7ad9577948a063.pdf'],
      ],
      Higher: [
        ['8300/1H', 'aeaab35b86510acc15778194174262cdefe0baad.pdf', '703d358f67a7d3a7c30801a2deed77c91b56230d.pdf'],
        ['8300/2H', '81741a8ff019d57b838d629bdaa25370bada9185.pdf', '7c5d588264fa3be7bfc2f672756a6b2b7ad59b93.pdf'],
        ['8300/3H', '8860e40f7b35177463d854ce4c09972fc9d780b8.pdf', '76c93da832c2697bd4d5b7c16550081fb72896ce.pdf'],
      ],
    },
    2018: {
      host: 'AQA',
      Foundation: [
        ['8300/1F', 'e29477c09d733b06a9221193078931f6b6ca1148.pdf', '2ef987f7edc029e558caca95888ed7a93c58d5a1.pdf'],
        ['8300/2F', '1e313191abb58473515793a29696ea5fadf8e28b.pdf', 'e17475fb6b787562e517ce3d604138f0f1ee8bf1.pdf'],
        ['8300/3F', '67803f9dc80030dd55a8f7de96b34ca9f989f2cb.pdf', 'a04a00efaeb4783a689736f24aae014c57497529.pdf'],
      ],
      Higher: [
        ['8300/1H', '5cfec963d5c3ba34e956e06ab2550eb4c6554257.pdf', 'b3f16520af6a011ec31e13d7e4a028a0c55291e8.pdf'],
        ['8300/2H', '56ba25cd3c3eff6b775a762576fc6ce34e933bdb.pdf', 'ee9363205c664aedface88207634c1f8c67568ae.pdf'],
        ['8300/3H', 'df7baabd0328da3b26c2dbf6059394d4aaecef81.pdf', 'a57c04bbe4d0976027ed903fc6a6fc8713030f47.pdf'],
      ],
    },
  },
  OCR: {
    2025: {
      host: 'OCR',
      Foundation: [
        ['J560/01', '753551-question-paper-paper-1.pdf', '753558-mark-scheme-paper-1.pdf'],
        ['J560/02', '753552-question-paper-paper-2.pdf', '753559-mark-scheme-paper-2.pdf'],
        ['J560/03', '753553-question-paper-paper-3.pdf', '753560-mark-scheme-paper-3.pdf'],
      ],
      Higher: [
        ['J560/04', '753554-question-paper-paper-4.pdf', '753561-mark-scheme-paper-4.pdf'],
        ['J560/05', '753555-question-paper-paper-5.pdf', '753562-mark-scheme-paper-5.pdf'],
        ['J560/06', '753556-question-paper-paper-6.pdf', '753563-mark-scheme-paper-6.pdf'],
      ],
    },
    2024: {
      host: 'OCR',
      Foundation: [
        ['J560/01', '727817-question-paper-paper-1.pdf', '727824-mark-scheme-paper-1.pdf'],
        ['J560/02', '727818-question-paper-paper-2.pdf', '727825-mark-scheme-paper-2.pdf'],
        ['J560/03', '727819-question-paper-paper-3.pdf', '727826-mark-scheme-paper-3.pdf'],
      ],
      Higher: [
        ['J560/04', '727820-question-paper-paper-4.pdf', '727827-mark-scheme-paper-4.pdf'],
        ['J560/05', '727821-question-paper-paper-5.pdf', '727828-mark-scheme-paper-5.pdf'],
        ['J560/06', '727822-question-paper-paper-6.pdf', '727829-mark-scheme-paper-6.pdf'],
      ],
    },
    2023: {
      host: 'OCR',
      Foundation: [
        ['J560/01', '705050-question-paper-paper-1.pdf', '705057-mark-scheme-paper-1.pdf'],
        ['J560/02', '705051-question-paper-paper-2.pdf', '705058-mark-scheme-paper-2.pdf'],
        ['J560/03', '705052-question-paper-paper-3.pdf', '705059-mark-scheme-paper-3.pdf'],
      ],
      Higher: [
        ['J560/04', '705053-question-paper-paper-4.pdf', '705060-mark-scheme-paper-4.pdf'],
        ['J560/05', '705054-question-paper-paper-5.pdf', '705061-mark-scheme-paper-5.pdf'],
        ['J560/06', '705055-question-paper-paper-6.pdf', '705062-mark-scheme-paper-6.pdf'],
      ],
    },
    2022: {
      host: 'OCR',
      Foundation: [
        ['J560/01', '678149-question-paper-paper-1.pdf', '678156-mark-scheme-paper-1.pdf'],
        ['J560/02', '678150-question-paper-paper-2.pdf', '678157-mark-scheme-paper-2.pdf'],
        ['J560/03', '678151-question-paper-paper-3.pdf', '678158-mark-scheme-paper-3.pdf'],
      ],
      Higher: [
        ['J560/04', '678152-question-paper-paper-4.pdf', '678159-mark-scheme-paper-4.pdf'],
        ['J560/05', '678153-question-paper-paper-5.pdf', '678160-mark-scheme-paper-5.pdf'],
        ['J560/06', '678154-question-paper-paper-6.pdf', '678161-mark-scheme-paper-6.pdf'],
      ],
    },
    2019: {
      host: 'OCR',
      Foundation: [
        ['J560/01', '620504-question-paper-paper-1.pdf', '620516-mark-scheme-paper-1.pdf'],
        ['J560/02', '620505-question-paper-paper-2.pdf', '620517-mark-scheme-paper-2.pdf'],
        ['J560/03', '620506-question-paper-paper-3.pdf', '620518-mark-scheme-paper-3.pdf'],
      ],
      Higher: [
        ['J560/04', '620507-question-paper-paper-4.pdf', '620519-mark-scheme-paper-4.pdf'],
        ['J560/05', '620508-question-paper-paper-5.pdf', '620520-mark-scheme-paper-5.pdf'],
        ['J560/06', '620509-question-paper-paper-6.pdf', '620521-mark-scheme-paper-6.pdf'],
      ],
    },
    2018: {
      host: 'OCR',
      Foundation: [
        ['J560/01', '528850-question-paper-paper-1.pdf', '529684-mark-scheme-paper-1.pdf'],
        ['J560/02', '528851-question-paper-paper-2.pdf', '529685-mark-scheme-paper-2.pdf'],
        ['J560/03', '528853-question-paper-paper-3.pdf', '529686-mark-scheme-paper-3.pdf'],
      ],
      Higher: [
        ['J560/04', '528854-question-paper-paper-4.pdf', '529687-mark-scheme-paper-4.pdf'],
        ['J560/05', '528855-question-paper-paper-5.pdf', '529688-mark-scheme-paper-5.pdf'],
        ['J560/06', '528856-question-paper-paper-6.pdf', '529689-mark-scheme-paper-6.pdf'],
      ],
    },
  },
}

export const boards = Object.keys(archive) as Board[]

export function examPapers(board: Board, year: ExamYear, tier: Tier) {
  const series = archive[board][year]
  const base = hosts[series.host]
  return series[tier].map(([code, paper, scheme]) => {
    const number = Number.parseInt(code.split('/')[1], 10)
    const calculator = board === 'OCR' ? number !== 2 && number !== 5 : number !== 1
    return {
      code,
      number,
      type: calculator ? 'Calculator' : 'Non-calculator',
      source: series.host === 'Genie' ? 'Maths Genie' : board,
      paper: base + paper,
      scheme: base + scheme,
      answer: gcseAnswer(board, year, code),
    }
  })
}
