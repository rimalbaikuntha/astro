/* ============================================================
   phala.js — ग्रहफल र सानो भविष्यफल
   A reading layer over astro.js.  Nothing here computes a
   position: it takes the chart astro.js has already cast and
   puts the standard Parashari judgements into words — dignity
   (उच्च, नीच, स्वगृही, मित्र, शत्रु), bhava significations,
   a few well-defined yogas, and the running dasha.

   Everything it says is derived from the chart in front of it.
   It makes no claim the classical rules do not already make,
   and it is deliberately short: a printed reading, not a
   substitute for the आचार्य.

   References:
     exaltation / debilitation  — बृहत्पाराशरहोराशास्त्र III
     naisargika maitri          — BPHS III.55-57
     bhava significations       — BPHS XI-XXIV
     panchamahapurusha yoga     — BPHS XXXV
     gochara (Sade Sati)        — BPHS on शनि गोचर
   ============================================================ */
(function (global) {
  'use strict';

  /* ---------- rulership ---------- */
  var LORD = ['Mars','Venus','Mercury','Moon','Sun','Mercury',
              'Venus','Mars','Jupiter','Saturn','Saturn','Jupiter'];

  var OWN = { Sun:[4], Moon:[3], Mars:[0,7], Mercury:[2,5],
              Jupiter:[8,11], Venus:[1,6], Saturn:[9,10] };

  /* उच्च — the sign of exaltation; नीच is the seventh from it */
  var EXALT = { Sun:0, Moon:1, Mars:9, Mercury:5, Jupiter:3, Venus:11, Saturn:6 };

  /* नैसर्गिक मैत्री — natural friendship (BPHS III.55-57) */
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

  var MALEFIC = { Sun:1, Mars:1, Saturn:1, Rahu:1, Ketu:1 };

  /* अस्त — the arc within which the Sun burns a planet up */
  var COMBUST = { Mercury:12, Venus:10, Mars:17, Jupiter:11, Saturn:15 };

  var ORD_NE = ['प्रथम','द्वितीय','तृतीय','चतुर्थ','पञ्चम','षष्ठ',
                'सप्तम','अष्टम','नवम','दशम','एकादश','द्वादश'];
  var ORD_EN = ['1st','2nd','3rd','4th','5th','6th','7th','8th','9th','10th','11th','12th'];

  var BHAVA_NE = ['तनु','धन','सहज','सुख','पुत्र','रिपु','जाया','आयु','भाग्य','कर्म','लाभ','व्यय'];
  var BHAVA_EN = ['Tanu','Dhana','Sahaja','Sukha','Putra','Ripu','Jaya','Ayu','Bhagya','Karma','Labha','Vyaya'];

  var THEME_NE = [
    'शरीर, स्वभाव र आत्मविश्वास',
    'धन, परिवार र वाणी',
    'पराक्रम, भाइबहिनी र उद्यम',
    'माता, घर, शिक्षा र सुख',
    'सन्तान, बुद्धि र विद्या',
    'रोग, ऋण र प्रतिस्पर्धा',
    'विवाह र साझेदारी',
    'आयु, गुप्त कुरा र आकस्मिक परिवर्तन',
    'भाग्य, धर्म, गुरु र पिता',
    'पेशा, कर्म र प्रतिष्ठा',
    'आय, लाभ र मित्र',
    'व्यय, विदेश र एकान्त'
  ];
  var THEME_EN = [
    'the body, temperament and self-confidence',
    'wealth, family and speech',
    'courage, siblings and initiative',
    'mother, home, schooling and comfort',
    'children, intellect and learning',
    'illness, debt and rivalry',
    'marriage and partnership',
    'longevity, hidden matters and sudden change',
    'fortune, dharma, teachers and father',
    'profession, work and standing',
    'income, gains and friends',
    'expenditure, foreign lands and solitude'
  ];

  var KARAKA_NE = {
    Sun:'आत्मा, पिता र प्रतिष्ठा', Moon:'मन, माता र भावना',
    Mars:'साहस, ऊर्जा र भूमि', Mercury:'बुद्धि, वाणी र व्यापार',
    Jupiter:'ज्ञान, गुरु, धर्म र सन्तान', Venus:'प्रेम, विवाह, कला र सुख',
    Saturn:'धैर्य, परिश्रम, अनुशासन र आयु',
    Rahu:'महत्त्वाकांक्षा, विदेश र अकस्मात् परिवर्तन',
    Ketu:'वैराग्य, आध्यात्म र विच्छेद'
  };
  var KARAKA_EN = {
    Sun:'the soul, the father and standing', Moon:'the mind, the mother and feeling',
    Mars:'courage, energy and land', Mercury:'intellect, speech and trade',
    Jupiter:'knowledge, teachers, dharma and children', Venus:'love, marriage, art and comfort',
    Saturn:'patience, labour, discipline and longevity',
    Rahu:'ambition, foreign things and sudden change',
    Ketu:'detachment, spirituality and separation'
  };

  /* अङ्क — Devanagari digits in Nepali, plain digits in English */
  function N(v, lang) {
    return (global.Nep && global.Nep.num) ? global.Nep.num(v, lang) : String(v);
  }
  function by(chart, key) {
    for (var i = 0; i < chart.planets.length; i++) {
      if (chart.planets[i].key === key) { return chart.planets[i]; }
    }
    return null;
  }

  /* ---------- dignity ---------- */
  function dignity(key, sign) {
    if (key === 'Rahu' || key === 'Ketu') { return { k:'none', score:0 }; }
    if (EXALT[key] === sign) { return { k:'exalted', score:5 }; }
    if ((EXALT[key] + 6) % 12 === sign) { return { k:'debilitated', score:-3 }; }
    if (OWN[key] && OWN[key].indexOf(sign) >= 0) { return { k:'own', score:4 }; }
    var l = LORD[sign];
    if (l === key) { return { k:'own', score:4 }; }
    if (FRIEND[key] && FRIEND[key].indexOf(l) >= 0) { return { k:'friend', score:2 }; }
    if (ENEMY[key] && ENEMY[key].indexOf(l) >= 0) { return { k:'enemy', score:-1 }; }
    return { k:'neutral', score:1 };
  }

  var DIGNITY_NE = {
    exalted:     'उच्चको भएकाले शुभ फल बलियो देखिन्छ।',
    own:         'स्वगृही भएकाले फल स्थिर र भरपर्दो हुन्छ।',
    friend:      'मित्र राशिमा परेकाले फल अनुकूल रहन्छ।',
    neutral:     'सम राशिमा परेकाले फल मिश्रित हुन्छ।',
    enemy:       'शत्रु राशिमा परेकाले फल पाउन बढी प्रयास चाहिन्छ।',
    debilitated: 'नीचको भएकाले यस क्षेत्रमा धैर्य र निरन्तर प्रयास आवश्यक हुन्छ।',
    none:        ''
  };
  var DIGNITY_EN = {
    exalted:     'Exalted, so its good effects come through strongly.',
    own:         'In its own sign, so its results are steady and dependable.',
    friend:      'In a friendly sign, so the results run favourably.',
    neutral:     'In a neutral sign, so the results are mixed.',
    enemy:       'In an inimical sign, so results take more effort.',
    debilitated: 'Debilitated, so this area asks for patience and sustained effort.',
    none:        ''
  };

  /* ---------- the standing of a bhava ---------- */
  function groupLine(house, lang, isMalefic) {
    var s;
    if (house === 1) {
      s = lang === 'ne' ? 'लग्नमै भएकाले स्वभाव र शरीरमा यसको छाप प्रस्ट देखिन्छ।'
                        : 'In the lagna itself, so it marks temperament and the body plainly.';
    } else if (house === 4 || house === 7 || house === 10) {
      s = lang === 'ne' ? 'केन्द्र भाव भएकाले यसको प्रभाव जीवनभर देखिन्छ।'
                        : 'A kendra, so the influence runs through the whole life.';
    } else if (house === 5 || house === 9) {
      s = lang === 'ne' ? 'त्रिकोण भाव भएकाले यो भाग्यवर्धक मानिन्छ।'
                        : 'A trikona, so this placement is held to raise fortune.';
    } else if (house === 6 || house === 8 || house === 12) {
      s = lang === 'ne' ? 'दुःस्थान भएकाले सुरुमा अवरोध आए पनि अनुभवले बाटो खोल्छ।'
                        : 'A dusthana: obstacles early on, though experience opens the way.';
    } else if (house === 3 || house === 11) {
      s = lang === 'ne' ? 'उपचय भाव भएकाले समय र प्रयाससँगै फल बढ्दै जान्छ।'
                        : 'An upachaya, so the results grow with time and effort.';
    } else {
      s = lang === 'ne' ? 'धन र वाणीको भाव भएकाले आर्थिक व्यवहारमा यसको भूमिका रहन्छ।'
                        : 'The house of wealth and speech, so it bears on money matters.';
    }
    if (isMalefic && [3, 6, 10, 11].indexOf(house) >= 0) {
      s += lang === 'ne' ? ' पाप ग्रह उपचय भावमा पर्नु प्रयासका दृष्टिले अनुकूल मानिन्छ।'
                         : ' A malefic in an upachaya is counted favourable for sheer effort.';
    }
    return s;
  }

  /* ---------- अस्त ---------- */
  function combust(chart, p) {
    if (!COMBUST[p.key]) { return false; }
    var sun = by(chart, 'Sun');
    var d = Math.abs(((p.lon - sun.lon + 540) % 360) - 180);
    return d < COMBUST[p.key];
  }

  /* ---------- one graha, in words ---------- */
  function grahaPhala(chart, lang) {
    var ne = lang === 'ne';
    return chart.planets.map(function (p) {
      var dg = dignity(p.key, p.sign);
      var name = ne ? p.nameNe : p.nameEn;
      var sign = ne ? p.signNe : p.signEn;
      var h = p.house;
      var bits = [];

      if (ne) {
        bits.push(name + ' — ' + sign + ' राशिमा, ' + ORD_NE[h - 1] + ' (' + BHAVA_NE[h - 1] + ') भावमा।');
        bits.push(KARAKA_NE[p.key] + 'को कारक यो ग्रह यहाँ ' + THEME_NE[h - 1] + 'सँग जोडिन्छ।');
      } else {
        bits.push(name + ' — in ' + sign + ', in the ' + ORD_EN[h - 1] + ' house (' + BHAVA_EN[h - 1] + ').');
        bits.push('Significator of ' + KARAKA_EN[p.key] + '; here it bears on ' + THEME_EN[h - 1] + '.');
      }

      var dl = (ne ? DIGNITY_NE : DIGNITY_EN)[dg.k];
      if (dl) { bits.push(dl); }
      bits.push(groupLine(h, lang, !!MALEFIC[p.key]));

      if (p.retro && p.key !== 'Rahu' && p.key !== 'Ketu') {
        bits.push(ne ? 'वक्री भएकाले फल ढिलो तर गहिरो आउँछ।'
                     : 'Retrograde, so its results come late but run deep.');
      }
      if (combust(chart, p)) {
        bits.push(ne ? 'सूर्यको अति नजिक (अस्त) भएकाले बाह्य प्रभाव केही घट्छ।'
                     : 'Close to the Sun and so combust, which dims its outward effect.');
      }

      return {
        key: p.key, name: name, house: h, sign: sign,
        dignity: dg.k, score: dg.score + (h === 1 || h === 4 || h === 5 || h === 7 || h === 9 || h === 10 ? 1 : 0)
                              - ([6, 8, 12].indexOf(h) >= 0 ? 1 : 0),
        text: bits.join(' ')
      };
    });
  }

  /* ---------- yogas that are plainly defined ---------- */
  function yogas(chart, lang) {
    var ne = lang === 'ne', out = [];
    var moon = by(chart, 'Moon'), sun = by(chart, 'Sun');
    var jup = by(chart, 'Jupiter'), mars = by(chart, 'Mars'), merc = by(chart, 'Mercury');

    function fromMoon(p) { return ((p.sign - moon.sign) + 12) % 12 + 1; }

    if ([1, 4, 7, 10].indexOf(fromMoon(jup)) >= 0) {
      out.push(ne ? 'गजकेसरी योग — चन्द्रमाबाट केन्द्रमा बृहस्पति। बुद्धि, प्रतिष्ठा र जनसमर्थनका लागि शुभ मानिन्छ।'
                  : 'Gajakesari yoga — Jupiter in a kendra from the Moon. Held auspicious for intellect, standing and goodwill.');
    }
    if (sun.sign === merc.sign) {
      out.push(ne ? 'बुधादित्य योग — सूर्य र बुध एकै राशिमा। तर्क, अध्ययन र सञ्चारमा तीक्ष्णता दिन्छ।'
                  : 'Budhaditya yoga — Sun and Mercury in one sign. It sharpens reasoning, study and communication.');
    }
    if (moon.sign === mars.sign) {
      out.push(ne ? 'चन्द्र–मंगल योग — चन्द्र र मंगल सँगै। आर्जनमा सक्रियता दिन्छ, तर मनमा उतारचढाव पनि ल्याउँछ।'
                  : 'Chandra-Mangala yoga — Moon with Mars. It drives earning, though it also brings swings of mood.');
    }

    /* केमद्रुम — nothing on either side of the Moon */
    var occupied = {};
    chart.planets.forEach(function (p) {
      if (p.key !== 'Moon' && p.key !== 'Sun' && p.key !== 'Rahu' && p.key !== 'Ketu') { occupied[p.sign] = 1; }
    });
    if (!occupied[(moon.sign + 1) % 12] && !occupied[(moon.sign + 11) % 12]) {
      out.push(ne ? 'केमद्रुम योग — चन्द्रमाको दुवै छेउ रित्तो। मनलाई साथ कम मिल्ने, आफ्नै बलमा उभिनुपर्ने संकेत; अन्य शुभ योगले यसको फल घटाउँछ।'
                  : 'Kemadruma yoga — both sides of the Moon empty. A sign of standing on one’s own with little support; other good yogas soften it.');
    }

    /* पञ्चमहापुरुष — own or exalted, and in a kendra from the lagna */
    var MP = { Mars:['रुचक','Ruchaka'], Mercury:['भद्र','Bhadra'], Jupiter:['हंस','Hamsa'],
               Venus:['मालव्य','Malavya'], Saturn:['शश','Sasa'] };
    chart.planets.forEach(function (p) {
      if (!MP[p.key]) { return; }
      var dg = dignity(p.key, p.sign).k;
      if ((dg === 'own' || dg === 'exalted') && [1, 4, 7, 10].indexOf(p.house) >= 0) {
        out.push(ne ? MP[p.key][0] + ' योग — ' + p.nameNe + ' केन्द्रमा, ' + (dg === 'exalted' ? 'उच्चको' : 'स्वगृही') +
                      '। पञ्चमहापुरुष योगमध्ये एक; यसले व्यक्तित्वमा विशेष बल दिन्छ।'
                    : MP[p.key][1] + ' yoga — ' + p.nameEn + ' in a kendra and ' + (dg === 'exalted' ? 'exalted' : 'in its own sign') +
                      '. One of the Panchamahapurusha yogas; it lends particular strength to the character.');
      }
    });
    return out;
  }

  /* ---------- the summary at the head of the reading ---------- */
  function summary(chart, lang) {
    var ne = lang === 'ne', out = [];
    var asc = chart.ascendant;
    var lagnesh = LORD[chart.lagnaSign];
    var lp = by(chart, lagnesh);
    var moon = by(chart, 'Moon');

    out.push(ne
      ? 'लग्न ' + asc.signNe + ' हो, र लग्नेश ' + lp.nameNe + ' ' + ORD_NE[lp.house - 1] +
        ' (' + BHAVA_NE[lp.house - 1] + ') भावमा ' + lp.signNe + ' राशिमा छ। ' +
        'जातकको स्वभाव र जीवनदिशाको मुख्य सूत्र यही हो — ' + THEME_NE[lp.house - 1] + 'मा ध्यान केन्द्रित हुन्छ।'
      : 'The lagna is ' + asc.signEn + ', and its lord ' + lp.nameEn + ' sits in the ' + ORD_EN[lp.house - 1] +
        ' house (' + BHAVA_EN[lp.house - 1] + '), in ' + lp.signEn + '. ' +
        'That is the main thread of the native’s temperament and direction — attention settles on ' + THEME_EN[lp.house - 1] + '.');

    out.push(ne
      ? 'चन्द्रमा ' + moon.signNe + ' राशिमा, ' + moon.nakNe + ' नक्षत्रको ' + N(moon.pada, 'ne') +
        ' चरणमा छ; मनको प्रकृति यसैबाट बुझिन्छ।'
      : 'The Moon is in ' + moon.signEn + ', in ' + moon.nakEn + ' nakshatra, pada ' + moon.pada +
        '; the cast of mind is read from this.');

    var list = grahaPhala(chart, lang).filter(function (g) { return g.dignity !== 'none'; });
    list.sort(function (a, b) { return b.score - a.score; });
    if (list.length) {
      var best = list[0], worst = list[list.length - 1];
      out.push(ne
        ? 'कुण्डलीमा सबैभन्दा बलियो ग्रह ' + best.name + ' देखिन्छ, र सबैभन्दा कमजोर ' + worst.name +
          '। उपाय र सावधानी यिनै दुईलाई केन्द्रमा राखेर सोच्नुपर्छ।'
        : 'The strongest graha in the chart is ' + best.name + ', and the weakest ' + worst.name +
          '. Remedies and caution are best thought out around those two.');
    }

    var md = global.Astro.mangalDosha(chart);
    out.push(md.afflicted
      ? (ne ? 'मंगल ' + ORD_NE[md.house - 1] + ' भावमा परेकाले मंगल दोष देखिन्छ। विवाह मिलानमा यसलाई अवश्य जाँच्नुपर्छ; धेरै अवस्थामा यो अन्य ग्रहस्थितिले खण्डित पनि हुन्छ।'
            : 'Mars sits in the ' + ORD_EN[md.house - 1] + ' house, so Mangal dosha is present. It must be checked in any marriage matching; in many charts other placements cancel it.')
      : (ne ? 'मंगल दोष देखिँदैन।' : 'No Mangal dosha is present.'));

    return out;
  }

  /* ---------- गोचर — where Saturn and Jupiter stand today ---------- */
  function gochara(chart, input, lang, now) {
    var ne = lang === 'ne', out = [];
    var moon = by(chart, 'Moon');
    var today;
    try {
      today = global.Astro.panchangaFor(now, input.lat, input.lon, input.tz, chart.method);
    } catch (e) { return out; }

    var tSat = by(today, 'Saturn'), tJup = by(today, 'Jupiter');
    var satFrom = ((tSat.sign - moon.sign) + 12) % 12 + 1;
    var jupFrom = ((tJup.sign - moon.sign) + 12) % 12 + 1;

    if (satFrom === 12 || satFrom === 1 || satFrom === 2) {
      var phase = satFrom === 12 ? (ne ? 'पहिलो' : 'first') : (satFrom === 1 ? (ne ? 'दोस्रो' : 'second') : (ne ? 'तेस्रो' : 'third'));
      out.push(ne
        ? 'हाल साढेसाती चलिरहेको छ — शनि चन्द्रराशिबाट ' + ORD_NE[satFrom - 1] + ' भावमा, अर्थात् ' + phase +
          ' चरणमा। यो दण्ड होइन, जिम्मेवारी बढ्ने र जग बलियो बनाउने समय हो; हतारमा ठूलो निर्णय नगर्नु राम्रो।'
        : 'Sade Sati is running — Saturn stands in the ' + ORD_EN[satFrom - 1] + ' from the Moon sign, its ' + phase +
          ' phase. It is not a punishment but a stretch of added responsibility and foundation-building; large decisions are better not rushed.');
    } else if (satFrom === 4 || satFrom === 8) {
      out.push(ne
        ? 'हाल ढैया (सानो पनौती) चलिरहेको छ — शनि चन्द्रराशिबाट ' + ORD_NE[satFrom - 1] +
          ' भावमा। काममा भार बढ्छ; नियमितता र धैर्यले सहज बनाउँछ।'
        : 'A Dhaiya (the shorter Saturn period) is running — Saturn is in the ' + ORD_EN[satFrom - 1] +
          ' from the Moon sign. The load at work rises; routine and patience carry it.');
    } else {
      out.push(ne
        ? 'हाल साढेसाती वा ढैया चलेको छैन — शनि चन्द्रराशिबाट ' + ORD_NE[satFrom - 1] + ' भावमा छ।'
        : 'Neither Sade Sati nor Dhaiya is running — Saturn is in the ' + ORD_EN[satFrom - 1] + ' from the Moon sign.');
    }

    var good = [2, 5, 7, 9, 11].indexOf(jupFrom) >= 0;
    out.push(ne
      ? 'बृहस्पति चन्द्रराशिबाट ' + ORD_NE[jupFrom - 1] + ' भावमा गोचर गर्दैछ — ' +
        (good ? 'यो अनुकूल स्थिति हो; नयाँ काम, अध्ययन र सम्बन्धका लागि समय साथ दिन्छ।'
              : 'यो मध्यम स्थिति हो; ठूलो विस्तारभन्दा भइरहेको काम बलियो बनाउनमा ध्यान दिनु उपयुक्त हुन्छ।')
      : 'Jupiter transits the ' + ORD_EN[jupFrom - 1] + ' from the Moon sign — ' +
        (good ? 'a favourable position; the time supports new work, study and relationships.'
              : 'a middling position; better spent consolidating existing work than expanding greatly.'));
    return out;
  }

  /* ---------- सानो भविष्यफल — the running dasha ---------- */
  function forecast(chart, input, lang, now) {
    var ne = lang === 'ne', out = [];
    now = now || new Date();
    var fmt = function (d) { return global.Util.shortDate(d, lang); };

    var maha = null, i;
    for (i = 0; i < chart.dasha.list.length; i++) {
      var m = chart.dasha.list[i];
      if (now >= m.start && now < m.end) { maha = m; break; }
    }

    /* what a dasha lord stands for in THIS chart: where it sits, what it rules */
    function role(lordKey) {
      var p = by(chart, lordKey);
      if (!p) { return ''; }
      var rules = [];
      for (var s = 0; s < 12; s++) {
        if (LORD[s] === lordKey) { rules.push(((s - chart.lagnaSign) + 12) % 12 + 1); }
      }
      rules.sort(function (a, b) { return a - b; });
      var where = ne
        ? ORD_NE[p.house - 1] + ' (' + BHAVA_NE[p.house - 1] + ') भावमा'
        : 'in the ' + ORD_EN[p.house - 1] + ' house (' + BHAVA_EN[p.house - 1] + ')';
      if (!rules.length) {
        return where;   /* Rahu and Ketu rule no sign */
      }
      var r = rules.map(function (h) { return ne ? ORD_NE[h - 1] : ORD_EN[h - 1]; }).join(ne ? ' र ' : ' and ');
      return where + (ne ? ', ' + r + ' भावको स्वामी' : ', lord of the ' + r);
    }

    if (maha) {
      var antars = global.Astro.antardasha(maha), running = null, next = null;
      for (i = 0; i < antars.length; i++) {
        if (now >= antars[i].start && now < antars[i].end) { running = antars[i]; next = antars[i + 1] || null; break; }
      }
      var mName = ne ? maha.nameNe : maha.nameEn;

      out.push(ne
        ? 'हाल ' + mName + 'को महादशा चलिरहेको छ (' + fmt(maha.start) + ' – ' + fmt(maha.end) + ')। ' +
          'यस कुण्डलीमा ' + mName + ' ' + role(maha.lord) + ' भएकाले यो अवधिको मुख्य जोड ' +
          THEME_NE[by(chart, maha.lord).house - 1] + 'मा रहन्छ।'
        : mName + '’s mahadasha is running (' + fmt(maha.start) + ' – ' + fmt(maha.end) + '). ' +
          'In this chart ' + mName + ' is ' + role(maha.lord) + ', so the weight of the period falls on ' +
          THEME_EN[by(chart, maha.lord).house - 1] + '.');

      if (running) {
        var aName = ne ? running.nameNe : running.nameEn;
        out.push(ne
          ? 'यसभित्र ' + aName + 'को अन्तर्दशा ' + fmt(running.start) + ' देखि ' + fmt(running.end) + ' सम्म छ। ' +
            aName + ' ' + role(running.lord) + ' रहेकाले यही अवधिमा ' + THEME_NE[by(chart, running.lord).house - 1] +
            'सँग सम्बन्धित घटना बढी देखिन्छन्।'
          : 'Within it, ' + aName + '’s antardasha runs from ' + fmt(running.start) + ' to ' + fmt(running.end) + '. ' +
            aName + ' is ' + role(running.lord) + ', so events touching ' + THEME_EN[by(chart, running.lord).house - 1] +
            ' come forward in this stretch.');

        var dg = dignity(running.lord, by(chart, running.lord).sign);
        if (dg.k === 'exalted' || dg.k === 'own') {
          out.push(ne ? 'अन्तर्दशानाथ बलियो अवस्थामा भएकाले यो अवधि प्रायः अनुकूल रहन्छ।'
                      : 'The antardasha lord is well placed, so the stretch should run mostly in the native’s favour.');
        } else if (dg.k === 'debilitated' || dg.k === 'enemy') {
          out.push(ne ? 'अन्तर्दशानाथ कमजोर अवस्थामा भएकाले यस अवधिमा हतार नगर्नु र खर्च–सम्झौतामा सतर्क रहनु उपयुक्त हुन्छ।'
                      : 'The antardasha lord is weakly placed, so it is wise not to hurry, and to be careful with spending and agreements.');
        }
        if (next) {
          out.push(ne
            ? 'त्यसपछि ' + (ne ? next.nameNe : next.nameEn) + 'को अन्तर्दशा ' + fmt(next.start) + ' बाट सुरु हुन्छ।'
            : 'After that, ' + next.nameEn + '’s antardasha begins on ' + fmt(next.start) + '.');
        }
      }

      var following = chart.dasha.list[chart.dasha.list.indexOf(maha) + 1];
      if (following) {
        out.push(ne
          ? 'अर्को महादशा ' + following.nameNe + 'को, ' + fmt(following.start) + ' देखि सुरु हुन्छ।'
          : 'The next mahadasha, that of ' + following.nameEn + ', begins on ' + fmt(following.start) + '.');
      }
    }

    return out.concat(gochara(chart, input, lang, now));
  }

  global.Phala = {
    grahaPhala: grahaPhala,
    summary: summary,
    yogas: yogas,
    forecast: forecast,
    dignity: dignity,
    LORD: LORD
  };
})(window);
