// Original passages and practice activities. Guidance is indicative and is
// neither an official mark scheme nor an automated examination grade.
export const ENGLISH_LANGUAGE_PASSAGES = [
  {
    id: 'eng-lang-reading-library',
    title: 'A place to stay',
    form: 'Reflective article',
    text: [
      'The library is easy to miss. It stands between a pharmacy and a row of shops, with a clock that has been five minutes slow for as long as I can remember. Inside, a handwritten sign asks visitors to speak quietly. It does not ask them to spend money.',
      'On Monday afternoons, the long table fills gradually. A student lays out revision cards; a parent helps a child choose a story; someone else reads the newspaper from beginning to end. Nobody has announced that this is a community, yet the small acts of making room for one another suggest that it is.',
      'A proposal to reduce opening hours promises savings. Budgets matter, and I do not pretend that the choice is simple. Still, the cost of a service and its value are not the same thing. A room that is free to enter may provide something difficult to measure: time, shelter and a chance to take part without needing to explain why you are there.',
      'When I leave, the clock is still late. The door closes softly behind me, and the table is almost full.',
    ],
  },
  {
    id: 'eng-lang-reading-bus',
    title: 'The last bus',
    form: 'Speech',
    text: [
      'Yesterday I waited at the bus stop with a woman carrying two shopping bags. The rain had stopped, but water still dripped from the shelter’s roof. She checked the timetable, then checked it again. The final bus had been removed from the evening schedule.',
      'We often discuss transport by counting passengers. Counting is useful: a service must be planned and paid for. But a small number on a spreadsheet can hide a large consequence for each person who depends on that journey. Without the late bus, a worker may decline an evening shift, or a visitor may leave a relative earlier than intended.',
      'I am not asking the council to promise a bus on every road at every hour. I am asking it to publish the evidence behind the change and listen to those affected. Could a smaller vehicle, a shared service or a different timetable meet the need? We will not know unless we ask.',
      'The woman picked up her bags and began walking. By the time I offered to carry one, she had already crossed the road.',
    ],
  },
];

export const ENGLISH_LANGUAGE_READING_ACTIVITIES = [
  {
    id: 'eng-lang-a-detail', title: 'Retrieve a detail', passageIds: ['eng-lang-reading-library'],
    prompt: 'Which detail shows that visitors do not need to buy anything to use the library?',
    options: ['The clock is slow.', 'The sign does not ask visitors to spend money.', 'The table fills gradually.', 'The building is near a pharmacy.'], answer: 1,
    explanation: 'The writer explicitly says the sign does not ask visitors to spend money.',
  },
  {
    id: 'eng-lang-a-inference', title: 'Make an inference', passageIds: ['eng-lang-reading-library'],
    prompt: 'What does the writer suggest about the people at the library table?',
    options: ['They make space for one another without a formal announcement.', 'They have all come to buy books.', 'They are instructed to use identical revision cards.', 'They agree that opening hours should be reduced.'], answer: 0,
    explanation: 'The writer describes small acts of making room and observes that nobody has announced a community.',
  },
  {
    id: 'eng-lang-b-purpose', title: 'Identify purpose', passageIds: ['eng-lang-reading-bus'],
    prompt: 'What action does the speaker ask the council to take?',
    options: ['Close every bus route.', 'Publish the evidence and listen to affected people.', 'Promise a bus on every road at every hour.', 'Remove all bus shelters.'], answer: 1,
    explanation: 'The speaker explicitly asks the council to publish its evidence and listen to those affected.',
  },
  {
    id: 'eng-lang-b-technique', title: 'Analyse a question', passageIds: ['eng-lang-reading-bus'],
    prompt: 'What is the effect of asking whether alternative services could meet the need?',
    options: ['It invites the audience to consider possible solutions.', 'It proves that every alternative is affordable.', 'It establishes that the speaker has conducted a survey.', 'It claims the woman owns the bus company.'], answer: 0,
    explanation: 'The question opens up options for the audience to consider; the passage does not establish that any option is affordable.',
  },
];

export const ENGLISH_LANGUAGE_WRITTEN_ACTIVITIES = [
  {
    id: 'eng-lang-library-analysis', title: 'Language and effect', passageIds: ['eng-lang-reading-library'],
    prompt: 'How does the writer convey the value of the library? Support your response with details from the passage.',
    guidance: ['Select a precise detail, such as the table or the sign.', 'Explain what the detail suggests about access or shared space.', 'Connect the writer’s language and examples to the overall viewpoint.'],
  },
  {
    id: 'eng-lang-bus-analysis', title: 'Audience and persuasion', passageIds: ['eng-lang-reading-bus'],
    prompt: 'How does the speaker encourage an audience to reconsider the bus timetable?',
    guidance: ['Identify the opening anecdote and explain its possible effect.', 'Consider how the speaker acknowledges cost while making a request.', 'Explore how the question near the end invites consideration of alternatives.'],
  },
  {
    id: 'eng-lang-comparison', title: 'Compare two viewpoints', passageIds: ['eng-lang-reading-library', 'eng-lang-reading-bus'],
    prompt: 'Compare how the two writers present the value of public services.',
    guidance: ['Identify a relevant similarity or difference in the viewpoints.', 'Use a precise detail from each passage.', 'Compare methods and effects rather than discussing each passage in isolation.'],
  },
];

export const ENGLISH_LANGUAGE_WRITING_PROMPTS = [
  {
    id: 'eng-lang-write-letter', title: 'Letter to a decision maker', form: 'Persuasive letter',
    prompt: 'Write a letter to a local decision maker arguing for one change that would improve a shared public space.',
    guidance: ['Make your viewpoint and intended audience clear.', 'Develop reasons with specific, plausible examples.', 'Acknowledge a counterargument where useful and organise the response deliberately.'],
  },
  {
    id: 'eng-lang-write-speech', title: 'A service worth protecting', form: 'Speech',
    prompt: 'Write a speech for your school community about a service or space that deserves more attention.',
    guidance: ['Use a suitable opening and direct address.', 'Develop a clear argument with relevant details.', 'Choose persuasive techniques purposefully and end with a clear final point.'],
  },
  {
    id: 'eng-lang-write-article', title: 'Time well spent', form: 'Article',
    prompt: 'Write an article expressing your views on whether communities should spend more money on places where people can meet.',
    guidance: ['Set out your position and consider a relevant alternative viewpoint.', 'Use paragraphs to develop connected ideas.', 'Adapt tone and vocabulary to the intended readership.'],
  },
];

export const ENGLISH_LANGUAGE_GUIDANCE = {
  source: 'School AW4 mock topic list, English Language Paper 2, page 2',
  note: 'These original activities practise reading and writing skills. They do not reproduce an official paper or award an examination grade.',
  structure: 'The school list describes a reading section and a writing section, each worth 40 marks. These activities are shorter practice sets, not a complete paper.',
};
