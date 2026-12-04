import { Component, type ReactNode } from "react";
import ErrorScreen from "./error-screen";

export class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state: { error: Error | null } = { error: null };

  static getDerivedStateFromError(error: unknown) {
    return { error: error instanceof Error ? error : new Error(String(error)) };
  }

  render() {
    return this.state.error
      ? <ErrorScreen error={this.state.error} reset={() => this.setState({ error: null })} />
      : this.props.children;
  }
}
