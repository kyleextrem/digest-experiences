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
    <div className="fixed bottom-0 inset-x-0 z-40 p-4 md:p-6 pointer-events-none">
      <div className="max-w-3xl mx-auto pointer-events-auto bg-brand-charcoal text-brand-paper rounded-2xl shadow-2xl shadow-black/30 p-5 md:p-6 animate-slide-up">
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-6">
          <div className="flex-1 min-w-0 space-y-3">
            <p className="text-[10px] uppercase tracking-widest font-black text-white/50">
              {selectedIdeas.length} selected
            </p>
            <div className="flex flex-wrap gap-2">
              {selectedIdeas.map((idea) => (
                <button
                  key={idea.id}
                  type="button"
                  onClick={() => onRemove(idea.id)}
                  className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium transition-colors"
                >
                  {idea.name}
                  <X size={12} aria-hidden />
                  <span className="sr-only">Remove {idea.name}</span>
                </button>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={onContinue}
            className="inline-flex items-center justify-center bg-brand-paper text-brand-charcoal px-6 py-3 rounded-full text-[10px] uppercase tracking-widest font-black hover:scale-105 active:scale-95 transition-transform shrink-0"
          >
            Register interest
            <ArrowRight size={14} className="ml-2" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default SelectionTray;
