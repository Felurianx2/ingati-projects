import { useTranslation } from 'react-i18next';
import './StatusPill.css';

type Status = 'todo' | 'progress' | 'done';

export function StatusPill({ status }: { status: Status }) {
  const { t } = useTranslation();
  return <span className={`status-pill status-pill--${status}`}>{t(`status.${status}`)}</span>;
}
