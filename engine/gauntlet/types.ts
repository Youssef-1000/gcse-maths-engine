export type DiagramData =
  | { kind: 'triangle'; base: string; height: string; hypotenuse: string; angle?: string }
  | { kind: 'rectangle'; width: string; height: string }
  | { kind: 'circle'; radius: string; angle?: string }
  | { kind: 'table'; rows: string[][] }
  | { kind: 'strip'; filled: number; total: number }
  | { kind: 'angle'; degrees: number }
  | { kind: 'tangent'; point: string }
  | { kind: 'vector'; parts: [number, number] }
  | { kind: 'pictogram'; icons: number; value: number }
  | { kind: 'bars'; counts: [number, number, number]; step: number }
  | { kind: 'corner'; width: number; height: number; cutWidth: number; cutHeight: number }

export type Question = {
  grade: number
  family: string
  topic: string
  slug: string
  prompt: string
  formula?: string
  diagram?: DiagramData
  instruction?: string
  answer: string
  variable?: string
  unit?: string
  steps: string[]
}

export type Family = {
  id: string
  grade: number
  generate: (seed: number) => Question
}
