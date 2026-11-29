// Public values only. Never put a service key, bot token, DB password or JWT secret here.
export const CONFIG = {
  SUPABASE_URL: 'https://seajqmljwajmbvcxvhvn.supabase.co',
  SUPABASE_ANON_KEY: 'sb_publishable_GvKbHzRXRn9HJzzpnsRP7g_-Y4J67TI',     // public publishable key, set at deploy time
  WORKER_URL: 'https://hotbeehoney-api.starlimitedcom.workers.dev',            // https URL of the hotbeehoney Worker
  BOT_USERNAME: 'hotbeehoneybot',
  PREVIEW_ALLOWED: false                       // synthetic preview via ?preview=1, set false in production
};
