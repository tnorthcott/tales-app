export function formatDuration(millis) {
  if (!millis || millis < 0) return '0:00';
  const totalSecs = Math.floor(millis / 1000);
  const mins = Math.floor(totalSecs / 60);
  const secs = totalSecs % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

export function formatDate(isoString) {
  const date = new Date(isoString);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function generateId() {
  return `story_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}
