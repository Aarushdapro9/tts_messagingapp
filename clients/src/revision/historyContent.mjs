// Original revision material. Indicative guidance is not an official mark scheme.
export const historyTimeline = [
  {
    id: 'g-1923',
    topic: 'Germany',
    year: 1923,
    event: 'Munich Putsch',
    context: 'The Nazi attempt to seize power failed; Hitler was imprisoned.',
    consequence:
      'The party later pursued power through electoral and political means.',
  },
  {
    id: 'g-1929',
    topic: 'Germany',
    year: 1929,
    event: 'Great Depression',
    context: 'Economic collapse and unemployment deepened in Germany.',
    consequence: 'Economic insecurity damaged support for established parties.',
  },
  {
    id: 'g-1933',
    topic: 'Germany',
    year: 1933,
    event: 'Hitler appointed Chancellor',
    context: 'President Hindenburg appointed Hitler on 30 January.',
    consequence: 'The Nazis gained access to national executive power.',
  },
  {
    id: 'g-1944',
    topic: 'Germany',
    year: 1944,
    event: 'July Bomb Plot',
    context: 'Military opponents attempted to assassinate Hitler.',
    consequence: 'The attempt failed and the regime executed many opponents.',
  },
  {
    id: 'c-1945',
    topic: 'Cold War',
    year: 1945,
    event: 'Yalta and Potsdam conferences',
    context: 'The wartime allies discussed the post-war settlement.',
    consequence:
      'Disagreements over Germany and Eastern Europe sharpened mistrust.',
  },
  {
    id: 'c-1955',
    topic: 'Cold War',
    year: 1955,
    event: 'Warsaw Pact formed',
    context:
      'The Soviet Union and Eastern European allies formed a military alliance.',
    consequence: 'Europe’s rival military blocs became more clearly defined.',
  },
  {
    id: 'c-1956',
    topic: 'Cold War',
    year: 1956,
    event: 'Hungarian uprising',
    context: 'Protest developed into a challenge to Soviet influence.',
    consequence: 'Soviet forces intervened and the uprising was suppressed.',
  },
  {
    id: 'c-1963',
    topic: 'Cold War',
    year: 1963,
    event: 'Test Ban Treaty',
    context:
      'The United States, Soviet Union and United Kingdom agreed to prohibit nuclear tests in the atmosphere, outer space and underwater.',
    consequence:
      'The agreement limited some tests but did not end the arms race.',
  },
  {
    id: 'c-1972',
    topic: 'Cold War',
    year: 1972,
    event: 'SALT I agreements',
    context:
      'The superpowers agreed measures including limits on certain strategic weapons and anti-ballistic missile systems.',
    consequence: 'The agreements became a notable example of détente.',
  },
  {
    id: 'r-1917',
    topic: 'Russia',
    year: 1917,
    event: 'Bolshevik Revolution',
    context:
      'Bolshevik forces overthrew the Provisional Government in October 1917 (Old Style).',
    consequence: 'The Bolsheviks began consolidating power.',
  },
  {
    id: 'r-1918',
    topic: 'Russia',
    year: 1918,
    event: 'Treaty of Brest-Litovsk',
    context:
      'Bolshevik Russia signed a separate peace with the Central Powers.',
    consequence:
      'Russia left the First World War but gave up substantial territory.',
  },
  {
    id: 'r-1921',
    topic: 'Russia',
    year: 1921,
    event: 'New Economic Policy introduced',
    context:
      'The Bolsheviks relaxed some economic controls after civil war and severe disruption.',
    consequence:
      'Limited private trade and small-scale enterprise were permitted.',
  },
];

const mcq = (id, topic, prompt, options, answer, explanation) => ({
  id,
  topic,
  format: 'mcq',
  prompt,
  options,
  answer,
  explanation,
  guidance: [explanation],
});
const written = (id, topic, prompt, guidance) => ({
  id,
  topic,
  format: 'written',
  prompt,
  guidance,
});

export const historyRevisionQuestions = [
  mcq(
    'hist-mcq-g-01',
    'Germany',
    'Who appointed Hitler Chancellor in January 1933?',
    ['Hindenburg', 'Stalin', 'Nagy', 'Trotsky'],
    0,
    'President Hindenburg appointed Hitler on 30 January 1933.'
  ),
  mcq(
    'hist-mcq-g-02',
    'Germany',
    'What was the immediate outcome of the Munich Putsch?',
    [
      'The Nazis won the election',
      'The attempted takeover failed',
      'Germany left the League of Nations',
      'The Second World War began',
    ],
    1,
    'The attempted takeover failed and Hitler was subsequently imprisoned.'
  ),
  mcq(
    'hist-mcq-g-03',
    'Germany',
    'Which event intensified unemployment and political instability in Germany after 1929?',
    [
      'The Great Depression',
      'The Korean War',
      'The Warsaw Pact',
      'The Cuban Missile Crisis',
    ],
    0,
    'The Great Depression caused severe economic hardship and unemployment.'
  ),
  mcq(
    'hist-mcq-g-04',
    'Germany',
    'Which group organised resistance to the Nazi regime through leaflets?',
    ['White Rose', 'Warsaw Pact', 'Red Guards', 'Provisional Government'],
    0,
    'Members of the White Rose distributed anti-Nazi leaflets.'
  ),
  mcq(
    'hist-mcq-c-01',
    'Cold War',
    'Which two powers led the opposing Cold War blocs?',
    [
      'USA and USSR',
      'Germany and Italy',
      'France and Japan',
      'China and Canada',
    ],
    0,
    'The United States and Soviet Union led opposing Cold War alliances.'
  ),
  mcq(
    'hist-mcq-c-02',
    'Cold War',
    'What was the Warsaw Pact?',
    [
      'A military alliance led by the Soviet Union',
      'An international trade union',
      'A treaty ending the Korean War',
      'A 1917 Russian government',
    ],
    0,
    'The Warsaw Pact was a Soviet-led military alliance formed in 1955.'
  ),
  mcq(
    'hist-mcq-c-03',
    'Cold War',
    'Which country experienced an uprising followed by Soviet military intervention in 1956?',
    ['Hungary', 'Portugal', 'Canada', 'Mexico'],
    0,
    'Soviet troops intervened in Hungary in November 1956.'
  ),
  mcq(
    'hist-mcq-c-04',
    'Cold War',
    'What was détente?',
    [
      'An easing of tensions between rival powers',
      'A treaty ending the First World War',
      'The creation of a one-party state',
      'The removal of all nuclear weapons',
    ],
    0,
    'Détente describes an easing of tensions, not the complete elimination of rivalry.'
  ),
  mcq(
    'hist-mcq-r-01',
    'Russia',
    'Which government did the Bolsheviks overthrow in October 1917?',
    [
      'The Provisional Government',
      'The Nazi government',
      'The Warsaw Pact',
      'The United Nations',
    ],
    0,
    'The Bolsheviks overthrew the Provisional Government in October 1917.'
  ),
  mcq(
    'hist-mcq-r-02',
    'Russia',
    'Which treaty took Russia out of the First World War?',
    ['Brest-Litovsk', 'SALT I', 'Potsdam Agreement', 'Test Ban Treaty'],
    0,
    'The Treaty of Brest-Litovsk was signed in March 1918.'
  ),
  mcq(
    'hist-mcq-r-03',
    'Russia',
    'What did the New Economic Policy permit?',
    [
      'Some private trade and small-scale enterprise',
      'Unrestricted foreign control of all industry',
      'A return to absolute monarchy',
      'An immediate end to Bolshevik rule',
    ],
    0,
    'The NEP permitted limited private trade and small-scale enterprise.'
  ),
  mcq(
    'hist-mcq-r-04',
    'Russia',
    'During the Russian Civil War, who were the Bolsheviks’ main military opponents?',
    ['The Whites', 'The White Rose', 'NATO forces', 'The Warsaw Pact'],
    0,
    'The Whites were a diverse collection of anti-Bolshevik forces.'
  ),
  written(
    'hist-write-g-01',
    'Germany',
    'Explain how the Great Depression helped the Nazis gain support.',
    [
      'Identify economic hardship such as unemployment.',
      'Explain how it weakened confidence in established parties.',
      'Connect Nazi promises or propaganda to increased support.',
    ]
  ),
  written(
    'hist-write-g-02',
    'Germany',
    'Explain two reasons Hitler became Chancellor in January 1933.',
    [
      'Consider electoral support and the political crisis.',
      'Explain the decisions of conservative politicians and Hindenburg.',
      'Link both factors to the appointment rather than simply listing them.',
    ]
  ),
  written(
    'hist-write-g-03',
    'Germany',
    'Explain two effects of the Second World War on life in Germany.',
    [
      'Identify relevant changes such as rationing, bombing or women’s roles.',
      'Explain how each change affected daily life.',
      'Use accurate contextual evidence.',
    ]
  ),
  written(
    'hist-write-g-04',
    'Germany',
    'Compare two forms of opposition to the Nazi regime during the war.',
    [
      'Identify two groups or actions, such as the White Rose and July plotters.',
      'Compare their methods and aims.',
      'Explain the risks or consequences of opposition.',
    ]
  ),
  written(
    'hist-write-c-01',
    'Cold War',
    'Explain why relations between the wartime allies deteriorated after 1945.',
    [
      'Consider ideological differences and security concerns.',
      'Use an example from post-war Germany or Eastern Europe.',
      'Explain how the example increased suspicion.',
    ]
  ),
  written(
    'hist-write-c-02',
    'Cold War',
    'Explain two consequences of Soviet intervention in Hungary in 1956.',
    [
      'Describe an effect on Hungary.',
      'Describe an effect on international relations or perceptions.',
      'Explain each consequence using accurate contextual evidence.',
    ]
  ),
  written(
    'hist-write-c-03',
    'Cold War',
    'Why did the superpowers pursue détente between 1963 and 1972?',
    [
      'Explain at least two motives, such as reducing nuclear risk or costs.',
      'Connect motives to an example such as arms-control negotiations.',
      'Distinguish reduced tension from an end to rivalry.',
    ]
  ),
  written(
    'hist-write-c-04',
    'Cold War',
    'How useful is an official government statement for studying a Cold War crisis?',
    [
      'Identify relevant information the statement could provide.',
      'Consider the speaker’s purpose, audience and political position.',
      'Explain a limitation and identify other evidence to compare.',
    ]
  ),
  written(
    'hist-write-r-01',
    'Russia',
    'Explain why the Provisional Government lost support in 1917.',
    [
      'Consider the continuing war and its effects.',
      'Explain problems over land, food or authority.',
      'Connect these problems to declining support.',
    ]
  ),
  written(
    'hist-write-r-02',
    'Russia',
    'Explain two reasons the Bolsheviks were able to consolidate power after October 1917.',
    [
      'Identify two relevant measures or circumstances.',
      'Use precise evidence such as control of key institutions or response to opponents.',
      'Explain how each supported Bolshevik control.',
    ]
  ),
  written(
    'hist-write-r-03',
    'Russia',
    'Compare War Communism with the New Economic Policy.',
    [
      'Describe a feature of each policy.',
      'Explain a difference in the treatment of trade or economic controls.',
      'Connect the policy change to post-war economic problems.',
    ]
  ),
  written(
    'hist-write-r-04',
    'Russia',
    'Explain two reasons for Bolshevik success in the Civil War.',
    [
      'Identify two factors, such as Red organisation and divisions among opponents.',
      'Explain how each factor contributed to victory.',
      'Support explanations with accurate detail.',
    ]
  ),
];
