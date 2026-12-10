export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      achievement_likes: {
        Row: {
          achievement_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          achievement_id: string;
          user_id: string;
        };
        Update: {
          achievement_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "achievement_likes_achievement_id_fkey";
            columns: ["achievement_id"];
            isOneToOne: false;
            referencedRelation: "achievements";
            referencedColumns: ["id"];
          },
        ];
      };
      achievements: {
        Row: {
          author_id: string | null;
          author_name: string;
          created_at: string;
          id: string;
          team: string;
          text: string;
        };
        ComputedFields: never;
        Insert: {
          author_id?: string | null;
          author_name?: string;
          created_at?: string;
          id?: string;
          team?: string;
          text: string;
        };
        Update: {
          author_id?: string | null;
          author_name?: string;
          created_at?: string;
          id?: string;
          team?: string;
          text?: string;
        };
        Relationships: [];
      };
      anonymous_evaluations: {
        Row: {
          comment: string;
          id: string;
          month: string;
          peer: string;
          peer_score: number;
          scores: number[];
        };
        ComputedFields: never;
        Insert: {
          comment?: string;
          id?: string;
          month: string;
          peer: string;
          peer_score: number;
          scores: number[];
        };
        Update: {
          comment?: string;
          id?: string;
          month?: string;
          peer?: string;
          peer_score?: number;
          scores?: number[];
        };
        Relationships: [];
      };
      care_requests: {
        Row: {
          created_at: string;
          id: string;
          note: string;
          preferred_time: string;
          specialist: string;
          status: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          note?: string;
          preferred_time?: string;
          specialist: string;
          status?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          note?: string;
          preferred_time?: string;
          specialist?: string;
          status?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      course_progress: {
        Row: {
          course_id: string;
          progress: number;
          updated_at: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          course_id: string;
          progress?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          course_id?: string;
          progress?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      evaluation_receipts: {
        Row: {
          month: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          month: string;
          user_id: string;
        };
        Update: {
          month?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      notices: {
        Row: {
          body: string;
          created_at: string;
          id: string;
          pinned: boolean;
          title: string;
          type: string;
        };
        ComputedFields: never;
        Insert: {
          body: string;
          created_at?: string;
          id?: string;
          pinned?: boolean;
          title: string;
          type?: string;
        };
        Update: {
          body?: string;
          created_at?: string;
          id?: string;
          pinned?: boolean;
          title?: string;
          type?: string;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          display_name: string;
          id: string;
          job_title: string;
          team: string;
        };
        ComputedFields: never;
        Insert: {
          display_name?: string;
          id: string;
          job_title?: string;
          team?: string;
        };
        Update: {
          display_name?: string;
          id?: string;
          job_title?: string;
          team?: string;
        };
        Relationships: [];
      };
      shared_collections: {
        Row: {
          key: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
      suggestion_votes: {
        Row: {
          suggestion_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          suggestion_id: string;
          user_id: string;
        };
        Update: {
          suggestion_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "suggestion_votes_suggestion_id_fkey";
            columns: ["suggestion_id"];
            isOneToOne: false;
            referencedRelation: "suggestions";
            referencedColumns: ["id"];
          },
        ];
      };
      suggestions: {
        Row: {
          anonymous: boolean;
          author_id: string | null;
          author_name: string;
          category: string;
          created_at: string;
          id: string;
          status: string;
          text: string;
        };
        ComputedFields: never;
        Insert: {
          anonymous?: boolean;
          author_id?: string | null;
          author_name?: string;
          category: string;
          created_at?: string;
          id?: string;
          status?: string;
          text: string;
        };
        Update: {
          anonymous?: boolean;
          author_id?: string | null;
          author_name?: string;
          category?: string;
          created_at?: string;
          id?: string;
          status?: string;
          text?: string;
        };
        Relationships: [];
      };
      training_enrollments: {
        Row: {
          created_at: string;
          training_id: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          training_id: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          training_id?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_notifications: {
        Row: {
          created_at: string;
          id: string;
          read: boolean;
          text: string;
          to_path: string;
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          created_at?: string;
          id?: string;
          read?: boolean;
          text: string;
          to_path?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          read?: boolean;
          text?: string;
          to_path?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        ComputedFields: never;
        Insert: {
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
      user_state: {
        Row: {
          key: string;
          user_id: string;
          value: NonNullable<Json>;
        };
        ComputedFields: never;
        Insert: {
          key: string;
          user_id: string;
          value: NonNullable<Json>;
        };
        Update: {
          key?: string;
          user_id?: string;
          value?: NonNullable<Json>;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      evaluation_summary: {
        Args: Record<PropertyKey, never>;
        Returns: {
          avg_peer: number;
          avg_scores: number[];
          month: string;
          responses: number;
        }[];
      };
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
      submit_evaluation: {
        Args: {
          p_comment: string;
          p_month: string;
          p_peer: string;
          p_peer_score: number;
          p_scores: number[];
        };
        Returns: undefined;
      };
    };
    Enums: {
      app_role: "rh";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["rh"],
    },
  },
} as const;
