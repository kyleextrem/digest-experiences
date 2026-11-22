import React from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { ExperienceIdea } from '../../lib/types';

interface SelectionTrayProps {
  selectedIdeas: ExperienceIdea[];
  onRemove: (id: string) => void;
  onContinue: () => void;
}

const SelectionTray: React.FC<SelectionTrayProps> = ({ selectedIdeas, onRemove, onContinue }) => {
  if (selectedIdeas.length === 0) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 p-3 sm:p-4 pointer-events-none">
      <div className="max-w-3xl mx-auto pointer-events-auto bg-brand-night text-white border border-white/10 p-4 sm:p-5 shadow-dock animate-slide-up">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex-1 min-w-0 space-y-2">
            <p className="text-sm text-white/70">
              {selectedIdeas.length} selected
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedIdeas.map((idea) => (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => onRemove(idea.id)}
                  className="inline-flex items-center gap-2 border border-white/20 px-2.5 py-1 text-sm hover:border-white/50 focus-ring"
                >
                  {idea.name}
                  <X size={12} aria-hidden />
                  <span className="sr-only">Remove {idea.name}</span>
                </button>
              ))}
            </div>
          </div>
          <button type="button" onClick={onContinue} className="btn-on-dark shrink-0">
            Continue
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelectionTray;
