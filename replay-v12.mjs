// replay-v12.mjs — LANGKAH 0: replay garis 18 hari Gemini v1.2 lewat sim.js ASLI.
// Fresh-write di sesi build ini. Bukan bagian dari repo (tidak di-commit).
// Usage: node /tmp/replay-v12.mjs
import {
  createGame, plant, sweep, harvest, buySeeds, buyCompost, applyCompost,
  sell, deliverAll, endDay, isMature, crateCount,
} from '/home/hatch/workspace/bounty-00h30-03des/gardening-v3/game/src/sim.js';

let fails = 0;
let blockedTicks = 0;
function must(name, cond, detail = '') {
  if (cond) console.log(`  PASS ${name}`);
  else { fails++; console.log(`  FAIL ${name} ${detail}`); }
}
function ok(name, r) {
  if (!r || r.ok === false) { fails++; console.log(`  FAIL ${name}: ${r ? r.reason : 'no result'}`); throw new Error(`blocked at ${name}`); }
  return r;
}
function snap(s) { return JSON.parse(JSON.stringify(s)); }
function plantedBeds(s) { return s.beds.filter((b) => b.crop).length; }
function bedStr(s) {
  return s.beds.map((b, i) => `B${i + 1}:${b.crop ? `${b.crop} ${b.growth}/${{ radish: 2, pea: 3, basil: 2, tomato: 3, sunflower: 4, pumpkin: 4 }[b.crop]} m${b.moisture} f${b.fertility} last=${b.lastFamily || '-'}` : `empty m${b.moisture} f${b.fertility} last=${b.lastFamily || '-'}`}`).join(' | ');
}
function doEndDay(s, label) {
  const r = endDay(s);
  if (!r.ok) { fails++; console.log(`  FAIL endDay ${label}: ${r.reason}`); throw new Error('endDay failed'); }
  for (const e of r.events) {
    if (/thirsty|starved/.test(e)) { blockedTicks++; console.log(`  !! BLOCKED TICK ${label}: ${e}`); }
  }
  return r;
}

const s = createGame(1);
const ck = {};

// ================= SPRING =================
console.log('--- D1 ---');
ok('plant B0 radish', plant(s, 0, 'radish'));
ok('plant B1 radish', plant(s, 1, 'radish'));
ok('plant B2 radish', plant(s, 2, 'radish'));
ok('plant B4 pea', plant(s, 4, 'pea'));
ok('plant B5 pea', plant(s, 5, 'pea'));
ok('plant B6 pea', plant(s, 6, 'pea'));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (4,5)', sweep(s, 4, 5));
ok('sweep (6)', sweep(s, 6, 6));
doEndDay(s, 'D1');
console.log(`  D1 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D1 B0 Rad 1/2 75/72', s.beds[0].crop === 'radish' && s.beds[0].growth === 1 && s.beds[0].moisture === 75 && s.beds[0].fertility === 72, JSON.stringify(s.beds[0]));
must('D1 B2 Rad 1/2 30/72', s.beds[2].growth === 1 && s.beds[2].moisture === 30 && s.beds[2].fertility === 72, JSON.stringify(s.beds[2]));
must('D1 B4 Pea 1/3 75/68', s.beds[4].growth === 1 && s.beds[4].moisture === 75 && s.beds[4].fertility === 68, JSON.stringify(s.beds[4]));

console.log('--- D2 ---');
ok('buy 1 pea', buySeeds(s, 'pea', 1));
ok('plant B3 pea', plant(s, 3, 'pea'));
ok('sweep (2,3)', sweep(s, 2, 3));
doEndDay(s, 'D2');
console.log(`  D2 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D2 coins 25', s.coins === 25, `coins=${s.coins}`);
must('D2 B0,B1,B2 Rad RIPE', [0, 1, 2].every((i) => isMature(s.beds[i])), bedStr(s));
must('D2 B3 Pea 1/3 55/78', s.beds[3].growth === 1 && s.beds[3].moisture === 55 && s.beds[3].fertility === 78, JSON.stringify(s.beds[3]));
must('D2 B4 Pea 2/3 55/56', s.beds[4].growth === 2 && s.beds[4].moisture === 55 && s.beds[4].fertility === 56, JSON.stringify(s.beds[4]));
must('D2 B7 empty 10/100', s.beds[7].crop === null && s.beds[7].moisture === 10 && s.beds[7].fertility === 100, JSON.stringify(s.beds[7]));

console.log('--- D3 ---');
ok('harvest B0', harvest(s, 0));
ok('harvest B1', harvest(s, 1));
ok('harvest B2', harvest(s, 2));
ok('sell 4 radish', sell(s, 'radish', 4));
ok('buy 2 pea', buySeeds(s, 'pea', 2));
ok('buy 1 radish', buySeeds(s, 'radish', 1));
ok('plant B0 pea', plant(s, 0, 'pea'));
ok('plant B1 pea', plant(s, 1, 'pea'));
ok('plant B7 radish', plant(s, 7, 'radish'));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (3)', sweep(s, 3, 3));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D3');
console.log(`  D3 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D3 coins 36', s.coins === 36, `coins=${s.coins}`);
must('D3 B0 Pea 1/3 80/52', s.beds[0].growth === 1 && s.beds[0].moisture === 80 && s.beds[0].fertility === 52, JSON.stringify(s.beds[0]));
must('D3 B3 Pea 2/3 80/66', s.beds[3].growth === 2 && s.beds[3].moisture === 80 && s.beds[3].fertility === 66, JSON.stringify(s.beds[3]));
must('D3 B4 Pea 3/3 RIPE 35/44', isMature(s.beds[4]) && s.beds[4].moisture === 35 && s.beds[4].fertility === 44, JSON.stringify(s.beds[4]));
must('D3 B7 Rad 1/2 35/92', s.beds[7].growth === 1 && s.beds[7].moisture === 35 && s.beds[7].fertility === 92, JSON.stringify(s.beds[7]));

console.log('--- D4 ---');
ok('harvest B4', harvest(s, 4));
ok('harvest B5', harvest(s, 5));
ok('sell 3 pea', sell(s, 'pea', 3));
ok('buy 3 radish', buySeeds(s, 'radish', 3));
ok('plant B4 radish', plant(s, 4, 'radish'));
ok('plant B5 radish', plant(s, 5, 'radish'));
ok('sweep (4,5)', sweep(s, 4, 5));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D4');
console.log(`  D4 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D4 coins 54', s.coins === 54, `coins=${s.coins}`);
must('D4 B0 Pea 2/3 60/40', s.beds[0].growth === 2 && s.beds[0].moisture === 60 && s.beds[0].fertility === 40, JSON.stringify(s.beds[0]));
must('D4 B2 empty 15/84 (cracked dry)', s.beds[2].crop === null && s.beds[2].moisture === 15 && s.beds[2].fertility === 84, JSON.stringify(s.beds[2]));
must('D4 B3 Pea 3/3 RIPE 60/54', isMature(s.beds[3]) && s.beds[3].moisture === 60 && s.beds[3].fertility === 54, JSON.stringify(s.beds[3]));
must('D4 B4 Rad 1/2 60/54', s.beds[4].growth === 1 && s.beds[4].moisture === 60 && s.beds[4].fertility === 54, JSON.stringify(s.beds[4]));
must('D4 B7 Rad 2/2 RIPE 60/84', isMature(s.beds[7]) && s.beds[7].moisture === 60 && s.beds[7].fertility === 84, JSON.stringify(s.beds[7]));
console.log(`  NOTE D4 B6 moisture actual=${s.beds[6].moisture} (Gemini table says 60; B6 is ripe, immaterial)`);

console.log('--- D5 (shot-01 garden) ---');
ok('sweep (4,5)', sweep(s, 4, 5));
ck.garden = snap(s);
console.log(`  GARDEN CLONE: day=${ck.garden.day} coins=${ck.garden.coins} crate=${crateCount(ck.garden)} sweepsLeft=${ck.garden.sweepsLeft} planted=${plantedBeds(ck.garden)} | ${bedStr(ck.garden)}`);
must('garden day 5', ck.garden.day === 5, `day=${ck.garden.day}`);
must('garden crate 0', crateCount(ck.garden) === 0, `crate=${crateCount(ck.garden)}`);
must('garden coins 54', ck.garden.coins === 54, `coins=${ck.garden.coins}`);
must('garden sweepsLeft 2', ck.garden.sweepsLeft === 2, `sweepsLeft=${ck.garden.sweepsLeft}`);
must('garden 7 planted beds', plantedBeds(ck.garden) === 7, `planted=${plantedBeds(ck.garden)}`);
must('garden B2 empty moisture<40', ck.garden.beds[2].crop === null && ck.garden.beds[2].moisture < 40, JSON.stringify(ck.garden.beds[2]));
must('garden >=3 growth stages', new Set(ck.garden.beds.filter((b) => b.crop).map((b) => b.growth)).size >= 3, 'stages');
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (6,7)', sweep(s, 6, 7));
ok('harvest B3', harvest(s, 3));
ok('harvest B6', harvest(s, 6));
ok('harvest B7', harvest(s, 7));
doEndDay(s, 'D5');
console.log(`  D5 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D5 B0 Pea 3/3 RIPE 40/28', isMature(s.beds[0]) && s.beds[0].moisture === 40 && s.beds[0].fertility === 28, JSON.stringify(s.beds[0]));
must('D5 B2 empty 40/94', s.beds[2].crop === null && s.beds[2].moisture === 40 && s.beds[2].fertility === 94, JSON.stringify(s.beds[2]));
must('D5 B4 Rad 2/2 RIPE 80/46', isMature(s.beds[4]) && s.beds[4].moisture === 80 && s.beds[4].fertility === 46, JSON.stringify(s.beds[4]));

console.log('--- D6 ---');
ok('harvest B0', harvest(s, 0));
ok('harvest B1', harvest(s, 1));
ok('harvest B4', harvest(s, 4));
ok('harvest B5', harvest(s, 5));
ok('sell 6 radish', sell(s, 'radish', 6));
ok('sell 15 pea', sell(s, 'pea', 15));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (4,5)', sweep(s, 4, 5));
doEndDay(s, 'D6');
console.log(`  D6 end: day=${s.day} coins=${s.coins} basket radish=${s.harvest.radish} | ${bedStr(s)}`);
must('D6 coins 225', s.coins === 225, `coins=${s.coins}`);
must('D6 2 radish left in basket', s.harvest.radish === 2, `radish=${s.harvest.radish}`);
must('D6 compost intact 3', s.compost === 3, `compost=${s.compost}`);

// ================= SUMMER =================
console.log('--- D7 ---');
ok('buy 2 basil', buySeeds(s, 'basil', 2));
ok('buy 1 tomato', buySeeds(s, 'tomato', 1));
ok('buy 2 sunflower', buySeeds(s, 'sunflower', 2));
ok('plant B0 basil', plant(s, 0, 'basil'));
ok('plant B1 basil', plant(s, 1, 'basil'));
ok('plant B2 tomato', plant(s, 2, 'tomato'));
ok('plant B3 sunflower', plant(s, 3, 'sunflower'));
ok('plant B7 sunflower', plant(s, 7, 'sunflower'));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D7');
console.log(`  D7 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D7 coins 200', s.coins === 200, `coins=${s.coins}`);
must('D7 B0 Basil 1/2 75/48', s.beds[0].growth === 1 && s.beds[0].moisture === 75 && s.beds[0].fertility === 48, JSON.stringify(s.beds[0]));
must('D7 B2 Tomato 1/3 75/88', s.beds[2].growth === 1 && s.beds[2].moisture === 75 && s.beds[2].fertility === 88, JSON.stringify(s.beds[2]));
must('D7 B3 Sun 1/4 75/76', s.beds[3].growth === 1 && s.beds[3].moisture === 75 && s.beds[3].fertility === 76, JSON.stringify(s.beds[3]));

console.log('--- D8 ---');
ok('buy 1 sunflower', buySeeds(s, 'sunflower', 1));
ok('plant B6 sunflower', plant(s, 6, 'sunflower'));
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (4,5)', sweep(s, 4, 5));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D8');
console.log(`  D8 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D8 coins 193', s.coins === 193, `coins=${s.coins}`);
must('D8 B0 Basil 2/2 RIPE 50/40', isMature(s.beds[0]) && s.beds[0].moisture === 50 && s.beds[0].fertility === 40, JSON.stringify(s.beds[0]));
must('D8 B6 Sun 1/4 75/76', s.beds[6].growth === 1 && s.beds[6].moisture === 75 && s.beds[6].fertility === 76, JSON.stringify(s.beds[6]));

console.log('--- D9 ---');
ok('harvest B0', harvest(s, 0));
ok('harvest B1', harvest(s, 1));
ok('deliverAll', deliverAll(s));
ok('compost B0', applyCompost(s, 0));
ok('buy 1 tomato', buySeeds(s, 'tomato', 1));
ok('buy 1 sunflower', buySeeds(s, 'sunflower', 1));
ok('buy 1 basil', buySeeds(s, 'basil', 1));
ok('plant B0 tomato', plant(s, 0, 'tomato'));
ok('plant B4 basil', plant(s, 4, 'basil'));
ok('plant B5 sunflower', plant(s, 5, 'sunflower'));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D9');
console.log(`  D9 end: day=${s.day} coins=${s.coins} crate=${crateCount(s)} | ${bedStr(s)}`);
must('D9 coins 178', s.coins === 178, `coins=${s.coins}`);
must('D9 crate 4/9', crateCount(s) === 4, `crate=${crateCount(s)}`);
must('D9 compost 2 left', s.compost === 2, `compost=${s.compost}`);
must('D9 B0 Tomato 1/3 70/58', s.beds[0].growth === 1 && s.beds[0].moisture === 70 && s.beds[0].fertility === 58, JSON.stringify(s.beds[0]));
must('D9 B4 Basil 1/2 50/68', s.beds[4].growth === 1 && s.beds[4].moisture === 50 && s.beds[4].fertility === 68, JSON.stringify(s.beds[4]));
must('D9 B7 Sun 3/4 75/52', s.beds[7].growth === 3 && s.beds[7].moisture === 75 && s.beds[7].fertility === 52, JSON.stringify(s.beds[7]));

console.log('--- D10 ---');
ok('harvest B2', harvest(s, 2));
ok('deliverAll', deliverAll(s));
ok('buy 2 basil', buySeeds(s, 'basil', 2));
ok('plant B1 basil', plant(s, 1, 'basil'));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D10');
console.log(`  D10 end: day=${s.day} coins=${s.coins} crate=${crateCount(s)} | ${bedStr(s)}`);
must('D10 coins 172', s.coins === 172, `coins=${s.coins}`);
must('D10 crate 7/9', crateCount(s) === 7, `crate=${crateCount(s)}`);
must('D10 B1 Basil 1/2 75/36 (penalty)', s.beds[1].growth === 1 && s.beds[1].moisture === 75 && s.beds[1].fertility === 36, JSON.stringify(s.beds[1]));
must('D10 B4 Basil 2/2 RIPE 25/60 dry', isMature(s.beds[4]) && s.beds[4].moisture === 25 && s.beds[4].fertility === 60, JSON.stringify(s.beds[4]));
must('D10 B5 Sun 2/4 25/44 dry', s.beds[5].growth === 2 && s.beds[5].moisture === 25 && s.beds[5].fertility === 44, JSON.stringify(s.beds[5]));

console.log('--- D11 (shot-02 soil) ---');
ck.soil = snap(s);
console.log(`  SOIL CLONE: day=${ck.soil.day} coins=${ck.soil.coins} crate=${crateCount(ck.soil)} sweepsLeft=${ck.soil.sweepsLeft} planted=${plantedBeds(ck.soil)} | ${bedStr(ck.soil)}`);
must('soil day 11', ck.soil.day === 11, `day=${ck.soil.day}`);
must('soil crate 7', crateCount(ck.soil) === 7, `crate=${crateCount(ck.soil)}`);
must('soil coins 172', ck.soil.coins === 172, `coins=${ck.soil.coins}`);
must('soil sweepsLeft 3', ck.soil.sweepsLeft === 3, `sweepsLeft=${ck.soil.sweepsLeft}`);
must('soil 7 planted beds', plantedBeds(ck.soil) === 7, `planted=${plantedBeds(ck.soil)}`);
must('soil B4,B5 dry m=25', ck.soil.beds[4].moisture === 25 && ck.soil.beds[5].moisture === 25, `m4=${ck.soil.beds[4].moisture} m5=${ck.soil.beds[5].moisture}`);
ok('sweep (4,5)', sweep(s, 4, 5));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (2,3)', sweep(s, 2, 3));
doEndDay(s, 'D11');
console.log(`  D11 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D11 B0 Tomato 3/3 RIPE 75/34', isMature(s.beds[0]) && s.beds[0].moisture === 75 && s.beds[0].fertility === 34, JSON.stringify(s.beds[0]));
must('D11 B1 Basil 2/2 RIPE 75/22', isMature(s.beds[1]) && s.beds[1].moisture === 75 && s.beds[1].fertility === 22, JSON.stringify(s.beds[1]));
must('D11 B5 Sun 3/4 45/28', s.beds[5].growth === 3 && s.beds[5].moisture === 45 && s.beds[5].fertility === 28, JSON.stringify(s.beds[5]));

console.log('--- D12 (shot-03 festival) ---');
ok('harvest B3', harvest(s, 3));
ok('deliverAll', deliverAll(s));
ck.festival = snap(s);
console.log(`  FESTIVAL CLONE: day=${ck.festival.day} coins=${ck.festival.coins} crate=${crateCount(ck.festival)} crateDone=${ck.festival.crateDone} trophy=${ck.festival.trophy} planted=${plantedBeds(ck.festival)} | ${bedStr(ck.festival)}`);
must('festival day 12', ck.festival.day === 12, `day=${ck.festival.day}`);
must('festival crate 9', crateCount(ck.festival) === 9, `crate=${crateCount(ck.festival)}`);
must('festival crateDone', ck.festival.crateDone === true, `crateDone=${ck.festival.crateDone}`);
must('festival trophy', ck.festival.trophy === true, `trophy=${ck.festival.trophy}`);
must('festival coins 232', ck.festival.coins === 232, `coins=${ck.festival.coins}`);
must('festival 6 planted beds', plantedBeds(ck.festival) === 6, `planted=${plantedBeds(ck.festival)}`);
ok('harvest B0', harvest(s, 0));
ok('harvest B1', harvest(s, 1));
ok('harvest B4', harvest(s, 4));
ok('harvest B6', harvest(s, 6));
ok('harvest B7', harvest(s, 7));
ok('sell 3 tomato', sell(s, 'tomato', 3));
ok('sell 4 basil', sell(s, 'basil', 4));
ok('sell 4 sunflower', sell(s, 'sunflower', 4));
ok('compost B6', applyCompost(s, 6));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (4,5)', sweep(s, 4, 5));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D12');
console.log(`  D12 end: day=${s.day} coins=${s.coins} compost=${s.compost} | ${bedStr(s)}`);
must('D12 coins 335', s.coins === 335, `coins=${s.coins}`);
must('D12 compost 1 left', s.compost === 1, `compost=${s.compost}`);
must('D12 B5 withered Sunflower (wither-tick: grew 3/4->4/4 then withered, f=12)', s.beds[5].crop === null && s.beds[5].lastFamily === 'Flower' && s.beds[5].fertility === 12, JSON.stringify(s.beds[5]));
must('D12 B6 70/68', s.beds[6].moisture === 70 && s.beds[6].fertility === 68, JSON.stringify(s.beds[6]));

// ================= AUTUMN =================
console.log('--- D13 ---');
ok('buy 6 compost', buyCompost(s, 6));
ok('buy 8 pumpkin', buySeeds(s, 'pumpkin', 8));
ok('compost B4', applyCompost(s, 4));
ok('compost B6', applyCompost(s, 6));
ok('compost B7', applyCompost(s, 7));
ok('compost B1', applyCompost(s, 1));
ok('plant B4 pumpkin', plant(s, 4, 'pumpkin'));
ok('plant B6 pumpkin', plant(s, 6, 'pumpkin'));
ok('plant B7 pumpkin', plant(s, 7, 'pumpkin'));
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (4,5)', sweep(s, 4, 5));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D13');
console.log(`  D13 end: day=${s.day} coins=${s.coins} compost=${s.compost} | ${bedStr(s)}`);
must('D13 coins 243', s.coins === 243, `coins=${s.coins}`);
must('D13 compost 3 left', s.compost === 3, `compost=${s.compost}`);
must('D13 B4 Pmp 1/4 80/84', s.beds[4].growth === 1 && s.beds[4].moisture === 80 && s.beds[4].fertility === 84, JSON.stringify(s.beds[4]));
must('D13 B6 Pmp 1/4 80/82', s.beds[6].growth === 1 && s.beds[6].moisture === 80 && s.beds[6].fertility === 82, JSON.stringify(s.beds[6]));
must('D13 B7 Pmp 1/4 80/60', s.beds[7].growth === 1 && s.beds[7].moisture === 80 && s.beds[7].fertility === 60, JSON.stringify(s.beds[7]));
must('D13 B1 empty 55/72', s.beds[1].crop === null && s.beds[1].moisture === 55 && s.beds[1].fertility === 72, JSON.stringify(s.beds[1]));

console.log('--- D14 ---');
ok('compost B1', applyCompost(s, 1));
ok('compost B3', applyCompost(s, 3));
ok('plant B1 pumpkin', plant(s, 1, 'pumpkin'));
ok('plant B3 pumpkin', plant(s, 3, 'pumpkin'));
ok('sweep (0,1)', sweep(s, 0, 1));
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D14');
console.log(`  D14 end: day=${s.day} coins=${s.coins} compost=${s.compost} | ${bedStr(s)}`);
must('D14 compost 1 left', s.compost === 1, `compost=${s.compost}`);
must('D14 B1 Pmp 1/4 80/84', s.beds[1].growth === 1 && s.beds[1].moisture === 80 && s.beds[1].fertility === 84, JSON.stringify(s.beds[1]));
must('D14 B3 Pmp 1/4 80/62', s.beds[3].growth === 1 && s.beds[3].moisture === 80 && s.beds[3].fertility === 62, JSON.stringify(s.beds[3]));
must('D14 B4 Pmp 2/4 60/68', s.beds[4].growth === 2 && s.beds[4].moisture === 60 && s.beds[4].fertility === 68, JSON.stringify(s.beds[4]));

console.log('--- D15 ---');
ok('compost B5', applyCompost(s, 5));
ok('plant B5 pumpkin', plant(s, 5, 'pumpkin'));
ok('sweep (4,5)', sweep(s, 4, 5));
doEndDay(s, 'D15');
console.log(`  D15 end: day=${s.day} coins=${s.coins} compost=${s.compost} | ${bedStr(s)}`);
must('D15 compost 0 left', s.compost === 0, `compost=${s.compost}`);
must('D15 B5 Pmp 1/4 80/46 (corrected: wither-tick cascade)', s.beds[5].growth === 1 && s.beds[5].moisture === 80 && s.beds[5].fertility === 46, JSON.stringify(s.beds[5]));
must('D15 B4 Pmp 3/4 80/52', s.beds[4].growth === 3 && s.beds[4].moisture === 80 && s.beds[4].fertility === 52, JSON.stringify(s.beds[4]));
must('D15 B7 Pmp 3/4 60/28', s.beds[7].growth === 3 && s.beds[7].moisture === 60 && s.beds[7].fertility === 28, JSON.stringify(s.beds[7]));

console.log('--- D16 ---');
ok('plant B2 pumpkin', plant(s, 2, 'pumpkin'));
ok('sweep (2,3)', sweep(s, 2, 3));
ok('sweep (6,7)', sweep(s, 6, 7));
doEndDay(s, 'D16');
console.log(`  D16 end: day=${s.day} coins=${s.coins} | ${bedStr(s)}`);
must('D16 B2 Pmp 1/4 80/78 (Rootprint penalty)', s.beds[2].growth === 1 && s.beds[2].moisture === 80 && s.beds[2].fertility === 78, JSON.stringify(s.beds[2]));
must('D16 B4 Pmp 4/4 RIPE 60/36', isMature(s.beds[4]) && s.beds[4].moisture === 60 && s.beds[4].fertility === 36, JSON.stringify(s.beds[4]));
must('D16 B6 Pmp 4/4 RIPE 80/34', isMature(s.beds[6]) && s.beds[6].moisture === 80 && s.beds[6].fertility === 34, JSON.stringify(s.beds[6]));
must('D16 B7 Pmp 4/4 RIPE 80/12', isMature(s.beds[7]) && s.beds[7].moisture === 80 && s.beds[7].fertility === 12, JSON.stringify(s.beds[7]));
must('D16 B1 Pmp 3/4 40/52', s.beds[1].growth === 3 && s.beds[1].moisture === 40 && s.beds[1].fertility === 52, JSON.stringify(s.beds[1]));
must('D16 B3 Pmp 3/4 80/30', s.beds[3].growth === 3 && s.beds[3].moisture === 80 && s.beds[3].fertility === 30, JSON.stringify(s.beds[3]));
must('D16 B5 Pmp 2/4 60/30 (corrected cascade)', s.beds[5].growth === 2 && s.beds[5].moisture === 60 && s.beds[5].fertility === 30, JSON.stringify(s.beds[5]));

console.log('--- D17 (shot-04 autumn) ---');
ck.autumn = snap(s);
console.log(`  AUTUMN CLONE: day=${ck.autumn.day} coins=${ck.autumn.coins} crate=${crateCount(ck.autumn)} crateDone=${ck.autumn.crateDone} trophy=${ck.autumn.trophy} planted=${plantedBeds(ck.autumn)} | ${bedStr(ck.autumn)}`);
must('autumn day 17', ck.autumn.day === 17, `day=${ck.autumn.day}`);
must('autumn coins 243', ck.autumn.coins === 243, `coins=${ck.autumn.coins}`);
must('autumn crateDone + trophy', ck.autumn.crateDone === true && ck.autumn.trophy === true, `done=${ck.autumn.crateDone} trophy=${ck.autumn.trophy}`);
must('autumn 7 planted beds', plantedBeds(ck.autumn) === 7, `planted=${plantedBeds(ck.autumn)}`);
const ripe = ck.autumn.beds.filter((b) => b.crop === 'pumpkin' && b.growth === 4).length;
must('autumn exactly 3 ripe pumpkins', ripe === 3, `ripe=${ripe}`);
must('autumn ripe at B4,B6,B7 0-indexed (idx 4,6,7 = screen BED 5,7,8)', [4, 6, 7].every((i) => ck.autumn.beds[i].crop === 'pumpkin' && ck.autumn.beds[i].growth === 4), 'ripe beds');
must('autumn staged B1 3/4, B3 3/4, B5 2/4, B2 1/4', ck.autumn.beds[1].growth === 3 && ck.autumn.beds[3].growth === 3 && ck.autumn.beds[5].growth === 2 && ck.autumn.beds[2].growth === 1, 'staged');
must('autumn B0 empty', ck.autumn.beds[0].crop === null, 'B0');

// Optional D17-18 finish — CORRECTED LINE: buy 1 compost on D17 and feed B5,
// otherwise B5 starves on D18 (fertility 14 < 25) — Gemini missed the D12
// wither-tick on B5's Sunflower (it grew 3/4 -> 4/4 before withering, -16 fert).
console.log('--- D17-18 optional finish (CORRECTED) ---');
ok('harvest B4', harvest(s, 4));
ok('harvest B6', harvest(s, 6));
ok('harvest B7', harvest(s, 7));
ok('sell 6 pumpkin', sell(s, 'pumpkin', 6));
ok('buy 1 compost (D17 fix)', buyCompost(s, 1));
ok('compost B5 (D17 fix)', applyCompost(s, 5));
ok('sweep (0,1)', sweep(s, 0, 1));
doEndDay(s, 'D17');
must('D17 end coins 315 (321 - 6 compost)', s.coins === 315, `coins=${s.coins}`);
ok('harvest B1', harvest(s, 1));
ok('harvest B3', harvest(s, 3));
ok('sell 4 pumpkin', sell(s, 'pumpkin', 4));
doEndDay(s, 'D18');
console.log(`  D18 end: day=${s.day} over=${s.over} coins=${s.coins} finalScore=${s.finalScore}`);
must('D18 coins 367', s.coins === 367, `coins=${s.coins}`);
must('final score 425 (367 + 8 basket + 40 + 10)', s.finalScore === 425, `score=${s.finalScore}`);
must('campaign over', s.over === true && s.day === 19, `day=${s.day} over=${s.over}`);

console.log(`\n=== REPLAY RESULT: ${fails} FAILURES, ${blockedTicks} BLOCKED TICKS ===`);
process.exit(fails === 0 && blockedTicks === 0 ? 0 : 1);
