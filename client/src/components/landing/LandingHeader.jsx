import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import usePopover from '../../hooks/usePopover';
import Logo from '../Logo';
import ThemeMenu from '../ThemeMenu';
import ThemeOptions from '../ThemeOptions';
import Button from '../ui/Button';

const SECTION_LINKS = [
  { href: '#features', label: 'Features' },
  { href: '#how-it-works', label: 'How it works' },
  { href: '#faq', label: 'FAQ' },
];

export default function LandingHeader() {
  const [scrolled, setScrolled] = useState(false);
  const menu = usePopover();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const solid = scrolled || menu.open;

  return (
    <header
      ref={menu.rootRef}
      className={`sticky top-0 z-50 border-b transition-[background-color,border-color] duration-200 ${
        solid ? 'border-line/70 bg-bg/80 backdrop-blur-lg' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link to="/" aria-label="Chef Query home" className="rounded-xl">
          <Logo />
        </Link>

        <nav aria-label="Page sections" className="hidden md:block">
          <ul className="flex items-center gap-8">
            {SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="text-sm font-medium text-ink-2 transition-colors hover:text-ink">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="hidden sm:block">
            <ThemeMenu />
          </div>
          <Button as={Link} to="/login" variant="ghost" size="sm" className="hidden sm:inline-flex">
            Sign in
          </Button>
          <Button as={Link} to="/signup" size="sm">
            Get started
          </Button>
          <button
            type="button"
            aria-label={menu.open ? 'Close menu' : 'Open menu'}
            {...menu.triggerProps}
            className="grid size-11 place-items-center rounded-2xl text-ink-2 transition-colors hover:bg-surface-2 hover:text-ink md:hidden"
          >
            {menu.open ? <X className="size-5.5" aria-hidden="true" /> : <Menu className="size-5.5" aria-hidden="true" />}
          </button>
        </div>
      </div>

      {menu.open && (
        <nav id={menu.panelId} aria-label="Page sections" className="border-t border-line/70 px-5 pt-2 pb-6 md:hidden">
          <ul>
            {SECTION_LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={menu.close}
                  className="flex border-b border-dashed border-line py-4 font-display text-xl font-semibold text-ink"
                >
                  {link.label}
                </a>
              </li>
            ))}
            <li>
              <Link to="/login" onClick={menu.close} className="flex py-4 font-display text-xl font-semibold text-primary-ink">
                Sign in
              </Link>
            </li>
          </ul>
          <div className="mt-2 sm:hidden">
            <ThemeOptions name="landing-menu-theme" compact />
          </div>
        </nav>
      )}
    </header>
  );
}
