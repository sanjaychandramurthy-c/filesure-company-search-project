import { useEffect, useRef, useState } from 'react';
import { Loader2, Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  isSearching: boolean;
  onSubmit?: () => void;
}

const MOBILE_PLACEHOLDER = 'Search name, old name, or CIN…';
const DESKTOP_PLACEHOLDER = 'Search registered name, previous name, or CIN (typos welcome)…';

export function SearchBar({ value, onChange, isSearching, onSubmit }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isNarrow, setIsNarrow] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 640,
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 639px)');
    const update = () => setIsNarrow(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditing =
        target?.tagName === 'INPUT' ||
        target?.tagName === 'TEXTAREA' ||
        target?.tagName === 'SELECT' ||
        target?.isContentEditable;

      if (event.key === '/' && !isEditing && !event.metaKey && !event.ctrlKey) {
        event.preventDefault();
        inputRef.current?.focus();
      } else if (event.key === 'Escape' && document.activeElement === inputRef.current) {
        if (value) {
          onChange('');
        } else {
          inputRef.current?.blur();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [value, onChange]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit?.();
        const registryEl = document.getElementById('registry');
        if (registryEl) {
          registryEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }}
      className="relative"
      role="search"
      aria-label="Search companies"
    >
      <div className="group relative flex items-center rounded-2xl border border-slate-200/90 bg-white shadow-lg shadow-slate-900/[0.04] ring-0 transition-all focus-within:border-indigo-500 focus-within:ring-4 focus-within:ring-indigo-500/12">
        <span className="pointer-events-none pl-4 text-slate-400 transition-colors group-focus-within:text-indigo-600 sm:pl-5">
          {isSearching ? (
            <Loader2 className="h-5 w-5 animate-spin text-indigo-600" />
          ) : (
            <Search className="h-5 w-5" />
          )}
        </span>

        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          maxLength={200}
          placeholder={isNarrow ? MOBILE_PLACEHOLDER : DESKTOP_PLACEHOLDER}
          autoComplete="off"
          spellCheck={false}
          aria-label="Search by registered name, previous company name, or company registration number"
          className="h-14 w-full min-w-0 bg-transparent px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none sm:h-15 sm:px-4 sm:text-[15px]"
        />

        <div className="flex items-center gap-2 pr-3 sm:pr-4">
          {value ? (
            <button
              type="button"
              onClick={() => {
                onChange('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search query"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <kbd className="hidden h-7 items-center rounded-md border border-slate-200 bg-slate-50 px-2 font-mono text-[11px] font-medium text-slate-400 sm:inline-flex">
              /
            </kbd>
          )}
          <button
            type="submit"
            className="hidden h-9 items-center rounded-xl bg-indigo-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 sm:inline-flex"
          >
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
