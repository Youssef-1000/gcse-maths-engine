import type { Level } from '../engine/index.ts'

// Link metadata only, reviewed against Corbettmaths' GCSE index and monthly answer
// indexes on 14 December 2026. Each # stands for a day number. Specific files
// replace the monthly pattern wherever the provider lists a different link.
type Series = string | { pattern: string; exceptions: Record<number, string> }
type Pair = [worksheet: Series, solutions: Series]
type Month = [foundation: Pair, foundationPlus: Pair, higher: Pair, higherPlus: Pair]

const calendar: Month[] = [
  // January
  [
    [
      {
        pattern: '2021/02/Jan-Foundation_Part#.pdf',
        exceptions: {
          21: '2021/09/Foundation-Jan-21-1.pdf',
        },
      },
      {
        pattern: '2016/10/jan-#-foundation-answers.pdf',
        exceptions: {
          3: '2021/02/Found-Jan-3.pdf',
          9: '2021/02/Found-Jan-9.pdf',
          11: '2021/02/Found-Jan-11.pdf',
          12: '2021/02/Found-Jan-12.pdf',
          14: '2021/02/Found-Jan-14.pdf',
          17: '2021/02/Found-Jan-17.pdf',
          18: '2021/02/Found-Jan-18.pdf',
          20: '2021/02/Found-Jan-20.pdf',
          21: '2021/02/Found-Jan-21.pdf',
          22: '2021/02/Found-Jan-22.pdf',
          24: '2021/02/Found-Jan-24.pdf',
          25: '2021/02/Found-Jan-25.pdf',
          30: '2021/02/Found-Jan-30.pdf',
          31: '2021/02/Found-Jan-31.pdf',
        },
      },
    ],
    [
      '2021/07/Jan-FP_Part#.pdf',
      {
        pattern: '2021/07/Jan-FP-Ans_#.pdf',
        exceptions: {
          1: '2021/07/Jan-1-FP-Ans.pdf',
          2: '2021/07/Jan-2-FP-Ans.pdf',
          3: '2021/07/Jan-3-FP-Ans.pdf',
          4: '2021/07/Jan-4-FP-Ans.pdf',
          5: '2021/07/Jan-5-FP-Ans.pdf',
          10: '2016/10/jan-10-foundation-plus-answers.pdf',
          13: '2016/10/january-13th-fp.pdf',
          15: '2022/01/january-15th-fp.pdf',
          16: '2021/07/january-16th-fp.pdf',
          17: '2016/10/january-17th-fp.pdf',
          18: '2016/10/january-18th-fp.pdf',
          19: '2016/10/january-19th-fp.pdf',
          20: '2016/10/january-20th-fp.pdf',
          22: '2016/10/january-22nd-fp.pdf',
          23: '2021/07/Jan-FP-Answers_23.pdf',
          24: '2021/07/Jan-FP-Answers_24.pdf',
          25: '2021/07/Jan-FP-Answers_25.pdf',
          26: '2021/07/Jan-FP-Answers_26.pdf',
          27: '2021/07/Jan-FP-Answers_27.pdf',
          28: '2021/07/Jan-FP-Answers_28.pdf',
          29: '2021/07/Jan-FP-Answers_29.pdf',
          30: '2016/10/january-30th-fp.pdf',
          31: '2021/07/Jan-FP-Answers_31.pdf',
        },
      },
    ],
    ['2021/08/Higher-Jan_Part#.pdf', '2021/08/Higher-Ans-Jan_Part#.pdf'],
    [
      '2021/08/Higher-Plus-Jan_Part#.pdf',
      {
        pattern: '2021/08/Higher-Plus-Ans-Jan_Part#.pdf',
        exceptions: {
          6: '2023/05/Higher-Plus-Ans-Jan_Part6.pdf',
          12: '2023/06/Higher-Plus-Ans-Jan_Part12.pdf',
        },
      },
    ],
  ],
  // February
  [
    [
      '2021/02/Feb-Foundation_Part#.pdf',
      {
        pattern: '2021/02/Found-Feb-#.pdf',
        exceptions: {
          1: '2016/10/feb-1-f.pdf',
          3: '2016/10/feb-3-f.pdf',
          5: '2016/10/february-5-f.pdf',
          7: '2016/10/february-7-f.pdf',
          8: '2016/10/february-8-f.pdf',
          11: '2016/10/february-11th-f.pdf',
          12: '2016/10/february-12-f.pdf',
          14: '2016/10/february-14th-f.pdf',
          18: '2016/10/february-18th-f.pdf',
          19: '2016/10/february-19th-f.pdf',
          22: '2016/10/february-22-f.pdf',
          23: '2016/10/february-23-f.pdf',
          24: '2016/10/feb-24th-f.pdf',
          25: '2016/10/feb-25th-f.pdf',
          29: '2016/10/february-29-f.pdf',
        },
      },
    ],
    [
      '2021/07/Feb-FP_Part#.pdf',
      {
        pattern: '2021/07/Feb-FP-Ans_#.pdf',
        exceptions: {
          1: '2021/07/february-1-fp.pdf',
          3: '2024/03/Feb-FP-Ans_3.pdf',
          9: '2018/10/february-9th-fp.pdf',
          10: '2016/10/february-10th-fp.pdf',
          13: '2016/10/february-13th-fp.pdf',
          16: '2016/10/feb-16-fp.pdf',
          17: '2016/10/feb-17-fp.pdf',
          18: '2016/10/feb-18-fp.pdf',
          24: '2016/10/feb-24-fp.pdf',
        },
      },
    ],
    [
      '2021/08/Higher-Feb_Part#.pdf',
      {
        pattern: '2021/08/Higher-Ans-Feb_Part#.pdf',
        exceptions: {
          23: '2023/02/Higher-Ans-Feb_Part23.pdf',
        },
      },
    ],
    [
      '2021/08/Higher-Plus-Feb_Part#.pdf',
      {
        pattern: '2021/08/Higher-Plus-Ans-Feb_Part#.pdf',
        exceptions: {
          4: '2025/02/Higher-Plus-Ans-Feb_Part4.pdf',
          6: '2025/02/Higher-Plus-Ans-Feb_Part6.pdf',
        },
      },
    ],
  ],
  // March
  [
    [
      '2021/02/March-Foundation_Part#.pdf',
      {
        pattern: '2021/02/Foundation-Ans-Mar-#.pdf',
        exceptions: {
          1: '2021/02/Found-March-1.pdf',
          2: '2016/10/march-2nd-f.pdf',
          3: '2021/02/Found-March-3.pdf',
          4: '2016/10/march-4th-f.pdf',
          6: '2016/10/march-6th-f.pdf',
          10: '2016/10/march-10th-f.pdf',
          11: '2016/10/march-11th-f.pdf',
          14: '2016/10/march-14th-f.pdf',
          15: '2016/10/march-15th-f.pdf',
          18: '2016/10/march-18th-f.pdf',
          19: '2016/10/march-19th-f.pdf',
          21: '2016/10/march-21st-f.pdf',
          22: '2016/10/march-22nd-f.pdf',
          24: '2016/10/march-24th-f.pdf',
          25: '2016/10/march-25th-f.pdf',
          26: '2016/10/march-26th-f.pdf',
          27: '2017/03/march-27th-foundation-answers.pdf',
          30: '2017/03/march-30th-f.pdf',
        },
      },
    ],
    [
      {
        pattern: '2021/07/March-FP_Part#.pdf',
        exceptions: {
          14: '2023/03/March-FP_Part14.pdf',
        },
      },
      {
        pattern: '2021/07/March-FP-Ans_#.pdf',
        exceptions: {
          1: '2017/05/march-1-fp.pdf',
          11: '2016/10/march-11-fp.pdf',
          14: '2023/03/March-FP-Ans_14.pdf',
          24: '2016/10/march-24-fp.pdf',
          27: '2017/03/march-27th-fp.pdf',
          29: '2017/03/march-29th-fp.pdf',
          30: '2017/03/march-30th-foundation-plus.pdf',
        },
      },
    ],
    [
      {
        pattern: '2021/08/Higher-March_Part#.pdf',
        exceptions: {
          6: '2023/12/Higher-March_Part6.pdf',
        },
      },
      {
        pattern: '2021/08/Higher-Ans-March_Part#.pdf',
        exceptions: {
          6: '2023/12/Higher-Ans-March_Part6.pdf',
          19: '2022/03/Higher-Ans-March_Part19.pdf',
          23: '2022/04/Higher-Ans-March_Part23.pdf',
          28: '2023/03/March-28-Higher.pdf',
        },
      },
    ],
    ['2021/08/Higher-Plus-March_Part#.pdf', '2021/09/HP-Ans-March-#.pdf'],
  ],
  // April
  [
    [
      '2021/02/April-Foundation_Part#.pdf',
      {
        pattern: '2021/02/Found-Ans-April-#.pdf',
        exceptions: {
          1: '2016/10/april-1st-f.pdf',
          2: '2021/02/Foundation-Ans-April-2.pdf',
          3: '2021/02/Foundation-Ans-April-3.pdf',
          4: '2021/02/Foundation-Ans-April-4.pdf',
          5: '2021/02/Foundation-Ans-April-5.pdf',
          6: '2021/02/Foundation-Ans-April-6.pdf',
          7: '2021/02/Foundation-Ans-April-7.pdf',
          11: '2016/10/april-11th-f.pdf',
          18: '2016/10/april-18th-f.pdf',
          20: '2026/04/Found-Ans-April-20.pdf',
          24: '2023/03/Found-Ans-April-24.pdf',
          26: '2016/10/april-26th-f.pdf',
          28: '2016/10/april-28th-f.pdf',
          29: '2016/10/april-29th-f.pdf',
        },
      },
    ],
    [
      {
        pattern: '2021/07/April-FP_Part#.pdf',
        exceptions: {
          10: '2021/07/April-FP_Part10-1.pdf',
          18: '2021/09/April-FP_Part18.pdf',
        },
      },
      {
        pattern: '2021/07/April-FP-Ans_#.pdf',
        exceptions: {
          1: '2016/10/april-1st-fp.pdf',
          2: '2016/10/april-2nd-fp.pdf',
          8: '2016/10/april-8th-fp.pdf',
          13: '2016/10/april-13th-fp.pdf',
          15: '2023/04/April-FP-Ans_15.pdf',
          21: '2016/10/april-21st-fp.pdf',
          22: '2023/04/April-FP-Ans_22.pdf',
          25: '2016/10/april-25th-fp.pdf',
          29: '2016/10/april-29th-fp.pdf',
          30: '2016/10/april-30th-fp.pdf',
        },
      },
    ],
    [
      '2021/08/Higher-April_Part#.pdf',
      {
        pattern: '2021/08/Higher-Ans-April_Part#.pdf',
        exceptions: {
          6: '2024/04/Higher-Ans-April_Part6.pdf',
        },
      },
    ],
    [
      '2021/08/Higher-Plus-April_Part#.pdf',
      {
        pattern: '2021/08/HP-Ans-April-#.pdf',
        exceptions: {
          5: '2026/04/HP-Ans-April-5.pdf',
          12: '2023/10/HP-Ans-April-12.pdf',
        },
      },
    ],
  ],
  // May
  [
    [
      {
        pattern: '2021/02/May-Foundation_Part#.pdf',
        exceptions: {
          5: '2024/12/May-Foundation_Part5.pdf',
        },
      },
      {
        pattern: '2021/02/Found-Ans-May-#.pdf',
        exceptions: {
          2: '2016/10/may-2nd-f.pdf',
          4: '2016/10/may-4th-f.pdf',
          5: '2024/12/may-5th-f.pdf',
          6: '2016/10/may-6th-f.pdf',
          13: '2018/05/may-13th-f.pdf',
          15: '2016/10/may-15th-f.pdf',
          16: '2016/10/may-16th-f.pdf',
          17: '2016/10/may-17th-f.pdf',
          18: '2016/10/may-18th-f.pdf',
          20: '2016/10/may-20th-f.pdf',
          21: '2016/10/may-21st-f.pdf',
          23: '2016/10/may-23rd-f.pdf',
          24: '2016/10/may-24th-f.pdf',
          25: '2021/02/Foundation-Ans-May-25.pdf',
          26: '2021/02/Foundation-Ans-May-26.pdf',
          27: '2021/02/Foundation-Ans-May-27.pdf',
          28: '2016/10/may-28th-f.pdf',
          29: '2016/10/may-29th-f.pdf',
          30: '2021/02/Foundation-Ans-May-30.pdf',
          31: '2016/10/may-31st-f.pdf',
        },
      },
    ],
    [
      '2021/07/May-FP_Part#.pdf',
      {
        pattern: '2021/07/May-FP-Ans_#.pdf',
        exceptions: {
          1: '2016/10/may-1-fp.pdf',
          2: '2021/07/may-2nd-fp.pdf',
          8: '2016/10/may-8-fp.pdf',
          9: '2016/10/may-9-fp.pdf',
          15: '2016/10/may-15-fp.pdf',
          16: '2026/08/May-FP-Ans_16.pdf',
          23: '2016/10/may-23-fp.pdf',
          28: '2016/10/may-28-fp.pdf',
          30: '2016/10/may-30-fp.pdf',
          31: '2016/10/may-31-fp.pdf',
        },
      },
    ],
    ['2021/08/Higher-May_Part#.pdf', '2021/08/Higher-Ans-May_Part#.pdf'],
    [
      '2021/08/Higher-Plus-May_Part#.pdf',
      {
        pattern: '2021/08/HP-Ans-May-#.pdf',
        exceptions: {
          30: '2024/06/HP-Ans-May-30.pdf',
        },
      },
    ],
  ],
  // June
  [
    [
      '2021/02/June-Foundation_Part#.pdf',
      {
        pattern: '2021/02/Foundation-Ans-June-#.pdf',
        exceptions: {
          2: '2016/10/ans-fju-2.pdf',
          5: '2018/09/june-5-f.pdf',
          7: '2016/10/june-7-f.pdf',
          9: '2016/10/ans-fju-9.pdf',
          11: '2016/10/june-11-f.pdf',
          14: '2016/10/june-14-f.pdf',
          19: '2016/10/june-19-f.pdf',
          20: '2016/10/june-20-f.pdf',
          22: '2016/10/june-22-f.pdf',
          30: '2016/10/june-30-f.pdf',
        },
      },
    ],
    [
      '2021/07/June-FP_Part#.pdf',
      {
        pattern: '2021/07/June-FP-Ans-#.pdf',
        exceptions: {
          2: '2016/10/june-2-fp.pdf',
          3: '2016/10/june-3-fp.pdf',
          5: '2016/10/june-5-fp.pdf',
          9: '2016/10/june-9-fp.pdf',
          10: '2016/10/june-10-fp.pdf',
          14: '2016/10/june-14-fp.pdf',
          15: '2016/10/june-15-fp.pdf',
          20: '2016/10/june-20-fp.pdf',
          25: '2016/10/june-25-fp.pdf',
          27: '2016/10/june-27-fp.pdf',
          28: '2016/10/june-28-fp.pdf',
        },
      },
    ],
    ['2021/08/Higher-June_Part#.pdf', '2021/08/Higher-Ans-June_Part#.pdf'],
    [
      {
        pattern: '2021/08/Higher-Plus-June_Part#.pdf',
        exceptions: {
          3: '2025/06/Higher-Plus-June_Part3.pdf',
        },
      },
      {
        pattern: '2021/09/HP-Ans-June-#.pdf',
        exceptions: {
          3: '2025/06/HP-Ans-June-3.pdf',
        },
      },
    ],
  ],
  // July
  [
    [
      {
        pattern: '2021/02/July-Foundation-Book_Part#.pdf',
        exceptions: {
          24: '2023/02/July-Foundation-Book_Part24.pdf',
        },
      },
      {
        pattern: '2021/02/Found-Ans-July-#.pdf',
        exceptions: {
          5: '2016/10/july-5-f.pdf',
          7: '2021/02/Foundation-Ans-July-7.pdf',
          8: '2021/02/july-8-f-1.pdf',
          10: '2016/10/july-10-f.pdf',
          13: '2016/10/july-13-f.pdf',
          14: '2021/02/july-14-f.pdf',
          16: '2016/10/july-16-f.pdf',
          17: '2016/10/july-17-f.pdf',
          20: '2021/02/Foundation-Ans-July-20.pdf',
          21: '2021/02/Foundation-Ans-July-21.pdf',
          23: '2021/02/Foundation-Ans-July-23.pdf',
          24: '2023/02/Found-Ans-July-24.pdf',
          27: '2016/10/july-27-f.pdf',
          28: '2016/10/july-28-f.pdf',
          29: '2016/10/july-29-f.pdf',
        },
      },
    ],
    ['2021/07/July-FP_Part#.pdf', '2021/08/July-FP-Ans_Part#.pdf'],
    ['2021/08/Higher-July_Part#.pdf', '2021/08/Higher-Ans-July_Part#.pdf'],
    [
      '2021/08/Higher-Plus-July_Part#.pdf',
      {
        pattern: '2021/09/HP-Ans-July-#.pdf',
        exceptions: {
          9: '2022/10/HP-Ans-July-9.pdf',
          27: '2023/06/HP-Ans-July-27.pdf',
        },
      },
    ],
  ],
  // August
  [
    [
      '2021/02/August-Foundation-Book_Part#.pdf',
      {
        pattern: '2021/02/Found-Ans-Aug-#.pdf',
        exceptions: {
          1: '2016/10/aug-1-f.pdf',
          5: '2016/10/aug-5-f.pdf',
          7: '2016/10/aug-7-f.pdf',
          9: '2016/10/aug-9-f.pdf',
          10: '2016/10/aug-10-f.pdf',
          14: '2016/10/aug-14-f.pdf',
          16: '2016/10/aug-16-f.pdf',
          20: '2016/10/aug-20-f.pdf',
          22: '2016/10/aug-22-f.pdf',
          23: '2016/10/august-23-f.pdf',
          25: '2016/10/aug-25-f.pdf',
        },
      },
    ],
    [
      '2021/07/August-FP_Part#.pdf',
      {
        pattern: '2021/08/Aug-FP-Ans_Part#.pdf',
        exceptions: {
          16: '2024/12/Aug-FP-Ans_Part16.pdf',
        },
      },
    ],
    ['2021/08/Higher-August_Part#.pdf', '2021/08/Higher-Ans-Aug_Part#.pdf'],
    [
      {
        pattern: '2021/08/Higher-Plus-Aug_Part#.pdf',
        exceptions: {
          3: '2021/08/Higher-Plus-Aug_Part3-1.pdf',
        },
      },
      '2021/08/Higher-Plus-Ans-Aug_Part#.pdf',
    ],
  ],
  // September
  [
    [
      {
        pattern: '2021/02/Sept-Foundation-Book_Part#.pdf',
        exceptions: {
          1: '2025/08/Sept-1-Foundation.pdf',
          2: '2025/08/Sept-2-Foundation.pdf',
          3: '2025/08/Sept-3-Foundation.pdf',
        },
      },
      {
        pattern: '2021/02/Foundation-Ans-Sept-#.pdf',
        exceptions: {
          4: '2016/10/sept-4-f.pdf',
          5: '2016/10/sept-5-f.pdf',
          11: '2016/08/sept-11-f.pdf',
          16: '2025/09/Foundation-Ans-Sept-16.pdf',
          20: '2016/10/sept-20-f-ans.pdf',
          21: '2021/02/Found-Ans-Sept-21.pdf',
          22: '2021/02/Found-Ans-Sept-22.pdf',
          23: '2021/02/Found-Ans-Sept-23.pdf',
          24: '2021/02/Found-Ans-Sept-24.pdf',
          25: '2021/02/Found-Ans-Sept-25.pdf',
          26: '2021/02/Found-Ans-Sept-26.pdf',
          27: '2021/02/Found-Ans-Sept-27.pdf',
          28: '2021/02/Found-Ans-Sept-28.pdf',
          29: '2021/02/Found-Ans-Sept-29.pdf',
          30: '2021/02/Found-Ans-Sept-30.pdf',
        },
      },
    ],
    [
      {
        pattern: '2021/07/Sept-FP_Part#.pdf',
        exceptions: {
          1: '2025/08/Sept-1-Foundation-Plus.pdf',
          2: '2025/08/Sept-2-Foundation-Plus.pdf',
          3: '2025/08/Sept-3-Foundation-Plus.pdf',
          5: '2024/09/Sept-FP_Part5.pdf',
        },
      },
      {
        pattern: '2021/08/Sept-FP-Ans_Part#.pdf',
        exceptions: {
          5: '2024/09/Sept-FP-Ans_Part5.pdf',
        },
      },
    ],
    [
      {
        pattern: '2021/08/Higher-Sept_Part#.pdf',
        exceptions: {
          1: '2025/08/Sept-1-Higher.pdf',
          2: '2025/08/Sept-2-Higher.pdf',
          3: '2025/08/Sept-3-Higher.pdf',
        },
      },
      '2021/08/Higher-Ans-Sept_Part#.pdf',
    ],
    [
      {
        pattern: '2021/08/Higher-Plus-Sept_Part#.pdf',
        exceptions: {
          1: '2025/08/Sept-1-Higher-Plus.pdf',
          2: '2025/08/Sept-2-Higher-Plus.pdf',
          3: '2025/08/Sept-3-Higher-Plus.pdf',
        },
      },
      {
        pattern: '2021/08/Higher-Plus-Ans-Sept_Part#.pdf',
        exceptions: {
          25: '2022/09/Higher-Plus-Ans-Sept_Part25.pdf',
        },
      },
    ],
  ],
  // October
  [
    [
      '2021/02/Oct-Foundation-Book_Part#.pdf',
      {
        pattern: '2021/02/Foundation-Ans-Oct-#.pdf',
        exceptions: {
          8: '2016/10/oct-8-f.pdf',
          9: '2016/10/oct-9-f.pdf',
          22: '2025/10/Foundation-Ans-Oct-22.pdf',
          30: '2016/10/oct-30-f.pdf',
        },
      },
    ],
    ['2021/07/Oct-FP_Part#.pdf', '2021/08/Oct-FP-Ans_Part#.pdf'],
    ['2021/08/Higher-Oct_Part#.pdf', '2021/08/Higher-Ans-Oct_Part#.pdf'],
    ['2021/08/Higher-Plus-Oct_Part#.pdf', '2021/09/HP-Ans-Oct-#.pdf'],
  ],
  // November
  [
    [
      {
        pattern: '2021/02/Nov-Foundation-Book_Part#.pdf',
        exceptions: {
          5: '2026/11/Nov-Foundation-Book_Part5.pdf',
          12: '2026/11/Nov-Foundation-Book_Part12.pdf',
        },
      },
      {
        pattern: '2021/02/Foundation-Ans-Nov-#.pdf',
        exceptions: {
          1: '2021/02/Found-Ans-Nov-1.pdf',
          2: '2021/02/Found-Ans-Nov-2.pdf',
          3: '2021/02/Found-Ans-Nov-3.pdf',
          4: '2021/02/Found-Ans-Nov-4.pdf',
          5: '2016/10/nov-5-f.pdf',
          6: '2021/02/Found-Ans-Nov-6.pdf',
          7: '2021/09/Found-Ans-Nov-7.pdf',
          9: '2016/10/nov-9-f.pdf',
          10: '2016/10/nov-10-f.pdf',
          14: '2016/10/nov-14-f.pdf',
          19: '2016/10/nov-19-f.pdf',
        },
      },
    ],
    [
      '2021/07/Nov-FP_Part#.pdf',
      {
        pattern: '2021/08/Nov-FP-Ans_Part#.pdf',
        exceptions: {
          7: '2024/11/Nov-FP-Ans_Part7.pdf',
        },
      },
    ],
    ['2021/08/Higher-Nov_Part#.pdf', '2021/08/Higher-Ans-Nov_Part#.pdf'],
    [
      {
        pattern: '2021/08/Higher-Plus-Nov_Part#.pdf',
        exceptions: {
          2: '2022/11/Higher-Plus-Nov_Part2.pdf',
        },
      },
      {
        pattern: '2021/08/Higher-Plus-Ans-Nov_Part#.pdf',
        exceptions: {
          9: '2024/11/Higher-Plus-Ans-Nov_Part9.pdf',
        },
      },
    ],
  ],
  // December
  [
    [
      '2021/02/Dec-Foundation-Book_Part#.pdf',
      {
        pattern: '2021/02/Foundation-Ans-Dec-#.pdf',
        exceptions: {
          1: '2021/02/Found-Ans-Dec-1.pdf',
          2: '2021/02/Found-Ans-Dec-2.pdf',
          3: '2016/10/dec-3-f.pdf',
          4: '2021/02/Found-Ans-Dec-4.pdf',
          5: '2021/02/Found-Ans-Dec-5.pdf',
          17: '2016/10/dec-17-f.pdf',
          31: '2021/02/Found-Ans-Dec-31.pdf',
        },
      },
    ],
    [
      '2021/07/Dec-FP_Part#.pdf',
      {
        pattern: '2021/08/Dec-FP-Ans_Part#.pdf',
        exceptions: {
          5: '2016/10/dec-5-fp.pdf',
          14: '2016/10/dec-14-fp.pdf',
        },
      },
    ],
    [
      '2021/08/Higher-Dec_Part#.pdf',
      {
        pattern: '2021/08/Higher-Ans-Dec_Part#.pdf',
        exceptions: {
          31: '2022/01/Higher-Ans-Dec_Part31.pdf',
        },
      },
    ],
    ['2021/08/Higher-Plus-Dec_Part#.pdf', '2021/09/Higher-Plus-Ans-Dec_Part#.pdf'],
  ],
]

// The same calendar is used every year, including a separate 29 February entry.
export const monthLengths = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

export function dailyLinks(level: Level, month: number, day: number) {
  const pair = calendar[month - 1]?.[level]
  if (!pair || !Number.isInteger(day) || day < 1 || day > monthLengths[month - 1]) {
    throw new RangeError('Invalid Corbettmaths level or calendar day')
  }
  function pdf(series: Series) {
    const file = typeof series === 'string' ? series : series.exceptions[day] ?? series.pattern
    return 'https://corbettmaths.com/wp-content/uploads/' + file.replace('#', String(day))
  }
  return { worksheet: pdf(pair[0]), solutions: pdf(pair[1]) }
}
