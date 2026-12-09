// Club Academy: an 8-topic investing course. Original questions, written for this game.
// "Source-based" = concepts from the cited guides. "Club scenario" = fictional. All money is fictional.
// Sources: CSA "Investing Basics" guide (Canada); Scribd "Beginner's Guide to Asset Allocation" (only the listing summary was readable);
// Investor.gov (US SEC); FINRA Foundation/CFA Institute (2023, US); Euronews (13 Aug 2026). None describe Lithuanian rules.
(function () {
  const CSA = { t: 'CSA, Investing Basics (Canada)', u: 'https://nssc.novascotia.ca/sites/default/files/Investing_Basics_E.pdf' };
  const SCR = { t: 'Beginner\'s Guide to Asset Allocation (Scribd, summary only)', u: 'https://www.scribd.com/document/565577664/Beginners-Guide-to-Asset-Allocation' };
  const IG = { t: 'Investor.gov: Introduction to investing (US)', u: 'https://www.investor.gov/introduction-investing' };
  const IGF = { t: 'Investor.gov: How to avoid fraud (US)', u: 'https://www.investor.gov/protect-your-investments/fraud/how-avoid-fraud' };
  const EN = { t: 'Euronews, 13 Aug 2026 (finfluencers)', u: 'https://www.euronews.com/2026/08/13/tiktoks-finfluencers-how-reliable-is-the-financial-advice-reaching-young-investors' };
  let n = 0;
  // Q(difficulty, kind, question, theory, [right, why], [wrong1, why], [wrong2, why]); the correct slot rotates for variety.
  const Q = (d, k, q, th, r, w1, w2) => { const pos = n++ % 3, arr = [w1, w2]; arr.splice(pos, 0, r); return { d, k, q, th, o: arr.map((x) => x[0]), e: arr.map((x) => x[1]), a: pos }; };
  window.ACAD_REWARD = { E: [5, 6], M: [8, 10], H: [12, 14] };
  window.ACAD_DIFF = { E: 'Easy', M: 'Medium', H: 'Hard' };
  window.ACADEMY = [
  { id: 'L1', ch: 0, title: 'What investing actually means', src: [CSA, IG],
    scene: `The club has 100 coins in the jar. Leo says it is "doing nothing". Maya wants to know if the coins are saved, invested or just sitting there.`,
    learn: [`Investing means putting money to work so it can earn more money, usually over a longer time. You expect a return, but nothing is guaranteed and you can lose money.`, `It differs from gambling and get-rich-quick schemes because it starts with a plan, and from saving, which keeps money safe and easy to reach for near-term needs.`],
    qs: [
      Q('E', 'Concept', `Which description fits investing best?`, `Investing is a planned use of money for a possible return over time, with risk and no guarantee.`,
        [`Putting money to work in assets, with a plan, hoping to earn a return while accepting risk`, `Correct. A plan, a possible return and accepted risk are the core of investing.`], [`Putting money somewhere that is certain to grow quickly`, `No investment can promise certain, quick growth. That is the language of get-rich-quick schemes.`], [`Making a one-off bet on a lucky outcome`, `That is closer to gambling. Investing starts with a plan, not luck.`]),
      Q('M', 'Concept', `Why is a high potential return not the same as a guaranteed return?`, `Returns depend on future events nobody controls. "Potential" means possible, not promised.`,
        [`The outcome depends on future events that nobody can control`, `Correct. Potential describes what could happen, not what will.`], [`Because regulators ban every kind of guarantee`, `Some products do carry guarantees, but a high return and a guarantee do not normally come together.`], [`Because returns are only affected by inflation`, `Many things affect returns, such as business results and market moves, not only inflation.`]),
      Q('M', 'Scenario', `The club will need 30 coins for fencing in one month. Which place suits those 30 coins best?`, `Money needed soon belongs where it is safe and easy to reach, not where its value can swing.`,
        [`A safe, easy-to-reach savings jar`, `Correct. A short deadline leaves no time to recover from a drop.`], [`A new, unproven token because its price is jumping`, `A price that jumps can also fall, and you need the money in a month.`], [`Shares in one company because shares are owners' stakes`, `Prices can drop just when you need to sell, so they suit longer goals better.`]),
      Q('H', 'Decision', `Leo says: "Invest every coin, saving earns nothing." Maya says the club needs 40 of its 100 coins for repairs in two months. What is the most sensible next step in the game?`, `Match each pot of money to when it is needed. Money for near-term needs should stay accessible.`,
        [`Keep the 40 coins accessible and only consider investing the rest after checking goals and risks`, `Correct. Separate the near-term pot, then make a plan for the rest.`], [`Invest all 100 and hope repairs wait`, `That puts the repair money at risk of a drop right before it is needed.`], [`Keep all 100 in the jar forever`, `Fine for short needs, but the club also has longer goals where the plan could include investing.`])
    ] },
  { id: 'L2', ch: 1, title: 'Goals and time horizons', src: [CSA, IG],
    scene: `Sam wants a cow pen in two seasons. Dana wants a grand silo in twelve. Both talk about "the same pile of coins".`,
    learn: [`A financial goal has an amount and a deadline. Your time horizon is how long until you need the money. Writing goals down makes the choice of investments easier.`, `Short horizons leave little time to recover from a fall, so safer places are usually used. Long horizons leave more time to ride out ups and downs, though that is never a guarantee.`],
    qs: [
      Q('E', 'Concept', `What is a time horizon?`, `The time horizon is the length of time until the money is needed.`,
        [`How long until you need the money`, `Correct.`], [`How fast an investment grows`, `That is the growth rate, not the time horizon.`], [`How long a company has existed`, `Company age is a different fact from your own deadline.`]),
      Q('M', 'Concept', `Why might someone saving for a goal in two years choose a different risk level than someone saving for twenty years?`, `Less time means less chance to recover from a drop. More time gives room to wait out swings, with no promise of recovery.`,
        [`With two years there is little time to recover from a fall. Twenty years leaves more time, though nothing is certain`, `Correct. Time to recover is the key difference.`], [`Because long-term investments never lose value`, `Long-term investments can still fall, and may stay down.`], [`Because short-term goals always pay more`, `Goal length does not decide returns.`]),
      Q('M', 'Scenario', `The club has two goals: a cow pen in 2 seasons and a silo in 12 seasons. A big market drop hits. Which goal is more exposed to harm?`, `A near deadline gives little time to wait for prices to recover.`,
        [`The cow pen, because the deadline is close`, `Correct. There is little time to wait for a recovery.`], [`The silo, because 12 is a bigger number`, `A longer wait generally gives more time to recover.`], [`Both exactly the same`, `The deadlines differ, so exposure differs.`]),
      Q('H', 'Decision', `Kai says: "Long-term holders always win, so put your pen money into PumpGrain." The pen is due in 2 seasons. What is wrong with the advice?`, `Evidence must match the situation. A long-term argument does not fit a short deadline, and "always" is an unsupported claim.`,
        [`It uses a long-term argument for a short goal, and "always win" is not evidence`, `Correct. The claim does not fit the deadline and has no proof.`], [`Nothing, since long-term holders never lose`, `No such rule exists, and the pen deadline is short.`], [`It is wrong only because Kai is famous`, `Fame is not the issue. The mismatch and the missing evidence are.`])
    ] },
  { id: 'L3', ch: 2, title: 'Risk tolerance, risk and return', src: [CSA, IG],
    scene: `Sam would panic if the club's coins fell 10%. Leo would shrug at 40%. The club must agree on one plan.`,
    learn: [`Higher potential returns come with higher risk. No investment offers a high return with no risk.`, `Risk tolerance is personal. It depends on how you react to swings, when you need the money, your debts and other income. A common test is whether you can sleep at night with the risk.`],
    qs: [
      Q('E', 'Concept', `Which statement about risk and return is true?`, `Risk and potential return rise together. There is no high-return, risk-free investment.`,
        [`Higher potential returns usually come with higher risk`, `Correct.`], [`Risk-free investments pay the highest returns`, `Safer choices usually pay less.`], [`Risk only matters for beginners`, `Everyone faces investment risk.`]),
      Q('M', 'Concept', `Which of these influences a person's risk tolerance?`, `Tolerance depends on goals, timing, reactions to losses, debts and other income.`,
        [`How they would react to a big drop and when they need the money`, `Correct. Both shape how much risk is comfortable.`], [`The brand of the investment app`, `An app brand does not change how much risk you can handle.`], [`How many followers an influencer has`, `Followers say nothing about your own tolerance.`]),
      Q('M', 'Scenario', `Sam would panic at a 10% fall and Leo would shrug at 40%. How should the club set its plan?`, `Group decisions work best with a shared plan tied to goals and horizons, with different tolerances discussed openly.`,
        [`Discuss each member's tolerance and goals, then agree a plan that all can live with`, `Correct. Open discussion avoids one loud voice deciding.`], [`Let Leo decide because he is calmest`, `One member's tolerance does not fit everyone, and Sam may feel ignored.`], [`Ignore tolerance and copy a popular video`, `A video does not know the club's goals or comfort level.`]),
      Q('H', 'Decision', `A seller says: "High returns, zero risk, join today." What is the most reliable first conclusion?`, `Because higher potential returns normally carry higher risk, a claim of both is a warning sign. Ask for details.`,
        [`The claim conflicts with how risk and return work, so ask what the risks are and get independent evidence`, `Correct. Check the claim before deciding.`], [`It must be a rare exception, so join fast`, `Urgency plus "no risk" is what to question.`], [`Zero risk is believable if the seller is confident`, `Confidence is not evidence.`])
    ] },
  { id: 'L4', ch: 3, title: 'Stocks, bonds and cash equivalents', src: [CSA],
    scene: `Three offers reach the club: shares in Valley Mill, a 3-season Valley Council bond, and a Co-op savings jar. Nobody can say how they differ.`,
    learn: [`A <b>stock</b> is a share of ownership in a company. Returns can come from price rises and dividends, with no guarantee, and prices can swing.`, `A <b>bond</b> is a loan to a government or company. You normally receive interest and your money back at the end of the term. Some bonds are safer, while "junk" bonds pay more but carry more risk.`, `<b>Cash equivalents</b>, such as savings and treasury bills, are very safe and easy to reach, but pay low returns.`],
    qs: [
      Q('E', 'Concept', `What is the difference between stocks, bonds and cash equivalents?`, `Stocks are ownership, bonds are loans, and cash equivalents are very safe short-term holdings with low returns.`,
        [`Stocks are ownership shares, bonds are loans that pay interest, and cash equivalents are very safe, easy-to-reach holdings with low returns`, `Correct.`], [`Stocks are loans, bonds are ownership, cash is the riskiest`, `Reversed. Stocks are ownership and bonds are loans.`], [`They are the same thing with different names`, `They differ in what you own or lend, and in risk and return.`]),
      Q('M', 'Concept', `What does a bond buyer normally receive?`, `A bondholder lends money for a set term and gets interest plus the face value at maturity, if the issuer can pay.`,
        [`Interest, and the face value back at the end of the term`, `Correct.`], [`Voting rights and a share of profits`, `That describes stock ownership.`], [`A promise that the price never falls`, `Bond prices can move, and weaker issuers can fail to pay.`]),
      Q('M', 'Scenario', `The club needs 30 coins in one season. Which of the three offers fits that need best?`, `A near deadline favours safe, easy-to-reach cash equivalents over holdings whose prices can swing.`,
        [`The Co-op savings jar`, `Correct. It is easy to reach, with low risk.`], [`Valley Mill shares because owners can profit`, `Share prices can fall right before you need the money.`], [`The 3-season bond because it pays interest`, `The term runs past the deadline, so the money is not available when needed.`]),
      Q('H', 'Decision', `Leo says: "Bonds are risk-free, so put everything in the Valley Mill bond." Which response is most accurate?`, `Bonds are generally safer than stocks but not free of risk. The issuer's strength and the bond type matter.`,
        [`Bonds can be relatively safe, but not risk-free, and a weaker issuer means more risk`, `Correct. Check who issues the bond and what could go wrong.`], [`Bonds never lose money, so go all in`, `No investment is risk-free, and a weak issuer may fail to pay.`], [`Bonds are always worse than stocks`, `Neither is always better. They suit different goals.`])
    ] },
  { id: 'L5', ch: 4, title: 'Asset allocation', src: [CSA, SCR],
    scene: `Maya draws three buckets on the barn wall: stocks, bonds and cash. "First we choose how much goes in each bucket," she says. "Then we pick what goes in the buckets."`,
    learn: [`<b>Asset allocation</b> means deciding how to split money across asset classes such as stocks, bonds and cash. The guides say to decide this first, based on your goals, your time horizon and your risk tolerance, and only then to choose specific investments.`, `Different people can have sensible but different mixes. This game does not tell you which mix to use. (The Scribd guide also names rebalancing, which means checking now and then whether your mix has drifted. Only its short summary was readable, so this game goes no further.)`],
    qs: [
      Q('E', 'Concept', `Which factors should influence an investor's asset allocation?`, `Goals, time horizon and risk tolerance all shape the mix.`,
        [`All three: goals, time horizon and risk tolerance`, `Correct. Each one matters.`], [`Only what is trending online`, `Trends say nothing about your situation.`], [`Only the highest recent return`, `Past returns do not decide a suitable mix.`]),
      Q('M', 'Concept', `What does asset allocation decide?`, `It sets the split between asset classes before choosing individual investments.`,
        [`How money is split across stocks, bonds and cash, before picking specific investments`, `Correct.`], [`Which single stock to buy today`, `That comes after the allocation.`], [`The date of the next market drop`, `Nobody can decide or predict that.`]),
      Q('M', 'Scenario', `Club A needs money for a coop in 1 season. Club B saves for a silo in 15 seasons. What can be said about their mixes?`, `Different horizons can reasonably lead to different mixes. There is no single best mix for everyone.`,
        [`They may reasonably choose different mixes because their horizons differ`, `Correct.`], [`They must pick the same mix`, `Different horizons usually mean different needs.`], [`Club B should copy Club A`, `Club A's short deadline does not fit Club B's goal.`]),
      Q('H', 'Decision', `Leo says: "Copy the influencer's mix: 100% one new token." What should the club check first?`, `An allocation is personal. A stranger does not know your goals, horizon or comfort with risk.`,
        [`Whether it fits the club's own goals, horizon and risk tolerance, and what evidence supports it`, `Correct. Allocation starts with your own situation.`], [`How many people copied it`, `Copying is not evidence of fit.`], [`Whether the influencer posts daily`, `Posting often says nothing about suitability.`])
    ] },
  { id: 'L6', ch: 5, title: 'Diversification', src: [CSA, SCR, IG],
    scene: `After PumpGrain, Maya asks: "What if all our coins had gone in one place?" Dana says there is a word for the opposite.`,
    learn: [`<b>Diversification</b> means spreading money across different investments. They react differently to events, interest rates and business conditions, so a poor performer can be partly offset by others. The classic image is not putting all your eggs in one basket.`, `Diversification can reduce damage, but it does not remove risk or guarantee gains.`],
    qs: [
      Q('E', 'Concept', `What does diversification mean?`, `Spreading money across different investments so one poor performer hurts less.`,
        [`Spreading money across different investments so one poor performer hurts less`, `Correct.`], [`Putting everything into the best performer`, `That is concentration, the opposite of diversification.`], [`Selling everything when prices fall`, `That is reacting to a fall, not spreading risk.`]),
      Q('M', 'Concept', `Why can putting all the club's money into one company be risky?`, `If that one company struggles, nothing else offsets the loss.`,
        [`If that company fails or falls, the whole stake is hit and nothing offsets it`, `Correct.`], [`Because companies cannot make profit`, `Many do. The risk is having only one.`], [`Because it breaks a law`, `It is legal. It is just risky.`]),
      Q('M', 'Scenario', `In a downturn the Valley Mill shares fall 20% while a Council bond holds steady. How could diversification have helped?`, `Different holdings can react differently, so a steady holding cushions a falling one. Losses are not removed.`,
        [`The steadier bond would partly offset the fall in the shares`, `Correct. The mix softens the blow.`], [`It would have made the shares rise`, `Diversification does not change what one holding does.`], [`It would have removed all losses`, `It can reduce damage but not remove risk.`]),
      Q('H', 'Decision', `Which setup is best diversified?`, `Diversification needs holdings that do not all depend on the same thing.`,
        [`Wheat plots, a Council bond and a savings jar`, `Correct. Different types react differently to events.`], [`Three wheat plots in the same valley`, `They all depend on the same crop and weather.`], [`Five tokens recommended by the same influencer`, `They share one source of ideas, so they may fail together.`])
    ] },
  { id: 'L7', ch: 6, title: 'Evaluating investment opportunities', src: [CSA],
    scene: `A Valley startup, GreenLedger, asks the club for coins. Its pitch is short and glossy. Dana opens a notebook and writes: "Questions".`,
    learn: [`Before you invest, ask: How will this make money, and what must happen for the value to rise? What are the total fees, including penalties for selling early? What are the specific risks, and could I lose some or all of it? How easily can I sell? Does it fit my goals and risk tolerance?`, `Never invest in something you do not understand, and never sign documents you have not read.`],
    qs: [
      Q('E', 'Concept', `Which questions should the club ask before investing in an unfamiliar opportunity?`, `Understand how it earns, what it costs, what could go wrong, how to exit, and whether it fits.`,
        [`How does it make money, what are the fees and risks, how easily can we sell, and does it fit our goals?`, `Correct.`], [`How many people are talking about it?`, `Popularity is not an answer about the investment itself.`], [`How fast do we need to decide?`, `Urgency is a pressure tactic, not a due-diligence question.`]),
      Q('M', 'Scenario', `A company offers potentially high returns but gives very little information about its business. What should the club do?`, `If you cannot see how it earns or what the risks are, you cannot judge it. Do not invest in what you do not understand.`,
        [`Pause and ask for clear information. If it stays unclear, do not invest`, `Correct. No information means no way to assess risk.`], [`Invest a small amount to find out`, `A small amount can still be lost, and you will not know more.`], [`Invest because high returns are exciting`, `Excitement is not evidence.`]),
      Q('M', 'Concept', `GreenLedger charges a fee on sale and a penalty for selling in the first two seasons. Why do these matter?`, `Fees and penalties reduce returns and limit your flexibility to sell.`,
        [`They reduce what you keep and make it harder to sell when you need cash`, `Correct.`], [`They do not matter if the return is high`, `Costs still cut into returns, and penalties can lock money in.`], [`They only matter to professionals`, `Everyone pays costs.`]),
      Q('H', 'Decision', `The club is split 3 to 2 on a token, and nobody can say how it makes money. Which process fits a group that wants to decide on evidence, not hype?`, `Group decisions improve when claims are tested with evidence, not just counted as votes.`,
        [`Write the unanswered questions, give each member one to research, and decide only if the evidence answers them`, `Correct. Evidence comes first, not the head count.`], [`Go with the majority`, `A vote shows opinions, not whether the token works.`], [`Let the most confident member decide`, `Confidence is not evidence.`])
    ] },
  { id: 'L8', ch: 7, title: 'Misleading promises and social media hype', src: [EN, IGF, CSA],
    scene: `A reel goes viral in the valley: "Guaranteed 30% in a month, spots closing!" Leo is already reaching for the coin jar.`,
    learn: [`Be wary of guaranteed high returns, urgency, vague explanations and sellers who gain when you buy. Popularity is not proof. A 2026 Euronews report on a BrokerListings.com analysis of 150 popular finance TikToks found over 70% of creators showed no clear qualifications. That was a small sample, and the region and date were not stated.`, `Investor.gov (US) advises care before sharing contact details with investment promoters and reporting suspected fraud to regulators. The CSA guide (Canada) points to separate material on fraud. Rules differ by country, so check your own national regulator. Nothing here describes Lithuanian rules.`],
    qs: [
      Q('E', 'Scenario', `An influencer promises a guaranteed 30% return. What should the club investigate first?`, `Real investments carry risk, so a guarantee is itself a red flag. Ask who benefits and how the return would be produced.`,
        [`Whether anyone can honestly guarantee that, who gains, and what independent evidence exists`, `Correct. Test the claim before anything else.`], [`How quickly they can join`, `Speed is what the promoter wants.`], [`How many followers the influencer has`, `Followers are not evidence.`]),
      Q('M', 'Concept', `Which combination is the strongest sign of hype?`, `Pressure plus guarantees plus missing risk information is a classic warning pattern.`,
        [`A deadline, a guaranteed high return and no explanation of risk`, `Correct.`], [`A written document that lists fees and risks`, `That is what good information looks like.`], [`A sensible, tested plan`, `A tested plan is the opposite of hype.`]),
      Q('M', 'Scenario', `Leo says: "That reel has 2 million likes, so it must be checked." Why is that wrong?`, `Likes measure attention, not accuracy.`,
        [`Likes measure attention, not whether the claims are true`, `Correct.`], [`Likes are always fake`, `Some may be real, but still not proof.`], [`Reels are always honest`, `Many are not, and few explain risks.`]),
      Q('H', 'Decision', `Which is the best starting point for evidence about an investment? (Fictional options.)`, `Written, checkable information from a regulated seller beats stories and clips, though you should still verify it.`,
        [`A written document with fees and risks from a seller who is registered with a regulator you can check`, `Correct. Still verify it independently.`], [`A friend's story about a big win`, `One story ignores the many people who lost.`], [`A viral clip with many comments`, `Comments can be bought or deleted.`])
    ] }
  ];
})();
