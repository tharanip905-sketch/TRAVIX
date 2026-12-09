import React, { useState, useMemo } from 'react';
import { PERIODIC_ELEMENTS, parseChemicalMolarMass } from '@travix/shared';

function StatBox({ label, value, sub }) {
  return (
    <div className="travix-card-gradient rounded-xl p-3.5">
      <div className="text-[11px] text-[var(--travix-muted)]">{label}</div>
      <div className="font-mono-num text-lg font-bold text-[#00D4FF] mt-0.5">{value}</div>
      {sub && <div className="text-[11px] text-[var(--travix-muted)] mt-0.5">{sub}</div>}
    </div>
  );
}

export function ScienceToolRenderer({ toolId }) {
  // 1. Periodic table
  const [elSearch, setElSearch] = useState('');
  const [selectedEl, setSelectedEl] = useState(PERIODIC_ELEMENTS[0]);

  // 2. Molar mass
  const [formula, setFormula] = useState('H2SO4');

  // 3. Ideal Gas PV=nRT
  const [gasSolve, setGasSolve] = useState('P');
  const [gasP, setGasP] = useState('101.325');
  const [gasV, setGasV] = useState('22.414');
  const [gasN, setGasN] = useState('1');
  const [gasT, setGasT] = useState('273.15');

  // 4. pH / pOH
  const [phVal, setPhVal] = useState('7.4');

  // 5. Reynolds number
  const [reVel, setReVel] = useState('1.5');
  const [reDia, setReDia] = useState('0.05');
  const [reNu, setReNu] = useState('1e-6');

  // 6. Pipe velocity
  const [pvFlowLpm, setPvFlowLpm] = useState('60');
  const [pvDiaMm, setPvDiaMm] = useState('25');

  // 7. Beam deflection
  const [bmF, setBmF] = useState('1000');
  const [bmL, setBmL] = useState('3');
  const [bmE, setBmE] = useState('200'); // GPa
  const [bmI, setBmI] = useState('800'); // cm4

  // 8. Gear ratio
  const [grDrive, setGrDrive] = useState('16');
  const [grDriven, setGrDriven] = useState('48');
  const [grRpm, setGrRpm] = useState('1500');
  const [grTorque, setGrTorque] = useState('10');

  // 9. Belt length
  const [blD1, setBlD1] = useState('100');
  const [blD2, setBlD2] = useState('200');
  const [blC, setBlC] = useState('400');

  // 10. Wind chill & heat index
  const [wcTempC, setWcTempC] = useState('32');
  const [wcRh, setWcRh] = useState('65');
  const [wcWindKmh, setWcWindKmh] = useState('15');

  // 11. Dew point
  const [dpTempC, setDpTempC] = useState('25');
  const [dpRh, setDpRh] = useState('60');

  // 12. Free fall
  const [ffH, setFfH] = useState('45');
  const [ffM, setFfM] = useState('2');

  const filteredElements = useMemo(() => {
    const q = elSearch.trim().toLowerCase();
    if (!q) return PERIODIC_ELEMENTS;
    return PERIODIC_ELEMENTS.filter(
      (e) =>
        e.name.toLowerCase().includes(q) ||
        e.symbol.toLowerCase().includes(q) ||
        String(e.number) === q ||
        e.category.toLowerCase().includes(q)
    );
  }, [elSearch]);

  if (toolId === 'periodic-table') {
    return (
      <div className="space-y-4">
        <input
          type="text"
          value={elSearch}
          onChange={(e) => setElSearch(e.target.value)}
          placeholder="Search all 118 elements by name, symbol, atomic #, or group..."
          className="w-full px-4 py-2.5 rounded-xl text-sm travix-input"
        />
        {selectedEl && (
          <div className="travix-card-gradient rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-14 w-14 rounded-2xl bg-[#00D4FF]/20 border border-[#00D4FF] flex flex-col items-center justify-center">
                <span className="text-[10px] font-mono-num text-[#00D4FF]">{selectedEl.number}</span>
                <span className="font-display text-xl font-bold">{selectedEl.symbol}</span>
              </div>
              <div>
                <div className="font-display text-lg font-bold">{selectedEl.name}</div>
                <div className="text-xs text-[var(--travix-muted)]">{selectedEl.category}</div>
              </div>
            </div>
            <div className="font-mono-num text-sm">
              Atomic Mass: <strong className="text-[#00D4FF]">{selectedEl.mass} u</strong>
            </div>
          </div>
        )}
        <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-72 overflow-y-auto pr-1">
          {filteredElements.map((el) => (
            <button
              key={el.number}
              type="button"
              onClick={() => setSelectedEl(el)}
              className={`p-2 rounded-xl border text-left transition ${
                selectedEl?.number === el.number
                  ? 'border-[#00D4FF] bg-[#00D4FF]/20'
                  : 'border-white/10 bg-white/5 hover:border-[#00D4FF]/40'
              }`}
            >
              <div className="text-[10px] font-mono-num text-[#00D4FF]">{el.number}</div>
              <div className="font-display font-bold text-sm">{el.symbol}</div>
              <div className="text-[10px] text-[var(--travix-muted)] truncate">{el.name}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (toolId === 'molar-mass') {
    let parsed = null, err = '';
    try {
      parsed = parseChemicalMolarMass(formula);
    } catch (e) {
      err = e.message;
    }
    return (
      <div className="space-y-4">
        <input
          type="text"
          value={formula}
          onChange={(e) => setFormula(e.target.value)}
          placeholder="e.g. H2SO4, C6H12O6, Ca(OH)2"
          className="w-full px-4 py-3 rounded-xl font-mono-num text-lg travix-input"
        />
        {err ? (
          <p className="text-xs text-amber-300">{err}</p>
        ) : (
          <>
            <StatBox label="Total Molar Mass" value={`${parsed.totalMass.toFixed(4)} g/mol`} />
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {parsed.breakdown.map((b) => (
                <div key={b.symbol} className="travix-card-gradient rounded-xl p-3 text-xs font-mono-num">
                  <strong>{b.symbol}</strong> × {b.count} = <span className="text-[#00D4FF]">{b.subtotal.toFixed(3)} g/mol</span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    );
  }

  if (toolId === 'ideal-gas') {
    const R = 8.314462618; // kPa·L / (mol·K)
    const P = parseFloat(gasP) || 0, V = parseFloat(gasV) || 0, n = parseFloat(gasN) || 0, T = parseFloat(gasT) || 0;
    let resLabel = '', resVal = '';
    if (gasSolve === 'P' && V > 0) { resLabel = 'Pressure P'; resVal = `${((n * R * T) / V).toFixed(4)} kPa`; }
    else if (gasSolve === 'V' && P > 0) { resLabel = 'Volume V'; resVal = `${((n * R * T) / P).toFixed(4)} L`; }
    else if (gasSolve === 'n' && T > 0) { resLabel = 'Moles n'; resVal = `${((P * V) / (R * T)).toFixed(5)} mol`; }
    else if (gasSolve === 'T' && n > 0) { resLabel = 'Temperature T'; resVal = `${((P * V) / (n * R)).toFixed(2)} K`; }
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {['P', 'V', 'n', 'T'].map((k) => (
            <button key={k} type="button" onClick={() => setGasSolve(k)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${gasSolve === k ? 'travix-btn-glow' : 'border border-white/15'}`}>
              Solve {k}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {gasSolve !== 'P' && <label className="text-xs space-y-1"><span>P (kPa)</span><input type="number" step="any" value={gasP} onChange={(e) => setGasP(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>}
          {gasSolve !== 'V' && <label className="text-xs space-y-1"><span>V (Liters)</span><input type="number" step="any" value={gasV} onChange={(e) => setGasV(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>}
          {gasSolve !== 'n' && <label className="text-xs space-y-1"><span>n (Moles)</span><input type="number" step="any" value={gasN} onChange={(e) => setGasN(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>}
          {gasSolve !== 'T' && <label className="text-xs space-y-1"><span>T (Kelvin)</span><input type="number" step="any" value={gasT} onChange={(e) => setGasT(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>}
        </div>
        <StatBox label={resLabel} value={resVal} sub="Using R = 8.31446 kPa·L/(mol·K)" />
      </div>
    );
  }

  if (toolId === 'ph-poh') {
    const ph = Math.max(0, Math.min(14, parseFloat(phVal) || 7));
    const poh = 14 - ph;
    const hPlus = Math.pow(10, -ph);
    const ohMinus = Math.pow(10, -poh);
    const nature = ph < 6.99 ? 'Acidic' : ph > 7.01 ? 'Basic / Alkaline' : 'Neutral';
    return (
      <div className="space-y-4">
        <label className="text-xs space-y-1 block"><span>pH Value (0–14)</span><input type="number" step="0.1" min={0} max={14} value={phVal} onChange={(e) => setPhVal(e.target.value)} className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num" /></label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <StatBox label="Classification" value={nature} />
          <StatBox label="pOH" value={poh.toFixed(2)} />
          <StatBox label="[H⁺] mol/L" value={hPlus.toExponential(3)} />
          <StatBox label="[OH⁻] mol/L" value={ohMinus.toExponential(3)} />
        </div>
      </div>
    );
  }

  if (toolId === 'reynolds-number') {
    const v = parseFloat(reVel) || 0, D = parseFloat(reDia) || 0, nu = parseFloat(reNu) || 1e-6;
    const Re = nu > 0 ? (v * D) / nu : 0;
    const regime = Re < 2300 ? 'Laminar' : Re <= 4000 ? 'Transitional' : 'Turbulent';
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Velocity (m/s)</span><input type="number" step="any" value={reVel} onChange={(e) => setReVel(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Pipe Diameter (m)</span><input type="number" step="any" value={reDia} onChange={(e) => setReDia(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Kinematic Visc. ν (m²/s)</span><input type="text" value={reNu} onChange={(e) => setReNu(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Reynolds Number (Re)" value={Math.round(Re).toLocaleString()} />
          <StatBox label="Flow Regime" value={regime} />
        </div>
      </div>
    );
  }

  if (toolId === 'pipe-velocity') {
    const qM3s = (parseFloat(pvFlowLpm) || 0) / 60000;
    const dM = (parseFloat(pvDiaMm) || 1) / 1000;
    const area = Math.PI * (dM / 2) ** 2;
    const vMs = area > 0 ? qM3s / area : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs space-y-1"><span>Flow Rate (L/min)</span><input type="number" step="any" value={pvFlowLpm} onChange={(e) => setPvFlowLpm(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Inner Diameter (mm)</span><input type="number" step="any" value={pvDiaMm} onChange={(e) => setPvDiaMm(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Velocity (m/s)" value={`${vMs.toFixed(3)} m/s`} />
          <StatBox label="Velocity (ft/s)" value={`${(vMs / 0.3048).toFixed(3)} ft/s`} />
        </div>
      </div>
    );
  }

  if (toolId === 'beam-deflection') {
    const F = parseFloat(bmF) || 0, L = parseFloat(bmL) || 0, E = (parseFloat(bmE) || 1) * 1e9, I = (parseFloat(bmI) || 1) * 1e-8;
    const deltaM = (F * L ** 3) / (48 * E * I);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <label className="text-xs space-y-1"><span>Load F (N)</span><input type="number" value={bmF} onChange={(e) => setBmF(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Span L (m)</span><input type="number" value={bmL} onChange={(e) => setBmL(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Modulus E (GPa)</span><input type="number" value={bmE} onChange={(e) => setBmE(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Inertia I (cm⁴)</span><input type="number" value={bmI} onChange={(e) => setBmI(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <StatBox label="Max Mid-Span Deflection (δ)" value={`${(deltaM * 1000).toFixed(4)} mm`} sub="Formula: δ = FL³ / (48EI)" />
      </div>
    );
  }

  if (toolId === 'gear-ratio') {
    const z1 = Math.max(1, parseFloat(grDrive) || 1), z2 = Math.max(1, parseFloat(grDriven) || 1);
    const ratio = z2 / z1;
    const outRpm = (parseFloat(grRpm) || 0) / ratio;
    const outTorque = (parseFloat(grTorque) || 0) * ratio;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <label className="text-xs space-y-1"><span>Driver Teeth</span><input type="number" value={grDrive} onChange={(e) => setGrDrive(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Driven Teeth</span><input type="number" value={grDriven} onChange={(e) => setGrDriven(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Input RPM</span><input type="number" value={grRpm} onChange={(e) => setGrRpm(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Input Torque (Nm)</span><input type="number" value={grTorque} onChange={(e) => setGrTorque(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <StatBox label="Gear Ratio" value={`${ratio.toFixed(2)} : 1`} />
          <StatBox label="Output RPM" value={`${outRpm.toFixed(1)} RPM`} />
          <StatBox label="Output Torque" value={`${outTorque.toFixed(2)} N·m`} />
        </div>
      </div>
    );
  }

  if (toolId === 'belt-length') {
    const d1 = parseFloat(blD1) || 0, d2 = parseFloat(blD2) || 0, C = Math.max(1, parseFloat(blC) || 1);
    const L = 2 * C + (Math.PI * (d1 + d2)) / 2 + ((d2 - d1) ** 2) / (4 * C);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Pulley 1 Ø (mm)</span><input type="number" value={blD1} onChange={(e) => setBlD1(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Pulley 2 Ø (mm)</span><input type="number" value={blD2} onChange={(e) => setBlD2(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Center Dist. (mm)</span><input type="number" value={blC} onChange={(e) => setBlC(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <StatBox label="Approx. Open Belt Length" value={`${L.toFixed(2)} mm`} />
      </div>
    );
  }

  if (toolId === 'wind-chill-heat') {
    const Tc = parseFloat(wcTempC) || 0, RH = parseFloat(wcRh) || 0, V = parseFloat(wcWindKmh) || 0;
    const Tf = Tc * 1.8 + 32;
    const hiF = -42.379 + 2.04901523 * Tf + 10.14333127 * RH - 0.22475541 * Tf * RH - 6.83783e-3 * Tf * Tf - 5.481717e-2 * RH * RH + 1.22874e-3 * Tf * Tf * RH + 8.5282e-4 * Tf * RH * RH - 1.99e-6 * Tf * Tf * RH * RH;
    const hiC = (hiF - 32) / 1.8;
    const wcC = Tc <= 10 && V > 4.8 ? 13.12 + 0.6215 * Tc - 11.37 * Math.pow(V, 0.16) + 0.3965 * Tc * Math.pow(V, 0.16) : Tc;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Temp (°C)</span><input type="number" value={wcTempC} onChange={(e) => setWcTempC(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Humidity (%)</span><input type="number" value={wcRh} onChange={(e) => setWcRh(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Wind (km/h)</span><input type="number" value={wcWindKmh} onChange={(e) => setWcWindKmh(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <StatBox label="Heat Index (Temp ≥ 27°C)" value={Tc >= 27 ? `${hiC.toFixed(1)} °C` : 'N/A (< 27 °C)'} />
          <StatBox label="Wind Chill (Temp ≤ 10°C)" value={Tc <= 10 && V > 4.8 ? `${wcC.toFixed(1)} °C` : 'N/A (> 10 °C)'} />
        </div>
      </div>
    );
  }

  if (toolId === 'dew-point') {
    const T = parseFloat(dpTempC) || 0, RH = Math.max(1, Math.min(100, parseFloat(dpRh) || 50));
    const a = 17.625, b = 243.04;
    const gamma = Math.log(RH / 100) + (a * T) / (b + T);
    const dp = (b * gamma) / (a - gamma);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs space-y-1"><span>Air Temp (°C)</span><input type="number" value={dpTempC} onChange={(e) => setDpTempC(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Relative Humidity (%)</span><input type="number" min={1} max={100} value={dpRh} onChange={(e) => setDpRh(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <StatBox label="Dew Point Temperature" value={`${dp.toFixed(2)} °C`} sub={`${(dp * 1.8 + 32).toFixed(2)} °F`} />
      </div>
    );
  }

  // 12. free-fall
  const h = Math.max(0, parseFloat(ffH) || 0), m = Math.max(0, parseFloat(ffM) || 0), g = 9.80665;
  const t = Math.sqrt((2 * h) / g);
  const v = g * t;
  const ke = 0.5 * m * v * v;
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="text-xs space-y-1"><span>Drop Height (m)</span><input type="number" value={ffH} onChange={(e) => setFfH(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        <label className="text-xs space-y-1"><span>Object Mass (kg)</span><input type="number" value={ffM} onChange={(e) => setFfM(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <StatBox label="Fall Time" value={`${t.toFixed(3)} s`} />
        <StatBox label="Impact Speed" value={`${v.toFixed(2)} m/s`} sub={`${(v * 3.6).toFixed(1)} km/h`} />
        <StatBox label="Kinetic Energy" value={`${ke.toFixed(2)} J`} />
      </div>
    </div>
  );
}
