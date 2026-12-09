import React, { useState, useMemo } from 'react';
import { Calculator, Delete, Equal, History, Percent, Copy, Check, Trash2 } from 'lucide-react';
import { evaluateExpression, formatCalcNumber, computePercentageCases } from '@travix/shared';
import { useTravix } from '../context/TravixContext';

const BASIC_KEYS = [
  ['C', '(', ')', '÷'],
  ['7', '8', '9', '×'],
  ['4', '5', '6', '−'],
  ['1', '2', '3', '+'],
  ['0', '.', '%', '='],
];

const SCI_KEYS = [
  ['sin(', 'cos(', 'tan(', '√(', '^'],
  ['asin(', 'acos(', 'atan(', 'ln(', 'log('],
  ['pi', 'e', '!', 'abs(', 'exp('],
  ['log2(', 'cbrt(', 'Ans', '(', ')'],
];

export function CalculatorPage() {
  const { history, addHistory, removeHistoryItem } = useTravix();

  const [mode, setMode] = useState('scientific'); // 'basic' | 'scientific' | 'percentage'
  const [angleMode, setAngleMode] = useState('DEG');
  const [expression, setExpression] = useState('sin(30) + sqrt(144) * 2');
  const [lastAns, setLastAns] = useState(0);
  const [memory, setMemory] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [copied, setCopied] = useState(false);

  // Percentage calculator tab state
  const [pctA, setPctA] = useState('25');
  const [pctB, setPctB] = useState('400');

  const liveEval = useMemo(() => {
    try {
      const val = evaluateExpression(expression, { angleMode, ans: lastAns });
      return { ok: true, value: val, text: formatCalcNumber(val) };
    } catch (err) {
      return { ok: false, error: err?.message || 'Syntax error', text: '' };
    }
  }, [expression, angleMode, lastAns]);

  const calcHistory = useMemo(
    () => history.filter((h) => h.type === 'calculator').slice(0, 20),
    [history]
  );

  const pctResults = useMemo(() => computePercentageCases(pctA, pctB), [pctA, pctB]);

  const appendToken = (token) => {
    setErrorMsg('');
    setExpression((prev) => (prev === '0' && /^[0-9]$/.test(token) ? token : prev + token));
  };

  const handleEquals = async () => {
    if (!liveEval.ok) {
      setErrorMsg(liveEval.error);
      return;
    }
    const resultStr = liveEval.text;
    const exprSnapshot = expression;
    setLastAns(liveEval.value);
    setExpression(resultStr);
    setErrorMsg('');
    await addHistory({
      type: 'calculator',
      category: `Calculator (${angleMode})`,
      summary: exprSnapshot,
      result: `= ${resultStr}`,
    });
  };

  const handleMemory = (op) => {
    const val = liveEval.ok ? liveEval.value : 0;
    if (op === 'MC') setMemory(0);
    else if (op === 'MR') appendToken(formatCalcNumber(memory));
    else if (op === 'MS' && liveEval.ok) setMemory(val);
    else if (op === 'M+' && liveEval.ok) setMemory((m) => m + val);
    else if (op === 'M-' && liveEval.ok) setMemory((m) => m - val);
  };

  const handleCopy = async () => {
    const text = liveEval.ok ? liveEval.text : expression;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2.5">
            <span className="h-10 w-10 rounded-xl travix-icon-3d flex items-center justify-center text-[#00D4FF]">
              <Calculator className="h-5 w-5" />
            </span>
            Calculator Suite
          </h1>
          <p className="text-sm text-[var(--travix-muted)] mt-1">
            Basic, Scientific (Trig, Log, Roots, Powers), Percentage &amp; Memory Engine.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'basic', label: 'Basic' },
            { id: 'scientific', label: 'Scientific' },
            { id: 'percentage', label: 'Percentage' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setMode(tab.id)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
                mode === tab.id
                  ? 'travix-btn-glow'
                  : 'border border-white/15 text-[var(--travix-muted)] hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {mode === 'percentage' ? (
        <section className="travix-glass rounded-2xl p-6 space-y-6">
          <div className="flex items-center gap-2">
            <Percent className="h-5 w-5 text-[#00D4FF]" />
            <h2 className="font-display text-xl font-semibold">Percentage Calculator</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--travix-muted)]" htmlFor="pct-a">
                Value X
              </label>
              <input
                id="pct-a"
                type="number"
                step="any"
                value={pctA}
                onChange={(e) => setPctA(e.target.value)}
                className="w-full px-4 py-3 rounded-xl font-mono-num text-lg travix-input"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[var(--travix-muted)]" htmlFor="pct-b">
                Value Y
              </label>
              <input
                id="pct-b"
                type="number"
                step="any"
                value={pctB}
                onChange={(e) => setPctB(e.target.value)}
                className="w-full px-4 py-3 rounded-xl font-mono-num text-lg travix-input"
              />
            </div>
          </div>

          {pctResults && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="travix-card-gradient rounded-xl p-4">
                <div className="text-xs text-[var(--travix-muted)]">What is {pctA}% of {pctB}?</div>
                <div className="font-mono-num text-xl font-bold text-[#00D4FF] mt-1">
                  {formatCalcNumber(pctResults.percentOf)}
                </div>
              </div>
              <div className="travix-card-gradient rounded-xl p-4">
                <div className="text-xs text-[var(--travix-muted)]">{pctA} is what % of {pctB}?</div>
                <div className="font-mono-num text-xl font-bold text-[#00D4FF] mt-1">
                  {pctResults.whatPercent !== null ? `${formatCalcNumber(pctResults.whatPercent)}%` : 'Undefined'}
                </div>
              </div>
              <div className="travix-card-gradient rounded-xl p-4">
                <div className="text-xs text-[var(--travix-muted)]">% Change from {pctA} to {pctB}</div>
                <div className="font-mono-num text-xl font-bold text-[#00D4FF] mt-1">
                  {pctResults.percentChange !== null ? `${formatCalcNumber(pctResults.percentChange)}%` : 'Undefined'}
                </div>
              </div>
              <div className="travix-card-gradient rounded-xl p-4">
                <div className="text-xs text-[var(--travix-muted)]">{pctA} increased by {pctB}%</div>
                <div className="font-mono-num text-xl font-bold text-[#00D4FF] mt-1">
                  {formatCalcNumber(pctResults.increaseBy)}
                </div>
              </div>
              <div className="travix-card-gradient rounded-xl p-4">
                <div className="text-xs text-[var(--travix-muted)]">{pctA} decreased by {pctB}%</div>
                <div className="font-mono-num text-xl font-bold text-[#00D4FF] mt-1">
                  {formatCalcNumber(pctResults.decreaseBy)}
                </div>
              </div>
            </div>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Calculator Keypad & Display */}
          <section className="lg:col-span-8 travix-glass rounded-2xl p-5 space-y-4">
            {/* Top Status Row */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setAngleMode((m) => (m === 'DEG' ? 'RAD' : 'DEG'))}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#00D4FF]/15 text-[#00D4FF] border border-[#00D4FF]/35"
                >
                  Angle: {angleMode}
                </button>
                <span className="text-xs font-mono-num text-[var(--travix-muted)]">
                  M = {formatCalcNumber(memory)}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {['MC', 'MR', 'MS', 'M+', 'M-'].map((mOp) => (
                  <button
                    key={mOp}
                    type="button"
                    onClick={() => handleMemory(mOp)}
                    className="px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-semibold border border-white/15 hover:border-[#00D4FF]/50 text-[var(--travix-muted)] hover:text-white transition"
                  >
                    {mOp}
                  </button>
                ))}
              </div>
            </div>

            {/* Display */}
            <div className="rounded-2xl bg-[#020024]/80 border border-[#00D4FF]/30 p-4 space-y-2">
              <input
                type="text"
                value={expression}
                onChange={(e) => {
                  setExpression(e.target.value);
                  setErrorMsg('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleEquals();
                  }
                }}
                aria-label="Calculator expression input"
                className="w-full bg-transparent text-right font-mono-num text-lg sm:text-xl text-white focus:outline-none"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleCopy}
                  className="p-1.5 rounded-lg bg-[#00D4FF]/15 text-[#00D4FF] hover:bg-[#00D4FF]/30 transition"
                  aria-label="Copy calculation result"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                </button>
                <div className="text-right font-mono-num text-2xl sm:text-3xl font-bold text-[#00D4FF] truncate">
                  {liveEval.ok ? `= ${liveEval.text}` : errorMsg || '…'}
                </div>
              </div>
            </div>

            {/* Scientific Panel */}
            {mode === 'scientific' && (
              <div className="grid grid-cols-5 gap-2">
                {SCI_KEYS.flat().map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => appendToken(key)}
                    className="py-2.5 rounded-xl font-mono-num text-xs sm:text-sm font-semibold bg-[#006B91]/25 border border-[#00D4FF]/25 text-[#00D4FF] hover:bg-[#00D4FF]/20 transition"
                  >
                    {key}
                  </button>
                ))}
              </div>
            )}

            {/* Basic Keypad */}
            <div className="grid grid-cols-4 gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setExpression('');
                  setErrorMsg('');
                }}
                className="col-span-2 py-3 rounded-xl font-semibold text-sm bg-rose-500/20 border border-rose-400/35 text-rose-200 hover:bg-rose-500/30 transition"
              >
                All Clear (AC)
              </button>
              <button
                type="button"
                onClick={() => setExpression((prev) => prev.slice(0, -1))}
                className="py-3 rounded-xl font-semibold text-sm bg-[#00D4FF]/15 border border-[#00D4FF]/30 text-[#00D4FF] flex items-center justify-center gap-1"
              >
                <Delete className="h-4 w-4" /> Back
              </button>
              <button
                type="button"
                onClick={() => appendToken('^2')}
                className="py-3 rounded-xl font-mono-num font-semibold text-sm bg-[#00D4FF]/15 border border-[#00D4FF]/30 text-[#00D4FF]"
              >
                x²
              </button>

              {BASIC_KEYS.flat().map((key) => {
                if (key === 'C') {
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setExpression('')}
                      className="py-3 rounded-xl font-semibold text-sm bg-[#00D4FF]/15 border border-[#00D4FF]/30 text-[#00D4FF]"
                    >
                      C
                    </button>
                  );
                }
                if (key === '=') {
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={handleEquals}
                      className="travix-btn-glow py-3 rounded-xl flex items-center justify-center"
                      aria-label="Evaluate expression"
                    >
                      <Equal className="h-5 w-5" />
                    </button>
                  );
                }
                const isOp = ['(', ')', '÷', '×', '−', '+', '%'].includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => appendToken(key)}
                    className={`py-3 rounded-xl font-mono-num text-base font-semibold transition ${
                      isOp
                        ? 'bg-[#00D4FF]/15 border border-[#00D4FF]/30 text-[#00D4FF] hover:bg-[#00D4FF]/25'
                        : 'travix-card-gradient hover:border-[#00D4FF]/50'
                    }`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Calculation History Sidebar */}
          <aside className="lg:col-span-4 travix-glass rounded-2xl p-5 flex flex-col gap-3 max-h-[600px]">
            <div className="flex items-center justify-between">
              <h2 className="font-display font-semibold text-base flex items-center gap-2">
                <History className="h-4 w-4 text-[#00D4FF]" /> Calculation History
              </h2>
              <span className="text-xs text-[var(--travix-muted)]">{calcHistory.length}</span>
            </div>

            {calcHistory.length === 0 ? (
              <p className="text-xs text-[var(--travix-muted)]">
                Press = to evaluate and save calculations to persistent history.
              </p>
            ) : (
              <div className="flex-1 overflow-y-auto space-y-2 pr-1">
                {calcHistory.map((item) => (
                  <div
                    key={item.id}
                    className="travix-card-gradient rounded-xl p-3 flex items-start justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => setExpression(item.summary)}
                      className="text-left flex-1 min-w-0"
                    >
                      <div className="font-mono-num text-xs text-[var(--travix-muted)] truncate">{item.summary}</div>
                      <div className="font-mono-num text-sm font-bold text-[#00D4FF]">{item.result}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeHistoryItem(item.id)}
                      className="text-rose-400 hover:text-rose-300"
                      aria-label="Delete calculation"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
