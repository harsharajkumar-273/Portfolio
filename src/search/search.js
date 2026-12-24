export function buildSearchIndex({ projects, moreProjects, jobs, contributions, toolkit, currentWork = [] }) {
  return [
    ...projects.map(p => ({ id: `project-${p.id}`, kind: 'Project', title: p.name, summary: p.intro, tags: p.stack.join(' '), text: [p.description, p.contribution, p.decision, ...p.details].join(' '), projectId: p.id })),
    ...moreProjects.map(p => ({ id: `more-${p.repo}`, kind: 'Project', title: p.name, summary: p.text, text: p.text, target: `more-${p.repo}`, expand: true })),
    ...jobs.map(j => ({ id: `job-${j.id}`, kind: 'Experience', title: j.org, summary: j.role, text: `${j.role} ${j.text} ${j.date}`, target: `job-${j.id}`, expand: true })),
    ...contributions.map((c, i) => ({ id: `contribution-${i}`, kind: 'Contribution', title: c.title, summary: c.impact, tags: c.tag, text: [c.issue, c.example, c.fix, c.verification].join(' '), target: `contribution-${i}`, expand: true })),
    ...currentWork.map(item => ({ id: `current-${item.id}`, kind: 'Currently', title: item.title, summary: item.text, tags: `currently current ${item.category} ${item.status || ''}`, text: [item.text, ...(item.details || [])].join(' '), target: `current-${item.id}` })),
    { id: 'background', kind: 'Background', title: 'Education and toolkit', summary: 'Vanderbilt M.S. Computer Science · May 2027 · VIT Chennai', text: toolkit.map(([label, values]) => `${label} ${values.join(' ')}`).join(' '), target: 'about' },
    { id: 'credentials', kind: 'Credential', title: 'AWS Certified Solutions Architect – Associate', summary: 'Certification · Dec 2026', tags: 'aws certification certified solutions architect associate saa-c03 cloud credentials', target: 'writing' },
    { id: 'contact', kind: 'Contact', title: 'Contact Harsha', summary: '2027 software engineering opportunities · Nashville · open to relocation', text: 'email resume résumé availability hire new grad', target: 'contact' },
    { id: 'section-experience', kind: 'Section', title: 'Experience', summary: 'Research and software engineering roles at Vanderbilt.', tags: 'work experience work history employment jobs roles career', target: 'experience' },
    { id: 'section-work', kind: 'Section', title: 'Projects', summary: 'System designs, interactive demos, and source code.', tags: 'work selected work portfolio projects', target: 'work' },
    { id: 'section-contributions', kind: 'Section', title: 'Open source', summary: 'PyTorch contributions and storage-engine fixes.', tags: 'contributions upstream pull requests', target: 'open-source' },
    { id: 'section-writing', kind: 'Section', title: 'Writing', summary: 'Engineering articles and system-design notes.', tags: 'articles blog posts notes', target: 'writing' },
    { id: 'section-currently', kind: 'Section', title: 'Currently', summary: 'Current research projects and ongoing maintenance.', tags: 'current research now ongoing', target: 'currently' },
  ];
}

const normalize = text => String(text || '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function searchEntries(entries, query) {
  const terms = [...new Set(normalize(query).trim().split(/\s+/).filter(Boolean))];
  if (!terms.length) return entries.slice(0, 8);
  return entries.map((entry, order) => {
    const fields = [[entry.title, 12], [`${entry.kind || ''} ${entry.kind || ''}s`, 8], [entry.tags, 7], [entry.summary, 4], [entry.text, 1]].map(([text, weight]) => [normalize(text), weight]);
    const scores = terms.map(term => Math.max(0, ...fields.map(([text, weight]) => text.includes(term) ? weight : 0)));
    const exactTitle = normalize(entry.title).trim() === normalize(query).trim();
    return { entry, order, score: scores.reduce((sum, score) => sum + score, 0) + (exactTitle ? 20 : 0), matches: scores.every(Boolean) };
  }).filter(result => result.matches).sort((a, b) => b.score - a.score || a.order - b.order).map(result => result.entry);
}

export function resultExcerpt(entry, query) {
  const term = normalize(query).trim().split(/\s+/).find(term => term && normalize(entry.text).includes(term));
  if (!term || normalize(entry.summary).includes(term) || normalize(entry.title).includes(term)) return entry.summary;
  const index = normalize(entry.text).indexOf(term);
  const start = Math.max(0, index - 45);
  return `${start ? '…' : ''}${entry.text.slice(start, start + 160)}${start + 160 < entry.text.length ? '…' : ''}`;
}
