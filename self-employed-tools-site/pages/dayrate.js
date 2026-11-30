/* Day rate and hourly rate: what to charge to take home a target amount after tax, expenses and time off */
(function(){
  const S = CT.load('dayrate', { take: '35000', exp: '3000', hol: '5', bank: '8', sick: '5', days: '5', hours: '7.5', admin: '15', where: 'ruk' });
  const ids = { take: 'drTake', exp: 'drExp', hol: 'drHol', bank: 'drBank', sick: 'drSick', days: 'drDays', hours: 'drHours', admin: 'drAdmin', where: 'drWhere' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  function calc(){
    CT.save('dayrate', S);
    const r = RATES[RATES_DEFAULT], take = SE.num(S.take), exp = SE.num(S.exp), dpw = Math.min(7, Math.max(1, SE.num(S.days) || 5));
    const workDays = Math.max(0, (52 - SE.num(S.hol)) * dpw - SE.num(S.bank) - SE.num(S.sick));
    const billable = workDays * (1 - Math.min(90, SE.num(S.admin)) / 100);
    if(!take || !billable){ $('drOut').hidden = true; return; }
    const profit = SE.profitFor(r, take, S.where === 'scot'), tax = SE.incomeTax(r, profit, S.where === 'scot').tax + SE.class4(r, profit).total, turnover = profit + exp;
    const day = turnover / billable, hour = day / (SE.num(S.hours) || 7.5);
    $('drOut').hidden = false;
    $('drDay').textContent = SE.gbp(Math.ceil(day)); $('drHour').textContent = SE.gbp2(hour);
    $('drBreak').innerHTML = `<tr><td>Take-home pay you want</td><td>${SE.gbp(take)}</td></tr><tr><td>+ Income tax and National Insurance</td><td>${SE.gbp(tax)}</td></tr><tr><td>+ Business expenses</td><td>${SE.gbp(exp)}</td></tr>` +
      `<tr class="tot"><td>= Turnover you need</td><td>${SE.gbp(turnover)}</td></tr><tr><td>Days you can bill (after holidays, bank holidays, sickness and ${SE.num(S.admin)}% admin time)</td><td>${Math.round(billable)}</td></tr><tr class="tot"><td>Day rate (turnover ÷ billable days)</td><td>${SE.gbp(Math.ceil(day))}</td></tr>`;
    CT.track && CT.track('dayrate-calc');
  }
  calc();
})();
