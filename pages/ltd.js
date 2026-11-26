/* Sole trader vs limited company: take-home pay compared (2026/27, England, Wales and Northern Ireland) */
(function(){
  const S = CT.load('ltd', { profit: '50000', salary: '12570', costs: '1200' });
  const ids = { profit: 'ltProfit', salary: 'ltSalary', costs: 'ltCosts' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  const r = RATES['2026-27'], L = LTD, dr = L.div['2026-27'];
  const ct = p => p <= 0 ? 0 : p <= L.ct.lower ? p * L.ct.small : p >= L.ct.upper ? p * L.ct.main : p * L.ct.main - L.ct.fraction * (L.ct.upper - p);
  function divTax(salary, div){
    const pa = SE.allowance(r, salary + div), salTaxable = Math.max(0, salary - pa), divTaxable = Math.max(0, div - Math.max(0, pa - salary));
    const bands = [[r.ruk[0][0], dr[0]], [r.ruk[1][0], dr[1]], [Infinity, dr[2]]];
    let pos = salTaxable, left = divTaxable, allowance = Math.min(L.divAllowance, divTaxable), tax = 0;
    for(const [top, rate] of bands){ if(left <= 0) break; const room = Math.max(0, top - pos), amt = Math.min(room, left); if(amt <= 0) continue;
      const free = Math.min(allowance, amt); allowance -= free; tax += (amt - free) * rate; pos += amt; left -= amt; }
    return tax;
  }
  function calc(){
    CT.save('ltd', S);
    const P = SE.num(S.profit), costs = SE.num(S.costs);
    if(!P){ $('ltOut').hidden = true; return; }
    const st = { tax: SE.incomeTax(r, P, false).tax, ni: SE.class4(r, P).total }; st.take = P - st.tax - st.ni;
    const sal = Math.max(0, Math.min(SE.num(S.salary), P)), erNI = Math.max(0, sal - L.erNI.threshold) * L.erNI.rate;
    const coProfit = Math.max(0, P - sal - erNI - costs), corp = ct(coProfit), div = coProfit - corp;
    const eeNI = Math.max(0, Math.min(sal, L.eeNI.uel) - L.eeNI.pt) * L.eeNI.main + Math.max(0, sal - L.eeNI.uel) * L.eeNI.upper;
    const salTaxable = Math.max(0, sal - SE.allowance(r, sal + div)); let salTax = 0, prev = 0;
    for(const [top, rate] of r.ruk){ salTax += Math.max(0, Math.min(salTaxable, top) - prev) * rate; prev = top; if(salTaxable <= top) break; }
    const dTax = divTax(sal, div);
    const lt = { take: sal - eeNI - salTax + div - dTax };
    const diff = lt.take - st.take;
    $('ltOut').hidden = false;
    $('ltSt').textContent = SE.gbp(st.take); $('ltLt').textContent = SE.gbp(lt.take);
    $('ltVerdict').className = 'result ' + (diff > 0 ? 'yes' : 'no');
    $('ltVerdict').innerHTML = Math.abs(diff) < 500 ? `<h3>About the same</h3><p>The difference is only ${SE.gbp(Math.abs(diff))} a year – probably not worth the extra paperwork of a company.</p>`
      : diff > 0 ? `<h3>A limited company could leave you ${SE.gbp(diff)} a year better off</h3><p>That’s after the extra running costs you entered. Weigh it against the extra admin – company accounts, a Corporation Tax return, payroll and Companies House filings – and speak to an accountant before switching.</p>`
      : `<h3>Staying a sole trader leaves you ${SE.gbp(-diff)} a year better off</h3><p>At this level of profit, the company’s taxes and running costs outweigh the savings.</p>`;
    $('ltBreak').innerHTML = `<tr><th></th><th>Sole trader</th><th>Limited company</th></tr>
      <tr><td>Profit before paying yourself</td><td>${SE.gbp(P)}</td><td>${SE.gbp(P)}</td></tr>
      <tr><td>Extra company running costs</td><td>–</td><td>${SE.gbp(costs)}</td></tr>
      <tr><td>Salary</td><td>–</td><td>${SE.gbp(sal)}</td></tr>
      <tr><td>Employer’s National Insurance</td><td>–</td><td>${SE.gbp(erNI)}</td></tr>
      <tr><td>Corporation Tax</td><td>–</td><td>${SE.gbp(corp)}</td></tr>
      <tr><td>Dividends paid to you</td><td>–</td><td>${SE.gbp(div)}</td></tr>
      <tr><td>Income tax</td><td>${SE.gbp(st.tax)}</td><td>${SE.gbp(salTax + dTax)}</td></tr>
      <tr><td>Your National Insurance</td><td>${SE.gbp(st.ni)}</td><td>${SE.gbp(eeNI)}</td></tr>
      <tr class="tot"><td>Take-home pay</td><td>${SE.gbp(st.take)}</td><td>${SE.gbp(lt.take)}</td></tr>`;
    CT.track && CT.track('ltd-calc');
  }
  calc();
})();
