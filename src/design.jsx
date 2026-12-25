import { createRoot } from 'react-dom/client';
import Walkthrough from './notebook/Walkthrough';
import { architectures } from './notebook/systems';
import { projects } from './projects';
import { recoverStaleAsset } from './assetRecovery.js';

window.addEventListener('vite:preloadError', (event) => recoverStaleAsset(event, window));
const project = projects.find((p) => p.id === location.search.slice(1)) || projects[0];
document.title = project.name + ' · System design · Harsha Raj Kumar';
createRoot(document.getElementById('root')).render(
  <main className="project-dialog-content">
    <header className="project-dialog-header">
      <h1>{project.name}</h1>
      <a href={'./#work/' + project.name.toLowerCase()}>← Back to projects</a>
    </header>
    <div className="project-dialog-body">
      <Walkthrough project={project} architecture={architectures[project.id]} />
    </div>
  </main>,
);
