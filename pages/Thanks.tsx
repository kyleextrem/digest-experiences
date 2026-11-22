import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

const Thanks: React.FC = () => {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-5 sm:px-6 py-16">
      <div className="max-w-xl w-full text-center space-y-8">
        <p className="section-kicker justify-center">Thanks</p>
        <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight">You are on the list.</h1>
        <p className="text-lg text-brand-mute leading-relaxed">
          We will be in touch when the next Dinner Club or experience is ready to share.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link to="/" className="btn-primary">
            Back home
            <ArrowRight size={14} />
          </Link>
          <Link to="/explore" className="btn-secondary">
            Explore ideas
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Thanks;
