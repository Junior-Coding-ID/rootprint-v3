// shots.js — ROOTPRINT v1.2 "Full-Season Living-Beds & Golden Can Pass".
// Deterministic screenshot states, played through the REAL simulation
// (sim.js, untouched). Each ?shot= builds its state by playing the verified
// 18-day line day by day; no hand-placed state. Seed is fixed per shot, so
// every render is byte-identical.
//
// v1.2 line (verified by replay-v12.mjs in this build session: 102 checks,
// 0 failures, 0 blocked ticks):
//   shot-01 garden  = Spring Day 5, 7/8 beds alive, crate 0/9, coins 54.
//   shot-02 soil    = Summer Day 11, 7/8 beds alive, crate 7/9, coins 172.
//   shot-03 festival= Summer Day 12 after deliver, crate 9/9, coins 232, trophy.
//   shot-04 autumn  = Autumn Day 17, 7/8 beds alive, 3 Pumpkin ripe
//                     (beds idx 4,6,7 = screen BED 5,7,8) + 4 staged, coins 243.
// Bed indices here are 0-indexed (0-3 top row = BED 1-4; 4-7 bottom row).
//
// CORRECTIONS vs Gemini's Prompt 3 tables (found by the replay, kept here
// so nobody "fixes" them back):
//  (a) B5's Sunflower takes its Day-12 growth tick (3/4 -> 4/4, -16 fert)
//      BEFORE withering at the season turn, so its fertility is 12, not 28,
//      at end of Day 12 — cascading to 46 (D15) and 30 (D16) instead of
//      62/46. Growth stages, coins and checkpoints are unaffected.
//  (b) The optional Day 17-18 finish needs one extra compost on Day 17
//      (buy 1 for 6 coins after selling) or B5 starves on Day 18
//      (fertility 14 < 25). With the fix: Day-17-end coins 315, Day-18
//      coins 367, final score 425 (not Gemini's 321/373/431).
//  (c) Ripe Pumpkins are on 0-indexed beds 4,6,7 (screen BED 5,7,8);
//      staged ones are idx 1 (3/4), idx 3 (3/4), idx 5 (2/4), idx 2 (1/4).
//      NOTE: the "B5 2/4" in Gemini's staged list is 0-indexed idx 5
//      (screen BED 6), NOT screen BED 5 — BED 5 (idx 4) is ripe, so the
//      FINAL LOCK's autumn selected: 4 is correct as written.

import { createGame, plant, sweep, harvest, buySeeds, buyCompost, applyCompost, sell, deliverAll, endDay, isMature } from './sim.js';
import { CROPS } from './crops.js';

function step(fn, label) {
  const r = fn();
  if (r && r.ok === false) throw new Error(`v1.2 line failed at ${label}: ${r.reason}`);
  return r;
}

// endDay that refuses a blocked growth tick: a planted, unripe bed that
// ends the day thirsty or starved means the choreography is broken.
function endDayChecked(s, label) {
  const r = endDay(s);
  if (!r.ok) throw new Error(`endDay failed at ${label}: ${r.reason}`);
  for (const e of r.events) {
    if (/thirsty|starved/.test(e)) throw new Error(`blocked tick at ${label}: ${e}`);
  }
  return r;
}

function clone(s) {
  return JSON.parse(JSON.stringify(s));
}

// Spring Days 1-6 + Summer Days 7-12. Returns the Day-13-morning state
// plus the three Summer checkpoints.
export function playFestivalLine() {
  const s = createGame(1);
  const log = [];
  const checkpoints = {};

  // --- Spring Day 1: free seeds only (3 Radish + 3 Pea) ---
  step(() => plant(s, 0, 'radish'), 'D1 radish 0');
  step(() => plant(s, 1, 'radish'), 'D1 radish 1');
  step(() => plant(s, 2, 'radish'), 'D1 radish 2');
  step(() => plant(s, 4, 'pea'), 'D1 pea 4');
  step(() => plant(s, 5, 'pea'), 'D1 pea 5');
  step(() => plant(s, 6, 'pea'), 'D1 pea 6');
  step(() => sweep(s, 0, 1), 'D1 sweep 0,1');
  step(() => sweep(s, 4, 5), 'D1 sweep 4,5');
  step(() => sweep(s, 6, 6), 'D1 sweep 6');
  log.push(...endDayChecked(s, 'D1').events);

  // --- Spring Day 2: one more Pea bed ---
  step(() => buySeeds(s, 'pea', 1), 'D2 buy pea');
  step(() => plant(s, 3, 'pea'), 'D2 pea 3');
  step(() => sweep(s, 2, 3), 'D2 sweep 2,3');
  log.push(...endDayChecked(s, 'D2').events);

  // --- Spring Day 3: first Radish harvest + replant Pea ---
  step(() => harvest(s, 0), 'D3 harvest 0');
  step(() => harvest(s, 1), 'D3 harvest 1');
  step(() => harvest(s, 2), 'D3 harvest 2');
  step(() => sell(s, 'radish', 4), 'D3 sell 4 radish');
  step(() => buySeeds(s, 'pea', 2), 'D3 buy pea x2');
  step(() => buySeeds(s, 'radish', 1), 'D3 buy radish');
  step(() => plant(s, 0, 'pea'), 'D3 pea 0');
  step(() => plant(s, 1, 'pea'), 'D3 pea 1');
  step(() => plant(s, 7, 'radish'), 'D3 radish 7');
  step(() => sweep(s, 0, 1), 'D3 sweep 0,1');
  step(() => sweep(s, 3, 3), 'D3 sweep 3');
  step(() => sweep(s, 6, 7), 'D3 sweep 6,7');
  log.push(...endDayChecked(s, 'D3').events);

  // --- Spring Day 4: Pea harvest, hold one ripe bed ---
  step(() => harvest(s, 4), 'D4 harvest 4');
  step(() => harvest(s, 5), 'D4 harvest 5');
  step(() => sell(s, 'pea', 3), 'D4 sell 3 pea');
  step(() => buySeeds(s, 'radish', 3), 'D4 buy radish x3');
  step(() => plant(s, 4, 'radish'), 'D4 radish 4');
  step(() => plant(s, 5, 'radish'), 'D4 radish 5');
  step(() => sweep(s, 4, 5), 'D4 sweep 4,5');
  step(() => sweep(s, 6, 7), 'D4 sweep 6,7');
  log.push(...endDayChecked(s, 'D4').events);

  // --- Spring Day 5: SHOT-01 (garden) after the first sweep ---
  step(() => sweep(s, 4, 5), 'D5 sweep 4,5');
  checkpoints.garden = clone(s);
  step(() => sweep(s, 2, 3), 'D5 sweep 2,3');
  step(() => sweep(s, 6, 7), 'D5 sweep 6,7');
  step(() => harvest(s, 3), 'D5 harvest 3');
  step(() => harvest(s, 6), 'D5 harvest 6');
  step(() => harvest(s, 7), 'D5 harvest 7');
  log.push(...endDayChecked(s, 'D5').events);

  // --- Spring Day 6: sell the Spring surplus, keep 2 Radish in basket ---
  step(() => harvest(s, 0), 'D6 harvest 0');
  step(() => harvest(s, 1), 'D6 harvest 1');
  step(() => harvest(s, 4), 'D6 harvest 4');
  step(() => harvest(s, 5), 'D6 harvest 5');
  step(() => sell(s, 'radish', 6), 'D6 sell 6 radish');
  step(() => sell(s, 'pea', 15), 'D6 sell 15 pea');
  step(() => sweep(s, 0, 1), 'D6 sweep 0,1');
  step(() => sweep(s, 2, 3), 'D6 sweep 2,3');
  step(() => sweep(s, 4, 5), 'D6 sweep 4,5');
  log.push(...endDayChecked(s, 'D6').events);

  // --- Summer Day 7: festival crops in ---
  step(() => buySeeds(s, 'basil', 2), 'D7 buy basil x2');
  step(() => buySeeds(s, 'tomato', 1), 'D7 buy tomato');
  step(() => buySeeds(s, 'sunflower', 2), 'D7 buy sunflower x2');
  step(() => plant(s, 0, 'basil'), 'D7 basil 0');
  step(() => plant(s, 1, 'basil'), 'D7 basil 1');
  step(() => plant(s, 2, 'tomato'), 'D7 tomato 2');
  step(() => plant(s, 3, 'sunflower'), 'D7 sunflower 3');
  step(() => plant(s, 7, 'sunflower'), 'D7 sunflower 7');
  step(() => sweep(s, 0, 1), 'D7 sweep 0,1');
  step(() => sweep(s, 2, 3), 'D7 sweep 2,3');
  step(() => sweep(s, 6, 7), 'D7 sweep 6,7');
  log.push(...endDayChecked(s, 'D7').events);

  // --- Summer Day 8: one more Sunflower ---
  step(() => buySeeds(s, 'sunflower', 1), 'D8 buy sunflower');
  step(() => plant(s, 6, 'sunflower'), 'D8 sunflower 6');
  step(() => sweep(s, 2, 3), 'D8 sweep 2,3');
  step(() => sweep(s, 4, 5), 'D8 sweep 4,5');
  step(() => sweep(s, 6, 7), 'D8 sweep 6,7');
  log.push(...endDayChecked(s, 'D8').events);

  // --- Summer Day 9: first Basil harvest -> crate 4/9 ---
  step(() => harvest(s, 0), 'D9 harvest 0');
  step(() => harvest(s, 1), 'D9 harvest 1');
  step(() => deliverAll(s), 'D9 deliver');
  step(() => applyCompost(s, 0), 'D9 compost 0');
  step(() => buySeeds(s, 'tomato', 1), 'D9 buy tomato');
  step(() => buySeeds(s, 'sunflower', 1), 'D9 buy sunflower');
  step(() => buySeeds(s, 'basil', 1), 'D9 buy basil');
  step(() => plant(s, 0, 'tomato'), 'D9 tomato 0');
  step(() => plant(s, 4, 'basil'), 'D9 basil 4');
  step(() => plant(s, 5, 'sunflower'), 'D9 sunflower 5');
  step(() => sweep(s, 0, 1), 'D9 sweep 0,1');
  step(() => sweep(s, 2, 3), 'D9 sweep 2,3');
  step(() => sweep(s, 6, 7), 'D9 sweep 6,7');
  log.push(...endDayChecked(s, 'D9').events);

  // --- Summer Day 10: Tomato harvest -> crate 7/9; B4/B5 left dry on purpose ---
  step(() => harvest(s, 2), 'D10 harvest 2');
  step(() => deliverAll(s), 'D10 deliver');
  step(() => buySeeds(s, 'basil', 2), 'D10 buy basil x2');
  step(() => plant(s, 1, 'basil'), 'D10 basil 1');
  step(() => sweep(s, 0, 1), 'D10 sweep 0,1');
  step(() => sweep(s, 6, 7), 'D10 sweep 6,7');
  log.push(...endDayChecked(s, 'D10').events);

  // --- Summer Day 11: SHOT-02 (soil) before any sweep ---
  checkpoints.soil = clone(s);
  step(() => sweep(s, 4, 5), 'D11 sweep 4,5');
  step(() => sweep(s, 0, 1), 'D11 sweep 0,1');
  step(() => sweep(s, 2, 3), 'D11 sweep 2,3');
  log.push(...endDayChecked(s, 'D11').events);

  // --- Summer Day 12: SHOT-03 (festival) after the last Sunflower delivery ---
  step(() => harvest(s, 3), 'D12 harvest 3');
  step(() => deliverAll(s), 'D12 deliver');
  checkpoints.festival = clone(s);
  step(() => harvest(s, 0), 'D12 harvest 0');
  step(() => harvest(s, 1), 'D12 harvest 1');
  step(() => harvest(s, 4), 'D12 harvest 4');
  step(() => harvest(s, 6), 'D12 harvest 6');
  step(() => harvest(s, 7), 'D12 harvest 7');
  step(() => sell(s, 'tomato', 3), 'D12 sell 3 tomato');
  step(() => sell(s, 'basil', 4), 'D12 sell 4 basil');
  step(() => sell(s, 'sunflower', 4), 'D12 sell 4 sunflower');
  step(() => applyCompost(s, 6), 'D12 compost 6');
  step(() => sweep(s, 0, 1), 'D12 sweep 0,1');
  step(() => sweep(s, 4, 5), 'D12 sweep 4,5');
  step(() => sweep(s, 6, 7), 'D12 sweep 6,7');
  log.push(...endDayChecked(s, 'D12').events);

  return { state: s, checkpoints, log };
}

// Autumn line: staggered Pumpkins, Days 13-17. Returns the Day-17-morning
// state plus the autumn snapshot taken before any Day-17 harvest.
export function playAutumnLine() {
  const { state } = playFestivalLine();
  const s = state;
  const log = [];

  // --- Autumn Day 13: stock up, compost the three ripening beds + one spare ---
  step(() => buyCompost(s, 6), 'D13 buy compost x6');
  step(() => buySeeds(s, 'pumpkin', 8), 'D13 buy pumpkin x8');
  step(() => applyCompost(s, 4), 'D13 compost 4');
  step(() => applyCompost(s, 6), 'D13 compost 6');
  step(() => applyCompost(s, 7), 'D13 compost 7');
  step(() => applyCompost(s, 1), 'D13 compost 1');
  step(() => plant(s, 4, 'pumpkin'), 'D13 pumpkin 4');
  step(() => plant(s, 6, 'pumpkin'), 'D13 pumpkin 6');
  step(() => plant(s, 7, 'pumpkin'), 'D13 pumpkin 7');
  step(() => sweep(s, 2, 3), 'D13 sweep 2,3');
  step(() => sweep(s, 4, 5), 'D13 sweep 4,5');
  step(() => sweep(s, 6, 7), 'D13 sweep 6,7');
  log.push(...endDayChecked(s, 'D13').events);

  // --- Autumn Day 14: two more Pumpkins ---
  step(() => applyCompost(s, 1), 'D14 compost 1');
  step(() => applyCompost(s, 3), 'D14 compost 3');
  step(() => plant(s, 1, 'pumpkin'), 'D14 pumpkin 1');
  step(() => plant(s, 3, 'pumpkin'), 'D14 pumpkin 3');
  step(() => sweep(s, 0, 1), 'D14 sweep 0,1');
  step(() => sweep(s, 2, 3), 'D14 sweep 2,3');
  step(() => sweep(s, 6, 7), 'D14 sweep 6,7');
  log.push(...endDayChecked(s, 'D14').events);

  // --- Autumn Day 15: the sixth Pumpkin ---
  step(() => applyCompost(s, 5), 'D15 compost 5');
  step(() => plant(s, 5, 'pumpkin'), 'D15 pumpkin 5');
  step(() => sweep(s, 4, 5), 'D15 sweep 4,5');
  log.push(...endDayChecked(s, 'D15').events);

  // --- Autumn Day 16: the seventh Pumpkin (Rootprint penalty bed) ---
  step(() => plant(s, 2, 'pumpkin'), 'D16 pumpkin 2');
  step(() => sweep(s, 2, 3), 'D16 sweep 2,3');
  step(() => sweep(s, 6, 7), 'D16 sweep 6,7');
  log.push(...endDayChecked(s, 'D16').events);

  // --- Autumn Day 17: SHOT-04 (autumn) before any harvest ---
  const autumnShot = clone(s);
  return { state: s, autumnShot, log };
}

// Optional Day 17-18 finish, played by the playtest (not by the shots):
// harvest the 3 ripe Pumpkins, sell, feed B5 one compost so it does not
// starve on Day 18, then harvest the last two Pumpkins on Day 18.
// (Without the Day-17 compost, B5 starves: fertility 14 < 25.)
export function playFinish() {
  const { state } = playAutumnLine();
  const s = state;
  const log = [];
  step(() => harvest(s, 4), 'D17 harvest 4');
  step(() => harvest(s, 6), 'D17 harvest 6');
  step(() => harvest(s, 7), 'D17 harvest 7');
  step(() => sell(s, 'pumpkin', 6), 'D17 sell 6 pumpkin');
  step(() => buyCompost(s, 1), 'D17 buy compost');
  step(() => applyCompost(s, 5), 'D17 compost 5');
  step(() => sweep(s, 0, 1), 'D17 sweep 0,1');
  log.push(...endDayChecked(s, 'D17').events);
  const midCoins = s.coins;
  step(() => harvest(s, 1), 'D18 harvest 1');
  step(() => harvest(s, 3), 'D18 harvest 3');
  step(() => sell(s, 'pumpkin', 4), 'D18 sell 4 pumpkin');
  log.push(...endDayChecked(s, 'D18').events);
  return { state: s, midCoins, log };
}

export function buildShot(name) {
  if (name === 'garden') {
    const { checkpoints } = playFestivalLine();
    const state = checkpoints.garden;
    return { state, ui: { selected: 3, hover: -1, activeSeed: null, seedRects: {}, sweepAnim: { beds: [4, 5], t: 0.45 } } };
  }
  if (name === 'soil') {
    const { checkpoints } = playFestivalLine();
    const state = checkpoints.soil;
    return { state, ui: { selected: 3, hover: -1, activeSeed: null, seedRects: {}, sweepAnim: { beds: [4, 5], t: 0.35 } } };
  }
  if (name === 'festival') {
    const { checkpoints } = playFestivalLine();
    const state = checkpoints.festival;
    if (!state) throw new Error('festival checkpoint missing — crate never reached 9/9');
    return { state, ui: { selected: 0, hover: -1, activeSeed: null, seedRects: {}, sweepAnim: null } };
  }
  if (name === 'autumn') {
    const { autumnShot } = playAutumnLine();
    // selected 4 = BED 5, Pumpkin 4/4 RIPE (bottom panel shows a ripe Pumpkin).
    return { state: autumnShot, ui: { selected: 4, hover: -1, activeSeed: null, seedRects: {}, sweepAnim: null } };
  }
  throw new Error(`unknown shot: ${name}`);
}

export { CROPS, isMature };
