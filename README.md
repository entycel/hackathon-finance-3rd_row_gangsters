# Coin Valley

Hackathon app · MNG304 Topic 10 · F4 "Money basics nobody taught us"

A Duolingo-style learning path joined to an isometric city-builder. Players learn money basics, earn XP and coins, and grow a small farm into a town and then a city.

## Who it is for
Young people (18–29) getting ready for a first job or flat.

## What the app does
- Learn: short lessons and quizzes (`public/src/lessons.js`). Answers earn XP and coins. Levels unlock buildings.
- City: build, upgrade and demolish on an 8x8 isometric map. Stages: Farm, Town (pop 10), City (pop 40).
- Money: budget slider (auto-save), savings with compound interest, loans, three assets with different risk.
- Simulated economy: monthly income and upkeep, inflation, random events, emergency loans when cash runs out.
- Goal: City stage and 10,000 net worth.

## Run
Open `public/index.html` in a browser. No build step, no backend, no dependencies. Progress saves in localStorage.

## Content rule
Lesson text must not invent tax rates or laws. Example amounts are labelled as examples. Starter lessons are placeholders for the team's full lesson set.

All data in this app is invented example data.
