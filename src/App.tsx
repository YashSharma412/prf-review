import React, { useState, useEffect, ComponentType } from "react";

// Auto-discover all prototype files (lazy-loaded)
const modules = import.meta.glob<{ default: ComponentType }>(
  "../prototypes/**/*.{jsx,tsx}"
);

function getDisplayName(path: string): string {
  const filename = path.split("/").pop() || path;
  return filename
    .replace(/\.(jsx|tsx)$/, "")
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function getFileExtension(path: string): string {
  return path.endsWith(".tsx") ? "tsx" : "jsx";
}

class ErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey: string | null },
  { hasError: boolean; error: string }
> {
  state = { hasError: false, error: "" };

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }

  componentDidUpdate(prevProps: { resetKey: string | null }) {
    if (prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, error: "" });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ color: "#dc2626", padding: 24, fontFamily: "monospace" }}>
          <h3 style={{ margin: "0 0 8px" }}>Component Error</h3>
          <pre style={{ whiteSpace: "pre-wrap", fontSize: 13 }}>
            {this.state.error}
          </pre>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  const filePaths = Object.keys(modules);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [LoadedComponent, setLoadedComponent] = useState<ComponentType | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedPath) {
      setLoadedComponent(null);
      return;
    }
    setLoading(true);
    setError(null);
    modules[selectedPath]()
      .then((mod) => {
        if (!mod.default) {
          setError("No default export found in this file.");
          return;
        }
        setLoadedComponent(() => mod.default);
      })
      .catch((err) => {
        setError(`Failed to load: ${err.message}`);
      })
      .finally(() => setLoading(false));
  }, [selectedPath]);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 280,
          borderRight: "1px solid #e5e7eb",
          overflowY: "auto",
          backgroundColor: "#fafafa",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            padding: "16px 16px 12px",
            borderBottom: "1px solid #e5e7eb",
          }}
        >
          <h1
            style={{
              margin: 0,
              fontSize: 15,
              fontWeight: 700,
              color: "#111827",
              letterSpacing: "-0.01em",
            }}
          >
            PRD Review
          </h1>
          <p
            style={{
              margin: "4px 0 0",
              fontSize: 12,
              color: "#9ca3af",
            }}
          >
            {filePaths.length} prototype{filePaths.length !== 1 ? "s" : ""}
          </p>
        </div>

        <nav style={{ padding: "8px 0", flex: 1 }}>
          {filePaths.length === 0 && (
            <p
              style={{
                padding: "12px 16px",
                fontSize: 13,
                color: "#9ca3af",
                lineHeight: 1.5,
              }}
            >
              No prototypes found. Drop <code>.jsx</code> or <code>.tsx</code>{" "}
              files into the <code>prototypes/</code> folder.
            </p>
          )}
          {filePaths.map((path) => (
            <button
              key={path}
              onClick={() => setSelectedPath(path)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                width: "100%",
                textAlign: "left",
                padding: "10px 16px",
                border: "none",
                background:
                  selectedPath === path ? "#f3f4f6" : "transparent",
                fontWeight: selectedPath === path ? 600 : 400,
                cursor: "pointer",
                fontSize: 13,
                color: selectedPath === path ? "#111827" : "#374151",
                borderLeft:
                  selectedPath === path
                    ? "3px solid #6366f1"
                    : "3px solid transparent",
                fontFamily: "inherit",
              }}
            >
              <span>{getDisplayName(path)}</span>
              <span
                style={{
                  fontSize: 10,
                  color: "#9ca3af",
                  fontFamily: "monospace",
                  fontWeight: 400,
                }}
              >
                .{getFileExtension(path)}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, overflow: "auto", background: "#ffffff" }}>
        {!selectedPath && (
          <div
            style={{
              color: "#9ca3af",
              textAlign: "center",
              marginTop: "20vh",
              fontSize: 15,
            }}
          >
            <div style={{ fontSize: 40, marginBottom: 12 }}>&#9698;</div>
            Select a prototype from the sidebar
          </div>
        )}
        {loading && (
          <div style={{ padding: 24, color: "#6b7280" }}>Loading...</div>
        )}
        {error && (
          <div
            style={{
              padding: 24,
              color: "#dc2626",
              fontFamily: "monospace",
              fontSize: 13,
            }}
          >
            {error}
          </div>
        )}
        {LoadedComponent && !loading && !error && (
          <ErrorBoundary resetKey={selectedPath}>
            <LoadedComponent />
          </ErrorBoundary>
        )}
      </main>
    </div>
  );
}
