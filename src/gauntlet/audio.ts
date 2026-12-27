// Short synthesized effects. Audio starts only in response to a gesture.
export function effects() {
  let context: AudioContext | undefined
  function wake() {
    try {
      context ??= new AudioContext()
      if (context.state === 'suspended') void context.resume().catch(() => {})
    } catch { /* Audio is optional. */ }
  }
  function pulse(hz: number, end: number, length: number, volume: number, delay = 0, type: OscillatorType = 'sine') {
    if (!context || context.state !== 'running') return
    const source = context.createOscillator(), envelope = context.createGain()
    const t = context.currentTime + delay
    source.type = type
    source.frequency.setValueAtTime(hz, t)
    source.frequency.exponentialRampToValueAtTime(end, t + length)
    envelope.gain.setValueAtTime(0, t)
    envelope.gain.linearRampToValueAtTime(volume, t + .012)
    envelope.gain.exponentialRampToValueAtTime(.0001, t + length)
    source.connect(envelope).connect(context.destination)
    source.start(t)
    source.stop(t + length)
  }
  return {
    wake,
    close() {
      if (context) void context.close().catch(() => {})
      context = undefined
    },
    heartbeat() {
      pulse(96, 46, .22, .051)
      pulse(78, 42, .24, .04, .21)
    },
    play(cue: 'hit' | 'miss' | 'win' | 'fall') {
      if (cue === 'miss' || cue === 'fall') {
        pulse(310, 71, .27, .11, 0, 'triangle')
        pulse(121, 44, cue === 'fall' ? .85 : .3, .12, .06)
      } else {
        pulse(672, 960, .23, .065)
        pulse(1344, 1344, .4, .043, .08)
        if (cue === 'win') {
          pulse(85, 32, 1.5, .15, .55)
          for (const f of [430, 860, 1290, 1720]) pulse(f * .83, f, 1.65, .041, .72)
        }
      }
    },
  }
}
