import { Compass, CookingPot, FolderHeart, Heart, House, Search, SquarePlus, UserRound, Wallet } from 'lucide-react';

// Desktop sidebar, top group: discovery.
export const discoveryNav = [
  { to: '/discover', label: 'Discover', icon: Compass },
  { to: '/explore', label: 'Explore', icon: Search },
  { to: '/kitchen', label: "What's In My Kitchen?", icon: CookingPot },
  { to: '/budget', label: 'Budget Meals', icon: Wallet },
];

// Desktop sidebar, after the divider: personal.
export const personalNav = [
  { to: '/favourites', label: 'Favourites', icon: Heart },
  { to: '/collections', label: 'Collections', icon: FolderHeart },
  { to: '/recipes/new', label: 'Add Recipe', icon: SquarePlus },
  { to: '/me', label: 'Me', icon: UserRound },
];

// Mobile bottom bar. Kitchen, Budget and Collections are reached from Discover and Me.
export const mobileNav = [
  { to: '/discover', label: 'Home', icon: House },
  { to: '/explore', label: 'Search', icon: Search },
  { to: '/recipes/new', label: 'Add Recipe', shortLabel: 'Add', icon: SquarePlus, emphasized: true },
  { to: '/favourites', label: 'Favourites', shortLabel: 'Saved', icon: Heart },
  { to: '/me', label: 'Me', icon: UserRound },
];
