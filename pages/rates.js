/* ALL TAX FIGURES LIVE HERE – check and update every April against gov.uk.
   Checked 23 Dec 2026 against:
   - gov.uk/income-tax-rates and "Income Tax rates and allowances for current and previous tax years" (updated 6 April 2026)
   - gov.uk/scottish-income-tax and gov.scot "Scottish Income Tax rates and bands 2026 to 2027"
   - gov.uk/self-employed-national-insurance-rates
   - gov.uk/simpler-income-tax-simplified-expenses/vehicles (55p from 6 April 2026)
   - gov.uk Making Tax Digital for Income Tax guidance and timeline
   Bands are on TAXABLE income (income after the Personal Allowance), as HMRC publishes them. */
const RATES = {
  '2026-27': {
    label: '2026/27 – this tax year',
    pa: 12570, paTaperFrom: 100000,
    ruk: [[37700, 0.20, 'Basic rate'], [125140, 0.40, 'Higher rate'], [Infinity, 0.45, 'Additional rate']],
    scot: [[3967, 0.19, 'Starter rate'], [16956, 0.20, 'Basic rate'], [31092, 0.21, 'Intermediate rate'],
           [62430, 0.42, 'Higher rate'], [125140, 0.45, 'Advanced rate'], [Infinity, 0.48, 'Top rate']],
    class4: { lpl: 12570, upl: 50270, main: 0.06, upper: 0.02 },
    class2: { spt: 7105, weekly: 3.65 },
    miles: { car1: 0.55, car2: 0.25, carLimit: 10000, moto: 0.24 },
  },
  '2025-26': {
    label: '2025/26 – last tax year (return due 31 Jan 2027)',
    pa: 12570, paTaperFrom: 100000,
    ruk: [[37700, 0.20, 'Basic rate'], [125140, 0.40, 'Higher rate'], [Infinity, 0.45, 'Additional rate']],
    scot: [[2827, 0.19, 'Starter rate'], [14921, 0.20, 'Basic rate'], [31092, 0.21, 'Intermediate rate'],
           [62430, 0.42, 'Higher rate'], [125140, 0.45, 'Advanced rate'], [Infinity, 0.48, 'Top rate']],
    class4: { lpl: 12570, upl: 50270, main: 0.06, upper: 0.02 },
    class2: { spt: 6845, weekly: 3.50 },
    miles: { car1: 0.45, car2: 0.25, carLimit: 10000, moto: 0.24 },
  },
};
const RATES_DEFAULT = '2026-27';
const RATES_CHECKED = '23 December 2026';

/* Making Tax Digital for Income Tax: qualifying income (self-employment turnover + property income, before expenses)
   on the tax return for `year` must be MORE THAN `over` – then you start on `start`. */
const MTD = [
  { year: '2024-25', over: 50000, start: '6 April 2026', taxYear: '2026-27' },
  { year: '2025-26', over: 30000, start: '6 April 2027', taxYear: '2027-28' },
  { year: '2026-27', over: 20000, start: '6 April 2028', taxYear: '2028-29' },
];

/* VAT (checked on gov.uk 23 Dec 2026): register when taxable turnover in the last 12 months is MORE THAN the threshold */
const VAT = { threshold: 90000, deregister: 88000, rates: [20, 5, 0] };
/* Working from home flat rates (simplified expenses), per month */
const HOME_RATES = [[101, 26], [51, 18], [25, 10]];

/* Construction Industry Scheme deduction rates (gov.uk, checked 23 Dec 2026) – deducted from labour, not materials or VAT */
const CIS = { registered: 0.20, unregistered: 0.30, gross: 0 };
/* Tax-free allowances (gov.uk tax-free allowances on property and trading income; Rent a Room; platform reporting) */
const ALLOW = { trading: 1000, property: 1000, rentARoom: 7500, rentARoomShared: 3750, personalItem: 6000, platformSales: 30, platformAmount: 1700 };
/* Landlords: finance cost relief rate. From 6 April 2027 property income gets its own rates (22/42/47%, rest of UK) and relief at 22% */
const PROPERTY = { relief: 0.20, from2027: { relief: 0.22, bump: 0.02 } };
/* Limited company comparison (2026/27, rest of UK): Corporation Tax, employer/employee NI, dividends */
const LTD = {
  ct: { small: 0.19, main: 0.25, lower: 50000, upper: 250000, fraction: 3 / 200 },
  erNI: { rate: 0.15, threshold: 5000 }, eeNI: { pt: 12570, uel: 50270, main: 0.08, upper: 0.02 },
  divAllowance: 500, div: { '2026-27': [0.1075, 0.3575, 0.3935], '2025-26': [0.0875, 0.3375, 0.3935] },
};
/* Student loan repayment thresholds (gov.uk / DfE announcements) – 9% over the threshold, postgraduate 6% */
const STUDENT = {
  '2026-27': { p1: 26900, p2: 29385, p4: 33795, p5: 25000, pg: 21000 },
  '2025-26': { p1: 26065, p2: 28470, p4: 32745, p5: null, pg: 21000 },
  rate: 0.09, pgRate: 0.06,
};
/* Late Self Assessment (not in Making Tax Digital). Late payment interest = base rate + 4% = 8% from 24 Nov 2026 */
const PENALTY = { first: 100, daily: 10, dailyMax: 90, min: 300, pct: 0.05, latePay: 0.05, interest: 0.08, interestFrom: '24 November 2026' };

/* Capital Gains Tax on residential property (gov.uk, checked 23 Dec 2026): 18% within the basic rate band, 24% above.
   UK residential property gains must be reported and paid within 60 days of completion. Scottish taxpayers use the UK bands for CGT. */
const CGT = { low: 0.18, high: 0.24, exempt: 3000, basicBand: 37700, finalMonths: 9, days: 60 };
/* Maternity Allowance 2026/27 for the self-employed (gov.uk/maternity-allowance, checked 23 Dec 2026) */
const MATERNITY = { full: 194.32, low: 27, weeks: 39, needClass2: 13, testWeeks: 66, needRegistered: 26 };
/* Voluntary National Insurance 2026/27: Class 3 weekly rate; new State Pension (full rate £241.30 a week from April 2026, 35 qualifying years) */
const VOLUNTARY = { class3: 18.40 };
const PENSION = { fullWeekly: 241.30, years: 35 };

/* Shared helpers */
const SE = {
  gbp: (n, dp = 0) => ((Number(n) || 0) < 0 ? '−£' : '£') + Math.abs(Number(n) || 0).toLocaleString('en-GB', { minimumFractionDigits: dp, maximumFractionDigits: dp }),
  gbp2: n => SE.gbp(n, 2),
  num: v => { const n = parseFloat(String(v).replace(/[£,\s]/g, '')); return isFinite(n) ? n : 0; },
  esc: s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])),
  /* Personal Allowance after the £100k taper (£1 off for every £2 over) */
  allowance: (r, income) => Math.max(0, r.pa - Math.max(0, Math.floor((income - r.paTaperFrom) / 2))),
  /* Income tax on non-savings income. Returns {pa, taxable, tax, bands:[{name, rate, amount, tax}]} */
  incomeTax(r, income, scotland) {
    const pa = SE.allowance(r, income), taxable = Math.max(0, income - pa), bands = [];
    let prev = 0, tax = 0;
    for(const [top, rate, name] of (scotland ? r.scot : r.ruk)){
      const amt = Math.max(0, Math.min(taxable, top) - prev);
      if(amt > 0){ bands.push({ name, rate, amount: amt, tax: amt * rate }); tax += amt * rate; }
      prev = top; if(taxable <= top) break;
    }
    return { pa, taxable, tax, bands };
  },
  /* Class 4 National Insurance on self-employed profits */
  /* Profit needed for a given take-home (inverse of tax + Class 4) */
  profitFor(r, takeHome, scotland) {
    let lo = 0, hi = takeHome * 3 + 50000;
    for(let i = 0; i < 60; i++){ const mid = (lo + hi) / 2, t = mid - SE.incomeTax(r, mid, scotland).tax - SE.class4(r, mid).total; t < takeHome ? lo = mid : hi = mid; }
    return hi;
  },
  /* Tax on a "slice" of income sitting on top of other income (Personal Allowance used by the other income first).
     bump adds to every rate (used for the 2027/28 property rates). */
  sliceTax(r, other, slice, scotland, bump = 0) {
    const pa = SE.allowance(r, other + slice), base = Math.max(0, other - pa), top = base + Math.max(0, slice - Math.max(0, pa - other));
    let prev = 0, tax = 0;
    for(const [lim, rate] of (scotland ? r.scot : r.ruk)){ const amt = Math.max(0, Math.min(top, lim) - Math.max(base, prev)); tax += amt * (rate + bump); prev = lim; if(top <= lim) break; }
    return tax;
  },
  class4(r, profit) {
    const c = r.class4, main = Math.max(0, Math.min(profit, c.upl) - c.lpl) * c.main, upper = Math.max(0, profit - c.upl) * c.upper;
    return { main, upper, total: main + upper };
  },
};
