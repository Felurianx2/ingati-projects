import './TaskRow.css';

interface TaskRowProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function TaskRow({ label, checked, onToggle, disabled }: TaskRowProps) {
  return (
    <label className={`task-row ${checked ? 'task-row--checked' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={onToggle}
        className="task-row__input"
      />
      <span className="task-row__box" aria-hidden="true">
        <svg viewBox="0 0 16 16" className="task-row__check">
          <path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
      <span className="task-row__label">{label}</span>
    </label>
  );
}
