// Amer Karim Solubility and Crystallisation - how much dissolves, and what crystallises on cooling (no DOM)
(function (root) {
  'use strict';

  function real(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error('القيمة ' + name + ' مش رقم');
    return n;
  }
  function positive(v, name) {
    var n = real(v, name);
    if (n <= 0) throw new Error('القيمة ' + name + ' لازم تكون أكبر من صفر');
    return n;
  }
  function notNegative(v, name) {
    var n = real(v, name);
    if (n < 0) throw new Error('القيمة ' + name + ' مينفعش تكون سالبة');
    return n;
  }
  function tidy(x) { return Math.round(x * 1e6) / 1e6; }

  // Solubility is given in grams per 100 g of water, which is how the tables print it.
  function massDissolved(solubility, waterG) {
    return tidy(positive(solubility, 'الذوبانية') * positive(waterG, 'كتلة الماء') / 100);
  }

  // The water needed to dissolve a mass at a given solubility.
  function waterNeeded(massG, solubility) {
    return tidy(positive(massG, 'الكتلة') * 100 / positive(solubility, 'الذوبانية'));
  }

  // A saturated solution: the water plus what it holds.
  function saturatedSolutionMass(solubility, waterG) {
    return tidy(positive(waterG, 'كتلة الماء') + massDissolved(solubility, waterG));
  }

  // Cooling a saturated solution from one temperature to another drops the difference out as crystals,
  // because the water can hold less at the lower temperature.
  function crystallisedOnCooling(solubilityHot, solubilityCold, waterG) {
    var hot = positive(solubilityHot, 'الذوبانية عند الحرارة العالية');
    var cold = notNegative(solubilityCold, 'الذوبانية عند الحرارة المنخفضة');
    if (cold > hot) throw new Error('الذوبانية عند الحرارة المنخفضة أكبر من العالية، فمفيش بلورات بتفصل بالتبريد');
    return tidy((hot - cold) * positive(waterG, 'كتلة الماء') / 100);
  }

  // The mass that stays dissolved at the lower temperature, after the crystals have come out.
  function stillDissolved(solubilityCold, waterG) {
    return tidy(notNegative(solubilityCold, 'الذوبانية عند الحرارة المنخفضة') * positive(waterG, 'كتلة الماء') / 100);
  }

  // The share of what was dissolved that comes out as crystals.
  function crystallisationYield(solubilityHot, solubilityCold, waterG) {
    var start = massDissolved(solubilityHot, waterG);
    var out = crystallisedOnCooling(solubilityHot, solubilityCold, waterG);
    return tidy(out / start * 100);
  }

  // The solubility a solution has when a known mass saturates a known mass of water.
  function solubilityFrom(massG, waterG) {
    return tidy(positive(massG, 'الكتلة الذائبة') * 100 / positive(waterG, 'كتلة الماء'));
  }

  // Whether a given mass in a given mass of water is saturated, unsaturated, or would leave some undissolved.
  function saturation(massG, waterG, solubility) {
    var canHold = massDissolved(solubility, waterG);
    var m = notNegative(massG, 'الكتلة');
    if (Math.abs(m - canHold) < 1e-9) return { state: 'saturated', canHold: canHold, undissolved: 0 };
    if (m < canHold) return { state: 'unsaturated', canHold: canHold, undissolved: 0 };
    return { state: 'supersaturated', canHold: canHold, undissolved: tidy(m - canHold) };
  }

  var api = {
    massDissolved: massDissolved,
    waterNeeded: waterNeeded,
    saturatedSolutionMass: saturatedSolutionMass,
    crystallisedOnCooling: crystallisedOnCooling,
    stillDissolved: stillDissolved,
    crystallisationYield: crystallisationYield,
    solubilityFrom: solubilityFrom,
    saturation: saturation
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.SolubilityCrystallisation = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);