import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Database } from "../types/database";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { CloudBackend } from "../storage/CloudStorage";
import { makeSupabaseBackend } from "../storage/supabaseBackend";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim();
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
let client: SupabaseClient<Database> | null = null;

export function getSupabaseClient(): SupabaseClient<Database> | null {
  if (!url || !key) return null;
  if (key.startsWith("sb_secret_")) throw new Error("Use a publishable Supabase key in the app.");
  if (!client) client = createClient<Database>(url, key, {
    auth: {
      storage: AsyncStorage,
      storageKey: "along-supabase-auth-v1",
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
    global: { fetch: async (input, init) => {
      const controller = new AbortController();
      const cancel = () => controller.abort();
      if (init?.signal?.aborted) controller.abort();
      init?.signal?.addEventListener("abort", cancel);
      const timeout = setTimeout(cancel, 5000);
      try { return await fetch(input, { ...init, signal: controller.signal }); }
      finally { clearTimeout(timeout); init?.signal?.removeEventListener("abort", cancel); }
    } },
  });
  return client;
}

export function createSupabaseBackend(): CloudBackend | null {
  return url && key ? makeSupabaseBackend(() => getSupabaseClient()!, url.replace(/\/$/, "")) : null;
}
