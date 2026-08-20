import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../components/AppShell';
import { supabase, type Profile, type Project } from '../lib/supabaseClient';
import './Dashboard.css';

interface DibujanteDashboardProps {
  profile: Profile;
}

export function DibujanteDashboard({ profile }: DibujanteDashboardProps) {
  const { t } = useTranslation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [progressByProject, setProgressByProject] = useState<Record<string, { done: number; total: number }>>({});

  useEffect(() => {
    supabase
      .from('projects')
      .select('*')
      .eq('assigned_to', profile.id)
      .neq('status', 'draft') // ainda não visível pro designer enquanto o engenheiro prepara o briefing
      .order('created_at', { ascending: false })
      .then(async ({ data }) => {
        const list = (data as Project[]) ?? [];
        setProjects(list);
        const ids = list.map((p) => p.id);
        if (ids.length) {
          const [{ data: itemRows }, { data: progressRows }] = await Promise.all([
            supabase.from('project_checklist_items').select('id, project_id').in('project_id', ids),
            supabase.from('checklist_item_progress').select('project_checklist_item_id, checked, project_id').in('project_id', ids),
          ]);
          const totals: Record<string, number> = {};
          (itemRows ?? []).forEach((row: { project_id: string }) => {
            totals[row.project_id] = (totals[row.project_id] ?? 0) + 1;
          });
          const dones: Record<string, number> = {};
          (progressRows ?? []).forEach((row: { project_id: string; checked: boolean }) => {
            if (row.checked) dones[row.project_id] = (dones[row.project_id] ?? 0) + 1;
          });
          const merged: Record<string, { done: number; total: number }> = {};
          ids.forEach((id) => {
            merged[id] = { done: dones[id] ?? 0, total: totals[id] ?? 0 };
          });
          setProgressByProject(merged);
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
            const stats = progressByProject[p.id] ?? { done: 0, total: 0 };
            const pct = stats.total === 0 ? 0 : Math.round((stats.done / stats.total) * 100);
            return (
              <Link to={`/project/${p.id}`} className="project-card" key={p.id}>
                <div className="project-card__info">
                  <h3>{p.name}</h3>
                  {p.client && <span className="project-card__client">{p.client}</span>}
                </div>
                <div className="project-card__progress">
                  <span className={`project-status-pill project-status-pill--${p.status}`}>
                    {t(`projectStatus.${p.status}`)}
                  </span>
                  <span className="checklist-progress-summary__count">
                    {stats.done}/{stats.total}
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
