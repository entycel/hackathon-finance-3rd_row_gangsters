// Starter lessons. Replace or extend with the content from the team's lesson doc.
// Rules: no invented tax rates or laws. All amounts are labelled examples.
window.LESSONS = [
  { id: 'm1.l1', module: 'Budgeting', title: 'Needs, wants, savings',
    text: 'A budget splits your income before you spend it. Needs come first: rent, food, transport. Wants come next. Savings are the part you keep for later. A common starting idea is to save something every single month, even a small amount. (Example amounts only.)',
    qs: [
      { id: 'm1.l1.q1', q: 'Which of these is a need?', o: ['Streaming subscription', 'Rent', 'Concert ticket'], a: 1, why: 'Housing is a need. The others are wants.' },
      { id: 'm1.l1.q2', q: 'When should you decide how much to save?', o: ['After you spend', 'Before you spend', 'Only at year end'], a: 1, why: 'Pay yourself first. Whatever is left is easier to spend than to save.' } ] },
  { id: 'm2.l1', module: 'Saving', title: 'Emergency fund',
    text: 'An emergency fund is cash set aside for surprises: a broken phone, a repair, a gap between jobs. Many guides suggest building towards a few months of essential costs. Without one, a surprise bill often turns into debt.',
    qs: [
      { id: 'm2.l1.q1', q: 'What is an emergency fund for?', o: ['Holidays', 'Unexpected costs', 'Buying shares'], a: 1, why: 'It protects you from surprise bills.' },
      { id: 'm2.l1.q2', q: 'What happens with a surprise bill and no savings?', o: ['Nothing', 'You may need to borrow', 'Prices drop'], a: 1, why: 'Borrowing adds interest on top of the bill.' } ] },
  { id: 'm3.l1', module: 'Compound interest', title: 'Interest on interest',
    text: 'Compound interest means you earn interest on your savings and on the interest already earned. Example: 100 coins at 10% a year becomes 110, then 121, then 133.1. Starting early matters more than starting big.',
    qs: [
      { id: 'm3.l1.q1', q: '100 coins grows 10% a year, compounded. What is it after 2 years?', o: ['120', '121', '110'], a: 1, why: '100 x 1.1 x 1.1 = 121.' },
      { id: 'm3.l1.q2', q: 'What helps compounding most?', o: ['Time', 'Luck', 'Spending more'], a: 0, why: 'More time means more rounds of interest on interest.' } ] },
  { id: 'm4.l1', module: 'Loans', title: 'The cost of borrowing',
    text: 'A loan lets you use money now and pay it back later with interest. The rate is the price of borrowing. A higher rate or a longer time means you pay back more. Borrow to buy something that earns or lasts, and check you can afford the repayments.',
    qs: [
      { id: 'm4.l1.q1', q: 'What does the interest rate tell you?', o: ['The price of borrowing', 'The loan length', 'Your credit score'], a: 0, why: 'It is the cost of using someone else\'s money.' },
      { id: 'm4.l1.q2', q: 'Which loan costs less overall, same size?', o: ['Lower rate', 'Higher rate', 'They cost the same'], a: 0, why: 'A lower rate means less interest.' } ] },
  { id: 'm5.l1', module: 'Investing', title: 'Risk and return',
    text: 'Higher possible returns usually come with bigger swings and a real chance of loss. Spreading money across different assets (diversifying) reduces the damage if one falls. Only invest money you will not need soon.',
    qs: [
      { id: 'm5.l1.q1', q: 'Why diversify?', o: ['To guarantee profit', 'To reduce the damage of one bad asset', 'To avoid saving'], a: 1, why: 'Diversification limits risk. It does not remove it.' },
      { id: 'm5.l1.q2', q: 'Higher expected return usually means...', o: ['Higher risk', 'No risk', 'Lower costs'], a: 0, why: 'Risk and return go together.' } ] }
];
