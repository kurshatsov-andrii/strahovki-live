export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.15"
  }
  public: {
    Tables: {
      blog_posts: {
        Row: {
          content: string
          created_at: string
          description: string
          id: string
          image_url: string | null
          is_published: boolean
          published_at: string
          seo_description: string | null
          seo_title: string | null
          slug: string
          source_url: string | null
          telegram_message_id: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          published_at: string
          seo_description?: string | null
          seo_title?: string | null
          slug: string
          source_url?: string | null
          telegram_message_id: number
          title: string
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          description?: string
          id?: string
          image_url?: string | null
          is_published?: boolean
          published_at?: string
          seo_description?: string | null
          seo_title?: string | null
          slug?: string
          source_url?: string | null
          telegram_message_id?: number
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      blog_slug_history: {
        Row: {
          blog_post_id: string
          slug: string
        }
        ComputedFields: never
        Insert: {
          blog_post_id: string
          slug: string
        }
        Update: {
          blog_post_id?: string
          slug?: string
        }
        Relationships: [
          {
            foreignKeyName: "blog_slug_history_blog_post_id_fkey"
            columns: ["blog_post_id"]
            isOneToOne: false
            referencedRelation: "blog_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          admin_note: string | null
          company: string | null
          created_at: string
          email: string | null
          id: string
          message: string | null
          name: string
          params: NonNullable<Json>
          phone: string
          price: number | null
          product: Database["public"]["Enums"]["insurance_product"] | null
          status: Database["public"]["Enums"]["lead_status"]
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          admin_note?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          name: string
          params?: NonNullable<Json>
          phone: string
          price?: number | null
          product?: Database["public"]["Enums"]["insurance_product"] | null
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Update: {
          admin_note?: string | null
          company?: string | null
          created_at?: string
          email?: string | null
          id?: string
          message?: string | null
          name?: string
          params?: NonNullable<Json>
          phone?: string
          price?: number | null
          product?: Database["public"]["Enums"]["insurance_product"] | null
          status?: Database["public"]["Enums"]["lead_status"]
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          address: string
          email: string
          facebook_url: string
          id: number
          instagram_url: string
          phone_primary: string
          phone_secondary: string
          telegram_url: string
          updated_at: string
          viber_url: string
          working_hours: string
        }
        ComputedFields: never
        Insert: {
          address?: string
          email?: string
          facebook_url?: string
          id?: number
          instagram_url?: string
          phone_primary?: string
          phone_secondary?: string
          telegram_url?: string
          updated_at?: string
          viber_url?: string
          working_hours?: string
        }
        Update: {
          address?: string
          email?: string
          facebook_url?: string
          id?: number
          instagram_url?: string
          phone_primary?: string
          phone_secondary?: string
          telegram_url?: string
          updated_at?: string
          viber_url?: string
          working_hours?: string
        }
        Relationships: []
      }
      tariffs: {
        Row: {
          base_price: number
          coefficients: NonNullable<Json>
          company: string
          created_at: string
          id: string
          is_active: boolean
          note: string | null
          per_day: boolean
          product: Database["public"]["Enums"]["insurance_product"]
          sort_order: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_price: number
          coefficients?: NonNullable<Json>
          company: string
          created_at?: string
          id?: string
          is_active?: boolean
          note?: string | null
          per_day?: boolean
          product: Database["public"]["Enums"]["insurance_product"]
          sort_order?: number
          updated_at?: string
        }
        Update: {
          base_price?: number
          coefficients?: NonNullable<Json>
          company?: string
          created_at?: string
          id?: string
          is_active?: boolean
          note?: string | null
          per_day?: boolean
          product?: Database["public"]["Enums"]["insurance_product"]
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role: "admin" | "user"
      insurance_product: "auto" | "green_card" | "travel" | "sport"
      lead_status: "new" | "in_progress" | "issued" | "rejected"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["admin", "user"],
      insurance_product: ["auto", "green_card", "travel", "sport"],
      lead_status: ["new", "in_progress", "issued", "rejected"],
    },
  },
} as const
