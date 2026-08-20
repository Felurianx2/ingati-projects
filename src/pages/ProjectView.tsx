import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AppShell } from '../components/AppShell';
import { ProgressBar } from '../components/ProgressBar';
import { ProjectFiles } from '../components/ProjectFiles';
import { StatusControl, type StatusAction } from '../components/StatusControl';
import { TaskRow } from '../components/TaskRow';
import { CHECKLIST_TEMPLATE } from '../lib/checklistData';
import { useProjectChecklist } from '../lib/useProjectChecklist';
import { supabase, type Profile, type Project, type ProjectStatus, type ProjectType } from '../lib/supabaseClient';
import './ProjectView.css';

interface ProjectViewProps {
  profile: Profile;
  project: Project;
  userId: string;
  backTo: string;
}

interface BriefForm {
  name: string;
  client: string;
  folder_path: string;
  project_type: ProjectType;
  project_type_other: string;
  description: string;
  assigned_to: string;
}

function toForm(project: Project): BriefForm {
  return {
    name: project.name,
    client: project.client ?? '',
    folder_path: project.folder_path ?? '',
    project_type: project.project_type,
    project_type_other: project.project_type_other ?? '',
    description: project.description ?? '',
    assigned_to: project.assigned_to ?? '',
  };
}

export function ProjectView({ profile, project, userId, backTo }: ProjectViewProps) {
  const { t } = useTranslation();
  const isEngineer = profile.role === 'engineer';
  const isOwner = project.created_by === userId;
  const canEditBrief = isEngineer && isOwner;
  const canEditChecklist = canEditBrief;

  const [editingBrief, setEditingBrief] = useState(false);
  const [form, setForm] = useState<BriefForm>(toForm(project));
  const [savingBrief, setSavingBrief] = useState(false);
  const [statusBusy, setStatusBusy] = useState(false);
  const [addingTo, setAddingTo] = useState<string | null>(null); // `${sectionId}:${groupKey}`
  const [newItemLabel, setNewItemLabel] = useState('');
  const [dibujantes, setDibujantes] = useState<Profile[]>([]);

  useEffect(() => {
    if (!editingBrief) setForm(toForm(project));
  }, [project, editingBrief]);

  useEffect(() => {
    if (!canEditBrief) return;
    supabase
      .from('profiles')
      .select('*')
      .eq('role', 'dibujante')
      .then(({ data }) => setDibujantes((data as Profile[]) ?? []));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [canEditBrief]);

  const checklist = useProjectChecklist(project.id, userId);

  async function saveBrief(e: React.FormEvent) {
    e.preventDefault();
    setSavingBrief(true);
    await supabase
      .from('projects')
      .update({
        name: form.name,
        client: form.client || null,
        folder_path: form.folder_path || null,
        project_type: form.project_type,
        project_type_other: form.project_type === 'other' ? form.project_type_other || null : null,
        description: form.description || null,
        assigned_to: form.assigned_to || null,
      })
      .eq('id', project.id);
    setSavingBrief(false);
    setEditingBrief(false);
  }

  async function setStatus(status: ProjectStatus) {
    setStatusBusy(true);
    await supabase.from('projects').update({ status }).eq('id', project.id);
    setStatusBusy(false);
  }

  async function submitForReview() {
    setStatusBusy(true);
    await supabase.rpc('submit_project_for_review', { p_project_id: project.id });
    setStatusBusy(false);
  }

  const actions: StatusAction[] = [];
  if (canEditBrief) {
    if (project.status === 'draft' && project.assigned_to) {
      actions.push({ label: t('project.actions.sendToDesigner'), onClick: () => setStatus('in_progress'), variant: 'primary' });
    }
    if (project.status === 'in_review') {
      actions.push({ label: t('project.actions.approve'), onClick: () => setStatus('approved'), variant: 'primary' });
      actions.push({ label: t('project.actions.returnForChanges'), onClick: () => setStatus('in_progress') });
    }
    if (project.status === 'approved') {
      actions.push({ label: t('project.actions.reopen'), onClick: () => setStatus('in_progress') });
    }
  } else if (!isEngineer && project.status === 'in_progress') {
    actions.push({ label: t('project.actions.submitForReview'), onClick: submitForReview, variant: 'primary' });
  }

  const itemsBySectionGroup = useMemo(() => {
    const map = new Map<string, Map<string, typeof checklist.items>>();
    checklist.items.forEach((item) => {
      const groupKey = item.group_key ?? '__none__';
      if (!map.has(item.section_id)) map.set(item.section_id, new Map());
      const groups = map.get(item.section_id)!;
      if (!groups.has(groupKey)) groups.set(groupKey, []);
      groups.get(groupKey)!.push(item);
    });
    return map;
  }, [checklist.items]);

  async function handleAddItem(sectionId: string, groupKey: 'plan' | 'profil' | null) {
    if (!newItemLabel.trim()) return;
    await checklist.addItem(sectionId, groupKey, newItemLabel.trim());
    setNewItemLabel('');
    setAddingTo(null);
  }

  // O designer ainda não deve ver o projeto em detalhe enquanto o
  // engenheiro está preparando o briefing.
  if (!isEngineer && project.status === 'draft') {
    return (
      <AppShell profile={profile} title={project.name} subtitle={project.client ?? undefined}>
        <Link to={backTo} className="back-link">
          {t('checklist.backLink')}
        </Link>
        <div className="empty-state">{t('project.notReadyYet')}</div>
      </AppShell>
    );
  }

  return (
    <AppShell
      profile={profile}
      title={project.name}
      subtitle={project.client ?? undefined}
      headerActions={<StatusControl status={project.status} actions={actions} busy={statusBusy} />}
    >
      <Link to={backTo} className="back-link">
        {t('checklist.backLink')}
      </Link>

      <section className="project-brief">
        <div className="project-brief__header">
          <h3>{t('project.brief.title')}</h3>
          {canEditBrief && !editingBrief && (
            <button type="button" className="btn-secondary btn-secondary--small" onClick={() => setEditingBrief(true)}>
              {t('common.edit')}
            </button>
          )}
        </div>

        {editingBrief ? (
          <form className="project-brief__form" onSubmit={saveBrief}>
            <div className="field">
              <label htmlFor="brief-name">{t('dashboard.modal.projectName')}</label>
              <input id="brief-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} required />
            </div>
            <div className="field">
              <label htmlFor="brief-client">{t('dashboard.modal.client')}</label>
              <input id="brief-client" value={form.client} onChange={(e) => setForm((f) => ({ ...f, client: e.target.value }))} />
            </div>
            <div className="field">
              <label htmlFor="brief-type">{t('dashboard.modal.projectType')}</label>
              <select
                id="brief-type"
                value={form.project_type}
                onChange={(e) => setForm((f) => ({ ...f, project_type: e.target.value as ProjectType }))}
              >
                <option value="surveillance">{t('projectType.surveillance')}</option>
                <option value="conception">{t('projectType.conception')}</option>
                <option value="other">{t('projectType.other')}</option>
              </select>
            </div>
            {form.project_type === 'other' && (
              <div className="field">
                <label htmlFor="brief-type-other">{t('dashboard.modal.projectTypeOther')}</label>
                <input
                  id="brief-type-other"
                  value={form.project_type_other}
                  onChange={(e) => setForm((f) => ({ ...f, project_type_other: e.target.value }))}
                />
              </div>
            )}
            <div className="field">
              <label htmlFor="brief-folder">{t('dashboard.modal.folderPath')}</label>
              <input
                id="brief-folder"
                value={form.folder_path}
                onChange={(e) => setForm((f) => ({ ...f, folder_path: e.target.value }))}
                placeholder={t('dashboard.modal.folderPathPlaceholder') ?? undefined}
              />
            </div>
            <div className="field">
              <label htmlFor="brief-assign">{t('dashboard.modal.assignTo')}</label>
              <select
                id="brief-assign"
                value={form.assigned_to}
                onChange={(e) => setForm((f) => ({ ...f, assigned_to: e.target.value }))}
              >
                <option value="">{t('common.selectDibujantePlaceholder')}</option>
                {dibujantes.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.full_name}
                  </option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="brief-description">{t('project.brief.description')}</label>
              <textarea
                id="brief-description"
                rows={5}
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder={t('project.brief.descriptionPlaceholder') ?? undefined}
              />
            </div>
            <div className="modal__actions">
              <button type="button" className="btn-secondary" onClick={() => setEditingBrief(false)}>
                {t('common.cancel')}
              </button>
              <button type="submit" className="btn-primary" disabled={savingBrief}>
                {savingBrief ? t('project.brief.saving') : t('common.save')}
              </button>
            </div>
          </form>
        ) : (
          <div className="project-brief__view">
            <dl className="project-brief__meta">
              <div>
                <dt>{t('dashboard.modal.projectType')}</dt>
                <dd>{project.project_type === 'other' ? project.project_type_other || t('projectType.other') : t(`projectType.${project.project_type}`)}</dd>
              </div>
              {project.folder_path && (
                <div>
                  <dt>{t('dashboard.modal.folderPath')}</dt>
                  <dd className="project-brief__folder-path">{project.folder_path}</dd>
                </div>
              )}
              {canEditBrief && (
                <div>
                  <dt>{t('project.brief.assignedTo')}</dt>
                  <dd>
                    {dibujantes.find((d) => d.id === project.assigned_to)?.full_name ?? (
                      <span className="project-brief__empty">{t('common.selectDibujantePlaceholder')}</span>
                    )}
                  </dd>
                </div>
              )}
            </dl>
            <p className="project-brief__description">
              {project.description || <span className="project-brief__empty">{t('project.brief.noDescription')}</span>}
            </p>
          </div>
        )}
      </section>

      <div className="project-files-grid">
        <ProjectFiles
          projectId={project.id}
          category="brief"
          userId={userId}
          canUpload={canEditBrief}
          title={t('project.files.brief')}
          emptyLabel={t('project.files.empty')}
          uploadLabel={t('project.files.upload')}
        />
        <ProjectFiles
          projectId={project.id}
          category="deliverable"
          userId={userId}
          canUpload={!isEngineer}
          title={t('project.files.deliverable')}
          emptyLabel={t('project.files.empty')}
          uploadLabel={t('project.files.upload')}
        />
      </div>

      <div className="checklist-progress-summary">
        <span className="checklist-progress-summary__count">
          {t('checklist.summary', { done: checklist.doneCount, total: checklist.total })}
        </span>
        <div className="checklist-progress-summary__bar">
          <ProgressBar value={checklist.ratio} />
        </div>
      </div>

      {!checklist.loading &&
        CHECKLIST_TEMPLATE.map((section) => {
          const groups = itemsBySectionGroup.get(section.id);
          if (!groups) return null; // seção sem itens neste projeto (tudo removido)
          const sectionItems = Array.from(groups.values()).flat();
          const sectionDone = sectionItems.filter((i) => checklist.progress[i.id]?.checked).length;

          return (
            <section className="checklist-section" key={section.id}>
              <div className="checklist-section__header">
                <span className="checklist-section__title">
                  {section.order}. {t(`sections.${section.id}`)}
                </span>
                <span className="checklist-progress-summary__count">
                  {sectionDone}/{sectionItems.length}
                </span>
              </div>
              <div className="checklist-section__body">
                {section.groups.map((templateGroup, gi) => {
                  const groupKey = templateGroup.labelKey ?? '__none__';
                  const items = groups.get(groupKey) ?? [];
                  const addKey = `${section.id}:${groupKey}`;
                  return (
                    <div key={gi}>
                      {templateGroup.labelKey && (
                        <div className="checklist-section__group-label">{t(`groupLabels.${templateGroup.labelKey}`)}</div>
                      )}
                      {items.map((item) => (
                        <TaskRow
                          key={item.id}
                          label={checklist.labelFor(item)}
                          checked={!!checklist.progress[item.id]?.checked}
                          onToggle={() => checklist.toggle(item.id)}
                          disabled={false}
                          editable={canEditChecklist}
                          onEditLabel={(newLabel) => checklist.editLabel(item.id, newLabel)}
                          onRemove={() => checklist.removeItem(item.id)}
                        />
                      ))}
                      {canEditChecklist &&
                        (addingTo === addKey ? (
                          <div className="checklist-add-item">
                            <input
                              autoFocus
                              value={newItemLabel}
                              onChange={(e) => setNewItemLabel(e.target.value)}
                              placeholder={t('checklist.newItemPlaceholder') ?? undefined}
                            />
                            <button
                              type="button"
                              className="task-row__icon-btn"
                              onClick={() => handleAddItem(section.id, templateGroup.labelKey ?? null)}
                              aria-label={t('common.save')}
                            >
                              ✓
                            </button>
                            <button
                              type="button"
                              className="task-row__icon-btn"
                              onClick={() => {
                                setAddingTo(null);
                                setNewItemLabel('');
                              }}
                              aria-label={t('common.cancel')}
                            >
                              ×
                            </button>
                          </div>
                        ) : (
                          <button type="button" className="checklist-add-item-trigger" onClick={() => setAddingTo(addKey)}>
                            {t('checklist.addItem')}
                          </button>
                        ))}
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
    </AppShell>
  );
}
