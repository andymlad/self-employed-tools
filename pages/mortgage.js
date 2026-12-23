/* Self-employed mortgage: the income a lender may use, and a rough borrowing range */
(function(){
  const S = CT.load('mortgage', { y1: '', y2: '', other: '', deposit: '' });
  const ids = { y1: 'mgY1', y2: 'mgY2', other: 'mgOther', deposit: 'mgDep' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  function calc(){
    CT.save('mortgage', S);
    const y1 = SE.num(S.y1), y2 = SE.num(S.y2), other = SE.num(S.other), dep = SE.num(S.deposit);
    if(!y2){ $('mgOut').hidden = true; return; }
    const avg = y1 ? (y1 + y2) / 2 : y2, lower = y1 ? Math.min(y1, y2) : y2;
    const cautious = lower + other, typical = avg + other;
    const lo = cautious * 4, hi = typical * 4.5;
    $('mgOut').hidden = false;
    $('mgRange').textContent = SE.gbp(Math.round(lo / 1000) * 1000) + ' – ' + SE.gbp(Math.round(hi / 1000) * 1000);
    $('mgPrice').textContent = dep ? SE.gbp(Math.round((lo + dep) / 1000) * 1000) + ' – ' + SE.gbp(Math.round((hi + dep) / 1000) * 1000) : 'add your deposit';
    $('mgRows').innerHTML = `<tr><td>Average of your two years’ profit</td><td>${SE.gbp(avg)}</td></tr>` +
      (y1 ? `<tr><td>Lower of the two years</td><td>${SE.gbp(lower)}</td></tr><tr><td>Latest year</td><td>${SE.gbp(y2)}</td></tr>` : '') +
      (other ? `<tr><td>+ Other income (e.g. a partner’s salary)</td><td>${SE.gbp(other)}</td></tr>` : '') +
      `<tr><td>Cautious: ${SE.gbp(cautious)} × 4</td><td>${SE.gbp(lo)}</td></tr><tr><td>Typical: ${SE.gbp(typical)} × 4.5</td><td>${SE.gbp(hi)}</td></tr>`;
    const box = $('mgRes');
    if(y1 && y2 < y1 * 0.8){ box.className = 'result yes'; box.innerHTML = '<p><b>Your profit fell</b> in the latest year, so many lenders will use the lower, latest figure. A broker can find lenders who look at the reason.</p>'; }
    else if(y1 && y2 > y1 * 1.2){ box.className = 'result no'; box.innerHTML = '<p><b>Your profit went up</b> – most lenders will average the two years, but some will use your latest year, which could mean borrowing more.</p>'; }
    else if(!y1){ box.className = 'result yes'; box.innerHTML = '<p>With <b>one year of accounts</b>, fewer lenders will consider you and you may need a bigger deposit – but it is possible, especially if you did the same work before as an employee.</p>'; }
    else { box.className = 'result no'; box.innerHTML = '<p>Steady profits are what lenders like to see. Most lenders will use the average of your two years.</p>'; }
    CT.track && CT.track('mortgage-calc');
  }
  calc();
})();
