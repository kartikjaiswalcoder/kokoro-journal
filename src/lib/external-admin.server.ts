import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const URL = "https://rgijwdbysyurxhnbchee.supabase.co";

export function getExternalAdmin() {
  const key = process.env["EXT_DB_SERVICE_KEY"];
  if (!key) throw new Error("Missing EXT_DB_SERVICE_KEY secret.");
  return createClient<Database>(URL, key, {
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_secret_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
  });
}
