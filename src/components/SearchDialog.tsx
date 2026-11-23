import { Search } from 'lucide';
import { createElement, useEffect, useRef, useState } from 'react';

interface PagefindResult {
  url: string;
  excerpt: string;
  meta: { title?: string };
}

function Glyph({ icon, size = 16 }: { icon: typeof Search; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {icon.map(([tag, attrs], index) => createElement(tag, { ...attrs, key: index }))}
    </svg>
  );
}

interface Pagefind {
  search: (query: string) => Promise<{ results: { data: () => Promise<PagefindResult> }[] }>;
}

export default function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PagefindResult[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const pagefind = useRef<Pagefind | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (!open || pagefind.current || unavailable) return;
    // Pagefind is emitted after the Astro build, so the bundler must not resolve this specifier.
    const importer = new Function('specifier', 'return import(specifier)') as (
      specifier: string,
    ) => Promise<Pagefind>;
    importer('/pagefind/pagefind.js')
      .then((mod) => {
        pagefind.current = mod;
      })
      .catch(() => setUnavailable(true));
  }, [open, unavailable]);

  useEffect(() => {
    const engine = pagefind.current;
    if (!engine || query.trim().length < 2) {
      setResults([]);
      return;
    }
    let cancelled = false;
    const handle = setTimeout(() => {
      void engine.search(query).then(async (search) => {
        const data = await Promise.all(search.results.slice(0, 8).map((result) => result.data()));
        if (!cancelled) setResults(data);
      });
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [query, open]);

  return (
    <>
      <button type="button" className="search-trigger" onClick={() => setOpen(true)}>
        <span className="search-label">
          <Glyph icon={Search} />
          Search notes
        </span>
        <kbd>⌘K</kbd>
      </button>
      {open && (
        <div className="dialog-backdrop" onClick={() => setOpen(false)} role="presentation">
          <div
            className="dialog"
            role="dialog"
            aria-label="Search"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="dialog-field">
              <Glyph icon={Search} />
              <input
                autoFocus
                value={query}
                placeholder="Search notes, cheatsheets, and case studies"
                onChange={(event) => setQuery(event.target.value)}
              />
            </div>
            {unavailable && <p className="lede">Search is available after a production build.</p>}
            {results.map((result) => (
              <a key={result.url} className="result" href={result.url}>
                <strong>{result.meta.title ?? result.url}</strong>
                <span dangerouslySetInnerHTML={{ __html: result.excerpt }} />
              </a>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
