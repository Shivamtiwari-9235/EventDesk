import { createBrowserClient } from "@supabase/ssr";

let browserClient;
let browserClientConfig;

export function createClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anonKey) throw new Error("Missing public configuration.");

  if (!browserClient || browserClientConfig?.url !== url || browserClientConfig?.anonKey !== anonKey) {
    browserClient = createBrowserClient(url, anonKey, { isSingleton: false });
    browserClientConfig = { url, anonKey };
  }

  return browserClient;
}
