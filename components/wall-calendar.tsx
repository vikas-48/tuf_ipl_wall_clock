"use client";

import { ChangeEvent, MouseEvent, PointerEvent, useEffect, useMemo, useState } from "react";

type NoteMap = Record<string, string>;
type ColorMap = Record<string, string>;
type LabelMap = Record<string, string>;
type PendingDelete = {
  key: string;
  label: string;
} | null;
type PendingReset = {
  kind: "all";
} | null;

type DayCell = {
  date: Date;
  iso: string;
  inCurrentMonth: boolean;
};

type TeamTheme = {
  team: string;
  city: string;
  initials: string;
  eyebrow: string;
  primary: string;
  secondary: string;
  accent: string;
};

const WEEK_DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const STORAGE_KEY = "wall-calendar-state";
const NOTE_COLORS = ["#1ca0eb", "#ef7d57", "#2a9d8f", "#9b5de5", "#f4a261", "#e63946"];
const MONTH_TEAM_THEMES: TeamTheme[] = [
  {
    team: "Mumbai Indians",
    city: "Mumbai",
    initials: "MI",
    eyebrow: "Arabian Sea Blue",
    primary: "#0057B8",
    secondary: "#6EC1E4",
    accent: "#F4C542"
  },
  {
    team: "Chennai Super Kings",
    city: "Chennai",
    initials: "CSK",
    eyebrow: "Whistle Podu Gold",
    primary: "#F9CD05",
    secondary: "#F7A800",
    accent: "#1E3A8A"
  },
  {
    team: "Kolkata Knight Riders",
    city: "Kolkata",
    initials: "KKR",
    eyebrow: "Knight Purple",
    primary: "#3F216D",
    secondary: "#7A4DB2",
    accent: "#D4AF37"
  },
  {
    team: "Rajasthan Royals",
    city: "Jaipur",
    initials: "RR",
    eyebrow: "Pink City Rush",
    primary: "#EA1A85",
    secondary: "#FF7CC3",
    accent: "#1B2A4A"
  },
  {
    team: "Sunrisers Hyderabad",
    city: "Hyderabad",
    initials: "SRH",
    eyebrow: "Orange Army",
    primary: "#F26B21",
    secondary: "#FF9A3D",
    accent: "#2B1B14"
  },
  {
    team: "Royal Challengers Bengaluru",
    city: "Bengaluru",
    initials: "RCB",
    eyebrow: "Bold Red",
    primary: "#C8102E",
    secondary: "#1F1F1F",
    accent: "#D4AF37"
  },
  {
    team: "Delhi Capitals",
    city: "Delhi",
    initials: "DC",
    eyebrow: "Capital Blue",
    primary: "#004C93",
    secondary: "#2A7DE1",
    accent: "#E83E3E"
  },
  {
    team: "Punjab Kings",
    city: "Punjab",
    initials: "PBKS",
    eyebrow: "Punjab Red",
    primary: "#D71920",
    secondary: "#FF7D7D",
    accent: "#B8B8B8"
  },
  {
    team: "Lucknow Super Giants",
    city: "Lucknow",
    initials: "LSG",
    eyebrow: "Sky Surge",
    primary: "#00AEEF",
    secondary: "#7ED6F7",
    accent: "#F15A29"
  },
  {
    team: "Gujarat Titans",
    city: "Ahmedabad",
    initials: "GT",
    eyebrow: "Titan Navy",
    primary: "#1B2133",
    secondary: "#4865A0",
    accent: "#E0B84F"
  },
  {
    team: "Rising Pune Supergiant",
    city: "Pune",
    initials: "RPSG",
    eyebrow: "Pune Purple",
    primary: "#5B2C83",
    secondary: "#A56CC1",
    accent: "#F39C12"
  },
  {
    team: "Gujarat Lions",
    city: "Rajkot",
    initials: "GL",
    eyebrow: "Lion Orange",
    primary: "#F26B21",
    secondary: "#FFB067",
    accent: "#1F2A44"
  }
];

function toIsoDate(date: Date) {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseIsoDate(iso: string) {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function createMonthMatrix(monthDate: Date): DayCell[] {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  const gridStart = new Date(monthStart);
  gridStart.setDate(monthStart.getDate() - monthStart.getDay());
  const gridEnd = new Date(monthEnd);
  gridEnd.setDate(monthEnd.getDate() + (6 - monthEnd.getDay()));

  const cells: DayCell[] = [];
  const cursor = new Date(gridStart);

  while (cursor <= gridEnd) {
    const current = new Date(cursor);
    cells.push({
      date: current,
      iso: toIsoDate(current),
      inCurrentMonth: current.getMonth() === month
    });
    cursor.setDate(cursor.getDate() + 1);
  }

  return cells;
}

function formatMonth(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric"
  }).format(date);
}

function getMonthKey(date: Date) {
  return `${date.getFullYear()}-${`${date.getMonth() + 1}`.padStart(2, "0")}`;
}

function formatRangeLabel(start: string | null, end: string | null) {
  if (!start && !end) {
    return "Choose any start day, then tap another day to set the range.";
  }

  if (start && !end) {
    return `Starting on ${parseIsoDate(start).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    })}. Pick an end date to finish the highlight.`;
  }

  if (start && end) {
    return `${parseIsoDate(start).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric"
    })} to ${parseIsoDate(end).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    })}`;
  }

  return "No range selected.";
}

function isSameDay(a: string | null, b: string) {
  return Boolean(a && a === b);
}

function getRangeKey(start: string | null, end: string | null) {
  if (!start) {
    return null;
  }

  if (!end) {
    return `${start}_${start}`;
  }

  return `${start}_${end}`;
}

export function WallCalendar() {
  const today = useMemo(() => new Date(), []);
  const [visibleMonth, setVisibleMonth] = useState(
    new Date(today.getFullYear(), today.getMonth(), 1)
  );
  const [rangeStart, setRangeStart] = useState<string | null>(null);
  const [rangeEnd, setRangeEnd] = useState<string | null>(null);
  const [monthlyMemos, setMonthlyMemos] = useState<NoteMap>({});
  const [rangeNotes, setRangeNotes] = useState<NoteMap>({});
  const [noteColors, setNoteColors] = useState<ColorMap>({});
  const [noteLabels, setNoteLabels] = useState<LabelMap>({});
  const [focusedNoteKey, setFocusedNoteKey] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [pendingReset, setPendingReset] = useState<PendingReset>(null);
  const [showAllLegendItems, setShowAllLegendItems] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as {
          visibleMonth?: string;
          rangeStart?: string | null;
          rangeEnd?: string | null;
          monthlyMemos?: NoteMap;
          rangeNotes?: NoteMap;
          noteColors?: ColorMap;
          noteLabels?: LabelMap;
        };

        if (parsed.visibleMonth) {
          const savedMonth = new Date(parsed.visibleMonth);
          setVisibleMonth(
            new Date(savedMonth.getFullYear(), savedMonth.getMonth(), 1)
          );
        }
        setRangeStart(parsed.rangeStart ?? null);
        setRangeEnd(parsed.rangeEnd ?? null);
        setMonthlyMemos(parsed.monthlyMemos ?? {});
        setRangeNotes(parsed.rangeNotes ?? {});
        setNoteColors(parsed.noteColors ?? {});
        setNoteLabels(parsed.noteLabels ?? {});
      } catch {
        window.localStorage.removeItem(STORAGE_KEY);
      }
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        visibleMonth: visibleMonth.toISOString(),
        rangeStart,
        rangeEnd,
        monthlyMemos,
        rangeNotes,
        noteColors,
        noteLabels
      })
    );
  }, [hydrated, monthlyMemos, noteColors, noteLabels, rangeEnd, rangeNotes, rangeStart, visibleMonth]);

  const monthCells = useMemo(() => createMonthMatrix(visibleMonth), [visibleMonth]);
  const activeMonthKey = getMonthKey(visibleMonth);
  const activeTeamTheme = MONTH_TEAM_THEMES[visibleMonth.getMonth()];
  const activeRangeKey = getRangeKey(rangeStart, rangeEnd);
  const activeMonthMemo = monthlyMemos[activeMonthKey] ?? "";
  const todayIso = toIsoDate(today);
  const noteTitle = rangeStart && rangeEnd ? "Range note" : rangeStart ? "Date note" : "Monthly note";
  const noteModeLabel = rangeStart && rangeEnd ? "Range" : rangeStart ? "Date" : "Monthly";
  const monthNoteKey = `month:${activeMonthKey}`;
  const currentMonthRangeEntries = Object.entries(rangeNotes)
    .filter(([key, note]) => {
      const label = noteLabels[key] ?? "";
      if (!note.trim() && !label.trim()) {
        return false;
      }

      const [baseRange] = key.split("::");
      const [start, end] = baseRange.split("_");
      return Boolean(start && end && (start.startsWith(activeMonthKey) || end.startsWith(activeMonthKey)));
    })
    .map(([key]) => ({
      key,
      color: noteColors[key] ?? NOTE_COLORS[0],
      label: noteLabels[key] ?? "Untitled note"
    }));
  const monthlyLegendEntry = activeMonthMemo.trim()
    ? [
        {
          key: monthNoteKey,
          color: noteColors[monthNoteKey] ?? NOTE_COLORS[0],
          label: noteLabels[monthNoteKey] ?? `${formatMonth(visibleMonth)} memo`
        }
      ]
    : [];
  const legendEntries = [...monthlyLegendEntry, ...currentMonthRangeEntries];
  const visibleLegendEntries = showAllLegendItems ? legendEntries : legendEntries.slice(0, 6);
  const hiddenLegendCount = Math.max(legendEntries.length - visibleLegendEntries.length, 0);
  const selectedDateEntries =
    rangeStart && !rangeEnd
      ? Object.entries(rangeNotes)
          .filter(([key, note]) => {
            const label = noteLabels[key] ?? "";
            if (!note.trim() && !label.trim()) {
              return false;
            }

            const [baseRange] = key.split("::");
            const [start, end] = baseRange.split("_");
            return Boolean(start && end && rangeStart >= start && rangeStart <= end);
          })
          .map(([key]) => ({
            key,
            color: noteColors[key] ?? NOTE_COLORS[0],
            label: noteLabels[key] ?? "Untitled note"
          }))
      : [];
  const activeEditorKey =
    rangeStart && !rangeEnd
      ? focusedNoteKey && selectedDateEntries.some((entry) => entry.key === focusedNoteKey)
        ? focusedNoteKey
        : selectedDateEntries[0]?.key ?? null
      : activeRangeKey
        ? focusedNoteKey ?? activeRangeKey
        : monthNoteKey;
  const activeLabel = activeEditorKey ? noteLabels[activeEditorKey] ?? "" : "";
  const activeNote =
    activeEditorKey && !activeEditorKey.startsWith("month:")
      ? rangeNotes[activeEditorKey] ?? ""
      : "";
  const activeNoteColor = activeEditorKey
    ? noteColors[activeEditorKey] ?? NOTE_COLORS[0]
    : NOTE_COLORS[0];

  const ensureNoteColor = (key: string) => {
    setNoteColors((current) => {
      if (current[key]) {
        return current;
      }

      const nextColor = NOTE_COLORS[Object.keys(current).length % NOTE_COLORS.length];
      return {
        ...current,
        [key]: nextColor
      };
    });
  };

  const handleDaySelect = (iso: string) => {
    setFocusedNoteKey(null);
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(iso);
      setRangeEnd(null);
      return;
    }

    if (iso < rangeStart) {
      setRangeEnd(rangeStart);
      setRangeStart(iso);
      return;
    }

    setRangeEnd(iso);
  };

  const handleMonthShift = (offset: number) => {
    setVisibleMonth(
      new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1)
    );
    setFocusedNoteKey(null);
    setShowAllLegendItems(false);
  };

  const handleNoteChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value;
    if (!rangeStart && !rangeEnd) {
      if (nextValue.trim()) {
        ensureNoteColor(monthNoteKey);
      }
      setMonthlyMemos((current) => ({
        ...current,
        [activeMonthKey]: nextValue
      }));
      return;
    }

    let targetKey = activeEditorKey;
    if (!targetKey || targetKey.startsWith("month:")) {
      const baseKey = `${rangeStart}_${rangeEnd ?? rangeStart}`;
      targetKey = `${baseKey}::${Date.now()}`;
      setFocusedNoteKey(targetKey);
    }

    if (nextValue.trim()) {
      ensureNoteColor(targetKey);
    }

    setRangeNotes((current) => ({
      ...current,
      [targetKey]: nextValue
    }));
  };

  const handleLabelChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    let targetKey = activeEditorKey;
    if (!targetKey) {
      targetKey = rangeStart ? `${rangeStart}_${rangeStart}::${Date.now()}` : monthNoteKey;
      if (rangeStart) {
        setFocusedNoteKey(targetKey);
      }
    }

    setNoteLabels((current) => ({
      ...current,
      [targetKey]: nextValue
    }));

    if (nextValue.trim()) {
      ensureNoteColor(targetKey);
    }
  };

  const handleReset = () => {
    setRangeStart(null);
    setRangeEnd(null);
    setFocusedNoteKey(null);
    setShowAllLegendItems(false);
  };

  const handleResetClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setPendingReset({ kind: "all" });
  };

  const confirmResetAll = () => {
    const resetMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    setVisibleMonth(resetMonth);
    setRangeStart(null);
    setRangeEnd(null);
    setMonthlyMemos({});
    setRangeNotes({});
    setNoteColors({});
    setNoteLabels({});
    setFocusedNoteKey(null);
    setShowAllLegendItems(false);
    window.localStorage.removeItem(STORAGE_KEY);
    setPendingReset(null);
  };

  const confirmDeleteNote = () => {
    if (!pendingDelete) {
      return;
    }

    const noteKey = pendingDelete.key;
    setRangeNotes((current) => {
      const next = { ...current };
      delete next[noteKey];
      return next;
    });
    setNoteLabels((current) => {
      const next = { ...current };
      delete next[noteKey];
      return next;
    });
    setNoteColors((current) => {
      const next = { ...current };
      delete next[noteKey];
      return next;
    });
    setFocusedNoteKey((current) => (current === noteKey ? null : current));
    setPendingDelete(null);
  };

  const handleSurfacePointerDown = (event: PointerEvent<HTMLElement>) => {
    const target = event.target as HTMLElement;

    if (
      !target.closest(".day-card") &&
      !target.closest(".notes-column") &&
      !target.closest(".legend-item")
    ) {
      handleReset();
    }

    if (target.closest("textarea")) {
      return;
    }

    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement && activeElement.tagName === "TEXTAREA") {
      activeElement.blur();
    }
  };

  const getDayNoteColors = (iso: string) => {
    const colors = Object.entries(rangeNotes).flatMap(([key, note]) => {
      if (!note.trim()) {
        return [];
      }

      const [baseRange] = key.split("::");
      const [start, end] = baseRange.split("_");
      if (!start || !end || iso < start || iso > end) {
        return [];
      }

      return [noteColors[key] ?? NOTE_COLORS[0]];
    });

    return Array.from(new Set(colors));
  };

  return (
    <section className="calendar-card" onPointerDownCapture={handleSurfacePointerDown}>
      <div className="calendar-wire" aria-hidden="true">
        <div className="wire-rings wire-rings-left">
          {Array.from({ length: 13 }).map((_, index) => (
            <span key={`left-${index}`} className="wire-ring" />
          ))}
        </div>
        <div className="wire-hook" />
        <div className="wire-rings wire-rings-right">
          {Array.from({ length: 13 }).map((_, index) => (
            <span key={`right-${index}`} className="wire-ring" />
          ))}
        </div>
      </div>

      <div className="calendar-sheet">
        <section className="poster-panel">
          <div
            className="poster-image team-poster"
            style={
              {
                "--team-primary": activeTeamTheme.primary,
                "--team-secondary": activeTeamTheme.secondary,
                "--team-accent": activeTeamTheme.accent
              } as React.CSSProperties
            }
          >
            <div className="team-poster-overlay" />
            <div className="team-poster-glow" />
            <div className="team-poster-stripe team-poster-stripe-one" />
            <div className="team-poster-stripe team-poster-stripe-two" />
            <div className="team-poster-copy">
              <p>{activeTeamTheme.eyebrow}</p>
              <h3>{activeTeamTheme.team}</h3>
              <span>{activeTeamTheme.city}</span>
            </div>
            <div className="team-poster-mark">{activeTeamTheme.initials}</div>
            <div className="month-badge">
              <span>{visibleMonth.getFullYear()}</span>
              <strong>
                {visibleMonth.toLocaleDateString("en-US", { month: "long" })}
              </strong>
            </div>
          </div>
        </section>

        <section className="planner-panel">
          <header className="calendar-toolbar">
            <div>
              <p className="section-label">Wall Planner</p>
              <h2>{formatMonth(visibleMonth)}</h2>
              <p className="selection-copy">{formatRangeLabel(rangeStart, rangeEnd)}</p>
            </div>

            <div className="toolbar-actions">
              <button type="button" onClick={() => handleMonthShift(-1)}>
                Prev
              </button>
              <button type="button" onClick={() => handleMonthShift(1)}>
                Next
              </button>
            </div>
          </header>

          <div className="planner-body">
            <section
              className="notes-column"
              style={{ borderLeft: `3px solid ${activeNoteColor}`, paddingLeft: "0.75rem" }}
            >
              <div className="notes-header" style={{ color: activeNoteColor }}>
                <div className="notes-heading">
                  <p className="section-label">Notes</p>
                  <div className="note-mode-row">
                    <h3>{noteModeLabel}</h3>
                    <span className="note-mode-pill">{noteTitle}</span>
                  </div>
                </div>
              </div>

              {rangeStart && !rangeEnd ? (
                <div className="selected-note-list">
                  {selectedDateEntries.map((entry) => (
                    <span
                      key={entry.key}
                      className={[
                        "selected-note-chip",
                        activeEditorKey === entry.key ? "is-active" : ""
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      style={{
                        borderColor: entry.color,
                        color: activeEditorKey === entry.key ? "#fff" : entry.color,
                        backgroundColor: activeEditorKey === entry.key ? entry.color : "transparent"
                      }}
                    >
                      <button
                        type="button"
                        className="selected-note-chip-main"
                        onClick={() => setFocusedNoteKey(entry.key)}
                      >
                        {entry.label}
                      </button>
                      <button
                        type="button"
                        className="selected-note-chip-delete"
                        aria-label={`Delete ${entry.label}`}
                        onClick={() =>
                          setPendingDelete({
                            key: entry.key,
                            label: entry.label
                          })
                        }
                      >
                        x
                      </button>
                    </span>
                  ))}
                  <button
                    type="button"
                    className="selected-note-add"
                    onClick={() => {
                      if (!rangeStart) {
                        return;
                      }
                      const nextKey = `${rangeStart}_${rangeStart}::${Date.now()}`;
                      ensureNoteColor(nextKey);
                      setRangeNotes((current) => ({ ...current, [nextKey]: "" }));
                      setNoteLabels((current) => ({ ...current, [nextKey]: "Untitled note" }));
                      setFocusedNoteKey(nextKey);
                    }}
                  >
                    + Add note
                  </button>
                </div>
              ) : null}

              <input
                type="text"
                className="note-label-input"
                value={activeLabel}
                onChange={handleLabelChange}
                placeholder="Note label"
              />

              <div className="note-editor">
                <span className="note-editor-label">Memo</span>
                <textarea
                  value={rangeStart ? activeNote : activeMonthMemo}
                  onChange={handleNoteChange}
                  placeholder={
                    rangeStart && rangeEnd
                      ? "Add details for this selected range"
                      : rangeStart
                        ? "Add details for this date"
                    : "Write your memo for the month"
                  }
                />
              </div>

              {activeEditorKey && !activeEditorKey.startsWith("month:") ? (
                <div className="active-note-actions">
                  <button
                    type="button"
                    className="active-note-delete"
                    onClick={() =>
                      setPendingDelete({
                        key: activeEditorKey,
                        label: activeLabel || "this note"
                      })
                    }
                  >
                    Delete note
                  </button>
                </div>
              ) : null}

              <div className="notes-footer">
                <span>{rangeStart && !rangeEnd ? selectedDateEntries.length : legendEntries.length} saved</span>
              </div>
            </section>

            <section className="month-grid-panel">
              <div className="weekdays" aria-hidden="true">
                {WEEK_DAYS.map((day) => (
                  <span key={day}>{day}</span>
                ))}
              </div>

              <div className="grid" role="grid" aria-label={formatMonth(visibleMonth)}>
                {monthCells.map((cell) => {
                  const inRange =
                    rangeStart &&
                    rangeEnd &&
                    cell.iso >= rangeStart &&
                    cell.iso <= rangeEnd;
                  const isStart = isSameDay(rangeStart, cell.iso);
                  const isEnd = isSameDay(rangeEnd, cell.iso);
                  const isToday = cell.iso === todayIso;
                  const dayNoteColors = getDayNoteColors(cell.iso);

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      className={[
                        "day-card",
                        cell.inCurrentMonth ? "" : "is-muted",
                        inRange ? "is-range" : "",
                        isStart ? "is-start" : "",
                        isEnd ? "is-end" : "",
                        isToday ? "is-today" : ""
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => handleDaySelect(cell.iso)}
                    >
                      <span className="day-number">{cell.date.getDate()}</span>
                      {dayNoteColors.length > 0 ? (
                        <span className="note-dots" aria-hidden="true">
                          {dayNoteColors.slice(0, 3).map((color) => (
                            <span
                              key={color}
                              className="note-dot"
                              style={{ backgroundColor: color }}
                            />
                          ))}
                          {dayNoteColors.length > 3 ? (
                            <span className="note-count">+{dayNoteColors.length - 3}</span>
                          ) : null}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>

              <div className="calendar-bottom">
                <div className="calendar-legend">
                  <div className="legend-header">
                    <span>Legend</span>
                    {legendEntries.length > 0 ? (
                      <small>{legendEntries.length} items</small>
                    ) : null}
                  </div>
                  <div className="legend-list">
                    {legendEntries.length > 0
                      ? visibleLegendEntries.map((entry) => (
                          <button
                            key={entry.key}
                            type="button"
                            className="legend-item"
                            onClick={() => {
                              if (entry.key.startsWith("month:")) {
                                handleReset();
                                return;
                              }

                              const [baseRange] = entry.key.split("::");
                              const [start, end] = baseRange.split("_");
                              setRangeStart(start ?? null);
                              setRangeEnd(end ?? null);
                              setFocusedNoteKey(entry.key);
                            }}
                          >
                            <span
                              className="legend-dot"
                              aria-hidden="true"
                              style={{ backgroundColor: entry.color }}
                            />
                            <span className="legend-text">{entry.label}</span>
                          </button>
                        ))
                      : <p className="legend-empty">Saved note labels will appear here.</p>}
                    {hiddenLegendCount > 0 ? (
                      <button
                        type="button"
                        className="legend-more"
                        onClick={() => setShowAllLegendItems(true)}
                      >
                        +{hiddenLegendCount} more
                      </button>
                    ) : null}
                    {showAllLegendItems && legendEntries.length > 6 ? (
                      <button
                        type="button"
                        className="legend-more"
                        onClick={() => setShowAllLegendItems(false)}
                      >
                        Show less
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="calendar-grid-actions">
                  <button type="button" className="ghost-button" onClick={handleResetClick}>
                    Reset
                  </button>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>

      {pendingDelete ? (
        <div className="delete-modal-backdrop" role="presentation">
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-note-title"
          >
            <p className="delete-modal-eyebrow">Delete Note</p>
            <h3 id="delete-note-title">{pendingDelete.label}</h3>
            <p className="delete-modal-copy">
              This will permanently remove this note, its label, and its calendar marker.
            </p>
            <div className="delete-modal-actions">
              <button
                type="button"
                className="delete-cancel-button"
                onClick={() => setPendingDelete(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-confirm-button"
                onClick={confirmDeleteNote}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {pendingReset ? (
        <div className="delete-modal-backdrop" role="presentation">
          <div
            className="delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-calendar-title"
          >
            <p className="delete-modal-eyebrow">Reset Calendar</p>
            <h3 id="reset-calendar-title">Clear all saved notes?</h3>
            <p className="delete-modal-copy">
              This will remove every saved memo, date note, label, and marker from the calendar.
            </p>
            <div className="delete-modal-actions">
              <button
                type="button"
                className="delete-cancel-button"
                onClick={() => setPendingReset(null)}
              >
                Cancel
              </button>
              <button
                type="button"
                className="delete-confirm-button"
                onClick={confirmResetAll}
              >
                Reset all
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
