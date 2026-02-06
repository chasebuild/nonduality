export type Json = string | number | boolean | null | { [key: string]: Json } | Json[];

export interface Database {
  public: {
    Tables: {
      Repository: {
        Row: {
          created_date: string;
          description: string | null;
          id: string;
          name: string;
          owner_id: string;
          star: number | null;
          updated_date: string;
          visibility: number;
          workspace_id: string;
        };
        Insert: {
          created_date?: string;
          description?: string | null;
          id?: string;
          name: string;
          owner_id?: string;
          star?: number | null;
          updated_date?: string;
          visibility?: number;
          workspace_id: string;
        };
        Update: {
          created_date?: string;
          description?: string | null;
          id?: string;
          name?: string;
          owner_id?: string;
          star?: number | null;
          updated_date?: string;
          visibility?: number;
          workspace_id?: string;
        };
      };
      RepositoryTab: {
        Row: {
          custom_name: string | null;
          id: number;
          last_access_date: string | null;
          repository_id: string | null;
          title: string;
          url: string;
        };
        Insert: {
          custom_name?: string | null;
          id?: number;
          last_access_date?: string | null;
          repository_id?: string | null;
          title?: string;
          url?: string;
        };
        Update: {
          custom_name?: string | null;
          id?: number;
          last_access_date?: string | null;
          repository_id?: string | null;
          title?: string;
          url?: string;
        };
      };
      Workspace: {
        Row: {
          created_date: string;
          description: string | null;
          id: string;
          name: string | null;
          update_date: string | null;
          visibility: number | null;
        };
        Insert: {
          created_date?: string;
          description?: string | null;
          id?: string;
          name?: string | null;
          update_date?: string | null;
          visibility?: number | null;
        };
        Update: {
          created_date?: string;
          description?: string | null;
          id?: string;
          name?: string | null;
          update_date?: string | null;
          visibility?: number | null;
        };
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      [_ in never]: never;
    };
    Enums: {
      [_ in never]: never;
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
}
