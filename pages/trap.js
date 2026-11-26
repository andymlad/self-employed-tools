/* The £100,000 tax trap: 60% effective rate, and how pension contributions get you out of it */
(function(){
  const S = CT.load('trap', { income: '', pension: '', gift: '', where: 'ruk', kids: false });
  const ids = { income: 'tpIncome', pension: 'tpPension', gift: 'tpGift', where: 'tpWhere' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  $('tpKids').checked = S.kids; $('tpKids').addEventListener('change', () => { S.kids = $('tpKids').checked; calc(); });
  const r = RATES[RATES_DEFAULT], LIM = r.paTaperFrom, TOP = r.paTaperFrom + r.pa * 2;
  function calc(){
    CT.save('trap', S);
    const inc = SE.num(S.income), scot = S.where === 'scot';
    if(!inc){ $('tpOut').hidden = true; return; }
    const gross = (SE.num(S.pension) + SE.num(S.gift)) / 0.8, ani = Math.max(0, inc - gross);
    const tax = x => SE.incomeTax(r, x, scot).tax;
    const pa = SE.allowance(r, ani), lost = r.pa - pa;
    $('tpOut').hidden = false;
    $('tpAni').textContent = SE.gbp(ani); $('tpPa').textContent = SE.gbp(pa); $('tpLost').textContent = SE.gbp(lost);
    const box = $('tpRes');
    if(ani <= LIM){ box.className = 'result no'; box.innerHTML = `<h3>You’re not in the trap</h3><p>Your adjusted net income is ${SE.gbp(ani)}${ani > LIM - 5000 && ani < LIM ? ` – only ${SE.gbp(LIM - ani)} below £100,000, so keep an eye on it` : ''}. You keep your full Personal Allowance.</p>`; }
    else {
      const G = ani - LIM, net = G * 0.8, back = tax(ani) - tax(ani - G) - G * 0.2, cost = net - back;
      box.className = 'result yes';
      box.innerHTML = `<h3>${ani >= TOP ? 'You’ve lost your whole Personal Allowance' : `You’re in the 60% trap`}</h3>` +
        `<p>To bring your adjusted net income back down to £100,000 and get your whole allowance back, you could pay <b>${SE.gbp(net)}</b> into a personal pension. The pension provider adds ${SE.gbp(G - net)}, making <b>${SE.gbp(G)}</b> in your pension – and you can claim back about <b>${SE.gbp(back)}</b> through your tax return.</p>` +
        `<p>So ${SE.gbp(G)} goes into your pension for a real cost of about <b>${SE.gbp(cost)}</b>.</p>`;
    }
    $('tpKid').hidden = !(S.kids && ani > LIM);
    CT.track && CT.track('trap-calc');
  }
  calc();
})();
