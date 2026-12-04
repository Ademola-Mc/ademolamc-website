import React from 'react';
export default class ErrorBoundary extends React.Component {
  state = {
    failed: false
  };
  static getDerivedStateFromError() {
    return {
      failed: true
    };
  }
  render() {
    return this.state.failed ? <section className="site-container page-section" role="alert"><h1>Something interrupted this page.</h1><p>Please reload to try again.</p><button className="button-primary" onClick={() => window.location.reload()}>Reload page</button></section> : this.props.children;
  }
}
