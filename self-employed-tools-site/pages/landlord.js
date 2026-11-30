/* Landlord tax: property profit, tax on top of other income, 20% finance cost relief, and the 2027/28 property rates */
(function(){
  const S = CT.load('landlord', { year: RATES_DEFAULT, rent: '', exp: '', fin: '', other: '', where: 'ruk' });
  const ids = { year: 'llYear', rent: 'llRent', exp: 'llExp', fin: 'llFin', other: 'llOther', where: 'llWhere' };
  $('llYear').innerHTML = Object.entries(RATES).map(([k, r]) => `<option value="${k}">${r.label}</option>`).join('');
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  function calc(){
    CT.save('landlord', S);
    const r = RATES[S.year], rent = SE.num(S.rent), exp = SE.num(S.exp), fin = SE.num(S.fin), other = SE.num(S.other), scot = S.where === 'scot';
    if(!rent){ $('llOut').hidden = true; return; }
    const profitA = Math.max(0, rent - exp), taxA = SE.sliceTax(r, other, profitA, scot);
    const reliefA = PROPERTY.relief * Math.min(fin, profitA, Math.max(0, other + profitA - SE.allowance(r, other + profitA)));
    const billA = Math.max(0, taxA - reliefA);
    const profitB = Math.max(0, rent - ALLOW.property), billB = SE.sliceTax(r, other, profitB, scot);
    const useB = billB < billA, bill = useB ? billB : billA;
    $('llOut').hidden = false;
    $('llBill').textContent = SE.gbp(bill); $('llNet').textContent = SE.gbp(rent - exp - fin - bill); $('llMonth').textContent = SE.gbp(bill / 12);
    $('llBreak').innerHTML = useB
      ? `<tr><td>Rent received</td><td>${SE.gbp(rent)}</td></tr><tr><td>− £1,000 property allowance (better for you than claiming your costs)</td><td>${SE.gbp(ALLOW.property)}</td></tr><tr class="tot"><td>= Taxable property profit</td><td>${SE.gbp(profitB)}</td></tr><tr class="tot"><td>Income tax on your rental profit</td><td>${SE.gbp(billB)}</td></tr>`
      : `<tr><td>Rent received</td><td>${SE.gbp(rent)}</td></tr><tr><td>− Allowable expenses</td><td>${SE.gbp(exp)}</td></tr><tr class="tot"><td>= Property profit (mortgage interest can’t be deducted)</td><td>${SE.gbp(profitA)}</td></tr>` +
        `<tr><td>Income tax on that profit${other ? ', on top of your other income' : ''}</td><td>${SE.gbp(taxA)}</td></tr><tr><td>− Mortgage interest relief (20% of ${SE.gbp(Math.min(fin, profitA))})</td><td>${SE.gbp(reliefA)}</td></tr><tr class="tot"><td>Income tax on your rental profit</td><td>${SE.gbp(billA)}</td></tr>`;
    const ruleBox = $('ll27');
    if(scot){ ruleBox.innerHTML = '<b>From April 2027:</b> property income in England, Wales and Northern Ireland will be taxed at 22%, 42% and 47%. The Scottish Parliament is being given the power to set its own property rates, so check gov.scot for Scotland.'; }
    else {
      const r27 = RATES['2026-27'], t27 = SE.sliceTax(r27, other, profitA, false, PROPERTY.from2027.bump), rel27 = PROPERTY.from2027.relief * Math.min(fin, profitA, Math.max(0, other + profitA - SE.allowance(r27, other + profitA)));
      const b27 = Math.min(Math.max(0, t27 - rel27), SE.sliceTax(r27, other, profitB, false, PROPERTY.from2027.bump));
      ruleBox.innerHTML = `<b>From April 2027</b> property income gets its own tax rates – 22%, 42% and 47% – and mortgage interest relief rises to 22%. With the same figures and today’s bands, your bill would be about <b>${SE.gbp(b27)}</b> (${b27 >= bill ? '+' : '−'}${SE.gbp(Math.abs(b27 - bill))}).`;
    }
    CT.track && CT.track('landlord-calc');
  }
  calc();
})();
