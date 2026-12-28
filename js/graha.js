/* ============================================================
   graha.js — ग्रहका शास्त्रीय तथ्य / The classical constants
   ------------------------------------------------------------
   Rulership, उच्च-नीच with their exact degrees, मूलत्रिकोण,
   नैसर्गिक मैत्री, दिक्बल directions, अस्त arcs, and the natural
   benefics and malefics.

   One file, because these numbers were starting to live in four.
   Every module that judges a graha — phala.js for its words,
   bala.js for its षड्बल, jaimini.js and dasha.js for the lord of
   a sign — now reads them from here, so a correction is made in
   one place and cannot drift between reports.

   Signs are 0-based: 0 = मेष.  Sources are BPHS ch. 3-4 for the
   dignities and friendships, ch. 27 for the बल tables.
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- स्वामी — the lord of each sign ---------- */
  var LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury',
              'Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];

  /* वृश्चिक and कुम्भ have a second, newer lord apiece */
  var CO_LORD = { 7: 'Ketu', 10: 'Rahu' };

  /* स्वगृह — the signs a graha owns */
  var OWN = { Sun:[4], Moon:[3], Mars:[0,7], Mercury:[2,5],
              Jupiter:[8,11], Venus:[1,6], Saturn:[9,10] };

  /* उच्च — the sign of exaltation, and the degree within it at
     which the exaltation is exact.  नीच is the seventh sign from
     it, at the same degree.                                    */
  var EXALT      = { Sun:0, Moon:1, Mars:9, Mercury:5, Jupiter:3, Venus:11, Saturn:6 };
  var EXALT_DEG  = { Sun:10, Moon:3, Mars:28, Mercury:15, Jupiter:5, Venus:27, Saturn:20 };

  /* the exact point of exaltation as a longitude, 0..360 */
  function exaltLon(key) {
    if (EXALT[key] === undefined) return null;
    return EXALT[key] * 30 + EXALT_DEG[key];
  }
  function debilLon(key) {
    var e = exaltLon(key);
    return e === null ? null : (e + 180) % 360;
  }

  /* मूलत्रिकोण — sign, and the arc of it that counts */
  var MOOLA = {
    Sun:     { sign:4,  from:0,  to:20 },
    Moon:    { sign:1,  from:4,  to:30 },
    Mars:    { sign:0,  from:0,  to:12 },
    Mercury: { sign:5,  from:16, to:20 },
    Jupiter: { sign:8,  from:0,  to:10 },
    Venus:   { sign:6,  from:0,  to:15 },
    Saturn:  { sign:10, from:0,  to:20 }
  };

  /* नैसर्गिक मैत्री — natural friendship (BPHS III.55-57).
     Anyone named in neither list is सम, neutral.               */
  var FRIEND = {
    Sun:     ['Moon','Mars','Jupiter'],
    Moon:    ['Sun','Mercury'],
    Mars:    ['Sun','Moon','Jupiter'],
    Mercury: ['Sun','Venus'],
    Jupiter: ['Sun','Moon','Mars'],
    Venus:   ['Mercury','Saturn'],
    Saturn:  ['Mercury','Venus']
  };
  var ENEMY = {
    Sun:     ['Venus','Saturn'],
    Moon:    [],
    Mars:    ['Mercury'],
    Mercury: ['Moon'],
    Jupiter: ['Mercury','Venus'],
    Venus:   ['Sun','Moon'],
    Saturn:  ['Sun','Moon','Mars']
  };

  /* प्राकृतिक शुभ-पाप */
  var MALEFIC = { Sun:1, Mars:1, Saturn:1, Rahu:1, Ketu:1 };

  /* अस्त — the arc inside which the Sun burns a graha up */
  var COMBUST = { Mercury:12, Venus:10, Mars:17, Jupiter:11, Saturn:15 };

  /* दिक्बल — the house in which each graha has full directional
     strength; it has none in the seventh from it (BPHS 27.37) */
  var DIG_HOUSE = { Sun:10, Mars:10, Jupiter:1, Mercury:1,
                    Moon:4, Venus:4, Saturn:7 };

  /* नैसर्गिक बल — natural strength, fixed, in रूप
     (BPHS 27.34: brightest is strongest) */
  var NAISARGIKA = { Sun:1.0000, Moon:0.8571, Venus:0.7143, Jupiter:0.5714,
                     Mercury:0.4286, Mars:0.2857, Saturn:0.1429 };

  /* the seven that षड्बल is computed for; राहु and केतु have no
     शड्बल in Parashara's scheme, having no body of their own */
  var SEVEN = ['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'];

  /* ---------- derived questions ---------- */

  function isMalefic(key) { return !!MALEFIC[key]; }

  function lordOf(sign) { return LORD[sign]; }

  function owns(key, sign) {
    return (OWN[key] || []).indexOf(sign) >= 0;
  }

  function inMoola(key, sign, degInSign) {
    var m = MOOLA[key];
    return !!m && m.sign === sign && degInSign >= m.from && degInSign < m.to;
  }

  /* how a graha stands in the sign it occupies */
  function relation(key, otherKey) {
    if (key === otherKey) return 'own';
    if ((FRIEND[key] || []).indexOf(otherKey) >= 0) return 'friend';
    if ((ENEMY[key] || []).indexOf(otherKey) >= 0) return 'enemy';
    return 'neutral';
  }

  function dignity(key, sign, degInSign) {
    if (key === 'Rahu' || key === 'Ketu') { return 'none'; }
    if (EXALT[key] === sign) { return 'exalted'; }
    if ((EXALT[key] + 6) % 12 === sign) { return 'debilitated'; }
    if (inMoola(key, sign, degInSign || 0)) { return 'moolatrikona'; }
    if (owns(key, sign)) { return 'own'; }
    return relation(key, LORD[sign]);
  }

  /* तात्कालिक मैत्री — temporary friendship: a graha in the 2nd,
     3rd, 4th, 10th, 11th or 12th from another is its temporary
     friend; in the 1st, 5th, 6th, 7th, 8th or 9th, its temporary
     enemy (BPHS III.58).                                       */
  function temporalRelation(signA, signB) {
    var d = ((signB - signA) + 12) % 12 + 1;
    return [2,3,4,10,11,12].indexOf(d) >= 0 ? 'friend' : 'enemy';
  }

  /* पञ्चधा मैत्री — the five-fold compound of natural and
     temporary, which is what दिशा and स्थान बल actually use */
  var COMPOUND = {
    'friend|friend':   'great friend',
    'friend|enemy':    'neutral',
    'neutral|friend':  'friend',
    'neutral|enemy':   'enemy',
    'enemy|friend':    'neutral',
    'enemy|enemy':     'great enemy',
    'own|friend':      'great friend',
    'own|enemy':       'friend'
  };
  function compoundRelation(key, otherKey, signA, signB) {
    var nat = relation(key, otherKey);
    var tmp = temporalRelation(signA, signB);
    return COMPOUND[nat + '|' + tmp] || 'neutral';
  }

  global.Graha = {
    LORD: LORD, CO_LORD: CO_LORD, OWN: OWN,
    EXALT: EXALT, EXALT_DEG: EXALT_DEG,
    MOOLA: MOOLA, FRIEND: FRIEND, ENEMY: ENEMY,
    MALEFIC: MALEFIC, COMBUST: COMBUST,
    DIG_HOUSE: DIG_HOUSE, NAISARGIKA: NAISARGIKA, SEVEN: SEVEN,
    exaltLon: exaltLon, debilLon: debilLon,
    isMalefic: isMalefic, lordOf: lordOf, owns: owns, inMoola: inMoola,
    relation: relation, dignity: dignity,
    temporalRelation: temporalRelation, compoundRelation: compoundRelation
  };
})(typeof window !== 'undefined' ? window : globalThis);
