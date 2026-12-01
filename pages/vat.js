/* VAT calculator (add or remove VAT) + registration threshold checker */
(function(){
  const S = CT.load('vat', { amt: '', mode: 'add', rate: '20', turnover: '' });
  ['vtAmt', 'vtMode', 'vtRate', 'vtTurn'].forEach((id, i) => { const k = ['amt', 'mode', 'rate', 'turnover'][i]; $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  function calc(){
    CT.save('vat', S);
    const a = SE.num(S.amt), r = SE.num(S.rate) / 100;
    if(a){
      const net = S.mode === 'add' ? a : a / (1 + r), vat = net * r, gross = net + vat;
      $('vtOut').hidden = false;
      $('vtNet').textContent = SE.gbp2(net); $('vtVat').textContent = SE.gbp2(vat); $('vtGross').textContent = SE.gbp2(gross);
      $('vtSum').innerHTML = S.mode === 'add' ? `${SE.gbp2(a)} + ${S.rate}% VAT = <b>${SE.gbp2(gross)}</b>` : `${SE.gbp2(a)} includes <b>${SE.gbp2(vat)}</b> VAT at ${S.rate}%, so the price before VAT is <b>${SE.gbp2(net)}</b>`;
      CT.track && CT.track('vat-calc');
    } else $('vtOut').hidden = true;
    const t = SE.num(S.turnover), box = $('vtTh');
    if(!t){ box.className = 'result'; box.innerHTML = `<p>Enter your taxable turnover for the <b>last 12 months</b> (rolling, not the tax year).</p>`; return; }
    const pct = Math.min(100, t / VAT.threshold * 100);
    const bar = `<div class="bar"><i style="width:${pct}%"></i></div><p class="small">${SE.gbp(t)} of the ${SE.gbp(VAT.threshold)} threshold (${Math.round(t / VAT.threshold * 100)}%)</p>`;
    if(t > VAT.threshold){ box.className = 'result yes'; box.innerHTML = `<h3>You need to register for VAT</h3>${bar}<p>Your taxable turnover is over ${SE.gbp(VAT.threshold)}. You must register within <b>30 days</b> of the end of the month you went over, and start charging VAT from the date your registration takes effect.</p>`; }
    else if(t >= VAT.threshold * 0.85){ box.className = 'result warn'; box.innerHTML = `<h3>You’re getting close</h3>${bar}<p>You’re ${SE.gbp(VAT.threshold - t)} below the threshold. Check your rolling 12-month total every month – and if you expect to go over ${SE.gbp(VAT.threshold)} in the <b>next 30 days alone</b>, you must register straight away.</p>`; }
    else { box.className = 'result no'; box.innerHTML = `<h3>You don’t need to register yet</h3>${bar}<p>You’re ${SE.gbp(VAT.threshold - t)} below the threshold. You can still register voluntarily – for example if your customers are VAT registered and you buy a lot of VAT-able supplies.</p>`; }
    CT.track && CT.track('vat-threshold');
  }
  calc();
})();
