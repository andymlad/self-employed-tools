/* Payments on account: are they due, and what's due on 31 January and 31 July */
(function(){
  const S = CT.load('poa', { bill: '', paid: '', paye: '', next: '' });
  const ids = { bill: 'poBill', paid: 'poPaid', paye: 'poPaye', next: 'poNext' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  const now = new Date(), y = now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
  function calc(){
    CT.save('poa', S);
    const bill = SE.num(S.bill), paid = SE.num(S.paid), paye = SE.num(S.paye), next = S.next === '' ? null : SE.num(S.next);
    if(!bill){ $('poOut').hidden = true; return; }
    const balancing = bill - paid, total = bill + paye, atSource = total ? paye / total : 0;
    const due = bill >= 1000 && atSource <= 0.8, poa = due ? bill / 2 : 0;
    $('poOut').hidden = false;
    const box = $('poRes');
    box.className = 'result ' + (due ? 'yes' : 'no');
    box.innerHTML = due ? `<h3>Yes – you’ll make payments on account</h3><p>Your bill is over £1,000 and less than 80% of your tax was taken at source, so HMRC will ask for two advance payments of <b>${SE.gbp(poa)}</b> each towards next year.</p>`
      : `<h3>No payments on account</h3><p>${bill < 1000 ? 'Your bill is under £1,000' : 'More than 80% of your tax was already taken through PAYE'}, so you just pay the balance by 31 January.</p>`;
    $('poJan').textContent = SE.gbp(Math.max(0, balancing) + poa); $('poJul').textContent = SE.gbp(poa);
    $('poRows').innerHTML = `<tr><td>Your bill for the tax year just ended</td><td>${SE.gbp(bill)}</td></tr>` +
      (paid ? `<tr><td>− Payments on account you’ve already made towards it</td><td>${SE.gbp(paid)}</td></tr>` : '') +
      `<tr class="tot"><td>Balancing payment</td><td>${balancing < 0 ? '−' + SE.gbp(-balancing) + ' (refund / credit)' : SE.gbp(balancing)}</td></tr>` +
      (due ? `<tr><td>+ 1st payment on account (50% of ${SE.gbp(bill)})</td><td>${SE.gbp(poa)}</td></tr>` : '') +
      `<tr class="tot"><td>Due by 31 January ${y}</td><td>${SE.gbp(Math.max(0, balancing) + poa)}</td></tr>` +
      (due ? `<tr class="tot"><td>Due by 31 July ${y} – 2nd payment on account</td><td>${SE.gbp(poa)}</td></tr>` : '');
    const tip = $('poTip');
    if(due && next != null && next < bill){ tip.hidden = false; tip.innerHTML = `Your next bill looks lower (${SE.gbp(next)}). You can ask HMRC to <b>reduce your payments on account</b> to ${SE.gbp(next / 2)} each – saving ${SE.gbp(poa * 2 - next)} up front. If you reduce them too far, you’ll be charged interest on the difference.`; }
    else if(due && next != null && next > bill){ tip.hidden = false; tip.innerHTML = `Your next bill looks higher (${SE.gbp(next)}), so expect a balancing payment of about <b>${SE.gbp(next - poa * 2)}</b> the January after, on top of the next payments on account. Save for it now.`; }
    else tip.hidden = true;
    CT.track && CT.track('poa-calc');
  }
  calc();
})();
