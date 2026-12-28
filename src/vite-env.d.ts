/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
  readonly VITE_LANDING_URL?: string;
  readonly VITE_API_URL?: string;
  readonly VITE_PORTAL_URL?: string;
  readonly VITE_ESCRITORIO?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
