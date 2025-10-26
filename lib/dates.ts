// lib/dates.ts
import { format, parseISO } from "date-fns";

export const pretty = (isoDate: string) =>
  format(parseISO(isoDate), "EEE, dd MMM");

// NEW: format an epoch millis as a local time (e.g., 09:24 or 9:24 AM)
export const prettyTime = (epochMs: number) =>
  format(new Date(epochMs), "HH:mm"); // swap to "p" if you prefer locale style
