// Story, lessons and news for FarmFolio Club (theme F3: "Investing because TikTok said so").
// All game people, products and prices are FICTIONAL. Example numbers are invented.
// Real research is only used where labelled, with its limits stated.
// Step kinds: say, lesson, quiz, pick, evidence, choice. Choice effects: coins (net), save, loan (debt added), trust, ev (evidence score), flag, build.
window.WHO = {
  narr: ['📖', 'Story'], maya: ['🦉', 'Maya'], leo: ['🦊', 'Leo'], dana: ['🐝', 'Dana'], sam: ['🦁', 'Sam'], kai: ['🦚', 'Kai (influencer)'], dm: ['🎭', 'FundSupport (unknown account)']
};
window.CHAPTERS = [
{ id: 'c1', area: 'Decisions under risk and uncertainty', title: 'Hail on the horizon',
  unlock: { b: ['house'] },
  steps: [
    { k: 'say', who: 'narr', t: `You and three friends inherit a small farm and a shared jar of 100 coins. You call yourselves the FarmFolio Club. The plan: grow the farm into a village farm, then a grand farm, and decide every big money question together.` },
    { k: 'say', who: 'dana', t: `Every right answer fills our watering can 💧. Spend water in the Farm tab: plant a crop, water it, harvest it, then sell at the barn. Nothing grows by waiting. It grows when we learn.` },
    { k: 'say', who: 'maya', t: `I'll be treasurer. Every coin we lose is a coin we can't use to build.` },
    { k: 'say', who: 'dana', t: `The forecast says a 30% chance of hail this week. That is a number we can work with.` },
    { k: 'lesson', title: 'Risk or uncertainty?', t: `<b>Risk</b> means you know the possible outcomes and roughly how likely each is, like a 30% hail forecast. <b>Uncertainty</b> means you do not know the odds, like a brand-new product with no history. Real investing mixes both.<br><br><b>Expected value</b> multiplies each outcome by its chance. Example (invented): hail would ruin 100 coins of crops, with a 30% chance. Expected loss: 0.3 × 100 = 30 coins.<br><br>Higher possible return usually comes with higher risk. A good decision can still end badly, and a bad one can end well. Judge the decision, not only the result.` },
    { k: 'quiz', q: `Hail would ruin 100 coins of crops with a 30% chance. What is the expected loss?`, o: [`30 coins`, `70 coins`, `100 coins`], a: 0, why: `0.3 × 100 = 30 coins.` },
    { k: 'quiz', q: `Which is uncertainty rather than risk?`, o: [`A coin flip`, `A brand-new product with no history and no known odds`, `A dice roll`], a: 1, why: `With no history, nobody knows the odds.` },
    { k: 'choice', q: `A tarp costs 30 coins and would protect the crops. Buy it?`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `I weighed a 30% chance of a 100-coin loss against the 30-coin cost, and I know the worst case.`, s: 2 }, { l: `I looked at the forecast but not at the cost.`, s: 1 }, { l: `It just feels right.`, s: 0 }], fb: `Strong reasoning compares the odds, the size of the loss and the price of protection.` }, opts: [
      { l: `Buy the tarp (30 coins)`, coins: -30, flag: { tarp: 1 }, out: `You buy the tarp. No hail comes. Maya: "We paid for protection. That wasn't a waste, even though we were lucky."` },
      { l: `Skip it`, coins: 0, flag: { luckySkip: 1 }, out: `You skip the tarp. No hail comes. Sam: "Told you. Free savings." Dana: "A good outcome doesn't prove it was a good decision."` } ] }
  ] },
{ id: 'c2', area: 'Saving, inflation and compound interest', title: 'Bread costs more',
  unlock: { b: ['barn'], f: ['fund'] }, infl: 0.08,
  steps: [
    { k: 'say', who: 'maya', t: `The baker raised the price of bread again. Our jar buys less than it did last season.` },
    { k: 'lesson', title: 'Inflation and compound interest', widget: 'compound', t: `<b>Inflation</b> means prices rise over time, so the same coins buy less. Cash in a jar loses buying power.<br><br><b>Compound interest</b> pays interest on your interest. Example (invented): 100 coins at 5% a year becomes 105, then 110.25, then 115.76. Time matters more than size, so start early.<br><br>An <b>emergency fund</b> is savings kept for surprises, so a repair bill does not become a loan.` },
    { k: 'quiz', q: `100 coins grows 10% a year, compounded. What is it after 2 years?`, o: [`120`, `121`, `110`], a: 1, why: `100 × 1.1 × 1.1 = 121.` },
    { k: 'quiz', q: `Prices rise 3% a year and your cash earns 0%. Over time your cash...`, o: [`buys less`, `buys the same`, `buys more`], a: 0, why: `Inflation erodes buying power.` },
    { k: 'quiz', q: `What is an emergency fund for?`, o: [`Chasing hot tips`, `Surprise costs without borrowing`, `Luxury items`], a: 1, why: `It stops a surprise bill from turning into debt.` },
    { k: 'choice', q: `The club has spare coins. What do you do with 40 of them?`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `I considered inflation, interest and the chance of a surprise bill, and chose on that basis.`, s: 2 }, { l: `Saving or spending seems sensible.`, s: 1 }, { l: `Other people in the club said so.`, s: 0 }], fb: `Strong reasoning names what the money must do for you: protect, grow or build.` }, opts: [
      { l: `Move 40 into the Club Savings jar`, req: (S) => S.coins >= 40, reqT: `Needs 40 coins`, coins: -40, save: 40, flag: { fund: 1 }, out: `Maya opens the Club Savings jar. It pays interest every time the club finishes a chapter, and it will protect you later.` },
      { l: `Spend 40 on a new crop field`, req: (S) => S.coins >= 40, reqT: `Needs 40 coins`, coins: -40, build: 'field', flag: { spentAll: 1 }, out: `A new field is planted. Good for growth, but nothing is set aside for surprises.` },
      { l: `Keep it all as cash`, coins: 0, flag: { cash: 1 }, out: `Cash is safe from loss but not from inflation. Prices just rose 8%, so everything you build now costs more.` } ] }
  ] },
{ id: 'c3', area: 'Cognitive bias: overconfidence', title: `Sam's sure thing`,
  unlock: { f: ['upgrade'], b: ['coop'], c: ['corn'] },
  steps: [
    { k: 'say', who: 'sam', t: `I called the weather right every time. I'm 95% sure the grain price jumps next week. Put 60 coins on it.` },
    { k: 'say', who: 'dana', t: `Sam has been right 5 times out of 10 so far. I counted.` },
    { k: 'lesson', title: 'Overconfidence', t: `<b>Overconfidence</b> means believing you know more than you do. People often rate their accuracy higher than it really is.<br><br><b>Calibration</b> is the fix: if you say "90% sure", you should be right about 9 times in 10. Keep a decision journal. Write the prediction, the reason and the result.<br><br>One lucky win is not a track record. Skipping the tarp and staying dry was luck, not skill.` },
    { k: 'quiz', q: `Sam is "95% sure" but has been right 5 of 10 times. What does the record suggest?`, o: [`Sam's confidence is too high`, `Sam is always right`, `Records don't matter`], a: 0, why: `Confidence should match the track record.` },
    { k: 'quiz', q: `What helps fight overconfidence?`, o: [`Writing predictions and checking results later`, `Ignoring past mistakes`, `Only asking people who agree`], a: 0, why: `A journal shows how often you are really right.` },
    { k: 'choice', q: `Sam wants the club to back the grain bet.`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `Sam's 95% does not match a 5-in-10 record, so I decided on the evidence and how much I can afford to lose.`, s: 2 }, { l: `Sam sounds sure and a small risk is fine.`, s: 1 }, { l: `Sam is confident, so I trust that.`, s: 0 }], fb: `Strong reasoning checks the track record and limits the stake.` }, opts: [
      { l: `Back Sam with 60 coins`, req: (S) => S.coins >= 60, reqT: `Needs 60 coins`, coins: 20, flag: { followSam: 1 }, out: `The price jumps and you gain 20 coins. Sam: "See?! 95%!" Dana: "One win from a 5-in-10 record is luck, not proof."` },
      { l: `Test with 15 coins and log the result`, req: (S) => S.coins >= 15, reqT: `Needs 15 coins`, coins: 5, flag: { journal: 1 }, out: `The price jumps and the small bet returns 20 of 15 coins. The journal has its first entry. Sam is smug.` },
      { l: `Pass, and ask Sam to log predictions first`, coins: 0, flag: { journal: 1 }, out: `Sam grumbles but starts a journal. The price does jump. Sam is smug, but the club has not risked a coin.` } ] },
    { k: 'quiz', q: `The grain price did jump this time. What should the club conclude about Sam's 95%?`, o: [`One win is compatible with luck. Keep logging predictions`, `Sam is always right now`, `Back Sam fully next time`], a: 0, why: `Judge the decision process, not one result.` }
  ] },
{ id: 'c4', area: 'Cognitive bias: herding and FOMO', title: 'The line at the seed stall',
  unlock: { b: ['shop'] },
  steps: [
    { k: 'say', who: 'leo', t: `Everyone at the market is queuing for Lucky Lupin seeds! The post has thousands of likes. If the whole line wants them, they must be great.` },
    { k: 'lesson', title: 'Herding and FOMO', t: `<b>Herding</b> means copying the crowd instead of checking the facts. <b>FOMO</b> (fear of missing out) makes waiting feel risky. A crowd is not evidence. Popular things can be poor, and by the time a trend is loud, the easy gains may be gone.<br><br><b>Real research:</b> a 2023 FINRA Foundation and CFA Institute survey of US Gen Z (ages 18 to 25) found 48% learn about investing mainly through social media, and 50% say they made an investment because of FOMO. It is a US survey. It does not describe all young people.<br><br>Ask: what do I know that the crowd does not?` },
    { k: 'quiz', q: `Leo says the long line proves the seeds are good. What is wrong with that?`, o: [`A crowd is not evidence of quality`, `The line is too short`, `Seeds are always bad`], a: 0, why: `People may be copying each other. That is herding.` },
    { k: 'quiz', q: `The FINRA/CFA survey described...`, o: [`All young people worldwide`, `US Gen Z aged 18 to 25`, `Only professional investors`], a: 1, why: `Check who was surveyed before you generalise.` },
    { k: 'choice', q: `What does the club do about the Lupin seeds?`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `The line is not evidence of quality. I decided based on what data exists and what I could afford to lose.`, s: 2 }, { l: `I'm a bit unsure and went with my gut.`, s: 1 }, { l: `Lots of people want them and I don't want to miss out.`, s: 0 }], fb: `Strong reasoning separates popularity from evidence.` }, opts: [
      { l: `Join the line (25 coins)`, req: (S) => S.coins >= 25, reqT: `Needs 25 coins`, coins: -25, flag: { herd: 1 }, out: `The seeds are ordinary. You paid for the hype and the packaging.` },
      { l: `Check the germination rate first`, coins: 0, flag: { checked: 1 }, out: `Dana checks the seed data. Average seeds at an average price. You buy normal seeds elsewhere at the normal price.` },
      { l: `Ignore it`, coins: 0, out: `Nothing lost, nothing learned. Leo sulks a little.` } ] }
  ] },
{ id: 'c5', area: 'Hypotheses and evidence', title: 'The influencer with a hot token', req: { stage: 1, t: 'Grow your homestead into a Village farm (population 12) before the Valley Fair.' },
  unlock: { b: ['library', 'cowpen'] },
  steps: [
    { k: 'say', who: 'narr', t: `Valley Fair week. Kai, a lifestyle influencer with 900,000 followers (fictional), posts a video about a new token called PumpGrain.` },
    { k: 'say', who: 'kai', t: `I turned 100 coins into 1,000 in ONE week with PumpGrain! 🚀 Only 24 hours left to get in. Don't be the one who missed it. Not financial advice 😉 (#sponsored, in tiny text)` },
    { k: 'say', who: 'leo', t: `Everyone in the comments is buying. I'm in. We have to move NOW.` },
    { k: 'say', who: 'sam', t: `I can spot a winner. I'm certain this one is a winner.` },
    { k: 'say', who: 'dana', t: `Before we vote: what exactly is the claim, and what would prove it wrong?` },
    { k: 'lesson', title: 'Hypotheses and evidence', t: `A <b>hypothesis</b> is a claim you can test, such as "PumpGrain will rise tenfold". Strong evidence is independent, checkable and able to show the claim is wrong. Weak evidence: likes, testimonials, screenshots and people who gain when you buy.<br><br>Ask: Who is speaking? What do they gain? What are their qualifications? Are the risks explained? What would change my mind? Beware <b>survivorship bias</b>: you see the winners who post, not the many who lost.<br><br><b>Real research:</b> Euronews (13 Aug 2026) reports an analysis by BrokerListings.com, a broker comparison site, of 150 popular finance TikToks. More than 70% of creators showed no clear relevant background, and more than 60% of videos did not explain risks well. It was a small sample from a company, so treat it as a warning sign and not a law.` },
    { k: 'pick', q: `Which of Kai's lines are testable claims or warning signs? Select all that apply.`, o: [
      { l: `"100 coins into 1,000 in one week"`, c: 1 }, { l: `"Only 24 hours left"`, c: 1 }, { l: `"#sponsored" in tiny text`, c: 1 }, { l: `"The Valley Fair is this week"`, c: 0 }],
      why: `The big return is a claim to test. The deadline is pressure. The tiny sponsor note is a conflict of interest. The fair date is just a fact.` },
    { k: 'evidence', q: `Investigate. Open at least 4 of the 6 evidence cards.`, need: 4, cards: [
      { h: `Who is Kai?`, t: `The profile lists no finance qualifications. Bio: "travel and lifestyle".` },
      { h: `Who pays Kai?`, t: `The PumpGrain issuer sponsors the video. The disclosure is in tiny text at the end.` },
      { h: `The price chart`, t: `Up about 900% in three weeks, then down 40% in two days (fictional data). Few buyers move the price.` },
      { h: `The team`, t: `No named founders. No independent audit. The whitepaper repeats phrases from another token.` },
      { h: `The comments`, t: `Many accounts were created this week. Critical questions were deleted.` },
      { h: `Valley Finance Office`, t: `(Fictional regulator) "No registration found for PumpGrain. Be careful with offers promising fast gains."` }] },
    { k: 'quiz', q: `Leo: "Everyone in the comments is buying." Which bias?`, o: [`Herding`, `Confirmation bias`, `Overconfidence`], a: 0, why: `Copying the crowd instead of checking facts.` },
    { k: 'quiz', q: `Sam: "I'm certain this one is a winner." Which bias?`, o: [`Herding`, `Confirmation bias`, `Overconfidence`], a: 2, why: `Certainty with no evidence behind it.` },
    { k: 'quiz', q: `Leo only reads cheering comments and skips the "where is the audit?" questions. Which bias?`, o: [`Herding`, `Confirmation bias`, `Overconfidence`], a: 1, why: `He seeks only evidence that agrees with him.` },
    { k: 'quiz', q: `How should the club decide?`, o: [`Majority vote right now`, `Each member writes reasons and evidence privately first, then the group compares`, `Follow Kai because 900,000 people do`], a: 1, why: `Independent opinions first reduces herding and groupthink.`, adv: `Town Square tip: ask someone to argue the case AGAINST PumpGrain before voting.` },
    { k: 'choice', q: `The club decides on PumpGrain. What do you choose?`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `I used the evidence cards: who gains, who is accountable, and what I could lose, and I accept this could go to zero.`, s: 2 }, { l: `Some evidence looked weak but I couldn't decide.`, s: 1 }, { l: `Everyone is buying and the deadline is close.`, s: 0 }], fb: `Strong reasoning uses evidence and accepts uncertainty. Crowd pressure and deadlines are not evidence.` }, opts: [
      { l: `Invest 60 coins`, req: (S) => S.coins >= 60, reqT: `Needs 60 coins`, coins: -48, flag: { pump: 'all' }, out: `By Monday PumpGrain is down 80%. You sell what is left for 12 coins.` },
      { l: `Stake only 20 coins you can afford to lose`, req: (S) => S.coins >= 20, reqT: `Needs 20 coins`, coins: -16, flag: { pump: 'small' }, out: `PumpGrain falls 80%. You get 4 coins back. Position size limited the damage, but it was still a gamble.` },
      { l: `Wait a week and watch the evidence`, coins: 0, flag: { pump: 'wait' }, out: `PumpGrain collapses within days. Waiting kept you out. Dana logs what the club learned.` },
      { l: `Reject it and report the video`, coins: 0, flag: { pump: 'reject' }, out: `Valley Finance Office logs your report. The club agrees: no evidence, no investment.` }] }
  ] },
{ id: 'c6', area: 'Confirmation bias and borrowing', title: 'The pump breaks',
  unlock: { f: ['loans'], b: ['sheep'] }, infl: 0.08,
  steps: [
    { k: 'say', who: 'kai', t: `PumpGrain 2.0 is here! 🚀 Recover your losses fast! Early believers only!` },
    { k: 'say', who: 'leo', t: `I only read the posts that say it will bounce back. The doubters are just jealous.` },
    { k: 'lesson', title: 'Confirmation bias and the cost of borrowing', t: `<b>Confirmation bias</b> means we look for and remember evidence that supports what we already believe, and brush off evidence against it. Fix: actively look for the best argument against your idea and ask "what would change my mind?"<br><br>A <b>loan</b> is money you repay with <b>interest</b>. Example (invented): borrow 100 at 10% per period and you owe 110 after one period. Borrowing to chase a hype investment adds risk on top of risk, and the debt stays if the bet fails. Chasing losses is a classic trap.` },
    { k: 'evidence', q: `Read both sides before judging. Open all 4 posts.`, need: 4, cards: [
      { h: `Bullish post 1`, t: `"PumpGrain 2.0 will 10x. Trust me." (no data)` },
      { h: `Bullish post 2`, t: `"I'm up 300%! DM me to join." (screenshot only)` },
      { h: `Bearish post 1`, t: `"The first PumpGrain lost 80%. Where did the money go? No audit published."` },
      { h: `Bearish post 2`, t: `"Same wallet addresses as the first token. Smells like a repeat."` }] },
    { k: 'quiz', q: `You read only posts that agree with you. This is...`, o: [`Confirmation bias`, `Diversification`, `Compound interest`], a: 0, why: `Seek disconfirming evidence on purpose.` },
    { k: 'quiz', q: `You borrow 100 at 10% per period. How much do you owe after one period?`, o: [`100`, `110`, `120`], a: 1, why: `100 × 1.10 = 110.` },
    { k: 'say', who: 'narr', t: `The well pump breaks. The repair costs 60 coins and cannot wait.` },
    { k: 'choice', q: `How does the club pay for the repair?`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `I compared what each option costs, including interest, and what I can repay.`, s: 2 }, { l: `I need the repair done now.`, s: 1 }, { l: `We'll deal with the cost later.`, s: 0 }], fb: `Strong reasoning counts the full cost, including interest.` }, opts: [
      { l: `Use the emergency savings`, req: (S) => S.save >= 60, reqT: `Needs 60 in Club Savings`, setback: 1, save: -60, coins: 0, out: `You pay from savings. No debt, no panic. This is what an emergency fund is for.` },
      { l: `Borrow 60 coins at 10% per chapter`, loan: 60, coins: 0, out: `You borrow 60. The debt grows 10% each time the club finishes a chapter. Repay it in the Club Fund.` },
      { l: `Borrow 160 and put 100 on PumpGrain 2.0 (Leo's plan)`, loan: 160, coins: 0, flag: { chase: 1 }, out: `PumpGrain 2.0 vanishes overnight. The 100 coins are gone and the 160 debt remains.` },
      { l: `Delay the repair`, setback: 1, coins: -30, out: `The crops dry out while the club waits. Delay cost 30 coins.` }] }
  ] },
{ id: 'c7', area: 'Group decisions, groupthink and diversification', title: 'The unanimous vote',
  unlock: { b: ['square', 'bank'] },
  steps: [
    { k: 'say', who: 'sam', t: `Club vote: put ALL our spare coins into the Valley Silo Fund. It's the farm's future.` },
    { k: 'say', who: 'leo', t: `Yes! Obviously yes.` },
    { k: 'say', who: 'maya', t: `...Fine.` },
    { k: 'say', who: 'dana', t: `I have doubts, but I'll go along. Nobody else is worried.` },
    { k: 'lesson', title: 'Groupthink and diversification', t: `<b>Groupthink</b> happens when a group values agreement over honest evaluation. Signs: fast unanimity, doubters staying silent (self-censorship), and pressure on dissent.<br><br>Fixes: collect opinions in writing first, name a devil's advocate, invite outside views, and delay big votes.<br><br><b>Diversification</b> means spreading money across different things so one failure does not sink you. It does not remove risk or guarantee gains. Example (invented): 100 coins in one fund that fails leaves 0. Four unrelated holdings of 25, with one failing, leave 75.` },
    { k: 'quiz', q: `Maya and Dana have doubts but stay quiet. What is this called?`, o: [`Self-censorship`, `Compounding`, `Inflation`], a: 0, why: `Doubters stay silent, so the group sees false unanimity.` },
    { k: 'quiz', q: `Which is a groupthink fix?`, o: [`Naming a devil's advocate`, `Voting faster`, `Silencing doubters`], a: 0, why: `Someone must be responsible for arguing the other side.`, adv: `Town Square tip: let each member vote in writing before anyone speaks.` },
    { k: 'quiz', q: `What does diversification do?`, o: [`Guarantees a profit`, `Reduces the damage if one holding fails`, `Removes all risk`], a: 1, why: `It limits the damage of one failure. It cannot remove risk.` },
    { k: 'choice', q: `How does the club use its coins?`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `I considered what happens if one holding fails and heard the doubters before voting.`, s: 2 }, { l: `The club wants it, so I'll go with it.`, s: 1 }, { l: `Nobody objected, so it must be fine.`, s: 0 }], fb: `Strong reasoning tests what could go wrong and invites dissent.` }, opts: [
      { l: `All-in on the Silo Fund (80 coins)`, req: (S) => S.coins >= 80, reqT: `Needs 80 coins`, coins: -55, flag: { tower: 'all' }, out: `The single fund stumbles. You recover 25 of 80 coins. Everyone agreed, and everyone lost.` },
      { l: `Diversify: split 60 coins across 4 different things`, req: (S) => S.coins >= 60, reqT: `Needs 60 coins`, coins: 0, flag: { tower: 'div' }, out: `One part falls, two rise slightly, one stays flat. No jackpot, no disaster: you end where you started.` },
      { l: `Hold a written vote and a devil's advocate round first`, coins: 0, flag: { tower: 'wait' }, out: `Dana presents the case against, Sam the case for. The club agrees to diversify when it can.` }] }
  ] },
{ id: 'c8', area: 'Scams and the final test', title: 'The guaranteed message', req: { stage: 2, t: 'Grow your village into a Grand farm (population 24) before the final test.' },
  unlock: { b: ['tower'] },
  steps: [
    { k: 'say', who: 'narr', t: `The grand farm's hall opens. A direct message arrives for the whole club.` },
    { k: 'say', who: 'dm', t: `GUARANTEED 20% return EVERY WEEK. Limited spots! Send 50 coins to unlock withdrawals. Keep this private.` },
    { k: 'lesson', title: 'Scams and too-good-to-be-true offers', t: `Scam red flags: <b>guaranteed returns</b> (real investments carry risk), <b>urgency</b>, <b>secrecy</b>, <b>pay-to-withdraw fees</b>, unsolicited contact, and impersonation of officials or famous people.<br><br>Do the math: 20% a week would turn 100 coins into more than 1,000,000 in one year. Nobody can promise that.<br><br>Check the firm with your national regulator, search its name with "scam", and ask someone you trust. In real life, report scams to your bank and your national authority.` },
    { k: 'pick', q: `Which parts of the message are red flags? Select all that apply.`, o: [
      { l: `"Guaranteed 20% every week"`, c: 1 }, { l: `"Send 50 coins to unlock withdrawals"`, c: 1 }, { l: `"Keep this private"`, c: 1 }, { l: `The message arrived on a weekday`, c: 0 }],
      why: `Guarantees, pay-to-withdraw and secrecy are classic scam signs. The weekday means nothing.` },
    { k: 'quiz', q: `Why can nobody honestly guarantee 20% a week?`, o: [`Investments always involve risk`, `Banks forbid it`, `Weeks are too short`], a: 0, why: `Returns depend on uncertain events.` },
    { k: 'choice', q: `The club's final decision of the story.`, why: { q: `Explain your reasoning. Which statement best supports your choice?`, o: [{ l: `Guaranteed returns, upfront fees and secrecy are known red flags, and I checked them against the evidence.`, s: 2 }, { l: `It might be real. I'm not sure.`, s: 1 }, { l: `The message looks professional.`, s: 0 }], fb: `Strong reasoning checks red flags before money moves.` }, opts: [
      { l: `Send 50 coins`, req: (S) => S.coins >= 50, reqT: `Needs 50 coins`, coins: -50, flag: { scam: 'paid' }, out: `The account blocks you. The coins are gone. The club writes the lesson in its charter.` },
      { l: `Ignore it`, coins: 0, flag: { scam: 'ignored' }, out: `Safe, but others in the valley may fall for it.` },
      { l: `Report it and warn the club and neighbours`, coins: 0, flag: { scam: 'reported' }, out: `Valley Finance Office shares your warning with the valley.` }] }
  ] }
];

// News: appears when chapter index (at) begins. kind: fiction | research.
window.NEWS = [
  { id: 'n1', at: 0, kind: 'fiction', theme: 'Local news', title: 'Wet spring slows planting', body: `Farmers report soggy fields. The co-op says planting may slip by a week.`, q: `Which statement can you check by walking to the field?`, o: [`Fields are soggy`, `The harvest will be huge`, `Everyone loves the co-op`], a: 0 },
  { id: 'n2', at: 0, kind: 'fiction', theme: 'Chapter 1: risk', title: 'Hail warning: 30% chance this week', body: `The valley forecaster puts the chance of hail at 30%.`, q: `A 30% chance of hail means...`, o: [`Hail will not happen`, `About 3 in 10 similar weeks bring hail`, `Hail is certain`], a: 1 },
  { id: 'n3', at: 1, kind: 'fiction', theme: 'Chapter 2: inflation', title: 'Bread price edges up', body: `The baker's loaf rises from 2.0 to 2.2 coins (example numbers).`, q: `2.0 to 2.2 is what percentage rise?`, o: [`5%`, `10%`, `20%`], a: 1 },
  { id: 'n4', at: 2, kind: 'fiction', theme: 'Chapter 3: overconfidence', title: 'Farmer says: "I never lose"', body: `A farmer says he has never lost on a grain bet. Asked how many bets, he says two.`, q: `What is missing from his claim?`, o: [`A bigger sample and written records`, `More confidence`, `A louder voice`], a: 0 },
  { id: 'n5', at: 3, kind: 'fiction', theme: 'Chapter 4: herding', title: 'Lucky Lupin seeds trending', body: `A post about Lucky Lupin seeds has thousands of likes. The stall has a long line. No germination data is shown.`, q: `Which would be real evidence about the seeds?`, o: [`Number of likes`, `Independent germination test results`, `Length of the line`], a: 1 },
  { id: 'n6', at: 3, kind: 'research', theme: 'Real research · FINRA Foundation and CFA Institute, 2023', title: 'Gen Z investors in the US', link: 'https://www.finra.org/media-center/newsreleases/2023/finra-foundation-cfa-institute-research-focuses-gen-z-investors',
    body: `A survey of US Gen Z (ages 18 to 25) found 48% learn about investing and finances mainly through social media, and 50% say they made an investment driven by fear of missing out. 56% reported owning at least some investments. Limits: US only, ages 18 to 25, self-reported. It cannot be applied to all young people.`, q: `Can we say "half of young Europeans invest because of FOMO"?`, o: [`Yes`, `No. The survey covered US 18 to 25 year olds`], a: 1 },
  { id: 'n7', at: 4, kind: 'fiction', theme: 'Chapter 5: evidence', title: 'PumpGrain token jumps 900% in 3 weeks', body: `A new token, PumpGrain, is trending after an influencer video. Trading volume is thin. No audit is published.`, q: `What does a 900% rise over three weeks tell you about the next three?`, o: [`Nothing reliable`, `It will rise again`, `It will fall`], a: 0 },
  { id: 'n8', at: 4, kind: 'research', theme: 'Real research · reported by Euronews, 13 Aug 2026', title: 'Finfluencers on TikTok', link: 'https://www.euronews.com/2026/08/13/tiktoks-finfluencers-how-reliable-is-the-financial-advice-reaching-young-investors',
    body: `BrokerListings.com, a broker comparison site, analysed 150 popular finance TikToks (100,000+ views each). More than 70% of creators showed no clear relevant background or qualifications, and more than 60% of videos did not adequately explain risks. Some content on budgeting, debt, emergency savings and long-term investing was useful. Limits: 150 videos, analysed by a company that sells comparisons. The article does not state the region or the date of the analysis.`, q: `Why treat this finding with care?`, o: [`Small sample from a commercial site`, `It was published on a Thursday`, `It is about TikTok only`], a: 0 },
  { id: 'n9', at: 5, kind: 'fiction', theme: 'Chapter 5 follow-up', title: 'PumpGrain falls 80%', body: (S) => S.fl.pump === 'all' || S.fl.pump === 'small' ? `PumpGrain lost 80% in days. Late buyers, including some in the valley, are stuck. Kai's video was quietly deleted.` : `PumpGrain lost 80% in days. Kai's video was quietly deleted. Valley Finance Office says people who waited for evidence avoided the loss.`, q: `Which bias made late buyers feel safe buying?`, o: [`Herding`, `Compounding`, `Diversification`], a: 0 },
  { id: 'n10', at: 5, kind: 'fiction', theme: 'Chapter 6: borrowing', title: 'Valley loan rates rise', body: `Local lenders now charge 10% per period on small loans (example number).`, q: `You borrow 100 at 10% per period. Owed after one period?`, o: [`100`, `110`, `120`], a: 1 },
  { id: 'n11', at: 6, kind: 'fiction', theme: 'Chapter 7: groupthink', title: 'Club chat votes 4 to 0', body: `A neighbouring club voted 4 to 0 for one big bet. Two members later said they had doubts but kept quiet.`, q: `Which is a groupthink symptom?`, o: [`Unanimity while doubters stay silent`, `Open debate`, `Reviewing evidence`], a: 0 },
  { id: 'n12', at: 7, kind: 'fiction', theme: 'Chapter 8: scams', title: 'Fake "guaranteed" investment messages spread', body: `Valley Finance Office warns of messages promising guaranteed weekly returns and asking for upfront fees.`, q: `Which phrase is a red flag?`, o: [`"Guaranteed 20% weekly"`, `"Past performance is no guarantee"`, `"Read the risks"`], a: 0 }
];
