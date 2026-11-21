import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/** Legacy Social Events route — redirects to Explore. */
const Events: React.FC = () => {
  const navigate = useNavigate();

  useEffect(() => {
    navigate('/explore', { replace: true });
  }, [navigate]);

  return (
    <div className="px-6 py-24 text-gray-400 font-light">
      Redirecting to Explore…
    </div>
  );
};

export default Events;
