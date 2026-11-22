import React, { useState } from 'react';
import { FAQ_DATA } from '../constants';
import { Plus } from 'lucide-react';

const FAQ: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="pb-28 px-5 sm:px-6">
      <div className="max-w-3xl mx-auto pt-4 md:pt-8">
        <header className="mb-12 md:mb-16 space-y-5">
          <p className="section-kicker">FAQ</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight">
            Common questions
          </h1>
          <p className="text-lg text-brand-mute leading-relaxed">
            Straight answers about Experiences, Dinner Club and the waitlist.
          </p>
        </header>

        <div className="border-t border-brand-line">
          {FAQ_DATA.map((item, index) => {
            const open = openIndex === index;
            return (
              <div key={item.question} className="border-b border-brand-line">
                <button
                  type="button"
                  onClick={() => setOpenIndex(open ? null : index)}
                  className="w-full text-left py-5 flex items-start justify-between gap-4 focus-ring"
                  aria-expanded={open}
                >
                  <span
                    className={`font-display text-xl md:text-2xl leading-snug ${
                      open ? 'text-brand-tide' : 'text-brand-night'
                    }`}
                  >
                    {item.question}
                  </span>
                  <Plus
                    size={20}
                    className={`shrink-0 mt-1 transition-transform ${
                      open ? 'rotate-45 text-brand-tide' : 'text-brand-mute'
                    }`}
                  />
                </button>
                <div className={`overflow-hidden transition-all ${open ? 'pb-5 max-h-96' : 'max-h-0'}`}>
                  <p className="text-brand-mute leading-relaxed pr-8">{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default FAQ;
