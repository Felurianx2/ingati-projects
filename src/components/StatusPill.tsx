import './StatusPill.css';

type Status = 'todo' | 'progress' | 'done';

const LABEL: Record<Status, string> = {
  todo: 'A fazer',
  progress: 'Em andamento',
  done: 'Concluído',
};

export function StatusPill({ status }: { status: Status }) {
  return <span className={`status-pill status-pill--${status}`}>{LABEL[status]}</span>;
}
