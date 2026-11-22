import React from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import PastRecapView from '../components/experiences/PastRecapView';
import { getPastRecap, resolvePastSlug } from '../lib/pastRecaps';
import DocumentMeta from '../components/DocumentMeta';

const PastRecap: React.FC = () => {
  const { slug = '' } = useParams<{ slug: string }>();
  const resolved = resolvePastSlug(slug);
  const recap = getPastRecap(resolved);

  if (recap && resolved !== slug) {
    return <Navigate to={`/past/${resolved}`} replace />;
  }

  if (!recap) {
    return (
      <div className="pb-28 px-5 sm:px-6">
        <DocumentMeta
          title="Experience not found | Newcastle Digest Experiences"
          description="That past experience page could not be found."
          canonicalPath={`/past/${slug}`}
          type="website"
        />
        <div className="max-w-2xl mx-auto pt-10 space-y-6">
          <h1 className="font-display text-4xl text-brand-night tracking-tight">Not found</h1>
          <p className="text-brand-mute leading-relaxed">
            We could not find that experience recap. It may have moved, or the link is out of date.
          </p>
          <Link to="/past" className="btn-secondary w-fit">
            Back to past experiences
          </Link>
        </div>
      </div>
    );
  }

  return <PastRecapView recap={recap} />;
};

export default PastRecap;
