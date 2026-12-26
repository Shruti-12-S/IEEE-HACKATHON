import { Component } from "react";

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info);
  }

  handleReload = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F5F1E6] p-6">
          <div className="max-w-md rounded-2xl border border-[#2A2A28]/15 bg-white p-8 text-center shadow-sm">
            <h1 className="text-xl font-extrabold text-[#2A2A28]">Something went wrong</h1>
            <p className="mt-2 text-sm text-[#5A5A55]">
              An unexpected error occurred while rendering this page. Reload to try again.
            </p>
            <button
              type="button"
              onClick={this.handleReload}
              className="mt-5 rounded-xl bg-[#2A2A28] px-5 py-2.5 text-sm font-bold text-[#F5F1E6] transition hover:opacity-90"
            >
              Reload page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
