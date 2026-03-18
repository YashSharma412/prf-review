import React, { useState, useEffect, useRef, useCallback, ComponentType } from "react";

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

async function uploadFile(file: File): Promise<string> {
  const content = await file.text();
  const res = await fetch("/api/upload-prototype", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ filename: file.name, content }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Upload failed");
  return data.file;
}

export default function App() {
  const filePaths = Object.keys(modules);
  const [selectedPath, setSelectedPath] = useState<string | null>(null);
  const [LoadedComponent, setLoadedComponent] = useState<ComponentType | null>(
    null
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = useCallback(async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (!/\.(jsx|tsx)$/.test(file.name)) {
      setError("Only .jsx and .tsx files are supported.");
      return;
    }
    setUploading(true);
    setError(null);
    try {
      await uploadFile(file);
      // Reload so Vite re-evaluates the glob
      window.location.reload();
    } catch (e: any) {
      setError(e.message);
      setUploading(false);
    }
  }, []);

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
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => { e.preventDefault(); setDragOver(false); handleUpload(e.dataTransfer.files); }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              height: "100%",
              cursor: "pointer",
              background: dragOver ? "#f0f0ff" : "transparent",
              border: dragOver ? "2px dashed #6366f1" : "2px dashed transparent",
              transition: "all 0.15s ease",
              margin: 24,
              borderRadius: 12,
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".jsx,.tsx"
              style={{ display: "none" }}
              onChange={(e) => handleUpload(e.target.files)}
            />
            {uploading ? (
              <div style={{ color: "#6366f1", fontSize: 15 }}>Uploading...</div>
            ) : (
              <>
                <div style={{ fontSize: 40, marginBottom: 12, color: "#d1d5db" }}>&#8682;</div>
                <div style={{ color: "#6b7280", fontSize: 14, fontWeight: 500 }}>
                  Drop a <code>.jsx</code> or <code>.tsx</code> file here
                </div>
                <div style={{ color: "#9ca3af", fontSize: 12, marginTop: 4 }}>
                  or click to browse
                </div>
              </>
            )}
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
