const LABELS = ['A', 'B', 'C', 'D'];

type AnswerState = 'default' | 'selected' | 'correct' | 'incorrect' | 'disabled';

interface AnswerButtonProps {
  index: number;
  text: string;
  state: AnswerState;
  onClick: () => void;
  eliminated?: boolean;
}

const STATE_STYLES: Record<AnswerState, string> = {
  default:
    'bg-navy-700 border-white/20 text-white hover:border-gold-500/60 hover:bg-navy-600 cursor-pointer',
  selected: 'bg-gold-500/20 border-gold-500 text-gold-300 cursor-default',
  correct: 'bg-green-500/20 border-green-500 text-green-300 cursor-default',
  incorrect: 'bg-red-500/20 border-red-500 text-red-300 cursor-default',
  disabled: 'bg-navy-800 border-white/10 text-gray-600 cursor-default',
};

const LABEL_STYLES: Record<AnswerState, string> = {
  default: 'bg-white/10 text-gray-300',
  selected: 'bg-gold-500 text-navy-900',
  correct: 'bg-green-500 text-white',
  incorrect: 'bg-red-500 text-white',
  disabled: 'bg-white/5 text-gray-600',
};

export default function AnswerButton({ index, text, state, onClick, eliminated }: AnswerButtonProps) {
  if (eliminated) {
    return (
      <div className="border border-white/5 rounded-xl p-4 flex items-center gap-4 bg-navy-800/50 opacity-40">
        <span className="w-8 h-8 rounded-lg bg-white/5 text-gray-600 flex items-center justify-center font-bold text-sm shrink-0">
          {LABELS[index]}
        </span>
        <span className="text-gray-600 line-through text-sm">{text}</span>
      </div>
    );
  }

  return (
    <button
      onClick={state === 'default' ? onClick : undefined}
      className={`border rounded-xl p-4 flex items-center gap-4 transition-all duration-200 w-full text-left animate-slide-in ${STATE_STYLES[state]}`}
    >
      <span
        className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0 transition-colors ${LABEL_STYLES[state]}`}
      >
        {LABELS[index]}
      </span>
      <span className="text-sm font-medium">{text}</span>
      {state === 'correct' && <span className="ml-auto text-green-400">✓</span>}
      {state === 'incorrect' && <span className="ml-auto text-red-400">✗</span>}
    </button>
  );
}
