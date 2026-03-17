/**
 * SUBMIT & REVIEW FLOW PROTOTYPE
 * ──────────────────────────────────────────────────────────────────────
 * This is a STANDALONE visual reference — not production code.
 * It demonstrates the header bar states, confirmation modals, and
 * status badges for the bid estimate submit-and-review workflow.
 *
 * FEATURE OVERVIEW:
 * ┌──────────────────────────┬─────────────────────────────────────────┐
 * │ Element                  │ Description                             │
 * ├──────────────────────────┼─────────────────────────────────────────┤
 * │ Header Bar (Draft)       │ Submit for Review button + save status  │
 * │ Header Bar (Submitted)   │ Author view — no action buttons         │
 * │ Header Bar (Submitted)   │ Reviewer view — Approve / Request Rev   │
 * │ Header Bar (Revision)    │ Resubmit button for author              │
 * │ Header Bar (Approved)    │ Read-only, no action buttons            │
 * │ Submit Modal             │ Confirmation before submitting          │
 * │ Revision Modal           │ Textarea for reviewer feedback          │
 * │ Status Badges            │ All 4 badge variants side-by-side       │
 * └──────────────────────────┴─────────────────────────────────────────┘
 *
 * KEY STATES:
 * 1. Draft (completeness = ready_to_bid) — author can submit
 * 2. Submitted (author view) — waiting for review, no actions
 * 3. Submitted (reviewer view) — can approve or request revision
 * 4. Revision Requested — author can resubmit
 * 5. Approved — read-only, no actions
 *
 * PROTOTYPE ONLY — Uses inline styles for portability. Production
 * implementation uses shadcn/ui + Tailwind classes.
 * ──────────────────────────────────────────────────────────────────────
 */

import { useState } from "react";

/* ── Shared styles ───────────────────────────────────────────────── */
const FONT = "'Inter', -apple-system, sans-serif";
const COLOR = {
  dark: "#0f172a",
  text: "#374151",
  muted: "#6b7280",
  light: "#9ca3af",
  veryLight: "#d1d5db",
  border: "#e5e7eb",
  white: "#ffffff",
  orange: "#FF884D",
  orangeHover: "#f07a3f",
  green: "#16a34a",
  greenBg: "#dcfce7",
  greenText: "#16a34a",
  blue: "#1d4ed8",
  blueBg: "#dbeafe",
  blueText: "#1d4ed8",
  amber: "#d97706",
  amberBg: "#fef3c7",
  amberText: "#d97706",
  gray: "#6b7280",
  grayBg: "#f3f4f6",
  grayText: "#6b7280",
  headerBg: "#f8fafc",
  backdrop: "rgba(0, 0, 0, 0.35)",
};

/* ── Inline SVG icons ────────────────────────────────────────────── */
const ClockIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </svg>
);

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

/* ════════════════════════════════════════════════════════════════════
 *  SUB-COMPONENTS
 * ════════════════════════════════════════════════════════════════════ */

/* ── Section label between prototype sections ────────────────────── */
function SectionLabel({ children }) {
  return (
    <div style={{
      padding: "32px 0 12px",
      display: "flex", alignItems: "center", gap: 12,
    }}>
      <span style={{
        fontSize: 11, fontWeight: 700, color: COLOR.muted,
        fontFamily: FONT, letterSpacing: "0.08em",
        textTransform: "uppercase",
      }}>
        {children}
      </span>
      <div style={{ flex: 1, height: 1, background: COLOR.border }} />
    </div>
  );
}

/* ── Status badge ────────────────────────────────────────────────── */
function StatusBadge({ label, bgColor, textColor }) {
  return (
    <span style={{
      display: "inline-block",
      padding: "3px 10px",
      borderRadius: 9999,
      fontSize: 12,
      fontWeight: 600,
      fontFamily: FONT,
      background: bgColor,
      color: textColor,
      lineHeight: "18px",
    }}>
      {label}
    </span>
  );
}

/* ── Save status indicator ───────────────────────────────────────── */
function SaveStatus() {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 12, color: COLOR.green, fontFamily: FONT, fontWeight: 500,
    }}>
      <CheckIcon />
      All changes saved
    </span>
  );
}

/* ── History icon button ─────────────────────────────────────────── */
function HistoryButton() {
  return (
    <button style={{
      display: "inline-flex", alignItems: "center", justifyContent: "center",
      width: 34, height: 34, borderRadius: 8,
      border: `1px solid ${COLOR.border}`, background: COLOR.white,
      cursor: "pointer", color: COLOR.muted, flexShrink: 0,
    }}>
      <ClockIcon />
    </button>
  );
}

/* ── Primary action button ───────────────────────────────────────── */
function PrimaryButton({ children, color = COLOR.orange }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "7px 16px", borderRadius: 8, border: "none",
        background: hovered ? COLOR.orangeHover : color,
        color: COLOR.white, fontSize: 13, fontWeight: 600,
        fontFamily: FONT, cursor: "pointer",
        transition: "background 0.15s",
      }}
    >
      {children}
    </button>
  );
}

/* ── Outline action button ───────────────────────────────────────── */
function OutlineButton({ children }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        display: "inline-flex", alignItems: "center", gap: 6,
        padding: "7px 16px", borderRadius: 8,
        border: `1px solid ${COLOR.border}`,
        background: hovered ? COLOR.grayBg : COLOR.white,
        color: COLOR.text, fontSize: 13, fontWeight: 600,
        fontFamily: FONT, cursor: "pointer",
        transition: "background 0.15s",
      }}
    >
      {children}
    </button>
  );
}

/* ── Header bar wrapper ──────────────────────────────────────────── */
function HeaderBar({ left, right }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "12px 20px",
      background: COLOR.white,
      border: `1px solid ${COLOR.border}`,
      borderRadius: 10,
      maxWidth: 900, width: "100%",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {left}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        {right}
      </div>
    </div>
  );
}

/* ── Bid ID label ────────────────────────────────────────────────── */
function BidId() {
  return (
    <span style={{
      fontSize: 15, fontWeight: 700, color: COLOR.dark,
      fontFamily: FONT,
    }}>
      BID-2026-007
    </span>
  );
}

/* ── Modal wrapper ───────────────────────────────────────────────── */
function ModalWrapper({ children }) {
  return (
    <div style={{
      position: "relative",
      width: "100%", minHeight: 280,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: COLOR.backdrop,
      borderRadius: 10,
      overflow: "hidden",
    }}>
      <div style={{
        width: 420,
        background: COLOR.white,
        borderRadius: 12,
        boxShadow: "0 8px 30px rgba(0, 0, 0, 0.18)",
        overflow: "hidden",
      }}>
        {children}
      </div>
    </div>
  );
}

/* ── Modal button row ────────────────────────────────────────────── */
function ModalActions({ children }) {
  return (
    <div style={{
      display: "flex", justifyContent: "flex-end", gap: 10,
      padding: "16px 24px",
      borderTop: `1px solid ${COLOR.border}`,
    }}>
      {children}
    </div>
  );
}

/* ── Gray modal button ───────────────────────────────────────────── */
function GrayButton({ children }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: "8px 18px", borderRadius: 8,
        border: `1px solid ${COLOR.border}`,
        background: hovered ? COLOR.grayBg : COLOR.white,
        color: COLOR.text, fontSize: 13, fontWeight: 600,
        fontFamily: FONT, cursor: "pointer",
        transition: "background 0.15s",
      }}
    >
      {children}
    </button>
  );
}

/* ── Orange modal button ─────────────────────────────────────────── */
function OrangeButton({ children }) {
  const [hovered, setHovered] = useState(false);
  return (
    <button
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        padding: "8px 18px", borderRadius: 8, border: "none",
        background: hovered ? COLOR.orangeHover : COLOR.orange,
        color: COLOR.white, fontSize: 13, fontWeight: 600,
        fontFamily: FONT, cursor: "pointer",
        transition: "background 0.15s",
      }}
    >
      {children}
    </button>
  );
}

/* ════════════════════════════════════════════════════════════════════
 *  MAIN PROTOTYPE COMPONENT
 * ════════════════════════════════════════════════════════════════════ */
export default function SubmitReviewPrototype() {
  return (
    <div style={{
      maxWidth: 960, margin: "40px auto", padding: "0 24px",
      fontFamily: FONT,
    }}>
      {/* ────────────────────────────────────────────────────────────
       *  SECTION 1: HEADER BAR STATES
       * ──────────────────────────────────────────────────────────── */}
      <SectionLabel>Header — Draft State (ready_to_bid)</SectionLabel>
      <HeaderBar
        left={<><BidId /><StatusBadge label="Draft" bgColor={COLOR.grayBg} textColor={COLOR.grayText} /></>}
        right={
          <>
            <PrimaryButton>Submit for Review</PrimaryButton>
            <SaveStatus />
            <HistoryButton />
          </>
        }
      />

      <SectionLabel>Header — Submitted (Author View)</SectionLabel>
      <HeaderBar
        left={<><BidId /><StatusBadge label="Submitted" bgColor={COLOR.blueBg} textColor={COLOR.blueText} /></>}
        right={
          <>
            <SaveStatus />
            <HistoryButton />
          </>
        }
      />

      <SectionLabel>Header — Submitted (Reviewer View)</SectionLabel>
      <HeaderBar
        left={<><BidId /><StatusBadge label="Submitted" bgColor={COLOR.blueBg} textColor={COLOR.blueText} /></>}
        right={
          <>
            <PrimaryButton color={COLOR.green}>Approve</PrimaryButton>
            <OutlineButton>Request Revision</OutlineButton>
            <SaveStatus />
            <HistoryButton />
          </>
        }
      />

      <SectionLabel>Header — Revision Requested</SectionLabel>
      <HeaderBar
        left={<><BidId /><StatusBadge label="Revision Requested" bgColor={COLOR.amberBg} textColor={COLOR.amberText} /></>}
        right={
          <>
            <PrimaryButton>Submit for Review</PrimaryButton>
            <SaveStatus />
            <HistoryButton />
          </>
        }
      />

      <SectionLabel>Header — Approved</SectionLabel>
      <HeaderBar
        left={<><BidId /><StatusBadge label="Approved" bgColor={COLOR.greenBg} textColor={COLOR.greenText} /></>}
        right={
          <>
            <SaveStatus />
            <HistoryButton />
          </>
        }
      />

      {/* ────────────────────────────────────────────────────────────
       *  SECTION 2: SUBMIT CONFIRMATION MODAL
       * ──────────────────────────────────────────────────────────── */}
      <SectionLabel>Submit Confirmation Modal</SectionLabel>
      <ModalWrapper>
        <div style={{ padding: "24px 24px 8px" }}>
          <h3 style={{
            margin: 0, fontSize: 17, fontWeight: 700,
            color: COLOR.dark, fontFamily: FONT,
          }}>
            Submit for Review?
          </h3>
          <p style={{
            margin: "12px 0 0", fontSize: 13, color: COLOR.text,
            fontFamily: FONT, lineHeight: 1.55,
          }}>
            This bid will be sent to reviewers for approval. You can continue editing while it's under review.
          </p>
        </div>
        <ModalActions>
          <GrayButton>Keep Editing</GrayButton>
          <OrangeButton>Submit</OrangeButton>
        </ModalActions>
      </ModalWrapper>

      {/* ────────────────────────────────────────────────────────────
       *  SECTION 3: REQUEST REVISION MODAL
       * ──────────────────────────────────────────────────────────── */}
      <SectionLabel>Request Revision Modal</SectionLabel>
      <ModalWrapper>
        <div style={{ padding: "24px 24px 8px" }}>
          <h3 style={{
            margin: 0, fontSize: 17, fontWeight: 700,
            color: COLOR.dark, fontFamily: FONT,
          }}>
            Request Revision
          </h3>
          <p style={{
            margin: "12px 0 16px", fontSize: 13, color: COLOR.text,
            fontFamily: FONT, lineHeight: 1.55,
          }}>
            Please explain what changes are needed. Your comment will be visible in the bid history.
          </p>
          <textarea
            placeholder="Describe the changes needed..."
            style={{
              width: "100%", minHeight: 96,
              border: `1px solid ${COLOR.border}`, borderRadius: 8,
              padding: "10px 12px", fontSize: 13, fontFamily: FONT,
              color: COLOR.dark, resize: "vertical",
              outline: "none", boxSizing: "border-box",
            }}
          />
        </div>
        <ModalActions>
          <GrayButton>Cancel</GrayButton>
          <OrangeButton>Submit Feedback</OrangeButton>
        </ModalActions>
      </ModalWrapper>

      {/* ────────────────────────────────────────────────────────────
       *  SECTION 4: STATUS BADGES REFERENCE
       * ──────────────────────────────────────────────────────────── */}
      <SectionLabel>Status Badges — All Variants</SectionLabel>
      <div style={{
        display: "flex", alignItems: "center", gap: 16,
        padding: "16px 20px",
        background: COLOR.white,
        border: `1px solid ${COLOR.border}`,
        borderRadius: 10,
      }}>
        <StatusBadge label="Draft" bgColor={COLOR.grayBg} textColor={COLOR.grayText} />
        <StatusBadge label="Submitted" bgColor={COLOR.blueBg} textColor={COLOR.blueText} />
        <StatusBadge label="Revision Requested" bgColor={COLOR.amberBg} textColor={COLOR.amberText} />
        <StatusBadge label="Approved" bgColor={COLOR.greenBg} textColor={COLOR.greenText} />
      </div>

      {/* Bottom spacing */}
      <div style={{ height: 60 }} />
    </div>
  );
}
