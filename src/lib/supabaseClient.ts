import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  // eslint-disable-next-line no-console
  console.error(
    'Faltam VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY. Copie .env.example para .env e preencha com os dados do seu projeto Supabase.',
  );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Role = 'engineer' | 'dibujante';

export interface Profile {
  id: string;
  full_name: string;
  role: Role;
}

export interface Project {
  id: string;
  name: string;
  client: string | null;
  created_by: string;
  assigned_to: string | null;
  created_at: string;
}

export interface ProgressRow {
  project_id: string;
  item_id: string;
  checked: boolean;
  checked_by: string | null;
  checked_at: string | null;
}
