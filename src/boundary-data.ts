import type { ExamBoard } from './timetables.ts'

// Official qualification thresholds, highest grade first. Exclude U and
// unavailable grades. The R papers have their own thresholds for both tiers.
export type Boundaries = {
  Foundation: [number, number, number, number, number] // 5 to 1
  Higher: [number, number, number, number, number, number, number] // 9 to 3
}

export type Series = Boundaries & { name: string; source: string; regional?: Boundaries }

export const archive: Record<ExamBoard, Series[]> = {
  edexcel: [
    {
      name: 'June 2026',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/grade-boundaries-june-2026-gcse.pdf',
      Foundation: [181, 151, 110, 69, 29],
      Higher: [208, 177, 146, 114, 82, 50, 34],
    },
    {
      name: 'November 2025',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/grade-boundaries-november-2025-gcse.pdf',
      Foundation: [174, 143, 105, 67, 29],
      Higher: [211, 182, 153, 119, 85, 51, 34],
    },
    {
      name: 'June 2025',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/grade-boundaries-june-2025-gcse.pdf',
      Foundation: [175, 144, 105, 67, 29],
      Higher: [217, 186, 156, 121, 87, 53, 36],
    },
    {
      name: 'November 2024',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/grade-boundaries-november-2024-gcse.pdf',
      Foundation: [174, 141, 103, 66, 29],
      Higher: [200, 170, 140, 107, 75, 43, 27],
    },
    {
      name: 'June 2024',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/grade-boundaries-june-2024-gcse.pdf',
      Foundation: [175, 142, 103, 65, 27],
      Higher: [197, 167, 137, 105, 73, 42, 26],
    },
    {
      name: 'November 2023',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/2311-gcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [175, 140, 104, 68, 33],
      Higher: [203, 174, 145, 112, 79, 47, 31],
    },
    {
      name: 'June 2023',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/2306-gcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [182, 147, 109, 71, 33],
      Higher: [203, 174, 145, 112, 79, 47, 31],
    },
    {
      name: 'November 2022',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/2211-gcse-9-1-subject-grade-boundaries-v1.pdf',
      Foundation: [173, 135, 100, 66, 32],
      Higher: [194, 165, 137, 104, 71, 38, 21],
    },
    {
      name: 'June 2022',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/2206-gcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [173, 135, 100, 66, 32],
      Higher: [194, 165, 137, 104, 71, 38, 21],
    },
    {
      name: 'November 2021',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/2111_GCSE_9-1_Maths_and_Eng_Subject_Grade_Boundaries.pdf',
      Foundation: [166, 134, 100, 66, 32],
      Higher: [187, 154, 122, 93, 65, 37, 23],
    },
    {
      name: 'November 2020',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/grade-boundaries-nov-2020-gcse-9-1-maths-eng.pdf',
      Foundation: [165, 136, 99, 63, 27],
      Higher: [189, 157, 126, 96, 66, 37, 22],
    },
    {
      name: 'November 2019',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/1911-gcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [166, 142, 104, 67, 30],
      Higher: [197, 165, 133, 103, 73, 43, 28],
    },
    {
      name: 'June 2019',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/1906-gcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [184, 149, 111, 73, 36],
      Higher: [198, 167, 137, 108, 80, 52, 38],
    },
    {
      name: 'November 2018',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/1811-GCSE-9-1-Subject-Grade-Boundaries.pdf',
      Foundation: [167, 132, 96, 61, 26],
      Higher: [194, 159, 125, 95, 66, 37, 22],
    },
    {
      name: 'June 2018',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/1806-GCSE-9-1-Subject-Grade-Boundaries.pdf',
      Foundation: [169, 136, 101, 66, 31],
      Higher: [202, 170, 139, 109, 79, 50, 35],
    },
    {
      name: 'November 2017',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/1711-gcse-9-1-grade-boundaries.pdf',
      Foundation: [145, 113, 83, 53, 23],
      Higher: [189, 150, 112, 85, 58, 32, 19],
    },
    {
      name: 'June 2017',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/GCSE/1706-gcse-9-1-grade-boundaries-v1.pdf',
      Foundation: [158, 122, 90, 58, 26],
      Higher: [190, 157, 124, 96, 68, 41, 27],
    },
  ],
  aqa: [
    {
      name: 'June 2026',
      source: 'https://www.aqa.org.uk/files/QHo9jKqPL0pZ5xdB09S2Ww/a8c1634eeced8e0ef79b2d179398dfd2414ee291.pdf',
      Foundation: [187, 154, 115, 76, 38],
      Higher: [219, 192, 166, 131, 97, 63, 46],
    },
    {
      name: 'November 2025',
      source: 'https://www.aqa.org.uk/files/bbbf8f78-8289-403f-8d33-94b93d748ed0/ee5e8646909aa5a85a3cb125d6cdfb30312af259.pdf',
      Foundation: [186, 158, 118, 78, 39],
      Higher: [212, 185, 158, 126, 94, 63, 47],
    },
    {
      name: 'June 2025',
      source: 'https://www.aqa.org.uk/files/276a73e7-66d8-46aa-8497-59bdb6d8d5a4/ae1e25e87bcd136c90d5db0577ff92ffce552c7b.pdf',
      Foundation: [188, 160, 119, 79, 39],
      Higher: [219, 191, 164, 130, 96, 63, 46],
    },
    {
      name: 'November 2024',
      source: 'https://www.aqa.org.uk/files/over.stat_pdf.AQA-GCSE-GDE-BDY-NOV-2024_PDF/8323b5c57831bf12a3ecf442b3ad4c4677bd4b69.pdf',
      Foundation: [186, 157, 117, 77, 37],
      Higher: [212, 184, 157, 125, 93, 61, 45],
    },
    {
      name: 'June 2024',
      source: 'https://www.aqa.org.uk/files/5c8d14a7-6030-4dda-93bc-d363e50f809d/fc6e25026a0ec5cc438923039fd8b0bae581c285.pdf',
      Foundation: [186, 157, 117, 77, 37],
      Higher: [219, 191, 163, 129, 95, 61, 44],
    },
  ],
  igcse: [
    {
      name: 'June 2026',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/grade-boundaries-june-2026-international-gcse.pdf',
      Foundation: [148, 125, 90, 56, 22],
      Higher: [165, 138, 111, 87, 64, 41, 29],
      regional: {
        Foundation: [147, 125, 90, 55, 21],
        Higher: [171, 145, 119, 94, 69, 45, 33],
      },
    },
    {
      name: 'November 2025',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2511-international-gcse-subject-grade-boundaries.pdf',
      Foundation: [151, 127, 95, 63, 31],
      Higher: [166, 136, 107, 86, 65, 45, 35],
    },
    {
      name: 'June 2025',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/grade-boundaries-june-2025-int-gcse.pdf',
      Foundation: [150, 128, 94, 60, 26],
      Higher: [172, 144, 117, 92, 68, 44, 32],
      regional: {
        Foundation: [144, 122, 88, 54, 20],
        Higher: [167, 140, 113, 89, 65, 41, 29],
      },
    },
    {
      name: 'November 2024',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/grade-boundaries-november-2024-int-gcse.pdf',
      Foundation: [149, 125, 92, 59, 26],
      Higher: [163, 136, 110, 88, 67, 46, 35],
    },
    {
      name: 'June 2024',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/grade-boundaries-june-2024-int-gcse.pdf',
      Foundation: [146, 121, 88, 55, 22],
      Higher: [163, 135, 107, 84, 61, 38, 25],
      regional: {
        Foundation: [140, 117, 85, 54, 23],
        Higher: [167, 138, 110, 86, 62, 39, 27],
      },
    },
    {
      name: 'November 2023',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2311-intgcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [139, 116, 85, 54, 24],
      Higher: [152, 123, 95, 76, 57, 39, 30],
    },
    {
      name: 'June 2023',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2306-intgcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [140, 117, 86, 55, 24],
      Higher: [152, 123, 95, 75, 55, 35, 25],
      regional: {
        Foundation: [137, 108, 78, 48, 18],
        Higher: [160, 131, 103, 80, 58, 36, 25],
      },
    },
    {
      name: 'January 2023',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2301-intgcse-9-1-subject-grade-boundaries-v1.pdf',
      Foundation: [128, 98, 73, 48, 23],
      Higher: [142, 117, 92, 69, 47, 25, 14],
      regional: {
        Foundation: [135, 104, 78, 52, 26],
        Higher: [149, 124, 99, 75, 52, 29, 17],
      },
    },
    {
      name: 'June 2022',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2206-intgcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [130, 100, 74, 48, 23],
      Higher: [142, 117, 92, 69, 47, 25, 14],
      regional: {
        Foundation: [122, 87, 65, 43, 21],
        Higher: [143, 113, 84, 63, 42, 21, 10],
      },
    },
    {
      name: 'January 2022',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2201_intGCSE_(9-1)_Subject_Grade_Boundaries_V1.pdf',
      Foundation: [119, 90, 66, 43, 20],
      Higher: [136, 111, 86, 64, 42, 21, 10],
      regional: {
        Foundation: [118, 89, 66, 43, 20],
        Higher: [136, 111, 86, 64, 42, 21, 10],
      },
    },
    {
      name: 'November 2021',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2111_intGCSE_(9-1)_Subject_Grade_Boundaries_V2.pdf',
      Foundation: [116, 87, 64, 42, 20],
      Higher: [136, 111, 86, 64, 42, 21, 10],
    },
    {
      name: 'January 2021',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/grade-boundaries-january-2021-int-gcse-9-1.pdf',
      Foundation: [123, 97, 71, 45, 20],
      Higher: [141, 116, 91, 68, 46, 24, 13],
      regional: {
        Foundation: [118, 93, 68, 44, 20],
        Higher: [152, 121, 91, 67, 43, 20, 8],
      },
    },
    {
      name: 'November 2020',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/grade-boundaries-november-2020-international-gcse-9-1.pdf',
      Foundation: [118, 93, 68, 44, 20],
      Higher: [141, 116, 91, 68, 46, 24, 13],
      regional: {
        Foundation: [118, 93, 68, 44, 20],
        Higher: [152, 121, 91, 67, 43, 20, 8],
      },
    },
    {
      name: 'January 2020',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/2001-int-gcse-grade-boundaries.pdf',
      Foundation: [145, 120, 88, 56, 24],
      Higher: [159, 131, 104, 83, 62, 41, 30],
      regional: {
        Foundation: [141, 112, 83, 54, 25],
        Higher: [158, 130, 103, 82, 61, 41, 31],
      },
    },
    {
      name: 'June 2019',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/1906-igcse-9-1-subject-grade-boundaries.pdf',
      Foundation: [134, 114, 84, 54, 24],
      Higher: [150, 125, 101, 81, 61, 41, 31],
      regional: {
        Foundation: [140, 114, 84, 54, 24],
        Higher: [159, 129, 100, 79, 58, 37, 26],
      },
    },
    {
      name: 'January 2019',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/1901-ig-9-1-subject-grade-boundaries.pdf',
      Foundation: [137, 113, 83, 53, 23],
      Higher: [155, 127, 100, 79, 58, 38, 28],
      regional: {
        Foundation: [141, 111, 81, 52, 23],
        Higher: [153, 125, 97, 77, 57, 38, 28],
      },
    },
    {
      name: 'June 2018',
      source: 'https://qualifications.pearson.com/content/dam/pdf/Support/Grade-boundaries/International-GCSE/1806-ig-9-1-subject-grade-boundaries.pdf',
      Foundation: [136, 110, 80, 51, 22],
      Higher: [149, 125, 102, 81, 60, 39, 28],
      regional: {
        Foundation: [138, 109, 80, 51, 22],
        Higher: [160, 131, 103, 81, 60, 39, 28],
      },
    },
  ],
}
