const calendarDay = document.getElementById('calendar-day');
let midnightTimer;

function syncCalendarDay() {
  clearTimeout(midnightTimer);
  const now = new Date();
  calendarDay.textContent = String(now.getDate());

  // Local calendar arithmetic also handles daylight-saving changes.
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  midnightTimer = setTimeout(syncCalendarDay, midnight - now);
}

syncCalendarDay();
window.addEventListener('pageshow', syncCalendarDay);
window.addEventListener('focus', syncCalendarDay);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) syncCalendarDay();
});
