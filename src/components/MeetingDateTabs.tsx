"use client";

import React, { useId } from "react";
import { Calendar, ChevronDown, X } from "lucide-react";
import type { MeetingDateGroup } from "@/lib/action-helpers";

/**
 * Compact Review Meeting Date dropdown selector.
 *
 * Displays all meeting dates in a single dropdown with total and pending counts
 * (e.g., "All Meeting Dates (130 Total · 111 Pending)", "30 November 2026 Actions (20 Total · 20 Pending)"),
 * along with a single compact "Pending Only" toggle so the control stays on one clean row.
 */

interface MeetingDateTabsProps {
  groups: MeetingDateGroup[];
  totalCount: number;
  totalPending: number;
  /** Currently selected meeting date, or `allValue` */
  selectedDate: string;
  /** Value representing "All Meeting Dates" (pages use "all" or "ALL") */
  allValue?: string;
  onSelectDate: (value: string) => void;
  /** If provided, renders a compact "Pending Only" toggle button for the selected date */
  onSelectPendingOnly?: (date: string) => void;
  /** Whether the pending-only filter is currently active (used for pill highlight) */
  pendingOnlyActive?: boolean;
  title?: string;
  size?: "md" | "sm";
  /** Use "long" labels like "26 October 2026 Actions" or "medium" like "26 Oct 2026 Actions" */
  labelStyle?: "long" | "medium";
}

export default function MeetingDateTabs({
  groups,
  totalCount,
  totalPending,
  selectedDate,
  allValue = "all",
  onSelectDate,
  onSelectPendingOnly,
  pendingOnlyActive = false,
  title = "REVIEW MEETING DATE:",
  size = "md",
  labelStyle = "long",
}: MeetingDateTabsProps) {
  const selectId = useId();
  const normalizedSelected = selectedDate || allValue;
  const selectedGroup =
    normalizedSelected !== allValue
      ? groups.find((g) => g.date === normalizedSelected) || null
      : null;

  const cleanTitle = title.replace(/\s*TABS\s*:?/i, ":");
  const orderedGroups = [...groups].reverse();
  const selectPad = size === "sm" ? "py-1.5 pl-3 pr-8" : "py-2 pl-3.5 pr-9";

  return (
    <div className="flex flex-wrap items-center justify-between gap-2.5 w-full bg-white px-3.5 py-2.5 rounded-xl border border-slate-200/90 shadow-2xs">
      {/* Left: Label + Meeting Date Dropdown */}
      <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-0">
        <label
          htmlFor={selectId}
          className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-slate-700 shrink-0"
        >
          <Calendar className="w-4 h-4 text-[#003B71]" />
          {cleanTitle}
        </label>

        <div className="relative flex-1 sm:flex-initial min-w-[240px] sm:min-w-[340px] max-w-full">
          <select
            id={selectId}
            value={normalizedSelected}
            onChange={(e) => onSelectDate(e.target.value)}
            className={`w-full appearance-none ${selectPad} rounded-lg border border-slate-300 bg-slate-50/70 hover:bg-white focus:bg-white text-xs font-bold text-slate-800 focus:border-[#003B71] focus:outline-none focus:ring-2 focus:ring-[#003B71]/15 cursor-pointer transition`}
          >
            <option value={allValue}>
              All Meeting Dates ({totalCount} Total · {totalPending} Pending)
            </option>
            {orderedGroups.map((g) => (
              <option key={g.date} value={g.date}>
                {labelStyle === "medium" ? g.mediumLabel : g.label} Actions ({g.total} Total · {g.pending} Pending)
                {g.isLatest && groups.length > 1 ? " · Latest" : ""}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2" />
        </div>

        {selectedGroup && (
          <button
            type="button"
            onClick={() => onSelectDate(allValue)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold text-slate-600 transition cursor-pointer shrink-0"
            title="Show actions from all meeting dates"
          >
            <X className="w-3 h-3" />
            All Dates
          </button>
        )}
      </div>

      {/* Right: Compact Summary + Single Pending Only Toggle */}
      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-mono text-[11px] font-bold whitespace-nowrap">
          {selectedGroup
            ? `${selectedGroup.total} Total · ${selectedGroup.pending} Pending`
            : `${groups.length} Meetings · ${totalCount} Total · ${totalPending} Pending`}
        </span>

        {onSelectPendingOnly && groups.length > 0 && (
          <button
            type="button"
            onClick={() => {
              const targetDate = selectedGroup ? selectedGroup.date : allValue;
              if (pendingOnlyActive && selectedGroup) {
                onSelectDate(selectedGroup.date);
              } else {
                onSelectPendingOnly(targetDate);
              }
            }}
            className={`px-3 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap ${
              pendingOnlyActive
                ? "border-pink-500 text-pink-600 bg-pink-50 ring-1 ring-pink-500 font-extrabold shadow-2xs"
                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
            }`}
          >
            {selectedGroup
              ? `${selectedGroup.shortLabel} Pending Only (${selectedGroup.pending})`
              : `Pending Only (${totalPending})`}
          </button>
        )}
      </div>
    </div>
  );
}
