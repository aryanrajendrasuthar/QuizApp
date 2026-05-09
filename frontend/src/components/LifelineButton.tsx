interface LifelineButtonProps {
  icon: string;
  label: string;
  used: boolean;
  onClick: () => void;
  disabled?: boolean;
}

export default function LifelineButton({ icon, label, used, onClick, disabled }: LifelineButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={used || disabled}
      title={label}
      className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all text-xs font-medium min-w-[60px] ${
        used
          ? 'bg-navy-800/50 border-white/5 text-gray-600 opacity-40 cursor-not-allowed'
          : disabled
            ? 'bg-navy-800 border-white/10 text-gray-500 cursor-not-allowed'
            : 'bg-navy-700 border-gold-500/30 text-gold-400 hover:bg-navy-600 hover:border-gold-500 cursor-pointer'
      }`}
    >
      <span className="text-xl">{icon}</span>
      <span>{used ? 'Used' : label}</span>
    </button>
  );
}
