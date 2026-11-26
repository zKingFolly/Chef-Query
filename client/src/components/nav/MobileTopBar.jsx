import { Link } from 'react-router-dom';
import Logo from '../Logo';
import ThemeMenu from '../ThemeMenu';
import AccountMenu from '../AccountMenu';

export default function MobileTopBar() {
  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-line/60 bg-bg/85 px-4 backdrop-blur-md md:hidden print:hidden">
      <Link to="/discover" aria-label="Chef Query, Discover" className="rounded-xl">
        <Logo />
      </Link>
      <div className="flex items-center">
        <ThemeMenu placement="bottom-end" />
        <AccountMenu placement="bottom-end" />
      </div>
    </header>
  );
}
