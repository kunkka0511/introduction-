export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Timestamps = {
  created_at: string;
  updated_at: string;
};

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Timestamps & { id: string; email: string; full_name: string | null; is_admin: boolean };
        Insert: { id: string; email: string; full_name?: string | null; is_admin?: boolean };
        Update: { email?: string; full_name?: string | null; is_admin?: boolean };
      };
      projects: {
        Row: Timestamps & {
          id: string; slug: string; title: string; summary: string | null; category: string | null;
          year: number | null; role: string | null; technologies: string[]; client_name: string | null;
          live_url: string | null; repository_url: string | null; video_url: string | null;
          challenge: string | null; process: string | null; solution: string | null; result: string | null;
          metrics: Json; confidentiality_status: 'public' | 'confidential' | 'private';
          featured: boolean; published: boolean; display_order: number;
          seo_title: string | null; seo_description: string | null;
        };
        Insert: Partial<Database['public']['Tables']['projects']['Row']> & { slug: string; title: string };
        Update: Partial<Database['public']['Tables']['projects']['Row']>;
      };
      galleries: {
        Row: Timestamps & {
          id: string; slug: string; title: string; description: string | null;
          featured: boolean; published: boolean; display_order: number;
        };
        Insert: Partial<Database['public']['Tables']['galleries']['Row']> & { slug: string; title: string };
        Update: Partial<Database['public']['Tables']['galleries']['Row']>;
      };
      media: {
        Row: Timestamps & {
          id: string; storage_bucket: string; storage_path: string; thumbnail_path: string | null;
          media_type: 'image' | 'video' | 'poster' | 'document'; mime_type: string; file_size: number;
          width: number; height: number; aspect_ratio: number; title: string; caption: string | null;
          alt_text: string; tags: string[]; category: string; focal_x: number; focal_y: number;
          dominant_color: string | null; featured: boolean; published: boolean; display_order: number;
          created_by: string | null;
        };
        Insert: Partial<Database['public']['Tables']['media']['Row']> & {
          storage_bucket: string; storage_path: string; media_type: string; mime_type: string;
          file_size: number; title: string; alt_text: string;
        };
        Update: Partial<Database['public']['Tables']['media']['Row']>;
      };
      project_media: {
        Row: { project_id: string; media_id: string; display_order: number; is_cover: boolean; created_at: string };
        Insert: { project_id: string; media_id: string; display_order?: number; is_cover?: boolean };
        Update: { display_order?: number; is_cover?: boolean };
      };
      gallery_media: {
        Row: { gallery_id: string; media_id: string; display_order: number; is_cover: boolean; created_at: string };
        Insert: { gallery_id: string; media_id: string; display_order?: number; is_cover?: boolean };
        Update: { display_order?: number; is_cover?: boolean };
      };
      site_settings: {
        Row: Timestamps & { key: string; value: Json; published: boolean };
        Insert: { key: string; value?: Json; published?: boolean };
        Update: { value?: Json; published?: boolean };
      };
    };
    Views: Record<string, never>;
    Functions: {
      is_admin: { Args: Record<string, never>; Returns: boolean };
      can_read_storage_object: {
        Args: { requested_bucket: string; requested_path: string };
        Returns: boolean;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}
