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

export type ProjectType = 'surveillance' | 'conception' | 'other';
export type ProjectStatus = 'draft' | 'in_progress' | 'in_review' | 'approved';

export interface Project {
  id: string;
  name: string;
  client: string | null;
  created_by: string;
  assigned_to: string | null;
  created_at: string;
  project_type: ProjectType;
  project_type_other: string | null;
  folder_path: string | null;
  description: string | null;
  status: ProjectStatus;
  updated_at: string;
}

export interface ProjectChecklistItem {
  id: string;
  project_id: string;
  section_id: string;
  group_key: 'plan' | 'profil' | null;
  template_item_id: string | null;
  label_override: string | null;
  order_index: number;
  created_by: string | null;
  created_at: string;
}

export interface ChecklistItemProgress {
  project_checklist_item_id: string;
  checked: boolean;
  checked_by: string | null;
  checked_at: string | null;
}

export type FileCategory = 'brief' | 'deliverable';

export interface ProjectFile {
  id: string;
  project_id: string;
  storage_path: string;
  file_name: string;
  file_size: number | null;
  mime_type: string | null;
  category: FileCategory;
  uploaded_by: string | null;
  created_at: string;
}

export const PROJECT_FILES_BUCKET = 'project-files';
