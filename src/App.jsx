import React, { useState, useMemo } from "react";
import { Calculator, IndianRupee, CalendarDays, Percent, Download, RotateCcw, ShieldCheck, TrendingDown, Scale, Info, ChevronDown } from 'lucide-react';

const money = (value) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: 'INR', maximumFractionDigits: 0
}).format(Number.isFinite(value) ? value : 0);

const number = (value) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

function calculateLoan({ principal, annualRate, years, feePercent, otherCharges, extraMonthly }) {
  const p = number(principal);
  const annual = number(annualRate);
  const months = Math.round(number(years) * 12);
  if (p <= 0 || months <= 0 || annual < 0) return null;

  const monthlyRate = annual / 1200;
  const emi = monthlyRate === 0
    ? p / months
    : p * monthlyRate * Math.pow(1 + monthlyRate, months) /
      (Math.pow(1 + monthlyRate, months) - 1);

  const fee = p * Math.max(0, number(feePercent)) / 100;
  const extras = Math.max(0, number(otherCharges));
  let balance = p;
  let totalInterest = 0;
  let totalPaid = 0;
  const schedule = [];
  const payment = emi + Math.max(0, number(extraMonthly));

  // Iterative amortization is more transparent and handles final-payment rounding.
  for (let month = 1; month <= months && balance > 0.005; month++) {
    const interest = balance * monthlyRate;
    const principalPaid = Math.min(balance, Math.max(0, payment - interest));
    const actualPayment = principalPaid + interest;
    balance = Math.max(0, balance - principalPaid);
    totalInterest += interest;
    totalPaid += actualPayment;
    schedule.push({
      month, payment: actualPayment, principal: principalPaid,
      interest, balance
    });
  }

  const standardInterest = Math.max(0, emi * months - p);
  const standardPaid = p + standardInterest;
  const interestSaved = Math.max(0, standardInterest - totalInterest);
  const monthsSaved = Math.max(0, months - schedule.length);

  return {
    emi, months, fee, extras, totalInterest, totalPaid,
    totalCost: totalPaid + fee + extras,
    schedule, standardInterest, interestSaved, monthsSaved,
    upfront: fee + extras
  };
}

function Field({ label, icon: Icon, value, onChange, min = 0, max, step = 'any', suffix, hint }) {
  return (
    <label className="field">
      <span className="field-label">{Icon && <Icon size={16} />} {label}</span>
      <span className="input-wrap">
        <input type="number" value={value} min={min} max={max} step={step}
          onChange={(e) => onChange(e.target.value)} />
        {suffix && <span className="suffix">{suffix}</span>}
      </span>
      {hint && <small>{hint}</small>}
    </label>
  );
}

export default function App() {
  const [values, setValues] = useState({
    amount: '1000000', rate: '9', years: '5',
    fee: '1', other: '0', extra: '0'
  });
  const [advanced, setAdvanced] = useState(false);
  const [compare, setCompare] = useState(false);
  const [offer, setOffer] = useState({ rate: '9.5', years: '5', fee: '1.25' });

  const update = (key, value) => setValues(prev => ({ ...prev, [key]: value }));
  const result = useMemo(() => calculateLoan({
    principal: values.amount, annualRate: values.rate, years: values.years,
    feePercent: values.fee, otherCharges: values.other, extraMonthly: values.extra
  }), [values]);

  const errors = [];
  if (values.amount === '' || number(values.amount) <= 0) errors.push('Enter a loan amount greater than zero.');
  if (values.rate === '' || number(values.rate) < 0 || number(values.rate) > 50) errors.push('Enter an annual interest rate between 0% and 50%.');
  if (values.years === '' || number(values.years) <= 0 || number(values.years) > 40) errors.push('Enter a tenure between 1 month and 40 years.');
  if (number(values.fee) < 0 || number(values.fee) > 20) errors.push('Processing fee must be between 0% and 20%.');
  if (number(values.other) < 0 || number(values.extra) < 0) errors.push('Charges and extra payment cannot be negative.');

  const comparison = useMemo(() => {
    const b = calculateLoan({
      principal: values.amount, annualRate: offer.rate, years: offer.years,
      feePercent: offer.fee, otherCharges: values.other, extraMonthly: 0
    });
    return b;
  }, [values.amount, values.other, offer]);

  const exportCsv = () => {
    if (!result) return;
    const rows = [
      ['Month', 'Payment (INR)', 'Principal (INR)', 'Interest (INR)', 'Remaining Balance (INR)'],
      ...result.schedule.map(row => [
        row.month, row.payment.toFixed(2), row.principal.toFixed(2),
        row.interest.toFixed(2), row.balance.toFixed(2)
      ])
    ];
    const csv = rows.map(row => row.map(v => `"${String(v).replaceAll('"', '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'clearemi-repayment-schedule.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const reset = () => {
    setValues({ amount: '1000000', rate: '9', years: '5', fee: '1', other: '0', extra: '0' });
    setOffer({ rate: '9.5', years: '5', fee: '1.25' });
  };

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="ClearEMI home">
          <span className="brand-mark"><Calculator size={21} /></span>
          <span>Clear<span>EMI</span><small>LOAN PLANNER</small></span>
        </a>
        <div className="top-note"><ShieldCheck size={16} /> Your numbers stay in this browser</div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow">SMARTER BORROWING STARTS HERE</div>
          <h1>Know your loan.<br /><em>Plan with clarity.</em></h1>
          <p>Estimate your monthly EMI, understand the full cost, and explore repayment options before you commit.</p>
          <div className="hero-pills"><span>✓ Clear estimates</span><span>✓ No sign-up</span><span>✓ Free to use</span></div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="orbit orbit-one"></div><div className="orbit orbit-two"></div>
          <div className="floating-card card-top"><span className="mini-label">MONTHLY PAYMENT</span><strong>₹ <b>20,758</b></strong><span className="positive">↓ Plan confidently</span></div>
          <div className="floating-card card-bottom"><div className="mini-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><span className="mini-label">PRINCIPAL + INTEREST</span></div>
          <div className="hero-coin"><IndianRupee size={38} /></div>
        </div>
      </section>

      <section className="workspace">
        <div className="calculator-panel">
          <div className="panel-heading">
            <div><span className="section-kicker">LOAN DETAILS</span><h2>Build your estimate</h2></div>
            <button className="reset-btn" onClick={reset}><RotateCcw size={15} /> Reset</button>
          </div>
          <div className="fields-grid">
            <Field label="Loan amount" icon={IndianRupee} value={values.amount} onChange={v => update('amount', v)} min="1" max="100000000" step="1000" suffix="INR" hint="Amount you plan to borrow" />
            <Field label="Annual interest rate" icon={Percent} value={values.rate} onChange={v => update('rate', v)} min="0" max="50" step="0.1" suffix="%" hint="Annual rate offered by lender" />
            <Field label="Loan tenure" icon={CalendarDays} value={values.years} onChange={v => update('years', v)} min="0.0833" max="40" step="0.25" suffix="years" hint="Repayment period" />
          </div>
          <button className="advanced-toggle" onClick={() => setAdvanced(!advanced)} aria-expanded={advanced}>
            <span><span className="toggle-dot"></span> Additional costs & repayment options</span>
            <ChevronDown className={advanced ? 'rotate' : ''} size={18} />
          </button>
          {advanced && <div className="advanced-area">
            <div className="fields-grid">
              <Field label="Processing fee" value={values.fee} onChange={v => update('fee', v)} min="0" max="20" step="0.1" suffix="%" hint="Estimated percentage of principal" />
              <Field label="Other upfront charges" value={values.other} onChange={v => update('other', v)} min="0" step="100" suffix="INR" hint="Insurance or other one-time costs" />
              <Field label="Extra monthly payment" value={values.extra} onChange={v => update('extra', v)} min="0" step="500" suffix="INR" hint="Optional additional principal payment" />
            </div>
            <p className="assumption-note"><Info size={14}/> Extra payments are assumed to reduce principal monthly without prepayment penalties.</p>
          </div>}
          {errors.length > 0 && <div className="error-box" role="alert">{errors[0]}</div>}
          <div className="privacy-note"><ShieldCheck size={16}/><span>Calculations happen locally in your browser. We do not send your loan inputs to a server.</span></div>
        </div>

        <aside className="results-panel">
          <div className="results-top"><span className="section-kicker">YOUR ESTIMATE</span><span className="live-badge"><i></i> LIVE</span></div>
          {result && errors.length === 0 ? <>
            <div className="emi-label">Estimated monthly EMI</div>
            <div className="emi-value">{money(result.emi)}</div>
            <div className="result-divider"></div>
            <div className="result-row"><span>Total interest</span><strong>{money(result.totalInterest)}</strong></div>
            <div className="result-row"><span>Principal amount</span><strong>{money(number(values.amount))}</strong></div>
            <div className="result-row"><span>Estimated fees & costs</span><strong>{money(result.upfront)}</strong></div>
            <div className="total-card"><span>Total estimated outflow</span><strong>{money(result.totalCost)}</strong><small>Repayment + estimated upfront costs</small></div>
            {number(values.extra) > 0 && <div className="savings-card"><TrendingDown size={17}/><span>Extra payment may save <b>{money(result.interestSaved)}</b> in interest and shorten the loan by <b>{result.monthsSaved} months</b>.</span></div>}
            <button className="primary-btn" onClick={exportCsv}><Download size={17}/> Export repayment schedule</button>
          </> : <div className="empty-result"><Calculator size={30}/><p>Enter valid loan details to see your estimate.</p></div>}
          <p className="result-footnote">Illustrative estimate only. Confirm final terms with your lender.</p>
        </aside>
      </section>

      <section className="compare-section">
        <div className="compare-header">
          <div><span className="section-kicker">MAKE A BETTER CHOICE</span><h2>Compare another offer</h2><p>Compare total estimated interest and fees—not just the monthly payment.</p></div>
          <button className={`switch ${compare ? 'on' : ''}`} onClick={() => setCompare(!compare)} aria-label="Toggle loan comparison"><span/></button>
        </div>
        {compare && result && comparison && errors.length === 0 && <>
          <div className="compare-inputs">
            <Field label="Offer B interest rate" value={offer.rate} onChange={v => setOffer(p => ({...p, rate:v}))} min="0" max="50" step="0.1" suffix="%" />
            <Field label="Offer B tenure" value={offer.years} onChange={v => setOffer(p => ({...p, years:v}))} min="0.0833" max="40" step="0.25" suffix="years" />
            <Field label="Offer B processing fee" value={offer.fee} onChange={v => setOffer(p => ({...p, fee:v}))} min="0" max="20" step="0.1" suffix="%" />
          </div>
          <div className="comparison-cards">
            <div className="offer-card"><span>OFFER A · YOUR INPUTS</span><strong>{money(result.emi)}<small>/ month</small></strong><div>Total interest + fees <b>{money(result.totalInterest + result.fee + result.extras)}</b></div></div>
            <div className="offer-card featured"><span>OFFER B · ALTERNATIVE</span><strong>{money(comparison.emi)}<small>/ month</small></strong><div>Total interest + fees <b>{money(comparison.totalInterest + comparison.fee + comparison.extras)}</b></div>
              {comparison.totalInterest + comparison.fee < result.totalInterest + result.fee && <div className="better-tag">Lower estimated interest + fee</div>}
            </div>
          </div>
        </>}
      </section>

      <section className="trust-strip">
        <div><Scale size={21}/><span><b>Transparent formula</b><small>Reducing-balance EMI method</small></span></div>
        <div><ShieldCheck size={21}/><span><b>Privacy-minded</b><small>Local calculations by default</small></span></div>
        <div><CalendarDays size={21}/><span><b>Month-by-month</b><small>Export a repayment schedule</small></span></div>
      </section>

      <footer>
        <div className="footer-brand">Clear<span>EMI</span></div>
        <p>Clear estimates. Confident decisions.</p>
        <p className="disclaimer">ClearEMI is an educational planning tool, not a lender or financial advisor. Actual EMI, taxes, fees, rate changes, rounding, and prepayment rules depend on your lender and loan agreement. Please verify all terms before borrowing.</p>
      </footer>
    </main>
  );
}
