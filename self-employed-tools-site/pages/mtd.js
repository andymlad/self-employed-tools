/* "Do I need Making Tax Digital for Income Tax?" – works out the start date from gross self-employment + property income. */
(function(){
  const S = CT.load('mtd', { who: 'sole', se: '', prop: '', year: '2025-26' });
  const f = { who: $('mtdWho'), se: $('mtdSE'), prop: $('mtdProp'), year: $('mtdYear') };
  f.year.innerHTML = MTD.map(m => `<option value="${m.year}">${m.year.replace('-', '/')} tax return</option>`).join('');
  Object.keys(f).forEach(k => { f[k].value = S[k]; f[k].addEventListener('input', calc); });
  const sY = s => +s.slice(-4);   // '6 April 2027' -> 2027
  let ics = null;
  function calc(){
    Object.keys(f).forEach(k => S[k] = f[k].value); CT.save('mtd', S);
    $('mtdSEL').hidden = S.who === 'landlord' || S.who === 'ltd' || S.who === 'partner';
    $('mtdPropL').hidden = S.who === 'sole' || S.who === 'ltd' || S.who === 'partner';
    $('mtdYearL').hidden = S.who === 'ltd' || S.who === 'partner';
    const out = $('mtdOut'); ics = null; $('mtdIcs').hidden = true;
    if(S.who === 'ltd'){ out.className = 'result no'; out.innerHTML = '<h3>Not for limited companies</h3><p>Making Tax Digital for Income Tax is for <b>sole traders and landlords</b>. A limited company pays Corporation Tax instead. If you also earn as a sole trader or landlord in your own name, choose that option.</p>'; return; }
    if(S.who === 'partner'){ out.className = 'result no'; out.innerHTML = '<h3>Not yet for partnerships</h3><p>Partnerships aren’t included in Making Tax Digital for Income Tax yet. If you also have your own sole trader or rental income, choose that option to check it.</p>'; return; }
    const se = S.who === 'landlord' ? 0 : SE.num(S.se), prop = S.who === 'sole' ? 0 : SE.num(S.prop), q = se + prop;
    const rule = MTD.find(m => m.year === S.year);
    if(!se && !prop){ out.className = 'result'; out.innerHTML = '<p>Enter your income above to see if and when you’ll need to use Making Tax Digital.</p>'; return; }
    const yrs = S.year.replace('-', '/');
    if(q > rule.over){
      const y = sY(rule.start);
      const dates = [[`6 April ${y}`, 'Start keeping digital records in compatible software'], [`7 August ${y}`, '1st quarterly update (6 April – 5 July)'],
        [`7 November ${y}`, '2nd quarterly update (to 5 October)'], [`7 February ${y + 1}`, '3rd quarterly update (to 5 January)'],
        [`7 May ${y + 1}`, '4th quarterly update (to 5 April)'], [`31 January ${y + 2}`, `Tax return for ${y}/${String(y + 1).slice(-2)} – sent from your software`]];
      out.className = 'result yes';
      out.innerHTML = `<h3>Yes – you’ll need to start on <span>${rule.start}</span></h3>
        <p>Your qualifying income of <b>${SE.gbp(q)}</b> on your ${yrs} tax return is over <b>${SE.gbp(rule.over)}</b>, so you’ll need to use Making Tax Digital for Income Tax from ${rule.start} – unless you’re exempt.</p>
        <ol class="tl">${dates.map(d => `<li><b>${d[0]}</b><span>${d[1]}</span></li>`).join('')}</ol>
        <p class="small">Keep sending your usual Self Assessment tax return for the years before you start. Quarterly updates follow the tax year; you can choose calendar quarters instead.</p>`;
      ics = dates; $('mtdIcs').hidden = false;
    } else {
      const next = MTD[MTD.indexOf(rule) + 1];
      out.className = 'result no';
      out.innerHTML = `<h3>Not from these figures</h3><p>Your qualifying income of <b>${SE.gbp(q)}</b> on your ${yrs} tax return isn’t over <b>${SE.gbp(rule.over)}</b>, so these figures don’t bring you into Making Tax Digital from ${rule.start}.</p>` +
        (next ? `<p><b>Check again next year:</b> from ${next.start}, the limit drops to <b>${SE.gbp(next.over)}</b> (based on your ${next.year.replace('-', '/')} tax return)${q > next.over ? ' – at your current income, you’d be included then.' : '.'}</p>` : '<p>The government plans to keep lowering the limit, so it’s worth checking again each year.</p>');
    }
    CT.track && CT.track('mtd-check');
  }
  // Add the dates to a calendar (.ics file)
  $('mtdIcs').addEventListener('click', () => {
    if(!ics) return;
    const mon = { January: '01', February: '02', April: '04', May: '05', August: '08', November: '11' };
    const d = s => { const [day, m, y] = s.split(' '); return y + mon[m] + day.padStart(2, '0'); };
    const ev = ics.map(([when, what], i) => ['BEGIN:VEVENT', `UID:mtd-${d(when)}-${i}@self-employed-tools.co.uk`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
      `DTSTART;VALUE=DATE:${d(when)}`, `SUMMARY:MTD: ${what}`, 'BEGIN:VALARM', 'TRIGGER:-P7D', 'ACTION:DISPLAY', 'DESCRIPTION:Making Tax Digital deadline in a week', 'END:VALARM', 'END:VEVENT'].join('\r\n'));
    const file = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//self-employed-tools.co.uk//MTD dates//EN', ...ev, 'END:VCALENDAR'].join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([file], { type: 'text/calendar' })); a.download = 'making-tax-digital-dates.ics';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
    CT.track && CT.track('mtd-ics');
  });
  calc();
})();
