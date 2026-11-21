import React from 'react';
import { Check } from 'lucide-react';
import type { ExperienceIdea } from '../../lib/types';
import { IdeaIcon } from '../../lib/icons';
import { popularityLabel, statusLabel } from '../../lib/status';

interface IdeaCardProps {
  idea: ExperienceIdea;
  selected: boolean;
  onToggle: (id: string) => void;
}

const IdeaCard: React.FC<IdeaCardProps> = ({ idea, selected, onToggle }) => {
  return (
    <button
      type="button"
      onClick={() => onToggle(idea.id)}
      aria-pressed={selected}
      className={`group text-left w-full border transition-all duration-300 p-6 md:p-7 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-charcoal focus-visible:ring-offset-2 ${
        selected
          ? 'border-brand-charcoal bg-brand-charcoal text-brand-paper shadow-lg shadow-black/10 scale-[1.01]'
          : 'border-soft bg-brand-paper hover:border-brand-charcoal/30 hover:bg-brand-clay/30'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-6">
        <div
          className={`w-11 h-11 rounded-full flex items-center justify-center ${
            selected ? 'bg-white/10' : 'bg-brand-clay'
          }`}
        >
          <IdeaIcon iconKey={idea.icon_key} className={selected ? 'text-brand-paper' : 'text-brand-charcoal'} />
        </div>
        <div
          className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${
            selected ? 'border-white bg-white text-brand-charcoal' : 'border-gray-300 text-transparent'
          }`}
          aria-hidden
        >
          <Check size={14} strokeWidth={3} />
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <span
            className={`text-[9px] uppercase tracking-widest font-black px-2.5 py-1 ${
              selected ? 'bg-white/10 text-white/80' : 'bg-brand-clay text-gray-500'
            }`}
          >
            {statusLabel(idea.status)}
          </span>
          <span
            className={`text-[9px] uppercase tracking-widest font-black px-2.5 py-1 ${
              selected ? 'bg-white/10 text-white/80' : 'bg-transparent text-gray-400 border border-soft'
            }`}
          >
            {idea.interestCount != null
              ? `${idea.interestCount} interested`
              : popularityLabel(idea.popularity)}
          </span>
        </div>
        <h3 className={`text-2xl md:text-3xl font-serif leading-tight ${selected ? 'italic' : ''}`}>
          {idea.name}
        </h3>
        <p className={`text-sm md:text-base font-light leading-relaxed ${selected ? 'text-white/75' : 'text-gray-500'}`}>
          {idea.short_description}
        </p>
        {idea.category?.name ? (
          <p className={`text-[10px] uppercase tracking-widest font-bold pt-2 ${selected ? 'text-white/50' : 'text-gray-400'}`}>
            {idea.category.name}
          </p>
        ) : null}
      </div>
    </button>
  );
};

export default IdeaCard;
