export function ResourceMap() {
  return (
    <div class="resource-map">
      <svg class="resource-pin" viewBox="0 0 222 232" aria-hidden="true">
        <defs>
          <linearGradient id="pin-fill" x1="0" y1="0" x2=".75" y2="1">
            <stop stop-color="#00aa96" />
            <stop offset="1" stop-color="#007d71" />
          </linearGradient>
        </defs>
        <ellipse cx="127" cy="154" rx="74.4" ry="18" fill="var(--pin-shadow)" />
        <g transform="translate(71.56 35.56) scale(2.52)">
          <path
            fill="url(#pin-fill)"
            stroke="var(--pin-edge)"
            stroke-width="1.7"
            stroke-linejoin="round"
            d="M22 47C20 47 3 28 3 20a19 19 0 0 1 38 0c0 8-17 27-19 27"
          />
          <path fill="white" d="M8 27 19 9l6 10 4-6 8 14H30l-2-4-4 6-5-9-4 7Z" />
        </g>
      </svg>
      <div>
        <ul aria-label="Revision resources">
          <li>
            <svg viewBox="-19 -19 38 38" stroke="#f99338" aria-hidden="true">
              <rect x="-13.5" y="-11.5" width="27" height="25.5" rx="4.5" />
              <path d="M-13 -4H13M-7 -15V-9M7 -15V-9M-5 4l3.5 3.5L6 0" />
            </svg>
            Daily questions
          </li>
          <li>
            <svg viewBox="-19 -19 38 38" stroke="#8a64dd" aria-hidden="true">
              <path d="M0 -9Q-7 -14 -15 -11V11Q-6.5 8 0 13Q6 8 15 11V-11Q7 -14 0 -9V13" />
            </svg>
            Topic questions
          </li>
          <li>
            <svg viewBox="-19 -19 38 38" stroke="#338fe0" aria-hidden="true">
              <path d="M-8 -15H4L12 -7V11Q12 15 8 15H-8Q-12 15 -12 11V-11Q-12 -15 -8 -15ZM4 -15V-7H12M-5 0H5M-5 6H3" />
            </svg>
            Exam papers
          </li>
        </ul>
        <span class="map-more">and more…</span>
      </div>
    </div>
  )
}
