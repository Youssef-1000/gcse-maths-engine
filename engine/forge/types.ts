export type Difficulty = 'Starter' | 'Core' | 'Stretch'
export type Picture =
  | { kind: 'rectangle'; width: string; height: string; inner?: { width: string; height: string } }
  | { kind: 'triangle'; angles: [string, string, string]; degrees: [number, number, number] }
  | { kind: 'split'; labels: string[] }
export type Puzzle = {
  family: string
  title: string
  difficulty: Difficulty
  story: string
  // One definition for x, or a single paired definition for x and y.
  unknown: string
  distractors: [string, string]
  // Each line contains a canonical equation. Systems take two lines.
  equations: string[]
  // Vetted single-equation alternatives under the stated domain constraints.
  alternatives?: string[]
  // Numeric string (integer, finite decimal or fraction), one per variable.
  answers: string[]
  // Short affixes suitable for use beside the answer input.
  units: string[]
  interpretation: string
  hints: [string, string, string]
  steps: string[]
  // Misconception-specific prompts keyed by an example wrong equation.
  mistakes?: { equation: string; feedback: string }[]
  picture?: Picture
}
export type Family = {
  id: string
  name: string
  difficulty: Difficulty
  generate: (seed: number) => Puzzle
}
