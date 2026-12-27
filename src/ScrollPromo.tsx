import { ArrowRight } from 'lucide-preact'
import { href } from './sections'
import './scroll/promo.css'

export function ScrollPromo() {
  return (
    <section class="wrap sr-invite" aria-label="Scroll Revision">
      <div class="sr-ad">
        <div class="sr-caption">
          <span aria-hidden="true" class="sr-pages" /> Scroll Revision
        </div>
        <h2>Your next scroll could improve your maths.</h2>
        <p>
          GCSE-style questions adapt as you answer. Revise anywhere, spot tricky topics and get your own
          revision plan.
        </p>
        <div>
          <a class="sr-start" href={href('scroll')}>
            Start Scrolling <ArrowRight size={18} />
          </a>
          <a href={href('plan')}>My plan</a>
        </div>
      </div>
      <div class="sr-demo" aria-hidden="true">
        <div class="sr-stack">
          <div>
            <small>For You</small>
            <strong>Find the gradient</strong>
            <img width="150" height="65" alt="" src="./scroll-gradient.svg" />
            <span>½ ✓</span>
          </div>
          <div>
            <small>Next question</small>
            <strong>Expand the brackets</strong>
            <b>3(x + 4)</b>
            <span>3x + 12 ✓</span>
          </div>
          <div>
            <small>My plan</small>
            <strong>Ready for the desk</strong>
            <em>✓ Gradients</em>
            <em>○ Expanding</em>
            <em>○ Exam question</em>
          </div>
        </div>
        <span class="sr-lift">↑</span>
      </div>
    </section>
  )
}
