import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import writingPages from 'virtual:portfolio-writing';
import { resultExcerpt, searchEntries } from './search';

const articles = writingPages.map(page => {
  const doc = new DOMParser().parseFromString(page.html, 'text/html');
  return { id: `writing-${page.slug}`, kind: 'Writing', title: doc.querySelector('h1')?.textContent || page.slug, summary: doc.querySelector('meta[name="description"]')?.content || 'Engineering notes', text: doc.querySelector('article')?.textContent || '', href: `${import.meta.env.BASE_URL}writing/${page.slug}/index.html` };
});

export default function SearchDialog({ entries, onClose, onNavigate }) {
  const dialog = useRef(null);
  const input = useRef(null);
  const list = useRef(null);
  const [query, setQuery] = useState(() => new URLSearchParams(location.search).get('search') || '');
  const documents = useMemo(() => [...entries, ...articles], [entries]);
  const results = useMemo(() => searchEntries(documents, query), [documents, query]);
  useEffect(() => {
    const previous = document.activeElement;
    const overflow = document.body.style.overflow;
    const element = dialog.current;
    element.showModal();
    document.body.style.overflow = 'hidden';
    input.current.focus();
    return () => { element.close(); document.body.style.overflow = overflow; previous?.focus(); };
  }, []);
  function keys(event, index = -1) {
    if (event.nativeEvent.isComposing) return;
    const items = list.current?.querySelectorAll('button, a') || [];
    if (event.key === 'ArrowDown') { event.preventDefault(); items[Math.min(index + 1, items.length - 1)]?.focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); if (index <= 0) input.current.focus(); else items[index - 1]?.focus(); }
    if (event.key === 'Enter' && index === -1 && items.length) { event.preventDefault(); items[0].click(); }
  }
  return <dialog className="portfolio-search" ref={dialog} aria-labelledby="portfolio-search-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className="search-shell"><div className="search-heading"><h2 id="portfolio-search-title">Search the portfolio</h2><button onClick={onClose} aria-label="Close search"><X size={20}/></button></div>
      <div className="search-field"><Search size={21} aria-hidden="true"/><input ref={input} type="search" aria-label="Search projects, skills, and writing" placeholder="Projects, technologies, or engineering topics…" value={query} onChange={event => setQuery(event.target.value)} onKeyDown={keys}/>{query && <button onClick={() => { setQuery(''); input.current.focus(); }} aria-label="Clear search"><X size={16}/></button>}</div>
      {!query.trim() && <div className="search-suggestions"><span>Try</span>{['Kafka', 'C++', 'PyTorch', 'cache'].map(term => <button key={term} onClick={() => { setQuery(term); input.current.focus(); }}>{term}</button>)}</div>}
      <p className="search-count" role="status">{query.trim() ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Explore projects and experience'}</p>
      <ul className="search-results" ref={list} aria-label="Search results">{results.slice(0, 30).map((entry, index) => {
        const content = <><span className="search-result-kind">{entry.kind}</span><strong>{entry.title}</strong><span className="search-excerpt">{resultExcerpt(entry, query)}</span></>;
        return <li key={entry.id}>{entry.href ? <a href={entry.href} onClick={onClose} onKeyDown={event => keys(event, index)}>{content}</a> : <button onClick={() => onNavigate(entry)} onKeyDown={event => keys(event, index)}>{content}</button>}</li>;
      })}</ul>
      {query.trim() && !results.length && <div className="search-empty"><h3>No matches yet</h3><p>Try a project name, technology, or shorter phrase.</p></div>}
      <footer className="search-footer"><span>↑ ↓ navigate · Enter open · Esc close</span><span>⌘K / Ctrl+K</span></footer>
    </div>
  </dialog>;
}
