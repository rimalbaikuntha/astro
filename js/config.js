/* ============================================================
   साइट सेटिङ — SITE CONFIG
   यहाँका विवरण परिवर्तन गर्नुहोस् (Edit these values only).
   ============================================================ */
window.SITE_CONFIG = {

  /* --- ज्योतिषीको परिचय / Astrologer profile --- */
  astrologer: {
    nameNe: 'ज्योतिष देव प्रसाद घिमिरे',
    nameEn: 'Jyotish Dev Prasad Ghimire',
    titleNe: 'वैदिक ज्योतिषाचार्य',
    titleEn: 'Vedic Astrologer',
    initials: 'दे',
    experienceYears: 25,
    consultations: 12000,
    /* REPLACE: वास्तविक शिक्षा र उपाधि राख्नुहोस् */
    creditsNe: [
      'वैदिक ज्योतिष — पाराशरी पद्धति',
      'संस्कृत व्याकरण एवं कर्मकाण्ड',
      'जन्मकुण्डली, मिलान, मुहूर्त विशेषज्ञ'
    ],
    creditsEn: [
      'Vedic astrology — Parashari system',
      'Sanskrit grammar and ritual practice',
      'Specialist in birth charts, matching and muhurta'
    ]
  },

  /* --- सम्पर्क / Contact --- */
  contact: {
    phone: '+977-9841589009',
    phoneDial: '+9779841589009',
    whatsapp: '9779841589009',      // country code + number, no +, no spaces
    viber: '+9779841589009',
    email: 'baikunthareemal@gmail.com',
    addressNe: 'जालपा चोक नजिकै, बानियाँटार, काठमाडौं, नेपाल',
    addressEn: 'Near Jalpa Chok, Baniyatar, Kathmandu, Nepal',
    hoursNe: 'आइतबार–शुक्रबार · बिहान ७:०० – बेलुका ७:००',
    hoursEn: 'Sunday–Friday · 7:00 AM – 7:00 PM',
    // नक्सा / Map — यी दुई संख्या बाहेक अर्को केही बद्लनु पर्दैन।
    // Only these two numbers need changing; every map link is built from them.
    lat: 27.747577,
    lng: 85.317618,
    mapZoom: 17
  },

  /* --- गणित पद्धति / Calculation method ---
     The default the chart form opens on.  A visitor may pick the other
     from the form itself, and their choice is then remembered.
     'surya' — सूर्यसिद्धान्त (नेपाली पात्रोको परम्परागत विधि)
     'drik'  — दृक् सिद्धान्त (आधुनिक वेधगणित, लाहिरी अयनांश) */
  calc: { method: 'surya' },

  /* --- भुक्तानी / Payment. QR is uploaded from the admin page --- */
  payment: {
    esewaId: '9841589009',          // CONFIRM: eSewa IDs are normally the mobile number
    esewaName: 'Dev Prasad Ghimire',
    khaltiId: '9841589009',         // CONFIRM
    bankName: '',                   // left blank: fill in, or the row stays hidden
    bankAccount: '',
    bankBranch: ''
  },

  /* --- भ्रमण गणक / Visitor counter -------------------------------
     Leave blank to count visits in the viewer's own browser only.
     Set a JSON endpoint that returns {"value": <number>} to show a
     real site-wide total (see README.md).                        */
  counterEndpoint: '',
  counterSeed: 0,

  /* --- प्रशासन / Admin passcode (client-side gate only) --- */
  adminPasscode: 'jyotish2026',

  /* --- सेवा / Services.  No fee is published on the site:
       दक्षिणा is settled with the ज्योतिषी directly. --- */
  services: [
    { id:'kundali',  mins:60,  icon:'chart',
      ne:{ name:'जन्मकुण्डली निर्माण', desc:'जन्म विवरणका आधारमा पूर्ण वैदिक कुण्डली — लग्न, नवांश, ग्रहस्थिति, दशा र फलादेश सहित।',
           incl:['लग्न र नवांश चक्र','ग्रह स्पष्ट र नक्षत्र','विंशोत्तरी महादशा तालिका','PDF रिपोर्ट'] },
      en:{ name:'Janma Kundali', desc:'A full Vedic birth chart from your birth details — lagna, navamsa, planetary positions, dasha and reading.',
           incl:['Lagna and Navamsa charts','Planet longitudes and nakshatras','Vimshottari dasha table','PDF report'] } },

    { id:'milan',    mins:75,  icon:'rings',
      ne:{ name:'कुण्डली मिलान (विवाह)', desc:'वर–वधूको अष्टकूट ३६ गुण मिलान, मंगल दोष र उपाय सहितको विस्तृत प्रतिवेदन।',
           incl:['३६ गुण अष्टकूट मिलान','मंगल/नाडी दोष परीक्षण','दाम्पत्य फल विश्लेषण','उपाय र साइत'] },
      en:{ name:'Kundali Milan (marriage)', desc:'Ashtakoot 36-guna matching for bride and groom, with mangal dosha check and remedies.',
           incl:['36-guna Ashtakoot score','Mangal / Nadi dosha check','Compatibility reading','Remedies and wedding muhurta'] } },

    { id:'varshik',  mins:45,  icon:'year',
      ne:{ name:'वार्षिक भविष्यफल', desc:'आउँदो वर्षको गोचर, दशा–अन्तर्दशा र मासिक फलको विश्लेषण।',
           incl:['मासिक फल तालिका','गोचर विश्लेषण','शुभ–अशुभ अवधि','उपाय सूची'] },
      en:{ name:'Annual Forecast', desc:'Next year read through transits, dasha–antardasha and month-by-month outlook.',
           incl:['Month-by-month table','Transit analysis','Favourable and difficult periods','Remedy list'] } },

    { id:'parsha',   mins:30,  icon:'talk',
      ne:{ name:'फोन / भिडियो परामर्श', desc:'३० मिनेटको प्रत्यक्ष परामर्श — प्रश्नोत्तर र तत्काल सुझाव।',
           incl:['३० मिनेट कुराकानी','३ प्रश्नसम्म','तत्काल उपाय सुझाव','रेकर्डिङ अनुरोधमा'] },
      en:{ name:'Phone / Video Consultation', desc:'A 30-minute live reading — your questions answered with immediate guidance.',
           incl:['30 minutes of talk time','Up to 3 questions','Immediate remedies','Recording on request'] } },

    { id:'muhurta',  mins:30,  icon:'clock',
      ne:{ name:'साइत / मुहूर्त', desc:'विवाह, व्रतबन्ध, गृहप्रवेश, व्यापार आरम्भका लागि शुभ साइत निर्धारण।',
           incl:['३ शुभ विकल्प','पञ्चाङ्ग प्रमाण','वर्ज्य समय सूची','लिखित प्रमाणपत्र'] },
      en:{ name:'Muhurta (auspicious timing)', desc:'Timing for weddings, bratabandha, griha pravesh and new ventures.',
           incl:['Three dated options','Panchanga evidence','Times to avoid','Written certificate'] } },

    { id:'namakaran',mins:30,  icon:'name',
      ne:{ name:'नामकरण', desc:'नक्षत्र चरणअनुसार शुभ अक्षर र नामका विकल्प, न्वारान साइत सहित।',
           incl:['नक्षत्र र चरण निर्धारण','शुभ अक्षर','५ नाम विकल्प','न्वारान साइत'] },
      en:{ name:'Namakaran (naming)', desc:'Auspicious syllable and name options from the birth nakshatra, with the naming ceremony date.',
           incl:['Nakshatra and pada','Auspicious syllable','Five name options','Ceremony muhurta'] } },

    { id:'shanti',   mins:120, icon:'fire',
      ne:{ name:'ग्रह शान्ति परामर्श', desc:'ग्रहदोष निवारणका लागि पूजा, जप र दान विधिको पूर्ण मार्गनिर्देशन।',
           incl:['दोष पहिचान','जप संख्या र विधि','सामग्री सूची','पूजाको साइत'] },
      en:{ name:'Graha Shanti Guidance', desc:'Full guidance on puja, japa and daan to settle planetary afflictions.',
           incl:['Dosha identification','Japa count and method','Materials list','Puja muhurta'] } },

    { id:'vastu',    mins:90,  icon:'home',
      ne:{ name:'वास्तु परामर्श', desc:'घर, पसल वा कार्यालयको नक्सा हेरी दिशा, दोष र सुधारका उपाय।',
           incl:['नक्सा अध्ययन','दिशा र दोष विश्लेषण','सुधार सुझाव','स्थलगत भ्रमण (काठमाडौं)'] },
      en:{ name:'Vastu Consultation', desc:'Your house, shop or office plan read for direction, defects and corrections.',
           incl:['Floor plan study','Direction and defect analysis','Correction advice','Site visit (Kathmandu)'] } }
  ]
};
