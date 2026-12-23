/* Should I pay voluntary Class 2 National Insurance? */
(function(){
  const S = CT.load('class2', { year: RATES_DEFAULT, profit: '', weeks: '52', other: 'no' });
  $('c2Year').innerHTML = Object.entries(RATES).map(([k, r]) => `<option value="${k}">${r.label}</option>`).join('');
  const ids = { year: 'c2Year', profit: 'c2Profit', weeks: 'c2Weeks', other: 'c2Other' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  function calc(){
    CT.save('class2', S);
    const r = RATES[S.year], c2 = r.class2, profit = SE.num(S.profit);
    if(S.profit === ''){ $('c2Out').hidden = true; return; }
    const weeks = Math.min(53, Math.max(1, Math.round(SE.num(S.weeks) || 52)));
    const cost = c2.weekly * weeks, c3 = VOLUNTARY.class3 * 52, perYear = PENSION.fullWeekly * 52 / PENSION.years;
    const box = $('c2Res'); $('c2Out').hidden = false;
    $('c2Cost').textContent = SE.gbp2(cost); $('c2Gain').textContent = SE.gbp(perYear);
    $('c2Rows').innerHTML = `<tr><td>Small profits threshold (${r.label.slice(0, 7)})</td><td>${SE.gbp(c2.spt)}</td></tr>
      <tr><td>Voluntary Class 2: ${SE.gbp2(c2.weekly)} × ${weeks} weeks</td><td>${SE.gbp2(cost)}</td></tr>
      <tr><td>Class 3 for a full year instead: ${SE.gbp2(VOLUNTARY.class3)} × 52 weeks</td><td>${SE.gbp2(c3)}</td></tr>
      <tr><td>Extra State Pension from one more qualifying year (1/${PENSION.years} of the full new State Pension)</td><td>about ${SE.gbp(perYear)} a year</td></tr>`;
    if(profit >= c2.spt){
      box.className = 'result no';
      box.innerHTML = `<h3>No need to pay</h3><p>Your profit is at or above ${SE.gbp(c2.spt)}, so you’re <b>treated as having paid Class 2</b> – the year counts for your State Pension and benefits such as Maternity Allowance without you paying anything. Just file your tax return on time so your record is updated.</p>`;
    } else if(S.other === 'yes'){
      box.className = 'result no';
      box.innerHTML = `<h3>You may not need to</h3><p>If you also earned enough from a job, or got National Insurance credits (for example from Child Benefit for a child under 12, or Carer’s Allowance), the year may already count. <a href="https://www.gov.uk/check-national-insurance-record" target="_blank" rel="noopener">Check your National Insurance record</a> before paying.</p>`;
    } else {
      box.className = 'result yes';
      box.innerHTML = `<h3>Worth thinking about: ${SE.gbp2(cost)}</h3><p>Your profit is under ${SE.gbp(c2.spt)}, so this year won’t count towards your State Pension unless you pay. Voluntary Class 2 costs <b>${SE.gbp2(cost)}</b> for ${weeks} weeks – a full qualifying year adds about <b>${SE.gbp(perYear)} a year</b> to your State Pension for life (if you don’t already have 35 qualifying years), so it usually pays for itself in the first year of retirement. You pay it through your Self Assessment tax return.</p>` +
        (weeks < 52 ? `<p>You were self-employed for only ${weeks} weeks, so Class 2 alone may not make a full year – you may be able to fill the rest with Class 3.</p>` : '');
    }
    CT.track && CT.track('class2-calc');
  }
  calc();
})();
