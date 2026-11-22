import React from 'react';
import { Check } from 'lucide-react';
import type { ExperienceIdea } from '../../lib/types';
import { popularityLabel, publicStatusLabel } from '../../lib/status';
import { trackEvent } from '../../lib/analytics';

interface IdeaCardProps {
  idea: ExperienceIdea;
  selected: boolean;
  onToggle: (id: string) => void;
  compact?: boolean;
  featured?: boolean;
}

const IdeaCard: React.FC<IdeaCardProps> = ({
  idea,
  selected,
  onToggle,
  compact = false,
  featured = false,
}) => {
  const status = publicStatusLabel(idea.status);
  // Exact totals only once demand is meaningful; otherwise qualitative signal.
  const showCount = idea.interestCount != null && idea.interestCount >= 20;
  const interestSignal = showCount
    ? `${idea.interestCount} interested`
    : idea.popularity && idea.popularity !== 'new'
      ? popularityLabel(idea.popularity)
      : null;

  const handleToggle = () => {
    if (!selected) {
      trackEvent('idea_select', { ideaId: idea.id, slug: idea.slug });
    }
    onToggle(idea.id);
  };

  const selectionMark = (
    <span
      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center border transition-colors ${
        selected
          ? featured
            ? 'border-white bg-white text-brand-night'
            : 'border-brand-tide bg-brand-tide text-white'
          : featured
            ? 'border-white/40 text-transparent'
            : 'border-brand-line text-transparent group-hover:border-brand-mute'
      }`}
      aria-hidden
    >
      <Check size={14} strokeWidth={3} />
    </span>
  );

  if (featured) {
    return (
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={selected}
        className={`group w-full text-left md:col-span-2 md:grid md:grid-cols-[1.15fr_1fr] border transition-colors focus-ring ${
          selected ? 'border-brand-tide' : 'border-brand-line hover:border-brand-night/35'
        }`}
      >
        <div className="flex flex-col justify-between bg-brand-night text-white p-6 md:p-8 min-h-[200px] md:border-r md:border-white/10">
          <div className="flex items-start justify-between gap-4">
            <p className="text-sm text-white/65">{idea.category?.name || 'Idea'}</p>
            {selectionMark}
          </div>
          <h3 className="font-display text-3xl md:text-4xl leading-tight mt-10 text-white">{idea.name}</h3>
        </div>
        <div className={`p-6 md:p-8 space-y-4 ${selected ? 'bg-brand-mist/50' : 'bg-white'}`}>
          <p className="text-[0.95rem] text-brand-mute leading-relaxed">{idea.short_description}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-brand-mute">
            {status ? <span>{status}</span> : null}
            {status && interestSignal ? <span aria-hidden>·</span> : null}
            {interestSignal ? <span>{interestSignal}</span> : null}
          </div>
          <p className={`text-sm font-semibold ${selected ? 'text-brand-tide' : 'text-brand-night'}`}>
            {selected ? 'Selected' : 'Add to your list'}
          </p>
        </div>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-pressed={selected}
      className={`group w-full text-left border transition-colors focus-ring ${
        compact ? 'p-5' : 'p-6'
      } ${
        selected
          ? 'border-brand-tide bg-brand-mist/40'
          : 'border-brand-line bg-white hover:border-brand-night/35'
      }`}
    >
      <div className="flex items-start justify-between gap-4 mb-5">
        <p className="text-sm text-brand-mute">{idea.category?.name || 'Idea'}</p>
        {selectionMark}
      </div>
      <h3
        className={`font-display text-brand-night leading-tight tracking-tight ${
          compact ? 'text-xl' : 'text-2xl md:text-[1.65rem]'
        }`}
      >
        {idea.name}
      </h3>
      <p className="mt-3 text-[0.95rem] text-brand-mute leading-relaxed">{idea.short_description}</p>
      {(status || interestSignal) && (
        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-brand-mute">
          {status ? <span>{status}</span> : null}
          {status && interestSignal ? <span aria-hidden>·</span> : null}
          {interestSignal ? <span>{interestSignal}</span> : null}
        </div>
      )}
      <p className={`mt-5 text-sm font-semibold ${selected ? 'text-brand-tide' : 'text-brand-night'}`}>
        {selected ? 'Selected' : 'Add to your list'}
      </p>
    </button>
  );
};

export default IdeaCard;
