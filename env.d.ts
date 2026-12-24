/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY?: string
  readonly VITE_FIREBASE_AUTH_DOMAIN?: string
  readonly VITE_FIREBASE_PROJECT_ID?: string
  readonly VITE_FIREBASE_APP_ID?: string
  readonly VITE_CANVA_CLIENT_ID?: string
  readonly VITE_CANVA_REDIRECT_URI?: string
  readonly VITE_CANVA_PROXY_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

interface DocumentPictureInPictureOptions {
  width?: number;
  height?: number;
  disallowReturnToOpener?: boolean;
  preferInitialWindowPlacement?: boolean;
}

interface DocumentPictureInPictureEvent extends Event {
  readonly window: Window;
}

interface DocumentPictureInPicture {
  readonly window: Window | null;
  requestWindow(options?: DocumentPictureInPictureOptions): Promise<Window>;
  addEventListener(
    type: 'enter',
    listener: (event: DocumentPictureInPictureEvent) => void,
    options?: boolean | AddEventListenerOptions,
  ): void;
  removeEventListener(
    type: 'enter',
    listener: (event: DocumentPictureInPictureEvent) => void,
    options?: boolean | EventListenerOptions,
  ): void;
}

interface Window {
  documentPictureInPicture?: DocumentPictureInPicture;
}
