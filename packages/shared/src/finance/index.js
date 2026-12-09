const fmt = (n, decimals = 2) => {
  if (!Number.isFinite(n)) return '—';
  return n.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
};

function calcReducingInstallment(principal, annualRatePct, months) {
  if (months <= 0) return { emi: 0, totalPayment: 0, totalInterest: 0 };
  const r = annualRatePct / 12 / 100;
  if (r === 0) {
    const emi = principal / months;
    return { emi, totalPayment: principal, totalInterest: 0 };
  }
  const factor = Math.pow(1 + r, months);
  const emi = (principal * r * factor) / (factor - 1);
  const totalPayment = emi * months;
  return { emi, totalPayment, totalInterest: totalPayment - principal };
}

export const FINANCE_CALCULATORS = [
  {
    id: 'loan',
    name: '1. Loan Calculator',
    description: 'Calculate monthly loan payment, total interest, and total repayment.',
    formula: 'M = P × r(1+r)^n / ((1+r)^n − 1)',
    fields: [
      { key: 'principal', label: 'Loan Amount', defaultValue: 500000 },
      { key: 'rate', label: 'Annual Interest Rate (%)', defaultValue: 9.5 },
      { key: 'years', label: 'Tenure (Years)', defaultValue: 5 },
    ],
    compute: ({ principal, rate, years }) => {
      const months = Math.max(1, years * 12);
      const { emi, totalPayment, totalInterest } = calcReducingInstallment(principal, rate, months);
      return {
        primaryLabel: 'Monthly Payment',
        primaryValue: fmt(emi),
        metrics: [
          { label: 'Total Interest', value: fmt(totalInterest) },
          { label: 'Total Repayment', value: fmt(totalPayment) },
          { label: 'Interest Share', value: totalPayment > 0 ? `${fmt((totalInterest / totalPayment) * 100)}%` : '0%' },
        ],
        explanation: `Over ${months} monthly installments at ${rate}% p.a., you pay ${fmt(totalInterest)} in interest on ${fmt(principal)} principal.`,
      };
    },
  },
  {
    id: 'emi',
    name: '2. EMI Calculator',
    description: 'Equated Monthly Installment breakdown by months.',
    formula: 'EMI = P × r × (1+r)^n / [(1+r)^n − 1]',
    fields: [
      { key: 'principal', label: 'Principal Amount', defaultValue: 1000000 },
      { key: 'rate', label: 'Annual Interest (%)', defaultValue: 8.75 },
      { key: 'months', label: 'Tenure (Months)', defaultValue: 60 },
    ],
    compute: ({ principal, rate, months }) => {
      const m = Math.max(1, months);
      const { emi, totalPayment, totalInterest } = calcReducingInstallment(principal, rate, m);
      return {
        primaryLabel: 'Monthly EMI',
        primaryValue: fmt(emi),
        metrics: [
          { label: 'Principal', value: fmt(principal) },
          { label: 'Total Interest', value: fmt(totalInterest) },
          { label: 'Total Payable', value: fmt(totalPayment) },
        ],
        explanation: `Each monthly EMI is ${fmt(emi)} across ${m} months.`,
      };
    },
  },
  {
    id: 'simple-interest',
    name: '3. Simple Interest',
    description: 'Non-compounded linear interest over time.',
    formula: 'SI = (P × R × T) / 100',
    fields: [
      { key: 'principal', label: 'Principal', defaultValue: 100000 },
      { key: 'rate', label: 'Annual Rate (%)', defaultValue: 7.5 },
      { key: 'years', label: 'Time (Years)', defaultValue: 3 },
    ],
    compute: ({ principal, rate, years }) => {
      const si = (principal * rate * years) / 100;
      return {
        primaryLabel: 'Simple Interest',
        primaryValue: fmt(si),
        metrics: [
          { label: 'Principal', value: fmt(principal) },
          { label: 'Maturity Amount', value: fmt(principal + si) },
        ],
        explanation: `Linear interest adds ${fmt(si / Math.max(1, years))} per year.`,
      };
    },
  },
  {
    id: 'compound-interest',
    name: '4. Compound Interest',
    description: 'Exponential growth with configurable compounding frequency.',
    formula: 'A = P(1 + r/n)^(n×t)',
    fields: [
      { key: 'principal', label: 'Principal', defaultValue: 100000 },
      { key: 'rate', label: 'Annual Rate (%)', defaultValue: 10 },
      { key: 'years', label: 'Years', defaultValue: 5 },
      { key: 'freq', label: 'Compounds / Year (1, 4, 12)', defaultValue: 12 },
    ],
    compute: ({ principal, rate, years, freq }) => {
      const n = Math.max(1, freq);
      const amount = principal * Math.pow(1 + rate / 100 / n, n * years);
      const ci = amount - principal;
      return {
        primaryLabel: 'Maturity Value',
        primaryValue: fmt(amount),
        metrics: [
          { label: 'Compound Interest', value: fmt(ci) },
          { label: 'Effective Annual Yield', value: `${fmt((Math.pow(1 + rate / 100 / n, n) - 1) * 100)}%` },
        ],
        explanation: `Compounding ${n} times/year turns ${fmt(principal)} into ${fmt(amount)}.`,
      };
    },
  },
  {
    id: 'mortgage',
    name: '5. Mortgage Calculator',
    description: 'Home loan payment with down payment, property tax & insurance.',
    formula: 'Total Monthly = P&I + Tax/12 + Insurance/12',
    fields: [
      { key: 'homePrice', label: 'Home Price', defaultValue: 5000000 },
      { key: 'downPayment', label: 'Down Payment', defaultValue: 1000000 },
      { key: 'rate', label: 'Interest Rate (%)', defaultValue: 8.5 },
      { key: 'years', label: 'Loan Term (Years)', defaultValue: 20 },
      { key: 'annualTaxIns', label: 'Annual Tax & Insurance', defaultValue: 24000 },
    ],
    compute: ({ homePrice, downPayment, rate, years, annualTaxIns }) => {
      const loan = Math.max(0, homePrice - downPayment);
      const { emi, totalInterest } = calcReducingInstallment(loan, rate, Math.max(1, years * 12));
      const monthlyEscrow = annualTaxIns / 12;
      return {
        primaryLabel: 'Total Monthly Housing Cost',
        primaryValue: fmt(emi + monthlyEscrow),
        metrics: [
          { label: 'Loan Principal', value: fmt(loan) },
          { label: 'Monthly P&I', value: fmt(emi) },
          { label: 'Total Loan Interest', value: fmt(totalInterest) },
        ],
        explanation: `After ${fmt(downPayment)} down, financed ${fmt(loan)} has ${fmt(emi)} P&I plus ${fmt(monthlyEscrow)}/mo tax & insurance.`,
      };
    },
  },
  {
    id: 'tax',
    name: '6. Tax (GST / Sales / VAT) Calculator',
    description: 'Calculate tax-exclusive or tax-inclusive price breakdown.',
    formula: 'Inclusive Base = Gross / (1 + rate/100)',
    fields: [
      { key: 'amount', label: 'Amount', defaultValue: 10000 },
      { key: 'taxRate', label: 'Tax Rate (%)', defaultValue: 18 },
      { key: 'isInclusive', label: 'Mode (0 = Add Tax, 1 = Extract Tax)', defaultValue: 0 },
    ],
    compute: ({ amount, taxRate, isInclusive }) => {
      const r = taxRate / 100;
      const base = isInclusive ? amount / (1 + r) : amount;
      const tax = isInclusive ? amount - base : amount * r;
      const total = base + tax;
      return {
        primaryLabel: 'Total (Inc. Tax)',
        primaryValue: fmt(total),
        metrics: [
          { label: 'Pre-Tax Base', value: fmt(base) },
          { label: 'Tax Amount', value: fmt(tax) },
        ],
        explanation: isInclusive
          ? `Extracted ${taxRate}% tax (${fmt(tax)}) from inclusive total ${fmt(amount)}.`
          : `Added ${taxRate}% tax (${fmt(tax)}) to base ${fmt(amount)}.`,
      };
    },
  },
  {
    id: 'discount',
    name: '7. Discount Calculator',
    description: 'Compute final sale price and savings after discount + optional tax.',
    formula: 'Final = Price × (1 − d/100) × (1 + tax/100)',
    fields: [
      { key: 'price', label: 'Original Price', defaultValue: 2499 },
      { key: 'discount', label: 'Discount (%)', defaultValue: 25 },
      { key: 'tax', label: 'Extra Tax (%)', defaultValue: 0 },
    ],
    compute: ({ price, discount, tax }) => {
      const saved = price * (discount / 100);
      const afterDisc = price - saved;
      const finalPrice = afterDisc * (1 + tax / 100);
      return {
        primaryLabel: 'Final Price',
        primaryValue: fmt(finalPrice),
        metrics: [
          { label: 'You Save', value: fmt(saved) },
          { label: 'Discounted Pre-Tax', value: fmt(afterDisc) },
        ],
        explanation: `${discount}% off ${fmt(price)} saves ${fmt(saved)}.`,
      };
    },
  },
  {
    id: 'roi',
    name: '8. ROI Calculator',
    description: 'Return on Investment and annualized ROI.',
    formula: 'ROI % = ((Final − Initial) / Initial) × 100',
    fields: [
      { key: 'invested', label: 'Amount Invested', defaultValue: 100000 },
      { key: 'returned', label: 'Amount Returned', defaultValue: 145000 },
      { key: 'years', label: 'Holding Period (Years)', defaultValue: 3 },
    ],
    compute: ({ invested, returned, years }) => {
      const net = returned - invested;
      const roi = invested > 0 ? (net / invested) * 100 : 0;
      const annual = invested > 0 && years > 0 ? (Math.pow(returned / invested, 1 / years) - 1) * 100 : 0;
      return {
        primaryLabel: 'Total ROI',
        primaryValue: `${fmt(roi)}%`,
        metrics: [
          { label: 'Net Gain / Loss', value: fmt(net) },
          { label: 'Annualized ROI', value: `${fmt(annual)}%` },
        ],
        explanation: `Net gain of ${fmt(net)} on ${fmt(invested)} invested.`,
      };
    },
  },
  {
    id: 'cagr',
    name: '9. CAGR Calculator',
    description: 'Compound Annual Growth Rate between beginning and ending values.',
    formula: 'CAGR = (End / Start)^(1/n) − 1',
    fields: [
      { key: 'startVal', label: 'Beginning Value', defaultValue: 50000 },
      { key: 'endVal', label: 'Ending Value', defaultValue: 125000 },
      { key: 'years', label: 'Number of Years', defaultValue: 5 },
    ],
    compute: ({ startVal, endVal, years }) => {
      const cagr = startVal > 0 && years > 0 ? (Math.pow(endVal / startVal, 1 / years) - 1) * 100 : 0;
      const multiple = startVal > 0 ? endVal / startVal : 0;
      return {
        primaryLabel: 'CAGR (%)',
        primaryValue: `${fmt(cagr)}%`,
        metrics: [
          { label: 'Total Growth', value: fmt(endVal - startVal) },
          { label: 'Wealth Multiple', value: `${fmt(multiple)}×` },
        ],
        explanation: `Growing from ${fmt(startVal)} to ${fmt(endVal)} over ${years} years equals ${fmt(cagr)}% per year.`,
      };
    },
  },
  {
    id: 'profit-loss',
    name: '10. Profit and Loss',
    description: 'Gross margin, markup percentage, and unit profit.',
    formula: 'Profit = Revenue − Cost; Margin = Profit / Revenue',
    fields: [
      { key: 'cost', label: 'Cost Price', defaultValue: 800 },
      { key: 'sell', label: 'Selling Price', defaultValue: 1120 },
      { key: 'qty', label: 'Quantity', defaultValue: 10 },
    ],
    compute: ({ cost, sell, qty }) => {
      const totalCost = cost * qty;
      const totalRev = sell * qty;
      const profit = totalRev - totalCost;
      const margin = totalRev > 0 ? (profit / totalRev) * 100 : 0;
      const markup = totalCost > 0 ? (profit / totalCost) * 100 : 0;
      return {
        primaryLabel: profit >= 0 ? 'Net Profit' : 'Net Loss',
        primaryValue: fmt(profit),
        metrics: [
          { label: 'Gross Margin', value: `${fmt(margin)}%` },
          { label: 'Markup %', value: `${fmt(markup)}%` },
          { label: 'Total Revenue', value: fmt(totalRev) },
        ],
        explanation: `Markup on cost is ${fmt(markup)}%, while margin on selling price is ${fmt(margin)}%.`,
      };
    },
  },
  {
    id: 'percentage-change',
    name: '11. Financial Percentage Change',
    description: 'Growth or decline rate between two financial periods.',
    formula: '% Change = ((New − Old) / |Old|) × 100',
    fields: [
      { key: 'oldVal', label: 'Previous Value', defaultValue: 42000 },
      { key: 'newVal', label: 'Current Value', defaultValue: 51450 },
    ],
    compute: ({ oldVal, newVal }) => {
      const diff = newVal - oldVal;
      const pct = oldVal !== 0 ? (diff / Math.abs(oldVal)) * 100 : 0;
      return {
        primaryLabel: 'Percentage Change',
        primaryValue: `${pct >= 0 ? '+' : ''}${fmt(pct)}%`,
        metrics: [
          { label: 'Absolute Difference', value: fmt(diff) },
          { label: 'Ratio (New / Old)', value: oldVal !== 0 ? `${fmt(newVal / oldVal)}×` : '—' },
        ],
        explanation: `Moved from ${fmt(oldVal)} to ${fmt(newVal)} (${diff >= 0 ? 'increase' : 'decrease'} of ${fmt(Math.abs(diff))}).`,
      };
    },
  },
  {
    id: 'savings',
    name: '12. Savings Goal Calculator',
    description: 'Future savings balance with initial deposit and monthly additions.',
    formula: 'FV = P(1+r)^n + PMT × [((1+r)^n − 1) / r]',
    fields: [
      { key: 'initial', label: 'Initial Deposit', defaultValue: 25000 },
      { key: 'monthly', label: 'Monthly Contribution', defaultValue: 5000 },
      { key: 'rate', label: 'Annual Interest (%)', defaultValue: 6.5 },
      { key: 'years', label: 'Years', defaultValue: 5 },
    ],
    compute: ({ initial, monthly, rate, years }) => {
      const n = Math.max(1, years * 12);
      const r = rate / 12 / 100;
      const fv =
        r === 0
          ? initial + monthly * n
          : initial * Math.pow(1 + r, n) + monthly * ((Math.pow(1 + r, n) - 1) / r);
      const contributed = initial + monthly * n;
      return {
        primaryLabel: 'Projected Balance',
        primaryValue: fmt(fv),
        metrics: [
          { label: 'Total Contributed', value: fmt(contributed) },
          { label: 'Interest Earned', value: fmt(fv - contributed) },
        ],
        explanation: `Depositing ${fmt(monthly)}/mo for ${years} years builds ${fmt(fv)} (${fmt(fv - contributed)} interest).`,
      };
    },
  },
  {
    id: 'fixed-deposit',
    name: '13. Fixed Deposit (FD) Calculator',
    description: 'Quarterly compounded bank term deposit maturity calculator.',
    formula: 'A = P(1 + r/4)^(4×t)',
    fields: [
      { key: 'principal', label: 'FD Deposit', defaultValue: 200000 },
      { key: 'rate', label: 'FD Rate (% p.a.)', defaultValue: 7.25 },
      { key: 'years', label: 'Tenure (Years)', defaultValue: 3 },
    ],
    compute: ({ principal, rate, years }) => {
      const maturity = principal * Math.pow(1 + rate / 100 / 4, 4 * years);
      return {
        primaryLabel: 'FD Maturity Amount',
        primaryValue: fmt(maturity),
        metrics: [
          { label: 'Principal Deposited', value: fmt(principal) },
          { label: 'Interest Earned', value: fmt(maturity - principal) },
        ],
        explanation: `Quarterly compounding at ${rate}% p.a. earns ${fmt(maturity - principal)} over ${years} years.`,
      };
    },
  },
  {
    id: 'recurring-deposit',
    name: '14. Recurring Deposit (RD) Calculator',
    description: 'Monthly recurring deposit compounded quarterly.',
    formula: 'Sum of monthly deposits compounded quarterly',
    fields: [
      { key: 'monthly', label: 'Monthly Deposit', defaultValue: 5000 },
      { key: 'rate', label: 'Annual Rate (%)', defaultValue: 7.0 },
      { key: 'months', label: 'Tenure (Months)', defaultValue: 36 },
    ],
    compute: ({ monthly, rate, months }) => {
      const mCount = Math.max(1, Math.round(months));
      let maturity = 0;
      for (let i = 0; i < mCount; i++) {
        const remYears = (mCount - i) / 12;
        maturity += monthly * Math.pow(1 + rate / 100 / 4, 4 * remYears);
      }
      const invested = monthly * mCount;
      return {
        primaryLabel: 'RD Maturity Value',
        primaryValue: fmt(maturity),
        metrics: [
          { label: 'Total Invested', value: fmt(invested) },
          { label: 'Interest Earned', value: fmt(maturity - invested) },
        ],
        explanation: `${mCount} monthly deposits of ${fmt(monthly)} grow to ${fmt(maturity)}.`,
      };
    },
  },
  {
    id: 'sip',
    name: '15. SIP Mutual Fund Calculator',
    description: 'Systematic Investment Plan future value at expected annual return.',
    formula: 'FV = P × [((1+i)^n − 1) / i] × (1+i)',
    fields: [
      { key: 'monthly', label: 'Monthly SIP', defaultValue: 10000 },
      { key: 'rate', label: 'Expected Return (% p.a.)', defaultValue: 12 },
      { key: 'years', label: 'Duration (Years)', defaultValue: 10 },
    ],
    compute: ({ monthly, rate, years }) => {
      const n = Math.max(1, years * 12);
      const i = rate / 12 / 100;
      const fv = i === 0 ? monthly * n : monthly * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      const invested = monthly * n;
      return {
        primaryLabel: 'Estimated Corpus',
        primaryValue: fmt(fv),
        metrics: [
          { label: 'Total Invested', value: fmt(invested) },
          { label: 'Wealth Gained', value: fmt(fv - invested) },
        ],
        explanation: `Investing ${fmt(monthly)}/month for ${years} years at ${rate}% p.a. yields ${fmt(fv)}.`,
      };
    },
  },
  {
    id: 'inflation',
    name: '16. Inflation & Purchasing Power',
    description: 'Future cost of goods and purchasing power erosion.',
    formula: 'Future Cost = Present × (1 + inf)^n',
    fields: [
      { key: 'amount', label: 'Current Cost / Money', defaultValue: 100000 },
      { key: 'inflation', label: 'Annual Inflation (%)', defaultValue: 6 },
      { key: 'years', label: 'Years Ahead', defaultValue: 10 },
    ],
    compute: ({ amount, inflation, years }) => {
      const factor = Math.pow(1 + inflation / 100, years);
      const futureCost = amount * factor;
      const realValue = amount / factor;
      return {
        primaryLabel: 'Future Equivalent Cost',
        primaryValue: fmt(futureCost),
        metrics: [
          { label: 'Purchasing Power Today', value: fmt(realValue) },
          { label: 'Cumulative Inflation', value: `${fmt((factor - 1) * 100)}%` },
        ],
        explanation: `At ${inflation}% annual inflation, ${fmt(amount)} today requires ${fmt(futureCost)} in ${years} years.`,
      };
    },
  },
  {
    id: 'tip',
    name: '17. Tip & Bill Split Calculator',
    description: 'Calculate gratuity and split total per person.',
    formula: 'Per Person = (Bill × (1 + Tip/100)) / People',
    fields: [
      { key: 'bill', label: 'Bill Amount', defaultValue: 2400 },
      { key: 'tipPct', label: 'Tip (%)', defaultValue: 12 },
      { key: 'people', label: 'Split Between (People)', defaultValue: 4 },
    ],
    compute: ({ bill, tipPct, people }) => {
      const ppl = Math.max(1, people);
      const tip = bill * (tipPct / 100);
      const total = bill + tip;
      return {
        primaryLabel: 'Total Per Person',
        primaryValue: fmt(total / ppl),
        metrics: [
          { label: 'Tip Amount', value: fmt(tip) },
          { label: 'Grand Total', value: fmt(total) },
        ],
        explanation: `A ${tipPct}% tip adds ${fmt(tip)}, making ${fmt(total / ppl)} per person across ${ppl} people.`,
      };
    },
  },
  {
    id: 'salary',
    name: '18. Salary Breakdown Calculator',
    description: 'Convert annual CTC/salary to monthly, weekly, daily & hourly pay.',
    formula: 'Hourly = Annual / (52 × Hours per Week)',
    fields: [
      { key: 'annual', label: 'Annual Gross Salary', defaultValue: 1200000 },
      { key: 'taxPct', label: 'Effective Tax & Deductions (%)', defaultValue: 15 },
      { key: 'hoursPerWeek', label: 'Hours / Week', defaultValue: 40 },
    ],
    compute: ({ annual, taxPct, hoursPerWeek }) => {
      const netAnnual = annual * (1 - taxPct / 100);
      const hourly = annual / (52 * Math.max(1, hoursPerWeek));
      return {
        primaryLabel: 'Monthly Net Take-Home',
        primaryValue: fmt(netAnnual / 12),
        metrics: [
          { label: 'Monthly Gross', value: fmt(annual / 12) },
          { label: 'Annual Net', value: fmt(netAnnual) },
          { label: 'Hourly Gross', value: fmt(hourly) },
        ],
        explanation: `After ${taxPct}% deductions, annual net pay is ${fmt(netAnnual)} (${fmt(netAnnual / 12)}/mo).`,
      };
    },
  },
  {
    id: 'break-even',
    name: '19. Break-Even Calculator',
    description: 'Units and revenue needed to cover fixed and variable costs.',
    formula: 'BEP Units = Fixed Costs / (Price − Variable Cost)',
    fields: [
      { key: 'fixed', label: 'Fixed Costs', defaultValue: 150000 },
      { key: 'price', label: 'Selling Price / Unit', defaultValue: 500 },
      { key: 'varCost', label: 'Variable Cost / Unit', defaultValue: 300 },
    ],
    compute: ({ fixed, price, varCost }) => {
      const contrib = price - varCost;
      const units = contrib > 0 ? fixed / contrib : Infinity;
      const rev = Number.isFinite(units) ? units * price : Infinity;
      return {
        primaryLabel: 'Break-Even Units',
        primaryValue: Number.isFinite(units) ? fmt(Math.ceil(units), 0) : 'Impossible (Price ≤ Cost)',
        metrics: [
          { label: 'Contribution / Unit', value: fmt(contrib) },
          { label: 'Break-Even Revenue', value: Number.isFinite(rev) ? fmt(rev) : '—' },
        ],
        explanation: contrib > 0
          ? `Each unit contributes ${fmt(contrib)} toward ${fmt(fixed)} fixed overhead.`
          : 'Selling price must exceed variable cost per unit.',
      };
    },
  },
  {
    id: 'currency-profit',
    name: '20. Currency / FX Profit Calculator',
    description: 'Net profit or loss across entry and exit exchange rates.',
    formula: 'Profit = Units × (Exit Rate − Entry Rate) − Fees',
    fields: [
      { key: 'baseUnits', label: 'Base Currency Units', defaultValue: 10000 },
      { key: 'entryRate', label: 'Buy / Entry Rate', defaultValue: 83.2 },
      { key: 'exitRate', label: 'Sell / Exit Rate', defaultValue: 85.1 },
      { key: 'fees', label: 'Total Spread / Fees', defaultValue: 500 },
    ],
    compute: ({ baseUnits, entryRate, exitRate, fees }) => {
      const grossDiff = baseUnits * (exitRate - entryRate);
      const net = grossDiff - fees;
      const entryCost = baseUnits * entryRate;
      const roiPct = entryCost > 0 ? (net / entryCost) * 100 : 0;
      return {
        primaryLabel: 'Net FX Profit / Loss',
        primaryValue: fmt(net),
        metrics: [
          { label: 'Gross Rate Gain', value: fmt(grossDiff) },
          { label: 'Return on Capital', value: `${fmt(roiPct)}%` },
        ],
        explanation: `Rate move from ${entryRate} to ${exitRate} on ${fmt(baseUnits)} units yields ${fmt(net)} after ${fmt(fees)} fees.`,
      };
    },
  },
];
