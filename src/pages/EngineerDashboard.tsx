import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../components/AppShell';
import { supabase, type Profile, type Project, type ProjectType } from '../lib/supabaseClient';
import { seedChecklistFromTemplate } from '../lib/seedChecklist';
import './Dashboard.css';

interface EngineerDashboardProps {
  profile: Profile;
}

export function EngineerDashboard({ profile }: EngineerDashboardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [dibujantes, setDibujantes] = useState<Profile[]>([]);
  const [progressByProject, setProgressByProject] = useState<Record<string, { done: number; total: number }>>({});
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [projectType, setProjectType] = useState<ProjectType>('surveillance');
  const [projectTypeOther, setProjectTypeOther] = useState('');
  const [folderPath, setFolderPath] = useState('');
  const [assignedTo, setAssignedTo] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadProjects() {
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('created_by', profile.id)
      .order('created_at', { ascending: false });
    const list = (data as Project[]) ?? [];
    setProjects(list);

    const ids = list.map((p) => p.id);
    if (ids.length) {
      const { data: itemRows } = await supabase.from('project_checklist_items').select('id, project_id').in('project_id', ids);
      const { data: progressRows } = await supabase
        .from('checklist_item_progress')
        .select('project_checklist_item_id, checked, project_id')
        .in('project_id', ids);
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
    const { data, error } = await supabase
      .from('projects')
      .insert({
        name,
        client: client || null,
        created_by: profile.id,
        assigned_to: assignedTo || null,
        project_type: projectType,
        project_type_other: projectType === 'other' ? projectTypeOther || null : null,
        folder_path: folderPath || null,
      })
      .select('id')
      .single();

    if (!error && data) {
      await seedChecklistFromTemplate(data.id, profile.id);
      navigate(`/project/${data.id}`);
      return;
    }

    setSaving(false);
    setShowModal(false);
    setName('');
    setClient('');
    setProjectType('surveillance');
    setProjectTypeOther('');
    setFolderPath('');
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
              <label htmlFor="ptype">{t('dashboard.modal.projectType')}</label>
              <select id="ptype" value={projectType} onChange={(e) => setProjectType(e.target.value as ProjectType)}>
                <option value="surveillance">{t('projectType.surveillance')}</option>
                <option value="conception">{t('projectType.conception')}</option>
                <option value="other">{t('projectType.other')}</option>
              </select>
            </div>
            {projectType === 'other' && (
              <div className="field">
                <label htmlFor="ptype-other">{t('dashboard.modal.projectTypeOther')}</label>
                <input id="ptype-other" value={projectTypeOther} onChange={(e) => setProjectTypeOther(e.target.value)} />
              </div>
            )}
            <div className="field">
              <label htmlFor="pfolder">{t('dashboard.modal.folderPath')}</label>
              <input
                id="pfolder"
                value={folderPath}
                onChange={(e) => setFolderPath(e.target.value)}
                placeholder={t('dashboard.modal.folderPathPlaceholder') ?? undefined}
              />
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
            <p className="modal__hint">{t('dashboard.modal.hint')}</p>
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
