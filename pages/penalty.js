/* Late Self Assessment penalty and interest estimate (not in Making Tax Digital) */
(function(){
  const now = new Date();
  const years = [2025, 2026, 2027].map(y => ({ y, label: `${y - 2}/${String(y - 1).slice(-2)} return – due 31 January ${y}` }));
  const S = CT.load('penalty', { due: 2027, tax: '', filed: '', paid: '' });
  $('pnYear').innerHTML = years.map(o => `<option value="${o.y}">${o.label}</option>`).join('');
  const ids = { due: 'pnYear', tax: 'pnTax', filed: 'pnFiled', paid: 'pnPaid' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  const D = (y, m, d) => new Date(Date.UTC(y, m, d)), day = 86400000, fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
  const parse = (s, fallback) => { const d = s ? new Date(s + 'T00:00:00Z') : null; return d && !isNaN(d) ? d : fallback; };
  function calc(){
    CT.save('penalty', S);
    const y = +S.due, due = D(y, 0, 31), today = D(now.getFullYear(), now.getMonth(), now.getDate());
    const filed = parse(S.filed, today), paid = parse(S.paid, today), tax = SE.num(S.tax), rows = [];
    const notFiled = !S.filed, notPaid = !S.paid;
    if(filed > due) rows.push(['Late filing – straight away', PENALTY.first]);
    const dailyStart = D(y, 3, 30), dDays = Math.min(PENALTY.dailyMax, Math.max(0, Math.round((filed - dailyStart) / day)));
    if(dDays) rows.push([`£10 a day after 3 months (${dDays} day${dDays === 1 ? '' : 's'})`, dDays * PENALTY.daily]);
    if(filed > D(y, 6, 31)) rows.push(['6 months late – 5% of the tax due or £300', Math.max(PENALTY.min, tax * PENALTY.pct)]);
    if(filed > D(y + 1, 0, 31)) rows.push(['12 months late – another 5% or £300', Math.max(PENALTY.min, tax * PENALTY.pct)]);
    const pDate = new Date(due.getTime() + 30 * day);
    if(tax && paid > pDate) rows.push(['Paid more than 30 days late – 5% of the tax', tax * PENALTY.latePay]);
    const p6 = new Date(pDate); p6.setUTCMonth(p6.getUTCMonth() + 5); const p12 = new Date(pDate); p12.setUTCMonth(p12.getUTCMonth() + 11);
    if(tax && paid > p6) rows.push(['Still unpaid 6 months on – another 5%', tax * PENALTY.latePay]);
    if(tax && paid > p12) rows.push(['Still unpaid 12 months on – another 5%', tax * PENALTY.latePay]);
    const iDays = Math.max(0, Math.round((paid - due) / day)), interest = tax * PENALTY.interest * iDays / 365;
    const pen = rows.reduce((a, r) => a + r[1], 0);
    $('pnOut').hidden = false;
    $('pnTotal').textContent = SE.gbp(pen + interest);
    $('pnSub').textContent = pen + interest ? `penalties ${SE.gbp(pen)} + interest ${SE.gbp(interest)}` : 'no penalties – on time';
    $('pnRows').innerHTML = (rows.length ? rows.map(([t, v]) => `<tr><td>${t}</td><td>${SE.gbp(v)}</td></tr>`).join('') : '<tr><td>No penalties</td><td>£0</td></tr>') +
      (interest ? `<tr><td>Interest at ${PENALTY.interest * 100}% a year for ${iDays} days</td><td>${SE.gbp(interest)}</td></tr>` : '');
    $('pnNote').innerHTML = `Deadline: <b>${fmt(due)}</b>. ${notFiled ? 'Return not filed yet – worked out to today. <b>Filing now stops the £10 daily penalties.</b> ' : ''}${notPaid && tax ? 'Tax not paid yet – worked out to today. ' : ''}`;
    CT.track && CT.track('penalty-calc');
  }
  calc();
})();
