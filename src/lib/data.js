// ── Sighting Types ─────────────────────────
export const TYPES = {
  vehicle: { icon: '🚐', label: 'Vehicle', labelEs: 'Vehículo', color: '#FBBF24', bg: '#FBBF2415' },
  foot:    { icon: '🚶', label: 'On Foot', labelEs: 'A Pie',    color: '#60A5FA', bg: '#60A5FA15' },
  raid:    { icon: '🚨', label: 'Raid',    labelEs: 'Redada',   color: '#F87171', bg: '#F8717115' },
  checkpoint: { icon: '🛑', label: 'Checkpoint', labelEs: 'Retén', color: '#FB923C', bg: '#FB923C15' },
};

// ── Demo Sightings (Atlanta metro) ─────────
export const DEMO_SIGHTINGS = [
  {
    id: 's1', type: 'vehicle', lat: 33.8651, lng: -84.2916,
    location: 'Buford Hwy & Clairmont Rd',
    description: 'Unmarked white van with 3 agents in tactical vests near the shopping plaza. Appeared to be conducting document checks on foot traffic.',
    time: Date.now() - 900000, verified: 4, flagged: 0,
    comments: [
      { id: 'c1', text: 'Still there, moved to the south parking lot', time: Date.now() - 400000 },
      { id: 'c2', text: 'Looks like they are wrapping up, loading equipment', time: Date.now() - 120000 },
    ],
  },
  {
    id: 's2', type: 'foot', lat: 33.8868, lng: -84.3108,
    location: 'Plaza Fiesta Mall',
    description: '2 plainclothes officers near main entrance asking for documents. Store security not involved. Officers wearing black polos with badges on belt.',
    time: Date.now() - 5400000, verified: 11, flagged: 1,
    comments: [
      { id: 'c3', text: 'Left around 2pm heading east on Buford Hwy', time: Date.now() - 3600000 },
    ],
  },
  {
    id: 's3', type: 'raid', lat: 33.8984, lng: -84.2789,
    location: 'Jimmy Carter Blvd & I-85',
    description: 'Multiple marked and unmarked vehicles at apartment complex near highway exit. At least 6 agents observed. Residents alerting neighbors.',
    time: Date.now() - 10800000, verified: 28, flagged: 0,
    comments: [
      { id: 'c4', text: 'Legal aid has been notified — GLAHR dispatching observers', time: Date.now() - 9000000 },
      { id: 'c5', text: 'Agents departed approximately 1hr after arrival', time: Date.now() - 7200000 },
    ],
  },
  {
    id: 's4', type: 'checkpoint', lat: 33.8447, lng: -84.3456,
    location: 'Chamblee Tucker Rd near MARTA',
    description: 'Roadblock-style checkpoint with portable barriers. Officers checking IDs of drivers. 2 marked SUVs and 1 unmarked sedan.',
    time: Date.now() - 18000000, verified: 17, flagged: 2,
    comments: [],
  },
  {
    id: 's5', type: 'vehicle', lat: 33.8541, lng: -84.3367,
    location: 'Chamblee Downtown',
    description: 'Black SUV with government plates parked on Peachtree Rd. Agent inside appeared to be monitoring foot traffic.',
    time: Date.now() - 43200000, verified: 6, flagged: 0,
    comments: [
      { id: 'c7', text: 'Vehicle left after approximately 2 hours', time: Date.now() - 36000000 },
    ],
  },
  {
    id: 's6', type: 'foot', lat: 33.9312, lng: -84.3419,
    location: 'Doraville Farmers Market Area',
    description: 'Agent in plainclothes photographing license plates in parking lot. Wearing earpiece. Second person in nearby silver sedan.',
    time: Date.now() - 72000000, verified: 9, flagged: 1,
    comments: [],
  },
];

// ── Community Board Demo ───────────────────
export const DEMO_POSTS = [
  { id: 'p1', text: 'Know Your Rights workshop this Saturday 10am — hosted by GLAHR. Free, confidential, families welcome. Spanish & English.', time: Date.now() - 86400000, likes: 34, category: 'event' },
  { id: 'p2', text: 'REMINDER: You do NOT have to open your door without a judicial warrant signed by a JUDGE. An ICE administrative warrant (Form I-200) does NOT give them the right to enter.', time: Date.now() - 172800000, likes: 112, category: 'rights' },
  { id: 'p3', text: 'Free legal consultations available through the Georgia Asylum & Immigration Network (GAIN). Call their hotline M-F 9am-5pm.', time: Date.now() - 259200000, likes: 67, category: 'resource' },
  { id: 'p4', text: 'If you witness an enforcement action: observe from a safe distance, note badge numbers, vehicle plates, time, and location. Do not interfere. Your safety comes first.', time: Date.now() - 345600000, likes: 89, category: 'safety' },
  { id: 'p5', text: 'Family preparedness plan template available in Resources. Make sure every family member knows emergency contacts.', time: Date.now() - 432000000, likes: 45, category: 'resource' },
];

// ── Know Your Rights ───────────────────────
export const RIGHTS_EN = [
  { title: 'You can remain silent', body: 'You do not have to answer questions about where you were born, your immigration status, or your citizenship. Say: "I choose to remain silent."' },
  { title: 'You can refuse entry', body: 'You do not have to open your door unless agents have a judicial warrant signed by a judge. An ICE administrative warrant (Form I-200) is NOT enough. Ask them to slide it under the door.' },
  { title: 'You can refuse searches', body: 'You have the right to refuse a search of yourself, your belongings, your car, or your home. Say: "I do not consent to a search."' },
  { title: 'You have the right to a lawyer', body: 'You have the right to speak with an attorney before answering any questions. Say: "I want to speak to a lawyer." Do not sign any documents without legal counsel.' },
  { title: 'Do not sign anything', body: 'Never sign documents from ICE without consulting a lawyer first. Signing certain forms can waive your right to a hearing before a judge.' },
  { title: 'Do not run or resist', body: 'Stay calm. Do not run, argue, resist, or obstruct officers. This can be used against you and may result in additional charges.' },
  { title: 'Document everything', body: 'If safe to do so, note badge numbers, vehicle plates, number of agents, time, and location. This information can be critical for legal defense.' },
];

export const RIGHTS_ES = [
  { title: 'Puede guardar silencio', body: 'No tiene que responder preguntas sobre dónde nació, su estatus migratorio o su ciudadanía. Diga: "Elijo guardar silencio."' },
  { title: 'Puede negar la entrada', body: 'No tiene que abrir la puerta a menos que los agentes tengan una orden judicial firmada por un juez. Una orden administrativa de ICE (Formulario I-200) NO es suficiente.' },
  { title: 'Puede negar registros', body: 'Tiene derecho a negar un registro de su persona, sus pertenencias, su auto o su hogar. Diga: "No doy mi consentimiento para un registro."' },
  { title: 'Tiene derecho a un abogado', body: 'Tiene derecho a hablar con un abogado antes de responder cualquier pregunta. Diga: "Quiero hablar con un abogado."' },
  { title: 'No firme nada', body: 'Nunca firme documentos de ICE sin consultar primero con un abogado. Firmar ciertos formularios puede renunciar a su derecho a una audiencia ante un juez.' },
  { title: 'No corra ni resista', body: 'Mantenga la calma. No corra, discuta, resista ni obstruya a los oficiales.' },
  { title: 'Documente todo', body: 'Si es seguro hacerlo, anote números de placa de agentes, placas de vehículos, número de agentes, hora y ubicación.' },
];

export const EMERGENCY_SCRIPT_EN = `"Am I free to leave?"
→ YES: Leave calmly
→ NO: "I choose to remain silent."
"I want to speak to a lawyer."
"I do not consent to a search."
"I will not sign anything without legal advice."`;

export const EMERGENCY_SCRIPT_ES = `"¿Soy libre de irme?"
→ SÍ: Váyase con calma
→ NO: "Elijo guardar silencio."
"Quiero hablar con un abogado."
"No doy consentimiento para un registro."
"No firmaré nada sin asesoría legal."`;

// ── Emergency Resources ────────────────────
export const RESOURCES = [
  { name: 'GLAHR — Georgia Latino Alliance for Human Rights', phone: '(404) 699-6005', type: 'org' },
  { name: 'GAIN — Georgia Asylum & Immigration Network', phone: '(404) 600-5793', type: 'legal' },
  { name: 'National Immigration Legal Services', phone: '1-800-354-0365', type: 'legal' },
  { name: 'RAICES — Refugee & Immigrant Center', phone: '(210) 226-7722', type: 'legal' },
  { name: 'United We Dream — UWD Hotline', phone: '1-844-363-1423', type: 'org' },
];

// ── Category Colors ────────────────────────
export const CATEGORY_COLORS = {
  event: '#A78BFA',
  rights: '#FBBF24',
  resource: '#60A5FA',
  safety: '#F87171',
  general: '#94A3B8',
};
