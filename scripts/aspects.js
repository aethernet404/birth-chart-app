export const ASPECT_DEFINITIONS = [
  { key: 'conjunction', name: 'Conjunction', symbol: '☌', angle: 0, orb: 8, nature: 'blended' },
  { key: 'sextile', name: 'Sextile', symbol: '⚹', angle: 60, orb: 4, nature: 'harmonious' },
  { key: 'square', name: 'Square', symbol: '□', angle: 90, orb: 6, nature: 'challenging' },
  { key: 'trine', name: 'Trine', symbol: '△', angle: 120, orb: 6, nature: 'harmonious' },
  { key: 'opposition', name: 'Opposition', symbol: '☍', angle: 180, orb: 8, nature: 'challenging' },
];

function angularSeparation(a, b) {
  const diff = Math.abs(a - b) % 360;
  return diff > 180 ? 360 - diff : diff;
}

/**
 * @param {Array<{key:string,name:string,longitude:number}>} planets
 * @returns {Array<{planetA:string, planetB:string, aspect:object, exactAngle:number, orb:number}>}
 */
export function calculateAspects(planets) {
  const results = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i];
      const b = planets[j];
      const separation = angularSeparation(a.longitude, b.longitude);

      let bestMatch = null;
      for (const def of ASPECT_DEFINITIONS) {
        const orb = Math.abs(separation - def.angle);
        if (orb <= def.orb && (!bestMatch || orb < bestMatch.orb)) {
          bestMatch = { aspect: def, orb };
        }
      }

      if (bestMatch) {
        results.push({
          planetA: a.name,
          planetB: b.name,
          keyA: a.key,
          keyB: b.key,
          aspect: bestMatch.aspect,
          exactAngle: separation,
          orb: bestMatch.orb,
        });
      }
    }
  }
  return results.sort((x, y) => x.orb - y.orb);
}
