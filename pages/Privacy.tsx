
import React from 'react';

const Privacy: React.FC = () => {
  return (
    <div className="pb-32 px-6">
      <div className="max-w-3xl mx-auto">
        <header className="pt-24 md:pt-40 mb-32">
          <div className="flex items-center space-x-3 mb-10 overflow-hidden">
            <span className="h-[1px] w-12 bg-gray-200"></span>
            <span className="text-[10px] uppercase tracking-widest font-black text-gray-400">Legal</span>
          </div>
          <h1 className="text-6xl md:text-8xl font-serif tracking-tightest leading-[0.8] mb-12 text-brand-charcoal">
            Privacy <br /><span className="serif-display text-gray-300 italic">Policy.</span>
          </h1>
        </header>

        <div className="prose prose-gray max-w-none space-y-16 text-gray-500 font-light text-lg leading-relaxed">
          <section className="space-y-6">
            <h2 className="text-2xl font-serif italic text-brand-charcoal tracking-tight">Data Collection</h2>
            <p>
              When you join Newcastle Digest Experiences updates, we collect your first name, email address, selected activity interests and your consent to receive those updates. Signups are confirmed by email before interests are applied.
            </p>
            <p>
              Dinner Club notify-list and quiz signups continue to use their existing systems (including HubSpot and Airtable) and remain separate from the Experiences waitlist unless you choose to join both.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-serif italic text-brand-charcoal tracking-tight">Data Usage</h2>
            <p>
              We do not sell, rent, or trade your personal information. Experiences waitlist data is stored in our Experiences database and used to understand interest in activities and to notify you about relevant Newcastle Digest Experiences. Joining Experiences does not automatically subscribe you to the main Newcastle Digest newsletter.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-serif italic text-brand-charcoal tracking-tight">Event Matching</h2>
            <p>
              Matching questions asked for Dinner Club events are used only to curate seating charts. This data is not stored in our general marketing database and is deleted after the event concludes.
            </p>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-serif italic text-brand-charcoal tracking-tight">Third Parties</h2>
            <p>
              We use Humanitix for ticket processing. Their privacy policy applies to information provided during the checkout process.
            </p>
          </section>

          <section className="pt-16 border-t border-soft">
            <p className="text-[10px] uppercase tracking-widest font-bold text-gray-300">Last updated: March 2026</p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
