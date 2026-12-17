/* ============================================================
   nepali.js — बिक्रम सम्बत् मिति, देवनागरी अंक, स्थान सूची
   Bikram Sambat conversion, Devanagari numerals, place list.
   BS range supported: 2000–2090 (AD 1943-04-14 – 2034-04-13).
   ============================================================ */
(function (global) {
  'use strict';

  var BS_START_YEAR = 2000;
  /* Days in each of the 12 BS months, year by year from 2000 BS */
  var BS = [
    [30,32,31,32,31,30,30,30,29,30,29,31], /* 2000 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2001 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2002 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2003 */
    [30,32,31,32,31,30,30,30,29,30,29,31], /* 2004 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2005 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2006 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2007 */
    [31,31,31,32,31,31,29,30,30,29,29,31], /* 2008 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2009 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2010 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2011 */
    [31,31,31,32,31,31,29,30,30,29,30,30], /* 2012 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2013 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2014 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2015 */
    [31,31,31,32,31,31,29,30,30,29,30,30], /* 2016 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2017 */
    [31,32,31,32,31,30,30,29,30,29,30,30], /* 2018 */
    [31,32,31,32,31,30,30,30,29,30,29,31], /* 2019 */
    [31,31,31,32,31,31,30,29,30,29,30,30], /* 2020 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2021 */
    [31,32,31,32,31,30,30,30,29,29,30,30], /* 2022 */
    [31,32,31,32,31,30,30,30,29,30,29,31], /* 2023 */
    [31,31,31,32,31,31,30,29,30,29,30,30], /* 2024 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2025 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2026 */
    [30,32,31,32,31,30,30,30,29,30,29,31], /* 2027 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2028 */
    [31,31,32,31,32,30,30,29,30,29,30,30], /* 2029 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2030 */
    [30,32,31,32,31,30,30,30,29,30,29,31], /* 2031 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2032 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2033 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2034 */
    [30,32,31,32,31,31,29,30,30,29,29,31], /* 2035 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2036 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2037 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2038 */
    [31,31,31,32,31,31,29,30,30,29,30,30], /* 2039 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2040 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2041 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2042 */
    [31,31,31,32,31,31,29,30,30,29,30,30], /* 2043 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2044 */
    [31,32,31,32,31,30,30,29,30,29,30,30], /* 2045 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2046 */
    [31,31,31,32,31,31,30,29,30,29,30,30], /* 2047 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2048 */
    [31,32,31,32,31,30,30,30,29,29,30,30], /* 2049 */
    [31,32,31,32,31,30,30,30,29,30,29,31], /* 2050 */
    [31,31,31,32,31,31,30,29,30,29,30,30], /* 2051 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2052 */
    [31,32,31,32,31,30,30,30,29,29,30,30], /* 2053 */
    [31,32,31,32,31,30,30,30,29,30,29,31], /* 2054 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2055 */
    [31,31,32,31,32,30,30,29,30,29,30,30], /* 2056 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2057 */
    [30,32,31,32,31,30,30,30,29,30,29,31], /* 2058 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2059 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2060 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2061 */
    [30,32,31,32,31,31,29,30,29,30,29,31], /* 2062 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2063 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2064 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2065 */
    [31,31,31,32,31,31,29,30,30,29,29,31], /* 2066 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2067 */
    [31,31,32,32,31,30,30,29,30,29,30,30], /* 2068 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2069 */
    [31,31,31,32,31,31,29,30,30,29,30,30], /* 2070 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2071 */
    [31,32,31,32,31,30,30,29,30,29,30,30], /* 2072 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2073 */
    [31,31,31,32,31,31,30,29,30,29,30,30], /* 2074 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2075 */
    [31,32,31,32,31,30,30,30,29,29,30,30], /* 2076 */
    [31,32,31,32,31,30,30,30,29,30,29,31], /* 2077 */
    [31,31,31,32,31,31,30,29,30,29,30,30], /* 2078 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2079 */
    [31,32,31,32,31,30,30,30,29,29,30,30], /* 2080 */
    [31,32,31,32,31,30,30,30,29,30,29,31], /* 2081 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2082 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2083 */
    [31,32,31,32,31,30,30,30,29,29,30,31], /* 2084 */
    [30,32,31,32,31,30,30,30,29,30,29,31], /* 2085 */
    [31,31,32,31,31,31,30,29,30,29,30,30], /* 2086 */
    [31,31,32,31,31,31,30,30,29,30,30,30], /* 2087 */
    [30,31,32,32,30,31,30,30,29,30,30,30], /* 2088 */
    [30,32,31,32,31,30,30,30,29,30,30,30], /* 2089 */
    [30,32,31,32,31,30,30,30,29,30,30,30] /* 2090 */
  ];
  /* BS 2000-01-01 corresponds to this AD date */
  var AD_EPOCH = Date.UTC(1943, 3, 14);

  var MONTH_NE = ['बैशाख','जेठ','असार','साउन','भदौ','असोज','कात्तिक','मंसिर','पुस','माघ','फागुन','चैत'];
  var MONTH_EN = ['Baishakh','Jestha','Ashadh','Shrawan','Bhadra','Ashwin','Kartik','Mangsir','Poush','Magh','Falgun','Chaitra'];
  var AD_MONTH_NE = ['जनवरी','फेब्रुअरी','मार्च','अप्रिल','मे','जुन','जुलाई','अगस्ट','सेप्टेम्बर','अक्टोबर','नोभेम्बर','डिसेम्बर'];

  function totalDaysInBsYear(i) {
    return BS[i].reduce(function (a, b) { return a + b; }, 0);
  }

  /* AD Date -> {y, m (1-12), d, monthNe, monthEn} or null if out of range */
  function adToBs(date) {
    var utc = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
    var days = Math.round((utc - AD_EPOCH) / 86400000);
    if (days < 0) return null;
    var i = 0;
    while (i < BS.length) {
      var yd = totalDaysInBsYear(i);
      if (days < yd) break;
      days -= yd; i++;
    }
    if (i >= BS.length) return null;
    var m = 0;
    while (m < 12 && days >= BS[i][m]) { days -= BS[i][m]; m++; }
    if (m > 11) return null;
    return { y: BS_START_YEAR + i, m: m + 1, d: days + 1, monthNe: MONTH_NE[m], monthEn: MONTH_EN[m] };
  }

  /* BS -> AD Date */
  function bsToAd(by, bm, bd) {
    var i = by - BS_START_YEAR;
    if (i < 0 || i >= BS.length || bm < 1 || bm > 12) return null;
    if (bd < 1 || bd > BS[i][bm - 1]) return null;
    var days = 0, k;
    for (k = 0; k < i; k++) days += totalDaysInBsYear(k);
    for (k = 0; k < bm - 1; k++) days += BS[i][k];
    days += bd - 1;
    return new Date(AD_EPOCH + days * 86400000);
  }

  function daysInBsMonth(by, bm) {
    var i = by - BS_START_YEAR;
    if (i < 0 || i >= BS.length) return 30;
    return BS[i][bm - 1];
  }

  var NE_DIGITS = ['०','१','२','३','४','५','६','७','८','९'];
  function toNeDigits(v) {
    return String(v).replace(/[0-9]/g, function (c) { return NE_DIGITS[+c]; });
  }
  function num(v, lang) {
    var s = String(v);
    return lang === 'ne' ? toNeDigits(s) : s;
  }
  /* 125000 -> "1,25,000" (South Asian grouping) */
  function groupNpr(n) {
    var s = String(Math.round(n));
    if (s.length <= 3) return s;
    var last3 = s.slice(-3), rest = s.slice(0, -3);
    return rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',') + ',' + last3;
  }
  function money(n, lang) {
    var g = groupNpr(n);
    return lang === 'ne' ? 'रु. ' + toNeDigits(g) : 'NPR ' + g;
  }

  /* ---------- Birth places: name, lat, lon(E), timezone offset ---------- */
  /* ---------- स्थान समूह / place groups ---------- */
  var PLACE_GROUPS = {
    city:   { ne:'प्रमुख सहर',          en:'Major cities' },
    p1:     { ne:'कोशी प्रदेश',          en:'Koshi Province' },
    p2:     { ne:'मधेश प्रदेश',          en:'Madhesh Province' },
    p3:     { ne:'बागमती प्रदेश',        en:'Bagmati Province' },
    p4:     { ne:'गण्डकी प्रदेश',        en:'Gandaki Province' },
    p5:     { ne:'लुम्बिनी प्रदेश',       en:'Lumbini Province' },
    p6:     { ne:'कर्णाली प्रदेश',        en:'Karnali Province' },
    p7:     { ne:'सुदूरपश्चिम प्रदेश',    en:'Sudurpashchim Province' },
    abroad: { ne:'विदेश',               en:'Outside Nepal' }
  };

  /* ---------- स्थान ----------
     All 77 districts, named by district with the सदरमुकाम in brackets
     where the two differ; the coordinates are the headquarters town's,
     which is close enough for the लग्न anywhere in that district.
     Anyone who wants an exact birthplace can enter coordinates with
     the 'other' option.  Nepal is UTC+5:45 throughout.             */
  var PLACES = [
    { g:'city', ne:'काठमाडौं',                 en:'Kathmandu',                    lat: 27.7172, lon:  85.3240, tz:5.75 },
    { g:'city', ne:'ललितपुर (पाटन)',           en:'Lalitpur (Patan)',             lat: 27.6644, lon:  85.3188, tz:5.75 },
    { g:'city', ne:'भक्तपुर',                  en:'Bhaktapur',                    lat: 27.6710, lon:  85.4298, tz:5.75 },
    { g:'city', ne:'कीर्तिपुर',                en:'Kirtipur',                     lat: 27.6667, lon:  85.2833, tz:5.75 },
    { g:'city', ne:'पोखरा',                    en:'Pokhara',                      lat: 28.2096, lon:  83.9856, tz:5.75 },
    { g:'city', ne:'भरतपुर (नारायणगढ)',        en:'Bharatpur (Narayangadh)',      lat: 27.6833, lon:  84.4333, tz:5.75 },
    { g:'city', ne:'विराटनगर',                 en:'Biratnagar',                   lat: 26.4525, lon:  87.2718, tz:5.75 },
    { g:'city', ne:'धरान',                     en:'Dharan',                       lat: 26.8147, lon:  87.2769, tz:5.75 },
    { g:'city', ne:'इटहरी',                    en:'Itahari',                      lat: 26.6646, lon:  87.2718, tz:5.75 },
    { g:'city', ne:'दमक',                      en:'Damak',                        lat: 26.6500, lon:  87.7000, tz:5.75 },
    { g:'city', ne:'बिर्तामोड',                en:'Birtamod',                     lat: 26.6417, lon:  87.9856, tz:5.75 },
    { g:'city', ne:'काँकडभिट्टा',              en:'Kakarbhitta',                  lat: 26.6500, lon:  88.1500, tz:5.75 },
    { g:'city', ne:'लहान',                     en:'Lahan',                        lat: 26.7167, lon:  86.4833, tz:5.75 },
    { g:'city', ne:'जनकपुर',                   en:'Janakpur',                     lat: 26.7288, lon:  85.9266, tz:5.75 },
    { g:'city', ne:'वीरगञ्ज',                  en:'Birgunj',                      lat: 27.0100, lon:  84.8800, tz:5.75 },
    { g:'city', ne:'हेटौडा',                   en:'Hetauda',                      lat: 27.4280, lon:  85.0325, tz:5.75 },
    { g:'city', ne:'बनेपा',                    en:'Banepa',                       lat: 27.6300, lon:  85.5200, tz:5.75 },
    { g:'city', ne:'धुलिखेल',                  en:'Dhulikhel',                    lat: 27.6200, lon:  85.5400, tz:5.75 },
    { g:'city', ne:'बुटवल',                    en:'Butwal',                       lat: 27.7000, lon:  83.4486, tz:5.75 },
    { g:'city', ne:'भैरहवा (सिद्धार्थनगर)',    en:'Bhairahawa (Siddharthanagar)', lat: 27.5000, lon:  83.4500, tz:5.75 },
    { g:'city', ne:'लुम्बिनी',                 en:'Lumbini',                      lat: 27.4833, lon:  83.2767, tz:5.75 },
    { g:'city', ne:'तानसेन',                   en:'Tansen',                       lat: 27.8667, lon:  83.5500, tz:5.75 },
    { g:'city', ne:'वालिङ',                    en:'Waling',                       lat: 27.9833, lon:  83.7667, tz:5.75 },
    { g:'city', ne:'घोराही',                   en:'Ghorahi',                      lat: 28.0333, lon:  82.4833, tz:5.75 },
    { g:'city', ne:'तुलसीपुर',                 en:'Tulsipur',                     lat: 28.1333, lon:  82.3000, tz:5.75 },
    { g:'city', ne:'नेपालगञ्ज',                en:'Nepalgunj',                    lat: 28.0500, lon:  81.6167, tz:5.75 },
    { g:'city', ne:'कोहलपुर',                  en:'Kohalpur',                     lat: 28.1667, lon:  81.6667, tz:5.75 },
    { g:'city', ne:'वीरेन्द्रनगर (सुर्खेत)',   en:'Birendranagar (Surkhet)',      lat: 28.6000, lon:  81.6333, tz:5.75 },
    { g:'city', ne:'टीकापुर',                  en:'Tikapur',                      lat: 28.5167, lon:  81.1167, tz:5.75 },
    { g:'city', ne:'धनगढी',                    en:'Dhangadhi',                    lat: 28.6833, lon:  80.6000, tz:5.75 },
    { g:'city', ne:'महेन्द्रनगर (भीमदत्त)',    en:'Mahendranagar (Bhimdatta)',    lat: 28.9630, lon:  80.1818, tz:5.75 },
    { g:'city', ne:'नाम्चे बजार',              en:'Namche Bazaar',                lat: 27.8069, lon:  86.7140, tz:5.75 },

    { g:'p1',   ne:'भोजपुर',                   en:'Bhojpur',                      lat: 27.1728, lon:  87.0497, tz:5.75 },
    { g:'p1',   ne:'धनकुटा',                   en:'Dhankuta',                     lat: 26.9833, lon:  87.3333, tz:5.75 },
    { g:'p1',   ne:'इलाम',                     en:'Ilam',                         lat: 26.9094, lon:  87.9286, tz:5.75 },
    { g:'p1',   ne:'झापा (भद्रपुर)',           en:'Jhapa (Bhadrapur)',            lat: 26.5667, lon:  88.0833, tz:5.75 },
    { g:'p1',   ne:'खोटाङ (दिक्तेल)',          en:'Khotang (Diktel)',             lat: 27.2167, lon:  86.7833, tz:5.75 },
    { g:'p1',   ne:'मोरङ (विराटनगर)',          en:'Morang (Biratnagar)',          lat: 26.4525, lon:  87.2718, tz:5.75 },
    { g:'p1',   ne:'ओखलढुङ्गा',                en:'Okhaldhunga',                  lat: 27.3167, lon:  86.5000, tz:5.75 },
    { g:'p1',   ne:'पाँचथर (फिदिम)',           en:'Panchthar (Phidim)',           lat: 27.1500, lon:  87.7500, tz:5.75 },
    { g:'p1',   ne:'संखुवासभा (खाँदबारी)',     en:'Sankhuwasabha (Khandbari)',    lat: 27.3747, lon:  87.2061, tz:5.75 },
    { g:'p1',   ne:'सोलुखुम्बु (सल्लेरी)',     en:'Solukhumbu (Salleri)',         lat: 27.5000, lon:  86.6000, tz:5.75 },
    { g:'p1',   ne:'सुनसरी (इनरुवा)',          en:'Sunsari (Inaruwa)',            lat: 26.6000, lon:  87.1500, tz:5.75 },
    { g:'p1',   ne:'ताप्लेजुङ (फुङलिङ)',       en:'Taplejung (Phungling)',        lat: 27.3500, lon:  87.6667, tz:5.75 },
    { g:'p1',   ne:'तेह्रथुम (म्याङलुङ)',      en:'Terhathum (Myanglung)',        lat: 27.1167, lon:  87.5500, tz:5.75 },
    { g:'p1',   ne:'उदयपुर (गाईघाट)',          en:'Udayapur (Gaighat)',           lat: 26.8000, lon:  86.7000, tz:5.75 },

    { g:'p2',   ne:'बारा (कलैया)',             en:'Bara (Kalaiya)',               lat: 27.0333, lon:  85.0000, tz:5.75 },
    { g:'p2',   ne:'धनुषा (जनकपुर)',           en:'Dhanusha (Janakpur)',          lat: 26.7288, lon:  85.9266, tz:5.75 },
    { g:'p2',   ne:'महोत्तरी (जलेश्वर)',       en:'Mahottari (Jaleshwar)',        lat: 26.6500, lon:  85.8000, tz:5.75 },
    { g:'p2',   ne:'पर्सा (वीरगञ्ज)',          en:'Parsa (Birgunj)',              lat: 27.0100, lon:  84.8800, tz:5.75 },
    { g:'p2',   ne:'रौतहट (गौर)',              en:'Rautahat (Gaur)',              lat: 26.7667, lon:  85.2667, tz:5.75 },
    { g:'p2',   ne:'सप्तरी (राजविराज)',        en:'Saptari (Rajbiraj)',           lat: 26.5333, lon:  86.7500, tz:5.75 },
    { g:'p2',   ne:'सर्लाही (मलंगवा)',         en:'Sarlahi (Malangwa)',           lat: 26.8667, lon:  85.5667, tz:5.75 },
    { g:'p2',   ne:'सिराहा',                   en:'Siraha',                       lat: 26.6500, lon:  86.2000, tz:5.75 },

    { g:'p3',   ne:'भक्तपुर',                  en:'Bhaktapur',                    lat: 27.6710, lon:  85.4298, tz:5.75 },
    { g:'p3',   ne:'चितवन (भरतपुर)',           en:'Chitwan (Bharatpur)',          lat: 27.6833, lon:  84.4333, tz:5.75 },
    { g:'p3',   ne:'धादिङ (धादिङबेसी)',        en:'Dhading (Dhading Besi)',       lat: 27.8667, lon:  84.9000, tz:5.75 },
    { g:'p3',   ne:'दोलखा (चरिकोट)',           en:'Dolakha (Charikot)',           lat: 27.6667, lon:  86.0500, tz:5.75 },
    { g:'p3',   ne:'काठमाडौं',                 en:'Kathmandu',                    lat: 27.7172, lon:  85.3240, tz:5.75 },
    { g:'p3',   ne:'काभ्रेपलाञ्चोक (धुलिखेल)', en:'Kavrepalanchok (Dhulikhel)',   lat: 27.6200, lon:  85.5400, tz:5.75 },
    { g:'p3',   ne:'ललितपुर',                  en:'Lalitpur',                     lat: 27.6644, lon:  85.3188, tz:5.75 },
    { g:'p3',   ne:'मकवानपुर (हेटौडा)',        en:'Makwanpur (Hetauda)',          lat: 27.4280, lon:  85.0325, tz:5.75 },
    { g:'p3',   ne:'नुवाकोट (बिदुर)',          en:'Nuwakot (Bidur)',              lat: 27.8700, lon:  85.1600, tz:5.75 },
    { g:'p3',   ne:'रामेछाप (मन्थली)',         en:'Ramechhap (Manthali)',         lat: 27.4167, lon:  86.0667, tz:5.75 },
    { g:'p3',   ne:'रसुवा (धुन्चे)',           en:'Rasuwa (Dhunche)',             lat: 28.1119, lon:  85.2944, tz:5.75 },
    { g:'p3',   ne:'सिन्धुली (कमलामाई)',       en:'Sindhuli (Kamalamai)',         lat: 27.2569, lon:  85.9700, tz:5.75 },
    { g:'p3',   ne:'सिन्धुपाल्चोक (चौतारा)',   en:'Sindhupalchok (Chautara)',     lat: 27.8167, lon:  85.7167, tz:5.75 },

    { g:'p4',   ne:'बागलुङ',                   en:'Baglung',                      lat: 28.2719, lon:  83.5892, tz:5.75 },
    { g:'p4',   ne:'गोरखा',                    en:'Gorkha',                       lat: 28.0000, lon:  84.6333, tz:5.75 },
    { g:'p4',   ne:'कास्की (पोखरा)',           en:'Kaski (Pokhara)',              lat: 28.2096, lon:  83.9856, tz:5.75 },
    { g:'p4',   ne:'लमजुङ (बेसीसहर)',          en:'Lamjung (Besisahar)',          lat: 28.2333, lon:  84.3833, tz:5.75 },
    { g:'p4',   ne:'मनाङ (चामे)',              en:'Manang (Chame)',               lat: 28.5500, lon:  84.2333, tz:5.75 },
    { g:'p4',   ne:'मुस्ताङ (जोमसोम)',         en:'Mustang (Jomsom)',             lat: 28.7806, lon:  83.7228, tz:5.75 },
    { g:'p4',   ne:'म्याग्दी (बेनी)',          en:'Myagdi (Beni)',                lat: 28.3500, lon:  83.5667, tz:5.75 },
    { g:'p4',   ne:'नवलपुर (कावासोती)',        en:'Nawalpur (Kawasoti)',          lat: 27.6333, lon:  84.1333, tz:5.75 },
    { g:'p4',   ne:'पर्वत (कुश्मा)',           en:'Parbat (Kusma)',               lat: 28.2333, lon:  83.6833, tz:5.75 },
    { g:'p4',   ne:'स्याङ्जा (पुतलीबजार)',     en:'Syangja (Putalibazar)',        lat: 28.1000, lon:  83.8667, tz:5.75 },
    { g:'p4',   ne:'तनहुँ (दमौली)',            en:'Tanahun (Damauli)',            lat: 27.9833, lon:  84.2667, tz:5.75 },

    { g:'p5',   ne:'अर्घाखाँची (सन्धिखर्क)',   en:'Arghakhanchi (Sandhikharka)',  lat: 27.9500, lon:  83.1167, tz:5.75 },
    { g:'p5',   ne:'बाँके (नेपालगञ्ज)',        en:'Banke (Nepalgunj)',            lat: 28.0500, lon:  81.6167, tz:5.75 },
    { g:'p5',   ne:'बर्दिया (गुलरिया)',        en:'Bardiya (Gulariya)',           lat: 28.2333, lon:  81.3333, tz:5.75 },
    { g:'p5',   ne:'दाङ (घोराही)',             en:'Dang (Ghorahi)',               lat: 28.0333, lon:  82.4833, tz:5.75 },
    { g:'p5',   ne:'गुल्मी (तम्घास)',          en:'Gulmi (Tamghas)',              lat: 28.0667, lon:  83.2500, tz:5.75 },
    { g:'p5',   ne:'कपिलवस्तु (तौलिहवा)',      en:'Kapilvastu (Taulihawa)',       lat: 27.5500, lon:  83.0500, tz:5.75 },
    { g:'p5',   ne:'पाल्पा (तानसेन)',          en:'Palpa (Tansen)',               lat: 27.8667, lon:  83.5500, tz:5.75 },
    { g:'p5',   ne:'परासी (रामग्राम)',         en:'Parasi (Ramgram)',             lat: 27.5333, lon:  83.6833, tz:5.75 },
    { g:'p5',   ne:'प्यूठान (खलंगा)',          en:'Pyuthan (Khalanga)',           lat: 28.1000, lon:  82.8667, tz:5.75 },
    { g:'p5',   ne:'रोल्पा (लिवाङ)',           en:'Rolpa (Liwang)',               lat: 28.2833, lon:  82.6333, tz:5.75 },
    { g:'p5',   ne:'पूर्वी रुकुम (रुकुमकोट)',  en:'Eastern Rukum (Rukumkot)',     lat: 28.6167, lon:  82.6333, tz:5.75 },
    { g:'p5',   ne:'रुपन्देही (सिद्धार्थनगर)', en:'Rupandehi (Siddharthanagar)',  lat: 27.5000, lon:  83.4500, tz:5.75 },

    { g:'p6',   ne:'दैलेख (नारायण)',           en:'Dailekh (Narayan)',            lat: 28.8500, lon:  81.7167, tz:5.75 },
    { g:'p6',   ne:'डोल्पा (दुनै)',            en:'Dolpa (Dunai)',                lat: 28.9333, lon:  82.9000, tz:5.75 },
    { g:'p6',   ne:'हुम्ला (सिमिकोट)',         en:'Humla (Simikot)',              lat: 29.9667, lon:  81.8167, tz:5.75 },
    { g:'p6',   ne:'जाजरकोट (खलंगा)',          en:'Jajarkot (Khalanga)',          lat: 28.7000, lon:  82.2000, tz:5.75 },
    { g:'p6',   ne:'जुम्ला (चन्दननाथ)',        en:'Jumla (Chandannath)',          lat: 29.2747, lon:  82.1838, tz:5.75 },
    { g:'p6',   ne:'कालिकोट (मन्म)',           en:'Kalikot (Manma)',              lat: 29.1500, lon:  81.6167, tz:5.75 },
    { g:'p6',   ne:'मुगु (गमगढी)',             en:'Mugu (Gamgadhi)',              lat: 29.4500, lon:  82.2000, tz:5.75 },
    { g:'p6',   ne:'पश्चिम रुकुम (मुसिकोट)',   en:'Western Rukum (Musikot)',      lat: 28.6333, lon:  82.4833, tz:5.75 },
    { g:'p6',   ne:'सल्यान (खलंगा)',           en:'Salyan (Khalanga)',            lat: 28.3833, lon:  82.1667, tz:5.75 },
    { g:'p6',   ne:'सुर्खेत (वीरेन्द्रनगर)',   en:'Surkhet (Birendranagar)',      lat: 28.6000, lon:  81.6333, tz:5.75 },

    { g:'p7',   ne:'अछाम (मंगलसेन)',           en:'Achham (Mangalsen)',           lat: 29.1333, lon:  81.3000, tz:5.75 },
    { g:'p7',   ne:'बैतडी (दशरथचन्द)',         en:'Baitadi (Dasharathchand)',     lat: 29.5333, lon:  80.4667, tz:5.75 },
    { g:'p7',   ne:'बझाङ (चैनपुर)',            en:'Bajhang (Chainpur)',           lat: 29.5333, lon:  81.2167, tz:5.75 },
    { g:'p7',   ne:'बाजुरा (मार्तडी)',         en:'Bajura (Martadi)',             lat: 29.5000, lon:  81.5833, tz:5.75 },
    { g:'p7',   ne:'डडेल्धुरा (अमरगढी)',       en:'Dadeldhura (Amargadhi)',       lat: 29.3000, lon:  80.5833, tz:5.75 },
    { g:'p7',   ne:'दार्चुला (खलंगा)',         en:'Darchula (Khalanga)',          lat: 29.8500, lon:  80.5500, tz:5.75 },
    { g:'p7',   ne:'डोटी (दिपायल सिलगढी)',     en:'Doti (Dipayal Silgadhi)',      lat: 29.2667, lon:  80.9333, tz:5.75 },
    { g:'p7',   ne:'कैलाली (धनगढी)',           en:'Kailali (Dhangadhi)',          lat: 28.6833, lon:  80.6000, tz:5.75 },
    { g:'p7',   ne:'कञ्चनपुर (भीमदत्त)',       en:'Kanchanpur (Bhimdatta)',       lat: 28.9630, lon:  80.1818, tz:5.75 },

    { g:'abroad', ne:'दिल्ली, भारत',             en:'Delhi, India',                 lat: 28.6139, lon:  77.2090, tz:5.5 },
    { g:'abroad', ne:'मुम्बई, भारत',             en:'Mumbai, India',                lat: 19.0760, lon:  72.8777, tz:5.5 },
    { g:'abroad', ne:'कोलकाता, भारत',            en:'Kolkata, India',               lat: 22.5726, lon:  88.3639, tz:5.5 },
    { g:'abroad', ne:'बैंगलोर, भारत',            en:'Bengaluru, India',             lat: 12.9716, lon:  77.5946, tz:5.5 },
    { g:'abroad', ne:'दुबई, UAE',                en:'Dubai, UAE',                   lat: 25.2048, lon:  55.2708, tz:4 },
    { g:'abroad', ne:'दोहा, कतार',               en:'Doha, Qatar',                  lat: 25.2854, lon:  51.5310, tz:3 },
    { g:'abroad', ne:'कुवेत सिटी',               en:'Kuwait City',                  lat: 29.3759, lon:  47.9774, tz:3 },
    { g:'abroad', ne:'रियाद, साउदी',             en:'Riyadh, Saudi Arabia',         lat: 24.7136, lon:  46.6753, tz:3 },
    { g:'abroad', ne:'क्वालालम्पुर',             en:'Kuala Lumpur',                 lat:  3.1390, lon: 101.6869, tz:8 },
    { g:'abroad', ne:'सिउल, कोरिया',             en:'Seoul, South Korea',           lat: 37.5665, lon: 126.9780, tz:9 },
    { g:'abroad', ne:'टोकियो, जापान',            en:'Tokyo, Japan',                 lat: 35.6762, lon: 139.6503, tz:9 },
    { g:'abroad', ne:'सिड्नी',                   en:'Sydney, Australia',            lat:-33.8688, lon: 151.2093, tz:10 },
    { g:'abroad', ne:'लन्डन',                    en:'London, UK',                   lat: 51.5074, lon:  -0.1278, tz:0 },
    { g:'abroad', ne:'न्युयोर्क',                en:'New York, USA',                lat: 40.7128, lon: -74.0060, tz:-5 }
  ];

  global.Nep = {
    adToBs: adToBs, bsToAd: bsToAd, daysInBsMonth: daysInBsMonth,
    MONTH_NE: MONTH_NE, MONTH_EN: MONTH_EN, AD_MONTH_NE: AD_MONTH_NE,
    toNeDigits: toNeDigits, num: num, money: money, groupNpr: groupNpr,
    PLACES: PLACES, PLACE_GROUPS: PLACE_GROUPS, BS_RANGE: [BS_START_YEAR, BS_START_YEAR + BS.length - 1]
  };
})(window);
