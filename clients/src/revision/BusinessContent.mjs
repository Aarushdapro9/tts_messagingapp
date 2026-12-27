// Original practice for the broad AW4 Business headings, not an official paper.
// All numerical questions are hypothetical examples, not real case statistics.
export const BUSINESS_TOPICS = [
  {
    id: 'objectives', name: 'Objectives and organisations',
    notes: [
      'Business objectives are targets such as survival, growth or profit. Objectives can change as circumstances change.',
      'Business organisations differ in ownership and legal structure. A public limited company can offer shares to the public, subject to applicable rules.',
    ],
    questions: [
      { id: 'bus-objectives-01', prompt: 'Which is a possible business objective?', options: ['Survival during a difficult trading period', 'A guarantee that costs never change', 'Eliminating every business risk', 'Ensuring every customer buys the same product'], answer: 0, explanation: 'Survival can be an objective, particularly when conditions are difficult.' },
      { id: 'bus-objectives-02', prompt: 'Which organisation can offer shares to the public, subject to applicable rules?', options: ['Public limited company', 'Sole trader', 'Ordinary partnership', 'An individual consumer'], answer: 0, explanation: 'A public limited company can offer shares to the public, subject to legal requirements.' },
    ],
    written: { prompt: 'Explain why a business might change its objectives over time.', points: ['Identify an initial objective and a later one.', 'Explain a change in circumstances.', 'Link the change in circumstances to the new objective.'] },
  },
  {
    id: 'location-success', name: 'Location and business success',
    notes: [
      'Location decisions may depend on transport links, access to customers, labour availability, costs and the needs of the business.',
      'Success can be assessed using different measures, such as profit, customer satisfaction or progress towards an objective.',
    ],
    questions: [
      { id: 'bus-location-01', prompt: 'Which factor could be important when choosing a factory location?', options: ['Transport links and delivery costs', 'The colour of an unrelated logo', 'A promise that demand cannot change', 'The time on a clock in a different country alone'], answer: 0, explanation: 'Transport links and delivery costs can affect access to materials and customers.' },
      { id: 'bus-location-02', prompt: 'Why might a business use more than one measure of success?', options: ['Different measures capture different objectives', 'One measure always explains all performance', 'Only revenue matters to every business', 'Customer satisfaction cannot vary'], answer: 0, explanation: 'A business may pursue several goals, so a single measure may not show the whole picture.' },
    ],
    written: { prompt: 'Explain two factors a retailer might consider when selecting a location.', points: ['Identify two distinct relevant factors.', 'Explain how each factor could affect costs or sales.', 'Link the factors to the retailer’s circumstances.'] },
  },
  {
    id: 'people', name: 'Communication, recruitment, training and motivation',
    notes: [
      'Two-way communication allows feedback, helping a sender check whether a message has been understood.',
      'Recruitment attracts applicants, selection chooses between them, and training develops employees’ skills. Motivation may involve financial and non-financial rewards.',
      'An organisational structure shows roles and reporting relationships; the chain of command indicates who is accountable to whom.',
    ],
    questions: [
      { id: 'bus-people-01', prompt: 'What is an advantage of two-way communication?', options: ['The receiver can provide feedback', 'The message can never be misunderstood', 'No response is possible', 'Training is always unnecessary'], answer: 0, explanation: 'Feedback allows the sender to check understanding and respond to questions.' },
      { id: 'bus-people-02', prompt: 'Which is a non-financial way to motivate an employee?', options: ['Recognising good work', 'Increasing hourly pay', 'Paying a cash bonus', 'Increasing commission'], answer: 0, explanation: 'Recognition can motivate without directly paying more money.' },
      { id: 'bus-people-03', prompt: 'What does a chain of command show?', options: ['Lines of authority and reporting', 'Only the names of a firm’s customers', 'How much cash is in the bank', 'The stages in the water cycle'], answer: 0, explanation: 'A chain of command shows reporting and authority relationships within an organisation.' },
    ],
    written: { prompt: 'Explain one benefit of training employees.', points: ['Identify a relevant benefit such as improved skills.', 'Explain how the skill could affect work.', 'Link that effect to the business or customers.'] },
  },
  {
    id: 'finance-cashflow', name: 'Finance and cash flow',
    notes: [
      'Sources of finance include internal sources such as retained profit and external sources such as loans. Each has costs and limitations.',
      'Net cash flow is cash inflows minus cash outflows for a period. Closing cash balance is opening balance plus net cash flow.',
    ],
    questions: [
      { id: 'bus-finance-01', prompt: 'Which is an internal source of finance?', options: ['Retained profit', 'A new bank loan', 'A supplier’s loan', 'A new share issue'], answer: 0, explanation: 'Retained profit is profit kept in the business rather than distributed.' },
      { id: 'bus-finance-02', prompt: 'How is net cash flow for a period calculated?', options: ['Cash inflows minus cash outflows', 'Revenue minus cost of sales', 'Assets minus liabilities', 'Selling price minus variable cost per unit'], answer: 0, explanation: 'Net cash flow is the difference between cash coming in and cash going out during the period.' },
    ],
    written: { prompt: 'Explain one reason why a business might prepare a cash-flow forecast.', points: ['Identify a possible use, such as anticipating a cash shortfall.', 'Explain how forecasts show expected inflows and outflows.', 'Explain an action the business could consider.'] },
  },
  {
    id: 'break-even', name: 'Costs and break-even',
    notes: [
      'Fixed costs do not vary with output in the short run; total variable costs change with output.',
      'Contribution per unit is selling price per unit minus variable cost per unit. Break-even output is fixed costs divided by positive contribution per unit. If this is not a whole number, rounding up gives the first whole-unit sales level at or above break-even.',
    ],
    questions: [
      { id: 'bus-cost-01', prompt: 'Which expression gives contribution per unit?', options: ['Selling price per unit minus variable cost per unit', 'Revenue minus total fixed cost', 'Cash inflow minus cash outflow', 'Assets minus liabilities'], answer: 0, explanation: 'Contribution per unit is the selling price per unit less the variable cost per unit.' },
      { id: 'bus-cost-02', prompt: 'What happens at break-even output in a simple break-even model?', options: ['Total revenue equals total cost', 'Revenue is always zero', 'Fixed costs become variable', 'The firm has the maximum possible profit'], answer: 0, explanation: 'At the break-even point, total revenue equals total cost; neither profit nor loss is made in that model.' },
    ],
    written: { prompt: 'Explain one limitation of a simple break-even chart.', points: ['Identify an assumption, such as a constant selling price.', 'Explain how conditions may differ in reality.', 'Explain how that may affect the estimate.'] },
  },
  {
    id: 'accounts', name: 'Financial documents and accounts',
    notes: [
      'Revenue from sales is selling price multiplied by quantity sold when the price is constant.',
      'Gross profit is revenue less cost of sales. Other expenses must be considered when assessing profit beyond gross profit.',
    ],
    questions: [
      { id: 'bus-accounts-01', prompt: 'How is revenue calculated when all units sell at the same price?', options: ['Selling price multiplied by quantity sold', 'Revenue minus cost of sales', 'Cash inflow minus cash outflow', 'Fixed costs divided by contribution'], answer: 0, explanation: 'Multiply the price per unit by the number of units sold.' },
      { id: 'bus-accounts-02', prompt: 'How is gross profit calculated?', options: ['Revenue minus cost of sales', 'Revenue minus every possible expense', 'Cash inflows minus cash outflows', 'Selling price divided by quantity'], answer: 0, explanation: 'Gross profit is the difference between revenue and cost of sales.' },
    ],
    written: { prompt: 'Explain why revenue alone is not enough to judge profitability.', points: ['State what revenue measures.', 'Recognise that the business also incurs costs.', 'Explain that high revenue can coexist with high costs and low profit or loss.'] },
  },
  {
    id: 'marketing', name: 'Market research and marketing mix',
    notes: [
      'Primary research collects new information for a particular purpose; secondary research uses information already collected.',
      'The marketing mix is often described using product, price, place and promotion. The elements should support the intended market.',
    ],
    questions: [
      { id: 'bus-marketing-01', prompt: 'Which is an example of primary market research?', options: ['A business surveys potential customers for its own new product', 'Reading an existing published industry report', 'Using a previously published government dataset', 'Reading last year’s newspaper article'], answer: 0, explanation: 'The survey collects new information for the business’s specific research purpose.' },
      { id: 'bus-marketing-02', prompt: 'Which belongs to the four Ps of the marketing mix?', options: ['Promotion', 'Precipitation', 'Photosynthesis', 'Plate tectonics'], answer: 0, explanation: 'Product, price, place and promotion are the four Ps.' },
    ],
    written: { prompt: 'Explain one advantage and one limitation of using a customer survey.', points: ['Identify a possible advantage of collecting information for a specific purpose.', 'Identify a limitation such as cost or an unrepresentative sample.', 'Explain how the limitation affects a decision.'] },
  },
];

export const BUSINESS_CALCULATIONS = [
  { id: 'bus-calc-cash-01', prompt: 'A hypothetical business has an opening cash balance of $500, inflows of $1,200 and outflows of $950. What is its closing cash balance in dollars?', answer: 750, solution: 'Net cash flow = 1,200 − 950 = $250. Closing balance = 500 + 250 = $750.' },
  { id: 'bus-calc-break-even-01', prompt: 'A hypothetical business has fixed costs of $10,000, a selling price of $25 per unit and variable costs of $15 per unit. How many whole units must it sell to break even?', answer: 1000, solution: 'Contribution per unit = 25 − 15 = $10. Break-even output = 10,000 ÷ 10 = 1,000 units.' },
  { id: 'bus-calc-gross-profit-01', prompt: 'A hypothetical business has revenue of $8,000 and cost of sales of $5,500. What is its gross profit in dollars?', answer: 2500, solution: 'Gross profit = revenue − cost of sales = 8,000 − 5,500 = $2,500.' },
];

export function businessTopic(id) {
  return BUSINESS_TOPICS.find((topic) => topic.id === id) || null;
}

export function markBusinessAnswer(question, selectedIndex) {
  if (!question || !Array.isArray(question.options) || !Number.isInteger(selectedIndex) || selectedIndex < 0 || selectedIndex >= question.options.length) return null;
  return selectedIndex === question.answer;
}

export function markBusinessCalculation(question, answer) {
  const value = String(answer ?? '').trim();
  if (!question || !/^-?\d+(?:\.\d+)?$/.test(value)) return null;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return null;
  return Math.abs(parsed - question.answer) < 0.000001;
}
