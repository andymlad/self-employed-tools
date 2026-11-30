/* How much to save for tax – per payment, plus the first-year "payments on account" surprise */
(function(){
  const S = CT.load('savetax', { profit: '', where: 'ruk', first: 'no', pay: '' });
  const ids = { profit: 'svProfit', where: 'svWhere', first: 'svFirst', pay: 'svPay' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  function calc(){
    CT.save('savetax', S);
    const r = RATES[RATES_DEFAULT], p = SE.num(S.profit);
    if(!p){ $('svOut').hidden = true; return; }
    const bill = SE.incomeTax(r, p, S.where === 'scot').tax + SE.class4(r, p).total, pct = bill / p;
    $('svOut').hidden = false;
    $('svPct').textContent = Math.ceil(pct * 100) + '%';
    $('svBill').textContent = SE.gbp(bill); $('svMonth').textContent = SE.gbp(bill / 12);
    const pay = SE.num(S.pay);
    $('svPer').innerHTML = pay ? `From a payment of <b>${SE.gbp2(pay)}</b>, put aside <b>${SE.gbp2(pay * pct)}</b>.` : 'Enter a payment you’ve received to see how much of it to put aside.';
    const poa = bill > 1000;
    $('svJan').innerHTML = !poa ? `Your bill is under £1,000, so you won’t usually need to make payments on account – just pay it by 31 January.` :
      S.first === 'yes' ? `<b>Watch out in your first year:</b> on 31 January you’ll pay this year’s bill (${SE.gbp(bill)}) <i>plus</i> your first payment on account towards next year (${SE.gbp(bill / 2)}) – about <b>${SE.gbp(bill * 1.5)}</b> in one go – then another ${SE.gbp(bill / 2)} on 31 July. Saving a little extra now makes that January much easier.`
      : `Because your bill is over £1,000, you’ll usually pay it in <b>two payments on account</b> of about ${SE.gbp(bill / 2)}, on 31 January and 31 July, with any difference settled the following January.`;
    CT.track && CT.track('save-calc');
  }
  calc();
})();
