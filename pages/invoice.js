/* Free invoice and quote generator: form on the left, live document on the right, print / save as PDF.
   Used by both pages – the quote page has a #ivToInvoice button. Your business details are shared between them
   and remembered on this device only. */
(function(){
  const today = () => new Date().toISOString().slice(0, 10);
  const Q = !!$('ivToInvoice'), KEY = Q ? 'quote' : 'invoice';
  const DEF = q => ({
    me: { name: '', addr: '', email: '', phone: '', vatno: '' },
    bank: '', next: 1, prefix: q ? 'QUO-' : 'INV-', vat: false, vatRate: 20, terms: 30,
    notes: q ? 'Prices include labour and materials unless stated. Please get in touch to accept this quote.' : 'Thank you for your business.',
    client: { name: '', addr: '' }, date: today(), items: [{ d: '', q: 1, p: '' }]
  });
  const S = CT.load(KEY, DEF(Q));
  if(Q){ const inv = CT.load('invoice', null); if(inv && inv.me && inv.me.name){ S.me = inv.me; S.vat = inv.vat; S.vatRate = inv.vatRate; } }
  const $$ = s => document.querySelectorAll(s);
  const bind = (id, get, set) => { const el = $(id); if(!el) return; el.value = get(); el.addEventListener('input', () => { set(el.type === 'checkbox' ? el.checked : el.value); draw(); }); };
  bind('ivName', () => S.me.name, v => S.me.name = v); bind('ivAddr', () => S.me.addr, v => S.me.addr = v);
  bind('ivEmail', () => S.me.email, v => S.me.email = v); bind('ivPhone', () => S.me.phone, v => S.me.phone = v);
  bind('ivCName', () => S.client.name, v => S.client.name = v); bind('ivCAddr', () => S.client.addr, v => S.client.addr = v);
  bind('ivNum', () => S.prefix + String(S.next).padStart(4, '0'), v => { const m = v.match(/^(.*?)(\d+)\s*$/); if(m){ S.prefix = m[1]; S.next = +m[2]; } else { S.prefix = v; S.next = 0; } });
  bind('ivDate', () => S.date || today(), v => S.date = v); bind('ivTerms', () => String(S.terms), v => S.terms = +v);
  bind('ivVatNo', () => S.me.vatno, v => S.me.vatno = v); bind('ivRate', () => String(S.vatRate), v => S.vatRate = SE.num(v));
  bind('ivBank', () => S.bank, v => S.bank = v); bind('ivNotes', () => S.notes, v => S.notes = v);
  $('ivVat').checked = S.vat; $('ivVat').addEventListener('change', () => { S.vat = $('ivVat').checked; draw(); });

  // ---------- line items ----------
  function items(){
    $('ivItems').innerHTML = S.items.map((it, i) => `<div class="iv-row" data-i="${i}">
      <input class="d" placeholder="Description, e.g. Website design" value="${SE.esc(it.d)}" aria-label="Description">
      <input class="q" type="number" min="0" step="any" value="${SE.esc(it.q)}" aria-label="Quantity">
      <input class="p" type="number" min="0" step="0.01" placeholder="0.00" value="${SE.esc(it.p)}" aria-label="Price each (£)">
      <button type="button" class="x" aria-label="Remove line"${S.items.length < 2 ? ' disabled' : ''}>✕</button></div>`).join('');
  }
  $('ivItems').addEventListener('input', e => { const row = e.target.closest('.iv-row'); if(!row) return; const it = S.items[+row.dataset.i];
    it.d = row.querySelector('.d').value; it.q = row.querySelector('.q').value; it.p = row.querySelector('.p').value; draw(); });
  $('ivItems').addEventListener('click', e => { const b = e.target.closest('.x'); if(!b || S.items.length < 2) return; S.items.splice(+b.closest('.iv-row').dataset.i, 1); items(); draw(); });
  $('ivAddLine').addEventListener('click', () => { S.items.push({ d: '', q: 1, p: '' }); items(); draw(); $$('#ivItems .d')[S.items.length - 1].focus(); });

  // ---------- the invoice ----------
  const nl = s => SE.esc(s).replace(/\n/g, '<br>');
  const fmtDate = s => { const d = new Date(s + 'T12:00:00'); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); };
  function draw(){
    CT.save(KEY, S);
    if(Q){ const inv = Object.assign(DEF(false), CT.load('invoice', {})); inv.me = S.me; inv.vat = S.vat; inv.vatRate = S.vatRate; CT.save('invoice', inv); }
    $('ivVatBox').hidden = !S.vat;
    const lines = S.items.map(it => ({ d: it.d, q: SE.num(it.q), p: SE.num(it.p) })).map(it => ({ ...it, t: Math.round(it.q * it.p * 100) / 100 }));
    const net = lines.reduce((a, l) => a + l.t, 0), vat = S.vat ? Math.round(net * S.vatRate) / 100 : 0, total = net + vat;
    const due = new Date((S.date || today()) + 'T12:00:00'); due.setDate(due.getDate() + S.terms);
    const num = $('ivNum').value || '—';
    $('ivPaper').innerHTML = `
      <div class="ip-head"><div><div class="ip-from">${SE.esc(S.me.name) || '<i>Your business name</i>'}</div><div class="ip-small">${nl(S.me.addr)}${S.me.email ? '<br>' + SE.esc(S.me.email) : ''}${S.me.phone ? '<br>' + SE.esc(S.me.phone) : ''}${S.vat && S.me.vatno ? '<br>VAT number: ' + SE.esc(S.me.vatno) : ''}</div></div>
        <div class="ip-title"><h2>${Q ? 'QUOTE' : S.vat ? 'VAT INVOICE' : 'INVOICE'}</h2><table><tr><td>${Q ? 'Quote' : 'Invoice'} number</td><td>${SE.esc(num)}</td></tr><tr><td>${Q ? 'Date' : 'Invoice date'}</td><td>${fmtDate(S.date)}</td></tr><tr><td>${Q ? 'Valid until' : 'Payment due'}</td><td>${S.terms ? fmtDate(due.toISOString().slice(0, 10)) : 'On receipt'}</td></tr></table></div></div>
      <div class="ip-to"><span>${Q ? 'Quote for' : 'Bill to'}</span><b>${SE.esc(S.client.name) || '<i>Client name</i>'}</b><div class="ip-small">${nl(S.client.addr)}</div></div>
      <table class="ip-items"><thead><tr><th>Description</th><th>Qty</th><th>Price</th><th>Amount</th></tr></thead><tbody>
        ${lines.filter(l => l.d || l.p).map(l => `<tr><td>${SE.esc(l.d)}</td><td>${l.q}</td><td>${SE.gbp2(l.p)}</td><td>${SE.gbp2(l.t)}</td></tr>`).join('') || '<tr><td colspan="4" class="ip-empty">Add your items on the left</td></tr>'}
      </tbody></table>
      <table class="ip-tot">${S.vat ? `<tr><td>Subtotal (excluding VAT)</td><td>${SE.gbp2(net)}</td></tr><tr><td>VAT at ${S.vatRate}%</td><td>${SE.gbp2(vat)}</td></tr>` : ''}<tr class="grand"><td>${Q ? 'Total' : 'Total due'}</td><td>${SE.gbp2(total)}</td></tr></table>
      ${S.bank && !Q ? `<div class="ip-pay"><b>How to pay</b><div>${nl(S.bank)}</div><div class="ip-small">Please use the invoice number ${SE.esc(num)} as the reference.</div></div>` : ''}
      ${S.notes ? `<div class="ip-notes">${nl(S.notes)}</div>` : ''}`;
  }
  $('ivPrint').addEventListener('click', () => { CT.track && CT.track(KEY + '-print'); window.print(); });
  if(Q) $('ivToInvoice').addEventListener('click', () => {
    const inv = Object.assign(DEF(false), CT.load('invoice', {}));
    Object.assign(inv, { me: S.me, vat: S.vat, vatRate: S.vatRate, client: { ...S.client }, items: S.items.map(i => ({ ...i })), date: today() });
    CT.save('invoice', inv); CT.track && CT.track('quote-to-invoice'); location.href = '/free-invoice-generator/';
  });
  $('ivNext').addEventListener('click', () => {
    S.next += 1; S.date = today(); S.client = { name: '', addr: '' }; S.items = [{ d: '', q: 1, p: '' }];
    $('ivNum').value = S.prefix + String(S.next).padStart(4, '0'); $('ivDate').value = S.date; $('ivCName').value = ''; $('ivCAddr').value = '';
    items(); draw(); $('ivCName').focus(); CT.track && CT.track(KEY + '-next');
  });
  items(); draw();
})();
