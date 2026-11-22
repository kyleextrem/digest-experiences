import React from 'react';

const Privacy: React.FC = () => {
  return (
    <div className="pb-28 px-5 sm:px-6">
      <div className="max-w-3xl mx-auto pt-4 md:pt-8">
        <header className="mb-12 md:mb-16 space-y-5">
          <p className="section-kicker">Legal</p>
          <h1 className="font-display text-5xl md:text-6xl text-brand-night tracking-tight">Privacy policy</h1>
        </header>

        <div className="space-y-12 text-brand-mute text-lg leading-relaxed">
          <section className="space-y-4">
            <h2 className="font-display text-2xl text-brand-night">Data collection</h2>
            <p>
              When you join Newcastle Digest Experiences updates, we collect your first name, email address,
              selected activity interests and your consent to receive those updates. Signups are confirmed by
              email before interests are applied.
            </p>
            <p>
              Dinner Club notify-list and quiz signups continue to use their existing systems (including HubSpot
              and Airtable) and remain separate from the Experiences waitlist unless you choose to join both.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-brand-night">Data usage</h2>
            <p>
              We do not sell, rent, or trade your personal information. Experiences waitlist data is stored in
              our Experiences database and used to understand interest in activities and to notify you about
              relevant Newcastle Digest Experiences. Joining Experiences does not automatically subscribe you to
              the main Newcastle Digest newsletter.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-brand-night">Event matching</h2>
            <p>
              Matching questions for Dinner Club are used only to seat people at the table. That data is not
              kept in our general marketing database and is deleted after the event.
            </p>
          </section>

          <section className="space-y-4">
            <h2 className="font-display text-2xl text-brand-night">Third parties</h2>
            <p>
              We use Humanitix for ticket processing. Their privacy policy applies to information provided
              during the checkout process.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
