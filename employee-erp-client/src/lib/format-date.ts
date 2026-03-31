/**
 * Formats a date string or Date object into a human-readable format (e.g., "Apr 2, 2024").
 * Uses native Intl.DateTimeFormat for minimal footprint.
 */
export function formatDate(date: string | Date | undefined | null): string {
  if (!date) return "-";
  
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "-";
    
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(d);
  } catch (error) {
    console.error("[formatDate] Error formatting date:", error);
    return "-";
  }
}
