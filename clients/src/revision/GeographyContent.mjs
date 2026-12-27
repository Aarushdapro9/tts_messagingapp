// Original general revision material aligned to the broad AW4 topic headings.
// It is not an official paper, specification, marking scheme or case study.
export const GEOGRAPHY_TOPICS = [
  {
    id: 'rivers', name: 'Changing river environments',
    notes: [
      'Rivers erode, transport and deposit sediment. When a river loses energy, it is less able to carry material and may deposit it.',
      'A meander can migrate as erosion occurs on the faster-flowing outer bank and deposition occurs on the slower inner bank.',
    ],
    questions: [
      { id: 'geo-river-01', prompt: 'Where does deposition typically occur on a meander?', options: ['The inner bank', 'The outer bank only', 'The steepest part of the channel', 'Only at the source'], answer: 0, explanation: 'Flow is generally slower at the inner bank, making deposition more likely.' },
      { id: 'geo-river-02', prompt: 'What may happen when a river loses energy?', options: ['Its capacity to transport sediment increases', 'Some sediment is deposited', 'All erosion must stop permanently', 'Its water evaporates immediately'], answer: 1, explanation: 'Lower energy reduces the river’s capacity to transport sediment, so some material may be deposited.' },
    ],
    written: { prompt: 'Explain how a meander may change shape over time.', points: ['Explain faster flow and erosion at the outer bank.', 'Explain slower flow and deposition at the inner bank.', 'Link these processes to movement of the bend.'] },
  },
  {
    id: 'coasts', name: 'Changing coastal environments',
    notes: [
      'Longshore drift moves sediment along a coast as waves approach at an angle and backwash returns water downslope.',
      'Groynes trap sediment moving along the shore, but can reduce the amount reaching beaches further along the coast.',
    ],
    questions: [
      { id: 'geo-coast-01', prompt: 'What commonly moves beach sediment along a coastline?', options: ['Longshore drift', 'Condensation', 'Earth rotation alone', 'Glacial deposition on every coast'], answer: 0, explanation: 'Angled swash and returning backwash move material in a zigzag along the shore.' },
      { id: 'geo-coast-02', prompt: 'What is a possible disadvantage of groynes?', options: ['They prevent any waves reaching shore', 'They can reduce sediment supply to beaches further along the coast', 'They remove the need for coastal management everywhere', 'They guarantee permanent beach growth'], answer: 1, explanation: 'Trapping sediment can reduce the supply to downdrift beaches; the impact depends on local conditions.' },
    ],
    written: { prompt: 'Explain one benefit and one possible drawback of using groynes.', points: ['Explain how sediment is trapped and a beach can be maintained.', 'Explain reduced sediment supply further along the coast.', 'Consider that impacts depend on local conditions.'] },
  },
  {
    id: 'tectonics', name: 'Tectonic hazards',
    notes: [
      'At some convergent plate boundaries, an oceanic plate descends beneath another plate. This is called subduction.',
      'Risk from a hazard depends on exposure and vulnerability as well as the characteristics of the event itself.',
    ],
    questions: [
      { id: 'geo-tectonics-01', prompt: 'What is subduction?', options: ['One plate descending beneath another', 'Rainwater entering porous rock', 'Sediment moving along a beach', 'The formation of a river delta'], answer: 0, explanation: 'At a subduction zone, one tectonic plate descends beneath another.' },
      { id: 'geo-tectonics-02', prompt: 'Which factor can increase vulnerability to an earthquake?', options: ['Well-enforced building standards', 'Unsafe buildings in an exposed settlement', 'Effective emergency planning', 'Public preparedness'], answer: 1, explanation: 'Unsafe structures are more likely to fail, increasing vulnerability for people exposed to the shaking.' },
    ],
    written: { prompt: 'Explain why similar earthquakes can have different impacts in different places.', points: ['Consider exposure, such as the number of people and buildings affected.', 'Explain vulnerability, including building quality and preparedness.', 'Link a difference in vulnerability or exposure to possible impacts.'] },
  },
  {
    id: 'populations', name: 'Changing populations',
    notes: [
      'Natural population change is the difference between births and deaths; migration must also be considered for total population change.',
      'Population structure describes the age and sex composition of a population and can influence the demand for services.',
    ],
    questions: [
      { id: 'geo-population-01', prompt: 'What determines natural population change?', options: ['Births and deaths', 'Immigration and emigration only', 'Exports and imports', 'Weathering and erosion'], answer: 0, explanation: 'Natural change is births minus deaths; migration is a separate component of total change.' },
      { id: 'geo-population-02', prompt: 'What can an ageing population increase demand for?', options: ['Some healthcare and care services', 'Only primary school places', 'Fewer healthcare services in every case', 'Identical services regardless of age structure'], answer: 0, explanation: 'An older age structure can increase demand for healthcare and social care, though outcomes vary.' },
    ],
    written: { prompt: 'Explain how a changing age structure could affect demand for services.', points: ['Identify a change in the age structure.', 'Identify a relevant service.', 'Explain the link between the change and demand.'] },
  },
  {
    id: 'cities', name: 'Changing towns and cities',
    notes: [
      'Urbanisation is an increase in the proportion of people living in urban areas.',
      'Suburbanisation is the outward movement of people and activities towards the urban fringe and surrounding suburbs.',
    ],
    questions: [
      { id: 'geo-city-01', prompt: 'Which statement best defines urbanisation?', options: ['A larger proportion of a population living in urban areas', 'Every city becoming smaller', 'The movement of all people into one city', 'A fall in the number of roads'], answer: 0, explanation: 'Urbanisation refers to the share of a population living in urban areas.' },
      { id: 'geo-city-02', prompt: 'What is suburbanisation?', options: ['Movement towards suburban areas at the edge of a city', 'Movement only between countries', 'Growth of a river delta', 'A decrease in global population'], answer: 0, explanation: 'Suburbanisation describes movement of people or activities away from the urban core towards suburban areas.' },
    ],
    written: { prompt: 'Explain one possible challenge associated with rapid urban growth.', points: ['Identify a challenge, such as pressure on housing or transport.', 'Explain why demand can grow.', 'Link the pressure to a possible consequence.'] },
  },
  {
    id: 'development', name: 'Development',
    notes: [
      'Development can be measured using economic and social indicators. No single indicator captures every aspect of wellbeing.',
      'The Human Development Index combines measures of health, education and income; it is an average and does not show every inequality.',
    ],
    questions: [
      { id: 'geo-development-01', prompt: 'Which dimensions are included in the Human Development Index?', options: ['Health, education and income', 'Rainfall, altitude and wind', 'Exports alone', 'Population size alone'], answer: 0, explanation: 'HDI combines indicators of health, education and income to provide a broader measure than income alone.' },
      { id: 'geo-development-02', prompt: 'Why should average income be interpreted carefully?', options: ['It can conceal inequalities between people', 'It always shows how every person lives', 'It measures only life expectancy', 'It cannot be expressed numerically'], answer: 0, explanation: 'An average can mask differences in income and living conditions within a population.' },
    ],
    written: { prompt: 'Explain why more than one indicator is useful when comparing development.', points: ['Identify two different dimensions of development.', 'Explain a limitation of relying on one indicator.', 'Explain how another indicator adds information.'] },
  },
  {
    id: 'economies', name: 'Changing economies',
    notes: [
      'Primary activities extract raw materials; secondary activities process or manufacture goods; tertiary activities provide services.',
      'The effects of investment by a transnational company can include jobs and skills but also depend on pay, conditions and environmental management.',
    ],
    questions: [
      { id: 'geo-economies-01', prompt: 'Which is an example of a secondary economic activity?', options: ['Manufacturing furniture from timber', 'Harvesting timber', 'Teaching in a school', 'Extracting iron ore'], answer: 0, explanation: 'Manufacturing transforms materials into goods, placing it in the secondary sector.' },
      { id: 'geo-economies-02', prompt: 'Which is a possible benefit of inward investment by a transnational company?', options: ['Employment opportunities', 'Guaranteed equal pay for everyone', 'No environmental impacts under any circumstances', 'The end of all local competition'], answer: 0, explanation: 'Investment may create jobs; the scale and quality of benefits depend on local circumstances.' },
    ],
    written: { prompt: 'Assess one possible benefit and one possible cost of inward investment.', points: ['Explain a potential benefit, such as employment or skills.', 'Explain a possible cost, such as environmental pressure or competition.', 'Recognise that effects depend on how investment is managed.'] },
  },
];

export function geographyTopic(id) {
  return GEOGRAPHY_TOPICS.find((topic) => topic.id === id) || null;
}

export function markGeographyAnswer(question, selectedIndex) {
  if (!question || !Array.isArray(question.options) || !Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= question.options.length) return null;
  return selectedIndex === question.answer;
}
