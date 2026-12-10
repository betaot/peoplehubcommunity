import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const fmtDate = (iso: string) => new Date(iso).toLocaleDateString("pt-BR");

export function useNotices(enabled: boolean) {
  return useQuery({
    queryKey: ["notices"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("notices")
        .select("*")
        .order("pinned", { ascending: false })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
export function useAchievements(enabled: boolean) {
  return useQuery({
    queryKey: ["achievements"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("achievements")
        .select("*, achievement_likes(user_id)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
export function useSuggestions(enabled: boolean) {
  return useQuery({
    queryKey: ["suggestions"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("suggestions")
        .select("*, suggestion_votes(user_id)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
export function useCareRequests(enabled: boolean) {
  return useQuery({
    queryKey: ["care_requests"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("care_requests")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
export function useEvaluationSummary(enabled: boolean) {
  return useQuery({
    queryKey: ["evaluation_summary"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("evaluation_summary");
      if (error) throw error;
      return data ?? [];
    },
  });
}
export function useTrainingEnrollments(enabled: boolean) {
  return useQuery({
    queryKey: ["training_enrollments"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.from("training_enrollments").select("training_id");
      if (error) throw error;
      return data.map((row) => row.training_id);
    },
  });
}
export function useCourseProgress(enabled: boolean) {
  return useQuery({
    queryKey: ["course_progress"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.from("course_progress").select("course_id, progress");
      if (error) throw error;
      const map: Record<string, number> = {};
      for (const row of data) {
        map[row.course_id] = row.progress;
      }
      return map;
    },
  });
}
export function useNotifications(enabled: boolean) {
  return useQuery({
    queryKey: ["notifications"],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("user_notifications")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
}
export const useRefresh = () => {
  const qc = useQueryClient();
  return (key: string) => qc.invalidateQueries({ queryKey: [key] });
};
