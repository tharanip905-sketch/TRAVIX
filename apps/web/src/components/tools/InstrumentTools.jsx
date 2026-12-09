import React, { useState, useEffect, useRef } from 'react';
import { Compass, Play, Pause, RotateCcw, Flag, Volume2, VolumeX, Sun } from 'lucide-react';
import { bearingToCardinal } from '@travix/shared';

const TIMEZONES = [
  { id: 'Asia/Kolkata', label: 'India (IST, Kolkata)' },
  { id: 'UTC', label: 'UTC (Coordinated Universal Time)' },
  { id: 'America/New_York', label: 'New York (EST/EDT)' },
  { id: 'America/Los_Angeles', label: 'Los Angeles (PST/PDT)' },
  { id: 'Europe/London', label: 'London (GMT/BST)' },
  { id: 'Europe/Berlin', label: 'Berlin (CET/CEST)' },
  { id: 'Asia/Dubai', label: 'Dubai (GST)' },
  { id: 'Asia/Singapore', label: 'Singapore (SGT)' },
  { id: 'Asia/Tokyo', label: 'Tokyo (JST)' },
  { id: 'Australia/Sydney', label: 'Sydney (AEST/AEDT)' },
];

export function InstrumentToolRenderer({ toolId }) {
  // Compass & Bubble Level sensors
  const [heading, setHeading] = useState(null);
  const [tilt, setTilt] = useState({ beta: 0, gamma: 0, active: false });

  // Protractor
  const [angleDeg, setAngleDeg] = useState(45);

  // Screen ruler
  const [ppi, setPpi] = useState(96);

  // Stopwatch
  const [swRunning, setSwRunning] = useState(false);
  const [swElapsedMs, setSwElapsedMs] = useState(0);
  const [laps, setLaps] = useState([]);
  const swLastRef = useRef(0);

  // Countdown timer
  const [cdMinutes, setCdMinutes] = useState('5');
  const [cdSeconds, setCdSeconds] = useState('0');
  const [cdRemainMs, setCdRemainMs] = useState(300000);
  const [cdRunning, setCdRunning] = useState(false);

  // Timezone converter
  const [tzFrom, setTzFrom] = useState('Asia/Kolkata');
  const [tzTo, setTzTo] = useState('America/New_York');
  const [tzDateTime, setTzDateTime] = useState(() => new Date().toISOString().slice(0, 16));

  // Flashlight
  const [flashMode, setFlashMode] = useState('off'); // 'off' | 'white' | 'red' | 'sos'
  const [sosBlink, setSosBlink] = useState(true);

  // Tone Generator
  const [toneHz, setToneHz] = useState(440);
  const [toneWave, setToneWave] = useState('sine');
  const [tonePlaying, setTonePlaying] = useState(false);
  const audioCtxRef = useRef(null);
  const oscRef = useRef(null);

  // Metronome
  const [bpm, setBpm] = useState(120);
  const [metroRunning, setMetroRunning] = useState(false);
  const [beatCount, setBeatCount] = useState(0);

  // Device orientation listener for compass & level
  useEffect(() => {
    if (toolId !== 'compass' && toolId !== 'bubble-level') return;
    const onOrient = (e) => {
      if (typeof e.webkitCompassHeading === 'number') setHeading(e.webkitCompassHeading);
      else if (typeof e.alpha === 'number') setHeading((360 - e.alpha) % 360);
      if (typeof e.beta === 'number' && typeof e.gamma === 'number') {
        setTilt({ beta: e.beta, gamma: e.gamma, active: true });
      }
    };
    window.addEventListener('deviceorientationabsolute', onOrient, true);
    window.addEventListener('deviceorientation', onOrient, true);
    return () => {
      window.removeEventListener('deviceorientationabsolute', onOrient, true);
      window.removeEventListener('deviceorientation', onOrient, true);
    };
  }, [toolId]);

  // Stopwatch loop
  useEffect(() => {
    if (!swRunning) return;
    swLastRef.current = performance.now();
    const id = setInterval(() => {
      const now = performance.now();
      const delta = now - swLastRef.current;
      swLastRef.current = now;
      setSwElapsedMs((prev) => prev + delta);
    }, 33);
    return () => clearInterval(id);
  }, [swRunning]);

  // Countdown loop
  useEffect(() => {
    if (!cdRunning) return;
    const id = setInterval(() => {
      setCdRemainMs((prev) => {
        if (prev <= 100) {
          setCdRunning(false);
          try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = ctx.createOscillator();
            osc.frequency.value = 880;
            osc.connect(ctx.destination);
            osc.start();
            setTimeout(() => { osc.stop(); ctx.close(); }, 600);
          } catch {
            // Audio blocked
          }
          return 0;
        }
        return prev - 100;
      });
    }, 100);
    return () => clearInterval(id);
  }, [cdRunning]);

  // SOS flashlight strobe
  useEffect(() => {
    if (flashMode !== 'sos') return;
    const id = setInterval(() => setSosBlink((b) => !b), 350);
    return () => clearInterval(id);
  }, [flashMode]);

  // Cleanup audio generator on unmount or tool switch
  useEffect(() => {
    return () => {
      try {
        oscRef.current?.stop();
        audioCtxRef.current?.close();
      } catch {
        // Ignore
      }
      setTonePlaying(false);
    };
  }, [toolId]);

  // Metronome loop
  useEffect(() => {
    if (!metroRunning || toolId !== 'metronome') return;
    const intervalMs = 60000 / Math.max(30, Math.min(240, bpm));
    const id = setInterval(() => {
      setBeatCount((c) => c + 1);
      try {
        const ctx = audioCtxRef.current || new (window.AudioContext || window.webkitAudioContext)();
        audioCtxRef.current = ctx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.frequency.value = 1000;
        gain.gain.setValueAtTime(0.25, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.05);
      } catch {
        // Ignore
      }
    }, intervalMs);
    return () => clearInterval(id);
  }, [metroRunning, bpm, toolId]);

  if (toolId === 'compass') {
    const deg = heading ?? 0;
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="relative h-52 w-52 rounded-full border-4 border-[#00D4FF]/50 bg-[#020024]/80 flex items-center justify-center shadow-[0_0_30px_rgba(0,212,255,0.2)]">
          <span className="absolute top-2 text-xs font-bold text-[#00D4FF]">N</span>
          <span className="absolute bottom-2 text-xs font-bold text-[var(--travix-muted)]">S</span>
          <span className="absolute left-3 text-xs font-bold text-[var(--travix-muted)]">W</span>
          <span className="absolute right-3 text-xs font-bold text-[var(--travix-muted)]">E</span>
          <div style={{ transform: `rotate(${deg}deg)` }} className="transition-transform duration-150">
            <Compass className="h-20 w-20 text-[#00D4FF]" />
          </div>
        </div>
        <div className="text-center">
          <div className="font-mono-num text-2xl font-bold text-[#00D4FF]">
            {heading !== null ? `${Math.round(heading)}° ${bearingToCardinal(heading)}` : 'Sensor Idle (0° N)'}
          </div>
          <p className="text-xs text-[var(--travix-muted)] mt-1">
            Uses hardware magnetometer when supported on mobile/tablet browsers.
          </p>
        </div>
      </div>
    );
  }

  if (toolId === 'bubble-level') {
    const xPct = Math.max(-42, Math.min(42, tilt.gamma * 1.2));
    const yPct = Math.max(-42, Math.min(42, tilt.beta * 1.2));
    return (
      <div className="flex flex-col items-center gap-4 py-4">
        <div className="relative h-52 w-52 rounded-full border-2 border-[#00D4FF]/50 bg-[#020024]/80 flex items-center justify-center">
          <div className="h-12 w-12 rounded-full border border-dashed border-[#00D4FF]/50" />
          <div
            className="absolute h-9 w-9 rounded-full bg-[#00D4FF] shadow-[0_0_16px_#00D4FF]"
            style={{ transform: `translate(${xPct}px, ${yPct}px)` }}
          />
        </div>
        <div className="font-mono-num text-sm">
          Pitch: <strong className="text-[#00D4FF]">{tilt.beta.toFixed(1)}°</strong> • Roll:{' '}
          <strong className="text-[#00D4FF]">{tilt.gamma.toFixed(1)}°</strong>
        </div>
        {!tilt.active && (
          <p className="text-xs text-[var(--travix-muted)]">
            Desktop browsers without accelerometer show 0.0° level calibration.
          </p>
        )}
      </div>
    );
  }

  if (toolId === 'protractor') {
    const rad = (angleDeg * Math.PI) / 180;
    const x2 = 120 + 95 * Math.cos(-rad);
    const y2 = 120 + 95 * Math.sin(-rad);
    return (
      <div className="space-y-4">
        <div className="flex justify-center">
          <svg viewBox="0 0 240 150" className="w-full max-w-sm">
            <path d="M 20 120 A 100 100 0 0 1 220 120 Z" fill="rgba(0,212,255,0.08)" stroke="#00D4FF" strokeWidth="2" />
            <line x1="120" y1="120" x2="220" y2="120" stroke="#94B8D0" strokeWidth="2" />
            <line x1="120" y1="120" x2={x2} y2={y2} stroke="#00D4FF" strokeWidth="3" />
            <circle cx="120" cy="120" r="4" fill="#00D4FF" />
          </svg>
        </div>
        <input
          type="range"
          min={0}
          max={180}
          step={0.5}
          value={angleDeg}
          onChange={(e) => setAngleDeg(parseFloat(e.target.value))}
          className="w-full accent-[#00D4FF]"
        />
        <div className="grid grid-cols-3 gap-3 text-center">
          <div className="travix-card-gradient rounded-xl p-3">
            <div className="text-[11px] text-[var(--travix-muted)]">Degrees</div>
            <div className="font-mono-num font-bold text-[#00D4FF]">{angleDeg}°</div>
          </div>
          <div className="travix-card-gradient rounded-xl p-3">
            <div className="text-[11px] text-[var(--travix-muted)]">Radians</div>
            <div className="font-mono-num font-bold text-[#00D4FF]">{rad.toFixed(4)}</div>
          </div>
          <div className="travix-card-gradient rounded-xl p-3">
            <div className="text-[11px] text-[var(--travix-muted)]">Supplement</div>
            <div className="font-mono-num font-bold text-[#00D4FF]">{180 - angleDeg}°</div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'screen-ruler') {
    const pxPerCm = ppi / 2.54;
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <label className="text-xs font-semibold">Calibrate Display PPI: {ppi} PPI</label>
          <input type="range" min={72} max={180} value={ppi} onChange={(e) => setPpi(Number(e.target.value))} className="w-48 accent-[#00D4FF]" />
        </div>
        <div className="overflow-x-auto rounded-xl bg-[#020024]/80 border border-[#00D4FF]/35 p-4">
          <div className="relative h-20 border-t-2 border-[#00D4FF]" style={{ width: `${pxPerCm * 15}px` }}>
            {Array.from({ length: 16 }).map((_, cm) => (
              <div key={cm} className="absolute top-0 flex flex-col items-start" style={{ left: `${cm * pxPerCm}px` }}>
                <div className="h-6 w-[2px] bg-[#00D4FF]" />
                <span className="text-[10px] font-mono-num text-[#00D4FF] mt-1">{cm} cm</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'stopwatch') {
    const mins = Math.floor(swElapsedMs / 60000);
    const secs = Math.floor((swElapsedMs % 60000) / 1000);
    const cs = Math.floor((swElapsedMs % 1000) / 10);
    const fmt = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
    return (
      <div className="space-y-4 text-center">
        <div className="font-mono-num text-4xl sm:text-5xl font-bold text-[#00D4FF] py-4">{fmt}</div>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => setSwRunning((r) => !r)} className="travix-btn-glow px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2">
            {swRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {swRunning ? 'Pause' : 'Start'}
          </button>
          <button type="button" onClick={() => setLaps((l) => [fmt, ...l])} disabled={!swRunning} className="px-4 py-2.5 rounded-xl border border-[#00D4FF]/35 text-xs font-semibold text-[#00D4FF] inline-flex items-center gap-1.5">
            <Flag className="h-3.5 w-3.5" /> Lap
          </button>
          <button type="button" onClick={() => { setSwRunning(false); setSwElapsedMs(0); setLaps([]); }} className="px-4 py-2.5 rounded-xl border border-white/15 text-xs inline-flex items-center gap-1.5">
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
        {laps.length > 0 && (
          <div className="max-h-40 overflow-y-auto space-y-1 text-left">
            {laps.map((l, i) => (
              <div key={i} className="travix-card-gradient rounded-lg px-3 py-1.5 flex justify-between text-xs font-mono-num">
                <span>Lap {laps.length - i}</span>
                <span className="text-[#00D4FF]">{l}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (toolId === 'countdown-timer') {
    const mins = Math.floor(cdRemainMs / 60000);
    const secs = Math.floor((cdRemainMs % 60000) / 1000);
    return (
      <div className="space-y-4 text-center">
        <div className="font-mono-num text-4xl sm:text-5xl font-bold text-[#00D4FF] py-3">
          {String(mins).padStart(2, '0')}:{String(secs).padStart(2, '0')}
        </div>
        <div className="flex justify-center gap-3">
          <input type="number" min={0} value={cdMinutes} onChange={(e) => { setCdMinutes(e.target.value); setCdRemainMs((Number(e.target.value) * 60 + Number(cdSeconds)) * 1000); }} className="w-24 px-3 py-2 rounded-xl travix-input text-center font-mono-num" placeholder="Min" />
          <input type="number" min={0} max={59} value={cdSeconds} onChange={(e) => { setCdSeconds(e.target.value); setCdRemainMs((Number(cdMinutes) * 60 + Number(e.target.value)) * 1000); }} className="w-24 px-3 py-2 rounded-xl travix-input text-center font-mono-num" placeholder="Sec" />
        </div>
        <div className="flex justify-center gap-3">
          <button type="button" onClick={() => setCdRunning((r) => !r)} className="travix-btn-glow px-5 py-2.5 rounded-xl text-sm">
            {cdRunning ? 'Pause' : 'Start Timer'}
          </button>
          <button type="button" onClick={() => { setCdRunning(false); setCdRemainMs((Number(cdMinutes) * 60 + Number(cdSeconds)) * 1000); }} className="px-4 py-2.5 rounded-xl border border-white/15 text-xs">
            Reset
          </button>
        </div>
      </div>
    );
  }

  if (toolId === 'timezone-converter') {
    const dateObj = new Date(tzDateTime || Date.now());
    const fmtInZone = (tz) =>
      new Intl.DateTimeFormat('en-US', {
        timeZone: tz,
        dateStyle: 'medium',
        timeStyle: 'medium',
      }).format(dateObj);
    return (
      <div className="space-y-4">
        <input type="datetime-local" value={tzDateTime} onChange={(e) => setTzDateTime(e.target.value)} className="w-full px-4 py-2.5 rounded-xl travix-input font-mono-num text-sm" />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-2">
            <select value={tzFrom} onChange={(e) => setTzFrom(e.target.value)} className="w-full px-3 py-2 rounded-xl text-xs travix-input">
              {TIMEZONES.map((z) => <option key={z.id} value={z.id} className="bg-[#071B36]">{z.label}</option>)}
            </select>
            <div className="travix-card-gradient rounded-xl p-3 font-mono-num text-sm text-[#00D4FF]">{fmtInZone(tzFrom)}</div>
          </div>
          <div className="space-y-2">
            <select value={tzTo} onChange={(e) => setTzTo(e.target.value)} className="w-full px-3 py-2 rounded-xl text-xs travix-input">
              {TIMEZONES.map((z) => <option key={z.id} value={z.id} className="bg-[#071B36]">{z.label}</option>)}
            </select>
            <div className="travix-card-gradient rounded-xl p-3 font-mono-num text-sm text-[#00D4FF]">{fmtInZone(tzTo)}</div>
          </div>
        </div>
      </div>
    );
  }

  if (toolId === 'screen-flashlight') {
    const bg =
      flashMode === 'white'
        ? '#FFFFFF'
        : flashMode === 'red'
        ? '#DC2626'
        : flashMode === 'sos'
        ? sosBlink
          ? '#FFFFFF'
          : '#020024'
        : '#071B36';
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          {['off', 'white', 'red', 'sos'].map((m) => (
            <button key={m} type="button" onClick={() => setFlashMode(m)} className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase ${flashMode === m ? 'travix-btn-glow' : 'border border-white/15'}`}>
              {m === 'off' ? 'Off' : m === 'sos' ? 'SOS Strobe' : `${m} Light`}
            </button>
          ))}
        </div>
        <div
          className="h-52 rounded-2xl border border-[#00D4FF]/35 flex items-center justify-center transition-colors"
          style={{ backgroundColor: bg }}
        >
          <Sun className={`h-12 w-12 ${flashMode === 'white' || (flashMode === 'sos' && sosBlink) ? 'text-slate-900' : 'text-[#00D4FF]'}`} />
        </div>
      </div>
    );
  }

  if (toolId === 'sound-tone-gen') {
    const toggleTone = () => {
      if (tonePlaying) {
        oscRef.current?.stop();
        audioCtxRef.current?.close();
        setTonePlaying(false);
        return;
      }
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = toneWave;
      osc.frequency.value = toneHz;
      gain.gain.value = 0.15;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      oscRef.current = osc;
      setTonePlaying(true);
    };
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="font-mono-num text-2xl font-bold text-[#00D4FF]">{toneHz} Hz</span>
          <select value={toneWave} onChange={(e) => { setToneWave(e.target.value); if (oscRef.current) oscRef.current.type = e.target.value; }} className="px-3 py-2 rounded-xl text-xs travix-input">
            {['sine', 'square', 'triangle', 'sawtooth'].map((w) => <option key={w} value={w} className="bg-[#071B36]">{w}</option>)}
          </select>
        </div>
        <input type="range" min={50} max={2000} value={toneHz} onChange={(e) => { const v = Number(e.target.value); setToneHz(v); if (oscRef.current) oscRef.current.frequency.value = v; }} className="w-full accent-[#00D4FF]" />
        <button type="button" onClick={toggleTone} className="travix-btn-glow px-5 py-2.5 rounded-xl text-sm inline-flex items-center gap-2">
          {tonePlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />} {tonePlaying ? 'Stop Tone' : 'Play Tone'}
        </button>
      </div>
    );
  }

  // 10. metronome
  return (
    <div className="space-y-4 text-center">
      <div className="font-mono-num text-4xl font-bold text-[#00D4FF]">{bpm} BPM</div>
      <input type="range" min={30} max={240} value={bpm} onChange={(e) => setBpm(Number(e.target.value))} className="w-full accent-[#00D4FF]" />
      <div className="flex justify-center items-center gap-4">
        <button type="button" onClick={() => setMetroRunning((r) => !r)} className="travix-btn-glow px-6 py-2.5 rounded-xl text-sm">
          {metroRunning ? 'Stop Metronome' : 'Start Metronome'}
        </button>
        <span className="font-mono-num text-xs text-[var(--travix-muted)]">Beat #{beatCount}</span>
      </div>
    </div>
  );
}
