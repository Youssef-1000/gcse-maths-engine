import { renderToString } from 'preact-render-to-string'
import { TopicPage } from '../src/TopicPage'
import { Topics } from '../src/Topics'
import { TopicQuestion } from '../src/TopicQuestion'
import { topicByCode } from '../src/igcse-topics'
import { gradeLevel } from '../src/maths-genie'
import { href, type Page } from '../src/sections'
import { Websites } from '../src/Websites'
import { Spicy } from '../src/Spicy'
import { Boundaries } from '../src/Boundaries'
import { Papers } from '../src/Papers'

// Render the same resources as the interactive site. The browser applies saved
// preferences on startup. No personal data or date-dependent PDFs enter the build.
export function staticContent(page: Page) {
  const [key, slug] = page.key.split('/')
  function content() {
    if (['scroll', 'recall', 'plan'].includes(key)) return (
      <article>
        <h1>{page.title.split(' – ')[0]}</h1>
        <p>{page.description}</p>
        <p>Enable JavaScript to revise. Your answers stay on this device.</p>
        <a href={href('scroll')}>For You</a>{' '}
        <a href={href('recall')}>Formula Recall</a>{' '}
        <a href={href('plan')}>Your revision plan</a>
      </article>
    )
    if (key === 'connections') return (
      <article>
        <h1>Maths Connections</h1>
        <p>Beta · {page.description}</p>
        <h2>How to play</h2>
        <p>Select four tiles with a mathematical link. Find four groups before your fourth mistake.
          Both difficulty levels refresh at midnight UK time.</p>
        <p>Enable JavaScript to play or <a href={href('topics')}>browse revision topics</a>.</p>
      </article>
    )
    if (key === 'gauntlet') return (
      <article>
        <h1>Grade 9 Gauntlet</h1>
        <p>Beta · {page.description}</p>
        <h2>How to play</h2>
        <p>Everyone gets the same nine questions. Solve the current one to advance. A mistake costs one life.
          You get one run per UK day. Your progress stays on this browser.</p>
        <p>Enable JavaScript to play or <a href={href('topics')}>browse revision topics</a>.</p>
      </article>
    )
    if (key === 'forge') return (
      <article class="narrow">
        <h1>Equation Forge</h1>
        <p>Beta · {page.description}</p>
        <h2>How to play</h2>
        <p>Find the missing number, then choose what the unknown means. Build an equation from the story and solve it.
          A new puzzle arrives at midnight UK time. Your daily results stay in this browser.</p>
        <p>Enable JavaScript to play. You can also <a href={href('topics')}>browse revision topics</a>.</p>
      </article>
    )
    if (key === 'websites') return <Websites />
    if (key === 'topic') {
      const topic = topicByCode(slug)!
      return <TopicPage topic={topic} level={gradeLevel(topic.grade)} />
    }
    if (key === 'topics') return <Topics level={0} search={false} />
    if (key === 'question') return <TopicQuestion id={slug} />
    if (key === 'spicy') return <Spicy />
    if (key === 'boundaries') return <Boundaries defaultBoard="edexcel" defaultTier="Foundation" />
    if (key === 'exam') return <Papers level={0} />
    return (
      <>
        <h1>{page.title}</h1>
        <p>{page.description}</p>
        {key === 'home' && <>
          <h2>Your next scroll could improve your maths.</h2>
          <a href={href('scroll')}>Start Scrolling</a>
          <h2>We need your help</h2>
          <p>Try our daily maths challenges and help us decide which ones to keep.</p>
          <a href={href('gauntlet')}>Play Grade 9 Gauntlet</a>{' '}
          <a href={href('connections')}>Play Maths Connections</a>{' '}
          <a href={href('forge')}>Play Equation Forge</a>
        </>}
      </>
    )
  }
  return renderToString(
    <main class="wrap study">
      <nav class="subnav" aria-label="Revision">
        <a href={href('home')}>SpawnPoint Maths</a>
        <a href={href('topics')}>Topics</a>
        <a href={href('exam')}>Past papers</a>
      </nav>
      {content()}
    </main>,
  )
}
