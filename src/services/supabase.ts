import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import Constants from 'expo-constants';

const supabaseUrl = process.env.SUPABASE_URL || 'https://fmwjtjzcrhcuajavptgn.supabase.co';
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZtd2p0anpjcmhjdWFqYXZwdGduIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTcxODE5MTEsImV4cCI6MjA3Mjc1NzkxMX0.WQepXSBFp8TE6E0co1aDTXdcax4_VZVQcmoeLsoUPlA';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Database types (we'll expand these as we build)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string;
          created_at: string;
          updated_at: string;
          display_name: string | null;
          timezone: string;
          phone_number: string | null;
          preferred_check_in_time: string;
          preferred_reflection_time: string;
          onboarding_completed: boolean;
          life_audit_completed: boolean;
          coaching_style: string;
          communication_preference: string;
        };
        Insert: {
          id: string;
          display_name?: string | null;
          timezone?: string;
          phone_number?: string | null;
          preferred_check_in_time?: string;
          preferred_reflection_time?: string;
          onboarding_completed?: boolean;
          life_audit_completed?: boolean;
          coaching_style?: string;
          communication_preference?: string;
        };
        Update: {
          display_name?: string | null;
          timezone?: string;
          phone_number?: string | null;
          preferred_check_in_time?: string;
          preferred_reflection_time?: string;
          onboarding_completed?: boolean;
          life_audit_completed?: boolean;
          coaching_style?: string;
          communication_preference?: string;
        };
      };
      goals: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          updated_at: string;
          title: string;
          description: string | null;
          category: string | null;
          status: string;
          target_date: string | null;
          priority: number;
          why_important: string | null;
          prerequisite_explanation: string | null;
          template_id: string | null;
          completion_percentage: number;
          last_activity_date: string | null;
        };
        Insert: {
          user_id: string;
          title: string;
          description?: string | null;
          category?: string | null;
          status?: string;
          target_date?: string | null;
          priority?: number;
          why_important?: string | null;
          prerequisite_explanation?: string | null;
          template_id?: string | null;
          completion_percentage?: number;
          last_activity_date?: string | null;
        };
        Update: {
          title?: string;
          description?: string | null;
          category?: string | null;
          status?: string;
          target_date?: string | null;
          priority?: number;
          why_important?: string | null;
          prerequisite_explanation?: string | null;
          template_id?: string | null;
          completion_percentage?: number;
          last_activity_date?: string | null;
        };
      };
      daily_todos: {
        Row: {
          id: string;
          user_id: string;
          task_id: string | null;
          created_at: string;
          title: string;
          description: string | null;
          scheduled_date: string;
          status: string;
          completed_at: string | null;
          suggested_time_slot: string | null;
          estimated_duration_minutes: number | null;
          motivation_note: string | null;
          connection_to_goal: string | null;
        };
        Insert: {
          user_id: string;
          task_id?: string | null;
          title: string;
          description?: string | null;
          scheduled_date: string;
          status?: string;
          completed_at?: string | null;
          suggested_time_slot?: string | null;
          estimated_duration_minutes?: number | null;
          motivation_note?: string | null;
          connection_to_goal?: string | null;
        };
        Update: {
          title?: string;
          description?: string | null;
          scheduled_date?: string;
          status?: string;
          completed_at?: string | null;
          suggested_time_slot?: string | null;
          estimated_duration_minutes?: number | null;
          motivation_note?: string | null;
          connection_to_goal?: string | null;
        };
      };
      life_audits: {
        Row: {
          id: string;
          user_id: string;
          created_at: string;
          updated_at: string;
          responses: any; // JSONB
          health_score: number | null;
          relationships_score: number | null;
          career_score: number | null;
          finances_score: number | null;
          personal_growth_score: number | null;
          mental_health_score: number | null;
          foundation_stability: number | null;
          change_capacity: number | null;
          context_summary: string | null;
        };
        Insert: {
          user_id: string;
          responses: any;
          health_score?: number | null;
          relationships_score?: number | null;
          career_score?: number | null;
          finances_score?: number | null;
          personal_growth_score?: number | null;
          mental_health_score?: number | null;
          foundation_stability?: number | null;
          change_capacity?: number | null;
          context_summary?: string | null;
        };
        Update: {
          responses?: any;
          health_score?: number | null;
          relationships_score?: number | null;
          career_score?: number | null;
          finances_score?: number | null;
          personal_growth_score?: number | null;
          mental_health_score?: number | null;
          foundation_stability?: number | null;
          change_capacity?: number | null;
          context_summary?: string | null;
        };
      };
    };
  };
}
