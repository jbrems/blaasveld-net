/** A checkpoint, the end of a race or a collision. */
export type GameSound = 'chime' | 'finish' | 'crash'

const VOLUME = 0.5
const CHIME = { chime: [880, 1318.5], finish: [659.3, 880, 1108.7, 1318.5] } as const

export interface EngineSound {
  /** Sound may only start after a click or a key. */
  start: () => void
  /** Matches the engine to the speed, or silences it. */
  setEngine: (speed: number, isRunning: boolean) => void
  play: (sound: GameSound) => void
  setMuted: (isMuted: boolean) => void
  dispose: () => void
}

/**
 * A puttering engine, chimes and a thud for a crash, made on the spot without sound files.
 * @param calmSpeed - The speed at which the engine purrs calmly, in metres per second.
 */
export function createEngineSound(calmSpeed: number): EngineSound {
  let context: AudioContext | undefined
  let master: GainNode | undefined
  let engine: { pitch: AudioParam, putter: AudioParam, volume: AudioParam } | undefined
  let muted = false
  return { start, setEngine, play, setMuted, dispose }

  function start() {
    if (context) {
      void context.resume()
      return
    }
    context = new AudioContext()
    master = new GainNode(context, { gain: muted ? 0 : VOLUME })
    master.connect(context.destination)
    engine = createEngine(context, master)
  }

  function setEngine(speed: number, isRunning: boolean) {
    if (!context || !engine) return
    const effort = Math.max(0.5, speed / calmSpeed)
    engine.pitch.setTargetAtTime(62 * effort ** 0.7, context.currentTime, 0.1)
    engine.putter.setTargetAtTime(17 * effort, context.currentTime, 0.1)
    engine.volume.setTargetAtTime(isRunning ? 0.16 : 0, context.currentTime, 0.08)
  }

  function play(sound: GameSound) {
    if (!context || !master) return
    if (sound === 'crash') {
      playThud(context, master)
      return
    }
    for (const [index, frequency] of CHIME[sound].entries()) playNote(context, master, frequency, index * 0.09)
  }

  function setMuted(isMuted: boolean) {
    muted = isMuted
    if (context) master?.gain.setTargetAtTime(muted ? 0 : VOLUME, context.currentTime, 0.02)
  }

  function dispose() {
    void context?.close()
  }
}

function createEngine(context: AudioContext, output: AudioNode) {
  const cylinders = new OscillatorNode(context, { type: 'sawtooth', frequency: 62 })
  const muffler = new BiquadFilterNode(context, { type: 'lowpass', frequency: 420 })
  const volume = new GainNode(context, { gain: 0 })
  const putter = new OscillatorNode(context, { type: 'sine', frequency: 17 })
  const tremble = new GainNode(context, { gain: 0.5 })
  const pulse = new GainNode(context, { gain: 0.7 })
  putter.connect(tremble).connect(pulse.gain)
  cylinders.connect(muffler).connect(pulse).connect(volume).connect(output)
  cylinders.start()
  putter.start()
  return { pitch: cylinders.frequency, putter: putter.frequency, volume: volume.gain }
}

function playNote(context: AudioContext, output: AudioNode, frequency: number, delay: number) {
  const from = context.currentTime + delay
  const note = new OscillatorNode(context, { type: 'triangle', frequency })
  const volume = new GainNode(context, { gain: 0 })
  volume.gain.setValueAtTime(0, from)
  volume.gain.linearRampToValueAtTime(0.35, from + 0.01)
  volume.gain.exponentialRampToValueAtTime(0.001, from + 0.5)
  note.connect(volume).connect(output)
  note.start(from)
  note.stop(from + 0.5)
}

function playThud(context: AudioContext, output: AudioNode) {
  const seconds = 0.6
  const noise = new AudioBuffer({ length: context.sampleRate * seconds, sampleRate: context.sampleRate })
  const samples = noise.getChannelData(0)
  for (let index = 0; index < samples.length; index++) samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length) ** 3
  const source = new AudioBufferSourceNode(context, { buffer: noise })
  source.connect(new BiquadFilterNode(context, { type: 'lowpass', frequency: 700 })).connect(output)
  source.start()
}
