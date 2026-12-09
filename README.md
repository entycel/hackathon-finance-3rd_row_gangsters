# FarmFolio

Hackathon app · MNG304 Topic 08 · F3 "Investing because TikTok said so"

Question: how might we help a group of young people make investment decisions together based on evidence, not hype?

## What it is
A story game. A young investment club grows a homestead into a village farm and then a grand farm. Each chapter teaches one idea through a situation the club meets, then asks the player to decide.

- Theory: decisions under risk and uncertainty; overconfidence, herding and confirmation bias; group decisions and groupthink; hypotheses and evidence.
- Practical topics: saving, inflation, compound interest, borrowing, diversification, scams.
- Farm loop: plant crops, water them with 💧 earned only by learning, harvest, feed animals (chickens, cows, sheep unlock later in the story), and sell goods at the barn. Nothing grows by waiting, so there is no time-skipping exploit.
- Chapters unlock in order. Buildings, upgrades and the Club Fund appear only after the chapter that unlocks them.
- No month skipping, no passive income. Coins come from quizzes, evidence checks and reasoning.
- Reasoning rewards depend on how well the player explains a decision, never on which option pays off. Outcomes are consequences only, and one risky bet pays off by luck on purpose.
- News unlocks with the story. Fictional news is labelled. Real research is labelled, linked and shown with its limits.

## Research used (checked against the original pages)
- FINRA Foundation and CFA Institute (2023): US Gen Z aged 18 to 25. 48% learn mainly via social media, 50% made an investment driven by FOMO, 56% own some investments.
- Euronews, 13 Aug 2026, on a BrokerListings.com analysis of 150 popular finance TikToks: over 70% of creators showed no clear qualifications, over 60% of videos did not explain risks well. Small sample from a broker comparison site. Region and date not stated.

- Investor.gov (US SEC), Introduction to investing: saving vs investing, all investments involve risk, diversification, compound growth, fraud advice. The 7 to 10% figure it quotes is a rough estimate, not a promise. US-focused.
- Investopedia's "3 S's of simple investing" could not be fetched, so nothing from it is used.

## Run
Open `public/index.html`. No build step, backend or dependencies. Progress saves in localStorage. Deployed as static assets with `wrangler.jsonc`.

## Content rules
No invented tax rates or laws. People, products, prices and news in the game are fictional. This is education, not financial advice, and no real money is involved.
