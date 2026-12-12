import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const S = require("../lib.js");
const close = (got, want, tol, label) =>
  assert.ok(Math.abs(got - want) <= tol, `${label}: got ${got}, expected ${want}`);

test("how much dissolves in a mass of water", () => {
  close(S.massDissolved(60, 100), 60, 1e-9, "sixty grams per hundred of water, in a hundred grams");
  close(S.massDissolved(60, 50), 30, 1e-9, "half the water holds half as much");
  close(S.massDissolved(20, 250), 50, 1e-9, "a quarter of a litre");
  assert.throws(() => S.massDissolved(0, 100), /أكبر من صفر/);
  assert.throws(() => S.massDissolved(60, 0), /أكبر من صفر/);
});

test("the water needed to dissolve a mass", () => {
  close(S.waterNeeded(50, 25), 200, 1e-9, "fifty grams at twenty five per hundred needs two hundred grams of water");
  close(S.waterNeeded(60, 60), 100, 1e-9, "and at sixty per hundred it needs a hundred");
  assert.throws(() => S.waterNeeded(0, 25), /أكبر من صفر/);
});

test("a saturated solution weighs the water plus what it holds", () => {
  close(S.saturatedSolutionMass(60, 100), 160, 1e-9, "a hundred grams of water holding sixty");
  close(S.saturatedSolutionMass(36, 50), 68, 1e-9, "fifty grams of water holding eighteen");
});

test("what crystallises when a saturated solution cools", () => {
  close(S.crystallisedOnCooling(60, 20, 100), 40, 1e-9, "sixty held at the top, twenty at the bottom");
  close(S.crystallisedOnCooling(60, 20, 50), 20, 1e-9, "with half the water, half the crystals");
  close(S.crystallisedOnCooling(60, 60, 100), 0, 1e-9, "no change in solubility, no crystals");
  close(S.stillDissolved(20, 100), 20, 1e-9, "and twenty grams stay in solution");
  assert.throws(() => S.crystallisedOnCooling(20, 60, 100), /أكبر من العالية/);
});

test("the share of what was dissolved that comes out as crystals", () => {
  close(S.crystallisationYield(60, 20, 100), 66.666667, 1e-6, "forty of the sixty that were dissolved");
  close(S.crystallisationYield(100, 0, 100), 100, 1e-9, "everything comes out if the bottom solubility is zero");
});

test("the solubility a measurement gives, and whether a solution is saturated", () => {
  close(S.solubilityFrom(30, 50), 60, 1e-9, "thirty grams in fifty grams of water");
  assert.equal(S.saturation(60, 100, 60).state, "saturated");
  assert.equal(S.saturation(30, 100, 60).state, "unsaturated");
  const over = S.saturation(80, 100, 60);
  assert.equal(over.state, "supersaturated");
  close(over.undissolved, 20, 1e-9, "twenty grams would sit at the bottom");
  close(over.canHold, 60, 1e-9, "the water holds sixty");
  assert.throws(() => S.saturation(-1, 100, 60), /سالبة/);
});

test("the file defines the global the page calls, with no module in sight", () => {
  const source = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const context = vm.createContext({});
  vm.runInContext(source, context);
  assert.equal(typeof context.SolubilityCrystallisation, "object");
  assert.equal(context.SolubilityCrystallisation.crystallisedOnCooling(60, 20, 100), 40);
});