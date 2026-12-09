import React, { useState, useMemo } from 'react';
import {
  RESISTOR_COLORS,
  calculateResistorCode,
  decodeCapacitorCode,
  convertWireGauge,
} from '@travix/shared';

function ResultCard({ label, value, sub }) {
  return (
    <div className="travix-card-gradient rounded-xl p-3.5">
      <div className="text-[11px] text-[var(--travix-muted)]">{label}</div>
      <div className="font-mono-num text-lg font-bold text-[#00D4FF] mt-0.5">{value}</div>
      {sub && <div className="text-[11px] text-[var(--travix-muted)] mt-0.5">{sub}</div>}
    </div>
  );
}

export function ElectricalToolRenderer({ toolId }) {
  // 1. Resistor colour code
  const [bands, setBands] = useState(4);
  const [b1, setB1] = useState('brown');
  const [b2, setB2] = useState('black');
  const [b3, setB3] = useState('black');
  const [mult, setMult] = useState('red');
  const [tol, setTol] = useState('gold');

  // 2. Capacitor code
  const [capCode, setCapCode] = useState('104K');

  // 3. Wire gauge
  const [gaugeNum, setGaugeNum] = useState('18');
  const [gaugeStd, setGaugeStd] = useState('AWG');

  // 4. Ohm's law
  const [ohmSolve, setOhmSolve] = useState('I_P');
  const [vIn, setVIn] = useState('12');
  const [iIn, setIIn] = useState('0.5');
  const [rIn, setRIn] = useState('24');

  // 5. LED series resistor
  const [ledVs, setLedVs] = useState('5');
  const [ledVf, setLedVf] = useState('2.0');
  const [ledIf, setLedIf] = useState('20');

  // 6. Voltage divider
  const [vdVin, setVdVin] = useState('12');
  const [vdR1, setVdR1] = useState('10000');
  const [vdR2, setVdR2] = useState('4700');

  // 7. RC time constant
  const [rcR, setRcR] = useState('10000');
  const [rcCuF, setRcCuF] = useState('10');

  // 8. Battery life
  const [batMah, setBatMah] = useState('5000');
  const [batLoadMa, setBatLoadMa] = useState('250');
  const [batEff, setBatEff] = useState('85');

  // 9. RLC Reactance
  const [rlcF, setRlcF] = useState('1000');
  const [rlcLmH, setRlcLmH] = useState('10');
  const [rlcCuF, setRlcCuF] = useState('4.7');

  // 10. Series/Parallel
  const [spList, setSpList] = useState('100, 220, 470');

  // 11. PCB trace width
  const [pcbAmps, setPcbAmps] = useState('2');
  const [pcbOz, setPcbOz] = useState('1');
  const [pcbTempRise, setPcbTempRise] = useState('10');

  // 12. Decibel
  const [dbMw, setDbMw] = useState('100');

  const resDecoded = useMemo(
    () => calculateResistorCode({ bands, b1, b2, b3, mult, tol }),
    [bands, b1, b2, b3, mult, tol]
  );
  const capDecoded = useMemo(() => decodeCapacitorCode(capCode), [capCode]);
  const wireRes = useMemo(() => convertWireGauge(gaugeNum, gaugeStd), [gaugeNum, gaugeStd]);

  if (toolId === 'resistor-color') {
    const digitColors = RESISTOR_COLORS.filter((c) => typeof c.digit === 'number');
    const multColors = RESISTOR_COLORS.filter((c) => typeof c.mult === 'number');
    const tolColors = RESISTOR_COLORS.filter((c) => typeof c.tol === 'number');
    const bandList = bands === 5 ? [b1, b2, b3, mult, tol] : [b1, b2, mult, tol];
    const colorMap = Object.fromEntries(RESISTOR_COLORS.map((c) => [c.id, c.hex]));

    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          {[4, 5].map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setBands(n)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                bands === n ? 'travix-btn-glow' : 'border border-white/15 text-[var(--travix-muted)]'
              }`}
            >
              {n}-Band Resistor
            </button>
          ))}
        </div>

        {/* Visual Resistor Body */}
        <div className="flex items-center justify-center py-4">
          <div className="h-2 w-10 bg-slate-400 rounded-l" />
          <div className="h-14 px-5 rounded-2xl bg-amber-100/90 border-2 border-amber-300 flex items-center gap-3 shadow-lg">
            {bandList.map((cid, i) => (
              <div
                key={i}
                className="w-3.5 h-full rounded-sm border border-black/20"
                style={{ backgroundColor: colorMap[cid] || '#000' }}
              />
            ))}
          </div>
          <div className="h-2 w-10 bg-slate-400 rounded-r" />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          <select value={b1} onChange={(e) => setB1(e.target.value)} className="px-2.5 py-2 rounded-xl text-xs travix-input">
            {digitColors.map((c) => <option key={c.id} value={c.id} className="bg-[#071B36]">1st: {c.label} ({c.digit})</option>)}
          </select>
          <select value={b2} onChange={(e) => setB2(e.target.value)} className="px-2.5 py-2 rounded-xl text-xs travix-input">
            {digitColors.map((c) => <option key={c.id} value={c.id} className="bg-[#071B36]">2nd: {c.label} ({c.digit})</option>)}
          </select>
          {bands === 5 && (
            <select value={b3} onChange={(e) => setB3(e.target.value)} className="px-2.5 py-2 rounded-xl text-xs travix-input">
              {digitColors.map((c) => <option key={c.id} value={c.id} className="bg-[#071B36]">3rd: {c.label} ({c.digit})</option>)}
            </select>
          )}
          <select value={mult} onChange={(e) => setMult(e.target.value)} className="px-2.5 py-2 rounded-xl text-xs travix-input">
            {multColors.map((c) => <option key={c.id} value={c.id} className="bg-[#071B36]">Mult: {c.label} (×{c.mult})</option>)}
          </select>
          <select value={tol} onChange={(e) => setTol(e.target.value)} className="px-2.5 py-2 rounded-xl text-xs travix-input">
            {tolColors.map((c) => <option key={c.id} value={c.id} className="bg-[#071B36]">Tol: {c.label} (±{c.tol}%)</option>)}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <ResultCard label="Resistance" value={resDecoded.formatted} sub={`Exact: ${resDecoded.ohms} Ω`} />
          <ResultCard label="Tolerance" value={`±${resDecoded.tolerancePct}%`} />
        </div>
      </div>
    );
  }

  if (toolId === 'capacitor-code') {
    return (
      <div className="space-y-4">
        <input
          type="text"
          value={capCode}
          onChange={(e) => setCapCode(e.target.value)}
          placeholder="Enter EIA code (e.g. 104K, 473J, 222)"
          className="w-full px-4 py-3 rounded-xl font-mono-num text-lg travix-input uppercase"
        />
        {capDecoded.error ? (
          <p className="text-xs text-amber-300">{capDecoded.error}</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ResultCard label="Picofarads" value={`${capDecoded.pF} pF`} />
            <ResultCard label="Nanofarads" value={`${capDecoded.nF} nF`} />
            <ResultCard label="Microfarads" value={`${capDecoded.uF} µF`} />
            <ResultCard label="Tolerance" value={capDecoded.tolerance} />
          </div>
        )}
      </div>
    );
  }

  if (toolId === 'wire-gauge') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-3">
          <select value={gaugeStd} onChange={(e) => setGaugeStd(e.target.value)} className="px-3 py-2.5 rounded-xl text-sm travix-input">
            <option value="AWG" className="bg-[#071B36]">AWG (0–40)</option>
            <option value="SWG" className="bg-[#071B36]">SWG (0–30)</option>
          </select>
          <input
            type="number"
            min={0}
            max={gaugeStd === 'AWG' ? 40 : 30}
            value={gaugeNum}
            onChange={(e) => setGaugeNum(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl font-mono-num travix-input"
          />
        </div>
        {wireRes ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <ResultCard label="Diameter (mm)" value={`${wireRes.diameterMm.toFixed(3)} mm`} />
            <ResultCard label="Diameter (in)" value={`${wireRes.diameterIn.toFixed(4)} in`} />
            <ResultCard label="Cross-Section" value={`${wireRes.areaMm2.toFixed(3)} mm²`} />
            <ResultCard label="Copper Resistance" value={`${wireRes.copperOhmPerKm.toFixed(2)} Ω/km`} />
          </div>
        ) : (
          <p className="text-xs text-amber-300">Enter a valid gauge index.</p>
        )}
      </div>
    );
  }

  if (toolId === 'ohms-law') {
    const V = parseFloat(vIn) || 0, I = parseFloat(iIn) || 0, R = parseFloat(rIn) || 0;
    let outV = V, outI = I, outR = R, outP = V * I;
    if (ohmSolve === 'I_P' && R > 0) { outI = V / R; outP = V * outI; }
    else if (ohmSolve === 'R_P' && I > 0) { outR = V / I; outP = V * I; }
    else if (ohmSolve === 'V_P') { outV = I * R; outP = outV * I; }
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'I_P', label: 'Given V & R → Find I, P' },
            { id: 'R_P', label: 'Given V & I → Find R, P' },
            { id: 'V_P', label: 'Given I & R → Find V, P' },
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setOhmSolve(m.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                ohmSolve === m.id ? 'travix-btn-glow' : 'border border-white/15 text-[var(--travix-muted)]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ohmSolve !== 'V_P' && (
            <label className="text-xs space-y-1">
              <span>Voltage (V)</span>
              <input type="number" step="any" value={vIn} onChange={(e) => setVIn(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" />
            </label>
          )}
          {ohmSolve !== 'I_P' && (
            <label className="text-xs space-y-1">
              <span>Current (A)</span>
              <input type="number" step="any" value={iIn} onChange={(e) => setIIn(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" />
            </label>
          )}
          {ohmSolve !== 'R_P' && (
            <label className="text-xs space-y-1">
              <span>Resistance (Ω)</span>
              <input type="number" step="any" value={rIn} onChange={(e) => setRIn(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" />
            </label>
          )}
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <ResultCard label="Voltage" value={`${outV.toFixed(4)} V`} />
          <ResultCard label="Current" value={`${outI.toFixed(4)} A`} />
          <ResultCard label="Resistance" value={`${outR.toFixed(4)} Ω`} />
          <ResultCard label="Power" value={`${outP.toFixed(4)} W`} />
        </div>
      </div>
    );
  }

  if (toolId === 'led-resistor') {
    const Vs = parseFloat(ledVs) || 0, Vf = parseFloat(ledVf) || 0, IfA = (parseFloat(ledIf) || 0) / 1000;
    const R = IfA > 0 ? Math.max(0, (Vs - Vf) / IfA) : 0;
    const P = (Vs - Vf) * IfA;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Supply Vs (V)</span><input type="number" step="any" value={ledVs} onChange={(e) => setLedVs(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>LED Vf (V)</span><input type="number" step="any" value={ledVf} onChange={(e) => setLedVf(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>LED If (mA)</span><input type="number" step="any" value={ledIf} onChange={(e) => setLedIf(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Exact Series Resistor" value={`${R.toFixed(1)} Ω`} sub="Use next higher standard E24 value" />
          <ResultCard label="Resistor Dissipation" value={`${(P * 1000).toFixed(1)} mW`} sub={P > 0.25 ? 'Use ≥ 0.5 W resistor' : '1/4 W resistor is sufficient'} />
        </div>
      </div>
    );
  }

  if (toolId === 'voltage-divider') {
    const Vin = parseFloat(vdVin) || 0, R1 = parseFloat(vdR1) || 0, R2 = parseFloat(vdR2) || 0;
    const sum = R1 + R2;
    const Vout = sum > 0 ? (Vin * R2) / sum : 0;
    const Ima = sum > 0 ? (Vin / sum) * 1000 : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Vin (V)</span><input type="number" step="any" value={vdVin} onChange={(e) => setVdVin(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>R1 Top (Ω)</span><input type="number" step="any" value={vdR1} onChange={(e) => setVdR1(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>R2 Bottom (Ω)</span><input type="number" step="any" value={vdR2} onChange={(e) => setVdR2(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Output Vout" value={`${Vout.toFixed(4)} V`} />
          <ResultCard label="Divider Current" value={`${Ima.toFixed(3)} mA`} />
        </div>
      </div>
    );
  }

  if (toolId === 'rc-time-constant') {
    const R = parseFloat(rcR) || 0, C = (parseFloat(rcCuF) || 0) * 1e-6;
    const tau = R * C;
    const fc = tau > 0 ? 1 / (2 * Math.PI * tau) : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="text-xs space-y-1"><span>Resistance (Ω)</span><input type="number" step="any" value={rcR} onChange={(e) => setRcR(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Capacitance (µF)</span><input type="number" step="any" value={rcCuF} onChange={(e) => setRcCuF(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <ResultCard label="Time Constant (τ)" value={`${(tau * 1000).toFixed(3)} ms`} />
          <ResultCard label="5τ Full Charge" value={`${(5 * tau * 1000).toFixed(2)} ms`} />
          <ResultCard label="-3 dB Cutoff fc" value={`${fc.toFixed(3)} Hz`} />
        </div>
      </div>
    );
  }

  if (toolId === 'battery-life') {
    const cap = parseFloat(batMah) || 0, load = parseFloat(batLoadMa) || 0, eff = (parseFloat(batEff) || 85) / 100;
    const hours = load > 0 ? (cap / load) * eff : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Capacity (mAh)</span><input type="number" value={batMah} onChange={(e) => setBatMah(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Load Current (mA)</span><input type="number" value={batLoadMa} onChange={(e) => setBatLoadMa(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Efficiency (%)</span><input type="number" value={batEff} onChange={(e) => setBatEff(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Estimated Runtime" value={`${hours.toFixed(2)} hours`} />
          <ResultCard label="Runtime (Days)" value={`${(hours / 24).toFixed(2)} days`} />
        </div>
      </div>
    );
  }

  if (toolId === 'inductor-reactance') {
    const f = parseFloat(rlcF) || 0, L = (parseFloat(rlcLmH) || 0) * 1e-3, C = (parseFloat(rlcCuF) || 0) * 1e-6;
    const XL = 2 * Math.PI * f * L;
    const XC = f > 0 && C > 0 ? 1 / (2 * Math.PI * f * C) : 0;
    const f0 = L > 0 && C > 0 ? 1 / (2 * Math.PI * Math.sqrt(L * C)) : 0;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Frequency (Hz)</span><input type="number" step="any" value={rlcF} onChange={(e) => setRlcF(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Inductance (mH)</span><input type="number" step="any" value={rlcLmH} onChange={(e) => setRlcLmH(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Capacitance (µF)</span><input type="number" step="any" value={rlcCuF} onChange={(e) => setRlcCuF(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <ResultCard label="Inductive XL" value={`${XL.toFixed(3)} Ω`} />
          <ResultCard label="Capacitive XC" value={`${XC.toFixed(3)} Ω`} />
          <ResultCard label="Resonant f₀" value={`${f0.toFixed(2)} Hz`} />
        </div>
      </div>
    );
  }

  if (toolId === 'series-parallel') {
    const nums = spList.split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0);
    const series = nums.reduce((a, b) => a + b, 0);
    const invSum = nums.reduce((a, b) => a + 1 / b, 0);
    const parallel = invSum > 0 ? 1 / invSum : 0;
    return (
      <div className="space-y-4">
        <label className="text-xs space-y-1 block">
          <span>Resistor Values in Ω (comma-separated)</span>
          <input type="text" value={spList} onChange={(e) => setSpList(e.target.value)} className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num" />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Series Equivalent" value={`${series.toFixed(3)} Ω`} />
          <ResultCard label="Parallel Equivalent" value={`${parallel.toFixed(3)} Ω`} />
        </div>
      </div>
    );
  }

  if (toolId === 'pcb-trace-width') {
    // IPC-2221 external layer: I = 0.048 * dT^0.44 * A^0.725  => A(mil^2) = (I / (0.048 * dT^0.44))^(1/0.725)
    const I = Math.max(0.01, parseFloat(pcbAmps) || 1);
    const oz = Math.max(0.5, parseFloat(pcbOz) || 1);
    const dT = Math.max(1, parseFloat(pcbTempRise) || 10);
    const areaMil2 = Math.pow(I / (0.048 * Math.pow(dT, 0.44)), 1 / 0.725);
    const thicknessMil = oz * 1.378;
    const widthMil = areaMil2 / thicknessMil;
    const widthMm = widthMil * 0.0254;
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Current (A)</span><input type="number" step="any" value={pcbAmps} onChange={(e) => setPcbAmps(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Copper (oz/ft²)</span><input type="number" step="any" value={pcbOz} onChange={(e) => setPcbOz(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Temp Rise (°C)</span><input type="number" step="any" value={pcbTempRise} onChange={(e) => setPcbTempRise(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <ResultCard label="Required Width (mm)" value={`${widthMm.toFixed(3)} mm`} />
          <ResultCard label="Required Width (mil)" value={`${widthMil.toFixed(1)} mil`} />
        </div>
      </div>
    );
  }

  // 12. decibel-power
  const mw = Math.max(1e-12, parseFloat(dbMw) || 1);
  const dBm = 10 * Math.log10(mw);
  const dBW = dBm - 30;
  return (
    <div className="space-y-4">
      <label className="text-xs space-y-1 block">
        <span>RF / Audio Power (mW)</span>
        <input type="number" step="any" value={dbMw} onChange={(e) => setDbMw(e.target.value)} className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num" />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <ResultCard label="Power in dBm" value={`${dBm.toFixed(3)} dBm`} />
        <ResultCard label="Power in dBW" value={`${dBW.toFixed(3)} dBW`} />
      </div>
    </div>
  );
}
