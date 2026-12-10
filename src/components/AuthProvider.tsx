import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";

type Auth = {
  user: User | null;
  profile: Tables<"profiles"> | null;
  ready: boolean;
  roleReady: boolean;
  isRH: boolean;
  refreshProfile: () => Promise<void>;
};

const Context = createContext<Auth>({
  user: null,
  profile: null,
  ready: false,
  roleReady: false,
  isRH: false,
  refreshProfile: async () => {},
});

export const useAuth = () => useContext(Context);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Tables<"profiles"> | null>(null);
  const [ready, setReady] = useState(false);
  const [roleReady, setRoleReady] = useState(false);
  const [isRH, setIsRH] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();

  const refreshProfile = useCallback(async () => {
    const {
      data: { user: current },
    } = await supabase.auth.getUser();
    if (!current) {
      setProfile(null);
      setIsRH(false);
      setRoleReady(true);
      return;
    }
    const [{ data: profileData }, { data: roles }] = await Promise.all([
      supabase.from("profiles").select("*").eq("id", current.id).single(),
      supabase.from("user_roles").select("role").eq("user_id", current.id),
    ]);
    setProfile(profileData);
    setIsRH(!!roles?.some((r) => r.role === "rh"));
    setRoleReady(true);
  }, []);

  useEffect(() => {
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (
        event === "INITIAL_SESSION" ||
        event === "SIGNED_IN" ||
        event === "SIGNED_OUT" ||
        event === "USER_UPDATED"
      ) {
        const nextUser = session?.user ?? null;
        setUser(nextUser);
        setReady(true);
        if (!nextUser) {
          setProfile(null);
          setIsRH(false);
          setRoleReady(true);
        } else {
          setRoleReady(false);
        }
        if (event !== "INITIAL_SESSION") {
          void router.invalidate();
          if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
        }
      }
    });
    void supabase.auth.getUser().then(({ data }) => {
      if (active) {
        setUser(data.user);
        setReady(true);
        if (!data.user) setRoleReady(true);
      }
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [router, queryClient]);

  useEffect(() => {
    if (user) {
      setRoleReady(false);
      void refreshProfile();
    } else {
      setProfile(null);
      setIsRH(false);
      if (ready) setRoleReady(true);
    }
  }, [user, ready, refreshProfile]);

  return (
    <Context.Provider value={{ user, profile, ready, roleReady, isRH, refreshProfile }}>
      {children}
    </Context.Provider>
  );
}
