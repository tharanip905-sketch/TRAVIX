export const SCIENCE_MEDICAL_COOKING_CATEGORIES = [
  {
    id: 'blood-glucose',
    name: 'Medical: Blood Glucose',
    group: 'Medical & Health',
    description: 'Glycemic concentration between US (mg/dL) and SI (mmol/L) labs.',
    baseUnit: 'mmolL',
    units: [
      { id: 'mmolL', name: 'Millimole per Liter', symbol: 'mmol/L', factor: 1, info: 'SI diabetes standard (fasting normal ~3.9–5.5 mmol/L).' },
      { id: 'mgdL', name: 'Milligram per Deciliter', symbol: 'mg/dL', factor: 1 / 18.0182, info: '1 mmol/L = 18.0182 mg/dL (glucose MW 180.16).' },
      { id: 'gL', name: 'Gram per Liter', symbol: 'g/L', factor: 100 / 18.0182, info: '1 g/L = 100 mg/dL.' },
    ],
  },
  {
    id: 'cholesterol',
    name: 'Medical: Cholesterol & Lipids',
    group: 'Medical & Health',
    description: 'Total, LDL, and HDL cholesterol concentration.',
    baseUnit: 'mmolL_c',
    units: [
      { id: 'mmolL_c', name: 'Millimole per Liter', symbol: 'mmol/L', factor: 1, info: 'SI lipid panel unit.' },
      { id: 'mgdL_c', name: 'Milligram per Deciliter', symbol: 'mg/dL', factor: 1 / 38.665, info: '1 mmol/L = 38.665 mg/dL (cholesterol MW 386.65).' },
    ],
  },
  {
    id: 'blood-pressure',
    name: 'Medical: Blood & Airway Pressure',
    group: 'Medical & Health',
    description: 'Clinical sphygmomanometer and respiratory pressure units.',
    baseUnit: 'mmHg_bp',
    units: [
      { id: 'mmHg_bp', name: 'mmHg (Torr)', symbol: 'mmHg', factor: 1, info: 'Standard arterial blood pressure unit.' },
      { id: 'kPa_bp', name: 'Kilopascal', symbol: 'kPa', factor: 7.500616827, info: '1 kPa ≈ 7.501 mmHg.' },
      { id: 'cmH2O_bp', name: 'Centimeter of Water', symbol: 'cmH₂O', factor: 0.73555924, info: 'CPAP / ventilator pressure.' },
      { id: 'psi_bp', name: 'PSI', symbol: 'psi', factor: 51.71493257, info: '1 psi ≈ 51.715 mmHg.' },
    ],
  },
  {
    id: 'hemoglobin',
    name: 'Medical: Hemoglobin',
    group: 'Medical & Health',
    description: 'Blood hemoglobin mass and molar concentration.',
    baseUnit: 'gL_hb',
    units: [
      { id: 'gdL_hb', name: 'Gram per Deciliter', symbol: 'g/dL', factor: 10, info: 'Adult normal ~12–17 g/dL.' },
      { id: 'gL_hb', name: 'Gram per Liter', symbol: 'g/L', factor: 1, info: '1 g/dL = 10 g/L.' },
      { id: 'mmolL_hb', name: 'Millimole per Liter (Fe monomer)', symbol: 'mmol/L', factor: 16.1145, info: '1 mmol/L = 1.61145 g/dL.' },
    ],
  },
  {
    id: 'creatinine',
    name: 'Medical: Serum Creatinine',
    group: 'Medical & Health',
    description: 'Renal function lab values between mg/dL and µmol/L.',
    baseUnit: 'umolL_cr',
    units: [
      { id: 'umolL_cr', name: 'Micromole per Liter', symbol: 'µmol/L', factor: 1, info: 'SI renal panel unit.' },
      { id: 'mgdL_cr', name: 'Milligram per Deciliter', symbol: 'mg/dL', factor: 88.402, info: '1 mg/dL = 88.402 µmol/L (MW 113.12).' },
    ],
  },
  {
    id: 'radiation-dose',
    name: 'Medical: Absorbed Radiation Dose',
    group: 'Nuclear & Radiation',
    description: 'Energy deposited per unit mass by ionizing radiation.',
    baseUnit: 'Gy',
    units: [
      { id: 'Gy', name: 'Gray', symbol: 'Gy', factor: 1, info: '1 Joule per kilogram.' },
      { id: 'mGy', name: 'Milligray', symbol: 'mGy', factor: 1e-3, info: 'CT / X-ray dose scale.' },
      { id: 'uGy', name: 'Microgray', symbol: 'µGy', factor: 1e-6, info: '10⁻⁶ Gray.' },
      { id: 'rad_dose', name: 'Rad', symbol: 'rad', factor: 0.01, info: '100 rad = 1 Gray.' },
    ],
  },
  {
    id: 'equivalent-dose',
    name: 'Medical: Equivalent Radiation Dose',
    group: 'Nuclear & Radiation',
    description: 'Biological effective radiation dose.',
    baseUnit: 'Sv',
    units: [
      { id: 'Sv', name: 'Sievert', symbol: 'Sv', factor: 1, info: 'SI dose equivalent.' },
      { id: 'mSv', name: 'Millisievert', symbol: 'mSv', factor: 1e-3, info: 'Annual background is ~2.4 mSv.' },
      { id: 'uSv', name: 'Microsievert', symbol: 'µSv', factor: 1e-6, info: 'Dental X-ray ~5 µSv.' },
      { id: 'rem', name: 'Rem', symbol: 'rem', factor: 0.01, info: '100 rem = 1 Sievert.' },
      { id: 'mrem', name: 'Millirem', symbol: 'mrem', factor: 1e-5, info: '10 µSv.' },
    ],
  },
  {
    id: 'radioactivity',
    name: 'Nuclear: Radioactivity',
    group: 'Nuclear & Radiation',
    description: 'Nuclear decays per second.',
    baseUnit: 'Bq',
    units: [
      { id: 'Bq', name: 'Becquerel', symbol: 'Bq', factor: 1, info: '1 decay per second.' },
      { id: 'kBq', name: 'Kilobecquerel', symbol: 'kBq', factor: 1e3, info: '1,000 decays/s.' },
      { id: 'MBq', name: 'Megabecquerel', symbol: 'MBq', factor: 1e6, info: '10⁶ decays/s.' },
      { id: 'GBq', name: 'Gigabecquerel', symbol: 'GBq', factor: 1e9, info: '10⁹ decays/s.' },
      { id: 'Ci', name: 'Curie', symbol: 'Ci', factor: 3.7e10, info: '3.7 × 10¹⁰ Bq.' },
      { id: 'mCi', name: 'Millicurie', symbol: 'mCi', factor: 3.7e7, info: 'Nuclear medicine tracer dose.' },
      { id: 'uCi', name: 'Microcurie', symbol: 'µCi', factor: 3.7e4, info: '37,000 Bq.' },
    ],
  },
  {
    id: 'cooking-volume',
    name: 'Cooking: Spoons & Cups',
    group: 'Cooking & Culinary',
    description: 'Kitchen liquid and dry volume measures (US, Metric, Drops).',
    baseUnit: 'mL_ck',
    units: [
      { id: 'mL_ck', name: 'Milliliter', symbol: 'mL', factor: 1, info: 'Metric culinary liquid unit.' },
      { id: 'L_ck', name: 'Liter', symbol: 'L', factor: 1000, info: '1,000 mL.' },
      { id: 'tsp_us', name: 'Teaspoon (US)', symbol: 'tsp', factor: 4.92892159375, info: '1/3 tablespoon (~4.93 mL).' },
      { id: 'tbsp_us', name: 'Tablespoon (US)', symbol: 'tbsp', factor: 14.78676478125, info: '3 teaspoons (~14.79 mL).' },
      { id: 'floz_ck', name: 'Fluid Ounce (US)', symbol: 'fl oz', factor: 29.5735295625, info: '2 tablespoons.' },
      { id: 'cup_us_ck', name: 'Cup (US Customary)', symbol: 'cup (US)', factor: 236.5882365, info: '8 US fluid ounces (~236.59 mL).' },
      { id: 'cup_metric', name: 'Cup (Metric)', symbol: 'cup (Metric)', factor: 250, info: '250 mL.' },
      { id: 'pt_ck', name: 'Pint (US)', symbol: 'pt', factor: 473.176473, info: '2 US cups.' },
      { id: 'qt_ck', name: 'Quart (US)', symbol: 'qt', factor: 946.352946, info: '4 US cups.' },
      { id: 'drop', name: 'Drop (Metric)', symbol: 'drop', factor: 0.05, info: 'Standard 0.05 mL drop.' },
    ],
  },
  {
    id: 'cooking-weight',
    name: 'Cooking: Kitchen Weight',
    group: 'Cooking & Culinary',
    description: 'Baking weights including butter sticks, grams, ounces, and pounds.',
    baseUnit: 'g_ck',
    units: [
      { id: 'g_ck', name: 'Gram', symbol: 'g', factor: 1, info: 'Precision baking weight.' },
      { id: 'kg_ck', name: 'Kilogram', symbol: 'kg', factor: 1000, info: '1,000 grams.' },
      { id: 'oz_ck', name: 'Ounce', symbol: 'oz', factor: 28.349523125, info: '1/16 pound.' },
      { id: 'lb_ck', name: 'Pound', symbol: 'lb', factor: 453.59237, info: '16 ounces.' },
      { id: 'stick_butter', name: 'US Stick of Butter', symbol: 'stick', factor: 113.3980925, info: '1/4 lb (4 oz ≈ 113.4 g).' },
    ],
  },
  {
    id: 'baking-yeast',
    name: 'Cooking: Baking Yeast',
    group: 'Cooking & Culinary',
    description: 'Convert between fresh cake yeast, active dry, and instant yeast.',
    baseUnit: 'fresh_yeast_g',
    units: [
      { id: 'fresh_yeast_g', name: 'Fresh / Cake Yeast', symbol: 'g (fresh)', factor: 1, info: 'Base compressed baker’s yeast.' },
      { id: 'active_dry_g', name: 'Active Dry Yeast', symbol: 'g (active dry)', factor: 2.5, info: '1 g active dry = 2.5 g fresh yeast.' },
      { id: 'instant_yeast_g', name: 'Instant / Rapid-Rise Yeast', symbol: 'g (instant)', factor: 3, info: '1 g instant ≈ 3 g fresh yeast.' },
    ],
  },
  {
    id: 'oven-temperature',
    name: 'Cooking: Oven & Gas Mark',
    group: 'Cooking & Culinary',
    description: 'Oven dials across Celsius, Fahrenheit, and UK Gas Mark.',
    baseUnit: 'C_oven',
    kind: 'custom',
    units: [
      { id: 'C_oven', name: 'Oven Celsius', symbol: '°C', info: 'Standard fan/conventional °C.' },
      { id: 'F_oven', name: 'Oven Fahrenheit', symbol: '°F', info: 'US oven dial °F.' },
      { id: 'GasMark', name: 'UK Gas Mark', symbol: 'Gas Mark', info: 'Gas Mark 1 = 135 °C; +14 °C per mark (~25 °F step).' },
    ],
    convert(val, from, to) {
      let c = val;
      if (from === 'F_oven') c = (val - 32) * (5 / 9);
      else if (from === 'GasMark') c = 121 + val * 14;

      let out = c;
      if (to === 'F_oven') out = c * (9 / 5) + 32;
      else if (to === 'GasMark') out = (c - 121) / 14;

      return {
        value: out,
        formula:
          from === 'GasMark' || to === 'GasMark'
            ? '°C ≈ 121 + (14 × Gas Mark)'
            : '°F = (°C × 9/5) + 32',
      };
    },
  },
  {
    id: 'molar-concentration',
    name: 'Chemistry: Molarity',
    group: 'Chemistry & Biology',
    description: 'Moles of solute per unit solution volume.',
    baseUnit: 'molL',
    units: [
      { id: 'molL', name: 'Molar (mol/L)', symbol: 'M', factor: 1, info: '1 mole per liter.' },
      { id: 'mmolL_m', name: 'Millimolar', symbol: 'mM', factor: 1e-3, info: '10⁻³ mol/L.' },
      { id: 'umolL_m', name: 'Micromolar', symbol: 'µM', factor: 1e-6, info: '10⁻⁶ mol/L.' },
      { id: 'nmolL_m', name: 'Nanomolar', symbol: 'nM', factor: 1e-9, info: '10⁻⁹ mol/L.' },
      { id: 'molm3', name: 'Mole per m³', symbol: 'mol/m³', factor: 1e-3, info: 'SI concentration (1 mM).' },
    ],
  },
  {
    id: 'molality',
    name: 'Chemistry: Molality',
    group: 'Chemistry & Biology',
    description: 'Moles of solute per kilogram of solvent.',
    baseUnit: 'molkg',
    units: [
      { id: 'molkg', name: 'Molal (mol/kg)', symbol: 'mol/kg', factor: 1, info: 'Temperature-independent concentration.' },
      { id: 'mmolkg', name: 'Millimolal', symbol: 'mmol/kg', factor: 1e-3, info: 'Osmolality range.' },
      { id: 'umolkg', name: 'Micromolal', symbol: 'µmol/kg', factor: 1e-6, info: 'Trace solute molality.' },
    ],
  },
  {
    id: 'amount-of-substance',
    name: 'Chemistry: Amount of Substance',
    group: 'Chemistry & Biology',
    description: 'Chemical quantity in moles.',
    baseUnit: 'mol',
    units: [
      { id: 'mol', name: 'Mole', symbol: 'mol', factor: 1, info: '6.02214076×10²³ elementary entities.' },
      { id: 'mmol', name: 'Millimole', symbol: 'mmol', factor: 1e-3, info: '0.001 mol.' },
      { id: 'umol', name: 'Micromole', symbol: 'µmol', factor: 1e-6, info: '10⁻⁶ mol.' },
      { id: 'nmol', name: 'Nanomole', symbol: 'nmol', factor: 1e-9, info: '10⁻⁹ mol.' },
      { id: 'kmol', name: 'Kilomole', symbol: 'kmol', factor: 1000, info: 'Chemical engineering mole.' },
      { id: 'lbmol', name: 'Pound-mole', symbol: 'lbmol', factor: 453.59237, info: '453.59237 mol.' },
    ],
  },
  {
    id: 'catalytic-activity',
    name: 'Biochemistry: Enzyme Activity',
    group: 'Chemistry & Biology',
    description: 'Catalytic conversion rate (Katal and Enzyme Units).',
    baseUnit: 'kat',
    units: [
      { id: 'kat', name: 'Katal', symbol: 'kat', factor: 1, info: '1 mole substrate converted per second.' },
      { id: 'mkat', name: 'Millikatal', symbol: 'mkat', factor: 1e-3, info: '10⁻³ kat.' },
      { id: 'ukat', name: 'Microkatal', symbol: 'µkat', factor: 1e-6, info: '10⁻⁶ kat.' },
      { id: 'nkat', name: 'Nanokatal', symbol: 'nkat', factor: 1e-9, info: '10⁻⁹ kat.' },
      { id: 'U_enz', name: 'Enzyme Unit (U)', symbol: 'U', factor: 1e-6 / 60, info: '1 µmol/min ≈ 16.667 nkat.' },
    ],
  },
  {
    id: 'astronomical-distance',
    name: 'Astronomy: Cosmic Distance',
    group: 'Space & Navigation',
    description: 'Planetary, stellar, and extragalactic distances.',
    baseUnit: 'AU_ast',
    units: [
      { id: 'AU_ast', name: 'Astronomical Unit', symbol: 'AU', factor: 1, info: '149,597,870.7 km.' },
      { id: 'LD', name: 'Lunar Distance', symbol: 'LD', factor: 384400 / 149597870.7, info: 'Mean Earth–Moon distance (~384,400 km).' },
      { id: 'ly_ast', name: 'Light-Year', symbol: 'ly', factor: 63241.077084, info: 'Distance light travels in 1 Julian year.' },
      { id: 'pc', name: 'Parsec', symbol: 'pc', factor: 206264.806247, info: '3.26156 light-years.' },
      { id: 'kpc', name: 'Kiloparsec', symbol: 'kpc', factor: 206264806.247, info: 'Galactic structure scale.' },
      { id: 'Mpc', name: 'Megaparsec', symbol: 'Mpc', factor: 206264806247, info: 'Intergalactic scale.' },
    ],
  },
  {
    id: 'number-base',
    name: 'Computing: Number Base / Radix',
    group: 'Computing & Digital',
    description: 'Convert integers between Decimal, Binary, Octal, and Hexadecimal.',
    baseUnit: 'dec',
    kind: 'radix',
    units: [
      { id: 'dec', name: 'Decimal (Base 10)', symbol: 'DEC', radix: 10, info: 'Standard base-10 integer.' },
      { id: 'bin', name: 'Binary (Base 2)', symbol: 'BIN', radix: 2, info: 'Bits 0 and 1.' },
      { id: 'oct', name: 'Octal (Base 8)', symbol: 'OCT', radix: 8, info: 'Digits 0–7 (Unix permissions).' },
      { id: 'hex', name: 'Hexadecimal (Base 16)', symbol: 'HEX', radix: 16, info: '0–9 and A–F (memory & colors).' },
    ],
    convertText(rawText, from, to) {
      const radixMap = { dec: 10, bin: 2, oct: 8, hex: 16 };
      const clean = String(rawText).trim().replace(/^0[xXbBoO]/, '');
      if (!clean) return { text: '0', formula: 'Empty input' };
      const validators = {
        dec: /^-?\d+$/,
        bin: /^-?[01]+$/,
        oct: /^-?[0-7]+$/,
        hex: /^-?[0-9a-fA-F]+$/,
      };
      if (!validators[from].test(clean)) {
        return { text: 'Invalid digits for base', error: true, formula: `Expected base-${radixMap[from]} digits` };
      }
      const num = parseInt(clean, radixMap[from]);
      if (!Number.isSafeInteger(num)) {
        return { text: 'Out of safe integer range', error: true, formula: 'Use integer within ±2⁵³−1' };
      }
      const out = num.toString(radixMap[to]).toUpperCase();
      return {
        text: out,
        value: num,
        formula: `Base ${radixMap[from]} → Decimal (${num}) → Base ${radixMap[to]}`,
      };
    },
  },
  {
    id: 'nav-grade-bearing',
    name: 'Navigation: Slope & Grade',
    group: 'Space & Navigation',
    description: 'Terrain gradient between percent grade, degrees, and per-mille.',
    baseUnit: 'pct_g',
    kind: 'custom',
    units: [
      { id: 'pct_g', name: 'Percent Grade', symbol: '%', info: '100 × tan(θ).' },
      { id: 'deg_g', name: 'Slope Angle (Degrees)', symbol: '°', info: 'arctan(grade / 100).' },
      { id: 'permille_g', name: 'Per Mille (‰)', symbol: '‰', info: '1,000 × tan(θ).' },
      { id: 'mrad_g', name: 'Milliradian (approx)', symbol: 'mrad', info: '1,000 × rad.' },
    ],
    convert(val, from, to) {
      // Convert to angle in radians first
      let rad = 0;
      if (from === 'pct_g') rad = Math.atan(val / 100);
      else if (from === 'deg_g') rad = (val * Math.PI) / 180;
      else if (from === 'permille_g') rad = Math.atan(val / 1000);
      else if (from === 'mrad_g') rad = val / 1000;

      let out = rad;
      if (to === 'pct_g') out = Math.tan(rad) * 100;
      else if (to === 'deg_g') out = (rad * 180) / Math.PI;
      else if (to === 'permille_g') out = Math.tan(rad) * 1000;
      else if (to === 'mrad_g') out = rad * 1000;

      return { value: out, formula: 'Grade (%) = 100 × tan(θ)' };
    },
  },
];
