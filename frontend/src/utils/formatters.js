export function formatDuration(minutes) {
  if (!minutes && minutes !== 0) return '0m';
  const hrs = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hrs > 0 && mins > 0) return `${hrs}h ${mins}m`;
  if (hrs > 0) return `${hrs}h`;
  return `${mins}m`;
}

export function formatSeconds(totalSeconds) {
  if (isNaN(totalSeconds) || totalSeconds < 0) totalSeconds = 0;
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;

  const pad = (n) => String(n).padStart(2, '0');

  if (hrs > 0) {
    return `${hrs}:${pad(mins)}:${pad(secs)}`;
  }
  return `${pad(mins)}:${pad(secs)}`;
}

export function formatDate(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  const now = new Date();
  const diffHours = (now - date) / (1000 * 60 * 60);

  if (diffHours < 24 && date.getDate() === now.getDate()) {
    return `Today at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
  if (diffHours < 48 && date.getDate() === now.getDate() - 1) {
    return `Yesterday at ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
  }
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

export function getCategoryBadge(category) {
  switch (category) {
    case 'Software Development':
      return { label: 'Software Dev', bg: 'bg-indigo-500/10', text: 'text-indigo-400', border: 'border-indigo-500/30' };
    case 'Academic Study':
      return { label: 'Study', bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/30' };
    case 'Content Writing':
      return { label: 'Writing', bg: 'bg-purple-500/10', text: 'text-purple-400', border: 'border-purple-500/30' };
    case 'Strategic Planning':
      return { label: 'Strategy', bg: 'bg-amber-500/10', text: 'text-amber-400', border: 'border-amber-500/30' };
    case 'Creative Design':
      return { label: 'Design', bg: 'bg-pink-500/10', text: 'text-pink-400', border: 'border-pink-500/30' };
    case 'Administrative Work':
      return { label: 'Admin', bg: 'bg-cyan-500/10', text: 'text-cyan-400', border: 'border-cyan-500/30' };
    default:
      return { label: category || 'General', bg: 'bg-slate-500/10', text: 'text-slate-400', border: 'border-slate-500/30' };
  }
}

export function getEnergyBadge(energy) {
  switch (energy) {
    case 'High Focus':
      return { label: 'High Focus', bg: 'bg-rose-500/10', text: 'text-rose-400', dot: 'bg-rose-500' };
    case 'Moderate':
      return { label: 'Moderate', bg: 'bg-amber-500/10', text: 'text-amber-400', dot: 'bg-amber-500' };
    case 'Low Energy / Recovery':
      return { label: 'Low / Recovery', bg: 'bg-teal-500/10', text: 'text-teal-400', dot: 'bg-teal-500' };
    default:
      return { label: energy, bg: 'bg-slate-500/10', text: 'text-slate-400', dot: 'bg-slate-500' };
  }
}

export function getStatusBadge(status) {
  switch (status) {
    case 'completed':
      return { label: 'Completed', bg: 'bg-emerald-500/15', text: 'text-emerald-400', border: 'border-emerald-500/30' };
    case 'active':
      return { label: 'In Progress', bg: 'bg-indigo-500/15', text: 'text-indigo-400', border: 'border-indigo-500/30' };
    case 'abandoned':
      return { label: 'Ended Early', bg: 'bg-rose-500/15', text: 'text-rose-400', border: 'border-rose-500/30' };
    default:
      return { label: 'Planned', bg: 'bg-slate-500/15', text: 'text-slate-400', border: 'border-slate-500/30' };
  }
}
