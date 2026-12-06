import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { fetchConfirmedExperiences } from '../lib/api';

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hasUpcoming, setHasUpcoming] = useState(false);
  const location = useLocation();
  const isAdmin = location.pathname.startsWith('/admin');
  const isHome = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = isMenuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const data = await fetchConfirmedExperiences('upcoming');
        if (!cancelled) setHasUpcoming(data.experiences.length > 0);
      } catch {
        if (!cancelled) setHasUpcoming(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [location.pathname]);

  const navLinks = [
    ...(hasUpcoming ? [{ name: 'Upcoming', path: '/events' }] : []),
    { name: 'Explore', path: '/explore' },
    { name: 'Past', path: '/past' },
    { name: 'Dinner Club', path: '/dinners' },
    { name: 'Partner', path: '/partner' },
  ];

  const isActive = (path: string) => location.pathname === path;
  const solidNav = scrolled || !isHome || isMenuOpen;

  return (
    <div className="flex flex-col min-h-screen font-sans text-brand-ink">
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
          solidNav ? 'bg-brand-foam/90 backdrop-blur-xl border-b border-brand-line shadow-sm' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="h-[4.5rem] md:h-20 flex items-center justify-between gap-4">
            <Link to="/" className="group min-w-0 focus-ring">
              <span
                className={`block text-[0.7rem] sm:text-xs font-semibold uppercase tracking-[0.12em] leading-none transition-colors ${
                  solidNav ? 'text-brand-mute' : 'text-white/70'
                }`}
              >
                Newcastle Digest
              </span>
              <span
                className={`block font-display text-xl sm:text-2xl leading-none mt-1 transition-colors ${
                  solidNav ? 'text-brand-night' : 'text-white'
                }`}
              >
                Experiences
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-7" aria-label="Primary">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`text-[0.78rem] font-bold tracking-wide uppercase transition-colors ${
                    solidNav
                      ? isActive(link.path)
                        ? 'text-brand-tide'
                        : 'text-brand-mute hover:text-brand-night'
                      : isActive(link.path)
                        ? 'text-white'
                        : 'text-white/70 hover:text-white'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                to="/get-involved"
                className={solidNav ? 'btn-primary !py-2.5 !px-5 !text-[0.7rem]' : 'btn-on-dark !py-2.5 !px-5 !text-[0.7rem]'}
              >
                Join waitlist
              </Link>
            </nav>

            <button
              type="button"
              className={`lg:hidden p-2.5 focus-ring ${
                solidNav ? 'text-brand-night' : 'text-white'
              }`}
              onClick={() => setIsMenuOpen((open) => !open)}
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      {isMenuOpen ? (
        <div className="fixed inset-0 z-40 bg-brand-foam pt-24 px-6 pb-10 overflow-y-auto lg:hidden animate-fade-in">
          <nav className="max-w-lg mx-auto space-y-2" aria-label="Mobile">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`block font-display text-4xl py-3 border-b border-brand-line ${
                  isActive(link.path) ? 'text-brand-tide' : 'text-brand-night'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/get-involved"
              className="btn-primary mt-8 w-full"
              onClick={() => setIsMenuOpen(false)}
            >
              Join waitlist
            </Link>
          </nav>
        </div>
      ) : null}

      <main className={`flex-grow ${isAdmin ? 'pt-24' : isHome ? '' : 'pt-24 md:pt-28'}`}>
        {children}
      </main>

      {!isAdmin ? (
        <footer className="mt-auto bg-brand-night text-white">
          <div className="max-w-7xl mx-auto px-5 sm:px-6 pt-16 pb-10">
            <div className="grid md:grid-cols-12 gap-12 md:gap-10 mb-14">
              <div className="md:col-span-5 space-y-5">
                <div>
                  <p className="text-[0.7rem] font-extrabold uppercase tracking-[0.14em] text-white/50">
                    Newcastle Digest
                  </p>
                  <p className="font-display text-3xl mt-1">Experiences</p>
                </div>
                <p className="text-white/65 leading-relaxed max-w-md">
                  Dinners, clubs and activities around Newcastle — from the team behind the Digest.
                </p>
              </div>

              <div className="md:col-span-2 md:col-start-7 space-y-4">
                <p className="label-caps !text-white/40">Explore</p>
                <ul className="space-y-3 text-sm text-white/80">
                  {hasUpcoming ? (
                    <li><Link to="/events" className="hover:text-white">Upcoming</Link></li>
                  ) : null}
                  <li><Link to="/explore" className="hover:text-white">Explore</Link></li>
                  <li><Link to="/past" className="hover:text-white">Past nights</Link></li>
                  <li><Link to="/dinners" className="hover:text-white">Dinner Club</Link></li>
                  <li><Link to="/partner" className="hover:text-white">Partner</Link></li>
                </ul>
              </div>

              <div className="md:col-span-2 space-y-4">
                <p className="label-caps !text-white/40">Support</p>
                <ul className="space-y-3 text-sm text-white/80">
                  <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
                  <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
                  <li><Link to="/privacy" className="hover:text-white">Privacy</Link></li>
                  <li>
                    <a href="https://newcastledigest.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      Main Digest
                    </a>
                  </li>
                </ul>
              </div>

              <div className="md:col-span-2 space-y-4">
                <p className="label-caps !text-white/40">Social</p>
                <ul className="space-y-3 text-sm text-white/80">
                  <li>
                    <a
                      href="https://instagram.com/newcastledigest"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white"
                    >
                      Instagram
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-4 text-sm text-white/45">
              <span>&copy; {new Date().getFullYear()} Newcastle Digest Experiences</span>
              <a href="https://digeststudio.com.au" target="_blank" rel="noopener noreferrer" className="hover:text-white/80">
                Built by Digest Studio
              </a>
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
};

export default Layout;
