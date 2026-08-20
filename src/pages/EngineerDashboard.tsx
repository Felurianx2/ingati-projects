import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../components/AppShell';
import { supabase, type Profile, type Project } from '../lib/supabaseClient';
import { TOTAL_CHECKLIST_ITEMS } from '../lib/checklistData';
import './Dashboard.css';

interface EngineerDashboardProps {
  profile: Profile;
}

export function EngineerDashboard({ profile }: EngineerDashboardProps) {
  const { t } = useTranslation();
  const [projects, setProjects] = useState<Project[]>([]);
  const [dibujantes, setDibujantes] = useState<Profile[]>([]);
  const [progressByProject, setProgressByProject] = useState<Record<string, number>>({});
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadProjects() {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('created_by', profile.id)
      .order('created_at', { ascending: false });
    setProjects((data as Project[]) ?? []);

    const ids = (data ?? []).map((p) => p.id);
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
  }

  useEffect(() => {
    loadProjects();
    supabase
      .from('profiles')
      .select('*')
      .eq('role', 'dibujante')
      .then(({ data }) => setDibujantes((data as Profile[]) ?? []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.id]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await supabase.from('projects').insert({
      name,
      client: client || null,
      created_by: profile.id,
      assigned_to: assignedTo || null,
    });
    setSaving(false);
    setShowModal(false);
    setName('');
    setClient('');
    setAssignedTo('');
    loadProjects();
  }

  return (
    <AppShell
      profile={profile}
      title={t('dashboard.engineer.title')}
      subtitle={t('dashboard.engineer.subtitle')}
      headerActions={
        <button className="btn-primary btn-primary--small" onClick={() => setShowModal(true)}>
          {t('dashboard.engineer.newProject')}
        </button>
      }
    >
      {projects.length === 0 ? (
        <div className="empty-state">{t('dashboard.engineer.empty')}</div>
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

      {showModal && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={handleCreate}>
            <h2>{t('dashboard.modal.title')}</h2>
            <div className="field">
              <label htmlFor="pname">{t('dashboard.modal.projectName')}</label>
              <input id="pname" value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="field">
              <label htmlFor="pclient">{t('dashboard.modal.client')}</label>
              <input id="pclient" value={client} onChange={(e) => setClient(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="passign">{t('dashboard.modal.assignTo')}</label>
              <select id="passign" value={assignedTo} onChange={(e) => setAssignedTo(e.target.value)}>
                <option value="">{t('common.selectDibujantePlaceholder')}</option>
                {dibujantes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="modal__actions">
              <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                {saving ? t('common.creating') : t('common.createProject')}
              </button>
            </div>
          </form>
        </div>
      )}
    </AppShell>
  );
}
