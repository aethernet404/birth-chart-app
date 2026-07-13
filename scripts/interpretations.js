// Original, template-based interpretive text. Sign/planet/aspect descriptions
// below are combined at render time rather than storing one bespoke sentence
// per (planet, sign) or (planet, planet, aspect) combination — that would be
// ~350 near-duplicate strings to maintain for the same expressive range.

export const ZODIAC_TRAITS = {
  Aries: {
    elementModality: 'a Cardinal Fire sign',
    keyTraits: 'bold, direct, and quick to act',
    detail: 'you charge into new experiences with confidence, prefer action over overthinking, and have a competitive streak that pushes you to go first.',
  },
  Taurus: {
    elementModality: 'a Fixed Earth sign',
    keyTraits: 'steady, sensual, and patient',
    detail: 'you value comfort and consistency, build things to last, and are slow to change your mind once it’s made up.',
  },
  Gemini: {
    elementModality: 'a Mutable Air sign',
    keyTraits: 'curious, quick-witted, and sociable',
    detail: 'you thrive on variety and conversation, pick up new ideas fast, and dislike routines that box you in.',
  },
  Cancer: {
    elementModality: 'a Cardinal Water sign',
    keyTraits: 'nurturing, intuitive, and protective',
    detail: 'you lead with feeling, form deep attachments to home and family, and can sense the emotional undercurrent in a room.',
  },
  Leo: {
    elementModality: 'a Fixed Fire sign',
    keyTraits: 'warm, expressive, and proud',
    detail: 'you want to be seen and to matter, give generously once you trust someone, and have a natural flair for performance.',
  },
  Virgo: {
    elementModality: 'a Mutable Earth sign',
    keyTraits: 'precise, practical, and observant',
    detail: 'you notice what others miss, want things done properly, and show care through useful, concrete help.',
  },
  Libra: {
    elementModality: 'a Cardinal Air sign',
    keyTraits: 'diplomatic, fair-minded, and relational',
    detail: 'you weigh every side before deciding, seek harmony in your surroundings, and are happiest when connected to someone else.',
  },
  Scorpio: {
    elementModality: 'a Fixed Water sign',
    keyTraits: 'intense, private, and perceptive',
    detail: 'you go beneath the surface of things, commit fully once you trust, and are drawn to whatever is hidden or taboo.',
  },
  Sagittarius: {
    elementModality: 'a Mutable Fire sign',
    keyTraits: 'adventurous, optimistic, and blunt',
    detail: 'you crave new horizons — literal or philosophical — and speak your mind even when tact would serve you better.',
  },
  Capricorn: {
    elementModality: 'a Cardinal Earth sign',
    keyTraits: 'disciplined, ambitious, and self-reliant',
    detail: 'you play the long game, take responsibility seriously, and measure yourself by what you’ve actually built.',
  },
  Aquarius: {
    elementModality: 'a Fixed Air sign',
    keyTraits: 'independent, inventive, and idealistic',
    detail: 'you think in systems and futures, resist being told how to feel, and care more about the collective than the crowd around you.',
  },
  Pisces: {
    elementModality: 'a Mutable Water sign',
    keyTraits: 'imaginative, empathetic, and dreamy',
    detail: 'you absorb the moods of people and places around you, follow inspiration over rigid plans, and blur the line between reality and imagination.',
  },
};

export const PLANET_DOMAINS = {
  sun: { label: 'Sun', domain: 'core identity and sense of self', verb: 'express who you fundamentally are' },
  moon: { label: 'Moon', domain: 'emotional nature and inner needs', verb: 'process feelings and seek comfort' },
  mercury: { label: 'Mercury', domain: 'communication and thinking style', verb: 'think, talk, and take in information' },
  venus: { label: 'Venus', domain: 'love, beauty, and values', verb: 'connect with others and show affection' },
  mars: { label: 'Mars', domain: 'drive, ambition, and assertiveness', verb: 'assert yourself and pursue what you want' },
  jupiter: { label: 'Jupiter', domain: 'growth, luck, and outlook', verb: 'seek meaning, growth, and opportunity' },
  saturn: { label: 'Saturn', domain: 'discipline, responsibility, and limits', verb: 'build structure and take on responsibility' },
  uranus: { label: 'Uranus', domain: 'individuality and change', verb: 'break from convention and seek freedom' },
  neptune: { label: 'Neptune', domain: 'imagination, intuition, and dreams', verb: 'dream, imagine, and connect to something larger than yourself' },
  pluto: { label: 'Pluto', domain: 'transformation and power', verb: 'undergo deep change and reclaim personal power' },
};

export const HOUSE_MEANINGS = {
  1: 'self-image and first impressions',
  2: 'money, possessions, and self-worth',
  3: 'communication, siblings, and everyday learning',
  4: 'home, family, and roots',
  5: 'creativity, romance, and self-expression',
  6: 'work, routine, and health',
  7: 'partnerships and one-to-one relationships',
  8: 'shared resources, intimacy, and transformation',
  9: 'beliefs, travel, and higher learning',
  10: 'career, reputation, and public life',
  11: 'friendships, community, and future goals',
  12: 'the subconscious, rest, and letting go',
};

export function sunSignInterpretation(sign) {
  const t = ZODIAC_TRAITS[sign];
  return `Your Sun sign is ${sign} (${t.elementModality}) — the core of your identity. You are ${t.keyTraits}: ${t.detail}`;
}

export function moonSignInterpretation(sign) {
  const t = ZODIAC_TRAITS[sign];
  return `With your Moon in ${sign}, your emotional instincts are ${t.keyTraits}. Emotionally, ${t.detail}`;
}

export function risingSignInterpretation(sign) {
  const t = ZODIAC_TRAITS[sign];
  return `Your Ascendant in ${sign} means people first read you as ${t.keyTraits}. On a first impression, ${t.detail}`;
}

export function planetInSignInterpretation(planetKey, sign) {
  const planet = PLANET_DOMAINS[planetKey];
  const t = ZODIAC_TRAITS[sign];
  if (!planet || !t) return '';
  return `${planet.label} in ${sign} shapes how you ${planet.verb} — here it tends to be ${t.keyTraits}.`;
}

export function houseInterpretation(houseNumber) {
  return HOUSE_MEANINGS[houseNumber] || '';
}

const ASPECT_NATURE_TEMPLATES = {
  harmonious: (a, b) => `${a.label} and ${b.label} work together smoothly here: your ${a.domain} and your ${b.domain} reinforce each other with little effort.`,
  challenging: (a, b) => `${a.label} and ${b.label} create some friction here: your ${a.domain} can pull against your ${b.domain}, which is often where real growth gets forced.`,
  blended: (a, b) => `${a.label} and ${b.label} are fused here: your ${a.domain} and your ${b.domain} operate as one intertwined force, for better and worse.`,
};

export function aspectInterpretation(keyA, keyB, aspectDef) {
  const a = PLANET_DOMAINS[keyA];
  const b = PLANET_DOMAINS[keyB];
  if (!a || !b) return '';
  const template = ASPECT_NATURE_TEMPLATES[aspectDef.nature] || ASPECT_NATURE_TEMPLATES.blended;
  return template(a, b);
}
