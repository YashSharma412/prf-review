/**
 * BID HISTORY DRAWER PROTOTYPE
 * ──────────────────────────────────────────────────────────────────────
 * This is a STANDALONE visual reference — not production code.
 * It demonstrates the Bid History drawer that slides in from the right
 * side of the bid estimate page.
 *
 * FEATURE OVERVIEW:
 * ┌──────────────────────┬───────────────────────────────────────────┐
 * │ Element              │ Description                               │
 * ├──────────────────────┼───────────────────────────────────────────┤
 * │ Trigger              │ History icon button in bid page header    │
 * │ Position             │ Right-sliding panel, 380px wide           │
 * │ System events        │ Auto-logged milestones (created,          │
 * │                      │ submitted, approved, revision requested)  │
 * │ User comments        │ Plain text with author + timestamp        │
 * │ Delete               │ Own comments only (soft delete)           │
 * │ Input                │ Fixed footer with Send button             │
 * │ Overlay              │ None — user can interact with bid behind  │
 * └──────────────────────┴───────────────────────────────────────────┘
 *
 * ENTRY TYPES:
 * 1. System events — muted gray text with bullet, auto-generated
 *    on major milestones (created, submitted, approved, revision requested)
 * 2. User comments — card with author name, timestamp, and text.
 *    Current user can delete their own comments via trash icon.
 *
 * DATA STORAGE:
 * Activities stored in `BidEstimateActivity` model on the backend.
 * - GET  /bid-estimates/{uuid}/activity/          — list all
 * - POST /bid-estimates/{uuid}/activity/          — add comment
 * - DELETE /bid-estimates/{uuid}/activity/{uuid}/  — soft-delete own
 *
 * PRODUCTION IMPLEMENTATION:
 * Uses shadcn/ui Sheet primitive (side="right", hideOverlay, modal=false).
 * Follows the NotesDrawer pattern from events/components/NotesDrawer.tsx.
 *
 * PROTOTYPE ONLY — Uses inline styles for portability. Production
 * implementation uses Sheet + Tailwind classes.
 * ──────────────────────────────────────────────────────────────────────
 */

import { useState, useRef, useEffect } from "react";

/* ── Mock data representing bid history entries ──────────────────── */
const CURRENT_USER = "Ben Glatt";

const MOCK_ACTIVITIES = [
  {
    uuid: "1",
    entry_type: "system_event",
    event_type: "created",
    content: "Bid created",
    author_name: "Ben Glatt",
    created_at: "2026-02-20T09:15:00Z",
  },
  {
    uuid: "2",
    entry_type: "comment",
    event_type: null,
    content: "Initial crew setup based on the RFP requirements. Using 2 crews with 5-man makeup per the customer's spec.",
    author_name: "Ben Glatt",
    created_at: "2026-02-20T10:45:00Z",
  },
  {
    uuid: "3",
    entry_type: "comment",
    event_type: null,
    content: "Added bucket trucks and digger per site survey. May need a second crane if Phase 2 starts early.",
    author_name: "Ben Glatt",
    created_at: "2026-02-21T09:12:00Z",
  },
  {
    uuid: "4",
    entry_type: "comment",
    event_type: null,
    content: "Bumped markup from 15% to 18% after reviewing competitor bids. Should still be competitive.",
    author_name: "Jake Reynolds",
    created_at: "2026-02-22T14:08:00Z",
  },
  {
    uuid: "5",
    entry_type: "system_event",
    event_type: "submitted",
    content: "Bid submitted for review",
    author_name: "Ben Glatt",
    created_at: "2026-02-23T11:00:00Z",
  },
  {
    uuid: "6",
    entry_type: "comment",
    event_type: null,
    content: "Reviewed the numbers. Margins look solid at 18%. Overhead assumptions are reasonable. Approved.",
    author_name: "Sarah Williams",
    created_at: "2026-02-23T15:30:00Z",
  },
  {
    uuid: "7",
    entry_type: "system_event",
    event_type: "approved",
    content: "Bid approved",
    author_name: "Sarah Williams",
    created_at: "2026-02-23T15:32:00Z",
  },
];

/* ── Date formatting helpers ─────────────────────────────────────── */
const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

const formatDateHeader = (dateStr) => {
  const d = new Date(dateStr);
  return `${DAYS[d.getUTCDay()]}, ${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()}`;
};

const formatTime = (dateStr) => {
  const d = new Date(dateStr);
  const h = d.getUTCHours();
  const m = d.getUTCMinutes().toString().padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ampm}`;
};

const getDateKey = (dateStr) => dateStr.slice(0, 10); // "2026-02-20"

/* ── Group activities by date ────────────────────────────────────── */
const groupByDate = (activities) => {
  const groups = [];
  let currentKey = null;
  let currentGroup = null;

  for (const entry of activities) {
    const key = getDateKey(entry.created_at);
    if (key !== currentKey) {
      currentKey = key;
      currentGroup = { dateLabel: formatDateHeader(entry.created_at), entries: [] };
      groups.push(currentGroup);
    }
    currentGroup.entries.push(entry);
  }
  return groups;
};

/* ── Shared styles ───────────────────────────────────────────────── */
const FONT = "'Inter', -apple-system, sans-serif";
const COLOR = {
  dark: "#0f172a",
  text: "#374151",
  muted: "#6b7280",
  light: "#9ca3af",
  veryLight: "#d1d5db",
  blue: "#1d4ed8",
  red: "#ef4444",
  border: "#e5e7eb",
  headerBg: "#f8fafc",
  commentBg: "#fafbff",
  white: "#ffffff",
};

/* ════════════════════════════════════════════════════════════════════
 *  MAIN PROTOTYPE COMPONENT
 * ════════════════════════════════════════════════════════════════════ */
export default function BidHistoryDrawerPrototype() {
  const [activities, setActivities] = useState(MOCK_ACTIVITIES);
  const [inputValue, setInputValue] = useState("");
  const scrollRef = useRef(null);

  // Auto-scroll to bottom on new entries
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activities.length]);

  const handleSend = () => {
    const text = inputValue.trim();
    if (!text) return;

    const newEntry = {
      uuid: String(Date.now()),
      entry_type: "comment",
      event_type: null,
      content: text,
      author_name: CURRENT_USER,
      created_at: new Date().toISOString(),
    };
    setActivities((prev) => [...prev, newEntry]);
    setInputValue("");
  };

  const handleDelete = (uuid) => {
    setActivities((prev) => prev.filter((a) => a.uuid !== uuid));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const groups = groupByDate(activities);

  /* ════════════════════════════════════════════════════════════════
   *  RENDER
   * ════════════════════════════════════════════════════════════════ */
  return (
    <div style={{
      width: 380, height: 700, fontFamily: FONT,
      borderLeft: `1px solid ${COLOR.border}`,
      background: COLOR.white, display: "flex", flexDirection: "column",
      boxShadow: "-4px 0 20px rgba(0, 0, 0, 0.08)",
      overflow: "hidden", margin: "40px auto",
    }}>
      {/* ─── HEADER ─────────────────────────────────────────────── */}
      <div style={{
        padding: "16px 20px", borderBottom: `1px solid ${COLOR.border}`,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexShrink: 0,
      }}>
        <h2 style={{
          fontSize: 16, fontWeight: 700, color: COLOR.dark,
          margin: 0, fontFamily: FONT,
        }}>
          Bid History
        </h2>
        <button style={{
          background: "none", border: "none", cursor: "pointer",
          fontSize: 18, color: COLOR.light, padding: "4px 8px",
          borderRadius: 4, lineHeight: 1,
        }}>
          ✕
        </button>
      </div>

      {/* ─── SCROLLABLE CONTENT ─────────────────────────────────── */}
      <div
        ref={scrollRef}
        style={{
          flex: 1, overflowY: "auto", padding: "8px 0",
        }}
      >
        {groups.map((group, gi) => (
          <div key={gi}>
            {/* Date section header */}
            <DateDivider label={group.dateLabel} />

            {/* Entries for this date */}
            {group.entries.map((entry) =>
              entry.entry_type === "system_event" ? (
                <SystemEvent
                  key={entry.uuid}
                  text={entry.content}
                  time={formatTime(entry.created_at)}
                />
              ) : (
                <UserComment
                  key={entry.uuid}
                  author={entry.author_name}
                  text={entry.content}
                  time={formatTime(entry.created_at)}
                  isOwn={entry.author_name === CURRENT_USER}
                  onDelete={() => handleDelete(entry.uuid)}
                />
              )
            )}
          </div>
        ))}
      </div>

      {/* ─── FIXED FOOTER — COMMENT INPUT ───────────────────────── */}
      <div style={{
        padding: "12px 16px", borderTop: `1px solid ${COLOR.border}`,
        display: "flex", gap: 8, alignItems: "center", flexShrink: 0,
        background: COLOR.white,
      }}>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Add a comment..."
          style={{
            flex: 1, border: `1px solid ${COLOR.border}`, borderRadius: 8,
            padding: "8px 12px", fontSize: 13, fontFamily: FONT,
            outline: "none", color: COLOR.dark,
          }}
        />
        <button
          onClick={handleSend}
          disabled={!inputValue.trim()}
          style={{
            background: "none", border: `1px solid ${COLOR.border}`,
            borderRadius: 8, padding: "8px 14px", cursor: "pointer",
            fontSize: 14, fontWeight: 600, color: inputValue.trim() ? COLOR.blue : COLOR.veryLight,
            fontFamily: FONT, transition: "color 0.15s",
          }}
        >
          Send
        </button>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════════════
 *  SUB-COMPONENTS
 * ════════════════════════════════════════════════════════════════════ */

function DateDivider({ label }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: "16px 20px 8px",
    }}>
      <span style={{
        fontSize: 11, fontWeight: 700, color: COLOR.muted,
        fontFamily: FONT, letterSpacing: "0.06em",
      }}>
        {label}
      </span>
    </div>
  );
}

function SystemEvent({ text, time }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "6px 20px",
    }}>
      <span style={{
        width: 6, height: 6, borderRadius: "50%",
        background: COLOR.veryLight, flexShrink: 0,
      }} />
      <span style={{
        fontSize: 12, color: COLOR.muted, fontFamily: FONT,
        flex: 1,
      }}>
        {text}
      </span>
      <span style={{
        fontSize: 11, color: COLOR.light, fontFamily: FONT,
        flexShrink: 0,
      }}>
        {time}
      </span>
    </div>
  );
}

function UserComment({ author, text, time, isOwn, onDelete }) {
  const [hovered, setHovered] = useState(false);

  return (
    <div
      style={{
        margin: "6px 16px", padding: "10px 14px",
        background: COLOR.commentBg,
        border: `1px solid ${COLOR.border}`, borderRadius: 10,
      }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Author + time + delete */}
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        marginBottom: 4,
      }}>
        <span style={{
          fontSize: 13, fontWeight: 600, color: COLOR.blue,
          fontFamily: FONT,
        }}>
          {author}
        </span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{
            fontSize: 11, color: COLOR.light, fontFamily: FONT,
          }}>
            {time}
          </span>
          {isOwn && hovered && (
            <button
              onClick={onDelete}
              title="Delete comment"
              style={{
                background: "none", border: "none", cursor: "pointer",
                padding: 2, lineHeight: 1, color: COLOR.light,
                transition: "color 0.15s",
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = COLOR.red)}
              onMouseLeave={(e) => (e.currentTarget.style.color = COLOR.light)}
            >
              {/* Trash icon (inline SVG for portability) */}
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Comment text */}
      <p style={{
        fontSize: 13, color: COLOR.text, fontFamily: FONT,
        margin: 0, lineHeight: 1.5,
      }}>
        {text}
      </p>
    </div>
  );
}
