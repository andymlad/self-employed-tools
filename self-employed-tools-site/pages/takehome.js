/* Self-employed take-home pay: income tax + Class 4 NI on profit (turnover – expenses). */
(function(){
  const S = CT.load('takehome', { year: RATES_DEFAULT, where: 'ruk', income: '', exp: '' });
  const f = { year: $('thYear'), where: $('thWhere'), income: $('thIncome'), exp: $('thExp') };
  f.year.innerHTML = Object.keys(RATES).map(k => `<option value="${k}">${RATES[k].label}</option>`).join('');
  Object.keys(f).forEach(k => { f[k].value = S[k]; f[k].addEventListener('input', calc); });
  const pct = x => (x * 100).toFixed(x * 100 % 1 ? 1 : 0) + '%';
  function calc(){
    Object.keys(f).forEach(k => S[k] = f[k].value); CT.save('takehome', S);
    const r = RATES[S.year], scot = S.where === 'scot';
    const income = SE.num(S.income), exp = SE.num(S.exp), profit = Math.max(0, income - exp);
    const out = $('thOut');
    if(!income){ out.hidden = true; return; }
    out.hidden = false;
    const it = SE.incomeTax(r, profit, scot), ni = SE.class4(r, profit), total = it.tax + ni.total, take = profit - total;
    $('thProfit').textContent = SE.gbp(profit);
    $('thTax').textContent = SE.gbp(it.tax);
    $('thNI').textContent = SE.gbp(ni.total);
    $('thTake').textContent = SE.gbp(take);
    $('thMonth').textContent = SE.gbp(take / 12);
    $('thWeek').textContent = SE.gbp(take / 52);
    $('thTotal').textContent = SE.gbp(total);
    const setAside = income ? Math.ceil(total / income * 100) : 0;
    $('thSave').innerHTML = total > 0 ? `Put aside about <b>${setAside}%</b> of everything you’re paid (${SE.gbp(total)} over the year, about ${SE.gbp(total / 12)} a month) to cover your tax bill.` : 'On this profit you won’t pay any income tax or Class 4 National Insurance.';
    const rows = [[`Personal Allowance${it.pa < r.pa ? ' (reduced – income over £100,000)' : ''}`, it.pa ? SE.gbp(Math.min(profit, it.pa)) : '£0', '0%', '£0']]
      .concat(it.bands.map(b => [b.name + (scot ? ' (Scotland)' : ''), SE.gbp(b.amount), pct(b.rate), SE.gbp(b.tax)]));
    if(ni.main) rows.push(['Class 4 National Insurance', SE.gbp(Math.min(profit, r.class4.upl) - r.class4.lpl), pct(r.class4.main), SE.gbp(ni.main)]);
    if(ni.upper) rows.push(['Class 4 National Insurance (upper)', SE.gbp(profit - r.class4.upl), pct(r.class4.upper), SE.gbp(ni.upper)]);
    $('thTable').innerHTML = '<thead><tr><th>Band</th><th>Profit in band</th><th>Rate</th><th>To pay</th></tr></thead><tbody>' +
      rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join('') +
      `</tbody><tfoot><tr><td colspan="3">Total tax and National Insurance</td><td>${SE.gbp(total)}</td></tr></tfoot>`;
    const notes = [];
    if(profit < r.class2.spt) notes.push(`Your profit is under ${SE.gbp(r.class2.spt)}, so you may want to pay <b>voluntary Class 2 National Insurance</b> (${SE.gbp2(r.class2.weekly)} a week) to protect your State Pension record.`);
    else notes.push(`With profits over ${SE.gbp(r.class2.spt)}, your National Insurance record is protected automatically – you don’t pay Class 2.`);
    if(total > 1000) notes.push(`Because your bill is over £1,000, HMRC will usually ask for <b>payments on account</b> towards next year: two payments of about ${SE.gbp(total / 2)}, due 31 January and 31 July.`);
    if(it.pa < r.pa) notes.push('Over £100,000, your Personal Allowance goes down by £1 for every £2 – so income between £100,000 and £125,140 is taxed at an effective 60%. Pension contributions can reduce this.');
    $('thNotes').innerHTML = notes.map(n => `<li>${n}</li>`).join('');
    CT.track && CT.track('takehome-calc');
  }
  calc();
})();
