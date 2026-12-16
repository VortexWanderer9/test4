import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('VIBE DESK encountered an unexpected error', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <main className="fatal-error">
          <p>VIBE DESK needs a fresh start.</p>
          <button type="button" onClick={() => window.location.reload()}>Reload workspace</button>
        </main>
      )
    }
    return this.props.children
  }
}
