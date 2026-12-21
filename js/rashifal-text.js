/* ============================================================
   rashifal-text.js — आजको राशिफलका वाक्यहरू
   Nothing here decides anything. rashifal.js reads the day's
   गोचर from astro.js, works out which tier each सन्दर्भ falls
   in, and then picks a line from these pools *by index*, so the
   Nepali and the English say the same thing.

   Rules this file must keep:
     • ne and en must hold the SAME number of lines for every
       key, in the SAME order — the engine picks an index, not
       a string.
     • Every pool needs at least 10 lines. The engine refuses to
       hand the same line to two राशि on the same day, and keeps
       it off a राशि that had it in the last few days, so a short
       pool forces repetition.
     • Tokens in braces are filled from the real chart:
         {moonHouse} {moonSign} {nak} {tithi} {vara} {lord}
         {planet} {house} {dir}
       A line may use none of them.
   ============================================================ */
(function (global) {
  'use strict';

  global.RASHIFAL_TEXT = {

    /* ================= नेपाली ================= */
    ne: {
      open: {
        good: [
          'चन्द्रमा आज तपाईंको राशिबाट {moonHouse} भावमा {moonSign} राशिमा हिँडिरहेको छ, त्यसैले मन हलुका र निर्णय छिटो हुन्छ।',
          '{nak} नक्षत्रको चन्द्रमाले आजको दिन खुला राखिदिएको छ — बिहानैदेखि काम अघि बढाउन मिल्छ।',
          'आजको {vara} तपाईंका लागि गतिको दिन हो; {moonHouse} भावको चन्द्रमाले अड्किएका कुरा सार्छ।',
          'मनमा लामो समयदेखि अलमल थियो भने आज {moonSign} राशिको चन्द्रमाले दिशा देखाउँछ।',
          '{tithi}को चन्द्रबलले आत्मविश्वास बढाउँछ — आफ्नो कुरा स्पष्ट राख्न आजको दिन ठीक छ।',
          'घरपरिवारको वातावरण सहज रहने संकेत छ; {moonHouse} भावमा हिँडेको चन्द्रमाले साथ दिन्छ।',
          'चन्द्रमा अनुकूल छ, तर सबै काम एकैपटक नभ्याउने हुँदा पहिलो आधा दिन महत्त्वपूर्ण कामलाई छुट्याउनुहोस्।',
          'यात्रा, भेटघाट र नयाँ परिचयका लागि {moonSign} राशिको चन्द्रमाले बाटो खोलिदिन्छ।',
          'राशिस्वामी {lord}सँग चन्द्रमाको तालमेल मिलेको छ — आजको परिश्रम खेर जाँदैन।',
          'सानो सफलताबाट दिन सुरु हुन्छ र त्यही लयमा साँझसम्म काम बन्दै जान्छ।',
          'आज मन र समय दुवै तपाईंको पक्षमा छन्; भनेको काम भ्याइन्छ।',
          'भेट्न खोजेको मान्छे, पर्खिएको फोन वा रोकिएको जवाफ — आज कुनै एउटा आउँछ।'
        ],
        mix: [
          'चन्द्रमा {moonHouse} भावमा रहेकाले आजको गति मिश्रित छ — केही काम बन्छन्, केही पर्खनुपर्छ।',
          '{nak} नक्षत्रको प्रभावले मन चञ्चल बनाउन सक्छ; एकपटकमा एउटा काम समात्नु उपयुक्त हुन्छ।',
          'दिन ठूलो उतारचढावविना बित्छ, तर लामो योजना बाँध्न भने उपयुक्त छैन।',
          'बिहान अलि ढिलो सुरु भए पनि दिउँसोपछि काम तानिन थाल्छ।',
          '{moonSign} राशिको चन्द्रमाले मन त दिन्छ तर समय दिँदैन — प्राथमिकता छान्नुहोस्।',
          'अरूको भरमा छाडेका काम आज आफैंले हेर्नुपर्ने हुन सक्छ।',
          '{tithi}मा चन्द्रबल मध्यम छ; अनावश्यक बहसबाट टाढै बस्दा दिन सहज हुन्छ।',
          'सानातिना ढिलाइ आउँछन्, तर कुनै कुरा बिग्रिने संकेत छैन।',
          'राशिस्वामी {lord} र चन्द्रमाबीच सन्तुलन छ — जे गर्नुहुन्छ, नापेर गर्नुहोस्।',
          'मन र समयको तालमेल आज अलि कम छ; सूची बनाएर काम गर्दा फाइदा हुन्छ।',
          'आजको {vara} न अनुकूल न प्रतिकूल — गरेजति बन्छ, नगरे अर्कै दिन पर्खनुपर्छ।',
          '{moonHouse} भावको चन्द्रमाले बिहान र साँझको मनस्थिति फरक बनाउँछ।'
        ],
        hard: [
          'चन्द्रमा {moonHouse} भावमा हुँदा मन अलि थाकेको महसुस हुन सक्छ — आज आफूलाई धेरै नचिथोर्नुहोस्।',
          '{moonSign} राशिको चन्द्रमाले संवेदनशीलता बढाउँछ; सानो कुरामा चित्त नदुखाउनुहोस्।',
          'नयाँ काम थाल्नुभन्दा चलिरहेका काम सम्हाल्दा आज राम्रो हुन्छ।',
          '{nak} नक्षत्रको चन्द्रमाले निद्रा र दिनचर्या बिथोल्न सक्छ — समयमै सुत्नुहोस्।',
          'खर्च र मनस्थिति दुवैमा आज नियन्त्रण चाहिन्छ।',
          'भनाइमा संयम राख्नुहोस्; आजका शब्दले अरूलाई चाँडै छुन्छ।',
          'यात्रा अनिवार्य नभए सारे हुन्छ, अनिवार्य भए समय फराकिलो राख्नुहोस्।',
          '{tithi}को चन्द्रमाले दिनको पहिलो भाग अप्ठ्यारो बनाउँछ, साँझतिर भने मन खुल्दै जान्छ।',
          'राशिस्वामी {lord}लाई आज चन्द्रमाको साथ छैन — महत्त्वपूर्ण हस्ताक्षर दुई पटक हेरेर गर्नुहोस्।',
          'कसैको कुरा चित्त नबुझे पनि आज प्रतिक्रिया नदिई पन्छिनु नै बुद्धिमानी हुन्छ।',
          'आजको {vara} धैर्यको परीक्षा लिन्छ; हतारले बनेको काम पनि बिगार्न सक्छ।',
          '{moonHouse} भावको चन्द्रमाले एक्लै बस्न मन गराउँछ — त्यो मनलाई केही बेर दिनुहोस्, दिनभर होइन।'
        ]
      },

      work: {
        good: [
          '{planet} {house} भावमा अनुकूल छ — कार्यक्षेत्रमा तपाईंको प्रस्ताव सुनिन्छ।',
          'अड्किएको फाइल वा स्वीकृति आज सर्न सक्छ; माथिल्लो तहसँग कुरा राख्न ठीक समय हो।',
          'व्यापार गर्नेलाई पुरानै ग्राहकबाट नयाँ अर्डर आउने संकेत छ।',
          'जागिरमा हुनुहुन्छ भने आजको परिश्रम कसैको नजरमा पर्छ।',
          '{planet}को बलले प्रतिस्पर्धामा तपाईंलाई अघि राख्छ — पछि नहट्नुहोस्।',
          'विदेशसँग जोडिएको काम वा कागजात आज अघि बढ्छ।',
          'टोली वा साझेदारीमा गरिएको कामको नतिजा एक्लै गर्दाभन्दा राम्रो आउँछ।',
          'नयाँ जिम्मेवारी थपिन सक्छ; स्विकार्नुमा घाटा छैन।',
          '{house} भावको शुभ प्रभावले कार्यक्षेत्रमा सम्मान दिलाउँछ।',
          'लामो समयदेखि गर्न खोजेको सुरुवात आजबाट गर्न मिल्छ।',
          'अन्तर्वार्ता, प्रस्तुति वा परीक्षा छ भने आजको तयारी काम लाग्छ।',
          'कामको दायरा फराकिलो बनाउने अवसर आज आफैं आउँछ।'
        ],
        mix: [
          'कार्यक्षेत्रमा गति ढिलो छ — {planet} {house} भावमा भएकाले नतिजा पर्खनुपर्छ।',
          'काम त बन्छ तर अपेक्षाभन्दा बढी समय लाग्छ; धैर्य राख्नुहोस्।',
          'सहकर्मीसँग सानो मतभेद आउन सक्छ, तर त्यसले दिन बिगार्दैन।',
          'नयाँ प्रस्तावमा हस्ताक्षर गर्नुअघि सर्तहरू राम्ररी पढ्नुहोस्।',
          'व्यापारमा बिक्री सामान्य रहन्छ; नयाँ लगानीको हतार नगर्नुहोस्।',
          'अधुरा काम सकेर मात्र नयाँ थाल्नु उपयुक्त हुन्छ।',
          '{planet}को स्थिति मध्यम छ — आफ्नो भाग राम्ररी गर्नुहोस्, श्रेयको चिन्ता नगर्नुहोस्।',
          'कार्यालयको वातावरणमा आज अलि दबाब महसुस होला।',
          'कसैले दिएको वचनकै भरमा योजना बनाउँदा ढिलाइ हुन सक्छ।',
          'आजको दिन योजना बनाउन उपयुक्त छ, कार्यान्वयनका लागि भने भोलि।',
          '{house} भावको असरले काम बढी र समय कम भएजस्तो लाग्छ।',
          'पुरानो ग्राहक वा पुरानै सम्पर्कबाट काम निस्कन्छ, नयाँबाट होइन।'
        ],
        hard: [
          '{planet} {house} भावमा प्रतिकूल छ — आज कार्यक्षेत्रमा संयम नै सबैभन्दा ठूलो उपाय हो।',
          'माथिल्लो तहसँग विवाद नगर्नुहोस्; आजको तर्क पछि महँगो पर्न सक्छ।',
          'ठूलो लगानी, नयाँ साझेदारी वा सम्झौता आजका लागि उपयुक्त छैन।',
          'व्यापारमा उधारो दिने काम आज रोक्नु राम्रो।',
          'काममा सानो त्रुटि हुन सक्छ — पठाउनुअघि एकपटक जाँच्नुहोस्।',
          'सहकर्मीको कुरा चित्त नबुझे पनि प्रतिक्रिया लिखित रूपमा नदिनुहोस्।',
          '{house} भावको दबाबले कामको बोझ बढाउँछ; भ्याउने मात्र बाचा गर्नुहोस्।',
          'जागिर परिवर्तनको सोचलाई आज अन्तिम निर्णयसम्म नपुर्‍याउनुहोस्।',
          'कानुनी वा करसम्बन्धी कागजात आज फेरि हेर्नुपर्ने हुन सक्छ।',
          'आजको अड्चन स्थायी होइन — {planet}को गोचर केही दिनमा फेरिन्छ।',
          'कसैको कामको जिम्मा आफ्नो काँधमा लिनुअघि दुई पटक सोच्नुहोस्।',
          'कार्यक्षेत्रका कुरा घरसम्म नल्याउनुहोस्; आज त्यो भार दोब्बर हुन्छ।'
        ]
      },

      money: {
        good: [
          '{planet} {house} भावमा शुभ छ — रोकिएको रकम आउने सम्भावना छ।',
          'आम्दानीको नयाँ बाटो देखिन्छ; सानो भए पनि सुरु गर्न हिच्किचाउनु पर्दैन।',
          'पुरानो उधारो उठ्न सक्छ — सम्झाउन आजको दिन ठीक छ।',
          'बचत वा लगानीको योजना बनाउन आज उपयुक्त छ।',
          'घरायसी किनमेलमा मन परेको वस्तु उचित मूल्यमा पाइन्छ।',
          '{planet}को शुभतामा अप्रत्याशित सानो लाभ जुट्न सक्छ।',
          'परिवारको कसैबाट आर्थिक सहयोग मिल्ने संकेत छ।',
          'व्यापारमा नगद प्रवाह सहज रहन्छ।',
          '{house} भावको शुभ प्रभावले खर्चभन्दा आम्दानी बढी देखिन्छ।',
          'सुन, जग्गा वा दीर्घकालीन सम्पत्तिबारेको कुरा अघि बढाउन मिल्छ।',
          'विदेशबाट वा टाढाको स्रोतबाट रकम आउने योग छ।',
          'आज गरिएको हिसाबकिताबले पछिको ठूलो खर्च जोगाउँछ।'
        ],
        mix: [
          'आम्दानी र खर्च आज बराबरजस्तै रहन्छ — {planet} {house} भावमा मध्यम छ।',
          'आएको रकम तुरुन्तै खर्च हुने सम्भावना छ; केही बचाएर राख्नुहोस्।',
          'ठूलो किनमेल अहिले नभई केही दिनपछि गर्दा राम्रो।',
          'कसैलाई ऋण दिनुअघि फिर्ताको समय स्पष्ट पार्नुहोस्।',
          'अनलाइन भुक्तानी गर्दा विवरण दुई पटक जाँच्नुहोस्।',
          '{planet}को स्थितिले बचत त दिन्छ, ठूलो लाभ भने दिँदैन।',
          'घर वा सवारीको मर्मतमा अनपेक्षित खर्च आउन सक्छ।',
          'आर्थिक निर्णयमा परिवारको सल्लाह लिँदा फाइदा हुन्छ।',
          'पुरानो बिल वा कर तिर्न बाँकी छ भने आज मिलाउनुहोस्।',
          'कमाइको स्रोत एउटैमा भर नपर्ने सोच आजबाट सुरु गर्नुहोस्।',
          '{house} भावको असरले खर्च देखिने तर आम्दानी नदेखिने हुन सक्छ।',
          'कसैसँग पैसाको कुरा गर्नुपरे लिखित रूपमा गर्नुहोस्।'
        ],
        hard: [
          '{planet} {house} भावमा प्रतिकूल भएकाले आज खर्चमा कडाइ आवश्यक छ।',
          'कसैको जमानी बस्ने वा ऋण दिने काम आज नगर्नुहोस्।',
          'सेयर, चिट्ठा वा छिटो नाफाको लोभमा आज नपर्नुहोस्।',
          'अनपेक्षित खर्चले बजेट बिथोल्न सक्छ — आकस्मिक रकम छुट्याएर राख्नुहोस्।',
          'ठूलो रकमको कारोबार आजभन्दा अर्को दिन सार्नु उचित हुन्छ।',
          'नगद बोकेर हिँड्दा वा राख्दा सतर्क रहनुहोस्।',
          '{house} भावको असरले उठ्ने रकम अड्किन सक्छ; बारम्बार नतगाउनुहोस्।',
          'अपरिचितसँगको आर्थिक प्रस्तावलाई आज विश्वास नगर्नुहोस्।',
          'कागजातविना कुनै पनि लेनदेन नगर्नुहोस्।',
          'आजको आर्थिक कसाव अस्थायी हो, {planet}को गोचर फेरिएपछि सहज हुन्छ।',
          'मोबाइल वा सन्देशमा आएको भुक्तानीको अनुरोध जाँचेर मात्र मान्नुहोस्।',
          'देखासिकीमा गरिने खर्च आज सबैभन्दा महँगो पर्छ।'
        ]
      },

      love: {
        good: [
          '{planet} {house} भावमा अनुकूल छ — नजिककाको साथ र माया महसुस हुन्छ।',
          'जीवनसाथीसँगको सम्बन्धमा न्यानोपन आउँछ; सँगै केही समय बिताउनुहोस्।',
          'विवाहको कुरा चलिरहेको छ भने आज सकारात्मक समाचार आउन सक्छ।',
          'लामो समयदेखि नबोलेको साथीसँग भेट वा फोन सम्पर्क हुन्छ।',
          'मनको कुरा राख्न आजको दिन उपयुक्त छ — शब्द सही ठाउँमा पर्छन्।',
          'परिवारमा सानो उत्सव वा खुसीको अवसर जुट्न सक्छ।',
          '{planet}को शुभतामा सम्बन्धका पुराना गाँठा फुक्छन्।',
          'सन्तानको पक्षबाट सन्तोषजनक खबर आउँछ।',
          'प्रेम सम्बन्धमा हुनुहुन्छ भने आजको भेट सम्झनलायक रहन्छ।',
          'घरमा पाहुना आउने र वातावरण रमाइलो हुने संकेत छ।',
          '{house} भावको शुभताले घरका वृद्धको आशीर्वाद दिलाउँछ।',
          'कसैलाई धन्यवाद भन्न बाँकी थियो भने आज भन्नुहोस् — सम्बन्ध गहिरिन्छ।'
        ],
        mix: [
          'सम्बन्धमा आज सामान्य उतारचढाव रहन्छ — {planet} {house} भावमा मध्यम छ।',
          'जीवनसाथीको व्यस्तताले समय कम मिल्न सक्छ; गुनासो नगर्नुहोस्।',
          'घरमा सानो मतभेद हुन सक्छ, तर साँझसम्म मिल्छ।',
          'पुरानो कुरा आज फेरि नउप्काउनुहोस्।',
          'भावना व्यक्त गर्दा सही शब्द छान्नुहोस्; आज अर्थ फरक लाग्न सक्छ।',
          'साथीभाइको अपेक्षा बढी होला — आफ्नो सीमा नम्रतापूर्वक स्पष्ट पार्नुहोस्।',
          '{planet}को स्थितिले नजिकिन त दिन्छ तर खुल्न दिँदैन।',
          'सन्तानको पढाइ वा संगतबारे कुरा गर्नुपर्ने हुन सक्छ।',
          'फोन वा सन्देशमा भएको कुराभन्दा प्रत्यक्ष भेटमा कुरा गर्नु राम्रो।',
          'अरूको सम्बन्धमा सल्लाह दिने काम आज नगर्नुहोस्।',
          '{house} भावको असरले अपेक्षा र वास्तविकताबीच दूरी देखाउँछ।',
          'माया छ तर भन्न भ्याइएको छैन भने आज एउटा वाक्य भने पुग्छ।'
        ],
        hard: [
          '{planet} {house} भावमा प्रतिकूल छ — आज सम्बन्धमा संयम चाहिन्छ।',
          'सानो कुरा ठूलो विवाद नबनोस् भन्नका लागि पहिले सुन्नुहोस्।',
          'जीवनसाथीसँग आर्थिक विषयमा आज बहस नगर्नुहोस्।',
          'मनको असन्तुष्टि अरूमाथि नपोख्नुहोस्।',
          'आजको मौनता सम्बन्ध जोगाउने सबैभन्दा सजिलो उपाय हो।',
          'परिवारका वृद्धको स्वास्थ्य र मनस्थितिको ख्याल राख्नुहोस्।',
          '{house} भावको दबाबले एक्लोपन महसुस गराउन सक्छ — मन लाग्ने काममा मन लगाउनुहोस्।',
          'तेस्रो व्यक्तिको कुरा सुनेर सम्बन्धबारे निर्णय नगर्नुहोस्।',
          'सामाजिक सञ्जालमा व्यक्तिगत कुरा नराख्नुहोस्।',
          'आज माफी माग्नु कमजोरी होइन — सम्बन्ध बाँच्छ।',
          '{planet}को प्रतिकूलताले भनाइ र बुझाइबीच फरक पार्छ; दोहोर्‍याएर सोध्नुहोस्।',
          'रिसको बेलामा गरिएको सन्देश आज नपठाउनुहोस्।'
        ]
      },

      health: {
        good: [
          '{planet} {house} भावमा अनुकूल भएकाले शरीरमा स्फूर्ति रहन्छ।',
          'लामो समयदेखिको सानो समस्यामा सुधार देखिन्छ।',
          'व्यायाम वा प्राणायाम आजबाट सुरु गर्दा निरन्तरता मिल्छ।',
          'निद्रा पुग्छ र मन शान्त रहन्छ।',
          '{planet}को बलले पाचन र ऊर्जा दुवै सन्तुलित राख्छ।',
          'औषधि खाइरहनुभएको छ भने आज नियमितता सजिलो हुन्छ।',
          'बिहानको हिँडाइले दिनभरको मनस्थिति राम्रो बनाउँछ।',
          'जाँच गराउन बाँकी थियो भने आजको दिन उपयुक्त छ।',
          'पानी र फलफूलको मात्रा बढाउँदा आजको लाभ दोब्बर हुन्छ।',
          'शरीरले साथ दिने दिन हो — काम अलि बढी गर्न सकिन्छ।',
          '{house} भावको शुभताले मनको बोझ हलुका बनाउँछ।',
          'खानपिन मिलाउने नयाँ बानी आजबाट थाल्नु उपयुक्त छ।'
        ],
        mix: [
          'स्वास्थ्य सामान्य रहन्छ, तर {planet} {house} भावमा हुँदा थकान महसुस हुन सक्छ।',
          'खानपिनमा अनियमितता भयो भने पेटले दुःख दिन्छ।',
          'लामो समय स्क्रिनमा बस्नुपर्दा आँखा र घाँटीमा चाप पर्छ — बीचबीचमा उठ्नुहोस्।',
          'मौसम परिवर्तनको असर देखिन सक्छ; न्यानो राख्नुहोस्।',
          'मानसिक तनाव शरीरमा देखिन सक्छ — केही बेर आफूसँग बस्नुहोस्।',
          '{planet}को मध्यम स्थितिले ऊर्जा दिउँसोपछि घटाउँछ।',
          'बाहिरको खाना आज सकेसम्म कम गर्नुहोस्।',
          'पुरानो चोट वा जोर्नीको दुखाइ फेरि उठ्न सक्छ।',
          'निद्रा पूरा नभए दिनभर मन अडिँदैन — समयमै सुत्नुहोस्।',
          'औषधिको मात्रा आफैं नघटाउनुहोस्।',
          '{house} भावको असरले शरीरभन्दा मन बढी थाक्छ।',
          'एकैपटक धेरै काम गर्दा स्वास्थ्यले नै सूचना दिन्छ — सुन्नुहोस्।'
        ],
        hard: [
          '{planet} {house} भावमा प्रतिकूल छ — शरीरको सानो संकेतलाई पनि आज बेवास्ता नगर्नुहोस्।',
          'आगो, धारिलो वस्तु र सवारी चलाउँदा विशेष सतर्कता अपनाउनुहोस्।',
          'रक्तचाप वा सुगरको समस्या छ भने आज जाँच गराउनुहोस्।',
          'अत्यधिक परिश्रमले थकान बढाउँछ — आराम पनि कामकै हिस्सा हो।',
          '{house} भावको असरले निद्रा बिथोल्न सक्छ; सुत्नुअघि मोबाइल टाढा राख्नुहोस्।',
          'चिसो र धुलोबाट जोगिनुहोस्; श्वासप्रश्वासमा असर पर्न सक्छ।',
          'मानसिक दबाब महसुस भए नजिककासँग कुरा गर्नुहोस्, आफैंमा नथुप्रिनुहोस्।',
          'आजको यात्रामा औषधि र पानी साथमा राख्नुहोस्।',
          'मदिरा र सुर्तीजन्य पदार्थबाट आज टाढै बस्नुहोस्।',
          'सानो ज्वरो वा टाउको दुखाइलाई पनि आराम दिएर मात्र काम गर्नुहोस्।',
          '{planet}को प्रतिकूलताले हतारमा चोटपटक गराउन सक्छ — भर्‍याङ र बाटोमा ध्यान दिनुहोस्।',
          'खाली पेट लामो समय नबस्नुहोस्।'
        ]
      },

      advice: {
        good: [
          'आजको शुभ योग सानो काममा नखेर फाल्नुहोस् — ठूलो काम समात्नुहोस्।',
          '{dir} दिशातर्फ फर्केर गरिएको काममा आज अझ राम्रो नतिजा मिल्छ।',
          'राशिस्वामी {lord}लाई सम्झेर दिन सुरु गर्नुहोस्।',
          'आज कसैलाई दिएको सहयोग धेरै गुणा फर्केर आउँछ।',
          'जे गर्न लामो समयदेखि सोच्दै हुनुहुन्थ्यो, त्यो आजै सुरु गर्नुहोस्।',
          'शुभ समाचार आए चुपचाप राख्नुहोस्, काम सकिएपछि मात्र भन्नुहोस्।',
          'भेट्न बाँकी मान्छेलाई आज भेट्नुहोस् — समय अनुकूल छ।',
          'आफ्नो कामको लेखाजोखा राख्नुहोस्; आजको मिहिनेत पछि काम लाग्छ।',
          'बिहानको समय सबैभन्दा बलियो छ — महत्त्वपूर्ण काम त्यही बेला गर्नुहोस्।',
          'सफलता नजिक हुँदा नै सबैभन्दा बढी नम्र रहनुहोस्।',
          'आज सिकेको एउटा कुरा लेखेर राख्नुहोस्।',
          'अवसर आउँछ तर घण्टी बजाएर आउँदैन — ध्यान खुला राख्नुहोस्।'
        ],
        mix: [
          'आज धेरै वाचा नगर्नुहोस्; जति भन्नुहुन्छ, त्यति पुर्‍याउनुहोस्।',
          '{dir} दिशाको यात्रा वा काममा समय अलि फराकिलो राख्नुहोस्।',
          'निर्णय गर्नुअघि एक रात सोच्ने बानी आजका लागि उपयुक्त छ।',
          'अरूको गतिसँग आफूलाई नदाँज्नुहोस्।',
          'राशिस्वामी {lord}को पूर्ण साथ नभएकाले ठूलो सुरुवात केही दिन पर सार्नुहोस्।',
          'सूची बनाएर काम गर्नुहोस् — आज स्मरणशक्तिभन्दा कागज भरपर्दो छ।',
          'सानो विश्राम लिनु समय खेर फाल्नु होइन।',
          'भेटघाटमा सुन्ने काम बढी, बोल्ने काम कम गर्नुहोस्।',
          'आजको ढिलाइलाई असफलता नठान्नुहोस्।',
          'खर्च, समय र शब्द — तीनवटैमा आज मितव्ययिता राख्नुहोस्।',
          'एउटा काम पूरा गरेर मात्र अर्को थाल्नुहोस्; आज आधा-आधाले दुःख दिन्छ।',
          'कसैले दिएको सल्लाह सुन्नुहोस्, तर निर्णय आफैं गर्नुहोस्।'
        ],
        hard: [
          'आज नयाँ थाल्नुभन्दा भएकै जोगाउने काम गर्नुहोस्।',
          '{dir} दिशातर्फको अनावश्यक यात्रा आज टार्नुहोस्।',
          'क्रोध नै आजको सबैभन्दा ठूलो हानि हो — पाँच सेकेन्ड पर्खेर बोल्नुहोस्।',
          'राशिस्वामी {lord}को उपाय गरेर दिन सुरु गर्नुहोस्।',
          'महत्त्वपूर्ण कागजात, चाबी र मोबाइल सम्हालेर राख्नुहोस्।',
          'आजको दिन चुपचाप बिताउनु नै उपलब्धि हो।',
          'अरूको झगडामा मध्यस्थ नबन्नुहोस्।',
          'शरीर र मन दुवैलाई आज अलि बढी समय दिनुहोस्।',
          'ग्रहगति सधैं एउटै रहँदैन — यो अवधि छिट्टै फेरिन्छ।',
          'आज गरिने दान र सत्कर्मले प्रतिकूलता घटाउँछ।',
          'जे गुमाएजस्तो लाग्छ, त्यो प्रायः सारिएको मात्र हुन्छ।',
          'आज कुनै पनि कुरामा अन्तिम शब्द आफैंले नबोल्नुहोस्।'
        ]
      },

      /* ग्रहशान्ति — चलनचल्तीका, सजिलै गर्न सकिने उपाय मात्र */
      upaya: {
        Sun:     ['सूर्यलाई तामाको भाँडोबाट जल अर्पण गर्नुहोस्।',
                  'आदित्यहृदय स्तोत्रको पाठ गर्नुहोस्।',
                  'बिहान घाम लागेपछि केही बेर सूर्यप्रकाशमा बस्नुहोस्।',
                  'गहुँ र गुड दान गर्नु सूर्यका लागि शुभ मानिन्छ।',
                  'बुबा वा बुबासमानलाई आज सम्मान गर्नुहोस्।',
                  'सूर्योदयकै समय उठ्ने प्रयास गर्नुहोस्।',
                  'गायत्री मन्त्रको एघार पटक जप गर्नुहोस्।',
                  'रातो वा सुन्तले रङको वस्त्र लगाउनुहोस्।'],
        Moon:    ['सेतो वस्तु — चामल वा दूध — दान गर्नुहोस्।',
                  'शिवलाई जल चढाउनुहोस्।',
                  '“ॐ सों सोमाय नमः” को जप गर्नुहोस्।',
                  'रातको खाना हलुका राखी समयमै सुत्नु चन्द्रशान्तिको सरल उपाय हो।',
                  'आमा वा आमासमानको आशीर्वाद लिनुहोस्।',
                  'शिवालयमा दियो बाल्नुहोस्।',
                  'चाँदीको वस्तु वा सेतो वस्त्र धारण गर्नुहोस्।',
                  'पानीको नजिक केही बेर शान्त बस्नुहोस्।'],
        Mars:    ['हनुमान चालीसाको पाठ गर्नुहोस्।',
                  'मंगलका लागि मसुरोको दाल दान गर्नुहोस्।',
                  'रातो वस्त्र वा रक्तचन्दन धारण गर्नु शुभ मानिन्छ।',
                  'कसैसँग वादविवाद नगर्नु नै आज मंगलको सबैभन्दा राम्रो शान्ति हो।',
                  'भाइबहिनीलाई सहयोग गर्नुहोस्।',
                  'हनुमानलाई सिन्दूर र चमेलीको तेल चढाउनुहोस्।',
                  'आज कसैलाई कठोर शब्द नबोल्ने संकल्प गर्नुहोस्।',
                  'घरबाट निस्कनुअघि दही वा गुलियो खानुहोस्।'],
        Mercury: ['हरियो मुगको दाल दान गर्नुहोस्।',
                  '“ॐ बुं बुधाय नमः” जप गर्नुहोस्।',
                  'गाईलाई हरियो घाँस खुवाउनुहोस्।',
                  'विद्यार्थीलाई कापी वा कलम दिनु बुधको शुभ उपाय हो।',
                  'आज बोल्नुभन्दा लेख्नुमा जोड दिनुहोस्।',
                  'तुलसीको बिरुवामा पानी हाल्नुहोस्।',
                  'कसैको कुरा नकाटी पूरा सुन्नुहोस् — बुधको सरल उपाय यही हो।',
                  'हरियो वस्त्र धारण गर्नुहोस्।'],
        Jupiter: ['बेसार मिसाइएको जल पीपलको रूखमा चढाउनुहोस्।',
                  '“ॐ गुं गुरवे नमः” जप गर्नुहोस्।',
                  'गुरु वा वृद्धको आशीर्वाद लिनुहोस्।',
                  'पहेंलो वस्तु वा चनाको दाल दान गर्नु शुभ हुन्छ।',
                  'एउटा राम्रो पुस्तकको केही पाना पढ्नुहोस्।',
                  'केरा वा पहेंलो फल कसैलाई दिनुहोस्।',
                  'बेसारको टीका लगाउनुहोस्।',
                  'धार्मिक वा शैक्षिक कार्यमा सानो सहयोग गर्नुहोस्।'],
        Venus:   ['सेतो फूल र सुगन्ध अर्पण गर्नुहोस्।',
                  '“ॐ शुं शुक्राय नमः” जप गर्नुहोस्।',
                  'कन्या वा महिलालाई सम्मानपूर्वक सहयोग गर्नुहोस्।',
                  'सफा र सुगन्धित वस्त्र लगाउनु शुक्रको सरल उपाय हो।',
                  'घरको एउटा कुना सफा गरेर राख्नुहोस्।',
                  'घरमा सुगन्धित धूप बाल्नुहोस्।',
                  'सेतो फूल कसैलाई उपहार दिनुहोस्।',
                  'गीत, चित्र वा लेखन — कलाको कुनै काममा केही समय दिनुहोस्।'],
        Saturn:  ['तिलको तेलको दीप बालेर पीपलमुनि राख्नुहोस्।',
                  '“ॐ शं शनैश्चराय नमः” जप गर्नुहोस्।',
                  'कामदार वा सहयोगीलाई सम्मान र समयमै ज्याला दिनुहोस्।',
                  'कालो गेडागुडी वा कम्बल दान गर्नु शनिका लागि शुभ मानिन्छ।',
                  'कसैलाई दिएको वचन आज पूरा गर्नुहोस्।',
                  'कालो तिल मिसाइएको जल अर्पण गर्नुहोस्।',
                  'वृद्ध वा असहायलाई खाना र न्यानो कपडा दिनुहोस्।',
                  'कसैप्रति भएको अन्याय सम्झेर आज सच्याउनुहोस्।'],
        Rahu:    ['जौ वा नरिवल बग्दो पानीमा प्रवाह गर्नुहोस्।',
                  '“ॐ रां राहवे नमः” जप गर्नुहोस्।',
                  'असहायलाई खाना दिनुहोस्।',
                  'अनावश्यक रिस र नशाबाट टाढा रहनु राहुको सबैभन्दा राम्रो उपाय हो।',
                  'आज अफवाह सुन्ने र सुनाउने दुवै नगर्नुहोस्।',
                  'दुर्गा स्तुतिको पाठ गर्नुहोस्।',
                  'घर र वरपर सफा राख्नुहोस् — राहुको अशुभता घटाउने सजिलो उपाय यही हो।',
                  'कसैको गोप्य कुरा आज अरूलाई नभन्नुहोस्।'],
        Ketu:    ['कालो र सेतो मिश्रित तिल दान गर्नुहोस्।',
                  '“ॐ कें केतवे नमः” जप गर्नुहोस्।',
                  'कुकुरलाई रोटी खुवाउनुहोस्।',
                  'गणेशलाई दूर्वा अर्पण गर्नुहोस्।',
                  'केही बेर मौन बसेर ध्यान गर्नुहोस्।',
                  'गणेश मन्त्रको जप गर्नुहोस्।',
                  'धार्मिक स्थलमा झण्डा वा कम्बल चढाउनुहोस्।',
                  'आज केही समय मोबाइल बन्द गरेर आफूसँग बस्नुहोस्।']
      }
    },

    /* ================= English ================= */
    en: {
      open: {
        good: [
          'The Moon rides your {moonHouse} house in {moonSign} today, so the mind feels light and decisions come quickly.',
          'With the Moon in {nak}, the day stays open — push the important work forward early.',
          '{vara} brings movement for you; the Moon in your {moonHouse} house shifts what had been stuck.',
          'If something has been unsettled for a while, the Moon in {moonSign} points to a direction today.',
          'The lunar strength of {tithi} lifts confidence — a good day to say plainly what you mean.',
          'The mood at home stays easy; the Moon crossing your {moonHouse} house supports it.',
          'The Moon is favourable, but not everything fits in one day — keep the first half for what matters most.',
          'Travel, meetings and new introductions are opened up by the Moon in {moonSign}.',
          'The Moon sits well with your sign lord {lord} — today\u2019s effort will not be wasted.',
          'The day opens with a small success and keeps that rhythm until evening.',
          'Mind and time are both on your side; what you set out to do gets done.',
          'A person you wanted to meet, a call you were waiting for, an answer that was held up — one of them arrives.'
        ],
        mix: [
          'With the Moon in your {moonHouse} house the pace is mixed — some things move, some must wait.',
          'The Moon in {nak} can scatter the mind; take one task at a time.',
          'The day passes without much drama, though it is not the day for long plans.',
          'The morning starts slowly, but work picks up after midday.',
          'The Moon in {moonSign} gives you the will but not the hours — choose what matters.',
          'Work you left to others may need your own hand today.',
          'Lunar strength is middling on {tithi}; staying out of pointless arguments keeps the day easy.',
          'Small delays turn up, but nothing is going wrong.',
          'Your sign lord {lord} and the Moon are in balance — whatever you do, do it measured.',
          'Mind and clock are a little out of step; a written list will earn its keep.',
          'This {vara} is neither for nor against you — what you do gets done, what you skip waits.',
          'The Moon in your {moonHouse} house makes the morning and the evening feel like different days.'
        ],
        hard: [
          'With the Moon in your {moonHouse} house the mind can feel worn — do not drive yourself hard today.',
          'The Moon in {moonSign} raises sensitivity; do not take small things to heart.',
          'Better to hold what is running than to start something new.',
          'The Moon in {nak} can disturb sleep and routine — get to bed on time.',
          'Both spending and mood need a hand on the reins today.',
          'Keep a check on what you say; words land harder than usual.',
          'Postpone travel if it is not essential, and leave wide margins if it is.',
          'The Moon on {tithi} makes the first half awkward, though the mind clears towards evening.',
          'The Moon does not support your sign lord {lord} today — read any important signature twice.',
          'Even if something said to you stings, the wise answer today is no answer.',
          'This {vara} tests patience; haste can spoil work that was already done.',
          'The Moon in your {moonHouse} house makes you want to be alone — give that an hour, not the whole day.'
        ]
      },

      work: {
        good: [
          '{planet} is well placed in your {house} house — your proposal gets a hearing at work.',
          'A stalled file or approval can move today; this is the right time to speak to those above you.',
          'In business, a fresh order is likely from an old customer.',
          'If you are in service, today\u2019s effort is noticed by someone who matters.',
          'The strength of {planet} puts you ahead in competition — do not step back.',
          'Work or paperwork tied to a foreign country moves forward.',
          'What you do in a team or partnership turns out better than what you do alone.',
          'A new responsibility may land on you; there is nothing to lose in accepting it.',
          'The favourable {house} house brings you respect in your field.',
          'The beginning you have long been meaning to make can be made today.',
          'If an interview, presentation or examination is due, today\u2019s preparation pays.',
          'A chance to widen the scope of your work comes of its own accord.'
        ],
        mix: [
          'Work moves slowly — with {planet} in your {house} house, results have to be waited for.',
          'The job gets done, but takes longer than you expected; keep your patience.',
          'A small disagreement with a colleague is possible, but it will not spoil the day.',
          'Read the terms properly before signing any new proposal.',
          'Sales stay ordinary in business; do not rush a new investment.',
          'Finish what is half-done before starting anything new.',
          '{planet} is middling — do your own part well and stop worrying about the credit.',
          'The atmosphere at the office may feel a little heavy today.',
          'Planning on someone else\u2019s promise alone can cost you time.',
          'A good day to plan; keep the execution for tomorrow.',
          'The {house} house makes the work feel large and the hours few.',
          'Work comes from old clients and old contacts, not from new ones.'
        ],
        hard: [
          '{planet} is adverse in your {house} house — restraint at work is the strongest remedy today.',
          'Do not argue with your seniors; today\u2019s point can cost you later.',
          'A large investment, a new partnership or a contract is not for today.',
          'Better to stop giving credit in business today.',
          'A small mistake can slip through — check once before you send.',
          'Even if a colleague is in the wrong, do not put your reply in writing.',
          'Pressure from the {house} house adds to the load; promise only what you can deliver.',
          'Do not carry the thought of changing jobs all the way to a decision today.',
          'Legal or tax paperwork may have to be looked at again.',
          'Today\u2019s obstruction is not permanent — {planet} moves on within days.',
          'Think twice before taking someone else\u2019s work onto your own shoulders.',
          'Leave work matters at work; brought home, they weigh double today.'
        ]
      },

      money: {
        good: [
          '{planet} is auspicious in your {house} house — money that was held up can come in.',
          'A new line of income shows itself; small as it is, do not hesitate to start.',
          'An old debt can be recovered — today is a fine day to remind.',
          'A good day to lay out a savings or investment plan.',
          'In household shopping you find what you wanted at a fair price.',
          'Under a benign {planet}, a small unexpected gain can turn up.',
          'Financial help from someone in the family is indicated.',
          'Cash flow stays comfortable in business.',
          'The favourable {house} house shows income running ahead of expense.',
          'Talk about gold, land or long-term property can be taken forward.',
          'There is a chance of money arriving from abroad or from a distant source.',
          'The accounts you settle today will save you a larger expense later.'
        ],
        mix: [
          'Income and expense stay about level — {planet} is middling in your {house} house.',
          'What comes in is likely to go straight out; put something aside.',
          'A large purchase is better made a few days from now than today.',
          'Before lending to anyone, make the date of return explicit.',
          'Check the details twice when paying online.',
          '{planet} allows you to save, but not to gain much.',
          'An unexpected repair to the house or the vehicle may come up.',
          'Taking the family\u2019s advice on a money decision will help.',
          'If an old bill or a tax payment is pending, settle it today.',
          'Start, from today, not to depend on a single source of earning.',
          'The {house} house makes the spending visible and the earning invisible.',
          'If money has to be discussed with anyone, put it in writing.'
        ],
        hard: [
          '{planet} is adverse in your {house} house, so spending needs a firm hand today.',
          'Do not stand surety for anyone or lend money today.',
          'Keep away from shares, lotteries and the lure of quick profit.',
          'An unexpected expense can upset the budget — keep an emergency sum aside.',
          'A large transaction is better moved to another day.',
          'Be careful with cash, both carrying it and keeping it.',
          'The {house} house can hold up money owed to you; do not keep chasing it.',
          'Do not trust a financial proposal from a stranger today.',
          'Make no transaction without paperwork.',
          'Today\u2019s tightness is temporary; it eases once {planet} moves on.',
          'Verify any payment request that arrives by phone or message before you act.',
          'Money spent to impress costs the most today.'
        ]
      },

      love: {
        good: [
          '{planet} is favourable in your {house} house — the care of those close to you is felt.',
          'Warmth returns to the bond with your partner; spend some time together.',
          'If a marriage proposal is under discussion, good news can come today.',
          'A meeting or a call with a friend you have not spoken to in a long time.',
          'A good day to say what is on your mind — the words land in the right place.',
          'A small celebration or a happy occasion can come together in the family.',
          'Under a benign {planet}, old knots in a relationship loosen.',
          'Satisfying news comes from the children\u2019s side.',
          'If you are in a relationship, today\u2019s meeting stays in the memory.',
          'Guests at home and a cheerful atmosphere are indicated.',
          'The favourable {house} house brings the blessing of the elders of the house.',
          'If a thank-you has been owed to someone, say it today — the bond deepens.'
        ],
        mix: [
          'Relationships run ordinary today — {planet} is middling in your {house} house.',
          'Your partner\u2019s work may leave little time; do not make a complaint of it.',
          'A small difference at home is possible, but it settles by evening.',
          'Do not dig up an old matter today.',
          'Choose your words when expressing feeling; today they can be read differently.',
          'Friends may expect a lot — make your limits clear, and kindly.',
          '{planet} lets you come close but not quite open up.',
          'A conversation about the children\u2019s studies or their company may be needed.',
          'Better said face to face than over a phone or a message.',
          'Do not give advice about anyone else\u2019s relationship today.',
          'The {house} house shows the gap between what is expected and what is.',
          'If the love is there but unsaid, one sentence is enough today.'
        ],
        hard: [
          '{planet} is adverse in your {house} house — relationships need restraint today.',
          'Listen first, so that a small thing does not become a large quarrel.',
          'Do not argue about money with your partner today.',
          'Do not pour your own discontent over other people.',
          'Silence is the easiest way to keep a relationship whole today.',
          'Keep an eye on the health and the spirits of the elders at home.',
          'The {house} house can make you feel alone — put your mind into something you love doing.',
          'Do not decide anything about a relationship on a third person\u2019s word.',
          'Keep personal matters off social media.',
          'An apology is not weakness today — the bond survives.',
          'An adverse {planet} opens a gap between what is said and what is heard; ask again.',
          'Do not send the message you wrote while angry.'
        ]
      },

      health: {
        good: [
          'With {planet} favourable in your {house} house, the body feels brisk.',
          'A small complaint of long standing shows improvement.',
          'Exercise or pranayama begun today is likely to continue.',
          'Sleep is sufficient and the mind stays calm.',
          'The strength of {planet} keeps digestion and energy in balance.',
          'If you are on medication, keeping to the schedule is easy today.',
          'A morning walk sets the mood for the whole day.',
          'If a check-up has been pending, today is a suitable day.',
          'More water and more fruit will double the good of this day.',
          'The body is with you — you can take on a little more than usual.',
          'The favourable {house} house lightens what the mind has been carrying.',
          'A good day to begin a new habit around food and meals.'
        ],
        mix: [
          'Health stays ordinary, though {planet} in your {house} house can bring fatigue.',
          'Irregular meals will be answered by the stomach.',
          'Long hours at a screen strain the eyes and the neck — get up now and then.',
          'A change of weather may tell on you; keep warm.',
          'Mental strain can show up in the body — sit quietly with yourself a while.',
          '{planet} being middling, energy drops after midday.',
          'Keep food from outside to a minimum today.',
          'An old injury or a joint pain may return.',
          'Without enough sleep the mind will not hold all day — turn in on time.',
          'Do not reduce a prescribed dose on your own.',
          'The {house} house tires the mind more than the body.',
          'Doing many things at once, health itself will give you notice — listen.'
        ],
        hard: [
          '{planet} is adverse in your {house} house — do not ignore even a small signal from the body.',
          'Take particular care with fire, sharp objects and driving.',
          'If you have blood pressure or sugar, get it checked today.',
          'Overwork adds to fatigue — rest is part of the work too.',
          'The {house} house can disturb sleep; keep the phone away before bed.',
          'Stay out of cold and dust; breathing can be affected.',
          'If the pressure builds, talk to someone close rather than keeping it in.',
          'Carry your medicine and water if you travel today.',
          'Keep away from alcohol and tobacco today.',
          'Even a slight fever or headache deserves rest before work.',
          'An adverse {planet} invites injury through haste — mind the stairs and the road.',
          'Do not go long hours on an empty stomach.'
        ]
      },

      advice: {
        good: [
          'Do not spend a favourable day on small errands — take hold of something large.',
          'Work done facing {dir} gives a better result today.',
          'Begin the day with a thought for your sign lord {lord}.',
          'Help given today comes back to you many times over.',
          'Whatever you have long been meaning to begin, begin it today.',
          'If good news comes, keep it quiet until the work is finished.',
          'Meet the person you have been meaning to meet — the timing is right.',
          'Keep a record of your work; today\u2019s effort will be useful later.',
          'The morning is the strongest part of the day — put the important work there.',
          'Stay humblest when success is nearest.',
          'Write down the one thing you learn today.',
          'Opportunity does not ring the bell — keep your attention open.'
        ],
        mix: [
          'Do not promise much today; deliver whatever you do promise.',
          'Leave a wide margin of time for travel or work towards {dir}.',
          'Sleeping on a decision is the right habit for today.',
          'Do not measure your own pace against anyone else\u2019s.',
          'Your sign lord {lord} is not fully with you — move a large beginning a few days on.',
          'Work from a written list — paper is more reliable than memory today.',
          'A short rest is not time wasted.',
          'In meetings, listen more and speak less.',
          'Do not read today\u2019s delay as failure.',
          'Be sparing with three things today: money, time and words.',
          'Finish one task before you start the next; half-done work costs you today.',
          'Hear the advice you are given, but make the decision yourself.'
        ],
        hard: [
          'Protect what you have rather than start what you do not.',
          'Put off any unnecessary journey towards {dir} today.',
          'Anger is the largest loss available today — wait five seconds before you speak.',
          'Begin the day with a remedy for your sign lord {lord}.',
          'Keep important papers, keys and your phone where you can find them.',
          'Passing the day quietly is itself an achievement.',
          'Do not step in as mediator in someone else\u2019s quarrel.',
          'Give both body and mind a little more time today.',
          'Planetary motion does not stay the same — this stretch turns soon.',
          'Charity and a good deed done today lessen the adversity.',
          'What feels lost is usually only postponed.',
          'Let someone else have the last word today.'
        ]
      },

      upaya: {
        Sun:     ['Offer water to the Sun from a copper vessel.',
                  'Read the Aditya Hridaya Stotra.',
                  'Sit in the morning sunlight for a short while.',
                  'Giving wheat and jaggery is held auspicious for the Sun.',
                  'Show respect to your father or to someone who stands in his place.',
                  'Try to be up by sunrise.',
                  'Recite the Gayatri mantra eleven times.',
                  'Wear something red or orange.'],
        Moon:    ['Give something white — rice or milk — in charity.',
                  'Offer water to Shiva.',
                  'Recite “Om Som Somaya Namah”.',
                  'A light dinner and an early bed is the simplest remedy for the Moon.',
                  'Take the blessing of your mother or of one who is like her.',
                  'Light a lamp at a Shiva temple.',
                  'Wear silver, or something white.',
                  'Sit quietly near water for a while.'],
        Mars:    ['Read the Hanuman Chalisa.',
                  'Give red lentils in charity for Mars.',
                  'Wearing red cloth or red sandal is considered auspicious.',
                  'Not arguing with anyone is the best pacification of Mars today.',
                  'Help a brother or a sister.',
                  'Offer sindoor and jasmine oil to Hanuman.',
                  'Resolve to speak no harsh word today.',
                  'Eat curd or something sweet before you leave the house.'],
        Mercury: ['Give green moong dal in charity.',
                  'Recite “Om Bum Budhaya Namah”.',
                  'Feed green fodder to a cow.',
                  'Giving a notebook or a pen to a student is a good remedy for Mercury.',
                  'Favour writing over speaking today.',
                  'Water a tulsi plant.',
                  'Hear someone out without interrupting — that is the simplest remedy for Mercury.',
                  'Wear green.'],
        Jupiter: ['Offer water mixed with turmeric at a peepal tree.',
                  'Recite “Om Gum Gurave Namah”.',
                  'Take the blessing of a teacher or an elder.',
                  'Giving something yellow or chana dal is auspicious.',
                  'Read a few pages of a good book.',
                  'Give a banana or some yellow fruit to someone.',
                  'Wear a tilak of turmeric.',
                  'Make a small contribution to a religious or an educational cause.'],
        Venus:   ['Offer white flowers and fragrance.',
                  'Recite “Om Shum Shukraya Namah”.',
                  'Help a girl or a woman, and do it with respect.',
                  'Clean, fragrant clothes are a simple remedy for Venus.',
                  'Put one corner of the house in order.',
                  'Burn fragrant incense at home.',
                  'Give someone white flowers.',
                  'Give an hour to something artistic — music, drawing, writing.'],
        Saturn:  ['Light a lamp of sesame oil and set it under a peepal tree.',
                  'Recite “Om Sham Shanaishcharaya Namah”.',
                  'Treat your workers and helpers with respect, and pay them on time.',
                  'Giving black pulses or a blanket is held auspicious for Saturn.',
                  'Keep a promise you made to someone.',
                  'Offer water mixed with black sesame.',
                  'Give food and warm clothing to an elderly or a destitute person.',
                  'Think of an unfairness you have done, and set it right today.'],
        Rahu:    ['Float barley or a coconut in running water.',
                  'Recite “Om Ram Rahave Namah”.',
                  'Give food to someone who has none.',
                  'Staying away from needless anger and intoxicants is the best remedy for Rahu.',
                  'Neither listen to a rumour today nor pass one on.',
                  'Read the Durga Stuti.',
                  'Keep the house and its surroundings clean — the easiest way to reduce the harm of Rahu.',
                  'Do not pass on anything told to you in confidence today.'],
        Ketu:    ['Give black and white sesame together in charity.',
                  'Recite “Om Kem Ketave Namah”.',
                  'Feed bread to a dog.',
                  'Offer durva grass to Ganesha.',
                  'Sit in silence for a while.',
                  'Recite a mantra of Ganesha.',
                  'Offer a flag or a blanket at a place of worship.',
                  'Switch the phone off for a while today and sit with yourself.']
      }
    }
  };
})(window);
