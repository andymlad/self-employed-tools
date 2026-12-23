/* Capital Gains Tax when you sell a rental (or former home) */
(function(){
  const S = CT.load('cgtprop', { sale: '', buy: '', buyCosts: '', sellCosts: '', improve: '', share: '100', income: '', lived: '', owned: '', used: false, date: '' });
  const ids = { sale: 'cgSale', buy: 'cgBuy', buyCosts: 'cgBuyC', sellCosts: 'cgSellC', improve: 'cgImp', share: 'cgShare', income: 'cgIncome', lived: 'cgLived', owned: 'cgOwned', date: 'cgDate' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  $('cgUsed').checked = S.used; $('cgUsed').addEventListener('change', () => { S.used = $('cgUsed').checked; calc(); });
  function calc(){
    CT.save('cgtprop', S);
    const sale = SE.num(S.sale), buy = SE.num(S.buy);
    if(!sale || !buy){ $('cgOut').hidden = true; return; }
    const share = Math.min(100, Math.max(1, SE.num(S.share) || 100)) / 100;
    const costs = SE.num(S.buyCosts) + SE.num(S.sellCosts) + SE.num(S.improve);
    const whole = sale - buy - costs, gain = whole * share;
    const rows = [['Sale price', sale], ['− Purchase price', -buy], ['− Buying and selling costs, and improvements', -costs], ['= Gain on the whole property', whole]];
    if(share < 1) rows.push([`Your share (${Math.round(share * 100)}%)`, gain]);
    let relief = 0;
    const lived = SE.num(S.lived), owned = SE.num(S.owned);
    if(gain > 0 && lived > 0 && owned > 0){
      const frac = Math.min(1, (Math.min(lived, owned) + CGT.finalMonths) / owned);
      relief = gain * frac;
      rows.push([`− Private Residence Relief (${Math.min(owned, Math.round(Math.min(lived, owned) + CGT.finalMonths))} of ${owned} months)`, -relief]);
    }
    const chargeable = Math.max(0, gain - relief), allow = S.used ? 0 : Math.min(CGT.exempt, chargeable), taxable = Math.max(0, chargeable - allow);
    rows.push(['− Annual tax-free allowance' + (S.used ? ' (already used)' : ''), -allow], ['= Taxable gain', taxable]);
    const r = RATES[RATES_DEFAULT], inc = SE.num(S.income), taxableIncome = Math.max(0, inc - SE.allowance(r, inc));
    const band = Math.max(0, CGT.basicBand - taxableIncome), atLow = Math.min(taxable, band), atHigh = taxable - atLow;
    const tax = atLow * CGT.low + atHigh * CGT.high;
    if(atLow) rows.push([`${SE.gbp(atLow)} at 18% (uses your unused basic rate band)`, atLow * CGT.low]);
    if(atHigh) rows.push([`${SE.gbp(atHigh)} at 24%`, atHigh * CGT.high]);
    $('cgOut').hidden = false;
    $('cgTax').textContent = SE.gbp(tax); $('cgGain').textContent = SE.gbp(Math.max(0, gain)); $('cgKeep').textContent = SE.gbp(Math.max(0, sale * share - SE.num(S.sellCosts) * share - tax));
    $('cgRows').innerHTML = rows.map(([a, v], i) => `<tr${a.startsWith('=') ? ' class="tot"' : ''}><td>${a}</td><td>${v < 0 ? '−' + SE.gbp(-v) : SE.gbp(v)}</td></tr>`).join('') +
      `<tr class="tot"><td>Capital Gains Tax to pay</td><td>${SE.gbp(tax)}</td></tr>`;
    const box = $('cgRes');
    if(gain <= 0){ box.className = 'result no'; box.innerHTML = '<h3>No gain – no tax</h3><p>You made a loss. You don’t pay Capital Gains Tax, and you can report the loss to use against future gains (within 4 years of the end of the tax year you sold).</p>'; }
    else if(!tax){ box.className = 'result no'; box.innerHTML = '<h3>No Capital Gains Tax to pay</h3><p>Your gain is covered by reliefs and your allowance. If you’re UK resident and there’s no tax due, you don’t need to report it within 60 days.</p>'; }
    else {
      let when = 'within 60 days of the completion date';
      if(S.date){ const d = new Date(S.date + 'T12:00:00'); if(!isNaN(d)){ d.setDate(d.getDate() + CGT.days); when = 'by <b>' + d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) + '</b> (60 days after completion)'; } }
      box.className = 'result yes'; box.innerHTML = `<h3>Capital Gains Tax to pay: ${SE.gbp(tax)}</h3><p>You need to report the sale and pay the tax ${when}, using a <a href="https://www.gov.uk/report-and-pay-your-capital-gains-tax" target="_blank" rel="noopener">Capital Gains Tax on UK property account</a>. Then include it on your Self Assessment tax return as well.</p>`;
    }
    CT.track && CT.track('cgtprop-calc');
  }
  calc();
})();
