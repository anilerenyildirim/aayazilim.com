/// <reference types="astro/client" />

declare module '*.svg?raw' {
  const icerik: string;
  export default icerik;
}

interface ImportMetaEnv {
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_CF_ANALYTICS_TOKEN?: string;
}
