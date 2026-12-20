import { computed, onBeforeUnmount, ref } from 'vue';

export interface CountdownTimerOptions {
  onFinish?: () => void;
}

export function useCountdownTimer(options: CountdownTimerOptions = {}) {
  const durationMs = ref(0);
  const remainingMs = ref(0);
  const isRunning = ref(false);
  const isFinished = ref(false);
  const progress = computed(() =>
    durationMs.value > 0 ? Math.min(1, Math.max(0, remainingMs.value / durationMs.value)) : 0,
  );

  let endAt = 0;
  let frame: number | null = null;

  function cancelFrame() {
    if (frame !== null) {
      cancelAnimationFrame(frame);
      frame = null;
    }
  }

  function refresh() {
    if (!isRunning.value) return;
    remainingMs.value = Math.max(0, endAt - performance.now());
    if (remainingMs.value <= 0) {
      remainingMs.value = 0;
      isRunning.value = false;
      isFinished.value = true;
      cancelFrame();
      options.onFinish?.();
    }
  }

  function tick() {
    if (!isRunning.value) return;
    refresh();
    if (!isRunning.value || remainingMs.value <= 0) return;
    frame = requestAnimationFrame(tick);
  }

  function setDuration(ms: number) {
    const value = Math.max(0, Math.round(ms));
    durationMs.value = value;
    if (!isRunning.value) {
      remainingMs.value = value;
      isFinished.value = false;
    }
  }

  function start() {
    if (durationMs.value <= 0) return;
    if (isRunning.value) return;
    if (remainingMs.value <= 0 || isFinished.value) {
      remainingMs.value = durationMs.value;
      isFinished.value = false;
    }
    endAt = performance.now() + remainingMs.value;
    isRunning.value = true;
    cancelFrame();
    frame = requestAnimationFrame(tick);
  }

  function pause() {
    if (!isRunning.value) return;
    remainingMs.value = Math.max(0, endAt - performance.now());
    isRunning.value = false;
    cancelFrame();
  }

  function resume() {
    if (isRunning.value || isFinished.value || remainingMs.value <= 0) return;
    start();
  }

  function reset(ms?: number) {
    cancelFrame();
    isRunning.value = false;
    isFinished.value = false;
    if (typeof ms === 'number') durationMs.value = Math.max(0, Math.round(ms));
    remainingMs.value = durationMs.value;
  }

  function add(ms: number) {
    const delta = Math.max(0, Math.round(ms));
    if (!delta) return;
    durationMs.value += delta;
    remainingMs.value += delta;
    if (isRunning.value) endAt += delta;
    if (isFinished.value) {
      isFinished.value = false;
      isRunning.value = false;
    }
  }

  onBeforeUnmount(cancelFrame);

  return {
    durationMs,
    remainingMs,
    progress,
    isRunning,
    isFinished,
    setDuration,
    refresh,
    start,
    pause,
    resume,
    reset,
    add,
  };
}
