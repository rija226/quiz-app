// Self-check for week boundaries, scoring, Leitner and answer checking. Run: npm run check
import assert from 'node:assert/strict';
import { checkTypedAnswer } from '../src/lib/answer-check';
import { clueMultiplier, comboMultiplier, dayStreak, estimateRange, estimateScore, isoWeek, nextProgress, scoreAnswer, weekStart } from '../src/lib/game-rules';
import { recommendFocus } from '../src/lib/team';
import { signToken, verifyToken } from '../src/lib/question-token';

// Week starts Wednesday 18:00 Zagreb: 17:00 UTC in winter (CET), 16:00 UTC in summer (CEST).
assert.equal(weekStart(new Date('2026-11-25T17:00:00Z')).toISOString(), '2026-11-25T17:00:00.000Z');
assert.equal(weekStart(new Date('2026-11-25T16:59:59Z')).toISOString(), '2026-11-18T17:00:00.000Z');
assert.equal(weekStart(new Date('2026-11-27T10:00:00Z')).toISOString(), '2026-11-25T17:00:00.000Z');
assert.equal(weekStart(new Date('2026-07-01T16:30:00Z')).toISOString(), '2026-07-01T16:00:00.000Z');
// Week across the DST switch (29 March 2026): starts in winter time, next one in summer time.
assert.equal(weekStart(new Date('2026-03-30T12:00:00Z')).toISOString(), '2026-03-25T17:00:00.000Z');
assert.equal(weekStart(new Date('2026-04-01T16:00:00Z')).toISOString(), '2026-04-01T16:00:00.000Z');

assert.deepEqual(scoreAnswer(1, 0, 'ponudeni'), { base: 100, bonus: 50, multiplier: 1, points: 150 });
assert.equal(scoreAnswer(2, 15_000, 'ponudeni').points, 250);
assert.equal(scoreAnswer(3, 60_000, 'upisi').points, 450);
assert.equal(scoreAnswer(1, 0, 'upisi').points, 225);
assert.equal(scoreAnswer(2, 0, 'tocno').points, 150);
assert.equal(scoreAnswer(1, 0, 'brza').points, 150);
// Poveži parove: x0.75, bonus fades over 60 s per board.
assert.equal(scoreAnswer(2, 0, 'parovi').points, 225);
assert.equal(scoreAnswer(2, 30_000, 'parovi').points, 188);
assert.equal(scoreAnswer(2, 60_000, 'parovi').points, 150);

// Tragovi: 1 clue x2, 2 x1.5, 3 x1, question shown x0.5.
assert.deepEqual([1, 2, 3, 4].map(clueMultiplier), [2, 1.5, 1, 0.5]);
assert.equal(scoreAnswer(1, 60_000, 'tragovi').points * clueMultiplier(1), 200);

// Procjena broja: linear closeness, "correct" only very close.
assert.deepEqual(estimateScore(1886, 1886, true), { off: 0, closeness: 1, correct: true });
assert.equal(estimateScore(1888, 1886, true).correct, true);
assert.equal(estimateScore(1889, 1886, true).correct, false);
assert.equal(estimateScore(1898.5, 1886, true).closeness, 0.5);
assert.equal(estimateScore(1950, 1886, true).closeness, 0);
assert.equal(estimateScore(1200, 1000, false).closeness, 0.2);
assert.equal(estimateScore(1040, 1000, false).correct, true);
assert.equal(estimateScore(5, 4, false).closeness, 0);
assert.equal(estimateScore(NaN, 4, false).closeness, 0);
for (const [vals, isYear] of [[[1886, 1865, 1876, 1901], true], [[1338, 1205, 1150, 1420], false], [[4, 3, 5, 6], false], [[2021, 2018, 2019, 2023], true]] as [number[], boolean][]) {
  for (const r of [0, 0.5, 0.999]) {
    const range = estimateRange(vals, isYear, () => r);
    assert.ok(vals.every((v) => v >= range.min && v <= range.max), JSON.stringify({ vals, range }));
    assert.ok(range.max - range.min > Math.max(...vals) - Math.min(...vals));
  }
}

// Brza runda combo: the 3rd correct answer in a row gets x1.5, the 5th x2, the 10th and later x3.
assert.deepEqual([0, 1, 2, 3, 4, 5, 9, 10, 25].map(comboMultiplier), [1, 1, 1, 1.5, 1.5, 2, 2, 3, 3]);

const now = new Date('2026-11-27T10:00:00Z');
assert.equal(nextProgress(null, false, true, now).box, 2);
assert.equal(nextProgress({ box: 5, correct_streak: 3 }, false, true, now).box, 5);
assert.equal(nextProgress({ box: 4, correct_streak: 3 }, false, false, now).box, 1);
assert.equal(nextProgress({ box: 1, correct_streak: 1 }, true, true, now).cleared, true);
assert.equal(nextProgress({ box: 1, correct_streak: 0 }, true, true, now).in_mistakes, true);

assert.equal(dayStreak(new Set(['2026-11-27', '2026-11-26', '2026-11-24']), now), 2);
assert.equal(dayStreak(new Set(['2026-11-26', '2026-11-25']), now), 2);
assert.equal(dayStreak(new Set(['2026-11-25']), now), 0);

const person = { answer: 'Ivo Andrić', acceptedAnswers: ['Andrić'], distractors: ['Miroslav Krleža', 'Meša Selimović', 'Ivan Goran Kovačić'], answerType: 'person' as const };
assert.equal(checkTypedAnswer('andric', person).correct, true);
assert.equal(checkTypedAnswer('  IVO   ANDRIĆ!! ', person).correct, true);
assert.equal(checkTypedAnswer('Andrc', person).correct, true);
assert.equal(checkTypedAnswer('Krleža', person).correct, false);
const place = { answer: 'Đakovo', acceptedAnswers: [], distractors: ['Osijek', 'Vukovar', 'Vinkovci'], answerType: 'place' as const };
assert.equal(checkTypedAnswer('Djakovo', place).correct, true);
assert.equal(checkTypedAnswer('Dakovo', place).correct, true);
const shortText = { answer: 'Rim', acceptedAnswers: [], distractors: ['Pariz', 'Atena', 'Kairo'], answerType: 'place' as const };
assert.equal(checkTypedAnswer('Rima', shortText).correct, false);
const year = { answer: '1989', acceptedAnswers: [], distractors: ['1987', '1990', '1991'], answerType: 'year' as const, numericValue: 1989 };
assert.equal(checkTypedAnswer('1989.', year).correct, true);
assert.equal(checkTypedAnswer('1988', year).correct, false);
// A typo that is equally close to a distractor is rejected.
const close = { answer: 'Mozart', acceptedAnswers: [], distractors: ['Morart', 'Haydn', 'Bach'], answerType: 'person' as const };
assert.equal(checkTypedAnswer('Mozrt', close).correct, true);
assert.equal(checkTypedAnswer('Mrart', close).correct, false);

assert.equal(isoWeek(new Date('2026-11-25T17:00:00Z')), 48);
assert.equal(isoWeek(new Date('2026-12-30T17:00:00Z')), 53);

// Focus categories: holes go to the best member with room, everyone ends with 2 to 3.
const acc: Record<string, Record<string, number>> = { a: { Sport: 0.6, Glazba: 0.9 }, b: { Sport: 0.5, Povijest: 0.4 }, c: {} };
const order = ['Sport', 'Povijest', 'Glazba', 'Geografija', 'Film i TV'];
const focus = recommendFocus(['a', 'b', 'c'], (m, cat) => acc[m][cat], order);
assert.ok(focus.a.includes('Sport'), 'Sport (a hole) goes to the best member');
assert.ok(focus.b.includes('Povijest'), 'Povijest goes to the only member with data');
for (const cats of Object.values(focus)) assert.ok(cats.length >= 2 && cats.length <= 3, JSON.stringify(focus));
// Glazba is covered (a has 90 %), so it is not handed out as a hole; c (no data) still gets 2 categories.
assert.equal(focus.c.length, 2);

process.env.QUESTION_TOKEN_SECRET = 'test-secret';
const token = signToken({ u: 'u1', q: 'q1', m: 'upisi', t: 1 });
assert.deepEqual(verifyToken(token), { u: 'u1', q: 'q1', m: 'upisi', t: 1 });
assert.equal(verifyToken(token.replace(/.$/, (c) => (c === 'A' ? 'B' : 'A'))), null);

console.log('game rules OK');
