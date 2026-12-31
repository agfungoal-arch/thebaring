(() => {
  const markets = JSON.parse(document.getElementById('markets').textContent);
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const needle = $('.needle'), tag = $('.tag'), svg = $('.compass');
  const points = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  let angle = 0, current;

  const clock = tz => new Intl.DateTimeFormat('en-US', { timeZone: tz, weekday: 'short', hour: 'numeric', minute: '2-digit' }).format(new Date());
  const tick = () => { if (current) $('.time').textContent = clock(current.tz); };

  function select(id) {
    const m = markets.find(x => x.id === id);
    if (!m) return;
    current = m;
    // Turn the short way round.
    angle += ((m.deg - angle) % 360 + 540) % 360 - 180;
    needle.style.transform = `rotate(${angle}deg)`;
    needle.style.opacity = m.km ? 1 : 0;
    $('.where').textContent = `${m.city}, ${m.name}`;
    $('.deg').textContent = m.km ? `${String(m.deg).padStart(3, '0')}° ${points[Math.round(m.deg / 45) % 8]}` : 'Our base';
    $('.km').textContent = m.km ? `${m.km.toLocaleString('en-US')} km (${(Math.round(m.km * 0.0621371) * 10).toLocaleString('en-US')} mi)` : 'You are here';
    tick();
    $$('.pt').forEach(p => p.classList.toggle('on', p.dataset.id === id));
    $$('.region button').forEach(b => b.setAttribute('aria-pressed', b.dataset.id === id));
    const text = tag.querySelector('text');
    text.textContent = m.city;
    const w = text.getComputedTextLength() + 20;
    tag.querySelector('rect').setAttribute('width', w);
    // Sit the label above the point, larger where the map is drawn small.
    const k = svg.clientWidth < 480 ? 1.7 : 1;
    const x = Math.max(75, Math.min(645 - w * k, m.x - w * k / 2));
    tag.setAttribute('transform', `translate(${x} ${m.y - (m.km ? 14 : 24) - 13 * k}) scale(${k})`);
  }

  $$('.region button, .pt').forEach(el => el.addEventListener('click', () => select(el.dataset.id)));
  setInterval(tick, 15000);
  const start = () => select('saudi');
  document.fonts ? document.fonts.ready.then(start) : start();

  const form = $('#enquiry');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    const body = `Name: ${f.name}\nCompany: ${f.company}\nSector: ${f.sector}\nRegion: ${f.region}\n\n${f.message}\n`;
    location.href = `mailto:info@thebaring.com?subject=${encodeURIComponent('Enquiry from ' + f.company)}&body=${encodeURIComponent(body)}`;
    form.querySelector('.hint').textContent = 'Your email app should now be open with the message. If nothing opened, write to info@thebaring.com.';
  });
})();
