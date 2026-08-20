import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase, type Profile, type Project } from '../lib/supabaseClient';
import { ChecklistView } from './ChecklistView';

export function ProjectRoute({ profile }: { profile: Profile }) {
  const { projectId } = useParams();
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    if (!projectId) return;
    supabase
      .from('projects')
      .select('*')
      .eq('id', projectId)
      .maybeSingle()
      .then(({ data }) => setProject(data as Project | null));
  }, [projectId]);

  if (!project) return null;

  const backTo = profile.role === 'engineer' ? '/' : '/';

  return <ChecklistView profile={profile} project={project} userId={profile.id} backTo={backTo} />;
}
