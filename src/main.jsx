import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { freshPageUrl, recoverStaleAsset } from './assetRecovery.js'

window.addEventListener('vite:preloadError', event => recoverStaleAsset(event, window))

class LoadBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    if (this.state.failed) return <main className="load-recovery" role="alert"><h1>This view couldn’t load.</h1><p>Refresh the portfolio to load the latest version and try again.</p><a className="button primary" href={freshPageUrl(window.location.href)}>Reload portfolio</a></main>
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <LoadBoundary><App /></LoadBoundary>
  </StrictMode>,
)
