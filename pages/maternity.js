/* Maternity Allowance for the self-employed: test period dates and full or reduced rate */
(function(){
  const S = CT.load('maternity', { due: '', reg: 'yes', weeks: '', profit: 'over' });
  const ids = { due: 'maDue', reg: 'maReg', weeks: 'maWeeks', profit: 'maProfit' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  const fmt = d => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const add = (d, days) => { const x = new Date(d); x.setDate(x.getDate() + days); return x; };
  function calc(){
    CT.save('maternity', S);
    $('maWeeksRow').hidden = S.profit === 'over';
    const M = MATERNITY, rows = [];
    let due = S.due ? new Date(S.due + 'T12:00:00') : null; if(due && isNaN(due)) due = null;
    if(due){
      const ewc = add(due, -due.getDay());              // the week the baby is due starts on the Sunday
      const start = add(ewc, -M.testWeeks * 7), end = add(ewc, -1);
      rows.push(['Week your baby is due', 'starts ' + fmt(ewc)], ['Test period (66 weeks)', fmt(start) + ' to ' + fmt(end)],
        ['You can claim from', 'about ' + fmt(add(ewc, -14 * 7)) + ' (26 weeks pregnant)'], ['Earliest it can start', fmt(add(ewc, -11 * 7)) + ' (11 weeks before)']);
    }
    const full = M.full * M.weeks, low = M.low * M.weeks;
    let weeks = S.profit === 'over' ? M.needClass2 : Math.max(0, Math.min(66, Math.round(SE.num(S.weeks))));
    const box = $('maRes'); $('maOut').hidden = false;
    if(S.reg === 'no'){
      box.className = 'result yes';
      box.innerHTML = `<h3>You may not get the self-employed rate</h3><p>To get Maternity Allowance as self-employed you need to have been registered with HMRC as self-employed for at least ${M.needRegistered} of the 66 weeks. You might still qualify another way – for example through earnings from a job, or £${M.low} a week if you helped in your partner’s business. Use the <a href="https://www.gov.uk/maternity-benefits-calculator" target="_blank" rel="noopener">gov.uk maternity calculator</a> to check.</p>`;
      $('maWeekly').textContent = '–'; $('maTotal').textContent = '–';
    } else if(weeks >= M.needClass2){
      box.className = 'result no';
      box.innerHTML = `<h3>Full rate: ${SE.gbp2(M.full)} a week</h3><p>${S.profit === 'over' ? 'Because your profits were at or above the small profits threshold, you’re treated as having paid Class 2 National Insurance, so those weeks count. Make sure your tax returns for the years in the test period are filed so your record is up to date.' : `You’ve paid Class 2 for ${weeks} weeks – at least the ${M.needClass2} you need.`}</p>`;
      $('maWeekly').textContent = SE.gbp2(M.full); $('maTotal').textContent = SE.gbp2(full);
    } else {
      const short = M.needClass2 - weeks, cost = short * RATES[RATES_DEFAULT].class2.weekly;
      box.className = 'result yes';
      box.innerHTML = `<h3>Reduced rate: from ${SE.gbp2(M.low)} a week</h3><p>With ${weeks} week${weeks === 1 ? '' : 's'} of Class 2 you’d get a reduced rate – just ${SE.gbp2(M.low)} a week if you’ve paid none. <b>Paying the missing ${short} week${short === 1 ? '' : 's'} of voluntary Class 2 costs about ${SE.gbp2(cost)}</b> and can lift you to the full ${SE.gbp2(M.full)} a week – up to ${SE.gbp2(full - low)} more over 39 weeks. After you claim, HMRC writes to tell you how much to pay.</p>`;
      $('maWeekly').textContent = weeks ? 'from ' + SE.gbp2(M.low) : SE.gbp2(M.low); $('maTotal').textContent = SE.gbp2(low) + (weeks ? '+' : '');
    }
    $('maRows').innerHTML = rows.map(([a, b]) => `<tr><td>${a}</td><td>${b}</td></tr>`).join('') +
      `<tr><td>Full rate for 39 weeks</td><td>${SE.gbp2(full)}</td></tr><tr><td>Lowest rate for 39 weeks</td><td>${SE.gbp2(low)}</td></tr>`;
    if(S.due || S.weeks) CT.track && CT.track('maternity-calc');
  }
  calc();
})();
