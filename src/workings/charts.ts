type Bars = { heights: number[] } & ({ categories: string[] } | { edges: number[]; axis: string })

export const bars: Record<string, Bars> = {
  'june-2025-1f-7': { categories: ['10p', '20p', '50p', '£1'], heights: [12, 7, 8, 3] },
  'november-2024-1f-9': { categories: ['Tennis', 'Football', 'Cricket'], heights: [12, 17, 11] },
  'november-2023-1f-8': { categories: ['Castle', 'Farm', 'Museum'], heights: [11, 7, 6] },
  'june-2023-3f-9': { categories: ['Ximena', 'Martha', 'Kezia', 'Tabby'], heights: [7, 9, 1, 5] },
  'june-2025-1h-15': { axis: 'Weight (g)', edges: [0, 10, 30, 45, 60], heights: [3, 5, 8, 10] },
  'november-2024-2h-16': { axis: 'Distance (miles)', edges: [0, 5, 10, 20, 30, 50], heights: [2.2, 2.8, 1.5, 1.4, 0.3] },
  'june-2024-1h-13': { axis: 'Time (minutes)', edges: [0, 10, 30, 35, 50, 60], heights: [2, 3.5, 4.4, 2, 0.8] },
  'november-2023-2h-15': { axis: 'Time (seconds)', edges: [10, 12, 16, 19, 21, 26], heights: [1.5, 2.5, 5, 4.5, 1.4] },
  'june-2023-2h-16': { axis: 'Phone use (hours)', edges: [0, 20, 30, 40, 60], heights: [1.6, 3.6, 2.8, 1.2] },
}

export const boxes: Record<string, [number, number, number, number, number]> = {
  'november-2024-1h-9': [8, 25, 34, 42, 74],
  'june-2024-3h-11': [25, 35, 40, 47, 62],
  'november-2023-1h-11': [300, 780, 900, 1200, 1300],
  'june-2023-3h-11': [169, 174, 177, 180, 186],
}
