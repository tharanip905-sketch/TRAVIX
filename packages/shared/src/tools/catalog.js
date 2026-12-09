export const HANDY_TOOLS_CATALOG = [
  // Electrical & Electronics (12)
  { id: 'resistor-color', name: 'Resistor Colour Code', group: 'Electrical & Electronics', description: '4-band & 5-band resistor Ohm & tolerance decoder.' },
  { id: 'capacitor-code', name: 'Capacitor Code Decoder', group: 'Electrical & Electronics', description: 'EIA 3-digit ceramic/film code to pF, nF, µF.' },
  { id: 'wire-gauge', name: 'AWG / SWG Wire Gauge', group: 'Electrical & Electronics', description: 'Diameter (mm/in), cross-section mm² & copper resistance.' },
  { id: 'ohms-law', name: "Ohm's Law & Power", group: 'Electrical & Electronics', description: 'Solve V, I, R, and P from any two inputs.' },
  { id: 'led-resistor', name: 'LED Series Resistor', group: 'Electrical & Electronics', description: 'Calculate exact current-limiting resistor & wattage.' },
  { id: 'voltage-divider', name: 'Voltage Divider', group: 'Electrical & Electronics', description: 'Output voltage & divider current for R1 / R2.' },
  { id: 'rc-time-constant', name: 'RC Filter & Time Constant', group: 'Electrical & Electronics', description: 'Compute τ = RC and -3 dB cutoff frequency.' },
  { id: 'battery-life', name: 'Battery Runtime Estimator', group: 'Electrical & Electronics', description: 'Estimate hours of operation from mAh & load current.' },
  { id: 'inductor-reactance', name: 'RLC Reactance & Resonance', group: 'Electrical & Electronics', description: 'Compute XL, XC, and LC resonant frequency.' },
  { id: 'series-parallel', name: 'Series & Parallel Resistors', group: 'Electrical & Electronics', description: 'Equivalent resistance for comma-separated resistors.' },
  { id: 'pcb-trace-width', name: 'PCB Trace Width (IPC-2221)', group: 'Electrical & Electronics', description: 'Estimate external copper trace width for target current.' },
  { id: 'decibel-power', name: 'Decibel (dBm / mW / dB)', group: 'Electrical & Electronics', description: 'Convert power in mW/W to dBm and voltage/power ratios.' },

  // Sensors, Time & Field Instruments (10)
  { id: 'compass', name: 'Digital Compass', group: 'Sensors & Instruments', description: 'Live device orientation heading & cardinal direction.' },
  { id: 'bubble-level', name: 'Bubble / Spirit Level', group: 'Sensors & Instruments', description: 'Dual-axis pitch & roll tilt angle gauge.' },
  { id: 'protractor', name: 'Digital Protractor', group: 'Sensors & Instruments', description: 'Interactive SVG angle dial with radian & grade readout.' },
  { id: 'screen-ruler', name: 'Calibrated Screen Ruler', group: 'Sensors & Instruments', description: 'Adjustable PPI ruler in millimeters & inches.' },
  { id: 'stopwatch', name: 'Precision Stopwatch', group: 'Sensors & Instruments', description: 'Millisecond timer with lap split recording.' },
  { id: 'countdown-timer', name: 'Countdown Timer', group: 'Sensors & Instruments', description: 'Set custom timer with Web Audio completion chime.' },
  { id: 'timezone-converter', name: 'World Time-Zone Converter', group: 'Sensors & Instruments', description: 'Compare live & scheduled times across global IANA zones.' },
  { id: 'screen-flashlight', name: 'Screen Flashlight & SOS', group: 'Sensors & Instruments', description: 'High-contrast white, red night-vision, and SOS beacon.' },
  { id: 'sound-tone-gen', name: 'Audio Tone Generator', group: 'Sensors & Instruments', description: 'Web Audio sine/square/triangle signal generator (Hz).' },
  { id: 'metronome', name: 'BPM Metronome', group: 'Sensors & Instruments', description: 'Precision tempo click generator (30–240 BPM).' },

  // Science, Chemistry & Engineering (12)
  { id: 'periodic-table', name: 'Periodic Table (118 Elements)', group: 'Science & Engineering', description: 'Searchable reference for all 118 chemical elements.' },
  { id: 'molar-mass', name: 'Chemical Molar Mass', group: 'Science & Engineering', description: 'Parse formulas like H2SO4 or Ca(OH)2 into g/mol.' },
  { id: 'ideal-gas', name: 'Ideal Gas Law (PV = nRT)', group: 'Science & Engineering', description: 'Solve pressure, volume, moles, or Kelvin temperature.' },
  { id: 'ph-poh', name: 'pH / pOH & [H⁺] Solver', group: 'Science & Engineering', description: 'Acidity, alkalinity, and hydrogen ion concentration.' },
  { id: 'reynolds-number', name: 'Reynolds Number & Flow', group: 'Science & Engineering', description: 'Identify laminar, transitional, or turbulent pipe flow.' },
  { id: 'pipe-velocity', name: 'Pipe Flow Velocity', group: 'Science & Engineering', description: 'Water velocity (m/s & ft/s) from flow rate & diameter.' },
  { id: 'beam-deflection', name: 'Beam Deflection Calculator', group: 'Science & Engineering', description: 'Mid-span deflection δ = FL³/(48EI) for point load.' },
  { id: 'gear-ratio', name: 'Gear Ratio & Torque', group: 'Science & Engineering', description: 'Output RPM, ratio, and torque multiplication.' },
  { id: 'belt-length', name: 'Pulley & Belt Length', group: 'Science & Engineering', description: 'Compute belt length from pulley diameters & center dist.' },
  { id: 'wind-chill-heat', name: 'Wind Chill & Heat Index', group: 'Science & Engineering', description: 'NOAA apparent temperature from wind & humidity.' },
  { id: 'dew-point', name: 'Dew Point Calculator', group: 'Science & Engineering', description: 'Magnus formula dew point from temp & RH%.' },
  { id: 'free-fall', name: 'Free-Fall Physics', group: 'Science & Engineering', description: 'Fall time, impact speed & kinetic energy from height.' },

  // Computing, Text & Everyday Utilities (14)
  { id: 'password-generator', name: 'Password Generator', group: 'Computing & Everyday', description: 'Cryptographic random passwords with entropy bits.' },
  { id: 'morse-code', name: 'Morse Code Converter', group: 'Computing & Everyday', description: 'Text ↔ Morse with Web Audio signal playback.' },
  { id: 'base64-url', name: 'Base64 & URL Codec', group: 'Computing & Everyday', description: 'UTF-8 Base64 and URL percent encoding/decoding.' },
  { id: 'hash-checksum', name: 'SHA-256 / SHA-512 Hash', group: 'Computing & Everyday', description: 'Web Crypto SHA-1, SHA-256 & SHA-512 digest generator.' },
  { id: 'color-converter', name: 'HEX / RGB / HSL & Contrast', group: 'Computing & Everyday', description: 'Color space conversion & WCAG contrast ratio check.' },
  { id: 'aspect-ratio', name: 'Aspect Ratio Scaler', group: 'Computing & Everyday', description: 'Simplify resolution ratios & compute scaled dimensions.' },
  { id: 'subnet-cidr', name: 'IPv4 Subnet / CIDR', group: 'Computing & Everyday', description: 'Network, broadcast, mask, and usable host range.' },
  { id: 'json-formatter', name: 'JSON Formatter & Validator', group: 'Computing & Everyday', description: 'Pretty-print, minify, and validate JSON syntax.' },
  { id: 'regex-tester', name: 'Regex Live Tester', group: 'Computing & Everyday', description: 'Test regular expressions with flags and match list.' },
  { id: 'word-counter', name: 'Word & Text Analyzer', group: 'Computing & Everyday', description: 'Count words, characters, sentences & reading time.' },
  { id: 'bmi-bmr', name: 'BMI & BMR Calculator', group: 'Computing & Everyday', description: 'Body Mass Index and Mifflin-St Jeor daily calories.' },
  { id: 'date-diff', name: 'Date Difference & Age', group: 'Computing & Everyday', description: 'Exact years, months, days & hours between two dates.' },
  { id: 'unix-timestamp', name: 'Unix Timestamp Converter', group: 'Computing & Everyday', description: 'Convert epoch seconds/ms to UTC and local ISO dates.' },
  { id: 'random-dice', name: 'RNG, Dice & Coin Flip', group: 'Computing & Everyday', description: 'Cryptographic random integer, coin flip & d4–d20 dice.' },
];

export const TOOL_GROUPS = Array.from(new Set(HANDY_TOOLS_CATALOG.map((t) => t.group)));
