import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Auth = { user: User | null; profile: Tables<"profiles"> | null; ready: boolean; isRH: boolean; refreshProfile: () => Promise<void> };
const Context = createContext<Auth>({ user: null, profile: null, ready: false, isRH: false, refreshProfile: async () => {} });
export const useAuth = () => useContext(Context);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Tables<"profiles"> | null>(null);
  const [ready, setReady] = useState(false);
  const [isRH, setIsRH] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  async function refreshProfile() {
    const { data: { user: current } } = await supabase.auth.getUser();
    if (!current) { setProfile(null); return; }
    const { data } = await supabase.from("profiles").select("*").eq("id", current.id).single();
    setProfile(data);
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", current.id);
    setIsRH(!!roles?.some((r) => r.role === "rh"));
  }
  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "INITIAL_SESSION" || event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") {
        setUser(session?.user ?? null); setReady(true);
        if (!session) setProfile(null);
        if (event !== "INITIAL_SESSION") {
          void router.invalidate();
          if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
        }
      }
    });
    void supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setReady(true); } });
    return () => { active = false; subscription.unsubscribe(); };
  }, [router, queryClient]);
  useEffect(() => { if (user) void refreshProfile(); else { setProfile(null); setIsRH(false); } }, [user?.id]);
  return <Context.Provider value={{ user, profile, ready, isRH, refreshProfile }}>{children}</Context.Provider>;
}