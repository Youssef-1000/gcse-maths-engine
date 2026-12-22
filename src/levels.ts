import { Angles, Cylinder, Proportion, Vectors } from './SkyDiagrams'
import foothills from './assets/foothills.svg'
import lakes from './assets/lakes.svg'
import heights from './assets/heights.svg'
import summit from './assets/summit.svg'

export const levels = [
  {
    name: 'Foundation',
    grades: '1–3',
    image: foothills,
    Diagram: Angles,
    focus: 'Build confidence with the basics and short calculations.',
  },
  {
    name: 'Foundation Plus',
    grades: '4–5',
    image: lakes,
    Diagram: Cylinder,
    focus: 'Connect familiar methods and tackle multi-step questions.',
  },
  {
    name: 'Higher',
    grades: '6–7',
    image: heights,
    Diagram: Proportion,
    focus: 'Apply algebra and explore less familiar problems.',
  },
  {
    name: 'Higher Plus',
    grades: '8–9',
    image: summit,
    Diagram: Vectors,
    focus: 'Combine methods and explore more demanding reasoning.',
  },
] as const
