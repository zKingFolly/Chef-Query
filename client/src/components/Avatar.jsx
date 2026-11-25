export default function Avatar({ user, size = 'size-9', className = '' }) {
  const initials = (user?.fullName || user?.username || '?')
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');

  if (user?.avatarUrl) {
    return <img src={user.avatarUrl} alt="" className={`${size} shrink-0 rounded-full object-cover ${className}`} />;
  }
  return (
    <span
      aria-hidden="true"
      className={`${size} grid shrink-0 place-items-center rounded-full bg-lime font-display text-sm font-bold text-[#141a04] ${className}`}
    >
      {initials}
    </span>
  );
}
