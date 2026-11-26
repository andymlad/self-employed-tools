/* Quarterly income and expenses tracker – groups entries into Making Tax Digital quarters. Saved on this device. */
(function(){
  const CATS = { income: ['Sales / fees', 'Other business income'], expense: ['Materials and stock', 'Travel and vehicle', 'Mileage (flat rate)', 'Phone, internet and office', 'Use of home (flat rate)', 'Clothing (uniform / protective)', 'Insurance', 'Advertising and marketing', 'Accountancy and legal', 'Bank charges', 'Training', 'Subcontractors', 'Other expenses'] };
  const S = CT.load('tracker', { year: 2026, items: [] });
  const Q = y => [[`${y}-04-06`, `${y}-07-05`, '6 Apr – 5 Jul', `7 Aug ${y}`], [`${y}-07-06`, `${y}-10-05`, '6 Jul – 5 Oct', `7 Nov ${y}`], [`${y}-10-06`, `${y + 1}-01-05`, '6 Oct – 5 Jan', `7 Feb ${y + 1}`], [`${y + 1}-01-06`, `${y + 1}-04-05`, '6 Jan – 5 Apr', `7 May ${y + 1}`]];
  const yearSel = $('trYear'); yearSel.innerHTML = [2025, 2026, 2027].map(y => `<option value="${y}">${y}/${String(y + 1).slice(-2)}</option>`).join(''); yearSel.value = S.year;
  yearSel.addEventListener('change', () => { S.year = +yearSel.value; save(); });
  const cat = () => { $('tCat').innerHTML = CATS[$('tType').value].map(c => `<option>${c}</option>`).join(''); };
  $('tType').addEventListener('change', cat); cat();
  $('tDate').value = new Date().toISOString().slice(0, 10);
  $('trAdd').addEventListener('submit', e => {
    e.preventDefault(); const amt = SE.num($('tAmt').value); if(!amt) return;
    S.items.push({ date: $('tDate').value, type: $('tType').value, cat: $('tCat').value, what: $('tWhat').value.trim().slice(0, 80), amt: Math.round(amt * 100) / 100 });
    S.items.sort((a, b) => a.date < b.date ? 1 : -1); $('tWhat').value = ''; $('tAmt').value = ''; save();
  });
  $('trList').addEventListener('click', e => { const b = e.target.closest('.x'); if(b){ S.items.splice(+b.dataset.i, 1); save(); } });
  function save(){ CT.save('tracker', S); draw(); }
  function draw(){
    const qs = Q(S.year), inYear = S.items.map((it, i) => ({ ...it, i })).filter(it => it.date >= qs[0][0] && it.date <= qs[3][1]);
    let cumI = 0, cumE = 0;
    $('trQ').innerHTML = qs.map(([a, b, label, due], k) => {
      const q = inYear.filter(it => it.date >= a && it.date <= b), inc = q.filter(x => x.type === 'income').reduce((s, x) => s + x.amt, 0), ex = q.filter(x => x.type === 'expense').reduce((s, x) => s + x.amt, 0);
      cumI += inc; cumE += ex;
      return `<div class="q"><b>Quarter ${k + 1}</b><span>${label} · update due ${due}</span><dl><dt>Income</dt><dd>${SE.gbp2(inc)}</dd><dt>Expenses</dt><dd>${SE.gbp2(ex)}</dd><dt>Profit</dt><dd>${SE.gbp2(inc - ex)}</dd></dl><small>Year to date: income ${SE.gbp(cumI)}, expenses ${SE.gbp(cumE)}</small></div>`;
    }).join('');
    $('trList').innerHTML = inYear.length ? inYear.map(it => `<tr><td>${SE.esc(it.date.split('-').reverse().join('/'))}</td><td>${SE.esc(it.what || '–')}</td><td>${SE.esc(it.cat)}</td><td class="${it.type}">${it.type === 'income' ? '+' : '−'}${SE.gbp2(it.amt)}</td><td><button class="x" type="button" data-i="${it.i}" aria-label="Remove">✕</button></td></tr>`).join('')
      : '<tr><td colspan="5" class="empty">Nothing added for this tax year yet.</td></tr>';
    const byCat = {}; inYear.forEach(it => { byCat[it.cat] = (byCat[it.cat] || 0) + it.amt; });
    $('trCats').innerHTML = Object.keys(byCat).length ? Object.entries(byCat).map(([c, v]) => `<tr><td>${SE.esc(c)}</td><td>${SE.gbp2(v)}</td></tr>`).join('') : '';
    $('trCsv').hidden = !inYear.length;
  }
  $('trCsv').addEventListener('click', () => {
    const qs = Q(S.year), rows = S.items.filter(it => it.date >= qs[0][0] && it.date <= qs[3][1]);
    const csv = 'Date,Type,Category,Description,Amount\r\n' + rows.map(it => [it.date, it.type, '"' + it.cat + '"', '"' + (it.what || '').replace(/"/g, '""') + '"', it.amt].join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = `income-and-expenses-${S.year}-${String(S.year + 1).slice(-2)}.csv`;
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  });
  draw();
})();
