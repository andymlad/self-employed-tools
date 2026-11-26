/* Working from home flat rate (simplified expenses): one row per month of the tax year */
(function(){
  const MONTHS = ['April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March'];
  const S = CT.load('homeoffice', { hours: Array(12).fill('') });
  const rate = h => { for(const [min, r] of HOME_RATES) if(h >= min) return r; return 0; };
  $('hoRows').innerHTML = MONTHS.map((m, i) => `<tr><td>${m}</td><td><input class="h" data-i="${i}" inputmode="numeric" placeholder="0" aria-label="Hours worked at home in ${m}" value="${SE.esc(S.hours[i])}"></td><td class="r" id="hoR${i}"></td></tr>`).join('');
  $('hoRows').addEventListener('input', e => { const i = e.target.dataset.i; if(i != null){ S.hours[+i] = e.target.value; calc(); } });
  $('hoFill').addEventListener('click', () => { const v = $('hoSame').value; S.hours = Array(12).fill(v); document.querySelectorAll('#hoRows .h').forEach(x => x.value = v); calc(); });
  function calc(){
    CT.save('homeoffice', S);
    let total = 0, months = 0;
    S.hours.forEach((h, i) => { const r = rate(SE.num(h)); total += r; if(r) months++; $('hoR' + i).textContent = r ? '£' + r : '–'; });
    $('hoTotal').textContent = SE.gbp(total);
    $('hoSum').innerHTML = total ? `${months} month${months === 1 ? '' : 's'} at the flat rate. That cuts your tax and National Insurance by roughly <b>${SE.gbp(total * 0.26)}</b> for a basic-rate taxpayer.` : 'Enter the hours you worked from home each month – you need at least 25 hours in a month to claim for it.';
    CT.track && total && CT.track('home-calc');
  }
  calc();
})();
