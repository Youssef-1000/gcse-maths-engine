import { ExamCountdown } from './ExamCountdown'
import type { Study } from './state'
import { href } from './sections'
import type { Level } from '../engine/index.ts'
import { ArrowRight, Info } from 'lucide-preact'
import { useRef } from 'preact/hooks'
import forge from './assets/forge.svg'
import gems from './assets/connections.svg'
import crown from './assets/gauntlet.svg'
import { BetaVote } from './BetaVote'
import './beta-games.css'
import compass from './assets/compass.svg'
import { levels } from './levels'
import { Modal } from './Modal'
import { ResourceMap } from './ResourceMap'

function Signal({ index }: { index: number }) {
  return (
    <span class="signal" aria-hidden="true">
      {levels.map((_, i) => (
        <i key={i} style={{ height: 8 + 5 * i + 'px', opacity: i <= index ? 1 : 0.22 }} />
      ))}
    </span>
  )
}

export function Home({ study }: { study: Study }) {
  const info = useRef<HTMLDialogElement>(null)
  return (
    <>
      <div class="hero">
        <div class="wrap">
          <h1>
            Don't know where to begin?
            <br />
            <span>
              Start here.
              <svg aria-hidden="true" viewBox="0 0 356 20">
                <path d="M4 16 Q145 -9 350 9Q359 11 350 14Q169 5 5 20Q0 20 4 16Z" fill="#ff9148" />
              </svg>
            </span>
          </h1>
          <p>Discover the right resources for your level, so you can improve in Mathematics</p>
        </div>
        <ResourceMap />
      </div>
      <section class="wrap beta-games" aria-labelledby="daily-game-title">
        <div>
          <h2 id="daily-game-title">We need your help</h2>
          <p>We’re testing new daily games. Try them out and help us decide which ones to keep.</p>
        </div>
        <a href={href('gauntlet')}>
          <span class="game-invite">Play </span>
          <img src={crown} alt="" />
          <div>
            <h3>Grade 9 Gauntlet <span class="beta-chip">Beta</span></h3>
            <p>9 levels. 3 lives. Can you reach Grade 9?</p>
          </div>
          <ArrowRight aria-hidden="true" />
        </a>
        <a href={href('connections')}>
          <span class="game-invite">Play </span>
          <img src={gems} alt="" />
          <div>
            <h3>Maths Connections <span class="beta-chip">Beta</span></h3>
            <p>16 tiles. 4 hidden links. Can you spot them?</p>
          </div>
          <ArrowRight aria-hidden="true" />
        </a>
        <a href={href('forge')}>
          <span class="game-invite">Play </span>
          <img src={forge} alt="" />
          <div>
            <h3>Equation Forge <span class="beta-chip">Beta</span></h3>
            <p>Can you turn today’s story into an equation?</p>
          </div>
          <ArrowRight aria-hidden="true" />
        </a>
        <BetaVote />
      </section>
      <section class="wrap home">
        <div class="row">
          <h2>What level are you?</h2>
          <button class="text-button help" onClick={() => info.current?.showModal()}>
            <Info size={18} />
            How levels work
          </button>
        </div>
        <div class="levels">
          {levels.map(({ name, image, Diagram, grades }, index) => (
            <a
              key={name}
              class={`level tone${index}`}
              href={href('dashboard')}
              onClick={() => study.select(index as Level)}
            >
              <img class="scene" src={image} alt="" />
              <Diagram />
              <Signal index={index} />
              <span class="round">
                <ArrowRight size={21} />
              </span>
              <h3>{name}</h3>
              <span class="grades">Grades {grades}</span>
            </a>
          ))}
        </div>
        <div class="diagnostic-callout">
          <img src={compass} alt="" />
          <div>
            <h3>Not sure which level you're at?</h3>
            <p>Take our diagnostic assessment to find your recommended starting point.</p>
          </div>
          <a class="button" href={href('diagnostic')}>
            Find my level <ArrowRight size={20} />
          </a>
        </div>
        <ExamCountdown study={study} />
        <Modal dialogRef={info} title="How levels work">
          <p>
            These are practice levels, separate from the two official exam tiers. The grades are rough
            guides. You can change level whenever you like.
          </p>
          {levels.map(({ name, grades, focus }, i) => (
            <div class={`explain tone${i}`} key={name}>
              <Signal index={i} />
              <div>
                <strong>
                  {name} · Grades {grades}
                </strong>
                <p>{focus}</p>
              </div>
            </div>
          ))}
          <a class="text-button" href={href('diagnostic')}>
            Try the diagnostic <ArrowRight size={18} />
          </a>
        </Modal>
      </section>
      <section class="wrap home-purpose" aria-labelledby="purpose-title">
        <h2 id="purpose-title">
          Free GCSE maths resources, <span>it’s all here</span>
        </h2>
        <p>
          SpawnPoint Maths helps anyone learning maths find all the resources they need in one place.
          You’ll find daily practice, topic questions, past papers and more.
          Choose your level to find questions that suit you. If the questions you’re working on feel
          too difficult, start with simpler ones and build your confidence. If you’re aiming for a
          higher grade, you’ll find the challenging questions you’ve been looking for.
        </p>
        <a class="text-button website-link" href={href('websites')}>
          Recommended websites <ArrowRight size={18} aria-hidden="true" />
        </a>
      </section>
    </>
  )
}
