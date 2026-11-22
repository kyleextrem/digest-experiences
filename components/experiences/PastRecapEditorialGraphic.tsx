import React from 'react';
import type { EditorialTone } from '../../lib/categoryVisuals';
import { pastPanelClasses } from '../../lib/categoryVisuals';

interface PastRecapEditorialGraphicProps {
  title: string;
  venue: string;
  dateLabel: string;
  tone: EditorialTone;
  className?: string;
}

const PastRecapEditorialGraphic: React.FC<PastRecapEditorialGraphicProps> = ({
  title,
  venue,
  dateLabel,
  tone,
  className = '',
}) => {
  return (
    <div
      className={`relative overflow-hidden ${pastPanelClasses(tone)} ${className}`}
      aria-hidden={false}
      role="img"
      aria-label={`${title} editorial graphic`}
    >
      <div className="absolute inset-0 opacity-[0.08]" style={{
        backgroundImage:
          'linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)',
        backgroundSize: '48px 48px',
      }} />
      <div className="relative h-full min-h-[280px] md:min-h-[420px] flex flex-col justify-between p-8 md:p-12">
        <p className="text-sm tracking-wide uppercase opacity-70">{dateLabel}</p>
        <div className="space-y-4 max-w-xl">
          <p className="font-display text-4xl md:text-5xl leading-[1.05] tracking-tight">{title}</p>
          <p className="text-base md:text-lg opacity-80">{venue}</p>
        </div>
      </div>
    </div>
  );
};

export default PastRecapEditorialGraphic;
