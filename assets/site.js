(() => {
  const tick = () => document.querySelectorAll('time[data-tz]').forEach(t => {
    t.textContent = new Intl.DateTimeFormat('en-US', { timeZone: t.dataset.tz, hour: 'numeric', minute: '2-digit' }).format(new Date());
  });
  tick();
  setInterval(tick, 10000);

  // Working-day chart: a 9-to-5 day in each market, placed on New York's clock.
  const now = new Date(), START = -2, SPAN = 20;
  const wall = tz => new Date(now.toLocaleString('en-US', { timeZone: tz })).getTime();
  const label = h => {
    const m = Math.round(((h + 24) % 24) * 60), hr = Math.floor(m / 60);
    return `${hr % 12 || 12}${m % 60 ? ':' + String(m % 60).padStart(2, '0') : ''} ${hr < 12 ? 'AM' : 'PM'}`;
  };
  document.querySelectorAll('.day li').forEach(li => {
    const off = Math.round((wall(li.dataset.tz) - wall('America/New_York')) / 900000) / 4;
    const from = 9 - off, to = 17 - off, shared = Math.max(0, to - 9);
    const put = (el, a, b) => { el.style.left = (a - START) / SPAN * 100 + '%'; el.style.width = Math.max(0, b - a) / SPAN * 100 + '%'; };
    put(li.querySelector('.bar'), from, to);
    if (off) put(li.querySelector('.shared'), 9, 9 + shared);
    li.title = `${label(from)} to ${label(to)} in New York`;
    li.querySelector('em').textContent = !off ? '9 AM to 5 PM' : shared ? `${shared} ${shared === 1 ? 'hour' : 'hours'} shared` : 'None shared';
  });

  const form = document.getElementById('enquiry');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const body = `Name: ${f.name}\nCompany: ${f.company}\nSector: ${f.sector}\nRegion: ${f.region}\n\n${f.message}\n`;
    location.href = `mailto:info@thebaring.com?subject=${encodeURIComponent('Enquiry from ' + f.company)}&body=${encodeURIComponent(body)}`;
    form.querySelector('.hint').textContent = 'Your email app should now be open with the message. If nothing opened, write to info@thebaring.com.';
  });
})();
