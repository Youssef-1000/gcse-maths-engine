export function ResourceMap() {
  return (
    <div class="resource-map">
      <svg class="resource-pin" viewBox="0 0 222 232" aria-hidden="true">
        <g fill="none" stroke-width="3.25" stroke-linecap="round" opacity=".67">
          <path stroke="var(--daily-icon)" d="M143 86C183 86 176 40 207 40H211" />
          <path stroke="var(--topic-icon)" d="M143 95H209" />
          <path stroke="var(--exam-icon)" d="M143 104C183 104 176 150 207 150H211" />
        </g>
        <g class="pin-mark" transform="translate(49 46) scale(2.45)">
          <path
            fill="var(--pin-fill)"
            d="M22 47C20 47 3 28 3 20a19 19 0 0 1 38 0c0 8-17 27-19 27"
          />
          <path fill="var(--pin-mark)" d="M8 27 19 9l6 10 4-6 8 14H30l-2-4-4 6-5-9-4 7Z" />
        </g>
      </svg>
      <div>
        <ul aria-label="Revision resources">
          <li>
            <svg viewBox="-19 -19 38 38" stroke="var(--daily-icon)" aria-hidden="true">
              <rect x="-14.5" y="-13" width="29" height="28" rx="4" />
              <path d="M-14 -6.2H14 M-7 -16V-10M7 -16V-10 M4 -1H-3L-4 4Q1 1.6 3 4Q5.8 7 2.3 9.7Q-.5 11.5 -4 9" />
            </svg>
            Daily questions
          </li>
          <li>
            <svg viewBox="-19 -19 38 38" stroke="var(--topic-icon)" aria-hidden="true">
              <path d="M-16 13V-14L16 13Z M-9 6V1L-3 6Z M-16 -6H-12 M-16 0H-12 M-16 6H-12" />
            </svg>
            Topic questions
          </li>
          <li>
            <svg viewBox="-19 -19 38 38" stroke="var(--exam-icon)" aria-hidden="true">
              <path d="M-10 -16H4L14 -6V12Q14 16 10 16H-10Q-14 16 -14 12V-12Q-14 -16 -10 -16ZM4 -16V-6H14" />
              <path stroke-width="2.1" d="M-8 .5 0 9M-8 9 0 .5M3 0Q4.8 -3.3 7 -.8C8.5 1 5 2.4 3 4.6H8" />
            </svg>
            Exam papers
          </li>
        </ul>
        <span class="map-more">and more…</span>
      </div>
    </div>
  )
}
