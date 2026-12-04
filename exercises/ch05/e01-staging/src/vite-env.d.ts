/// <reference types="vite/client" />

// The VITE_ variables this site uses, so that TypeScript knows them.
interface ImportMetaEnv {
  readonly VITE_TICKETS_API: string
}
