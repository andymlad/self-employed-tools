/* Rental yield: gross yield, net yield, monthly cash flow and return on the cash you put in */
(function(){
  const S = CT.load('yield', { price: '', rent: '', agent: '', costs: '', voids: '2', mortgage: '', cash: '' });
  const ids = { price: 'ryPrice', rent: 'ryRent', agent: 'ryAgent', costs: 'ryCosts', voids: 'ryVoids', mortgage: 'ryMort', cash: 'ryCash' };
  Object.entries(ids).forEach(([k, id]) => { $(id).value = S[k]; $(id).addEventListener('input', () => { S[k] = $(id).value; calc(); }); });
  const pct = v => (isFinite(v) ? v.toLocaleString('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 }) : '0.0') + '%';
  function calc(){
    CT.save('yield', S);
    const price = SE.num(S.price), rentM = SE.num(S.rent);
    if(!price || !rentM){ $('ryOut').hidden = true; return; }
    const full = rentM * 12, voids = Math.min(52, Math.max(0, SE.num(S.voids))), got = full * (52 - voids) / 52;
    const agent = got * Math.min(100, SE.num(S.agent)) / 100, costs = SE.num(S.costs), mort = SE.num(S.mortgage) * 12, cash = SE.num(S.cash);
    const net = got - agent - costs, flow = net - mort;
    $('ryOut').hidden = false;
    $('ryGross').textContent = pct(full / price * 100); $('ryNet').textContent = pct(net / price * 100);
    $('ryFlow').textContent = SE.gbp(flow / 12); $('ryRoi').textContent = cash ? pct(flow / cash * 100) : '–';
    $('ryRows').innerHTML = [['Rent for a full year', full], [`− Empty weeks (${voids})`, got - full], ['− Letting agent fees', -agent], ['− Other running costs', -costs], ['= Net rent before mortgage', net], ['− Mortgage payments', -mort], ['= Cash flow before tax', flow]]
      .map(([a, v]) => `<tr${a.startsWith('=') ? ' class="tot"' : ''}><td>${a}</td><td>${v < 0 ? '−' + SE.gbp(-v) : SE.gbp(v)}</td></tr>`).join('');
    const g = full / price * 100;
    $('ryRes').className = 'result ' + (g >= 6 ? 'no' : 'yes');
    $('ryRes').innerHTML = `<p>A gross yield of <b>${pct(g)}</b> is ${g >= 8 ? 'high – common for flats, HMOs and cheaper areas, but check for higher costs and empty periods' : g >= 6 ? 'healthy for a typical UK buy-to-let' : g >= 4 ? 'on the low side – usual in London and the South East, where landlords rely more on house prices rising' : 'low – the rent may not cover the mortgage and costs if interest rates rise'}.${flow < 0 ? ' <b>The property loses money each month before tax</b> with these figures.' : ''} Income tax is on top – try the <a href="/landlord-tax-calculator/">landlord tax calculator</a>.</p>`;
    CT.track && CT.track('yield-calc');
  }
  calc();
})();
