import { useTranslation } from 'react-i18next';
import type { ProjectStatus } from '../lib/supabaseClient';
import './StatusControl.css';

export interface StatusAction {
  label: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary';
}

interface StatusControlProps {
  status: ProjectStatus;
  actions: StatusAction[];
  busy?: boolean;
}

export function StatusControl({ status, actions, busy }: StatusControlProps) {
  const { t } = useTranslation();
  return (
    <div className="status-control">
      <span className={`project-status-pill project-status-pill--${status}`}>{t(`projectStatus.${status}`)}</span>
      {actions.length > 0 && (
        <div className="status-control__actions">
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              disabled={busy}
              className={action.variant === 'primary' ? 'btn-primary btn-primary--small' : 'btn-secondary btn-secondary--small'}
              onClick={action.onClick}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
