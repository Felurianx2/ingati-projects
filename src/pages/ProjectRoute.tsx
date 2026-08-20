import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { supabase, type Profile, type Project } from '../lib/supabaseClient';
import { ProjectView } from './ProjectView';

export function ProjectRoute({ profile }: { profile: Profile }) {
  const { projectId } = useParams();
  const [project, setProject] = useState<Project | null>(null);

  const load = useCallback(async () => {
    if (!projectId) return;
    const { data } = await supabase.from('projects').select('*').eq('id', projectId).maybeSingle();
    setProject(data as Project | null);
  }, [projectId]);

  useEffect(() => {
    load();
    if (!projectId) return;
    // Assina mudanças na linha do projeto (briefing, status) pra refletir em
    // tempo real pro outro lado (engenheiro edita -> designer vê ao vivo, e
    // vice-versa quando o designer muda o status).
    const channel = supabase
      .channel(`project-row-${projectId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'projects', filter: `id=eq.${projectId}` },
        load,
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [projectId, load]);

  if (!project) return null;

  const backTo = '/';

  return <ProjectView profile={profile} project={project} userId={profile.id} backTo={backTo} />;
}
