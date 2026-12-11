import { formatPhpCompact, formatPhpExact } from '../utils/format';

interface CurrencyValueProps {
  value: number | null | undefined;
  signed?: boolean;
  zeroLabel?: string;
  className?: string;
  tooltipPrefix?: string;
  colorBySign?: boolean;
}

export function CurrencyValue({
  value,
  signed = false,
  zeroLabel,
  className = '',
  tooltipPrefix,
  colorBySign = false,
}: CurrencyValueProps) {
  const formatted = formatPhpCompact(value, { signed, zeroLabel });
  const exact = formatPhpExact(value, { signed });
  const title = tooltipPrefix ? `${tooltipPrefix}: ${exact}` : exact;

  let signColor = '';
  if (colorBySign && value !== null && value !== undefined) {
    if (value > 0) {
      signColor = 'text-emerald-700';
    } else if (value < 0) {
      signColor = 'text-rose-700';
    } else {
      signColor = 'text-slate-500';
    }
  }

  return (
    <span
      title={title}
      className={`font-mono tabular-nums cursor-help decoration-dotted underline-offset-4 hover:underline ${signColor} ${className}`}
    >
      {formatted}
    </span>
  );
}
