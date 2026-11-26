import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';
import Button from './ui/Button';

/**
 * Search field with the orange Search button from the reference.
 * Without `onSearch` it navigates to /explore?q=…
 */
export default function SearchBar({
  id = 'search',
  label = 'Search recipes',
  initialQuery = '',
  placeholder = 'Try “egusi”, “plantain” or “beans”',
  onSearch,
  className = '',
}) {
  const navigate = useNavigate();
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (event) => {
    event.preventDefault();
    const q = query.trim();
    if (onSearch) onSearch(q);
    else navigate(q ? `/explore?q=${encodeURIComponent(q)}` : '/explore');
  };

  return (
    <form
      role="search"
      onSubmit={handleSubmit}
      className={`flex items-center gap-2 rounded-[1.125rem] border border-line bg-card p-2 transition-colors focus-within:border-primary ${className}`}
    >
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <Search className="ml-2 size-5 shrink-0 text-ink-3" aria-hidden="true" />
      <input
        id={id}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        className="h-11 min-w-0 flex-1 bg-transparent px-1 text-ink outline-none placeholder:text-ink-3 focus-visible:outline-none"
      />
      <Button type="submit">Search</Button>
    </form>
  );
}
