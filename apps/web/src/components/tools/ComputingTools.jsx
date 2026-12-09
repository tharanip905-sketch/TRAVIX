import React, { useState, useEffect, useMemo } from 'react';
import { Volume2, RefreshCw } from 'lucide-react';
import {
  generateSecurePassword,
  textToMorse,
  morseToText,
  hexToRgbAndHsl,
  computeIpv4Cidr,
} from '@travix/shared';

function Box({ label, value }) {
  return (
    <div className="travix-card-gradient rounded-xl p-3.5">
      <div className="text-[11px] text-[var(--travix-muted)]">{label}</div>
      <div className="font-mono-num text-sm sm:text-base font-bold text-[#00D4FF] mt-0.5 break-all">{value}</div>
    </div>
  );
}

export function ComputingToolRenderer({ toolId }) {
  // 1. Password Generator
  const [pwOpts, setPwOpts] = useState({ length: 16, upper: true, lower: true, digits: true, symbols: true });
  const [pwResult, setPwResult] = useState(() => generateSecurePassword({ length: 16 }));

  // 2. Morse code
  const [morseText, setMorseText] = useState('TRAVIX SOS');
  const [morseDir, setMorseDir] = useState('encode');

  // 3. Base64 / URL
  const [codecInput, setCodecInput] = useState('TRAVIX Convert Calculate Navigate');
  const [codecType, setCodecType] = useState('b64_enc');

  // 4. Hash checksum
  const [hashInput, setHashInput] = useState('TRAVIX');
  const [hashes, setHashes] = useState({ sha1: '', sha256: '', sha512: '' });

  // 5. Color converter
  const [hexColor, setHexColor] = useState('#00D4FF');

  // 6. Aspect ratio
  const [arW, setArW] = useState('1920');
  const [arH, setArH] = useState('1080');
  const [arTargetW, setArTargetW] = useState('1280');

  // 7. IPv4 CIDR
  const [cidrIp, setCidrIp] = useState('192.168.1.10');
  const [cidrPrefix, setCidrPrefix] = useState('24');

  // 8. JSON formatter
  const [jsonText, setJsonText] = useState('{"app":"TRAVIX","modules":["units","currency","gps"]}');

  // 9. Regex tester
  const [rxPattern, setRxPattern] = useState('\\b[A-Z]{3}\\b');
  const [rxFlags, setRxFlags] = useState('g');
  const [rxSample, setRxSample] = useState('Convert USD to INR and EUR via TRAVIX');

  // 10. Word counter
  const [wcText, setWcText] = useState('TRAVIX combines 87 unit categories, 145 world currencies, GPS navigation, and calculators.');

  // 11. BMI & BMR
  const [bmiKg, setBmiKg] = useState('70');
  const [bmiCm, setBmiCm] = useState('175');
  const [bmiAge, setBmiAge] = useState('28');
  const [bmiSex, setBmiSex] = useState('male');

  // 12. Date diff
  const [date1, setDate1] = useState('2020-01-01');
  const [date2, setDate2] = useState(() => new Date().toISOString().slice(0, 10));

  // 13. Unix timestamp
  const [epochSec, setEpochSec] = useState(() => Math.floor(Date.now() / 1000).toString());

  // 14. RNG & Dice
  const [rngMin, setRngMin] = useState('1');
  const [rngMax, setRngMax] = useState('100');
  const [rngVal, setRngVal] = useState('42');
  const [diceSides, setDiceSides] = useState(6);
  const [diceRoll, setDiceRoll] = useState('6');
  const [coinResult, setCoinResult] = useState('Heads');

  // Hash computation via Web Crypto
  useEffect(() => {
    if (toolId !== 'hash-checksum') return;
    let active = true;
    async function compute() {
      if (!globalThis.crypto?.subtle) return;
      const enc = new TextEncoder().encode(hashInput);
      const toHex = (buf) => Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
      const [b1, b256, b512] = await Promise.all([
        crypto.subtle.digest('SHA-1', enc),
        crypto.subtle.digest('SHA-256', enc),
        crypto.subtle.digest('SHA-512', enc),
      ]);
      if (active) setHashes({ sha1: toHex(b1), sha256: toHex(b256), sha512: toHex(b512) });
    }
    compute();
    return () => { active = false; };
  }, [toolId, hashInput]);

  if (toolId === 'password-generator') {
    return (
      <div className="space-y-4">
        <div className="travix-card-gradient rounded-2xl p-4 flex items-center justify-between gap-3">
          <span className="font-mono-num text-base sm:text-lg font-bold text-[#00D4FF] break-all">{pwResult.password}</span>
          <button type="button" onClick={() => setPwResult(generateSecurePassword(pwOpts))} className="travix-btn-glow p-2.5 rounded-xl shrink-0" aria-label="Regenerate password">
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span>Length: {pwOpts.length}</span>
          <input type="range" min={8} max={64} value={pwOpts.length} onChange={(e) => { const next = { ...pwOpts, length: Number(e.target.value) }; setPwOpts(next); setPwResult(generateSecurePassword(next)); }} className="flex-1 accent-[#00D4FF]" />
          <span className="font-mono-num text-[#00D4FF]">{pwResult.entropyBits} bits</span>
        </div>
        <div className="flex flex-wrap gap-3 text-xs">
          {[['upper', 'A-Z'], ['lower', 'a-z'], ['digits', '0-9'], ['symbols', '!@#']].map(([k, lbl]) => (
            <label key={k} className="inline-flex items-center gap-1.5 cursor-pointer">
              <input type="checkbox" checked={pwOpts[k]} onChange={(e) => { const next = { ...pwOpts, [k]: e.target.checked }; setPwOpts(next); setPwResult(generateSecurePassword(next)); }} className="accent-[#00D4FF]" />
              {lbl}
            </label>
          ))}
        </div>
      </div>
    );
  }

  if (toolId === 'morse-code') {
    const output = morseDir === 'encode' ? textToMorse(morseText) : morseToText(morseText);
    const playMorseAudio = () => {
      const code = morseDir === 'encode' ? output : morseText;
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        let t = ctx.currentTime + 0.05;
        const unit = 0.07;
        for (const ch of code) {
          if (ch === '.' || ch === '-') {
            const dur = ch === '.' ? unit : unit * 3;
            const osc = ctx.createOscillator();
            osc.frequency.value = 680;
            osc.connect(ctx.destination);
            osc.start(t);
            osc.stop(t + dur);
            t += dur + unit;
          } else if (ch === ' ') {
            t += unit * 2;
          } else if (ch === '/') {
            t += unit * 4;
          }
        }
      } catch {
        // Audio blocked
      }
    };
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <button type="button" onClick={() => setMorseDir('encode')} className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${morseDir === 'encode' ? 'travix-btn-glow' : 'border border-white/15'}`}>Text → Morse</button>
          <button type="button" onClick={() => setMorseDir('decode')} className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${morseDir === 'decode' ? 'travix-btn-glow' : 'border border-white/15'}`}>Morse → Text</button>
          <button type="button" onClick={playMorseAudio} className="px-3 py-1.5 rounded-xl text-xs font-semibold border border-[#00D4FF]/35 text-[#00D4FF] inline-flex items-center gap-1.5"><Volume2 className="h-3.5 w-3.5" /> Play</button>
        </div>
        <textarea rows={2} value={morseText} onChange={(e) => setMorseText(e.target.value)} className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num text-sm" />
        <Box label="Output" value={output || '—'} />
      </div>
    );
  }

  if (toolId === 'base64-url') {
    let out = '';
    try {
      if (codecType === 'b64_enc') out = btoa(unescape(encodeURIComponent(codecInput)));
      else if (codecType === 'b64_dec') out = decodeURIComponent(escape(atob(codecInput.trim())));
      else if (codecType === 'url_enc') out = encodeURIComponent(codecInput);
      else out = decodeURIComponent(codecInput);
    } catch {
      out = 'Invalid encoded input';
    }
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {[['b64_enc', 'Base64 Encode'], ['b64_dec', 'Base64 Decode'], ['url_enc', 'URL Encode'], ['url_dec', 'URL Decode']].map(([id, lbl]) => (
            <button key={id} type="button" onClick={() => setCodecType(id)} className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${codecType === id ? 'travix-btn-glow' : 'border border-white/15'}`}>{lbl}</button>
          ))}
        </div>
        <textarea rows={3} value={codecInput} onChange={(e) => setCodecInput(e.target.value)} className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num text-sm" />
        <Box label="Converted Output" value={out} />
      </div>
    );
  }

  if (toolId === 'hash-checksum') {
    return (
      <div className="space-y-3">
        <textarea rows={2} value={hashInput} onChange={(e) => setHashInput(e.target.value)} placeholder="Enter text to hash..." className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num text-sm" />
        <Box label="SHA-256" value={hashes.sha256 || 'Computing...'} />
        <Box label="SHA-1" value={hashes.sha1 || 'Computing...'} />
        <Box label="SHA-512" value={hashes.sha512 || 'Computing...'} />
      </div>
    );
  }

  if (toolId === 'color-converter') {
    const info = hexToRgbAndHsl(hexColor);
    return (
      <div className="space-y-4">
        <div className="flex gap-3 items-center">
          <input type="color" value={info?.hex || '#00D4FF'} onChange={(e) => setHexColor(e.target.value)} className="h-12 w-16 rounded-xl cursor-pointer bg-transparent" />
          <input type="text" value={hexColor} onChange={(e) => setHexColor(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl travix-input font-mono-num" />
        </div>
        {info && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Box label="RGB" value={`rgb(${info.r}, ${info.g}, ${info.b})`} />
            <Box label="HSL" value={`hsl(${info.h}°, ${info.s}%, ${info.l}%)`} />
            <Box label="WCAG Contrast" value={`vs White ${info.contrastWhite}:1 • vs Black ${info.contrastBlack}:1`} />
          </div>
        )}
      </div>
    );
  }

  if (toolId === 'aspect-ratio') {
    const w = Math.max(1, parseInt(arW, 10) || 1), h = Math.max(1, parseInt(arH, 10) || 1);
    const gcd = (a, b) => (b === 0 ? a : gcd(b, a % b));
    const g = gcd(w, h);
    const scaledH = Math.round(((parseFloat(arTargetW) || 0) * h) / w);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          <label className="text-xs space-y-1"><span>Width</span><input type="number" value={arW} onChange={(e) => setArW(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Height</span><input type="number" value={arH} onChange={(e) => setArH(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Target Width</span><input type="number" value={arTargetW} onChange={(e) => setArTargetW(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Box label="Simplified Ratio" value={`${w / g} : ${h / g}`} />
          <Box label="Scaled Dimensions" value={`${arTargetW} × ${scaledH}`} />
        </div>
      </div>
    );
  }

  if (toolId === 'subnet-cidr') {
    const res = computeIpv4Cidr(cidrIp, cidrPrefix);
    return (
      <div className="space-y-4">
        <div className="flex gap-3">
          <input type="text" value={cidrIp} onChange={(e) => setCidrIp(e.target.value)} placeholder="IPv4" className="flex-1 px-4 py-2.5 rounded-xl travix-input font-mono-num" />
          <input type="number" min={0} max={32} value={cidrPrefix} onChange={(e) => setCidrPrefix(e.target.value)} className="w-24 px-3 py-2.5 rounded-xl travix-input font-mono-num text-center" />
        </div>
        {res.error ? <p className="text-xs text-amber-300">{res.error}</p> : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <Box label="Network Address" value={res.network} />
            <Box label="Broadcast" value={res.broadcast} />
            <Box label="Subnet Mask" value={res.subnetMask} />
            <Box label="Host Range" value={`${res.firstHost} – ${res.lastHost}`} />
            <Box label="Usable Hosts" value={res.usableHosts.toLocaleString()} />
          </div>
        )}
      </div>
    );
  }

  if (toolId === 'json-formatter') {
    let valid = true, err = '';
    try { JSON.parse(jsonText); } catch (e) { valid = false; err = e.message; }
    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <button type="button" onClick={() => valid && setJsonText(JSON.stringify(JSON.parse(jsonText), null, 2))} className="travix-btn-glow px-4 py-1.5 rounded-xl text-xs">Pretty Print</button>
          <button type="button" onClick={() => valid && setJsonText(JSON.stringify(JSON.parse(jsonText)))} className="px-4 py-1.5 rounded-xl text-xs border border-[#00D4FF]/35 text-[#00D4FF]">Minify</button>
          <span className={`text-xs self-center font-semibold ${valid ? 'text-emerald-400' : 'text-amber-400'}`}>{valid ? 'Valid JSON' : err}</span>
        </div>
        <textarea rows={6} value={jsonText} onChange={(e) => setJsonText(e.target.value)} className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num text-xs" />
      </div>
    );
  }

  if (toolId === 'regex-tester') {
    let matches = [], rxErr = '';
    try {
      const re = new RegExp(rxPattern, rxFlags);
      matches = rxSample.match(re) || [];
    } catch (e) { rxErr = e.message; }
    return (
      <div className="space-y-3">
        <div className="flex gap-2">
          <input type="text" value={rxPattern} onChange={(e) => setRxPattern(e.target.value)} className="flex-1 px-3 py-2 rounded-xl travix-input font-mono-num text-sm" placeholder="Pattern" />
          <input type="text" value={rxFlags} onChange={(e) => setRxFlags(e.target.value)} className="w-20 px-3 py-2 rounded-xl travix-input font-mono-num text-sm text-center" placeholder="Flags" />
        </div>
        <textarea rows={3} value={rxSample} onChange={(e) => setRxSample(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input text-sm" />
        {rxErr ? <p className="text-xs text-amber-300">{rxErr}</p> : <Box label={`Matches (${matches.length})`} value={matches.join(', ') || 'No matches'} />}
      </div>
    );
  }

  if (toolId === 'word-counter') {
    const trimmed = wcText.trim();
    const words = trimmed ? trimmed.split(/\s+/).length : 0;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter(Boolean).length : 0;
    return (
      <div className="space-y-4">
        <textarea rows={4} value={wcText} onChange={(e) => setWcText(e.target.value)} className="w-full px-4 py-3 rounded-xl travix-input text-sm" />
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Box label="Words" value={words} />
          <Box label="Characters" value={wcText.length} />
          <Box label="Sentences" value={sentences} />
          <Box label="Read Time" value={`${Math.max(1, Math.ceil(words / 200))} min`} />
        </div>
      </div>
    );
  }

  if (toolId === 'bmi-bmr') {
    const kg = parseFloat(bmiKg) || 0, cm = parseFloat(bmiCm) || 1, age = parseFloat(bmiAge) || 25;
    const bmi = kg / ((cm / 100) ** 2);
    const bmr = 10 * kg + 6.25 * cm - 5 * age + (bmiSex === 'male' ? 5 : -161);
    const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <label className="text-xs space-y-1"><span>Weight (kg)</span><input type="number" value={bmiKg} onChange={(e) => setBmiKg(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Height (cm)</span><input type="number" value={bmiCm} onChange={(e) => setBmiCm(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Age</span><input type="number" value={bmiAge} onChange={(e) => setBmiAge(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input font-mono-num" /></label>
          <label className="text-xs space-y-1"><span>Sex</span><select value={bmiSex} onChange={(e) => setBmiSex(e.target.value)} className="w-full px-3 py-2 rounded-xl travix-input"><option value="male" className="bg-[#071B36]">Male</option><option value="female" className="bg-[#071B36]">Female</option></select></label>
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Box label="BMI" value={`${bmi.toFixed(2)} (${cat})`} />
          <Box label="BMR (Rest)" value={`${Math.round(bmr)} kcal/day`} />
          <Box label="Moderate TDEE" value={`${Math.round(bmr * 1.55)} kcal/day`} />
        </div>
      </div>
    );
  }

  if (toolId === 'date-diff') {
    const d1 = new Date(date1), d2 = new Date(date2);
    const diffMs = Math.abs(d2 - d1);
    const days = Math.floor(diffMs / 86400000);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <input type="date" value={date1} onChange={(e) => setDate1(e.target.value)} className="px-4 py-2.5 rounded-xl travix-input font-mono-num" />
          <input type="date" value={date2} onChange={(e) => setDate2(e.target.value)} className="px-4 py-2.5 rounded-xl travix-input font-mono-num" />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <Box label="Total Days" value={days.toLocaleString()} />
          <Box label="Weeks" value={`${(days / 7).toFixed(1)} wk`} />
          <Box label="Approx. Years" value={`${(days / 365.25).toFixed(2)} yr`} />
        </div>
      </div>
    );
  }

  if (toolId === 'unix-timestamp') {
    const sec = parseInt(epochSec, 10);
    const dateObj = Number.isFinite(sec) ? new Date(sec * 1000) : null;
    return (
      <div className="space-y-4">
        <div className="flex gap-2">
          <input type="number" value={epochSec} onChange={(e) => setEpochSec(e.target.value)} className="flex-1 px-4 py-2.5 rounded-xl travix-input font-mono-num" />
          <button type="button" onClick={() => setEpochSec(Math.floor(Date.now() / 1000).toString())} className="travix-btn-glow px-4 py-2 rounded-xl text-xs">Now</button>
        </div>
        {dateObj && !Number.isNaN(dateObj.getTime()) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Box label="UTC (ISO 8601)" value={dateObj.toISOString()} />
            <Box label="Local Time" value={dateObj.toLocaleString()} />
          </div>
        )}
      </div>
    );
  }

  // 14. random-dice
  const rollRandom = (min, max) => {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return min + (arr[0] % (max - min + 1));
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        <input type="number" value={rngMin} onChange={(e) => setRngMin(e.target.value)} className="w-24 px-3 py-2 rounded-xl travix-input font-mono-num" />
        <span className="text-xs">to</span>
        <input type="number" value={rngMax} onChange={(e) => setRngMax(e.target.value)} className="w-24 px-3 py-2 rounded-xl travix-input font-mono-num" />
        <button type="button" onClick={() => setRngVal(String(rollRandom(Number(rngMin) || 1, Math.max(Number(rngMin) || 1, Number(rngMax) || 100))))} className="travix-btn-glow px-4 py-2 rounded-xl text-xs">
          Generate Number
        </button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <Box label="Random Integer" value={rngVal} />
        <button type="button" onClick={() => setDiceRoll(String(rollRandom(1, diceSides)))} className="travix-card-gradient rounded-xl p-3.5 text-left hover:border-[#00D4FF]">
          <div className="text-[11px] text-[var(--travix-muted)]">Roll d{diceSides}</div>
          <div className="font-mono-num text-lg font-bold text-[#00D4FF]">{diceRoll}</div>
        </button>
        <button type="button" onClick={() => setCoinResult(rollRandom(0, 1) === 0 ? 'Heads' : 'Tails')} className="travix-card-gradient rounded-xl p-3.5 text-left hover:border-[#00D4FF]">
          <div className="text-[11px] text-[var(--travix-muted)]">Flip Coin</div>
          <div className="font-mono-num text-lg font-bold text-[#00D4FF]">{coinResult}</div>
        </button>
      </div>
    </div>
  );
}
