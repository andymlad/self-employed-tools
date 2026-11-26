/* "Do I need to tell HMRC?" – side income checker */
(function(){
  const S = CT.load('sidehustle', { type: 'trade', income: '', costs: '', sales: '', other: '', shared: 'no' });
  const ids = { type: 'shType', income: 'shIncome', costs: 'shCosts', sales: 'shSales', other: 'shOther', shared: 'shShared' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  const r = RATES[RATES_DEFAULT];
  const extraTax = (profit, trade) => { const other = SE.num(S.other), t = SE.sliceTax(r, other, profit, false) + (trade ? SE.class4(r, profit).total : 0); return t; };
  function calc(){
    CT.save('sidehustle', S);
    const t = S.type, inc = SE.num(S.income), costs = SE.num(S.costs), sales = SE.num(S.sales), box = $('shRes');
    $('shRoomRow').hidden = t !== 'room'; $('shSalesRow').hidden = !['items', 'trade'].includes(t); $('shCostsRow').hidden = t === 'items';
    if(!inc){ box.className = 'result'; box.innerHTML = '<p>Enter how much you’ve received this tax year (6 April to 5 April), <b>before</b> taking off any costs.</p>'; $('shPlat').innerHTML = ''; return; }
    let cls, h, body;
    if(t === 'items'){
      cls = 'no'; h = 'You probably don’t need to tell HMRC';
      body = `<p>Selling your own unwanted things – clothes, furniture, gadgets – isn’t trading, so there’s no income tax to pay.</p><p>The exception: if you sold a <b>single item</b> (or a set) for more than ${SE.gbp(ALLOW.personalItem)}, you may need to check whether Capital Gains Tax is due.</p><p class="small">If you buy things to resell, or make things to sell, choose “Making or buying things to sell” instead.</p>`;
    } else if(t === 'trade' || t === 'service'){
      const trade = true, useAllow = costs < ALLOW.trading, profit = Math.max(0, inc - Math.max(costs, ALLOW.trading));
      if(inc <= ALLOW.trading){ cls = 'no'; h = 'You don’t need to tell HMRC'; body = `<p>Your income is within the <b>£1,000 trading allowance</b>, so it’s tax-free and you don’t need to register – unless you have to send a tax return for another reason.</p><p class="small">The allowance covers all your side hustles added together, before costs.</p>`; }
      else { cls = 'yes'; h = 'You need to tell HMRC'; body = `<p>Your income is over the £1,000 trading allowance, so you need to <b>register for Self Assessment</b> by 5 October after the end of the tax year, and send a tax return.</p>` +
        `<p>${useAllow ? `Your costs are under £1,000, so claiming the <b>trading allowance</b> instead of your actual costs gives you a lower bill.` : `Your costs are more than £1,000, so claim your <b>actual costs</b> rather than the trading allowance.`} Taxable profit: <b>${SE.gbp(profit)}</b>.</p>` +
        `<p>Estimated tax and National Insurance on it${SE.num(S.other) ? ' (on top of your other income)' : ''}: <b>${SE.gbp(extraTax(profit, trade))}</b>.</p>`; }
    } else if(t === 'room'){
      const lim = S.shared === 'yes' ? ALLOW.rentARoomShared : ALLOW.rentARoom;
      if(inc <= lim){ cls = 'no'; h = 'It’s tax-free under Rent a Room'; body = `<p>Income of up to <b>${SE.gbp(lim)}</b> a year from a lodger in your own home is tax-free under the Rent a Room Scheme. It happens automatically – you don’t need to tell HMRC unless you already send a tax return.</p>`; }
      else { const a = inc - lim, b = Math.max(0, inc - costs), best = Math.min(a, b); cls = 'yes'; h = 'You need to tell HMRC';
        body = `<p>You’re over the ${SE.gbp(lim)} Rent a Room limit, so you need to send a tax return. You can choose whichever is lower:</p><ul><li>Pay tax on income over the limit: <b>${SE.gbp(a)}</b></li><li>Pay tax on income minus your actual expenses: <b>${SE.gbp(b)}</b></li></ul><p>Estimated tax on ${SE.gbp(best)}: <b>${SE.gbp(extraTax(best, false))}</b>.</p>`; }
    } else {
      const profit = Math.max(0, inc - Math.max(costs, ALLOW.property));
      if(inc <= ALLOW.property){ cls = 'no'; h = 'You don’t need to tell HMRC'; body = `<p>Your income is within the <b>£1,000 property allowance</b>, so it’s tax-free and you don’t need to register.</p>`; }
      else { cls = 'yes'; h = 'You need to tell HMRC'; body = `<p>Your property income is over £1,000, so you need to register for Self Assessment and send a tax return. ${costs < ALLOW.property ? 'Claiming the £1,000 property allowance instead of your costs gives the lower bill' : 'Claim your actual costs – they’re more than the £1,000 allowance'} (you can’t use the allowance if you also claim mortgage interest).</p><p>Taxable profit: <b>${SE.gbp(profit)}</b>. Estimated tax: <b>${SE.gbp(extraTax(profit, false))}</b>. Renting out a whole property? Try the <a href="/landlord-tax-calculator/">landlord tax calculator</a>.</p>`; }
    }
    box.className = 'result ' + cls; box.innerHTML = `<h3>${h}</h3>${body}`;
    const reported = t === 'service' || t === 'let' || t === 'room' || sales >= ALLOW.platformSales || inc >= ALLOW.platformAmount;
    $('shPlat').innerHTML = reported ? `<b>📡 Selling through an app or website?</b> Platforms such as eBay, Vinted, Etsy and Airbnb now send HMRC details of sellers who make ${ALLOW.platformSales} or more sales, or about £1,700 or more, in a calendar year – and everyone who sells a service or rents out property through them. Being reported doesn’t mean you owe tax, but HMRC will see the figures.` : '';
    CT.track && CT.track('sidehustle-check');
  }
  calc();
})();
