import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../components/AppShell';
import { supabase, type Profile, type Project } from '../lib/supabaseClient';
import { TOTAL_CHECKLIST_ITEMS } from '../lib/checklistData';
import './Dashboard.css';

interface DibujanteDashboardProps {
  profile: Profile;
}

export function DibujanteDashboard({ profile }: DibujanteDashboardProps) {
  const { t } = useTranslation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [progressByProject, setProgressByProject] = useState<Record<string, number>>({});

  useEffect(() => {
    supabase
      .from('projects')
      .select('*')
      .eq('assigned_to', profile.id)
      .order('created_at', { ascending: false })
      .then(async ({ data }) => {
        const list = (data as Project[]) ?? [];
        setProjects(list);
        const ids = list.map((p) => p.id);
        if (ids.length) {
          const { data: progressRows } = await supabase
            .from('checklist_progress')
            .select('project_id, checked')
            .in('project_id', ids);
          const counts: Record<string, number> = {};
          (progressRows ?? []).forEach((row) => {
            if (row.checked) counts[row.project_id] = (counts[row.project_id] ?? 0) + 1;
          });
          setProgressByProject(counts);
        }
      });
  }, [profile.id]);

  return (
    <AppShell
      profile={profile}
      title={t('dashboard.dibujante.title')}
      subtitle={t('dashboard.dibujante.subtitle')}
    >
      {projects.length === 0 ? (
        <div className="empty-state">{t('dashboard.dibujante.empty')}</div>
      ) : (
        <div className="project-list">
          {projects.map((p) => {
            const done = progressByProject[p.id] ?? 0;
            const pct = Math.round((done / TOTAL_CHECKLIST_ITEMS) * 100);
            return (
              <Link to={`/project/${p.id}`} className="project-card" key={p.id}>
                <div className="project-card__info">
                  <h3>{p.name}</h3>
                  {p.client && <span className="project-card__client">{p.client}</span>}
                </div>
                <div className="project-card__progress">
                  <span className="checklist-progress-summary__count">
                    {done}/{TOTAL_CHECKLIST_ITEMS}
                  </span>
                  <span>{pct}%</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </AppShell>
  );
}
