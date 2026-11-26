/* CIS tax refund estimate: deductions taken off vs the tax and Class 4 NI actually due on profit */
(function(){
  const S = CT.load('cis', { year: RATES_DEFAULT, gross: '', mat: '', ded: '', auto: 'yes', exp: '', miles: '', where: 'ruk', paye: '', payeTax: '' });
  const ids = { year: 'ciYear', gross: 'ciGross', mat: 'ciMat', ded: 'ciDed', auto: 'ciAuto', exp: 'ciExp', miles: 'ciMiles', where: 'ciWhere', paye: 'ciPaye', payeTax: 'ciPayeTax' };
  $('ciYear').innerHTML = Object.entries(RATES).map(([k, r]) => `<option value="${k}">${r.label}</option>`).join('');
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  function calc(){
    CT.save('cis', S);
    const r = RATES[S.year], gross = SE.num(S.gross), mat = SE.num(S.mat), labour = Math.max(0, gross - mat);
    $('ciDedRow').hidden = S.auto !== 'no';
    const ded = S.auto === 'no' ? SE.num(S.ded) : labour * (S.auto === 'yes30' ? CIS.unregistered : CIS.registered);
    if(!gross){ $('ciOut').hidden = true; return; }
    const m = SE.num(S.miles), mileage = Math.min(m, r.miles.carLimit) * r.miles.car1 + Math.max(0, m - r.miles.carLimit) * r.miles.car2;
    const expenses = mat + SE.num(S.exp) + mileage, profit = Math.max(0, gross - expenses), paye = SE.num(S.paye), scot = S.where === 'scot';
    const taxAll = SE.incomeTax(r, paye + profit, scot).tax, ni = SE.class4(r, profit).total, payeTax = SE.num(S.payeTax);
    const owed = taxAll + ni, paid = ded + payeTax, diff = paid - owed;
    $('ciOut').hidden = false;
    const box = $('ciRes');
    box.className = 'big-res ' + (diff >= 0 ? 'good' : 'bad');
    box.innerHTML = diff >= 0 ? `<span>Estimated refund</span><b>${SE.gbp(diff)}</b><small>HMRC owes you this after your tax return</small>` : `<span>Estimated extra to pay</span><b>${SE.gbp(-diff)}</b><small>your deductions don’t cover your bill</small>`;
    $('ciBreak').innerHTML = `<tr><td>Total CIS income</td><td>${SE.gbp(gross)}</td></tr><tr><td>− Materials</td><td>${SE.gbp(mat)}</td></tr><tr><td>− Other expenses${mileage ? ` (incl. ${SE.gbp(mileage)} mileage)` : ''}</td><td>${SE.gbp(SE.num(S.exp) + mileage)}</td></tr>` +
      `<tr class="tot"><td>= Profit</td><td>${SE.gbp(profit)}</td></tr><tr><td>Income tax${paye ? ' (on all your income)' : ''}</td><td>${SE.gbp(taxAll)}</td></tr><tr><td>Class 4 National Insurance</td><td>${SE.gbp(ni)}</td></tr>` +
      `<tr class="tot"><td>= Total due</td><td>${SE.gbp(owed)}</td></tr><tr><td>CIS deductions taken off</td><td>${SE.gbp(ded)}</td></tr>${payeTax ? `<tr><td>Tax already paid through PAYE</td><td>${SE.gbp(payeTax)}</td></tr>` : ''}` +
      `<tr class="tot"><td>${diff >= 0 ? 'Refund' : 'Still to pay'}</td><td>${SE.gbp(Math.abs(diff))}</td></tr>`;
    CT.track && CT.track('cis-calc');
  }
  calc();
})();
