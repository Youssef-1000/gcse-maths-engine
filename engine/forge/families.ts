import { stretch } from './families/stretch.ts'
import { core } from './families/core.ts'
import { starter } from './families/starter.ts'
import type { Family } from './types.ts'

export const families: Family[] = [...starter, ...core, ...stretch]
