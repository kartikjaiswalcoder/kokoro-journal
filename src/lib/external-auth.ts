import { createMiddleware } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";

const URL = "https://rgijwdbysyurxhnbchee.supabase.co";
const KEY = "sb_publishable_FkjVi0qvVf0d1nGHYDMDDA_dkeiig9L"; 

export const requireExternalAuth = createMiddleware({ type: "function" }).server(
  async ({ next }) => {
    const authHeader = getRequest()?.headers.get("authorization");
    if (!authHeader?.startsWith("Bearer ")) throw new Error("Unauthorized");
    const token = authHeader.slice(7);
    if (token.split(".").length !== 3) throw new Error("Unauthorized");

    const supabase = createClient<Database>(URL, KEY, {
      global: {
        headers: { Authorization: `Bearer ${token}` },
        fetch: (input, init) => {
          const headers = new Headers(init?.headers);
          if (headers.get("Authorization") === `Bearer ${KEY}`) headers.delete("Authorization");
          headers.set("apikey", KEY);
          return fetch(input, { ...init, headers });
        },
      },
      auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    });

    const { data, error } = await supabase.auth.getClaims(token);
    if (error || !data?.claims?.sub) throw new Error("Unauthorized");

    return next({ context: { supabase, userId: data.claims.sub, claims: data.claims } });
  },
);
