/* Student loan repayments through Self Assessment */
(function(){
  const S = CT.load('studentloan', { year: RATES_DEFAULT, plan: 'p2', pg: false, profit: '', pay: '', deducted: '' });
  $('slYear').innerHTML = Object.entries(RATES).map(([k, r]) => `<option value="${k}">${r.label}</option>`).join('');
  const ids = { year: 'slYear', plan: 'slPlan', profit: 'slProfit', pay: 'slPay', deducted: 'slDed' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  $('slPg').checked = S.pg; $('slPg').addEventListener('change', () => { S.pg = $('slPg').checked; calc(); });
  function calc(){
    CT.save('studentloan', S);
    const T = STUDENT[S.year], income = SE.num(S.profit) + SE.num(S.pay);
    if(!SE.num(S.profit)){ $('slOut').hidden = true; return; }
    const rows = []; let total = 0;
    if(S.plan !== 'none'){
      const th = T[S.plan];
      if(th == null){ rows.push(['Plan 5', 'Plan 5 repayments start from April 2026 – choose 2026/27', 0]); }
      else { const v = Math.max(0, income - th) * STUDENT.rate; total += v; rows.push([$('slPlan').selectedOptions[0].text, `9% of income over ${SE.gbp(th)}`, v]); }
    }
    if(S.pg){ const v = Math.max(0, income - T.pg) * STUDENT.pgRate; total += v; rows.push(['Postgraduate loan', `6% of income over ${SE.gbp(T.pg)}`, v]); }
    const ded = SE.num(S.deducted), due = Math.max(0, total - ded);
    $('slOut').hidden = false;
    $('slDue').textContent = SE.gbp(due); $('slMonth').textContent = SE.gbp(due / 12);
    $('slRows').innerHTML = `<tr><td>Income counted (profit + wages)</td><td></td><td>${SE.gbp(income)}</td></tr>` + rows.map(([a, b, v]) => `<tr><td>${a}</td><td>${b}</td><td>${SE.gbp(v)}</td></tr>`).join('') +
      (ded ? `<tr><td>Already taken off through your wages</td><td></td><td>−${SE.gbp(ded)}</td></tr>` : '') + `<tr class="tot"><td>To pay through your tax return</td><td></td><td>${SE.gbp(due)}</td></tr>`;
    CT.track && CT.track('studentloan-calc');
  }
  calc();
})();
