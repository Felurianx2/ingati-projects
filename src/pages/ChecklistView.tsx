import { Link, useParams } from 'react-router-dom';
import { AppShell } from '../components/AppShell';
import { ProgressBar } from '../components/ProgressBar';
import { StatusPill } from '../components/StatusPill';
import { TaskRow } from '../components/TaskRow';
import { CHECKLIST_TEMPLATE } from '../lib/checklistData';
import { useChecklistProgress } from '../lib/useChecklistProgress';
import type { Profile, Project } from '../lib/supabaseClient';
import './ChecklistView.css';

interface ChecklistViewProps {
  profile: Profile;
  project: Project;
  userId: string;
  backTo: string;
}

export function ChecklistView({ profile, project, userId, backTo }: ChecklistViewProps) {
  useParams();
  const { checkedMap, toggle, loading, progress, doneCount, total } = useChecklistProgress(
    project.id,
    userId,
  );

  const canEdit = profile.role === 'dibujante' || profile.role === 'engineer';

  return (
    <AppShell profile={profile} title={project.name} subtitle={project.client ?? undefined}>
      <Link to={backTo} className="back-link">
        ← Voltar aos projetos
      </Link>

      <div className="checklist-progress-summary">
        <span className="checklist-progress-summary__count">
          {doneCount} / {total} itens
        </span>
        <div className="checklist-progress-summary__bar">
          <ProgressBar value={progress} />
        </div>
        <StatusPill status={progress === 0 ? 'todo' : progress === 1 ? 'done' : 'progress'} />
      </div>

      {!loading &&
        CHECKLIST_TEMPLATE.map((section) => {
          const sectionItems = section.groups.flatMap((g) => g.items);
          const sectionDone = sectionItems.filter((i) => checkedMap[i.id]).length;
          return (
            <section className="checklist-section" key={section.id}>
              <div className="checklist-section__header">
                <span className="checklist-section__title">{section.title}</span>
                <span className="checklist-progress-summary__count">
                  {sectionDone}/{sectionItems.length}
                </span>
              </div>
              <div className="checklist-section__body">
                {section.groups.map((group, gi) => (
                  <div key={gi}>
                    {group.label && <div className="checklist-section__group-label">{group.label}</div>}
                    {group.items.map((item) => (
                      <TaskRow
                        key={item.id}
                        label={item.label}
                        checked={!!checkedMap[item.id]}
                        onToggle={() => toggle(item.id)}
                        disabled={!canEdit}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
    </AppShell>
  );
}
