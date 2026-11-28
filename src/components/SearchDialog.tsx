import { Search } from 'lucide';
import { createElement, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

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

type DialogPhase = 'closed' | 'open' | 'closing';

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export default function SearchDialog() {
  const [phase, setPhase] = useState<DialogPhase>('closed');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<PagefindResult[]>([]);
  const [unavailable, setUnavailable] = useState(false);
  const pagefind = useRef<Pagefind | null>(null);
  const open = phase !== 'closed';

  const show = () => setPhase('open');

  const close = () => {
    setPhase((current) => {
      if (current !== 'open') return current;
      return prefersReducedMotion() ? 'closed' : 'closing';
    });
  };

  useEffect(() => {
    if (phase !== 'closing') return;

    const timeout = window.setTimeout(() => setPhase('closed'), 400);

    return () => window.clearTimeout(timeout);
  }, [phase]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        show();
      }
      if (event.key === 'Escape') close();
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
      <button type="button" className="search-trigger" onClick={show}>
        <span className="search-label">
          <Glyph icon={Search} />
          Search notes
        </span>
        <kbd>⌘K</kbd>
      </button>
      {open &&
        createPortal(
          <div
            className={phase === 'closing' ? 'dialog-backdrop is-closing' : 'dialog-backdrop'}
            onClick={close}
            onAnimationEnd={(event) => {
              if (event.animationName !== 'dialog-fade-out') return;
              if (event.target !== event.currentTarget) return;
              setPhase('closed');
            }}
            role="presentation"
          >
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
              <div className="dialog-results">
                {unavailable && <p className="lede">Search is available after a production build.</p>}
                {results.map((result) => (
                  <a key={result.url} className="result" href={result.url}>
                    <strong>{result.meta.title ?? result.url}</strong>
                    <span dangerouslySetInnerHTML={{ __html: result.excerpt }} />
                  </a>
                ))}
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
