let audioContext: AudioContext | null = null
const bufferCache = new Map<string, Promise<AudioBuffer | null>>()

function getContext() {
  if (audioContext) return audioContext

  try {
    const AudioCtor =
      window.AudioContext ??
      (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    audioContext = AudioCtor ? new AudioCtor() : null
  } catch {
    audioContext = null
  }

  return audioContext
}

/**
 * Scarica e decodifica subito il suono, così al momento della domanda
 * è già pronto e parte senza attese.
 */
export function preloadSound(src = '/campanella.mp3') {
  const cached = bufferCache.get(src)
  if (cached) return cached

  const promise = (async () => {
    const context = getContext()
    if (!context) return null

    try {
      const response = await fetch(src)
      if (!response.ok) return null
      const data = await response.arrayBuffer()
      return await context.decodeAudioData(data)
    } catch {
      return null
    }
  })()

  bufferCache.set(src, promise)
  return promise
}

/**
 * Riproduce un suono (per default la campanella) in modo sicuro.
 * Ignora gli errori di autoplay bloccato dal browser.
 */
export function useSound(src = '/campanella.mp3') {
  const bufferPromise = preloadSound(src)

  async function playAsync() {
    const context = getContext()
    if (!context) return

    try {
      if (context.state === 'suspended') await context.resume()
      const buffer = await bufferPromise
      if (!buffer) return

      const source = context.createBufferSource()
      source.buffer = buffer
      source.connect(context.destination)
      source.start(0)
    } catch {
      /* autoplay bloccato o ambiente senza audio: ignora */
    }
  }

  function play() {
    void playAsync()
  }

  return { play }
}
