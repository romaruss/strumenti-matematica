import { createApp, h, onBeforeUnmount, ref, type App, type Ref } from 'vue';
import TimerPiP from '@/components/timer/TimerPiP.vue';
import type { TimerStyle } from '@/utils/toolConfig';

interface UseTimerPiPOptions {
  remainingMs: Ref<number>;
  durationMs: Ref<number>;
  isRunning: Ref<boolean>;
  isFinished: Ref<boolean>;
  style: Ref<TimerStyle>;
  onToggle: () => void;
  onReset: () => void;
  onAddMinute: () => void;
  onRefresh: () => void;
}

const PIP_WIDTH = 300;
const PIP_HEIGHT = 230;
const SUPPORT_MESSAGE =
  'La finestra sempre in primo piano non è supportata da questo browser. Usa Chrome, Edge o Opera su computer.';
const OPEN_ERROR_MESSAGE =
  'Impossibile aprire la finestra sempre in primo piano. Verifica che il browser la supporti e che la pagina sia aperta in HTTPS.';

function copyStyles(targetDocument: Document) {
  for (const sheet of Array.from(document.styleSheets)) {
    let cssText: string;
    try {
      cssText = Array.from(sheet.cssRules)
        .map((rule) => rule.cssText)
        .join('\n');
    } catch {
      continue;
    }
    if (!cssText) continue;
    const style = targetDocument.createElement('style');
    style.textContent = cssText;
    targetDocument.head.appendChild(style);
  }
  for (const node of Array.from(document.querySelectorAll('link[rel="stylesheet"]'))) {
    const link = targetDocument.createElement('link');
    link.rel = 'stylesheet';
    link.href = (node as HTMLLinkElement).href;
    targetDocument.head.appendChild(link);
  }
  const viewport = targetDocument.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1.0';
  targetDocument.head.appendChild(viewport);
}

export function useTimerPiP(options: UseTimerPiPOptions) {
  const supported =
    typeof window !== 'undefined' &&
    typeof window.documentPictureInPicture?.requestWindow === 'function';
  const isOpen = ref(false);
  const error = ref('');

  let pipWindow: Window | null = null;
  let pipApp: App<Element> | null = null;
  let syncInterval: { window: Window; id: number } | null = null;

  function stopSync() {
    if (!syncInterval) return;
    try {
      syncInterval.window.clearInterval(syncInterval.id);
    } catch {
      /* ignora */
    }
    syncInterval = null;
  }

  function unmountApp() {
    if (!pipApp) return;
    try {
      pipApp.unmount();
    } catch {
      /* ignora */
    }
    pipApp = null;
  }

  function resetState() {
    stopSync();
    unmountApp();
    pipWindow = null;
    isOpen.value = false;
  }

  function close() {
    const win = pipWindow;
    resetState();
    if (win && !win.closed) {
      try {
        win.close();
      } catch {
      /* ignora */
    }
    }
  }

  async function open() {
    error.value = '';
    if (!supported) {
      error.value = SUPPORT_MESSAGE;
      return;
    }
    if (pipWindow && !pipWindow.closed) {
      pipWindow.focus();
      return;
    }

    try {
      const api = window.documentPictureInPicture;
      if (!api) {
        error.value = SUPPORT_MESSAGE;
        return;
      }
      const win = await api.requestWindow({ width: PIP_WIDTH, height: PIP_HEIGHT });
      pipWindow = win;

      const pipDocument = win.document;
      pipDocument.title = 'Timer di classe';
      pipDocument.documentElement.lang = 'it';
      copyStyles(pipDocument);
      pipDocument.body.style.margin = '0';
      pipDocument.body.style.overflow = 'hidden';
      pipDocument.body.style.height = '100vh';

      const mount = pipDocument.createElement('div');
      mount.style.height = '100%';
      mount.style.width = '100%';
      pipDocument.body.appendChild(mount);

      pipApp = createApp({
        name: 'TimerPiPWindow',
        setup() {
          return () =>
            h(TimerPiP, {
              remainingMs: options.remainingMs.value,
              durationMs: options.durationMs.value,
              running: options.isRunning.value,
              finished: options.isFinished.value,
              style: options.style.value,
              onToggle: options.onToggle,
              onReset: options.onReset,
              onAddMinute: options.onAddMinute,
              onClose: close,
            });
        },
      });
      pipApp.mount(mount);

      options.onRefresh();
      syncInterval = { window: win, id: win.setInterval(() => options.onRefresh(), 200) };
      isOpen.value = true;

      win.addEventListener(
        'pagehide',
        () => {
          if (pipWindow === win) resetState();
        },
        { once: true },
      );
    } catch {
      const win = pipWindow;
      resetState();
      if (win && !win.closed) {
        try {
          win.close();
        } catch {
      /* ignora */
    }
      }
      error.value = OPEN_ERROR_MESSAGE;
    }
  }

  async function toggle() {
    if (isOpen.value) {
      close();
      return;
    }
    await open();
  }

  onBeforeUnmount(close);

  return { supported, isOpen, error, open, close, toggle };
}
