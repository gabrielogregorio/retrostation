import { Component, ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { error: Error | null };

/** Without it React removes the whole interface on an uncaught error, and only the background stays on the screen. */
export class ErrorScreen extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    const { children } = this.props;
    const { error } = this.state;

    if (!error) {
      return children;
    }

    return (
      <div
        role="alert"
        className="flex h-screen w-screen flex-col items-center justify-center gap-5 p-8 text-center text-[color:var(--aero-ink)]">
        <h1 className="text-2xl font-semibold">The launcher could not open this screen</h1>
        <p>Your games and favorites are safe. Reload to try again.</p>
        <pre className="max-w-full select-text whitespace-pre-wrap text-sm">{error.message}</pre>
        <button
          type="button"
          ref={(button) => button?.focus()}
          className="aero-gel px-5 py-2"
          onClick={() => window.location.reload()}>
          Reload
        </button>
      </div>
    );
  }
}
