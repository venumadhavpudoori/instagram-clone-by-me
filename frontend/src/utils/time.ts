export function formatRelativeTime(isoDate: string): string {
  const createdMs = new Date(isoDate).getTime();
  if (Number.isNaN(createdMs)) {
    return "";
  }

  const diffSeconds = Math.max(0, Math.floor((Date.now() - createdMs) / 1000));
  if (diffSeconds < 60) {
    return "Just now";
  }

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return `${diffMinutes}m ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return `${diffHours}${diffHours === 1 ? "hr" : "hrs"} ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) {
    return `${diffDays}d ago`;
  }

  return new Date(isoDate).toLocaleDateString();
}
