import {
  SCIENCE_EXPANDED_PRACTICALS,
  SCIENCE_GRAPH_DATASETS,
  SCIENCE_MOCK_BLUEPRINTS,
  SCIENCE_ORIGINAL_QUESTION_BATCHES,
  SCIENCE_PAGE_MANIFEST,
  SCIENCE_SUBTOPICS,
} from './scienceContentBatches.js';
import { SCIENCE_EXTRA_QUESTION_PACK } from './scienceExtraQuestions.js';

// Original Quest 9 science revision data.  This file intentionally contains
// neither the supplied PDFs nor copied artwork/question wording.  References
// point back to the owner's private source booklets for revision traceability.

const ref = (file, pages) => ({ file, pages });
const bioDouble = 'Biology Double Concept Booklet 131.pdf';
const bioTriple = 'Biology Triple Concept Booklet 131.pdf';
const chemDouble = 'Chemistry Double Concept Booklet 131.pdf';
const chemTriple = 'Chemistry Triple Concept Booklet 131.pdf';
const physicsDouble = 'Physics Double Concept Booklet 131.pdf';
const physicsTriple = 'Physics Triple Concept Booklet 131.pdf';

const topic = (id, subject, title, award, references, overview, definitions, sections, practical, mistakes, formulae = []) => ({
  id, subject, title, award, references, overview, definitions, sections, practical, mistakes, formulae,
});

const BASE_SCIENCE_TOPICS = [
  topic('bio-life-cells', 'Biology', 'Living organisms, cells and organisation', 'core', [ref(bioDouble, [2, 6])],
    'Living things share life processes. Cells are organised into tissues, organs and organ systems so specialised jobs can be completed efficiently.',
    [['Cell', 'The smallest structural and functional unit that can carry out life processes.'], ['Tissue', 'A group of similar cells working together.'], ['Organ system', 'Several organs coordinating a major body function.']],
    [['Cell specialisation', 'A cell’s structure suits its job: a root-hair cell has a large surface area; a red blood cell lacks a nucleus to make more room for haemoglobin.'], ['Organisation', 'Cells form tissues, tissues form organs, and organs combine in systems. Do not reverse this order.']],
    'Microscope work: begin with the low-power objective, focus safely, then calculate magnification as image size ÷ actual size.',
    ['A cell wall is not a membrane; plant and fungal walls support cells, while the cell membrane controls exchange.'], []),
  topic('bio-respiration-microbes', 'Biology', 'Respiration, microbes and biotechnology', 'core', [ref(bioDouble, [7, 10])],
    'Respiration transfers energy from glucose inside cells. Microorganisms can be useful in controlled food production, but conditions must be managed.',
    [['Aerobic respiration', 'Glucose + oxygen → carbon dioxide + water, transferring a relatively large amount of energy.'], ['Anaerobic respiration in yeast', 'Glucose → ethanol + carbon dioxide, transferring less energy.']],
    [['Rate factors', 'Temperature, sugar concentration and oxygen availability can change respiration rate. A variable must be changed while others are controlled.'], ['Fermentation', 'Yeast enzymes work best in a suitable warm range. Excess heat can denature enzymes.']],
    'Measure gas produced over equal time intervals. Repeat, calculate a mean and keep temperature and yeast amount constant.',
    ['Do not say respiration “creates” energy: it transfers usable energy from glucose.'], ['Aerobic: glucose + oxygen → carbon dioxide + water']),
  topic('bio-transport-cells', 'Biology', 'Movement across cell membranes', 'core', [ref(bioDouble, [11, 13])],
    'Particles move across cell membranes by diffusion, osmosis and active transport. Each process has a different direction and energy requirement.',
    [['Diffusion', 'Net movement from higher to lower concentration due to random motion.'], ['Osmosis', 'Net movement of water through a partially permeable membrane from dilute to more concentrated solution.'], ['Active transport', 'Movement against a concentration gradient using energy from respiration.']],
    [['Surface area', 'A larger surface area, a shorter path and a steeper gradient increase exchange rate.'], ['Plant cells', 'Water entering a plant cell makes it turgid because the cell wall resists expansion; water leaving can cause plasmolysis.']],
    'Use equal potato cylinders in solutions of different concentration. Record mass before and after, calculate percentage change, and keep time and temperature controlled.',
    ['Osmosis concerns water only. “High water concentration” is clearer than saying water moves toward “more water”.'], []),
  topic('bio-nutrition-transport', 'Biology', 'Nutrition and transport systems', 'core', [ref(bioDouble, [19, 31])],
    'Plants make glucose by photosynthesis; animals obtain and process nutrients. Exchange and transport systems maintain gradients around cells.',
    [['Photosynthesis', 'Carbon dioxide + water → glucose + oxygen, using light energy absorbed by chlorophyll.'], ['Translocation', 'Movement of sucrose and amino acids in phloem.'], ['Transpiration', 'Loss of water vapour from leaves, producing a pull in xylem.']],
    [['Leaf adaptations', 'Broad leaves provide area; stomata allow gas exchange; veins transport substances.'], ['Blood', 'Red cells carry oxygen, plasma transports dissolved substances, platelets help clotting and white cells defend against pathogens.']],
    'Investigate photosynthesis rate with pondweed by measuring oxygen produced while changing light distance; control temperature and carbon dioxide supply.',
    ['Plants respire all the time. They photosynthesise only when there is sufficient light.'], ['Photosynthesis: carbon dioxide + water → glucose + oxygen']),
  topic('bio-ecosystems-inheritance', 'Biology', 'Ecosystems, reproduction and inheritance', 'core', [ref(bioDouble, [32, 50])],
    'Ecosystems are linked by feeding relationships and cycling of materials. Variation can be inherited or environmental, allowing natural selection over generations.',
    [['Population', 'All organisms of one species in an area.'], ['Community', 'All populations of different species in an area.'], ['Gene', 'A section of DNA coding for a protein or characteristic.']],
    [['Food chains', 'Arrows show energy transfer, not “eats”. Energy is lost at each stage through movement, heat and waste.'], ['Natural selection', 'Individuals with advantageous inherited variation are more likely to survive and reproduce; alleles become more common over many generations.']],
    'Sample a habitat using random quadrats. Use a random-number method for placement, repeat samples and compare means.',
    ['A dominant allele is expressed in a heterozygote; it is not necessarily common or stronger.'], []),
  topic('bio-extension-genetics', 'Biology', 'Triple extension: cell division and genetics', 'extension', [ref(bioTriple, [2, 18])],
    'Triple material extends the core model with chromosome behaviour, inheritance patterns and biotechnology applications.',
    [['Mitosis', 'Cell division producing genetically identical daughter cells for growth, repair and asexual reproduction.'], ['Genotype', 'The allele combination an organism has.'], ['Phenotype', 'The observable characteristic produced by genotype and environment.']],
    [['Inheritance', 'Use a Punnett square to predict probabilities; each fertilisation event is independent.'], ['Selective breeding', 'Humans choose parents with desired inherited characteristics, but a small gene pool can raise inherited-health risks.']],
    'Use models to track chromosome copies through mitosis; distinguish a model from a direct observation.',
    ['A probability of 1/4 is not a guarantee that exactly one in every four offspring will show a feature.'], []),

  topic('chem-particles-atoms', 'Chemistry', 'Particles, atoms and the periodic table', 'core', [ref(chemDouble, [2, 6])],
    'Particle arrangement explains physical properties. Atomic structure and electron arrangement explain an element’s position and reactivity.',
    [['Atom', 'A nucleus containing protons and neutrons, surrounded by electrons.'], ['Isotope', 'Atoms of the same element with different numbers of neutrons.'], ['Ion', 'A charged particle formed when an atom or group gains or loses electrons.']],
    [['States', 'Solids vibrate in fixed positions, liquids flow with close particles, and gases have widely spaced rapidly moving particles.'], ['Periodic table', 'Elements are ordered by proton number. Group members have similar outer-electron patterns and related properties.']],
    'Plot cooling data against time. A flat section indicates energy changing particle arrangement rather than lowering temperature.',
    ['Mass number is protons + neutrons, not protons + electrons.'], []),
  topic('chem-bonding', 'Chemistry', 'Bonding, structure and properties', 'core', [ref(chemDouble, [7, 10])],
    'Bonding models link microscopic structure to melting point, conductivity and mechanical properties.',
    [['Ionic bonding', 'Electrostatic attraction between oppositely charged ions after electron transfer.'], ['Covalent bonding', 'A shared pair of electrons between non-metal atoms.'], ['Metallic bonding', 'Attraction between positive metal ions and delocalised electrons.']],
    [['Ionic compounds', 'Conduct when molten or dissolved because ions can move; solid ions are fixed.'], ['Simple molecules', 'Usually have low melting points because weak forces between molecules are overcome.'], ['Giant structures', 'Many strong bonds need much energy to break.']],
    'Test conductivity only with a complete circuit and dry apparatus. Compare the state of each substance fairly.',
    ['“Ionic bonds are weak” is wrong: a giant ionic lattice has strong attractions in all directions.'], []),
  topic('chem-quantitative-reactions', 'Chemistry', 'Equations, quantities and reacting masses', 'core', [ref(chemDouble, [11, 15])],
    'Balanced equations conserve atoms. Relative formula mass and moles connect particle numbers to measurable masses.',
    [['Relative formula mass (Mr)', 'The sum of relative atomic masses in a formula.'], ['Mole', 'The amount containing a fixed number of particles; use mol = mass ÷ Mr.'], ['Conservation of mass', 'Atoms are rearranged in reactions, not created or destroyed.']],
    [['Balancing', 'Change coefficients, never subscripts, to keep each element count equal.'], ['Percentage yield', 'Actual yield ÷ theoretical yield × 100. A yield below 100% can result from loss, incomplete reaction or side reactions.']],
    'Measure reactants accurately, dry a product before weighing where appropriate, and identify sources of loss.',
    ['Do not round early in multistep calculations; keep units and significant figures sensible.'], ['moles = mass / Mr', 'percentage yield = actual / theoretical × 100']),
  topic('chem-acids-metals', 'Chemistry', 'Acids, salts, metals and electrolysis', 'core', [ref(chemDouble, [16, 21])],
    'Acids react predictably with bases, carbonates and metals. The reactivity series helps predict displacement and extraction methods.',
    [['Neutralisation', 'Acid + base → salt + water.'], ['Electrolysis', 'Decomposition of an ionic substance by electricity.'], ['Oxidation', 'Gain of oxygen or loss of electrons.']],
    [['Salt preparation', 'Choose an insoluble base, soluble alkali or titration method based on whether reactants and salt dissolve.'], ['Reactivity', 'A more reactive metal can displace a less reactive metal from its compound.']],
    'For acid-base titration, rinse apparatus with the correct solutions, approach the end-point slowly and obtain concordant titres.',
    ['The cathode is negative in electrolysis; positive ions move to it and gain electrons.'], ['acid + carbonate → salt + water + carbon dioxide']),
  topic('chem-rates-energy-organic', 'Chemistry', 'Rates, energy changes and organic chemistry', 'core', [ref(chemDouble, [22, 27])],
    'Collision theory explains rate changes. Hydrocarbons form a homologous series with characteristic reactions.',
    [['Exothermic', 'Transfers energy to surroundings; temperature rises.'], ['Endothermic', 'Takes in energy from surroundings; temperature falls.'], ['Catalyst', 'Increases rate by providing an alternative pathway with lower activation energy.']],
    [['Rates', 'Higher temperature, concentration, pressure for gases, surface area and catalysts can increase successful collision rate.'], ['Alkanes', 'Saturated hydrocarbons with only single carbon-carbon bonds.'], ['Alkenes', 'Unsaturated hydrocarbons containing a carbon-carbon double bond.']],
    'Use a gas syringe or mass loss method; collect readings at fixed intervals and control the amount and surface area of solid reactant.',
    ['A catalyst is not used up overall and does not make an endothermic reaction exothermic.'], []),
  topic('chem-extension-analysis', 'Chemistry', 'Triple extension: redox and quantitative analysis', 'extension', [ref(chemTriple, [2, 17])],
    'Triple content adds electron accounting, concentration calculations and deeper analysis of chemical systems.',
    [['Redox', 'A reaction involving oxidation and reduction simultaneously.'], ['Concentration', 'Amount of solute per volume of solution; choose units carefully.'], ['Empirical formula', 'Simplest whole-number ratio of atoms in a compound.']],
    [['Half equations', 'Show electrons explicitly to balance charge during oxidation or reduction.'], ['Titration calculations', 'Convert volume units consistently, use moles = concentration × volume, then apply equation ratios.']],
    'Repeat titrations until concordant readings are obtained; reject a clear rough result from the mean.',
    ['A higher concentration does not necessarily mean a larger volume; they are separate measurements.'], ['moles = concentration × volume in dm³']),

  topic('physics-motion-forces', 'Physics', 'Motion, forces and momentum', 'core', [ref(physicsDouble, [2, 7])],
    'Motion is described with scalars and vectors. Forces cause acceleration when unbalanced and can change shape or direction.',
    [['Speed', 'Distance travelled per unit time.'], ['Velocity', 'Speed in a stated direction.'], ['Acceleration', 'Change in velocity per unit time.']],
    [['Graphs', 'A distance-time gradient is speed; a velocity-time gradient is acceleration; area under a velocity-time graph is displacement.'], ['Newton’s second law', 'Resultant force = mass × acceleration.']],
    'Use light gates or video timing over measured distances. Repeat runs and identify reaction-time limits.',
    ['A horizontal line on a velocity-time graph means constant velocity, not stationary unless it lies at zero.'], ['speed = distance / time', 'F = m × a']),
  topic('physics-energy-thermal', 'Physics', 'Energy, work, power and thermal physics', 'core', [ref(physicsDouble, [8, 12])],
    'Energy is conserved but can become less useful when dissipated. Heating depends on energy transfer, mass and material properties.',
    [['Work done', 'Energy transferred when a force moves an object through a distance in the force direction.'], ['Power', 'Rate of energy transfer.'], ['Specific heat capacity', 'Energy needed to raise 1 kg by 1 °C.']],
    [['Efficiency', 'Useful output ÷ total input × 100%.'], ['Thermal transfer', 'Conduction occurs through particle collisions, convection through moving fluids and radiation through electromagnetic waves.']],
    'For a heating experiment, insulate the container, stir the liquid, record temperature at intervals and account for heat loss.',
    ['Energy is not “lost”; it is transferred, often to surroundings where it is less useful.'], ['work = force × distance', 'power = energy / time', 'E = m c ΔT']),
  topic('physics-electricity-waves', 'Physics', 'Electricity, waves and magnetism', 'core', [ref(physicsDouble, [13, 20])],
    'Circuits transfer energy electrically. Waves transfer energy without net transfer of matter; fields describe non-contact forces.',
    [['Current', 'Rate of flow of charge.'], ['Potential difference', 'Energy transferred per unit charge.'], ['Resistance', 'Opposition to charge flow.']],
    [['Circuits', 'Current is the same in a series circuit; potential difference is shared. In parallel, potential difference is the same across each branch.'], ['Waves', 'Frequency is waves per second; wave speed = frequency × wavelength.']],
    'Measure current in series and potential difference in parallel. Use a variable resistor carefully and take enough readings for a graph.',
    ['An ammeter goes in series; a voltmeter goes in parallel.'], ['V = I R', 'wave speed = frequency × wavelength']),
  topic('physics-radioactivity-matter', 'Physics', 'Radioactivity and particle behaviour', 'core', [ref(physicsDouble, [21, 27])],
    'Radioactive decay is random and releases ionising radiation. Different emissions have different penetration and ionising power.',
    [['Half-life', 'Time for the number of undecayed nuclei, or count rate, to halve.'], ['Alpha', 'A helium nucleus: strongly ionising, low penetration.'], ['Beta', 'A fast electron: medium penetration and ionisation.'], ['Gamma', 'High-frequency electromagnetic radiation: penetrating, weakly ionising.']],
    [['Safety', 'Reduce exposure using time, distance and shielding, and use sources only in supervised school contexts.'], ['Density', 'Mass per unit volume; arrangement and particle mass influence it.']],
    'Background count must be measured and subtracted when investigating count rate. Keep distance and counting time controlled.',
    ['Half-life is not when all atoms have decayed; it is a repeated halving process.'], ['density = mass / volume']),
  topic('physics-extension-fields', 'Physics', 'Triple extension: fields, electromagnetism and nuclear ideas', 'extension', [ref(physicsTriple, [2, 11])],
    'Triple material extends field models, electromagnetic effects and nuclear explanations with quantitative reasoning.',
    [['Magnetic field', 'Region where a magnetic material or moving charge can experience a force.'], ['Electromagnetic induction', 'Generating potential difference by changing magnetic flux linkage.'], ['Nuclear fission', 'Splitting a large nucleus, releasing energy and neutrons.']],
    [['Transformers', 'Alternating current in a primary coil produces a changing magnetic field, inducing potential difference in a secondary coil.'], ['Nuclear power', 'A controlled chain reaction uses moderation and control systems; this is studied as theory, not an at-home activity.']],
    'Map a magnetic field with a plotting compass or iron filings under supervised conditions; show direction and spacing clearly.',
    ['A transformer needs a changing magnetic field, so it operates with alternating current rather than steady direct current.'], ['Vp / Vs = Np / Ns']),
];

// The 17 broad original topics remain the navigation layer. The audited
// subtopics make concept coverage specific without changing existing routes.
export const SCIENCE_TOPICS = [...BASE_SCIENCE_TOPICS, ...SCIENCE_SUBTOPICS];

const makeCards = (topicItem) => topicItem.definitions.map(([term, answer], index) => ({
  id: `card-${topicItem.id}-${index + 1}`, topicId: topicItem.id, subject: topicItem.subject, award: topicItem.award,
  prompt: `Define ${term.toLowerCase()}.`, answer, references: topicItem.references,
}));

export const SCIENCE_FLASHCARDS = SCIENCE_TOPICS.flatMap(makeCards);

const question = (id, topicId, type, award, prompt, options, answer, explanation, marks = 1, markingPoints = []) => ({ id, topicId, type, award, prompt, options, answer, explanation, marks, markingPoints });
const BASE_SCIENCE_QUESTIONS = [
  question('sci-bio-001', 'bio-transport-cells', 'mcq', 'core', 'A plant cell is placed in a solution with a lower water potential than its cell sap. What is the most likely change?', ['It becomes turgid as water enters.', 'It loses water and its membrane may pull from the wall.', 'It gains solute by diffusion until it bursts.', 'It divides by mitosis.'], 'B', 'Water moves by osmosis from higher to lower water potential. The cell loses water; its rigid wall prevents total collapse.'),
  question('sci-bio-002', 'bio-respiration-microbes', 'written', 'core', 'Explain why a very high temperature can reduce the rate of respiration in yeast.', null, null, 'Use the enzyme idea: high temperature changes the active site so fewer successful enzyme-substrate collisions occur.', 2, ['Temperature above the optimum can denature enzymes.', 'The active site changes shape so respiration reactions slow.']),
  question('sci-bio-003', 'bio-nutrition-transport', 'mcq', 'core', 'Which statement about xylem is correct?', ['It carries sucrose from leaves to roots only.', 'It transports water and mineral ions, mainly from roots to leaves.', 'It transports oxygen using haemoglobin.', 'It is made of living cells with nuclei.'], 'B', 'Xylem carries water and mineral ions; its vessels are adapted for this transport.'),
  question('sci-chem-001', 'chem-bonding', 'mcq', 'core', 'Why does molten sodium chloride conduct electricity?', ['Electrons move freely between sodium chloride molecules.', 'The ions are free to move and carry charge.', 'The lattice has broken into neutral atoms.', 'Chloride ions lose all their electrons.'], 'B', 'When molten, ionic particles are mobile charged ions. In a solid lattice they cannot move through the structure.'),
  question('sci-chem-002', 'chem-quantitative-reactions', 'written', 'core', 'Calculate the amount in moles in 18.0 g of water, H₂O. Use Mr = 18.0.', null, null, 'moles = mass ÷ Mr = 18.0 ÷ 18.0 = 1.00 mol.', 2, ['States moles = mass ÷ Mr.', 'Obtains 1.00 mol with an appropriate unit.']),
  question('sci-chem-003', 'chem-rates-energy-organic', 'mcq', 'core', 'Which change increases reaction rate because particles collide more often per second?', ['Lowering temperature.', 'Using larger pieces of a solid.', 'Increasing concentration of a solution.', 'Adding an inert gas at constant volume.'], 'C', 'More particles in the same volume raises collision frequency. Higher temperature also helps, but it is not the option given.'),
  question('sci-physics-001', 'physics-motion-forces', 'mcq', 'core', 'A velocity-time graph is a horizontal line above zero. Which description is correct?', ['The object is stationary.', 'The object has constant non-zero velocity.', 'The object is accelerating uniformly.', 'The object is slowing down.'], 'B', 'A horizontal velocity-time line has zero gradient, so acceleration is zero. Above zero means the velocity is non-zero.'),
  question('sci-physics-002', 'physics-energy-thermal', 'written', 'core', 'A 2.0 kg metal block has specific heat capacity 400 J kg⁻¹ °C⁻¹. Calculate energy transferred when its temperature rises by 15 °C.', null, null, 'E = mcΔT = 2.0 × 400 × 15 = 12 000 J.', 3, ['Uses E = mcΔT.', 'Substitutes 2.0, 400 and 15 correctly.', 'Gives 12 000 J.']),
  question('sci-physics-003', 'physics-electricity-waves', 'mcq', 'core', 'Which instrument placement measures the potential difference across a lamp?', ['An ammeter in parallel with the lamp.', 'A voltmeter in parallel with the lamp.', 'A voltmeter in series with the lamp.', 'An ammeter across the power supply only.'], 'B', 'Potential difference compares energy transfer across a component, so a voltmeter is connected in parallel.'),
  question('sci-bio-ext-001', 'bio-extension-genetics', 'mcq', 'extension', 'Two heterozygous parents for a dominant trait are crossed: Aa × Aa. What is the probability of an aa offspring?', ['0', '1/4', '1/2', '3/4'], 'B', 'The possible genotypes are AA, Aa, Aa and aa, so one of four is aa.'),
  question('sci-chem-ext-001', 'chem-extension-analysis', 'written', 'extension', 'A solution has concentration 0.200 mol dm⁻³ and volume 25.0 cm³. Calculate the amount of solute in mol.', null, null, 'Convert 25.0 cm³ to 0.0250 dm³. Moles = concentration × volume = 0.200 × 0.0250 = 0.00500 mol.', 3, ['Converts cm³ to dm³.', 'Uses moles = concentration × volume.', 'Gives 0.00500 mol.']),
  question('sci-physics-ext-001', 'physics-extension-fields', 'mcq', 'extension', 'Why must a transformer use alternating current in its primary coil?', ['AC has no resistance.', 'A changing magnetic field is needed to induce a potential difference.', 'DC cannot pass through wire.', 'The secondary coil needs a battery.'], 'B', 'Electromagnetic induction requires a changing magnetic field; steady DC does not provide one after switching on.'),
];

const topicById = new Map(SCIENCE_TOPICS.map((item) => [item.id, item]));
export const SCIENCE_QUESTIONS = [...BASE_SCIENCE_QUESTIONS, ...SCIENCE_ORIGINAL_QUESTION_BATCHES, ...SCIENCE_EXTRA_QUESTION_PACK].map((item) => {
  const parent = topicById.get(item.topicId);
  return {
    ...item,
    format: item.format || (item.type === 'mcq' ? 'multiple-choice' : 'structured-calculation'),
    // Legacy starter questions are retained, but now expose the same complete
    // answer/marking contract as the audited authored batches.
    answer: item.answer || item.explanation,
    markingPoints: item.markingPoints?.length ? item.markingPoints : [item.answer],
    subject: item.subject || parent?.subject,
    difficulty: item.difficulty || 'standard',
    sourceConcepts: item.sourceConcepts || [parent?.title || 'booklet-aligned concept'],
    references: item.references || parent?.references || [],
  };
});

const BASE_SCIENCE_PRACTICALS = [
  { id: 'practical-bio-osmosis', subject: 'Biology', title: 'Osmosis in plant tissue', award: 'core', variables: 'Independent: solution concentration. Dependent: percentage mass change. Controls: cylinder size, time, volume and temperature.', safety: 'Use school-supervised laboratory practice and follow local risk assessment.', activity: 'Measure equal potato cylinders before and after equal immersion times in known concentrations, then calculate percentage mass change.', observations: 'Record initial and final masses in grams, repeat each concentration and calculate a mean percentage change.', graphInterpretation: 'Plot concentration on the x-axis and mean percentage mass change on the y-axis; identify the isotonic concentration near zero change.', reliability: 'Repeat each concentration and calculate a mean, investigating anomalous pieces.', accuracy: 'Use equal-size cylinders, blot consistently before weighing and use a balance with suitable resolution.', improvements: 'Use more concentrations around zero percentage change to estimate the isotonic point more precisely.', references: [ref(bioDouble, [11, 13])] },
  { id: 'practical-chem-titration', subject: 'Chemistry', title: 'Acid-base titration', award: 'core', variables: 'Use repeated concordant titres; identify acid/alkali concentration and volume clearly.', safety: 'Wear eye protection and handle acids/alkalis only under school supervision.', references: [ref(chemDouble, [16, 21])] },
  { id: 'practical-physics-heating', subject: 'Physics', title: 'Specific heat capacity', award: 'core', variables: 'Measure mass, energy input and temperature change. Reduce heat loss with insulation and repeat trials.', safety: 'Use electrical heaters and hot apparatus only under supervised laboratory conditions.', references: [ref(physicsDouble, [8, 12])] },
];

// The original starter entries for titration and specific heat capacity are now
// represented by the fuller activity records in the expanded library.
export const SCIENCE_PRACTICALS = [
  ...BASE_SCIENCE_PRACTICALS.filter((item) => !['practical-chem-titration', 'practical-physics-heating'].includes(item.id)),
  ...SCIENCE_EXPANDED_PRACTICALS,
];

// These are revision requirements mapped to the supplied booklet coverage.
// They are not represented as a claim of complete official specification
// mapping; the `mappingStatus` field makes that boundary explicit in the UI.
export const SCIENCE_REQUIREMENTS = [
  ['spec-bio-cells', 'Biology', 'Cell structure and organisation', 'core', 'Explain how cell structures relate to function.', [ref(bioDouble, [5, 6])]],
  ['spec-bio-respiration', 'Biology', 'Respiration and microorganisms', 'core', 'Describe aerobic and anaerobic respiration and factors affecting rate.', [ref(bioDouble, [7, 10])]],
  ['spec-bio-transport', 'Biology', 'Exchange across membranes', 'core', 'Apply diffusion, osmosis and active transport to unfamiliar contexts.', [ref(bioDouble, [11, 18])]],
  ['spec-bio-ecosystems', 'Biology', 'Ecology and inheritance', 'core', 'Use food chains, variation and selection accurately.', [ref(bioDouble, [32, 50])]],
  ['spec-bio-extension', 'Biology', 'Triple genetics and cell division', 'extension', 'Explain mitosis, genotype and inheritance probabilities.', [ref(bioTriple, [2, 18])]],
  ['spec-chem-atoms', 'Chemistry', 'Particles and atomic structure', 'core', 'Use particle and atomic models to explain observations.', [ref(chemDouble, [2, 6])]],
  ['spec-chem-bonding', 'Chemistry', 'Bonding and structure', 'core', 'Relate ionic, covalent and metallic structures to properties.', [ref(chemDouble, [7, 10])]],
  ['spec-chem-quantitative', 'Chemistry', 'Quantitative chemistry', 'core', 'Balance equations and use mass, Mr, moles and yield.', [ref(chemDouble, [11, 15])]],
  ['spec-chem-reactions', 'Chemistry', 'Acids, electrolysis, rates and energy', 'core', 'Predict reactions and explain collision theory and energy change.', [ref(chemDouble, [16, 27])]],
  ['spec-chem-extension', 'Chemistry', 'Triple redox and analysis', 'extension', 'Apply electron transfer, concentration and empirical formula methods.', [ref(chemTriple, [2, 17])]],
  ['spec-physics-motion', 'Physics', 'Motion and forces', 'core', 'Interpret motion graphs and calculate force, speed and acceleration.', [ref(physicsDouble, [2, 7])]],
  ['spec-physics-energy', 'Physics', 'Energy and thermal physics', 'core', 'Calculate energy transfer and explain heating mechanisms.', [ref(physicsDouble, [8, 12])]],
  ['spec-physics-electricity', 'Physics', 'Electricity, waves and fields', 'core', 'Apply circuit and wave equations, diagrams and field ideas.', [ref(physicsDouble, [13, 20])]],
  ['spec-physics-radioactivity', 'Physics', 'Radioactivity and matter', 'core', 'Compare radiation types and use half-life safely and accurately.', [ref(physicsDouble, [21, 27])]],
  ['spec-physics-extension', 'Physics', 'Triple electromagnetism and nuclear physics', 'extension', 'Use induction, transformer and nuclear models.', [ref(physicsTriple, [2, 11])]],
].map(([id, subject, topic, award, statement, references]) => ({ id, subject, topic, award, statement, references, mappingStatus: 'booklet-aligned; official statement verification pending' }));

export const SCIENCE_FORMULAE = [
  ['formula-speed', 'Physics', 'Speed', 'v = d / t', 'v: m s⁻¹, d: m, t: s', 'Convert minutes to seconds before calculating.', 'A cyclist travels 240 m in 30 s: v = 8.0 m s⁻¹.', 'physics-motion-forces'],
  ['formula-acceleration', 'Physics', 'Acceleration', 'a = (v − u) / t', 'a: m s⁻², velocity: m s⁻¹, t: s', 'Subtract initial velocity from final velocity.', '0 to 12 m s⁻¹ in 4 s gives 3.0 m s⁻².', 'physics-motion-forces'],
  ['formula-force', 'Physics', 'Resultant force', 'F = m a', 'F: N, m: kg, a: m s⁻²', 'Use mass in kilograms.', '2.5 kg × 4.0 m s⁻² = 10 N.', 'physics-motion-forces'],
  ['formula-work', 'Physics', 'Work done', 'W = F d', 'W: J, F: N, d: m', 'Distance must be in the force direction.', '15 N × 3.0 m = 45 J.', 'physics-energy-thermal'],
  ['formula-power', 'Physics', 'Power', 'P = E / t', 'P: W, E: J, t: s', 'Watts are joules per second.', '600 J in 20 s = 30 W.', 'physics-energy-thermal'],
  ['formula-shc', 'Physics', 'Specific heat capacity', 'E = m c ΔT', 'E: J, m: kg, c: J kg⁻¹ °C⁻¹, ΔT: °C', 'Use a temperature change, not final temperature.', '2 kg × 400 × 15 = 12 000 J.', 'physics-energy-thermal'],
  ['formula-ohm', 'Physics', 'Ohm’s law', 'V = I R', 'V: V, I: A, R: Ω', 'Rearrange before substitution where needed.', '12 V ÷ 3 A = 4 Ω.', 'physics-electricity-waves'],
  ['formula-wave', 'Physics', 'Wave speed', 'v = f λ', 'v: m s⁻¹, f: Hz, λ: m', 'Keep wavelength in metres.', '5 Hz × 0.40 m = 2.0 m s⁻¹.', 'physics-electricity-waves'],
  ['formula-density', 'Physics', 'Density', 'ρ = m / V', 'ρ: kg m⁻³, m: kg, V: m³', 'Match the volume unit to the density unit.', '0.54 kg ÷ 0.0002 m³ = 2700 kg m⁻³.', 'physics-radioactivity-matter'],
  ['formula-moles', 'Chemistry', 'Amount of substance', 'n = m / Mr', 'n: mol, m: g, Mr: no unit', 'Do not attach g to Mr.', '18.0 g water ÷ 18.0 = 1.00 mol.', 'chem-quantitative-reactions'],
  ['formula-concentration', 'Chemistry', 'Concentration', 'n = c V', 'n: mol, c: mol dm⁻³, V: dm³', 'Convert cm³ to dm³ by dividing by 1000.', '0.200 × 0.0250 = 0.00500 mol.', 'chem-extension-analysis'],
  ['formula-yield', 'Chemistry', 'Percentage yield', '% yield = actual / theoretical × 100', 'percentage: %, masses in same unit', 'Actual yield cannot exceed theoretical yield without a measurement issue.', '8.0 g ÷ 10.0 g × 100 = 80%.', 'chem-quantitative-reactions'],
].map(([id, subject, name, equation, units, mistakes, example, topicId]) => ({ id, subject, name, equation, units, mistakes, example, topicId, recallStatus: 'Not classified as recall/provided until verified against your exam materials.' }));

export const SCIENCE_DIAGRAMS = [
  { id: 'diagram-plant-cell', subject: 'Biology', topicId: 'bio-life-cells', title: 'Plant cell', award: 'core', labels: ['cell wall', 'cell membrane', 'nucleus', 'chloroplast', 'vacuole'], references: [ref(bioDouble, [5, 6])] },
  { id: 'diagram-ionic-lattice', subject: 'Chemistry', topicId: 'chem-bonding', title: 'Ionic bonding model', award: 'core', labels: ['positive ion', 'negative ion', 'electrostatic attraction'], references: [ref(chemDouble, [7, 10])] },
  { id: 'diagram-circuit', subject: 'Physics', topicId: 'physics-electricity-waves', title: 'Series circuit', award: 'core', labels: ['cell', 'switch', 'lamp', 'ammeter'], references: [ref(physicsDouble, [13, 20])] },
  { id: 'diagram-wave', subject: 'Physics', topicId: 'physics-electricity-waves', title: 'Transverse wave', award: 'core', labels: ['amplitude', 'wavelength', 'rest position'], references: [ref(physicsDouble, [14, 19])] },
];

export const SCIENCE_COMMAND_WORDS = [
  ['State', 'Give a brief factual answer; do not add an unsupported explanation.', 'State the SI unit of force: newton (N).'],
  ['Describe', 'Report what happens or what a pattern looks like.', 'Describe a trend by comparing named values or directions.'],
  ['Explain', 'Give a scientific reason that links cause to effect.', 'Explain why rate rises: more frequent successful collisions per second.'],
  ['Compare', 'Give a paired similarity or difference using both items.', 'Compare alpha and gamma by penetration and ionisation.'],
  ['Calculate', 'Show formula, substitution, answer and unit.', 'Use v = d / t, then include m s⁻¹.'],
  ['Evaluate', 'Use evidence, limitations and a justified conclusion.', 'Identify a reliability issue, then offer a realistic improvement.'],
  ['Suggest', 'Apply scientific knowledge to a new context; more than one answer may be valid.', 'State a plausible method change and why it helps.'],
].map(([word, guidance, example]) => ({ id: `command-${word.toLowerCase()}`, word, guidance, example }));

export const CALCULATION_TEMPLATES = [
  { id: 'calc-speed', subject: 'Physics', topicId: 'physics-motion-forces', formulaId: 'formula-speed', label: 'Speed, distance and time', unit: 'm s⁻¹', generate: (seed) => { const distance = 120 + (seed % 9) * 40; const time = 15 + (seed % 6) * 5; return { prompt: `A runner covers ${distance} m in ${time} s. Calculate average speed.`, value: distance / time, steps: [`v = d / t`, `v = ${distance} / ${time}`, `v = ${(distance / time).toFixed(2)} m s⁻¹`] }; } },
  { id: 'calc-force', subject: 'Physics', topicId: 'physics-motion-forces', formulaId: 'formula-force', label: 'Force and acceleration', unit: 'N', generate: (seed) => { const mass = 2 + seed % 7; const acceleration = 1.5 + seed % 5; return { prompt: `A ${mass} kg trolley accelerates at ${acceleration} m s⁻². Calculate the resultant force.`, value: mass * acceleration, steps: ['F = ma', `F = ${mass} × ${acceleration}`, `F = ${(mass * acceleration).toFixed(1)} N`] }; } },
  { id: 'calc-ohm', subject: 'Physics', topicId: 'physics-electricity-waves', formulaId: 'formula-ohm', label: 'Resistance', unit: 'Ω', generate: (seed) => { const voltage = 6 + (seed % 5) * 3; const current = 1 + seed % 3; return { prompt: `A component has ${voltage} V across it and current ${current} A. Calculate resistance.`, value: voltage / current, steps: ['R = V / I', `R = ${voltage} / ${current}`, `R = ${(voltage / current).toFixed(2)} Ω`] }; } },
  { id: 'calc-moles', subject: 'Chemistry', topicId: 'chem-quantitative-reactions', formulaId: 'formula-moles', label: 'Moles from mass', unit: 'mol', generate: (seed) => { const mr = [18, 44, 58.5, 40][seed % 4]; const moles = 0.5 + seed % 4; const mass = mr * moles; return { prompt: `Calculate the amount in moles in ${mass} g of a substance with Mr ${mr}.`, value: moles, steps: ['n = m / Mr', `n = ${mass} / ${mr}`, `n = ${moles.toFixed(2)} mol`] }; } },
  { id: 'calc-concentration', subject: 'Chemistry', topicId: 'chem-extension-analysis', formulaId: 'formula-concentration', label: 'Concentration and volume', unit: 'mol', award: 'extension', generate: (seed) => { const concentration = .1 + (seed % 5) * .05; const volume = 20 + (seed % 4) * 10; const answer = concentration * volume / 1000; return { prompt: `A solution has concentration ${concentration.toFixed(2)} mol dm⁻³ and volume ${volume} cm³. Calculate the amount of solute.`, value: answer, steps: [`${volume} cm³ = ${(volume / 1000).toFixed(3)} dm³`, 'n = cV', `n = ${concentration.toFixed(2)} × ${(volume / 1000).toFixed(3)}`, `n = ${answer.toFixed(4)} mol`] }; } },
];

// Every page is accounted for by its source range. A `visual` range contains
// diagram/table-heavy material identified during the source audit. No original
// artwork is distributed by the app.
const LEGACY_SCIENCE_COVERAGE = [
  { file: bioDouble, pages: '1', classification: 'cover', topic: 'Cover' },
  { file: bioDouble, pages: '2-8', classification: 'core', topic: 'Fundamental biology and respiration' },
  { file: bioDouble, pages: '9', classification: 'visual', topic: 'Respiration diagram / source visual checked' },
  { file: bioDouble, pages: '10-13', classification: 'core', topic: 'Microbes and membrane transport' },
  { file: bioDouble, pages: '14-18', classification: 'visual', topic: 'Cell transport diagrams / source visual checked' },
  { file: bioDouble, pages: '19-31', classification: 'core', topic: 'Nutrition and transport' },
  { file: bioDouble, pages: '32-50', classification: 'core', topic: 'Ecology, reproduction and inheritance' },
  { file: bioDouble, pages: '51-72', classification: 'core', topic: 'Later biology topics and revision material' },
  { file: bioTriple, pages: '1', classification: 'cover', topic: 'Cover' }, { file: bioTriple, pages: '2-3', classification: 'extension', topic: 'Triple biology extension' }, { file: bioTriple, pages: '4-5', classification: 'visual', topic: 'Triple biology diagrams / source visual checked' }, { file: bioTriple, pages: '6-18', classification: 'extension', topic: 'Triple biology extension' },
  { file: chemDouble, pages: '1', classification: 'cover', topic: 'Cover' }, { file: chemDouble, pages: '2-6', classification: 'core', topic: 'Particles, atoms and periodic table' }, { file: chemDouble, pages: '7-10', classification: 'core', topic: 'Bonding and structure' }, { file: chemDouble, pages: '11-15', classification: 'core', topic: 'Quantitative chemistry' }, { file: chemDouble, pages: '16-21', classification: 'core', topic: 'Acids, metals and electrolysis' }, { file: chemDouble, pages: '22-27', classification: 'core', topic: 'Rates, energy and organic chemistry' },
  { file: chemTriple, pages: '1', classification: 'cover', topic: 'Cover' }, { file: chemTriple, pages: '2-10', classification: 'extension', topic: 'Triple chemistry extension' }, { file: chemTriple, pages: '11-13', classification: 'visual', topic: 'Triple chemistry structures / source visual checked' }, { file: chemTriple, pages: '14-17', classification: 'extension', topic: 'Triple chemistry extension' },
  { file: physicsDouble, pages: '1', classification: 'cover', topic: 'Cover' }, { file: physicsDouble, pages: '2-13', classification: 'core', topic: 'Motion, forces, energy and thermal physics' }, { file: physicsDouble, pages: '14,16-19', classification: 'visual', topic: 'Circuits, graphs and waves / source visual checked' }, { file: physicsDouble, pages: '15,20-27', classification: 'core', topic: 'Electricity, waves, magnetism and radioactivity' },
  { file: physicsTriple, pages: '1', classification: 'cover', topic: 'Cover' }, { file: physicsTriple, pages: '2-11', classification: 'extension', topic: 'Triple physics extension' },
];

export const SCIENCE_COVERAGE = SCIENCE_PAGE_MANIFEST;
export const SCIENCE_CONTENT = Object.freeze({ schemaVersion: 4, generatedAt: '2026-12-21', topics: SCIENCE_TOPICS, flashcards: SCIENCE_FLASHCARDS, questions: SCIENCE_QUESTIONS, practicals: SCIENCE_PRACTICALS, requirements: SCIENCE_REQUIREMENTS, formulae: SCIENCE_FORMULAE, diagrams: SCIENCE_DIAGRAMS, graphDatasets: SCIENCE_GRAPH_DATASETS, mockBlueprints: SCIENCE_MOCK_BLUEPRINTS, commandWords: SCIENCE_COMMAND_WORDS, calculationTemplates: CALCULATION_TEMPLATES.map(({ generate, ...item }) => item), coverage: SCIENCE_COVERAGE, studyNotice: 'Original Quest 9 revision material derived from the owner’s private concept booklets and owner-supplied supplementary question pack. It is not an official exam paper or mark scheme.' });

export const scienceContentForAward = (award = 'double', extensionOnly = false) => {
  const keep = (item) => award === 'triple' ? (extensionOnly ? item.award === 'extension' : true) : item.award !== 'extension';
  return { ...SCIENCE_CONTENT, topics: SCIENCE_TOPICS.filter(keep), flashcards: SCIENCE_FLASHCARDS.filter(keep), questions: SCIENCE_QUESTIONS.filter(keep), practicals: SCIENCE_PRACTICALS.filter(keep), requirements: SCIENCE_REQUIREMENTS.filter(keep), formulae: SCIENCE_FORMULAE.filter((item) => item.topicId ? keep(SCIENCE_TOPICS.find((topicItem) => topicItem.id === item.topicId) || { award: 'core' }) : true), diagrams: SCIENCE_DIAGRAMS.filter(keep), graphDatasets: SCIENCE_GRAPH_DATASETS.filter(keep), mockBlueprints: SCIENCE_MOCK_BLUEPRINTS.filter((item) => award === 'triple' || item.award !== 'triple'), calculationTemplates: CALCULATION_TEMPLATES.filter(keep).map(({ generate, ...item }) => item) };
};

export function validateScienceContent(content = SCIENCE_CONTENT) {
  const unique = (items, label) => { const ids = items.map((item) => item.id); if (new Set(ids).size !== ids.length) throw new Error(`Duplicate ${label} identifiers.`); };
  unique(content.topics, 'topic'); unique(content.flashcards, 'flashcard'); unique(content.questions, 'question');
  const topicIds = new Set(content.topics.map((item) => item.id));
  for (const card of content.flashcards) if (!topicIds.has(card.topicId) || !card.references?.length) throw new Error(`Invalid flashcard ${card.id}.`);
  for (const item of content.questions) {
    if (!topicIds.has(item.topicId)) throw new Error(`Invalid question topic ${item.id}.`);
    if (item.type === 'mcq' && (!Array.isArray(item.options) || item.options.length !== 4 || !'ABCD'.includes(item.answer))) throw new Error(`Invalid MCQ ${item.id}.`);
    if (!item.prompt?.trim() || !item.answer?.trim() || !Number.isInteger(item.marks) || item.marks < 1 || !Array.isArray(item.markingPoints) || !item.markingPoints.length) throw new Error(`Incomplete marking contract for question ${item.id}.`);
    if (!item.references?.length || !item.sourceConcepts?.length || !item.difficulty || !item.format) throw new Error(`Incomplete audit metadata for question ${item.id}.`);
  }
  const prompts = new Set();
  for (const item of content.questions) {
    const fingerprint = `${item.subject}:${item.prompt.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()}`;
    if (prompts.has(fingerprint)) throw new Error(`Duplicate question prompt: ${item.id}.`);
    prompts.add(fingerprint);
  }
  unique(content.requirements || [], 'requirement'); unique(content.formulae || [], 'formula'); unique(content.diagrams || [], 'diagram');
  for (const requirement of content.requirements || []) if (!requirement.references?.length || !requirement.statement) throw new Error(`Invalid requirement ${requirement.id}.`);
  for (const formula of content.formulae || []) if (!topicIds.has(formula.topicId)) throw new Error(`Invalid formula ${formula.id}.`);
  return true;
}

export function nextScienceReview(previous = {}, rating, now = Date.now()) {
  const ratings = ['again', 'hard', 'good', 'easy']; if (!ratings.includes(rating)) throw new Error('Invalid review rating.');
  const repetitions = Math.max(0, Number(previous.repetitions) || 0); const intervals = { again: 10 / 1440, hard: Math.max(1, previous.intervalDays || 1), good: repetitions < 1 ? 3 : Math.max(3, Math.round((previous.intervalDays || 3) * 2)), easy: repetitions < 1 ? 7 : Math.max(7, Math.round((previous.intervalDays || 7) * 2.5)) };
  const intervalDays = intervals[rating];
  return { repetitions: rating === 'again' ? 0 : repetitions + 1, intervalDays, ease: Math.max(1.3, Math.min(3, (previous.ease || 2.3) + (rating === 'easy' ? .15 : rating === 'again' ? -.2 : 0))), lastRating: rating, lastReviewedAt: new Date(now).toISOString(), dueAt: new Date(now + intervalDays * 86_400_000).toISOString() };
}

export function defaultScienceProgress() { return { version: 3, flashcards: {}, attempts: [], sessions: [], topicEvidence: {}, blurts: [], diagramAttempts: [], calculationAttempts: [], activeMock: null, activeMockUpdatedAt: '', preferences: { award: 'double', extensionOnly: false }, dailyChallenges: {} }; }

const validIds = new Set([...SCIENCE_FLASHCARDS, ...SCIENCE_QUESTIONS, ...SCIENCE_TOPICS].map((item) => item.id));
const topicIdsForProgress = new Set(SCIENCE_TOPICS.map((item) => item.id));
const diagramIdsForProgress = new Set(SCIENCE_DIAGRAMS.map((item) => item.id));
const calculationIdsForProgress = new Set(CALCULATION_TEMPLATES.map((item) => item.id));
const text = (value, max = 600) => typeof value === 'string' ? value.trim().slice(0, max) : '';
export function sanitiseScienceProgress(value = {}) {
  const next = defaultScienceProgress();
  if (value.flashcards && typeof value.flashcards === 'object') for (const [id, review] of Object.entries(value.flashcards)) if (validIds.has(id) && review && typeof review === 'object') next.flashcards[id] = { repetitions: Math.max(0, Math.min(200, Number(review.repetitions) || 0)), intervalDays: Math.max(0, Math.min(365, Number(review.intervalDays) || 0)), ease: Math.max(1.3, Math.min(3, Number(review.ease) || 2.3)), lastRating: ['again', 'hard', 'good', 'easy'].includes(review.lastRating) ? review.lastRating : 'good', lastReviewedAt: text(review.lastReviewedAt, 40), dueAt: text(review.dueAt, 40) };
  const attempt = (item) => item && typeof item === 'object' && validIds.has(item.questionId) && typeof item.id === 'string' ? { id: text(item.id, 100), questionId: item.questionId, topicId: text(item.topicId, 100), subject: text(item.subject, 30), mode: text(item.mode, 40), correct: Boolean(item.correct), skipped: Boolean(item.skipped), elapsedMs: Math.max(0, Math.min(7_200_000, Number(item.elapsedMs) || 0)), completedAt: text(item.completedAt, 40), manualMark: item.manualMark === null || item.manualMark === undefined ? null : Math.max(0, Math.min(20, Number(item.manualMark) || 0)), confidence: ['Guessing', 'Unsure', 'Fairly confident', 'Very confident', ''].includes(item.confidence) ? item.confidence : '' } : null;
  next.attempts = (Array.isArray(value.attempts) ? value.attempts : []).map(attempt).filter(Boolean).slice(-1500);
  next.sessions = (Array.isArray(value.sessions) ? value.sessions : []).filter((item) => item && typeof item.id === 'string').map((item) => ({ id: text(item.id, 100), mode: text(item.mode, 40), subject: text(item.subject, 30), total: Math.max(0, Math.min(100, Number(item.total) || 0)), correct: Math.max(0, Math.min(100, Number(item.correct) || 0)), skipped: Math.max(0, Math.min(100, Number(item.skipped) || 0)), durationMs: Math.max(0, Math.min(14_400_000, Number(item.durationMs) || 0)), completedAt: text(item.completedAt, 40), timed: Boolean(item.timed) })).slice(-300);
  next.blurts = (Array.isArray(value.blurts) ? value.blurts : []).filter((item) => item && typeof item.id === 'string' && topicIdsForProgress.has(item.topicId)).map((item) => ({ id: text(item.id, 100), topicId: item.topicId, missed: Array.isArray(item.missed) ? item.missed.map((entry) => text(entry, 100)).filter(Boolean).slice(0, 30) : [], completedAt: text(item.completedAt, 40) })).slice(-250);
  next.diagramAttempts = (Array.isArray(value.diagramAttempts) ? value.diagramAttempts : []).filter((item) => item && typeof item.id === 'string' && diagramIdsForProgress.has(item.diagramId)).map((item) => ({ id: text(item.id, 100), diagramId: item.diagramId, correct: Math.max(0, Math.min(20, Number(item.correct) || 0)), total: Math.max(0, Math.min(20, Number(item.total) || 0)), completedAt: text(item.completedAt, 40) })).slice(-500);
  next.calculationAttempts = (Array.isArray(value.calculationAttempts) ? value.calculationAttempts : []).filter((item) => item && typeof item.id === 'string' && calculationIdsForProgress.has(item.templateId)).map((item) => ({ id: text(item.id, 100), templateId: item.templateId, correct: Boolean(item.correct), errorCategory: ['formula', 'rearrangement', 'substitution', 'arithmetic', 'unit', 'rounding', ''].includes(item.errorCategory) ? item.errorCategory : '', completedAt: text(item.completedAt, 40) })).slice(-500);
  const mock = value.activeMock;
  if (mock && typeof mock === 'object' && SCIENCE_MOCK_BLUEPRINTS.some((item) => item.id === mock.blueprintId) && Array.isArray(mock.questionIds)) {
    const questionIds = mock.questionIds.filter((id) => SCIENCE_QUESTIONS.some((question) => question.id === id)).slice(0, 40);
    if (questionIds.length) next.activeMock = { id: text(mock.id, 100), blueprintId: text(mock.blueprintId, 100), questionIds, answers: Object.fromEntries(Object.entries(mock.answers || {}).filter(([id, answer]) => questionIds.includes(id) && typeof answer === 'string').map(([id, answer]) => [id, text(answer, 5000)])), manualMarks: Object.fromEntries(Object.entries(mock.manualMarks || {}).filter(([id, mark]) => questionIds.includes(id) && ['correct', 'incorrect'].includes(mark))), flags: questionIds.filter((id) => Array.isArray(mock.flags) && mock.flags.includes(id)), index: Math.max(0, Math.min(questionIds.length - 1, Number(mock.index) || 0)), reviewing: Boolean(mock.reviewing), submittedAt: text(mock.submittedAt, 40), startedAt: text(mock.startedAt, 40), savedAt: text(mock.savedAt, 40) };
  }
  next.activeMockUpdatedAt = text(value.activeMockUpdatedAt || next.activeMock?.savedAt, 40);
  next.preferences = { award: value.preferences?.award === 'triple' ? 'triple' : 'double', extensionOnly: Boolean(value.preferences?.extensionOnly) };
  return next;
}

export function mergeScienceProgress(existing, incoming) {
  const old = sanitiseScienceProgress(existing); const fresh = sanitiseScienceProgress(incoming); const byId = (items) => Object.values(items.reduce((map, item) => ({ ...map, [item.id]: item }), {}));
  const flashcards = { ...old.flashcards, ...fresh.flashcards };
  const attempts = byId([...old.attempts, ...fresh.attempts]).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-1500);
  const sessions = byId([...old.sessions, ...fresh.sessions]).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-300);
  const blurts = byId([...old.blurts, ...fresh.blurts]).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-250);
  const diagramAttempts = byId([...old.diagramAttempts, ...fresh.diagramAttempts]).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-500);
  const calculationAttempts = byId([...old.calculationAttempts, ...fresh.calculationAttempts]).sort((a, b) => a.completedAt.localeCompare(b.completedAt)).slice(-500);
  const dailyChallenges = attempts.reduce((total, item) => { const day = item.completedAt.slice(0, 10); if (day) total[day] = (total[day] || 0) + 1; return total; }, {});
  const oldMockStamp = Date.parse(old.activeMockUpdatedAt || old.activeMock?.savedAt || '') || 0;
  const freshMockStamp = Date.parse(fresh.activeMockUpdatedAt || fresh.activeMock?.savedAt || '') || 0;
  const useFreshMock = freshMockStamp >= oldMockStamp;
  const activeMock = useFreshMock ? fresh.activeMock : old.activeMock;
  const activeMockUpdatedAt = useFreshMock ? fresh.activeMockUpdatedAt : old.activeMockUpdatedAt;
  return { version: 3, flashcards, attempts, sessions, topicEvidence: {}, blurts, diagramAttempts, calculationAttempts, activeMock, activeMockUpdatedAt, preferences: fresh.preferences || old.preferences, dailyChallenges };
}

// A later attempt at the same question replaces earlier evidence. Repeating a
// memorised answer therefore cannot artificially inflate readiness.
export function latestScienceAttempts(progress = defaultScienceProgress()) {
  const latest = new Map();
  for (const attempt of progress.attempts || []) {
    if (!attempt?.questionId) continue;
    const previous = latest.get(attempt.questionId);
    if (!previous || String(attempt.completedAt || '').localeCompare(String(previous.completedAt || '')) >= 0) latest.set(attempt.questionId, attempt);
  }
  return [...latest.values()];
}

const REQUIREMENT_TOPIC_IDS = {
  'spec-bio-cells': ['bio-life-cells'], 'spec-bio-respiration': ['bio-respiration-microbes'], 'spec-bio-transport': ['bio-transport-cells'], 'spec-bio-ecosystems': ['bio-ecosystems-inheritance'], 'spec-bio-extension': ['bio-extension-genetics'],
  'spec-chem-atoms': ['chem-particles-atoms'], 'spec-chem-bonding': ['chem-bonding'], 'spec-chem-quantitative': ['chem-quantitative-reactions'], 'spec-chem-reactions': ['chem-acids-metals', 'chem-rates-energy-organic'], 'spec-chem-extension': ['chem-extension-analysis'],
  'spec-physics-motion': ['physics-motion-forces'], 'spec-physics-energy': ['physics-energy-thermal'], 'spec-physics-electricity': ['physics-electricity-waves'], 'spec-physics-radioactivity': ['physics-radioactivity-matter'], 'spec-physics-extension': ['physics-extension-fields'],
};

export function requirementEvidence(requirement, progress = defaultScienceProgress()) {
  const relatedTopics = REQUIREMENT_TOPIC_IDS[requirement.id] || SCIENCE_TOPICS.filter((item) => item.subject === requirement.subject).map((item) => item.id);
  const attempts = latestScienceAttempts(progress).filter((item) => relatedTopics.includes(item.topicId));
  const correct = attempts.filter((item) => item.correct).length;
  const accuracy = attempts.length ? correct / attempts.length : null;
  const sessions = new Set(attempts.map((item) => item.completedAt.slice(0, 10))).size;
  let status = 'Not started';
  if (attempts.length) status = 'Learning';
  if (attempts.length >= 2) status = 'Needs practice';
  if (attempts.length >= 3 && accuracy >= .55) status = 'Developing';
  if (attempts.length >= 5 && accuracy >= .75 && sessions >= 2) status = 'Confident';
  if (attempts.length >= 8 && accuracy >= .85 && sessions >= 3) status = 'Mastered';
  if (attempts.length && accuracy < .5) status = 'Review required';
  return { requirementId: requirement.id, attempts: attempts.length, correct, accuracy, sessions, status, why: attempts.length ? `${correct}/${attempts.length} correct across ${sessions} day${sessions === 1 ? '' : 's'}.` : 'No completed question evidence yet.' };
}

export function scienceReadiness(subject, progress = defaultScienceProgress()) {
  const requirements = SCIENCE_REQUIREMENTS.filter((item) => item.subject === subject);
  const evidence = requirements.map((item) => requirementEvidence(item, progress));
  const attempted = evidence.reduce((sum, item) => sum + item.attempts, 0);
  if (attempted < 5) return { subject, status: 'Insufficient evidence', score: null, evidence, explanation: 'Complete at least five meaningful questions before using a readiness indicator.' };
  const accuracy = evidence.reduce((sum, item) => sum + (item.accuracy || 0) * item.attempts, 0) / attempted;
  const coverage = evidence.filter((item) => item.attempts > 0).length / Math.max(1, evidence.length);
  const score = Math.round((accuracy * .65 + coverage * .35) * 100);
  return { subject, status: score >= 80 ? 'Building strong evidence' : score >= 60 ? 'Developing evidence' : 'Prioritise targeted practice', score, evidence, explanation: `Based on ${attempted} answer${attempted === 1 ? '' : 's'}, ${Math.round(accuracy * 100)}% accuracy and ${Math.round(coverage * 100)}% requirement evidence. This is not a predicted grade.` };
}

export function selectMockQuestions(questions, blueprint, progress = defaultScienceProgress()) {
  const priorQuestionIds = new Set((progress.attempts || []).map((attempt) => attempt.questionId));
  const formats = new Set(blueprint.formats || []);
  const chosen = Object.entries(blueprint.subjectMix || {}).flatMap(([subject, amount]) => questions.filter((question) => question.subject === subject && (!formats.size || formats.has(question.format))).sort((left, right) => Number(priorQuestionIds.has(left.id)) - Number(priorQuestionIds.has(right.id)) || left.id.localeCompare(right.id)).slice(0, amount));
  return chosen.length === blueprint.questionCount && new Set(chosen.map((item) => item.id)).size === chosen.length ? chosen : [];
}

export function scienceMockExpired(activeMock, blueprint, currentTime = Date.now()) {
  return Boolean(activeMock?.startedAt && blueprint?.durationMinutes && currentTime >= Date.parse(activeMock.startedAt) + blueprint.durationMinutes * 60_000);
}

export function smartSciencePlan(progress = defaultScienceProgress(), minutes = 30, award = 'double') {
  const allowedTopics = SCIENCE_TOPICS.filter((item) => award === 'triple' || item.award !== 'extension');
  const priority = allowedTopics.map((item) => {
    const attempts = (progress.attempts || []).filter((entry) => entry.topicId === item.id); const accuracy = attempts.length ? attempts.filter((entry) => entry.correct).length / attempts.length : .45;
    const recentMistakes = attempts.filter((entry) => !entry.correct).length;
    const score = (attempts.length ? (1 - accuracy) * 50 : 40) + Math.min(20, recentMistakes * 6) + (attempts.length < 2 ? 12 : 0);
    return { topic: item, score, attempts, accuracy };
  }).sort((a, b) => b.score - a.score);
  const focus = priority[0]; const time = Math.max(15, Math.min(60, Number(minutes) || 30));
  const blocks = time <= 15 ? [{ type: 'diagnostic practice', minutes: 10 }, { type: 'mark and correct', minutes: 5 }] : time <= 30 ? [{ type: 'concept recap', minutes: 8 }, { type: 'targeted practice', minutes: 15 }, { type: 'mark and reflect', minutes: 7 }] : [{ type: 'mistake recovery', minutes: 8 }, { type: 'deep topic revision', minutes: Math.round(time * .28) }, { type: 'interleaved practice', minutes: Math.round(time * .38) }, { type: 'mark and plan', minutes: time - 8 - Math.round(time * .28) - Math.round(time * .38) }];
  const attempted = new Set(latestScienceAttempts(progress).map((item) => item.questionId));
  const recommendedQuestions = SCIENCE_QUESTIONS.filter((item) => item.topicId === focus.topic.id && (award === 'triple' || item.award !== 'extension')).sort((left, right) => Number(attempted.has(left.id)) - Number(attempted.has(right.id)) || left.id.localeCompare(right.id)).slice(0, Math.max(3, Math.min(8, Math.round(time / 5)))).map((item) => ({ id: item.id, format: item.format, prompt: item.prompt, marks: item.marks }));
  return { topicId: focus.topic.id, subject: focus.topic.subject, title: focus.topic.title, blocks, recommendedQuestions, reason: focus.attempts.length ? `${Math.round(focus.accuracy * 100)}% recent accuracy across ${focus.attempts.length} distinct question${focus.attempts.length === 1 ? '' : 's'}; this is the highest-priority evidence gap.` : 'This topic has insufficient practice evidence, so a short diagnostic is more useful than assuming it is strong or weak.' };
}
