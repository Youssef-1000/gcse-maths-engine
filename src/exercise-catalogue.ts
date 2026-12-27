import { topicExercises, type TopicExercise } from './topic-exercises.ts'

export type Explanation = Pick<TopicExercise, 'hint' | 'steps' | 'answer'>
export type Exercise = Omit<TopicExercise, keyof Explanation> & (
  | Explanation
  | { file: string; hasHint: boolean }
)

// Node, static HTML and dev use the full source. The Vite production plugin
// replaces this module with the same references and one asset URL per paper.
export const catalogue: Exercise[] = topicExercises
