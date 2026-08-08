interface TagChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export function TagChip({ label, active, onClick }: TagChipProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pill-button${active ? " pill-button--active" : ""}`}
    >
      {label}
    </button>
  );
}
