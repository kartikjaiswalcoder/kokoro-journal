import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === "SIGNED_IN") {
        try {
          localStorage.removeItem("kokoro:music");
        } catch {}
      }
      setSession(s);
      setLoading(false);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return { session, loading };
}

export async function signOut() {
  // scope "local" ends the session in this browser only; other devices stay signed in.
  await supabase.auth.signOut({ scope: "local" });
  try {
["kokoro_entries_v1", "kokoro_heading", "kokoro_longest_streak", "kokoro_streak_days", "kokoro_photo_urls_v2"].forEach((k) =>
  localStorage.removeItem(k),
);
    sessionStorage.removeItem("kokoro_photo_urls_v1");
  } catch {
    // ignore
  }
  window.location.reload();
}
