/**
 * Riproduce un suono (per default la campanella) in modo sicuro.
 * Ignora gli errori di autoplay bloccato dal browser.
 */
export function useSound(src = '/campanella.mp3') {
  let audio: HTMLAudioElement | null = null

  function play() {
    try {
      if (!audio) audio = new Audio(src)
      audio.currentTime = 0
      void audio.play().catch(() => {
        /* autoplay bloccato: nessun problema */
      })
    } catch {
      /* ambiente senza Audio: ignora */
    }
  }

  return { play }
}
