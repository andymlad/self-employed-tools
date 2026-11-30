/* Self Assessment and Making Tax Digital deadline countdowns – always works out the next date from today */
(function(){
  const D = [
    { m: 0, d: 31, t: 'Online tax return and tax bill', s: 'File your Self Assessment return online and pay what you owe (plus your first payment on account, if you make them).', sa: true },
    { m: 6, d: 31, t: 'Second payment on account', s: 'Your second advance payment towards this year’s bill, if you make payments on account.', sa: true },
    { m: 9, d: 5, t: 'Register for Self Assessment', s: 'If you started working for yourself in the last tax year and haven’t sent a return before.', sa: true },
    { m: 7, d: 7, t: 'MTD quarterly update 1', s: 'Making Tax Digital: 6 April – 5 July.' },
    { m: 10, d: 7, t: 'MTD quarterly update 2', s: 'Making Tax Digital: 6 April – 5 October.' },
    { m: 1, d: 7, t: 'MTD quarterly update 3', s: 'Making Tax Digital: 6 April – 5 January.' },
    { m: 4, d: 7, t: 'MTD quarterly update 4', s: 'Making Tax Digital: 6 April – 5 April.' },
  ];
  const S = CT.load('deadlines', { mtd: false });
  $('dlMtd').checked = S.mtd; $('dlMtd').addEventListener('change', () => { S.mtd = $('dlMtd').checked; CT.save('deadlines', S); draw(); });
  const next = (m, d, now) => { let x = new Date(now.getFullYear(), m, d, 23, 59, 59); if(x < now) x = new Date(now.getFullYear() + 1, m, d, 23, 59, 59); return x; };
  function draw(){
    const now = new Date(), list = D.filter(x => x.sa || S.mtd).map(x => ({ ...x, when: next(x.m, x.d, now) })).sort((a, b) => a.when - b.when);
    const days = w => Math.ceil((w - now) / 86400000), fmt = w => w.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const jan = list.find(x => x.m === 0), dj = days(jan.when);
    $('dlBig').innerHTML = `<span>Next Self Assessment deadline</span><b>${dj} day${dj === 1 ? '' : 's'}</b><small>until ${fmt(jan.when)} · 11:59pm</small>`;
    $('dlList').innerHTML = list.map(x => { const n = days(x.when); return `<li class="${n <= 30 ? 'soon' : ''}"><div class="dl-n"><b>${n}</b><span>day${n === 1 ? '' : 's'}</span></div><div><b>${x.t}</b> – ${fmt(x.when)}<span>${x.s}</span></div></li>`; }).join('');
  }
  draw(); setInterval(draw, 60000);
})();
