import React from 'react';
import { Link } from 'react-router-dom';

const Contact: React.FC = () => {
  return (
    <div className="pb-28 px-5 sm:px-6">
      <div className="max-w-3xl mx-auto pt-4 md:pt-8">
        <header className="mb-12 md:mb-16 space-y-5">
          <p className="section-kicker">Contact</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight">Get in touch</h1>
          <p className="text-lg text-brand-mute leading-relaxed">
            Questions about Experiences, waitlists or working together — email us or start a partnership
            enquiry.
          </p>
        </header>

        <div className="space-y-8 border-t border-brand-line pt-10">
          <div className="space-y-2">
            <h2 className="font-display text-2xl text-brand-night">General</h2>
            <p className="text-brand-mute leading-relaxed">
              Waitlists, tickets or questions about a night we have put on.
            </p>
            <a href="mailto:info@newcastledigest.com" className="text-brand-tide font-semibold underline">
              info@newcastledigest.com
            </a>
          </div>

          <div className="space-y-2 border-t border-brand-line pt-8">
            <h2 className="font-display text-2xl text-brand-night">Partnerships</h2>
            <p className="text-brand-mute leading-relaxed">
              Venues, hosts, clubs and sponsors — tell us what you have in mind.
            </p>
            <Link to="/partner" className="inline-flex text-brand-tide font-semibold editorial-link">
              Partner with us
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Contact;
