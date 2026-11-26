/* Mileage allowance (simplified expenses) with an optional journey log saved on the device. */
(function(){
  const S = CT.load('mileage', { year: RATES_DEFAULT, car: '', moto: '', log: [] });
  $('mlYear').innerHTML = Object.keys(RATES).map(k => `<option value="${k}">${RATES[k].label}</option>`).join('');
  $('mlYear').value = S.year; $('mlCar').value = S.car; $('mlMoto').value = S.moto;
  ['mlYear', 'mlCar', 'mlMoto'].forEach(id => $(id).addEventListener('input', () => { S.year = $('mlYear').value; S.car = $('mlCar').value; S.moto = $('mlMoto').value; calc(); }));
  function calc(){
    CT.save('mileage', S);
    const m = RATES[S.year].miles, car = SE.num(S.car), moto = SE.num(S.moto);
    const c1 = Math.min(car, m.carLimit) * m.car1, c2 = Math.max(0, car - m.carLimit) * m.car2, mo = moto * m.moto, total = c1 + c2 + mo;
    $('mlRates').innerHTML = `Rates for ${S.year.replace('-', '/')}: cars and vans <b>${Math.round(m.car1 * 100)}p</b> a mile for the first ${m.carLimit.toLocaleString('en-GB')} miles, then <b>${Math.round(m.car2 * 100)}p</b>. Motorcycles <b>${Math.round(m.moto * 100)}p</b> a mile.`;
    const out = $('mlOut');
    if(!total){ out.hidden = true; return; }
    out.hidden = false;
    const rows = [];
    if(car) rows.push([`Car or van – first ${Math.min(car, m.carLimit).toLocaleString('en-GB')} miles`, `${Math.round(m.car1 * 100)}p`, SE.gbp2(c1)]);
    if(car > m.carLimit) rows.push([`Car or van – next ${(car - m.carLimit).toLocaleString('en-GB')} miles`, `${Math.round(m.car2 * 100)}p`, SE.gbp2(c2)]);
    if(moto) rows.push([`Motorcycle – ${moto.toLocaleString('en-GB')} miles`, `${Math.round(m.moto * 100)}p`, SE.gbp2(mo)]);
    $('mlTable').innerHTML = '<thead><tr><th>Miles</th><th>Rate</th><th>Claim</th></tr></thead><tbody>' + rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('') + `</tbody><tfoot><tr><td colspan="2">Total you can claim</td><td>${SE.gbp2(total)}</td></tr></tfoot>`;
    $('mlTotal').textContent = SE.gbp2(total);
    $('mlSave').innerHTML = `That cuts your tax and National Insurance by roughly <b>${SE.gbp(total * 0.26)}</b> if you’re a basic-rate taxpayer (20% tax + 6% NI), or <b>${SE.gbp(total * 0.42)}</b> at the higher rate (40% + 2%).`;
    CT.track && CT.track('mileage-calc');
  }
  // ---------- journey log ----------
  function drawLog(){
    const tb = $('mlLog');
    tb.innerHTML = S.log.length ? S.log.map((j, i) => `<tr><td>${SE.esc(j.date)}</td><td>${SE.esc(j.what)}</td><td>${j.miles}</td><td>${j.veh === 'moto' ? '🏍️' : '🚗'}</td><td><button class="x" data-i="${i}" type="button" aria-label="Remove">✕</button></td></tr>`).join('')
      : '<tr><td colspan="5" class="empty">No journeys yet – add your business trips above.</td></tr>';
    const car = S.log.filter(j => j.veh !== 'moto').reduce((a, j) => a + j.miles, 0), moto = S.log.filter(j => j.veh === 'moto').reduce((a, j) => a + j.miles, 0);
    $('mlLogTot').textContent = S.log.length ? `${S.log.length} journeys · ${car.toLocaleString('en-GB')} car/van miles${moto ? ` · ${moto.toLocaleString('en-GB')} motorcycle miles` : ''}` : '';
    $('mlUse').hidden = $('mlCsv').hidden = !S.log.length;
    return { car, moto };
  }
  $('mlAdd').addEventListener('submit', e => {
    e.preventDefault();
    const miles = SE.num($('jMiles').value) * ($('jReturn').checked ? 2 : 1);
    if(!miles) return;
    S.log.unshift({ date: $('jDate').value || new Date().toISOString().slice(0, 10), what: $('jWhat').value.trim().slice(0, 80) + ($('jReturn').checked ? ' (return)' : ''), miles: Math.round(miles * 10) / 10, veh: $('jVeh').value });
    $('jWhat').value = ''; $('jMiles').value = ''; $('jReturn').checked = false;
    CT.save('mileage', S); drawLog();
  });
  $('mlLog').addEventListener('click', e => { const b = e.target.closest('.x'); if(b){ S.log.splice(+b.dataset.i, 1); CT.save('mileage', S); drawLog(); } });
  $('mlUse').addEventListener('click', () => { const t = drawLog(); S.car = String(t.car); S.moto = t.moto ? String(t.moto) : ''; $('mlCar').value = S.car; $('mlMoto').value = S.moto; calc(); $('mlOut').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  $('mlCsv').addEventListener('click', () => {
    const csv = 'Date,Journey,Miles,Vehicle\r\n' + S.log.map(j => [j.date, '"' + j.what.replace(/"/g, '""') + '"', j.miles, j.veh === 'moto' ? 'Motorcycle' : 'Car/van'].join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'business-mileage-log.csv';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  $('jDate').value = new Date().toISOString().slice(0, 10);
  calc(); drawLog();
})();
