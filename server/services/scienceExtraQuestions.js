import { EXTRA_BIOLOGY_QUESTIONS } from './scienceExtraBiologyQuestions.js';
import { EXTRA_CHEMISTRY_QUESTIONS } from './scienceExtraChemistryQuestions.js';
import { EXTRA_PHYSICS_QUESTIONS } from './scienceExtraPhysicsQuestions.js';

// Mapping is deliberately explicit: the source pack uses human-readable
// booklet concepts while the app stores stable topic IDs for progress sync.
const TOPIC_IDS = {
  Biology: {
    'Cell biology': 'bio-life-cells', Classification: 'bio-classification', Respiration: 'bio-respiration-microbes',
    'Movement across membranes': 'bio-transport-cells', Nutrition: 'bio-nutrition-transport', Enzymes: 'bio-enzymes-digestion',
    Digestion: 'bio-enzymes-digestion', Photosynthesis: 'bio-photosynthesis', 'Food production': 'bio-photosynthesis',
    Ecology: 'bio-ecology', 'Carbon cycle': 'bio-ecology', Pollution: 'bio-ecology', 'Plant gas exchange': 'bio-triple-plants-kidney',
    Transpiration: 'bio-triple-plants-kidney', 'Ecological sampling': 'bio-triple-plants-kidney', 'Gas exchange': 'bio-human-systems',
    Circulation: 'bio-human-systems', Blood: 'bio-human-systems', 'Blood clotting': 'bio-human-systems', Disease: 'bio-human-systems',
    'Nervous system': 'bio-coordination', Eye: 'bio-coordination', Hormones: 'bio-coordination', 'Plant responses': 'bio-coordination',
    Homeostasis: 'bio-coordination', Kidney: 'bio-triple-plants-kidney', Reproduction: 'bio-reproduction',
  },
  Chemistry: {
    Particles: 'chem-particles-atoms', Separation: 'chem-separation', 'Atomic structure': 'chem-periodic-trends',
    Stoichiometry: 'chem-quantitative-reactions', 'Ionic bonding': 'chem-bonding', 'Covalent bonding': 'chem-bonding',
    'Carbon structures': 'chem-bonding', 'Metallic bonding': 'chem-bonding', Bonding: 'chem-bonding',
    'Group 1': 'chem-periodic-trends', 'Group 7': 'chem-periodic-trends', 'Air composition': 'chem-periodic-trends',
    'Carbon dioxide': 'chem-periodic-trends', 'Acids and alkalis': 'chem-acids-metals', 'Salt preparation': 'chem-acids-metals',
    'Chemical tests': 'chem-tests-salts', Energetics: 'chem-energetics-rates', Rates: 'chem-energetics-rates',
    'Reversible reactions': 'chem-energetics-rates', 'Organic chemistry': 'chem-organic', Alkanes: 'chem-organic', Alkenes: 'chem-organic',
    Solubility: 'chem-triple-titration', Concentration: 'chem-triple-titration', Titration: 'chem-triple-titration',
    'Insoluble salts': 'chem-acids-metals', 'Energy profiles': 'chem-triple-energy', 'Bond energies': 'chem-triple-energy', Equilibrium: 'chem-triple-energy',
  },
  Physics: {
    Motion: 'physics-motion', Forces: 'physics-motion', 'Terminal velocity': 'physics-motion', "Hooke's law": 'physics-motion',
    Electricity: 'physics-circuits', Energy: 'physics-energy-thermal', Density: 'physics-matter-thermal', 'Gas pressure': 'physics-matter-thermal',
    'Gas laws': 'physics-matter-thermal', Waves: 'physics-waves', Radioactivity: 'physics-radiation', 'Nuclear physics': 'physics-radiation',
    Magnetism: 'physics-magnetism', 'Motor effect': 'physics-magnetism', Momentum: 'physics-triple-momentum', Moments: 'physics-triple-momentum',
    Stability: 'physics-triple-momentum', 'Static electricity': 'physics-triple-thermal-fields', Sound: 'physics-triple-thermal-fields',
    'Specific heat capacity': 'physics-triple-thermal-fields', Electromagnetism: 'physics-triple-thermal-fields',
  },
};

const FORMAT_BY_TYPE = {
  mcq: 'multiple-choice', written: 'scientific-explanation', calculation: 'structured-calculation',
  practical: 'practical-investigation', data: 'data-interpretation',
};

const normaliseAward = (award) => award === 'Triple extension' ? 'extension' : 'core';
const normaliseDifficulty = (difficulty) => ({ easy: 'foundation', medium: 'standard', hard: 'challenge' }[difficulty] || 'standard');
const alpha = (index) => 'ABCD'[Number(index)] || '';

export const SCIENCE_EXTRA_QUESTION_PACK = Object.freeze([
  ...EXTRA_BIOLOGY_QUESTIONS,
  ...EXTRA_CHEMISTRY_QUESTIONS,
  ...EXTRA_PHYSICS_QUESTIONS,
].map((item) => {
  const topicId = TOPIC_IDS[item.subject]?.[item.topic];
  if (!topicId) throw new Error(`Unmapped supplementary science topic: ${item.subject} / ${item.topic}`);
  const isMcq = item.type === 'mcq';
  const answer = isMcq ? alpha(item.correctOptionIndex) : item.answer;
  return Object.freeze({
    id: item.id,
    subject: item.subject,
    topicId,
    type: isMcq ? 'mcq' : 'written',
    format: FORMAT_BY_TYPE[item.type],
    award: normaliseAward(item.award),
    difficulty: normaliseDifficulty(item.difficulty),
    prompt: item.prompt,
    options: isMcq ? item.options : null,
    answer,
    explanation: item.explanation,
    marks: item.marks,
    markingPoints: item.markingPoints.map((point) => point.text),
    sourceConcepts: [item.topic],
    references: [{ file: item.source.file, pages: [item.source.pageStart, item.source.pageEnd] }],
    sourcePack: 'Quest9 Extra Science Questions (owner-supplied)',
  });
}));

export const SCIENCE_EXTRA_QUESTION_STATS = Object.freeze({
  total: SCIENCE_EXTRA_QUESTION_PACK.length,
  bySubject: Object.freeze(Object.fromEntries(['Biology', 'Chemistry', 'Physics'].map((subject) => [subject, SCIENCE_EXTRA_QUESTION_PACK.filter((item) => item.subject === subject).length]))),
});
