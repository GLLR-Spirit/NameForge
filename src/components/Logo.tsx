import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
  variant?: 'default' | 'inverted';
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'md',
  showText = true,
  variant = 'default',
  className = '',
}) => {
  const iconSizes: Record<NonNullable<LogoProps['size']>, string> = {
    sm: 'w-7 h-7',
    md: 'w-8 h-8',
    lg: 'w-8 h-8 sm:w-9 sm:h-9',
    xl: 'w-12 h-12',
  };
  const textSizes: Record<NonNullable<LogoProps['size']>, string> = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-lg sm:text-[1.35rem]',
    xl: 'text-3xl',
  };

  const isInverted = variant === 'inverted';
  const markBg = isInverted ? '#382319' : 'var(--nf-primary)';
  const markFrame = isInverted ? '#c99364' : 'var(--nf-accent)';
  const markGlyph = isInverted ? '#f5efe5' : 'var(--nf-primary-ink)';
  const primaryTextClass = isInverted ? 'text-[#f5efe5]' : 'text-[var(--nf-ink)]';
  const accentTextClass = isInverted ? 'text-[#dfa978]' : 'text-[var(--nf-accent-ink)]';

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        viewBox="0 0 36 36"
        aria-hidden="true"
        className={`${iconSizes[size]} shrink-0`}
        fill="none"
      >
        <rect
          x="1"
          y="1"
          width="34"
          height="34"
          rx="4"
          fill={markBg}
          stroke={isInverted ? 'rgba(233, 221, 201, 0.25)' : 'var(--nf-border-strong)'}
          strokeWidth="1"
        />
        <rect
          x="3.75"
          y="3.75"
          width="28.5"
          height="28.5"
          rx="2"
          stroke={markFrame}
          strokeWidth="1"
          strokeOpacity="0.72"
        />
        <path
          d="M9.5 25.5H26.5"
          stroke={markFrame}
          strokeWidth="2"
          strokeLinecap="square"
        />
        <path
          d="M11.5 22V10.5H14.5L21.5 18.2V10.5H24.5V22H21.4L14.5 14.3V22H11.5Z"
          fill={markGlyph}
        />
        <path
          d="M18 6.8L19.35 8.15L18 9.5L16.65 8.15L18 6.8Z"
          fill={markFrame}
        />
      </svg>

      {showText && (
        <span
          dir="ltr"
          className={`${textSizes[size]} nf-brand-title ${isInverted ? 'nf-brand-title--inverted' : ''} inline-flex items-baseline font-bold tracking-[-0.02em] ${primaryTextClass}`}
          style={{ fontFamily: 'var(--nf-font-display)' }}
        >
          <span>Name</span>
          <span className={`${accentTextClass} italic font-semibold`}>Forge</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
