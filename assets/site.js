(() => {
  document.querySelectorAll('.stars li').forEach((li, i) => li.style.setProperty('--i', i % 8 + (i / 8 | 0) * 2));
  const tick = () => document.querySelectorAll('time[data-tz]').forEach(t => {
    t.textContent = new Intl.DateTimeFormat('en-US', { timeZone: t.dataset.tz, hour: 'numeric', minute: '2-digit' }).format(new Date());
  });
  tick();
  setInterval(tick, 10000);

  const form = document.getElementById('enquiry');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const body = `Name: ${f.name}\nCompany: ${f.company}\nSector: ${f.sector}\nRegion: ${f.region}\n\n${f.message}\n`;
    location.href = `mailto:info@thebaring.com?subject=${encodeURIComponent('Enquiry from ' + f.company)}&body=${encodeURIComponent(body)}`;
    form.querySelector('.hint').textContent = 'Your email app should now be open with the message. If nothing opened, write to info@thebaring.com.';
  });
})();
