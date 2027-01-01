/* ===========================================================
   GITARTH GANGA — LANGUAGE  (gg-i18n.js)
   -----------------------------------------------------------
   English · हिन्दी · ગુજરાતી here, German, Russian, Arabic and
   Malay in lang/ (v44.31), for the interface: top bar, Tools,
   My account, chat controls, buttons, headings, placeholders.

   HOW IT WORKS
   The pages stay written in English. This file swaps each piece
   of interface text for its Hindi or Gujarati version, and swaps
   it back for English — including text added later by scripts
   (windows, toasts, chat buttons). It never touches:
     · AI answers and scriptural passages
     · anything a reader typed (notes, questions, forms)
     · Devanagari already on the page

   DRAFT STATUS — PLEASE READ
   Every Hindi and Gujarati string below was drafted by Claude and
   has NOT yet been reviewed by the institute. Jain technical terms
   and all Gujarati wording in particular need a scholar's check
   before launch. To correct a string, edit it here; nothing else
   needs changing. To add one, copy a line: the English key must
   match the text on the page exactly.
   =========================================================== */
(function(){
var W = window, D = document;
var LANGS = { en:'English', hi:'हिन्दी', gu:'ગુજરાતી', de:'Deutsch', ru:'Русский', ar:'العربية', ms:'Melayu' };
/* v44.31: German, Russian, Arabic and Malay stand in files of their own (lang/<code>.js), fetched only when the reader uses that language.
   Such a file gives W.GG_LANG[code] = { t:{ English:text }, p:{ pattern:text } }. What it does not have stays English. To add a language: a file, and a name here. */
var MORE = { de:1, ru:1, ar:1, ms:1 }, STAMP = '?v=v44.50-2027-01-01';
W.GG_LANG = W.GG_LANG || {};
/* a first visit: the browser's own language, when it is one of these four */
try { if (!localStorage.getItem('gg.lang')){ var b0 = String((navigator.languages || [])[0] || navigator.language || '').slice(0, 2).toLowerCase(); if (MORE[b0]) localStorage.setItem('gg.lang', b0); } } catch (e){}

/* ---------- the dictionary: English -> [Hindi, Gujarati] ---------- */
var T = {
  /* top bar and Tools */
  'Home':['मुखपृष्ठ','મુખપૃષ્ઠ'], 'Products':['उत्पाद','ઉત્પાદનો'], 'Tools':['साधन','સાધનો'],
  'How it works':['यह कैसे काम करता है','તે કેવી રીતે કામ કરે છે'], 'Plans':['योजनाएँ','યોજનાઓ'], 'About':['परिचय','પરિચય'],
  'Begin research':['शोध आरंभ करें','સંશોધન શરૂ કરો'], 'Sign in / Register':['साइन इन / पंजीकरण','સાઇન ઇન / નોંધણી'],
  'Research notes':['शोध टिप्पणियाँ','સંશોધન નોંધો'], 'Dictionary':['शब्दकोश','શબ્દકોશ'],
  'Common misconceptions':['प्रचलित भ्रांतियाँ','પ્રચલિત ભ્રમણાઓ'], 'Teach & learn':['पढ़ाएँ और सीखें','ભણાવો અને શીખો'],
  'Ask a scholar':['विद्वान से पूछें','વિદ્વાનને પૂછો'],

  /* My account */
  'My account':['मेरा खाता','મારું ખાતું'], 'Overview':['सारांश','સારાંશ'], 'Settings':['सेटिंग्स','સેટિંગ્સ'],
  'My subscription':['मेरी सदस्यता','મારું સભ્યપદ'], 'Activity':['गतिविधि','પ્રવૃત્તિ'], 'Notices':['सूचनाएँ','સૂચનાઓ'],
  'Contribute knowledge':['ज्ञान का योगदान दें','જ્ઞાનનું યોગદાન આપો'], 'Feedback':['प्रतिक्रिया','પ્રતિભાવ'],
  'Rate the app':['ऐप को रेटिंग दें','એપને રેટિંગ આપો'], 'Share the app':['ऐप साझा करें','એપ શેર કરો'],
  'Privacy policy':['गोपनीयता नीति','ગોપનીયતા નીતિ'], 'Help & support':['सहायता और समर्थन','સહાય અને સમર્થન'],
  'Account details':['खाते का विवरण','ખાતાની વિગતો'], 'Language':['भाषा','ભાષા'], 'Appearance':['रूप','દેખાવ'],
  'Chat history':['चैट इतिहास','ચેટ ઇતિહાસ'], 'Search history':['खोज इतिहास','શોધ ઇતિહાસ'],
  'Name':['नाम','નામ'], 'Institution':['संस्थान','સંસ્થા'], 'Field of research':['शोध का क्षेत्र','સંશોધનનું ક્ષેત્ર'],
  'Email':['ईमेल','ઈમેલ'], 'Save changes':['परिवर्तन सहेजें','ફેરફારો સાચવો'], 'Sign out':['साइन आउट','સાઇન આઉટ'],
  'Log out':['लॉग आउट','લૉગ આઉટ'], 'Your data on this device':['इस डिवाइस पर आपका डेटा','આ ઉપકરણ પર તમારો ડેટા'],
  'Delete my data from this device':['इस डिवाइस से मेरा डेटा हटाएँ','આ ઉપકરણ પરથી મારો ડેટા કાઢી નાખો'],
  'Current plan':['वर्तमान योजना','હાલની યોજના'], 'Manage subscription':['सदस्यता प्रबंधित करें','સભ્યપદ સંભાળો'],
  'Cancel plan':['योजना रद्द करें','યોજના રદ કરો'], 'Change plan':['योजना बदलें','યોજના બદલો'], 'Upgrade':['अपग्रेड करें','અપગ્રેડ કરો'],
  'Delete chat':['चैट हटाएँ','ચેટ કાઢી નાખો'], 'Saving: On':['सहेजना: चालू','સાચવવું: ચાલુ'], 'Saving: Off':['सहेजना: बंद','સાચવવું: બંધ'],
  'On':['चालू','ચાલુ'], 'Off':['बंद','બંધ'], 'conversations':['वार्तालाप','વાર્તાલાપ'], 'saved notes':['सहेजी टिप्पणियाँ','સાચવેલી નોંધો'],
  'contributions':['योगदान','યોગદાન'], 'I use Gitarth Ganga as a':['मैं गीतार्थ गंगा का उपयोग करता/करती हूँ, एक','હું ગીતાર્થ ગંગાનો ઉપયોગ કરું છું, એક'],
  'Submit for review':['समीक्षा हेतु भेजें','સમીક્ષા માટે મોકલો'], 'Send feedback':['प्रतिक्रिया भेजें','પ્રતિભાવ મોકલો'],
  'Submit rating':['रेटिंग भेजें','રેટિંગ મોકલો'], 'Copy link':['लिंक कॉपी करें','લિંક કૉપિ કરો'],
  'Read the help pages':['सहायता पृष्ठ पढ़ें','સહાય પૃષ્ઠો વાંચો'], 'See known issues':['ज्ञात समस्याएँ देखें','જાણીતી સમસ્યાઓ જુઓ'],
  'Ask a scholar about a reading':['किसी पाठ के बारे में विद्वान से पूछें','કોઈ વાંચન વિશે વિદ્વાનને પૂછો'],
  'Title':['शीर्षक','શીર્ષક'], 'Type':['प्रकार','પ્રકાર'], 'Year':['वर्ष','વર્ષ'], 'Author(s)':['लेखक','લેખક'],
  'Abstract or summary':['सार','સાર'], 'Your feedback':['आपकी प्रतिक्रिया','તમારો પ્રતિભાવ'],
  'Your submissions':['आपके भेजे गए कार्य','તમારાં મોકલેલાં કાર્યો'],

  /* chat */
  'Options':['विकल्प','વિકલ્પો'], 'Suggested':['सुझाव','સૂચનો'], 'Conversations':['वार्तालाप','વાર્તાલાપ'],
  'Enlarge':['बड़ा करें','મોટું કરો'], 'Exit full screen':['पूर्ण स्क्रीन से बाहर','પૂર્ણ સ્ક્રીનમાંથી બહાર'],
  'Save to research notes':['शोध टिप्पणियों में सहेजें','સંશોધન નોંધોમાં સાચવો'], 'Cite':['उद्धृत करें','ટાંકો'],
  'More ▾':['और ▾','વધુ ▾'], 'Simplify':['सरल करें','સરળ કરો'], 'Regenerate':['फिर से बनाएँ','ફરી બનાવો'],
  'Copy':['कॉपी करें','કૉપિ કરો'], 'Save':['सहेजें','સાચવો'], 'Ask':['पूछें','પૂછો'], 'Search':['खोजें','શોધો'],
  'Open ▾':['खोलें ▾','ખોલો ▾'], 'Close ▴':['बंद करें ▴','બંધ કરો ▴'], 'Source':['स्रोत','સ્રોત'], 'Nearby':['आसपास','આસપાસ'],
  'Follow-up questions ▾':['आगे के प्रश्न ▾','આગળના પ્રશ્નો ▾'], 'Follow up':['आगे पूछें','આગળ પૂછો'],
  'Answer as':['उत्तर का रूप','જવાબનું સ્વરૂપ'], 'Draw only from':['केवल इनसे लें','ફક્ત આમાંથી લો'],
  'Answer for':['किसके लिए उत्तर','કોના માટે જવાબ'], 'Written for a':['किसके लिए लिखा','કોના માટે લખાયેલું'],
  'Short read':['संक्षिप्त','ટૂંકું'], 'Standard':['मानक','સામાન્ય'], 'Essay':['निबंध','નિબંધ'], 'Report':['रिपोर्ट','અહેવાલ'],
  'All sources':['सभी स्रोत','બધા સ્રોત'], 'My field':['मेरा क्षेत्र','મારું ક્ષેત્ર'],
  'Law':['कानून','કાયદો'], 'Criminology':['अपराधशास्त्र','ગુનાશાસ્ત્ર'], 'Psychology':['मनोविज्ञान','મનોવિજ્ઞાન'],
  'Economics':['अर्थशास्त्र','અર્થશાસ્ત્ર'], 'Sociology':['समाजशास्त्र','સમાજશાસ્ત્ર'], 'Philosophy':['दर्शनशास्त्र','તત્ત્વજ્ઞાન'],
  'Environment':['पर्यावरण','પર્યાવરણ'], 'Indology':['भारतविद्या','ભારતવિદ્યા'], 'General reader':['सामान्य पाठक','સામાન્ય વાચક'],
  'Researcher':['शोधकर्ता','સંશોધક'], 'Teacher':['शिक्षक','શિક્ષક'], 'Student':['विद्यार्थी','વિદ્યાર્થી'],
  'Suggested questions':['सुझाए गए प्रश्न','સૂચવેલા પ્રશ્નો'], '↻ Shuffle':['↻ बदलें','↻ બદલો'],
  'Show options':['विकल्प दिखाएँ','વિકલ્પો બતાવો'], 'Hide options':['विकल्प छिपाएँ','વિકલ્પો છુપાવો'],
  '+ New chat':['+ नई चैट','+ નવી ચેટ'], 'Try:':['आज़माएँ:','અજમાવો:'], 'just now':['अभी','હમણાં'],
  'AI can make mistakes — cross-verify with the cited references, or':['AI गलती कर सकता है — उद्धृत संदर्भों से मिलान करें, या','AI ભૂલ કરી શકે છે — ટાંકેલા સંદર્ભો સાથે ચકાસો, અથવા'],
  'consult a scholar':['विद्वान से परामर्श लें','વિદ્વાનની સલાહ લો'],
  'Ask in the language of your own field…':['अपने क्षेत्र की भाषा में पूछें…','તમારા ક્ષેત્રની ભાષામાં પૂછો…'],

  /* notes, windows, common buttons */
  '← Back':['← वापस','← પાછા'], '← All products':['← सभी उत्पाद','← બધાં ઉત્પાદનો'], 'Close':['बंद करें','બંધ કરો'],
  'Cancel':['रद्द करें','રદ કરો'], 'OK':['ठीक है','બરાબર'], 'Continue':['आगे बढ़ें','આગળ વધો'], 'View':['देखें','જુઓ'],
  'Download ▾':['डाउनलोड ▾','ડાઉનલોડ ▾'], 'Delete paper':['पेपर हटाएँ','પેપર કાઢી નાખો'], '+ New paper':['+ नया पेपर','+ નવું પેપર'],
  'Papers':['पेपर','પેપર્સ'], 'Quote':['अवतरण','અવતરણ'], 'Highlight':['हाइलाइट','હાઇલાઇટ'],
  'Move this note →':['यह टिप्पणी ले जाएँ →','આ નોંધ ખસેડો →'], 'Delete this note':['यह टिप्पणी हटाएँ','આ નોંધ કાઢી નાખો'],
  'Title of this paper':['इस पेपर का शीर्षक','આ પેપરનું શીર્ષક'], 'Cite this':['इसे उद्धृत करें','આ ટાંકો'],
  'Coming up':['आगामी','આગામી'], 'Known issues':['ज्ञात समस्याएँ','જાણીતી સમસ્યાઓ'],
  'Check earlier answers':['पिछले उत्तर देखें','અગાઉના જવાબો જુઓ'], 'Your question':['आपका प्रश्न','તમારો પ્રશ્ન'],
  'This answers my question':['इससे मेरा उत्तर मिल गया','આનાથી મારો જવાબ મળી ગયો'],
  'Starting points':['आरंभ-बिंदु','શરૂઆતના મુદ્દા'], 'Open the dictionary':['शब्दकोश खोलें','શબ્દકોશ ખોલો'],
  'Ask the Kosh':['कोश से पूछें','કોશને પૂછો'], 'Ask the Kosh about this':['इसके बारे में कोश से पूछें','આ વિશે કોશને પૂછો'],
  'Other products':['अन्य उत्पाद','અન્ય ઉત્પાદનો'], 'Search this product':['इस उत्पाद में खोजें','આ ઉત્પાદનમાં શોધો'],
  'Open product →':['उत्पाद खोलें →','ઉત્પાદન ખોલો →'], 'See plans':['योजनाएँ देखें','યોજનાઓ જુઓ'], 'Not now':['अभी नहीं','હમણાં નહીં'],
  'Copied ✓':['कॉपी हुआ ✓','કૉપિ થયું ✓'], 'Saved ✓':['सहेजा ✓','સાચવ્યું ✓'],
  'Copied to clipboard':['क्लिपबोर्ड पर कॉपी हुआ','ક્લિપબોર્ડ પર કૉપિ થયું'],
  'How will you use Gitarth Ganga?':['आप गीतार्थ गंगा का उपयोग कैसे करेंगे?','તમે ગીતાર્થ ગંગાનો ઉપયોગ કેવી રીતે કરશો?'],
  'Your plan is active':['आपकी योजना सक्रिय है','તમારી યોજના સક્રિય છે'], 'Go to the products':['उत्पादों पर जाएँ','ઉત્પાદનો પર જાઓ'],
  'Put it as you would to a teacher…':['जैसे किसी शिक्षक से पूछते, वैसे लिखें…','જેમ શિક્ષકને પૂછો તેમ લખો…'],

  /* home page */
  'A Scriptural Research Platform · Est. 1992':['शास्त्रीय शोध मंच · स्थापना 1992','શાસ્ત્રીય સંશોધન મંચ · સ્થાપના 1992'],
  'Read the sources.':['स्रोत पढ़ें।','સ્રોત વાંચો.'], 'Trace the authors.':['रचयिताओं तक पहुँचें।','રચયિતાઓ સુધી પહોંચો.'],
  'Search the whole corpus.':['पूरे ग्रंथ-संग्रह में खोजें।','સમગ્ર ગ્રંથ-સંગ્રહમાં શોધો.'],
  'Gitarth Ganga places three decades of primary-text research — Āgamas, kṛtis, commentaries and subject encyclopaedias — before researchers of the Indian intellectual tradition, in India and abroad.':
    ['गीतार्थ गंगा तीन दशकों का मूल-ग्रंथ शोध — आगम, कृतियाँ, टीकाएँ और विषय-कोश — भारत और विदेश में भारतीय बौद्धिक परंपरा के शोधकर्ताओं के सामने रखती है।',
     'ગીતાર્થ ગંગા ત્રણ દાયકાનું મૂળ-ગ્રંથ સંશોધન — આગમો, કૃતિઓ, ટીકાઓ અને વિષય-કોશ — ભારત અને વિદેશમાં ભારતીય બૌદ્ધિક પરંપરાના સંશોધકો સમક્ષ મૂકે છે.'],
  'References and growing':['संदर्भ, और बढ़ते हुए','સંદર્ભો, અને વધતા'], 'Sub-subjects under study':['अध्ययनाधीन उप-विषय','અભ્યાસ હેઠળના પેટા-વિષયો'],
  'Authentic scriptural sources':['प्रामाणिक शास्त्रीय स्रोत','પ્રમાણભૂત શાસ્ત્રીય સ્રોતો'], 'Click here':['यहाँ क्लिक करें','અહીં ક્લિક કરો'],
  'Choose your field':['अपना क्षेत्र चुनें','તમારું ક્ષેત્ર પસંદ કરો'], 'Choose your domain':['अपना विषय-क्षेत्र चुनें','તમારું વિષય-ક્ષેત્ર પસંદ કરો'],
  'One Kosh. Every discipline it speaks to.':['एक कोश। हर विषय-क्षेत्र से संवाद।','એક કોશ. દરેક વિદ્યાશાખા સાથે સંવાદ.'],
  'All products':['सभी उत्पाद','બધાં ઉત્પાદનો'], 'Instruments for reading the tradition':['परंपरा पढ़ने के उपकरण','પરંપરા વાંચવાનાં સાધનો'],
  'From question to scripture in three moves.':['प्रश्न से शास्त्र तक, तीन चरणों में।','પ્રશ્નથી શાસ્ત્ર સુધી, ત્રણ પગલાંમાં.'],
  'See it work':['काम करते देखें','કામ કરતું જુઓ'],
  'One question, followed all the way to its citation.':['एक प्रश्न, उसके उद्धरण तक।','એક પ્રશ્ન, તેના ઉદ્ધરણ સુધી.'],
  'The question':['प्रश्न','પ્રશ્ન'], 'The AI reading':['AI का पाठ','AIનું વાંચન'], 'The primary source':['मूल स्रोत','મૂળ સ્રોત'],
  'The citation':['उद्धरण','ઉદ્ધરણ'], 'Put as a legal scholar would put it':['जैसे विधि-विद्वान पूछेंगे','જેમ કાયદા-વિદ્વાન પૂછે'],
  'Passage first, then the explanation':['पहले पाठ, फिर व्याख्या','પહેલાં પાઠ, પછી સમજૂતી'],
  'The granth, the gāthā, every other reference':['ग्रंथ, गाथा, हर अन्य संदर्भ','ગ્રંથ, ગાથા, દરેક અન્ય સંદર્ભ'],
  'Stamped, in the style your journal asks for':['आपकी पत्रिका की शैली में, मुहरबंद','તમારી પત્રિકાની શૈલીમાં, મુદ્રાંકિત'],
  'Step 1 · Ask':['चरण 1 · पूछें','પગલું 1 · પૂછો'], 'Step 2 · The reading':['चरण 2 · पाठ','પગલું 2 · વાંચન'],
  'Step 3 · The source':['चरण 3 · स्रोत','પગલું 3 · સ્રોત'], 'Step 4 · Cite and keep':['चरण 4 · उद्धृत करें और सहेजें','પગલું 4 · ટાંકો અને સાચવો'],
  'Try it on the Kosh':['कोश पर आज़माएँ','કોશ પર અજમાવો'],
  'Access plans':['उपयोग योजनाएँ','ઉપયોગ યોજનાઓ'], 'Access Plans':['उपयोग योजनाएँ','ઉપયોગ યોજનાઓ'],
  'Plans that cover running costs':['योजनाएँ जो केवल संचालन-खर्च चलाती हैं','યોજનાઓ જે માત્ર સંચાલન-ખર્ચ આવરે છે'],
  'Start free':['निःशुल्क आरंभ करें','મફતમાં શરૂ કરો'], 'Subscribe':['सदस्यता लें','સભ્યપદ લો'], 'Choose a plan':['योजना चुनें','યોજના પસંદ કરો'],
  'Why Gitarth Ganga':['गीतार्थ गंगा क्यों','ગીતાર્થ ગંગા શા માટે'],
  'Three decades of research, opened to yours.':['तीन दशकों का शोध, आपके शोध के लिए खुला।','ત્રણ દાયકાનું સંશોધન, તમારા સંશોધન માટે ખુલ્લું.'],
  'Why not a general chatbot and a stack of PDFs?':['सामान्य चैटबॉट और PDF का ढेर क्यों नहीं?','સામાન્ય ચેટબોટ અને PDFનો ઢગલો કેમ નહીં?'],
  'Because the answer has to be checkable against the text.':['क्योंकि उत्तर को मूल पाठ से जाँचा जा सकना चाहिए।','કારણ કે જવાબ મૂળ પાઠ સાથે ચકાસી શકાય તેવો હોવો જોઈએ.'],
  'Common questions':['सामान्य प्रश्न','સામાન્ય પ્રશ્નો'], 'A note on charges':['शुल्क पर एक टिप्पणी','શુલ્ક વિશે એક નોંધ'],
  'Begin with one subject. Stay for the whole corpus.':['एक विषय से शुरू करें। पूरे संग्रह के लिए रुकें।','એક વિષયથી શરૂ કરો. સમગ્ર સંગ્રહ માટે રોકાઓ.'],
  'Scripture first':['पहले शास्त्र','પહેલાં શાસ્ત્ર'], 'Check the source':['स्रोत जाँचें','સ્રોત તપાસો'],

  /* footer */
  'Platform':['मंच','મંચ'], 'Contact':['संपर्क','સંપર્ક'], 'About charges':['शुल्क के बारे में','શુલ્ક વિશે'],
  'Hard copy requests':['मुद्रित प्रति अनुरोध','મુદ્રિત નકલ વિનંતી'], 'Partner access':['साझेदार पहुँच','ભાગીદાર પ્રવેશ'],
  'Soft publications free · hard copy at printing cost':['डिजिटल प्रकाशन निःशुल्क · मुद्रित प्रति छपाई-लागत पर','ડિજિટલ પ્રકાશનો મફત · મુદ્રિત નકલ છપાઈ-ખર્ચે'],
  'Help':['सहायता','સહાય'], 'Address':['पता','સરનામું'], 'Follow us':['हमें फ़ॉलो करें','અમને ફૉલો કરો'],
  'Perpetuating the flow of ‘Samyag Jnan’ in masses & for generations to come.':
    ['जन-जन में और आने वाली पीढ़ियों तक ‘सम्यग् ज्ञान’ का प्रवाह निरंतर रखना।','જન-જનમાં અને આવનારી પેઢીઓ સુધી ‘સમ્યગ્ જ્ઞાન’નો પ્રવાહ અવિરત રાખવો.'],
  /* ---- v40: full interface pass (drafts for the institute's review; Kosh and Dictionary content are never translated) ---- */
  "references in preparation":["संदर्भ तैयारी में", "સંદર્ભ તૈયારીમાં"],
  "Is taking something without permission still theft if I mean to return it?":["क्या अनुमति के बिना कुछ लेना चोरी है, यदि मेरा उसे लौटाने का इरादा हो?", "શું પરવાનગી વગર કંઈક લેવું ચોરી છે, જો મારો તે પાછું આપવાનો ઇરાદો હોય?"],
  "KOSH":["कोश", "કોશ"],
  "The definition turns on the owner’s consent, not on the plan to return. The resolve to take (":["परिभाषा स्वामी की सहमति पर टिकी है, लौटाने की योजना पर नहीं। लेने का संकल्प (", "વ્યાખ્યા માલિકની સંમતિ પર આધારિત છે, પાછું આપવાની યોજના પર નહીં. લેવાનો સંકલ્પ ("],
  ") already counts — a close parallel to":[") पहले से ही गिना जाता है — जिसकी निकट तुलना है", ") પહેલેથી જ ગણાય છે — જેની નજીકની સરખામણી છે"],
  "Read the sources":["स्रोत पढ़ें", "સ્રોત વાંચો"],
  "Trace the authors":["लेखकों तक पहुँचें", "લેખકો સુધી પહોંચો"],
  "Search the whole corpus":["पूरा संग्रह खोजें", "આખો સંગ્રહ શોધો"],
  "The same scriptural reference reads differently to a jurist, a criminologist and a philosopher. The Kosh is classified so each of them finds their way in.":["एक ही शास्त्रीय संदर्भ विधिवेत्ता, अपराधशास्त्री और दार्शनिक को अलग-अलग दिखता है। कोश का वर्गीकरण ऐसा है कि हर कोई अपना रास्ता पा सके।", "એક જ શાસ્ત્રીય સંદર્ભ કાયદાશાસ્ત્રી, ગુનાશાસ્ત્રી અને તત્ત્વચિંતકને જુદો દેખાય છે. કોશનું વર્ગીકરણ એવું છે કે દરેકને પોતાનો માર્ગ મળે."],
  "Property rights":["संपत्ति अधिकार", "મિલકત અધિકારો"],
  "Intellectual property":["बौद्धिक संपदा", "બૌદ્ધિક સંપદા"],
  "Business ethics":["व्यावसायिक नैतिकता", "વ્યાવસાયિક નીતિશાસ્ત્ર"],
  "Tax & compliance":["कर एवं अनुपालन", "કર અને અનુપાલન"],
  "Social ethics":["सामाजिक नैतिकता", "સામાજિક નીતિશાસ્ત્ર"],
  "Environmental law":["पर्यावरण कानून", "પર્યાવરણ કાયદો"],
  "Show all ↓":["सभी दिखाएँ ↓", "બધું બતાવો ↓"],
  "The first row is the Kosh’s own classification — choose a field and the Kosh answers from that angle. The second row is its seven subjects: a solid pill has its scriptural references in the database today; a dashed one is classified, with its references still being entered by the institute’s researchers. The last row opens the three directories that sit beside the Kosh.":["पहली पंक्ति कोश का अपना वर्गीकरण है — कोई क्षेत्र चुनें और कोश उसी दृष्टि से उत्तर देगा। दूसरी पंक्ति उसके सात विषय हैं: भरी हुई पट्टी का अर्थ है कि उसके शास्त्रीय संदर्भ आज डेटाबेस में हैं; बिंदुदार पट्टी वर्गीकृत है, पर उसके संदर्भ संस्थान के शोधकर्ता अभी दर्ज कर रहे हैं। अंतिम पंक्ति कोश के साथ की तीन निर्देशिकाएँ खोलती है।", "પ્રથમ હરોળ કોશનું પોતાનું વર્ગીકરણ છે — કોઈ ક્ષેત્ર પસંદ કરો અને કોશ એ દૃષ્ટિએ જવાબ આપશે. બીજી હરોળ તેના સાત વિષયો છે: ભરેલી પટ્ટીનો અર્થ છે કે તેના શાસ્ત્રીય સંદર્ભો આજે ડેટાબેઝમાં છે; ટપકાંવાળી પટ્ટી વર્ગીકૃત છે, પણ તેના સંદર્ભો સંસ્થાના સંશોધકો હજી દાખલ કરી રહ્યા છે. છેલ્લી હરોળ કોશની બાજુની ત્રણ નિર્દેશિકાઓ ખોલે છે."],
  "Read":["पढ़ें", "વાંચો"],
  "The shloka, the granth, the page. Not a paraphrase.":["श्लोक, ग्रंथ, पृष्ठ। सारांश नहीं।", "શ્લોક, ગ્રંથ, પૃષ્ઠ. સારાંશ નહીં."],
  "Every sub-subject opens onto the primary text — the verse or sūtra as it stands, the granth it comes from, and the kind of reference it is: etymology, definition, synonym, illustration. Search in Devanagari, Gujarati or English.":["हर उप-विषय मूल पाठ तक ले जाता है — श्लोक या सूत्र जैसा है वैसा, वह जिस ग्रंथ से है, और संदर्भ का प्रकार: व्युत्पत्ति, परिभाषा, पर्याय, दृष्टांत। देवनागरी, गुजराती या अंग्रेज़ी में खोजें।", "દરેક પેટા-વિષય મૂળ પાઠ સુધી લઈ જાય છે — શ્લોક કે સૂત્ર જેમ છે તેમ, તે જે ગ્રંથમાંથી છે તે, અને સંદર્ભનો પ્રકાર: વ્યુત્પત્તિ, વ્યાખ્યા, પર્યાય, દૃષ્ટાંત. દેવનાગરી, ગુજરાતી કે અંગ્રેજીમાં શોધો."],
  "Legal & Moral":["विधि एवं नैतिकता", "કાયદો અને નીતિ"],
  "Property law":["संपत्ति कानून", "મિલકત કાયદો"],
  "Criminal science":["अपराध विज्ञान", "ગુના વિજ્ઞાન"],
  "A research assistant that only knows the Kosh.":["एक शोध सहायक जो केवल कोश को जानता है।", "એક સંશોધન સહાયક જે ફક્ત કોશને જાણે છે."],
  "Ask in the language of your own discipline. The Kosh finds the references that bear on the question, the model reads only those, and the answer quotes the scripture first — then draws the line to criminology, property law, ethics or wherever your work sits.":["अपने विषय की भाषा में पूछें। कोश प्रश्न से जुड़े संदर्भ खोजता है, मॉडल केवल उन्हीं को पढ़ता है, और उत्तर पहले शास्त्र उद्धृत करता है — फिर अपराधशास्त्र, संपत्ति कानून, नैतिकता या जहाँ भी आपका कार्य है, उससे जोड़ता है।", "તમારા વિષયની ભાષામાં પૂછો. કોશ પ્રશ્ન સાથે સંકળાયેલા સંદર્ભો શોધે છે, મોડલ ફક્ત તે જ વાંચે છે, અને જવાબ પહેલાં શાસ્ત્ર ટાંકે છે — પછી ગુનાશાસ્ત્ર, મિલકત કાયદો, નીતિશાસ્ત્ર કે જ્યાં તમારું કાર્ય છે તેની સાથે જોડે છે."],
  "Where does the Kosh treat theft at the level of intention?":["कोश चोरी को इरादे के स्तर पर कहाँ देखता है?", "કોશ ચોરીને ઇરાદાના સ્તરે ક્યાં જુએ છે?"],
  "For criminal science this is":["अपराध विज्ञान के लिए यह है", "ગુના વિજ્ઞાન માટે આ છે"],
  "treated as culpable before any act.":["किसी भी कृत्य से पहले ही दोषपूर्ण माना गया।", "કોઈ પણ કૃત્ય પહેલાં જ દોષપાત્ર ગણાયું."],
  "Each product answers one recurring need of scriptural research — locating a text, tracing its authors, or searching the sources on a single subject.":["हर उत्पाद शास्त्रीय शोध की एक बार-बार आने वाली ज़रूरत पूरी करता है — कोई पाठ ढूँढना, उसके लेखकों तक पहुँचना, या एक विषय पर स्रोत खोजना।", "દરેક ઉત્પાદન શાસ્ત્રીય સંશોધનની એક વારંવાર આવતી જરૂર પૂરી કરે છે — કોઈ પાઠ શોધવો, તેના લેખકો સુધી પહોંચવું, અથવા એક વિષય પર સ્રોતો શોધવા."],
  "Every published edition of every Āgama — publisher, series, editor, year, size — in one place.":["हर आगम का हर प्रकाशित संस्करण — प्रकाशक, श्रृंखला, संपादक, वर्ष, आकार — एक ही स्थान पर।", "દરેક આગમની દરેક પ્રકાશિત આવૃત્તિ — પ્રકાશક, શ્રેણી, સંપાદક, વર્ષ, કદ — એક જ સ્થળે."],
  "Directory · AI-assisted":["निर्देशिका · एआई-सहायित", "નિર્દેશિકા · એઆઈ-સહાયિત"],
  "Trace any kṛti to its author — mūla, niryukti, cūrṇi, ṭīkā, bhāṣya, sajjhāya — across centuries and languages.":["किसी भी कृति को उसके लेखक तक खोजें — मूल, निर्युक्ति, चूर्णि, टीका, भाष्य, सज्झाय — सदियों और भाषाओं के पार।", "કોઈ પણ કૃતિને તેના લેખક સુધી શોધો — મૂળ, નિર્યુક્તિ, ચૂર્ણિ, ટીકા, ભાષ્ય, સજ્ઝાય — સદીઓ અને ભાષાઓ પાર."],
  "One AI · every subject inside":["एक एआई · हर विषय भीतर", "એક એઆઈ · દરેક વિષય અંદર"],
  "Free gives three questions a day. Tiny opens one product for a dollar. Individual opens everything. Nothing is charged until the gateway goes live — you complete with":["निःशुल्क योजना में दिन के तीन प्रश्न। टाइनी एक डॉलर में एक उत्पाद खोलती है। इंडिविजुअल सब कुछ खोलती है। भुगतान-व्यवस्था चालू होने तक कोई शुल्क नहीं लिया जाता — आप पूरा करते हैं", "મફત યોજનામાં દિવસના ત્રણ પ્રશ્નો. ટાઇની એક ડોલરમાં એક ઉત્પાદન ખોલે છે. ઇન્ડિવિજ્યુઅલ બધું ખોલે છે. ચુકવણી-વ્યવસ્થા ચાલુ થાય ત્યાં સુધી કોઈ શુલ્ક લેવાતો નથી — તમે પૂર્ણ કરો છો"],
  "Jai Jinendra":["जय जिनेन्द्र", "જય જિનેન્દ્ર"],
  "Ask in your own language":["अपनी भाषा में पूछें", "તમારી ભાષામાં પૂછો"],
  "Put the question the way your discipline would put it — in your own language. The Kosh finds the references that bear on it; the model reads only those.":["प्रश्न वैसे ही रखें जैसे आपका विषय रखता है — अपनी भाषा में। कोश उससे जुड़े संदर्भ खोजता है; मॉडल केवल उन्हीं को पढ़ता है।", "પ્રશ્ન એ રીતે મૂકો જે રીતે તમારો વિષય મૂકે — તમારી ભાષામાં. કોશ તેને લગતા સંદર્ભો શોધે છે; મોડલ ફક્ત તે જ વાંચે છે."],
  "Read the source, then the reading":["पहले स्रोत, फिर व्याख्या पढ़ें", "પહેલાં સ્રોત, પછી વ્યાખ્યા વાંચો"],
  "Every answer opens with the verse or sūtra itself and the granth it comes from, then a scholarly reading and the bridge to your field. Each citation opens the full set of references.":["हर उत्तर श्लोक या सूत्र और उसके ग्रंथ से आरंभ होता है, फिर विद्वत्तापूर्ण व्याख्या और आपके क्षेत्र से संबंध। हर उद्धरण संदर्भों का पूरा समूह खोलता है।", "દરેક જવાબ શ્લોક કે સૂત્ર અને તેના ગ્રંથથી શરૂ થાય છે, પછી વિદ્વત્તાપૂર્ણ વ્યાખ્યા અને તમારા ક્ષેત્ર સાથેનો સંબંધ. દરેક ઉદ્ધરણ સંદર્ભોનો આખો સમૂહ ખોલે છે."],
  "Is taking something without permission still theft if I intend to return it?":["क्या अनुमति के बिना कुछ लेना चोरी है, यदि मैं उसे लौटाने का इरादा रखूँ?", "શું પરવાનગી વગર કંઈક લેવું ચોરી છે, જો હું તે પાછું આપવાનો ઇરાદો રાખું?"],
  "Ask in your own language, in the vocabulary of your own field. The Kosh does not answer from general knowledge: it first finds the sub-subjects and passages that bear on the question — here":["अपनी भाषा में, अपने क्षेत्र की शब्दावली में पूछें। कोश सामान्य ज्ञान से उत्तर नहीं देता: वह पहले प्रश्न से जुड़े उप-विषय और पाठ खोजता है — यहाँ", "તમારી ભાષામાં, તમારા ક્ષેત્રની શબ્દાવલીમાં પૂછો. કોશ સામાન્ય જ્ઞાનથી જવાબ આપતો નથી: તે પહેલાં પ્રશ્ન સાથે સંકળાયેલા પેટા-વિષયો અને પાઠ શોધે છે — અહીં"],
  "The Kosh's definition turns on the owner's consent, not on the taker's plan to return: the removal of another's property is theft. Intention enters differently — the Kosh counts the resolve to take (":["कोश की परिभाषा स्वामी की सहमति पर टिकी है, लेने वाले की लौटाने की योजना पर नहीं: दूसरे की संपत्ति हटाना चोरी है। इरादा अलग ढंग से आता है — कोश लेने के संकल्प (", "કોશની વ્યાખ્યા માલિકની સંમતિ પર આધારિત છે, લેનારની પાછું આપવાની યોજના પર નહીં: બીજાની મિલકત લઈ લેવી ચોરી છે. ઇરાદો જુદી રીતે આવે છે — કોશ લેવાના સંકલ્પ ("],
  ") as theft before any act, and the act without that resolve (":[") को किसी कृत्य से पहले ही चोरी मानता है, और उस संकल्प के बिना कृत्य (", ") ને કોઈ કૃત્ય પહેલાં જ ચોરી ગણે છે, અને તે સંકલ્પ વગરના કૃત્ય ("],
  ") as theft in its outward form. Returning the thing changes the inward count, not the outward one — a distinction with an obvious parallel in":[") को बाहरी रूप में चोरी। वस्तु लौटाने से भीतर की गिनती बदलती है, बाहर की नहीं — इसकी स्पष्ट समानता है", ") ને બાહ્ય સ્વરૂપે ચોરી. વસ્તુ પાછી આપવાથી અંદરની ગણતરી બદલાય છે, બહારની નહીં — તેની સ્પષ્ટ સમાનતા છે"],
  "and":["और", "અને"],
  "Illustrative reading. The live Kosh generates its own from the references each time, and ends every answer with: AI can make mistakes — cross-verify with the cited references, or consult a scholar.":["उदाहरण के लिए व्याख्या। वास्तविक कोश हर बार संदर्भों से अपनी व्याख्या बनाता है, और हर उत्तर के अंत में लिखता है: एआई से भूल हो सकती है — उद्धृत संदर्भों से मिलान करें, या किसी विद्वान से परामर्श करें।", "ઉદાહરણરૂપ વ્યાખ્યા. વાસ્તવિક કોશ દર વખતે સંદર્ભોમાંથી પોતાની વ્યાખ્યા બનાવે છે, અને દરેક જવાબના અંતે લખે છે: એઆઈથી ભૂલ થઈ શકે — ટાંકેલા સંદર્ભો સાથે મેળવો, અથવા કોઈ વિદ્વાનની સલાહ લો."],
  "Every quoted passage carries its granth address.":["हर उद्धृत पाठ के साथ उसके ग्रंथ का पता होता है।", "દરેક ટાંકેલા પાઠ સાથે તેના ગ્રંથનું સરનામું હોય છે."],
  "opens the passage with its full address and, where the institute holds it, the page of the PDF;":["पाठ को उसके पूरे पते के साथ खोलता है और, जहाँ संस्थान के पास हो, PDF का पृष्ठ भी;", "પાઠને તેના પૂરા સરનામા સાથે ખોલે છે અને, જ્યાં સંસ્થા પાસે હોય, PDFનું પૃષ્ઠ પણ;"],
  "— from":["— स्रोत:", "— સ્રોત:"],
  "to":["तक", "સુધી"],
  "Nothing in the reading is taken on the model's word: the researcher checks it against the passage in the same window.":["व्याख्या में कुछ भी मॉडल के कहने पर नहीं माना जाता: शोधकर्ता उसी खिड़की में पाठ से उसका मिलान करता है।", "વ્યાખ્યામાં કંઈ પણ મોડલના કહેવાથી માની લેવાતું નથી: સંશોધક એ જ બારીમાં પાઠ સાથે તેનું મેળવણું કરે છે."],
  "gives this in the institute's form, APA, MLA or Chicago — for the Kosh entry and for the granth itself, since an AI reading is not a citable source.":["यह संस्थान के प्रारूप, APA, MLA या Chicago में देता है — कोश प्रविष्टि के लिए और स्वयं ग्रंथ के लिए भी, क्योंकि एआई की व्याख्या उद्धृत करने योग्य स्रोत नहीं है।", "આ સંસ્થાના સ્વરૂપ, APA, MLA કે Chicagoમાં આપે છે — કોશ પ્રવિષ્ટિ માટે અને ગ્રંથ માટે પણ, કારણ કે એઆઈની વ્યાખ્યા ટાંકી શકાય તેવો સ્રોત નથી."],
  "keeps the passage with a stamp naming its product, sub-subject and granth, so that when the paper is exported — to Word, PDF or Markdown — a Sources list is built from the stamps automatically.":["पाठ को एक मुहर के साथ रखता है जो उसका उत्पाद, उप-विषय और ग्रंथ बताती है, ताकि शोधपत्र निर्यात करते समय — Word, PDF या Markdown में — मुहरों से स्रोत-सूची अपने-आप बन जाए।", "પાઠને એક મહોર સાથે રાખે છે જે તેનું ઉત્પાદન, પેટા-વિષય અને ગ્રંથ જણાવે છે, જેથી સંશોધનપત્ર નિકાસ કરતી વખતે — Word, PDF કે Markdownમાં — મહોરોમાંથી સ્રોત-સૂચિ આપમેળે બને."],
  "How the Kosh is made":["कोश कैसे बनता है", "કોશ કેવી રીતે બને છે"],
  "Five stages between a manuscript and an answer.":["पांडुलिपि और उत्तर के बीच पाँच चरण।", "હસ્તપ્રત અને જવાબ વચ્ચે પાંચ તબક્કા."],
  "Every reference the Kosh returns has passed through the institute’s research process. This is why an answer here rests on checked text, not on a model’s memory.":["कोश जो भी संदर्भ देता है, वह संस्थान की शोध-प्रक्रिया से होकर आया है। इसीलिए यहाँ का उत्तर जाँचे गए पाठ पर टिका है, मॉडल की स्मृति पर नहीं।", "કોશ જે પણ સંદર્ભ આપે છે, તે સંસ્થાની સંશોધન-પ્રક્રિયામાંથી પસાર થયેલો છે. તેથી અહીંનો જવાબ ચકાસેલા પાઠ પર આધારિત છે, મોડલની સ્મૃતિ પર નહીં."],
  "Collection":["संग्रह", "સંગ્રહ"],
  "Digitisation":["डिजिटलीकरण", "ડિજિટલીકરણ"],
  "Each text is scanned and entered — by OCR where the print allows it, by hand where it does not — so that every word can be searched and cited.":["हर पाठ स्कैन करके दर्ज किया जाता है — जहाँ छपाई अनुमति दे वहाँ OCR से, जहाँ नहीं वहाँ हाथ से — ताकि हर शब्द खोजा और उद्धृत किया जा सके।", "દરેક પાઠ સ્કેન કરીને દાખલ થાય છે — જ્યાં છાપકામ મંજૂરી આપે ત્યાં OCRથી, જ્યાં નહીં ત્યાં હાથથી — જેથી દરેક શબ્દ શોધી અને ટાંકી શકાય."],
  "Proof-checking":["प्रूफ़-जाँच", "પ્રૂફ-ચકાસણી"],
  "Entered text is read against the original word by word. A page with more than a handful of errors goes back for re-entry rather than correction.":["दर्ज पाठ को मूल से शब्द-दर-शब्द मिलाया जाता है। कुछ से अधिक त्रुटियों वाला पृष्ठ सुधार के बजाय दोबारा दर्ज करने के लिए लौटाया जाता है।", "દાખલ કરેલા પાઠને મૂળ સાથે શબ્દે-શબ્દ મેળવાય છે. થોડી કરતાં વધુ ભૂલોવાળું પૃષ્ઠ સુધારવાને બદલે ફરી દાખલ કરવા પાછું મોકલાય છે."],
  "Coding":["कोडिंग", "કોડિંગ"],
  "Classification & compilation":["वर्गीकरण एवं संकलन", "વર્ગીકરણ અને સંકલન"],
  "Coded passages are gathered by subject and arranged by analytical style — definition, etymology, synonym, illustration — into the Vishay Kosh you read here.":["कोड किए गए पाठ विषयानुसार एकत्र होकर विश्लेषण-शैली के अनुसार सजाए जाते हैं — परिभाषा, व्युत्पत्ति, पर्याय, दृष्टांत — और यही विषय कोश बनता है जिसे आप यहाँ पढ़ते हैं।", "કોડ કરેલા પાઠ વિષય પ્રમાણે એકત્ર થઈને વિશ્લેષણ-શૈલી પ્રમાણે ગોઠવાય છે — વ્યાખ્યા, વ્યુત્પત્તિ, પર્યાય, દૃષ્ટાંત — અને એ જ વિષય કોશ બને છે જે તમે અહીં વાંચો છો."],
  "Figures describe the institute’s research programme as published on gitarthganga.com and in its printed introductions; the institute confirms the current totals before each edition.":["आँकड़े संस्थान के शोध-कार्यक्रम का वर्णन करते हैं जैसा gitarthganga.com और उसकी मुद्रित भूमिकाओं में प्रकाशित है; हर संस्करण से पहले संस्थान वर्तमान योग की पुष्टि करता है।", "આંકડા સંસ્થાના સંશોધન-કાર્યક્રમનું વર્ણન કરે છે જેમ gitarthganga.com અને તેની મુદ્રિત પ્રસ્તાવનાઓમાં પ્રકાશિત છે; દરેક આવૃત્તિ પહેલાં સંસ્થા વર્તમાન સરવાળાની પુષ્ટિ કરે છે."],
  "Broad Subject Analysis":["व्यापक विषय विश्लेषण", "વ્યાપક વિષય વિશ્લેષણ"],
  "Products three onwards are drawn from the Arya Yug Vishay Kosh. Above them stands one broad subject analysis combining all of its products — a single synoptic view across every subject strand, for the researcher who works between disciplines.":["तीसरे उत्पाद से आगे के उत्पाद आर्य युग विषय कोश से लिए गए हैं। इनके ऊपर एक व्यापक विषय विश्लेषण है जो उसके सभी उत्पादों को जोड़ता है — हर विषय-धारा पर एक समग्र दृष्टि, उन शोधकर्ताओं के लिए जो विषयों के बीच काम करते हैं।", "ત્રીજા ઉત્પાદનથી આગળનાં ઉત્પાદનો આર્ય યુગ વિષય કોશમાંથી લેવાયાં છે. તેમની ઉપર એક વ્યાપક વિષય વિશ્લેષણ છે જે તેનાં બધાં ઉત્પાદનોને જોડે છે — દરેક વિષય-ધારા પર એક સમગ્ર દૃષ્ટિ, એ સંશોધકો માટે જે વિષયો વચ્ચે કામ કરે છે."],
  "Many further products of this kind are under preparation. Search results serve the locating of references — useful for interdisciplinary research across philosophy, law, ethics and the history of ideas — and always point back to the primary text.":["इस प्रकार के कई और उत्पाद तैयार हो रहे हैं। खोज-परिणाम संदर्भ ढूँढने में सहायक हैं — दर्शन, कानून, नैतिकता और विचारों के इतिहास में अंतर्विषयी शोध के लिए उपयोगी — और सदा मूल पाठ की ओर ले जाते हैं।", "આ પ્રકારનાં ઘણાં વધુ ઉત્પાદનો તૈયાર થઈ રહ્યાં છે. શોધ-પરિણામો સંદર્ભ શોધવામાં સહાયક છે — તત્ત્વજ્ઞાન, કાયદો, નીતિશાસ્ત્ર અને વિચારોના ઇતિહાસમાં આંતરવિષયી સંશોધન માટે ઉપયોગી — અને હંમેશાં મૂળ પાઠ તરફ લઈ જાય છે."],
  "Free":["निःशुल्क", "મફત"],
  "always":["सदा", "હંમેશાં"],
  "Three questions a day":["दिन के तीन प्रश्न", "દિવસના ત્રણ પ્રશ્નો"],
  "Open-weight models":["ओपन-वेट मॉडल", "ઓપન-વેટ મોડલ"],
  "One product":["एक उत्पाद", "એક ઉત્પાદન"],
  "Tiny":["टाइनी", "ટાઇની"],
  "One product of your choice":["आपकी पसंद का एक उत्पाद", "તમારી પસંદગીનું એક ઉત્પાદન"],
  "AI with open-weight models":["ओपन-वेट मॉडल के साथ एआई", "ઓપન-વેટ મોડલ સાથે એઆઈ"],
  "Scriptural references":["शास्त्रीय संदर्भ", "શાસ્ત્રીય સંદર્ભો"],
  "Single researcher licence":["एक शोधकर्ता का लाइसेंस", "એક સંશોધકનું લાઇસન્સ"],
  "Individual":["इंडिविजुअल", "ઇન્ડિવિજ્યુઅલ"],
  "per month · per user":["प्रति माह · प्रति उपयोगकर्ता", "દર મહિને · દર વપરાશકર્તા"],
  "All products, full Kosh access":["सभी उत्पाद, पूरा कोश", "બધાં ઉત્પાદનો, આખો કોશ"],
  "AI with all models":["सभी मॉडलों के साथ एआई", "બધાં મોડલ સાથે એઆઈ"],
  "Institutional":["संस्थागत", "સંસ્થાગત"],
  "All products, all models":["सभी उत्पाद, सभी मॉडल", "બધાં ઉત્પાદનો, બધાં મોડલ"],
  "Departmental and library access":["विभाग और पुस्तकालय के लिए", "વિભાગ અને પુસ્તકાલય માટે"],
  "AI-assisted research at scale":["बड़े पैमाने पर एआई-सहायित शोध", "મોટા પાયે એઆઈ-સહાયિત સંશોધન"],
  "Suited to universities and institutes":["विश्वविद्यालयों और संस्थानों के लिए उपयुक्त", "યુનિવર્સિટીઓ અને સંસ્થાઓ માટે યોગ્ય"],
  "Partner":["सहयोगी", "સહયોગી"],
  "By arrangement":["व्यवस्था के अनुसार", "વ્યવસ્થા મુજબ"],
  "for collaborating institutions":["सहयोगी संस्थानों के लिए", "સહયોગી સંસ્થાઓ માટે"],
  "Custom access and API integration":["विशेष पहुँच और API एकीकरण", "વિશેષ પહોંચ અને API સંકલન"],
  "Joint research programmes":["संयुक्त शोध कार्यक्रम", "સંયુક્ત સંશોધન કાર્યક્રમો"],
  "Corpus-level collaboration":["संग्रह-स्तर पर सहयोग", "સંગ્રહ-સ્તરે સહયોગ"],
  "Indian cards, UPI and netbanking are billed in rupees; international cards in US dollars. Prices shown per month, exclusive of applicable taxes.":["भारतीय कार्ड, UPI और नेटबैंकिंग से रुपये में भुगतान; अंतरराष्ट्रीय कार्ड से अमेरिकी डॉलर में। कीमतें प्रति माह, लागू करों के अतिरिक्त।", "ભારતીય કાર્ડ, UPI અને નેટબેન્કિંગથી રૂપિયામાં ચુકવણી; આંતરરાષ્ટ્રીય કાર્ડથી અમેરિકન ડોલરમાં. કિંમતો દર મહિને, લાગુ કર સિવાય."],
  "authentic scriptural sources":["प्रामाणिक शास्त्रीय स्रोत", "પ્રમાણિત શાસ્ત્રીય સ્રોતો"],
  "granths cited in Achaurya alone":["केवल अचौर्य में उद्धृत ग्रंथ", "ફક્ત અચૌર્યમાં ટાંકેલા ગ્રંથો"],
  "subjects across the Kosh":["कोश के सभी विषय", "કોશના બધા વિષયો"],
  "profit — costs only, by charter":["लाभ नहीं — केवल लागत, संविधान के अनुसार", "નફો નહીં — ફક્ત ખર્ચ, બંધારણ મુજબ"],
  "languages: Hindi, Gujarati, English":["भाषाएँ: हिंदी, गुजराती, अंग्रेज़ी", "ભાષાઓ: હિન્દી, ગુજરાતી, અંગ્રેજી"],
  "A general AI assistant, with your own PDFs":["सामान्य एआई सहायक, आपकी अपनी PDF के साथ", "સામાન્ય એઆઈ સહાયક, તમારી પોતાની PDF સાથે"],
  "Trained on the open web, where the Āgamas and their commentaries barely exist — it answers from what it remembers.":["खुले वेब पर प्रशिक्षित, जहाँ आगम और उनकी टीकाएँ लगभग नहीं हैं — वह स्मृति से उत्तर देता है।", "ખુલ્લા વેબ પર તાલીમ પામેલ, જ્યાં આગમો અને તેની ટીકાઓ લગભગ નથી — તે સ્મૃતિમાંથી જવાબ આપે છે."],
  "Sources arrive as names, often plausible, sometimes invented; tracing a quotation to a granth and gāthā is left to you.":["स्रोत नामों के रूप में आते हैं, अक्सर विश्वसनीय लगते हैं, कभी-कभी गढ़े हुए; किसी उद्धरण को ग्रंथ और गाथा तक खोजना आप पर छोड़ा जाता है।", "સ્રોતો નામ રૂપે આવે છે, ઘણી વાર વિશ્વસનીય લાગે છે, ક્યારેક ઘડી કાઢેલા; કોઈ ઉદ્ધરણને ગ્રંથ અને ગાથા સુધી શોધવાનું તમારા પર છોડાય છે."],
  "No classification: finding every passage on a theme means knowing in advance which texts to search.":["कोई वर्गीकरण नहीं: किसी विषय पर हर पाठ खोजने के लिए पहले से पता होना चाहिए कि कौन-से ग्रंथ खोजें।", "કોઈ વર્ગીકરણ નહીં: કોઈ વિષય પર દરેક પાઠ શોધવા માટે પહેલેથી ખબર હોવી જોઈએ કે કયા ગ્રંથો શોધવા."],
  "On a sensitive point it will give the clean one-line verdict — the kind that reads badly out of context.":["संवेदनशील बिंदु पर वह एक-पंक्ति का सीधा निर्णय दे देता है — ऐसा जो संदर्भ से बाहर बुरा पढ़ा जाता है।", "સંવેદનશીલ મુદ્દા પર તે એક-લીટીનો સીધો ચુકાદો આપી દે છે — એવો જે સંદર્ભ બહાર ખરાબ વંચાય છે."],
  "Reading, notes and citations live in three different places, and nobody is answerable for the answer.":["पढ़ना, टिप्पणियाँ और उद्धरण तीन अलग जगहों पर रहते हैं, और उत्तर के लिए कोई उत्तरदायी नहीं।", "વાંચન, નોંધો અને ઉદ્ધરણો ત્રણ જુદી જગ્યાએ રહે છે, અને જવાબ માટે કોઈ જવાબદાર નથી."],
  "Every answer begins with the passage itself and the address it was taken from; every citation opens the full reference set.":["हर उत्तर स्वयं पाठ और उसके स्रोत-पते से शुरू होता है; हर उद्धरण संदर्भों का पूरा समूह खोलता है।", "દરેક જવાબ પાઠ પોતે અને તેના સ્રોત-સરનામાથી શરૂ થાય છે; દરેક ઉદ્ધરણ સંદર્ભોનો આખો સમૂહ ખોલે છે."],
  "Where a question touches a point often misstated, the institute's own clarification is in the answer, qualified, never a slogan.":["जहाँ प्रश्न किसी अक्सर गलत कहे जाने वाले बिंदु को छूता है, वहाँ उत्तर में संस्थान का अपना स्पष्टीकरण होता है, सावधानी से, नारे की तरह नहीं।", "જ્યાં પ્રશ્ન કોઈ વારંવાર ખોટી રીતે કહેવાતા મુદ્દાને સ્પર્શે છે, ત્યાં જવાબમાં સંસ્થાનું પોતાનું સ્પષ્ટીકરણ હોય છે, સાવધાનીથી, સૂત્રની જેમ નહીં."],
  "Passage, note and citation stay together, stamped with their source — and a scholar is one click away when the reading is in doubt.":["पाठ, टिप्पणी और उद्धरण साथ रहते हैं, अपने स्रोत की मुहर के साथ — और जब व्याख्या पर संदेह हो तो विद्वान एक क्लिक दूर है।", "પાઠ, નોંધ અને ઉદ્ધરણ સાથે રહે છે, તેમના સ્રોતની મહોર સાથે — અને જ્યારે વ્યાખ્યા પર શંકા હોય ત્યારે વિદ્વાન એક ક્લિક દૂર છે."],
  "A general assistant reads well whatever you hand it. Gitarth Ganga exists for the step before that: knowing which text to open, and being able to show that it says what the answer claims.":["सामान्य सहायक जो भी दें उसे अच्छी तरह पढ़ता है। गीतार्थ गंगा उससे पहले के चरण के लिए है: कौन-सा पाठ खोलना है यह जानना, और यह दिखा पाना कि वह वही कहता है जो उत्तर दावा करता है।", "સામાન્ય સહાયક જે આપો તે સારી રીતે વાંચે છે. ગીતાર્થ ગંગા તેની પહેલાંના પગલા માટે છે: કયો પાઠ ખોલવો તે જાણવું, અને બતાવી શકવું કે તે એ જ કહે છે જે જવાબ દાવો કરે છે."],
  "The institute":["संस्थान", "સંસ્થા"],
  "Who stands behind the database.":["डेटाबेस के पीछे कौन है।", "ડેટાબેઝ પાછળ કોણ છે."],
  "Founding":["स्थापना", "સ્થાપના"],
  "Vision & mission":["दृष्टि एवं उद्देश्य", "દૃષ્ટિ અને ઉદ્દેશ"],
  "To simplify, preserve and disseminate samyak jñāna through authentic scriptural research — so that the Jain Āgamic tradition can be studied in depth, in the reader’s own discipline and language, from checked primary text.":["प्रामाणिक शास्त्रीय शोध द्वारा सम्यक् ज्ञान को सरल बनाना, संरक्षित करना और फैलाना — ताकि जैन आगमिक परंपरा का गहन अध्ययन पाठक के अपने विषय और भाषा में, जाँचे गए मूल पाठ से हो सके।", "પ્રમાણિત શાસ્ત્રીય સંશોધન દ્વારા સમ્યક્ જ્ઞાનને સરળ બનાવવું, સાચવવું અને ફેલાવવું — જેથી જૈન આગમિક પરંપરાનો ઊંડો અભ્યાસ વાચકના પોતાના વિષય અને ભાષામાં, ચકાસેલા મૂળ પાઠમાંથી થઈ શકે."],
  "The work":["कार्य", "કાર્ય"],
  "Departments":["विभाग", "વિભાગો"],
  "The research runs through dedicated departments — library, scanning, granth entry, proof-checking, coding, compilation, publication and IT — staffed by scholars and trained researchers.":["शोध समर्पित विभागों से चलता है — पुस्तकालय, स्कैनिंग, ग्रंथ-प्रविष्टि, प्रूफ़-जाँच, कोडिंग, संकलन, प्रकाशन और आईटी — जिनमें विद्वान और प्रशिक्षित शोधकर्ता हैं।", "સંશોધન સમર્પિત વિભાગોથી ચાલે છે — પુસ્તકાલય, સ્કેનિંગ, ગ્રંથ-પ્રવિષ્ટિ, પ્રૂફ-ચકાસણી, કોડિંગ, સંકલન, પ્રકાશન અને આઈટી — જેમાં વિદ્વાનો અને તાલીમ પામેલા સંશોધકો છે."],
  "Recognition":["मान्यता", "માન્યતા"],
  "Trustees":["न्यासी", "ટ્રસ્ટીઓ"],
  "The institute is governed by a board of trustees. Their names and roles will be listed here once confirmed by the institute.":["संस्थान का संचालन न्यासी मंडल करता है। उनके नाम और भूमिकाएँ संस्थान की पुष्टि के बाद यहाँ दी जाएँगी।", "સંસ્થાનું સંચાલન ટ્રસ્ટી મંડળ કરે છે. તેમનાં નામ અને ભૂમિકાઓ સંસ્થાની પુષ્ટિ પછી અહીં આપવામાં આવશે."],
  "Before you begin":["शुरू करने से पहले", "શરૂ કરતાં પહેલાં"],
  "Who is this for?":["यह किसके लिए है?", "આ કોના માટે છે?"],
  "Researchers in law, criminology, ethics, philosophy, economics and Indology who want the primary scriptural text — verse, sūtra and granth — rather than a paraphrase, with a reading that connects it to their own discipline.":["कानून, अपराधशास्त्र, नैतिकता, दर्शन, अर्थशास्त्र और भारतविद्या के शोधकर्ता, जिन्हें सारांश नहीं बल्कि मूल शास्त्रीय पाठ — श्लोक, सूत्र और ग्रंथ — चाहिए, अपने विषय से जोड़ने वाली व्याख्या के साथ।", "કાયદો, ગુનાશાસ્ત્ર, નીતિશાસ્ત્ર, તત્ત્વજ્ઞાન, અર્થશાસ્ત્ર અને ભારતવિદ્યાના સંશોધકો, જેમને સારાંશ નહીં પણ મૂળ શાસ્ત્રીય પાઠ — શ્લોક, સૂત્ર અને ગ્રંથ — જોઈએ છે, પોતાના વિષય સાથે જોડતી વ્યાખ્યા સાથે."],
  "Where do the references come from?":["संदर्भ कहाँ से आते हैं?", "સંદર્ભો ક્યાંથી આવે છે?"],
  "Does the AI make things up?":["क्या एआई अपनी ओर से बातें बनाता है?", "શું એઆઈ પોતાની રીતે વાતો બનાવે છે?"],
  "It is given only the references the Kosh returns for your question and is instructed to quote them first and say plainly when the Kosh is silent. Every citation under an answer opens the underlying references so you can check it.":["उसे केवल वही संदर्भ दिए जाते हैं जो कोश आपके प्रश्न के लिए लौटाता है, और उसे निर्देश है कि पहले उन्हें उद्धृत करे और जहाँ कोश मौन हो वहाँ स्पष्ट कहे। उत्तर के नीचे हर उद्धरण मूल संदर्भ खोलता है ताकि आप जाँच सकें।", "તેને ફક્ત તે જ સંદર્ભો અપાય છે જે કોશ તમારા પ્રશ્ન માટે આપે છે, અને તેને સૂચના છે કે પહેલાં તે ટાંકે અને જ્યાં કોશ મૌન હોય ત્યાં સ્પષ્ટ કહે. જવાબની નીચે દરેક ઉદ્ધરણ મૂળ સંદર્ભ ખોલે છે જેથી તમે ચકાસી શકો."],
  "What does it cost?":["इसकी लागत क्या है?", "આની કિંમત શું છે?"],
  "Can I quote the Kosh in a paper?":["क्या मैं शोधपत्र में कोश को उद्धृत कर सकता हूँ?", "શું હું સંશોધનપત્રમાં કોશને ટાંકી શકું?"],
  "Yes — cite":["हाँ — उद्धृत करें", "હા — ટાંકો"],
  ". Write to":["। लिखें", ". લખો"],
  "for anything longer than a quotation.":["उद्धरण से लंबी किसी भी चीज़ के लिए।", "ઉદ્ધરણથી લાંબી કોઈ પણ વસ્તુ માટે."],
  "We don't charge for knowledge. We charge for what it costs to serve it.":["हम ज्ञान का शुल्क नहीं लेते। हम उसे पहुँचाने की लागत लेते हैं।", "અમે જ્ઞાનનો શુલ્ક લેતા નથી. અમે તેને પહોંચાડવાનો ખર્ચ લઈએ છીએ."],
  "Whatever any of us knows, we know because of countless people who composed, preserved and taught it before us. So the publications stay free in soft version, and hard copies cost only what printing costs. What the subscription covers is the servers, infrastructure and AI models that keep this module running — Gitarth Ganga is a not-for-profit institution and recovers nothing beyond that.":["हममें से कोई जो भी जानता है, वह उन अनगिनत लोगों के कारण जानता है जिन्होंने हमसे पहले उसे रचा, सँभाला और पढ़ाया। इसलिए प्रकाशन सॉफ़्ट रूप में निःशुल्क रहते हैं, और मुद्रित प्रतियों का मूल्य केवल छपाई की लागत है। सदस्यता उन सर्वरों, ढाँचे और एआई मॉडलों की लागत है जो इस मॉड्यूल को चलाते हैं — गीतार्थ गंगा एक गैर-लाभकारी संस्थान है और इससे अधिक कुछ नहीं वसूलता।", "આપણામાંથી કોઈ જે કંઈ જાણે છે, તે એ અસંખ્ય લોકોને કારણે જાણે છે જેમણે આપણી પહેલાં તેને રચ્યું, સાચવ્યું અને શીખવ્યું. તેથી પ્રકાશનો સોફ્ટ સ્વરૂપે મફત રહે છે, અને મુદ્રિત નકલોની કિંમત ફક્ત છાપકામનો ખર્ચ છે. સભ્યપદ એ સર્વરો, માળખા અને એઆઈ મોડલોનો ખર્ચ છે જે આ મોડ્યુલ ચલાવે છે — ગીતાર્થ ગંગા બિન-નફાકારક સંસ્થા છે અને તેથી વધુ કંઈ વસૂલતી નથી."],
  "Every plan opens the classified references of the Kosh. The larger plans open every product, every model, and the institute's continuing work.":["हर योजना कोश के वर्गीकृत संदर्भ खोलती है। बड़ी योजनाएँ हर उत्पाद, हर मॉडल और संस्थान का निरंतर कार्य खोलती हैं।", "દરેક યોજના કોશના વર્ગીકૃત સંદર્ભો ખોલે છે. મોટી યોજનાઓ દરેક ઉત્પાદન, દરેક મોડલ અને સંસ્થાનું સતત કાર્ય ખોલે છે."],
  "Research the sources":["स्रोतों पर शोध करें", "સ્રોતો પર સંશોધન કરો"],
  "Begin →":["शुरू करें →", "શરૂ કરો →"],
  "Your account":["आपका खाता", "તમારું ખાતું"],
  "One account, all products of your plan.":["एक खाता, आपकी योजना के सभी उत्पाद।", "એક ખાતું, તમારી યોજનાનાં બધાં ઉત્પાદનો."],
  "Create account":["खाता बनाएँ", "ખાતું બનાવો"],
  "I have an account":["मेरा खाता है", "મારું ખાતું છે"],
  "Password":["पासवर्ड", "પાસવર્ડ"],
  "at least six characters":["कम से कम छह अक्षर", "ઓછામાં ઓછા છ અક્ષર"],
  "Plan":["योजना", "યોજના"],
  "Create account & continue":["खाता बनाएँ और आगे बढ़ें", "ખાતું બનાવો અને આગળ વધો"],
  "Already registered?":["पहले से पंजीकृत?", "પહેલેથી નોંધાયેલા છો?"],
  "Sign in instead":["इसके बजाय साइन इन करें", "તેના બદલે સાઇન ઇન કરો"],
  "New to Gitarth Ganga?":["गीतार्थ गंगा में नए हैं?", "ગીતાર્થ ગંગામાં નવા છો?"],
  "Create an account":["खाता बनाएँ", "ખાતું બનાવો"],
  "Accounts are held on this device until the payment gateway goes live.":["भुगतान-व्यवस्था चालू होने तक खाते इसी डिवाइस पर रखे जाते हैं।", "ચુકવણી-વ્યવસ્થા ચાલુ થાય ત્યાં સુધી ખાતાં આ જ ઉપકરણ પર રખાય છે."],
  "Complete subscription":["सदस्यता पूरी करें", "સભ્યપદ પૂર્ણ કરો"],
  "Secure checkout · Gitarth Ganga":["सुरक्षित भुगतान · गीतार्थ गंगा", "સુરક્ષિત ચુકવણી · ગીતાર્થ ગંગા"],
  "Pay in ₹ INR":["₹ INR में भुगतान करें", "₹ INRમાં ચુકવણી કરો"],
  "Pay in $ USD":["$ USD में भुगतान करें", "$ USDમાં ચુકવણી કરો"],
  "Email for receipt":["रसीद के लिए ईमेल", "રસીદ માટે ઇમેઇલ"],
  "Pay with":["भुगतान का माध्यम", "ચુકવણીનું માધ્યમ"],
  "Nothing is charged in this trial flow. Write":["इस परीक्षण प्रक्रिया में कोई शुल्क नहीं लिया जाता। लिखें", "આ પરીક્ષણ પ્રક્રિયામાં કોઈ શુલ્ક લેવાતો નથી. લખો"],
  "to complete.":["पूरा करने के लिए।", "પૂર્ણ કરવા માટે."],
  "Complete":["पूरा करें", "પૂર્ણ કરો"],
  "Indicative payment flow. The live gateway will use Razorpay, configured as on the Gitarth Ganga website. Rupee and dollar amounts are billed separately; the rupee figure is not a live conversion.":["सांकेतिक भुगतान प्रक्रिया। वास्तविक व्यवस्था Razorpay का उपयोग करेगी, गीतार्थ गंगा वेबसाइट की तरह। रुपये और डॉलर की राशि अलग-अलग ली जाती है; रुपये का आँकड़ा तत्काल रूपांतरण नहीं है।", "સાંકેતિક ચુકવણી પ્રક્રિયા. વાસ્તવિક વ્યવસ્થા Razorpayનો ઉપયોગ કરશે, ગીતાર્થ ગંગા વેબસાઇટની જેમ. રૂપિયા અને ડોલરની રકમ અલગ લેવાય છે; રૂપિયાનો આંકડો તાત્કાલિક રૂપાંતર નથી."],
  "Create your account":["अपना खाता बनाएँ", "તમારું ખાતું બનાવો"],
  "One account for every product of your plan.":["आपकी योजना के हर उत्पाद के लिए एक खाता।", "તમારી યોજનાના દરેક ઉત્પાદન માટે એક ખાતું."],
  "optional":["वैकल्पिक", "વૈકલ્પિક"],
  "Your work":["आपका कार्य", "તમારું કાર્ય"],
  "Site":["साइट", "સાઇટ"],
  "Guide · choose your field":["मार्गदर्शिका · अपना क्षेत्र चुनें", "માર્ગદર્શિકા · તમારું ક્ષેત્ર પસંદ કરો"],
  "Passages and answers you save collect here, each stamped with the sub-subject and granth it came from. Write around them, then take the paper with you.":["आप जो पाठ और उत्तर सहेजते हैं वे यहाँ एकत्र होते हैं, हर एक पर उसके उप-विषय और ग्रंथ की मुहर के साथ। उनके आसपास लिखें, फिर शोधपत्र अपने साथ ले जाएँ।", "તમે જે પાઠ અને જવાબો સાચવો છો તે અહીં એકત્ર થાય છે, દરેક પર તેના પેટા-વિષય અને ગ્રંથની મહોર સાથે. તેની આસપાસ લખો, પછી સંશોધનપત્ર તમારી સાથે લઈ જાઓ."],
  "Downloads as PDF, Word or PowerPoint carry the Gitarth Ganga mark on every page and a Sources list built from the stamps.":["PDF, Word या PowerPoint डाउनलोड में हर पृष्ठ पर गीतार्थ गंगा का चिह्न और मुहरों से बनी स्रोत-सूची होती है।", "PDF, Word કે PowerPoint ડાઉનલોડમાં દરેક પૃષ્ઠ પર ગીતાર્થ ગંગાનું ચિહ્ન અને મહોરોમાંથી બનેલી સ્રોત-સૂચિ હોય છે."],
  "Copy a citation in the style your journal asks for. The institute’s own form is the first.":["अपनी पत्रिका की माँगी शैली में उद्धरण कॉपी करें। संस्थान का अपना प्रारूप पहला है।", "તમારા સામયિકે માગેલી શૈલીમાં ઉદ્ધરણ કૉપિ કરો. સંસ્થાનું પોતાનું સ્વરૂપ પહેલું છે."],
  "Terms of Jain scriptural study — the institute’s glossary together with every term the Kosh records, with its etymology and synonyms where the granths give them.":["जैन शास्त्रीय अध्ययन के शब्द — संस्थान की शब्दावली और कोश में दर्ज हर शब्द, जहाँ ग्रंथ देते हैं वहाँ व्युत्पत्ति और पर्यायों सहित।", "જૈન શાસ્ત્રીય અભ્યાસના શબ્દો — સંસ્થાની શબ્દાવલી અને કોશમાં નોંધાયેલો દરેક શબ્દ, જ્યાં ગ્રંથો આપે ત્યાં વ્યુત્પત્તિ અને પર્યાયો સાથે."],
  "Where the Kosh is silent, or an answer needs a human reading, put the question to the institute’s scholars. They reply by email.":["जहाँ कोश मौन है, या उत्तर को मानवीय व्याख्या चाहिए, वहाँ प्रश्न संस्थान के विद्वानों से पूछें। वे ईमेल से उत्तर देते हैं।", "જ્યાં કોશ મૌન છે, અથવા જવાબને માનવીય વ્યાખ્યા જોઈએ, ત્યાં પ્રશ્ન સંસ્થાના વિદ્વાનોને પૂછો. તેઓ ઇમેઇલથી જવાબ આપે છે."],
  "Email for the reply":["उत्तर के लिए ईमेल", "જવાબ માટે ઇમેઇલ"],
  "Context":["संदर्भ", "સંદર્ભ"],
  "optional — the answer you are asking about, the paper it is for":["वैकल्पिक — जिस उत्तर के बारे में पूछ रहे हैं, जिस शोधपत्र के लिए है", "વૈકલ્પિક — જે જવાબ વિશે પૂછો છો, જે સંશોધનપત્ર માટે છે"],
  "Send to the institute":["संस्थान को भेजें", "સંસ્થાને મોકલો"],
  "Opens your mail app with the question prefilled; a copy is also kept on this device.":["प्रश्न भरा हुआ आपका मेल ऐप खुलता है; एक प्रति इस डिवाइस पर भी रखी जाती है।", "પ્રશ્ન ભરેલી તમારી મેલ એપ ખૂલે છે; એક નકલ આ ઉપકરણ પર પણ રખાય છે."],
  "For university courses in Jain studies. Choose who the answers are written for; the Kosh keeps quoting the scripture first, and shapes the reading around it.":["जैन अध्ययन के विश्वविद्यालयी पाठ्यक्रमों के लिए। चुनें कि उत्तर किसके लिए लिखे जाएँ; कोश शास्त्र को पहले उद्धृत करता रहता है, और व्याख्या को उसके अनुसार ढालता है।", "જૈન અભ્યાસના યુનિવર્સિટી અભ્યાસક્રમો માટે. પસંદ કરો કે જવાબો કોના માટે લખાય; કોશ શાસ્ત્રને પહેલાં ટાંકતો રહે છે, અને વ્યાખ્યા તે મુજબ ઘડે છે."],
  "Save a reading list of every sub-subject to research notes":["हर उप-विषय की पठन-सूची शोध टिप्पणियों में सहेजें", "દરેક પેટા-વિષયની વાંચન-સૂચિ સંશોધન નોંધોમાં સાચવો"],
  "For departmental access — twenty-five seats, library use — see the Institutional plan, or write to":["विभागीय पहुँच के लिए — पच्चीस स्थान, पुस्तकालय उपयोग — संस्थागत योजना देखें, या लिखें", "વિભાગીય પહોંચ માટે — પચીસ સ્થાન, પુસ્તકાલય ઉપયોગ — સંસ્થાગત યોજના જુઓ, અથવા લખો"],
  "What the institute is preparing, and anything on the site that is not yet working as it should.":["संस्थान क्या तैयार कर रहा है, और साइट पर जो कुछ अभी ठीक से काम नहीं कर रहा।", "સંસ્થા શું તૈયાર કરી રહી છે, અને સાઇટ પર જે કંઈ હજી બરાબર કામ નથી કરતું."],
  "What’s new on the site":["साइट पर नया क्या है", "સાઇટ પર નવું શું છે"],
  "First we look for an answer the institute’s scholars have already given. If none settles it, your question goes to a scholar.":["पहले हम ऐसा उत्तर खोजते हैं जो संस्थान के विद्वान पहले दे चुके हों। यदि उससे बात न बने, तो आपका प्रश्न किसी विद्वान के पास जाता है।", "પહેલાં અમે એવો જવાબ શોધીએ છીએ જે સંસ્થાના વિદ્વાનો પહેલાં આપી ચૂક્યા હોય. જો તેનાથી વાત ન બને, તો તમારો પ્રશ્ન કોઈ વિદ્વાન પાસે જાય છે."],
  "The Kosh shapes its answers for you. You can change this any time in My research.":["कोश अपने उत्तर आपके अनुसार ढालता है। आप इसे कभी भी मेरा शोध में बदल सकते हैं।", "કોશ પોતાના જવાબો તમારા મુજબ ઘડે છે. તમે આ ક્યારેય પણ મારું સંશોધનમાં બદલી શકો છો."],
  "Passages first, a scholarly reading, the bridge to your field.":["पहले पाठ, फिर विद्वत्तापूर्ण व्याख्या, फिर आपके क्षेत्र से संबंध।", "પહેલાં પાઠ, પછી વિદ્વત્તાપૂર્ણ વ્યાખ્યા, પછી તમારા ક્ષેત્ર સાથેનો સંબંધ."],
  "Answers end with discussion questions and an assignment.":["उत्तर चर्चा-प्रश्नों और एक गृहकार्य के साथ समाप्त होते हैं।", "જવાબો ચર્ચા-પ્રશ્નો અને એક ગૃહકાર્ય સાથે પૂરા થાય છે."],
  "Plain English, every term explained, a one-line summary.":["सरल अंग्रेज़ी, हर शब्द समझाया हुआ, एक-पंक्ति सारांश।", "સરળ અંગ્રેજી, દરેક શબ્દ સમજાવેલો, એક-લીટીનો સારાંશ."],
  "Collections":["संग्रह", "સંગ્રહો"],
  "Compare sub-subjects":["उप-विषयों की तुलना", "પેટા-વિષયોની તુલના"],
  "Bibliography":["ग्रंथसूची", "ગ્રંથસૂચિ"],
  "Gitarth Ganga home":["गीतार्थ गंगा मुखपृष्ठ", "ગીતાર્થ ગંગા મુખપૃષ્ઠ"],
  "Menu":["मेनू", "મેનુ"],
  "Fields of research":["शोध के क्षेत्र", "સંશોધનનાં ક્ષેત્રો"],
  "Achaurya":["अचौर्य", "અચૌર્ય"],
  "Paap Sthanak":["पापस्थानक", "પાપસ્થાનક"],
  "Adharah Hazar Rath":["अढारह हजार रथ", "અઢાર હજાર રથ"],
  "A subject, a text, an author… (English or Devanagari)":["कोई विषय, पाठ, लेखक… (अंग्रेज़ी या देवनागरी)", "કોઈ વિષય, પાઠ, લેખક… (અંગ્રેજી કે દેવનાગરી)"],
  "Search all products":["सभी उत्पादों में खोजें", "બધાં ઉત્પાદનોમાં શોધો"],
  "Previous":["पिछला", "પાછલું"],
  "Next":["अगला", "આગલું"],
  "Products, scroll sideways":["उत्पाद, बगल में स्क्रॉल करें", "ઉત્પાદનો, બાજુમાં સ્ક્રોલ કરો"],
  "Currency":["मुद्रा", "ચલણ"],
  "Your name":["आपका नाम", "તમારું નામ"],
  "Billing currency":["बिलिंग मुद्रा", "બિલિંગ ચલણ"],
  "Payment method":["भुगतान का तरीका", "ચુકવણીની રીત"],
  "Switch to dark mode":["डार्क मोड पर जाएँ", "ડાર્ક મોડ પર જાઓ"],
  "Switch light or dark mode":["लाइट या डार्क मोड बदलें", "લાઇટ કે ડાર્ક મોડ બદલો"],
  "new":["नया", "નવું"],
  "Ask a scholar — Individual plan":["विद्वान से पूछें — इंडिविजुअल योजना", "વિદ્વાનને પૂછો — ઇન્ડિવિજ્યુઅલ યોજના"],
  "Bold":["बोल्ड", "બોલ્ડ"],
  "Italic":["इटैलिक", "ઇટાલિક"],
  "Set as quotation":["उद्धरण के रूप में रखें", "ઉદ્ધરણ તરીકે રાખો"],
  "Yellow highlight":["पीला हाइलाइट", "પીળું હાઇલાઇટ"],
  "Green highlight":["हरा हाइलाइट", "લીલું હાઇલાઇટ"],
  "Blue highlight":["नीला हाइलाइट", "વાદળી હાઇલાઇટ"],
  "Remove highlight":["हाइलाइट हटाएँ", "હાઇલાઇટ દૂર કરો"],
  "Saving to research notes — Tiny plan":["शोध टिप्पणियों में सहेजना — टाइनी योजना", "સંશોધન નોંધોમાં સાચવવું — ટાઇની યોજના"],
  "Devanagari, Roman or English — अदत्तादान, adatt, theft…":["देवनागरी, रोमन या अंग्रेज़ी — अदत्तादान, adatt, theft…", "દેવનાગરી, રોમન કે અંગ્રેજી — અદત્તાદાન, adatt, theft…"],
  "Teach and learn":["पढ़ाएँ और सीखें", "શીખવો અને શીખો"],
  "How to ask the Kosh.":["कोश से कैसे पूछें।", "કોશને કેવી રીતે પૂછવું."],
  "What has changed on the site":["साइट पर क्या बदला है", "સાઇટ પર શું બદલાયું છે"],
  "My research › Notices › What’s new":["मेरा शोध › सूचनाएँ › नया क्या है", "મારું સંશોધન › સૂચનાઓ › નવું શું છે"],
  ", so this page can stay a short how-to.":[", ताकि यह पृष्ठ एक छोटी मार्गदर्शिका रहे।", ", જેથી આ પૃષ્ઠ એક ટૂંકી માર્ગદર્શિકા રહે."],
  "Ask is the AI half of the product, open to subscribers. Put a question in the language of your own discipline. Before the AI sees it, the page itself searches the Kosh and hands the model only the seven most relevant sub-subjects. The model reads those and nothing else, so it cannot answer from general knowledge about Jainism.":["पूछें इस उत्पाद का एआई भाग है, सदस्यों के लिए खुला। अपने विषय की भाषा में प्रश्न रखें। एआई के देखने से पहले पृष्ठ स्वयं कोश में खोज करता है और मॉडल को केवल सबसे प्रासंगिक उप-विषय देता है। मॉडल केवल उन्हें पढ़ता है, इसलिए वह जैन धर्म के सामान्य ज्ञान से उत्तर नहीं दे सकता।", "પૂછો આ ઉત્પાદનનો એઆઈ ભાગ છે. તમારા વિષયની ભાષામાં પ્રશ્ન મૂકો. એઆઈ જુએ તે પહેલાં પૃષ્ઠ પોતે કોશમાં શોધ કરે છે અને મોડલને ફક્ત સૌથી પ્રાસંગિક પેટા-વિષયો આપે છે. મોડલ ફક્ત તે જ વાંચે છે, તેથી તે જૈન ધર્મના સામાન્ય જ્ઞાનથી જવાબ આપી શકતું નથી."],
  "Every answer names the sub-subject in Devanagari with its number, translates what the parichay says, connects it to your stated field of research, and ends with the references it used. The references appear as buttons under the answer — click one to read the source and check the AI against it.":["हर उत्तर उप-विषय का नाम उसकी संख्या के साथ देवनागरी में देता है, परिचय जो कहता है उसका अनुवाद करता है, उसे आपके शोध-क्षेत्र से जोड़ता है, और उपयोग किए गए संदर्भों के साथ समाप्त होता है। संदर्भ उत्तर के नीचे बटन के रूप में आते हैं — स्रोत पढ़ने और एआई की जाँच के लिए किसी पर क्लिक करें।", "દરેક જવાબ પેટા-વિષયનું નામ તેના ક્રમાંક સાથે દેવનાગરીમાં આપે છે, પરિચય જે કહે છે તેનો અનુવાદ કરે છે, તેને તમારા સંશોધન-ક્ષેત્ર સાથે જોડે છે, અને વાપરેલા સંદર્ભો સાથે પૂરો થાય છે. સંદર્ભો જવાબની નીચે બટન રૂપે આવે છે — સ્રોત વાંચવા અને એઆઈની ચકાસણી માટે કોઈ પર ક્લિક કરો."],
  "\"Ask about this\" inside any card sends that sub-subject straight into the chat.":["किसी भी कार्ड के भीतर \"इसके बारे में पूछें\" उस उप-विषय को सीधे चैट में भेजता है।", "કોઈ પણ કાર્ડની અંદર \"આ વિશે પૂછો\" તે પેટા-વિષયને સીધો ચેટમાં મોકલે છે."],
  "Enter sends. Shift + Enter makes a new line.":["Enter से भेजें। Shift + Enter से नई पंक्ति।", "Enterથી મોકલો. Shift + Enterથી નવી લીટી."],
  "Which AI answers?":["उत्तर कौन-सा एआई देता है?", "જવાબ કયું એઆઈ આપે છે?"],
  "By default the page picks a free, open-weight model that is live at the moment and falls back to another if that one is busy. The institute chooses the model; researchers do not need to set anything.":["मॉडल संस्थान चुनता है; शोधकर्ताओं को कुछ सेट करने की आवश्यकता नहीं। यदि एक व्यस्त हो तो पृष्ठ दूसरे पर चला जाता है।", "મોડલ સંસ્થા પસંદ કરે છે; સંશોધકોને કંઈ સેટ કરવાની જરૂર નથી. જો એક વ્યસ્ત હોય તો પૃષ્ઠ બીજા પર જાય છે."],
  "The top bar and My research":["ऊपर की पट्टी और मेरा शोध", "ઉપરની પટ્ટી અને મારું સંશોધન"],
  "Top bar":["ऊपर की पट्टी", "ઉપરની પટ્ટી"],
  "— Home, Products, Tools (research notes, dictionary, common misconceptions, teach & learn, ask a scholar), How it works, Plans, About, and the language switch (EN · हि · ગુ).":["— मुखपृष्ठ, उत्पाद, साधन (शोध टिप्पणियाँ, शब्दकोश, सामान्य भ्रांतियाँ, पढ़ाएँ और सीखें, विद्वान से पूछें), यह कैसे काम करता है, योजनाएँ, परिचय, और भाषा-बदलाव (EN · हि · ગુ)।", "— મુખપૃષ્ઠ, ઉત્પાદનો, સાધનો (સંશોધન નોંધો, શબ્દકોશ, સામાન્ય ભ્રમણાઓ, શીખવો અને શીખો, વિદ્વાનને પૂછો), તે કેવી રીતે કામ કરે છે, યોજનાઓ, પરિચય, અને ભાષા-બદલાવ (EN · हि · ગુ)."],
  "opens":["खोलता है", "ખોલે છે"],
  ": Overview, Settings (account details, language, appearance, chat and search history, sign out), My subscription, Activity, Notices, Contribute knowledge, Feedback, Rate, Share, Privacy policy, Help & support.":[": अवलोकन, सेटिंग्स (खाते का विवरण, भाषा, रूप, चैट और खोज इतिहास, साइन आउट), मेरी सदस्यता, गतिविधि, सूचनाएँ, ज्ञान का योगदान, प्रतिक्रिया, रेटिंग, साझा करें, गोपनीयता नीति, सहायता।", ": ઝાંખી, સેટિંગ્સ (ખાતાની વિગતો, ભાષા, દેખાવ, ચેટ અને શોધ ઇતિહાસ, સાઇન આઉટ), મારું સભ્યપદ, પ્રવૃત્તિ, સૂચનાઓ, જ્ઞાનનું યોગદાન, પ્રતિભાવ, રેટિંગ, શેર કરો, ગોપનીયતા નીતિ, સહાય."],
  "— no cost. Three questions a day to the Kosh, in one product. Saving notes, citations and Ask a scholar are not included.":["— कोई शुल्क नहीं। एक उत्पाद में कोश से दिन के तीन प्रश्न। टिप्पणियाँ सहेजना, उद्धरण और विद्वान से पूछें शामिल नहीं।", "— કોઈ શુલ્ક નહીં. એક ઉત્પાદનમાં કોશને દિવસના ત્રણ પ્રશ્નો. નોંધો સાચવવી, ઉદ્ધરણો અને વિદ્વાનને પૂછો સામેલ નથી."],
  "— custom pricing. Collaboration and API access.":["— विशेष मूल्य। सहयोग और API पहुँच।", "— વિશેષ કિંમત. સહયોગ અને API પહોંચ."],
  "Rupee and dollar prices are billed separately; the rupee figure is not a conversion.":["रुपये और डॉलर की कीमतें अलग-अलग ली जाती हैं; रुपये का आँकड़ा रूपांतरण नहीं है।", "રૂપિયા અને ડોલરની કિંમતો અલગ લેવાય છે; રૂપિયાનો આંકડો રૂપાંતર નથી."],
  "Copying and citation":["प्रतिलिपि और उद्धरण", "નકલ અને ઉદ્ધરણ"],
  "The parichay is the property of Gitarth Ganga and is provided for reading on this site. Copying, printing and automated downloading are disabled. To quote a passage in a paper, cite it as":["परिचय गीतार्थ गंगा की संपत्ति है और इस साइट पर पढ़ने के लिए दिया गया है। कॉपी, प्रिंट और स्वचालित डाउनलोड बंद हैं। शोधपत्र में किसी पाठ को उद्धृत करने के लिए उसे इस प्रकार उद्धृत करें", "પરિચય ગીતાર્થ ગંગાની સંપત્તિ છે અને આ સાઇટ પર વાંચવા માટે આપેલ છે. કૉપિ, પ્રિન્ટ અને સ્વચાલિત ડાઉનલોડ બંધ છે. સંશોધનપત્રમાં કોઈ પાઠ ટાંકવા માટે તેને આ રીતે ટાંકો"],
  ", and write to":[", और लिखें", ", અને લખો"],
  "Something not working?":["कुछ काम नहीं कर रहा?", "કંઈ કામ નથી કરતું?"],
  "Ask says no key is set.":["पूछें कहता है कि कोई कुंजी सेट नहीं है।", "પૂછો કહે છે કે કોઈ કી સેટ નથી."],
  "The administrator has not connected the AI yet. Reading works fully in the meantime.":["प्रशासक ने अभी एआई नहीं जोड़ा है। इस बीच पढ़ना पूरी तरह काम करता है।", "વ્યવસ્થાપકે હજી એઆઈ જોડ્યું નથી. આ દરમિયાન વાંચન સંપૂર્ણ કામ કરે છે."],
  "Ask says the free models are rate-limited.":["पूछें कहता है कि निःशुल्क मॉडल सीमित हैं।", "પૂછો કહે છે કે મફત મોડલ મર્યાદિત છે."],
  "Free models allow a limited number of requests per day. Wait a minute and ask again; if it keeps happening, tell the institute through My research → Feedback.":["निःशुल्क मॉडल दिन में सीमित अनुरोध देते हैं। एक मिनट रुककर फिर पूछें; बार-बार हो तो मेरा शोध → प्रतिक्रिया से संस्थान को बताएँ।", "મફત મોડલ દિવસમાં મર્યાદિત વિનંતીઓ આપે છે. એક મિનિટ રોકાઈને ફરી પૂછો; વારંવાર થાય તો મારું સંશોધન → પ્રતિભાવથી સંસ્થાને જણાવો."],
  "A red bar at the top of the page.":["पृष्ठ के ऊपर लाल पट्टी।", "પૃષ્ઠની ઉપર લાલ પટ્ટી."],
  "A script file has a typo on the line it names. Fix and refresh.":["किसी स्क्रिप्ट फ़ाइल की बताई गई पंक्ति में त्रुटि है। ठीक करके रीफ़्रेश करें।", "કોઈ સ્ક્રિપ્ટ ફાઇલની બતાવેલી લીટીમાં ભૂલ છે. સુધારીને રિફ્રેશ કરો."],
  "Anything else:":["और कुछ:", "બીજું કંઈ:"],
  "You are on the":["आप इस पर हैं:", "તમે આ પર છો:"],
  "plan.":["योजना।", "યોજના."],
  "Manage":["प्रबंधित करें", "વ્યવસ્થાપિત કરો"],
  "Every product and every feature, including Ask a scholar — for one person, on one account.":["हर उत्पाद और हर सुविधा, विद्वान से पूछें सहित — एक व्यक्ति के लिए, एक खाते पर।", "દરેક ઉત્પાદન અને દરેક સુવિધા, વિદ્વાનને પૂછો સહિત — એક વ્યક્તિ માટે, એક ખાતા પર."],
  "Continue where you left off":["जहाँ छोड़ा था, वहीं से जारी रखें", "જ્યાં છોડ્યું હતું, ત્યાંથી ચાલુ રાખો"],
  "Nothing yet. Your last conversation, paper and sub-subject will appear here once you have used the Kosh.":["अभी कुछ नहीं। कोश का उपयोग करने के बाद आपकी अंतिम बातचीत, शोधपत्र और उप-विषय यहाँ दिखेंगे।", "હજી કંઈ નથી. કોશનો ઉપયોગ કર્યા પછી તમારી છેલ્લી વાતચીત, સંશોધનપત્ર અને પેટા-વિષય અહીં દેખાશે."],
  "Your plan today":["आज आपकी योजना", "આજે તમારી યોજના"],
  "Unlimited questions":["असीमित प्रश्न", "અમર્યાદિત પ્રશ્નો"],
  "on this plan.":["इस योजना पर।", "આ યોજના પર."],
  "Every product of the Kosh with the AI assistant":["एआई सहायक के साथ कोश का हर उत्पाद", "એઆઈ સહાયક સાથે કોશનું દરેક ઉત્પાદન"],
  "Saving to research notes":["शोध टिप्पणियों में सहेजना", "સંશોધન નોંધોમાં સાચવવું"],
  "Citations":["उद्धरण", "ઉદ્ધરણો"],
  "This count is kept on this device and is a guide to your allowance, not the institute’s record.":["यह गिनती इसी डिवाइस पर रखी जाती है और आपकी सीमा का संकेत है, संस्थान का रिकॉर्ड नहीं।", "આ ગણતરી આ જ ઉપકરણ પર રખાય છે અને તમારી મર્યાદાનો સંકેત છે, સંસ્થાનો રેકોર્ડ નહીં."],
  "Your coverage of the Kosh":["कोश में आपकी पहुँच", "કોશમાં તમારી પહોંચ"],
  "saved a passage":["पाठ सहेजा", "પાઠ સાચવ્યો"],
  "opened":["खोला", "ખોલ્યું"],
  "not yet":["अभी नहीं", "હજી નહીં"],
  "Light":["लाइट", "લાઇટ"],
  "Payments are not yet live: plans are completed with “Jai Jinendra” and nothing is charged. When billing starts, cancelling will stop the next renewal and keep access until the end of the paid month.":["भुगतान अभी चालू नहीं हैं: योजनाएँ “जय जिनेन्द्र” से पूरी होती हैं और कोई शुल्क नहीं लिया जाता। बिलिंग शुरू होने पर, रद्द करने से अगला नवीनीकरण रुकेगा और भुगतान किए गए महीने के अंत तक पहुँच रहेगी।", "ચુકવણી હજી ચાલુ નથી: યોજનાઓ “જય જિનેન્દ્ર”થી પૂર્ણ થાય છે અને કોઈ શુલ્ક લેવાતો નથી. બિલિંગ શરૂ થાય ત્યારે, રદ કરવાથી આગામી નવીકરણ અટકશે અને ચૂકવેલા મહિનાના અંત સુધી પહોંચ રહેશે."],
  "Nothing yet. Questions you ask, passages you save and messages to scholars will appear here.":["अभी कुछ नहीं। आपके प्रश्न, सहेजे गए पाठ और विद्वानों को संदेश यहाँ दिखेंगे।", "હજી કંઈ નથી. તમારા પ્રશ્નો, સાચવેલા પાઠ અને વિદ્વાનોને સંદેશા અહીં દેખાશે."],
  "Kept on this device only.":["केवल इसी डिवाइस पर रखा गया।", "ફક્ત આ જ ઉપકરણ પર રાખેલું."],
  "Share your research paper, book, thesis or article with the institute. Approved work is listed on the site with credit to you.":["अपना शोधपत्र, पुस्तक, शोध-प्रबंध या लेख संस्थान के साथ साझा करें। स्वीकृत कार्य आपके श्रेय के साथ साइट पर सूचीबद्ध होता है।", "તમારું સંશોધનપત્ર, પુસ્તક, શોધ-નિબંધ કે લેખ સંસ્થા સાથે શેર કરો. સ્વીકૃત કાર્ય તમારા શ્રેય સાથે સાઇટ પર સૂચિબદ્ધ થાય છે."],
  "Link to the work":["कार्य की लिंक", "કાર્યની લિંક"],
  "optional — or attach the file in the email that opens":["वैकल्पिक — या खुलने वाले ईमेल में फ़ाइल संलग्न करें", "વૈકલ્પિક — અથવા ખૂલતા ઇમેઇલમાં ફાઇલ જોડો"],
  "I hold the right to share this work. The institute may review it, ask for changes or decline it, and may publish approved work on the site with credit.":["मुझे यह कार्य साझा करने का अधिकार है। संस्थान इसकी समीक्षा कर सकता है, बदलाव माँग सकता है या अस्वीकार कर सकता है, और स्वीकृत कार्य श्रेय सहित साइट पर प्रकाशित कर सकता है।", "મને આ કાર્ય શેર કરવાનો અધિકાર છે. સંસ્થા તેની સમીક્ષા કરી શકે, ફેરફારો માગી શકે કે અસ્વીકાર કરી શકે, અને સ્વીકૃત કાર્ય શ્રેય સાથે સાઇટ પર પ્રકાશિત કરી શકે."],
  "English, Hindi, Gujarati…":["अंग्रेज़ी, हिंदी, गुजराती…", "અંગ્રેજી, હિન્દી, ગુજરાતી…"],
  "What works, what does not, what you would like to see.":["क्या काम करता है, क्या नहीं, और आप क्या देखना चाहेंगे।", "શું કામ કરે છે, શું નહીં, અને તમે શું જોવા ઇચ્છો છો."],
  "How useful has Gitarth Ganga been for your work?":["आपके कार्य के लिए गीतार्थ गंगा कितनी उपयोगी रही?", "તમારા કાર્ય માટે ગીતાર્થ ગંગા કેટલી ઉપયોગી રહી?"],
  "Anything to add?":["कुछ और जोड़ना है?", "કંઈ ઉમેરવું છે?"],
  "Tell a colleague or student.":["किसी सहकर्मी या विद्यार्थी को बताएँ।", "કોઈ સહકર્મી કે વિદ્યાર્થીને જણાવો."],
  "No papers yet. Start one.":["अभी कोई शोधपत्र नहीं। एक शुरू करें।", "હજી કોઈ સંશોધનપત્ર નથી. એક શરૂ કરો."],
  "Remember my searches on this device":["मेरी खोजें इसी डिवाइस पर याद रखें", "મારી શોધો આ જ ઉપકરણ પર યાદ રાખો"],
  "Working gloss, built from the parts of the compound — the institute’s own description is below.":["कार्य-योग्य अर्थ, समास के भागों से बना — संस्थान का अपना विवरण नीचे है।", "કામચલાઉ અર્થ, સમાસના ભાગોમાંથી બનેલો — સંસ્થાનું પોતાનું વર્ણન નીચે છે."],
  "in the Arya Yug Vishay Kosh · scriptural references in preparation":["आर्य युग विषय कोश में · शास्त्रीय संदर्भ तैयारी में", "આર્ય યુગ વિષય કોશમાં · શાસ્ત્રીય સંદર્ભો તૈયારીમાં"],
  "The institute’s description of this sub-subject":["इस उप-विषय का संस्थान द्वारा दिया गया विवरण", "આ પેટા-વિષયનું સંસ્થાએ આપેલું વર્ણન"],
  "Answers are written for a researcher: passage first, scholarly translation, then the bridge to your field.":["उत्तर शोधकर्ता के लिए लिखे जाते हैं: पहले पाठ, विद्वत्तापूर्ण अनुवाद, फिर आपके क्षेत्र से संबंध।", "જવાબો સંશોધક માટે લખાય છે: પહેલાં પાઠ, વિદ્વત્તાપૂર્ણ અનુવાદ, પછી તમારા ક્ષેત્ર સાથેનો સંબંધ."],
  "Compare two sub-subjects":["दो उप-विषयों की तुलना करें", "બે પેટા-વિષયોની તુલના કરો"],
  "Side by side: classification, description, how many references each carries, and the granths both draw on.":["आमने-सामने: वर्गीकरण, विवरण, हर एक में कितने संदर्भ हैं, और दोनों किन ग्रंथों से लेते हैं।", "આમને-સામને: વર્ગીકરણ, વર્ણન, દરેકમાં કેટલા સંદર્ભો છે, અને બંને કયા ગ્રંથોમાંથી લે છે."],
  "Every granth cited across all your research-notes papers, formatted in the style you choose. Nothing is invented: each line comes from the stamp on a saved item.":["आपके सभी शोध-टिप्पणी पत्रों में उद्धृत हर ग्रंथ, आपकी चुनी शैली में। कुछ भी गढ़ा नहीं गया: हर पंक्ति किसी सहेजी गई वस्तु की मुहर से आती है।", "તમારાં બધાં સંશોધન-નોંધ પત્રોમાં ટાંકેલો દરેક ગ્રંથ, તમે પસંદ કરેલી શૈલીમાં. કંઈ ઘડી કઢાયું નથી: દરેક લીટી કોઈ સાચવેલી વસ્તુની મહોરમાંથી આવે છે."],
  "Saved passages and answers grouped by the tags you gave them, across every paper.":["सहेजे गए पाठ और उत्तर, आपके दिए टैग के अनुसार, सभी पत्रों में समूहित।", "સાચવેલા પાઠ અને જવાબો, તમે આપેલા ટૅગ મુજબ, બધાં પત્રોમાં જૂથબદ્ધ."],
  "Nothing saved yet. Save a passage or an answer in the Kosh, then use":["अभी कुछ सहेजा नहीं गया। कोश में कोई पाठ या उत्तर सहेजें, फिर उपयोग करें", "હજી કંઈ સાચવ્યું નથી. કોશમાં કોઈ પાઠ કે જવાબ સાચવો, પછી વાપરો"],
  "Tag":["टैग", "ટૅગ"],
  "under it in Research notes.":["शोध टिप्पणियों में उसके नीचे।", "સંશોધન નોંધોમાં તેની નીચે."],
  "First":["पहला", "પહેલું"],
  "Second":["दूसरा", "બીજું"],
  "No granths cited yet. Every passage you save to research notes carries the granth it came from; the list of all of them, across all your papers, appears here.":["अभी कोई ग्रंथ उद्धृत नहीं। शोध टिप्पणियों में सहेजा गया हर पाठ अपने ग्रंथ के साथ आता है; आपके सभी पत्रों में उन सबकी सूची यहाँ दिखती है।", "હજી કોઈ ગ્રંથ ટાંક્યો નથી. સંશોધન નોંધોમાં સાચવેલો દરેક પાઠ પોતાના ગ્રંથ સાથે આવે છે; તમારાં બધાં પત્રોમાં તે બધાની સૂચિ અહીં દેખાય છે."],
  "Put a research question in your own language and in the terms of your own discipline.":["शोध-प्रश्न अपनी भाषा में और अपने विषय के शब्दों में रखें।", "સંશોધન-પ્રશ્ન તમારી ભાષામાં અને તમારા વિષયના શબ્દોમાં મૂકો."],
  "The answer opens with the reference itself — verse or sūtra, with its granth — then a scholarly reading.":["उत्तर स्वयं संदर्भ से शुरू होता है — श्लोक या सूत्र, उसके ग्रंथ के साथ — फिर विद्वत्तापूर्ण व्याख्या।", "જવાબ સંદર્ભથી જ શરૂ થાય છે — શ્લોક કે સૂત્ર, તેના ગ્રંથ સાથે — પછી વિદ્વત્તાપૂર્ણ વ્યાખ્યા."],
  "Every citation under an answer opens the full set of references for that sub-subject.":["उत्तर के नीचे हर उद्धरण उस उप-विषय के संदर्भों का पूरा समूह खोलता है।", "જવાબની નીચે દરેક ઉદ્ધરણ તે પેટા-વિષયના સંદર્ભોનો આખો સમૂહ ખોલે છે."],
  "Answers with scriptural passages in the original Devanagari":["मूल देवनागरी में शास्त्रीय पाठों के साथ उत्तर", "મૂળ દેવનાગરીમાં શાસ્ત્રીય પાઠો સાથે જવાબો"],
  "Scholarly translation and explanation of each passage":["हर पाठ का विद्वत्तापूर्ण अनुवाद और व्याख्या", "દરેક પાઠનો વિદ્વત્તાપૂર્ણ અનુવાદ અને વ્યાખ્યા"],
  "Connected to your own field of research":["आपके अपने शोध-क्षेत्र से जुड़ा", "તમારા પોતાના સંશોધન-ક્ષેત્ર સાથે જોડાયેલું"],
  "— theft in intention. The desire to steal, though unacted, still binds. For criminal science:":["— इरादे में चोरी। चोरी की इच्छा, भले कर्म न हो, फिर भी बाँधती है। अपराध विज्ञान के लिए:", "— ઇરાદામાં ચોરી. ચોરીની ઇચ્છા, ભલે કર્મ ન થાય, છતાં બાંધે છે. ગુના વિજ્ઞાન માટે:"],
  "without":["बिना", "વગર"],
  "The source":["स्रोत", "સ્રોત"],
  "Tell us what got in the way":["बताएँ कि क्या बाधा आई", "જણાવો કે શું અડચણ આવી"],
  "Hurdles, gaps in the references, things you wish the Kosh did. The institute reads every note.":["बाधाएँ, संदर्भों में कमियाँ, जो आप चाहते हैं कि कोश करे। संस्थान हर टिप्पणी पढ़ता है।", "અડચણો, સંદર્ભોમાં ખામીઓ, જે તમે ઇચ્છો છો કે કોશ કરે. સંસ્થા દરેક નોંધ વાંચે છે."],
  "This is about":["यह इस बारे में है", "આ આ વિશે છે"],
  "What happened":["क्या हुआ", "શું થયું"],
  "Opens your mail app with the note prefilled; a copy is also kept on this device.":["टिप्पणी भरा हुआ आपका मेल ऐप खुलता है; एक प्रति इस डिवाइस पर भी रखी जाती है।", "નોંધ ભરેલી તમારી મેલ એપ ખૂલે છે; એક નકલ આ ઉપકરણ પર પણ રખાય છે."],
  "Individual plan":["इंडिविजुअल योजना", "ઇન્ડિવિજ્યુઅલ યોજના"],
  "Answers are kept on this device so you can return to them.":["उत्तर इसी डिवाइस पर रखे जाते हैं ताकि आप उन पर लौट सकें।", "જવાબો આ જ ઉપકરણ પર રખાય છે જેથી તમે તેના પર પાછા આવી શકો."],
  "Sign in":["साइन इन करें", "સાઇન ઇન કરો"],
  "Card number":["कार्ड संख्या", "કાર્ડ નંબર"],
  "Expiry":["समाप्ति", "સમાપ્તિ"],
  "UPI ID":["UPI आईडी", "UPI આઈડી"],
  "Ask is open":["पूछें खुला है", "પૂછો ખુલ્લું છે"],
  "Open Ask":["पूछें खोलें", "પૂછો ખોલો"],
  "Standard · All sources · Researcher · Law":["मानक · सभी स्रोत · शोधकर्ता · कानून", "માનક · બધા સ્રોતો · સંશોધક · કાયદો"],
  "Āgama / Sūtra":["आगम / सूत्र", "આગમ / સૂત્ર"],
  "Prakaraṇa / Grantha":["प्रकरण / ग्रंथ", "પ્રકરણ / ગ્રંથ"],
  "Dictionary / Kośa":["शब्दकोश / कोश", "શબ્દકોશ / કોશ"],
  "Kinds are read from each reference’s granth address. A commentary on a sūtra counts as a ṭīkā.":["प्रकार हर संदर्भ के ग्रंथ-पते से पढ़े जाते हैं। किसी सूत्र पर टीका को टीका गिना जाता है।", "પ્રકારો દરેક સંદર્ભના ગ્રંથ-સરનામામાંથી વંચાય છે. કોઈ સૂત્ર પરની ટીકાને ટીકા ગણાય છે."],
  "The bridge to your discipline is written in this field’s vocabulary. “My field” uses the field in your account.":["आपके विषय से संबंध इसी क्षेत्र की शब्दावली में लिखा जाता है। “मेरा क्षेत्र” आपके खाते का क्षेत्र उपयोग करता है।", "તમારા વિષય સાથેનો સંબંધ આ જ ક્ષેત્રની શબ્દાવલીમાં લખાય છે. “મારું ક્ષેત્ર” તમારા ખાતાનું ક્ષેત્ર વાપરે છે."],
  "Teacher adds discussion questions and an assignment; Student explains every term in plain words. See":["शिक्षक चर्चा-प्रश्न और गृहकार्य जोड़ता है; विद्यार्थी हर शब्द सरल शब्दों में समझाता है। देखें", "શિક્ષક ચર્ચા-પ્રશ્નો અને ગૃહકાર્ય ઉમેરે છે; વિદ્યાર્થી દરેક શબ્દ સરળ શબ્દોમાં સમજાવે છે. જુઓ"],
  "Your conversations will be listed here.":["आपकी बातचीत यहाँ सूचीबद्ध होंगी।", "તમારી વાતચીત અહીં સૂચિબદ્ધ થશે."],
  "Which references bear on Crime Prevention?":["अपराध-निवारण से कौन-से संदर्भ जुड़े हैं?", "ગુના-નિવારણ સાથે કયા સંદર્ભો સંકળાયેલા છે?"],
  "Which references bear on Asset Misappropriation?":["संपत्ति के दुरुपयोग से कौन-से संदर्भ जुड़े हैं?", "મિલકતના દુરુપયોગ સાથે કયા સંદર્ભો સંકળાયેલા છે?"],
  "Which references bear on Legal Accountability?":["कानूनी उत्तरदायित्व से कौन-से संदर्भ जुड़े हैं?", "કાનૂની જવાબદારી સાથે કયા સંદર્ભો સંકળાયેલા છે?"],
  "Explain लोकोत्तरअचौर्य and how it connects to my field.":["लोकोत्तरअचौर्य को समझाएँ और यह मेरे क्षेत्र से कैसे जुड़ता है।", "લોકોત્તરઅચૌર્ય સમજાવો અને તે મારા ક્ષેત્ર સાથે કેવી રીતે જોડાય છે."],
  "Reference material is currently entered for":["संदर्भ-सामग्री अभी इसके लिए दर्ज है:", "સંદર્ભ-સામગ્રી હાલ આ માટે દાખલ છે:"],
  "Subjects covered by this workspace":["इस कार्यक्षेत्र में आने वाले विषय", "આ કાર્યક્ષેત્રમાં આવતા વિષયો"],
  "Describe it in your own words…":["अपने शब्दों में बताएँ…", "તમારા શબ્દોમાં જણાવો…"],
  "Bring up different questions":["दूसरे प्रश्न लाएँ", "બીજા પ્રશ્નો લાવો"],
  "Seven subjects in the Kosh":["कोश के सात विषय", "કોશના સાત વિષયો"],
  "The seven subjects":["सात विषय", "સાત વિષયો"],
  "Each subject opens the same workspace: put a research question and the answer quotes the scripture first, then draws the line to your own field.":["हर विषय एक ही कार्यक्षेत्र खोलता है: शोध-प्रश्न रखें और उत्तर पहले शास्त्र उद्धृत करता है, फिर आपके क्षेत्र से जोड़ता है।", "દરેક વિષય એક જ કાર્યક્ષેત્ર ખોલે છે: સંશોધન-પ્રશ્ન મૂકો અને જવાબ પહેલાં શાસ્ત્ર ટાંકે છે, પછી તમારા ક્ષેત્ર સાથે જોડે છે."],
  "AI-assisted · references live":["एआई-सहायित · संदर्भ उपलब्ध", "એઆઈ-સહાયિત · સંદર્ભો ઉપલબ્ધ"],
  "Open workspace →":["कार्यक्षेत्र खोलें →", "કાર્યક્ષેત્ર ખોલો →"],
  "The eighteen sources of sin":["पाप के अठारह स्रोत", "પાપનાં અઢાર સ્રોતો"],
  "recorded in the Kosh as पापस्थानक":["कोश में पापस्थानक के रूप में दर्ज", "કોશમાં પાપસ્થાનક તરીકે નોંધાયેલું"],
  "Sub-subjects listed · references in preparation":["उप-विषय सूचीबद्ध · संदर्भ तैयारी में", "પેટા-વિષયો સૂચિબદ્ધ · સંદર્ભો તૈયારીમાં"],
  "recorded in the Kosh as अढारह हजार रथ":["कोश में अढारह हजार रथ के रूप में दर्ज", "કોશમાં અઢાર હજાર રથ તરીકે નોંધાયેલું"],
  "Anashan":["अनशन", "અનશન"],
  "Fasting and its discipline":["उपवास और उसका अनुशासन", "ઉપવાસ અને તેનું અનુશાસન"],
  "Aparigrah":["अपरिग्रह", "અપરિગ્રહ"],
  "Non-possession":["अपरिग्रह (स्वामित्व-त्याग)", "અપરિગ્રહ (માલિકીનો ત્યાગ)"],
  "Classification for this subject is in preparation at the institute.":["इस विषय का वर्गीकरण संस्थान में तैयार हो रहा है।", "આ વિષયનું વર્ગીકરણ સંસ્થામાં તૈયાર થઈ રહ્યું છે."],
  "In preparation":["तैयारी में", "તૈયારીમાં"],
  "Not yet open":["अभी खुला नहीं", "હજી ખુલ્લું નથી"],
  "Arihant":["अरिहंत", "અરિહંત"],
  "The Arihanta":["अरिहंत", "અરિહંત"],
  "Anuyog Shaili":["अनुयोग शैली", "અનુયોગ શૈલી"],
  "The fourfold expository method":["चतुर्विध व्याख्या-पद्धति", "ચતુર્વિધ વ્યાખ્યા-પદ્ધતિ"],
  "Family index of all Jain kṛtis":["सभी जैन कृतियों की पारिवारिक अनुक्रमणिका", "બધી જૈન કૃતિઓની પારિવારિક અનુક્રમણિકા"],
  "Results come from the institute's printed catalogue.":["परिणाम संस्थान की मुद्रित सूची से आते हैं।", "પરિણામો સંસ્થાની મુદ્રિત સૂચિમાંથી આવે છે."],
  "Scripture":["शास्त्र", "શાસ્ત્ર"],
  "Publication":["प्रकाशन", "પ્રકાશન"],
  "In English":["अंग्रेज़ी में", "અંગ્રેજીમાં"],
  "Full access":["पूरी पहुँच", "સંપૂર્ણ પહોંચ"],
  "Open the whole corpus for Aagam Suchi.":["आगम सूची का पूरा संग्रह खोलें।", "આગમ સૂચિનો આખો સંગ્રહ ખોલો."],
  "AI-assisted search across all products is included in the Individual and Institutional plans.":["सभी उत्पादों में एआई-सहायित खोज इंडिविजुअल और संस्थागत योजनाओं में शामिल है।", "બધાં ઉત્પાદનોમાં એઆઈ-સહાયિત શોધ ઇન્ડિવિજ્યુઅલ અને સંસ્થાગત યોજનાઓમાં સામેલ છે."],
  "A structured index of the composed works (kṛtis) that make up the Agamic tradition. For each Āgama sūtra, every recognised kṛti is listed with its type (mūla, niryukti, cūrṇi, ṭīkā, bhāṣya, sajjhāya, chāyā, śabda-anuvāda, śodha-grantha and so on), the author, the date, the language (Prākṛta, Sanskrit, Gujarati, Hindi, Māru-Gurjara, English), the metrical form, the opening and closing verses, and the publication numbers in the Aagam Suchi. Every fact comes from the printed catalogue; AI helps you read it — plain-language search, per-record explanation, and translation into English or Hindi.":["आगमिक परंपरा बनाने वाली रचित कृतियों की संरचित अनुक्रमणिका। हर आगम सूत्र के लिए हर मान्य कृति उसके प्रकार (मूल, निर्युक्ति, चूर्णि, टीका, भाष्य, सज्झाय, छाया, शब्द-अनुवाद, शोध-ग्रंथ आदि), लेखक, तिथि, भाषा (प्राकृत, संस्कृत, गुजराती, हिंदी, मारु-गुर्जर, अंग्रेज़ी), छंद-रूप, आरंभ और अंत के पद्य, तथा आगम सूची में प्रकाशन संख्या सहित सूचीबद्ध है। हर तथ्य मुद्रित सूची से आता है; एआई पढ़ने में सहायता करता है — सरल भाषा में खोज, प्रविष्टि की व्याख्या, और अंग्रेज़ी या हिंदी में अनुवाद।", "આગમિક પરંપરા રચતી રચિત કૃતિઓની સંરચિત અનુક્રમણિકા. દરેક આગમ સૂત્ર માટે દરેક માન્ય કૃતિ તેના પ્રકાર (મૂળ, નિર્યુક્તિ, ચૂર્ણિ, ટીકા, ભાષ્ય, સજ્ઝાય, છાયા, શબ્દ-અનુવાદ, શોધ-ગ્રંથ વગેરે), લેખક, તારીખ, ભાષા (પ્રાકૃત, સંસ્કૃત, ગુજરાતી, હિન્દી, મારુ-ગુર્જર, અંગ્રેજી), છંદ-રૂપ, આરંભ અને અંતના પદ્ય, તથા આગમ સૂચિમાં પ્રકાશન ક્રમાંક સાથે સૂચિબદ્ધ છે. દરેક તથ્ય મુદ્રિત સૂચિમાંથી આવે છે; એઆઈ વાંચવામાં સહાય કરે છે — સરળ ભાષામાં શોધ, પ્રવિષ્ટિની સમજૂતી, અને અંગ્રેજી કે હિન્દીમાં અનુવાદ."],
  "Author":["लेखक", "લેખક"],
  "Details":["विवरण", "વિગતો"],
  "Open the whole corpus for Kruti Suchi.":["कृति सूची का पूरा संग्रह खोलें।", "કૃતિ સૂચિનો આખો સંગ્રહ ખોલો."],
  "Volume":["खंड", "ખંડ"],
  "Open the whole corpus for Jain Kruti Parivarik Kosh.":["जैन कृति पारिवारिक कोश का पूरा संग्रह खोलें।", "જૈન કૃતિ પારિવારિક કોશનો આખો સંગ્રહ ખોલો."],
  "The catalogue for this product is being prepared. The entries below are examples drawn from the institute's source volumes.":["इस उत्पाद की सूची तैयार हो रही है। नीचे की प्रविष्टियाँ संस्थान के स्रोत-खंडों से लिए गए उदाहरण हैं।", "આ ઉત્પાદનની સૂચિ તૈયાર થઈ રહી છે. નીચેની પ્રવિષ્ટિઓ સંસ્થાના સ્રોત-ખંડોમાંથી લીધેલાં ઉદાહરણો છે."],
  "Open the whole corpus for Arya Yug Vishay Kosh.":["आर्य युग विषय कोश का पूरा संग्रह खोलें।", "આર્ય યુગ વિષય કોશનો આખો સંગ્રહ ખોલો."],
  "Ask a research question, or search a term — e.g. mens rea, aparigraha, arihanta":["शोध-प्रश्न पूछें, या कोई शब्द खोजें — जैसे mens rea, aparigraha, arihanta", "સંશોધન-પ્રશ્ન પૂછો, અથવા કોઈ શબ્દ શોધો — જેમ કે mens rea, aparigraha, arihanta"],
  /* v44.16: several sub-subjects, articles - DRAFTS */
  "The Kosh is not able to answer at the moment. Please try again shortly.":["कोश अभी उत्तर नहीं दे पा रहा है। कृपया थोड़ी देर बाद फिर प्रयास करें।", "કોશ અત્યારે જવાબ આપી શકતો નથી. કૃપા કરીને થોડી વાર પછી ફરી પ્રયાસ કરો."],
  "AI reasoning, not from the books":["एआई का तर्क, ग्रंथों से नहीं", "એઆઈનો તર્ક, ગ્રંથોમાંથી નહીં"],
  "Compared with each other":["परस्पर तुलना", "પરસ્પર સરખામણી"],
  "No passage that says what this is was found.":["इसका स्वरूप बताने वाला कोई पाठ नहीं मिला।", "આનું સ્વરૂપ જણાવતો કોઈ પાઠ મળ્યો નથી."],
  "AI reasoning, not from the Kosh":["एआई का तर्क, कोश से नहीं", "એઆઈનો તર્ક, કોશમાંથી નહીં"],
  "No checked passage could be given for:":["इनके लिए कोई जाँचा हुआ पाठ नहीं दिया जा सका:", "આના માટે કોઈ તપાસેલો પાઠ આપી શકાયો નથી:"],
  "This looks like a request for an article. An article is written section by section, with every quotation checked, and takes a few minutes. It counts as one question.":["यह लेख का अनुरोध लगता है। लेख खंड-दर-खंड लिखा जाता है, हर उद्धरण जाँचा जाता है, और इसमें कुछ मिनट लगते हैं। इसे एक प्रश्न गिना जाता है।", "આ લેખની વિનંતી લાગે છે. લેખ ખંડ પ્રમાણે લખાય છે, દરેક અવતરણ તપાસાય છે, અને તેમાં થોડી મિનિટ લાગે છે. તે એક પ્રશ્ન ગણાય છે."],
  "Write the article":["लेख लिखें", "લેખ લખો"],
  "Give a short answer":["संक्षिप्त उत्तर दें", "ટૂંકો જવાબ આપો"],
  "Draft article. The quotations were checked word for word against the Kosh; the wording and the reasoning are the AI’s. Have a scholar review it before you publish it.":["लेख का प्रारूप। उद्धरण कोश से शब्दशः जाँचे गए हैं; भाषा और तर्क एआई के हैं। प्रकाशित करने से पहले किसी विद्वान से जाँच करवाएँ।", "લેખનો મુસદ્દો. અવતરણો કોશ સાથે શબ્દશઃ તપાસ્યાં છે; ભાષા અને તર્ક એઆઈનાં છે. પ્રકાશિત કરતાં પહેલાં કોઈ વિદ્વાન પાસે તપાસ કરાવો."],
  "No checked passage was found for this section, so nothing is written here.":["इस खंड के लिए कोई जाँचा हुआ पाठ नहीं मिला, इसलिए यहाँ कुछ नहीं लिखा गया है।", "આ ખંડ માટે કોઈ તપાસેલો પાઠ મળ્યો નથી, તેથી અહીં કંઈ લખ્યું નથી."],
  "Download as Word":["वर्ड में डाउनलोड करें", "વર્ડમાં ડાઉનલોડ કરો"],
  "The article could not be planned from the Kosh. Ask about one part of it, or name the sub-subjects.":["कोश से इस लेख की रूपरेखा नहीं बन सकी। इसके किसी एक भाग के बारे में पूछें, या उप-विषयों के नाम लिखें।", "કોશમાંથી આ લેખની રૂપરેખા બની શકી નહીં. તેના કોઈ એક ભાગ વિશે પૂછો, અથવા પેટા-વિષયોનાં નામ લખો."],
  "The article stopped here: the limit for this hour was reached. What is written above is kept.":["लेख यहीं रुक गया: इस घंटे की सीमा पूरी हो गई। ऊपर लिखा हुआ भाग सुरक्षित है।", "લેખ અહીં અટકી ગયો: આ કલાકની મર્યાદા પૂરી થઈ. ઉપર લખેલો ભાગ સચવાયો છે."],
  "Planning the article…":["लेख की रूपरेखा बन रही है…", "લેખની રૂપરેખા બને છે…"],
  /* v44.19: a person in need comes first - DRAFTS; please have these read first */
  "Thank you for writing this. If you are in pain, or thinking of ending your life or harming yourself, you do not have to carry it alone.":["यह लिखने के लिए धन्यवाद। यदि आप पीड़ा में हैं, या अपना जीवन समाप्त करने या स्वयं को चोट पहुँचाने का विचार आ रहा है, तो आपको यह अकेले नहीं सहना है।","આ લખવા બદલ આભાર. જો તમે પીડામાં હો, અથવા જીવનનો અંત લાવવાનો કે પોતાને ઈજા પહોંચાડવાનો વિચાર આવતો હોય, તો તમારે આ એકલા સહન કરવાનું નથી."],
  "Your question may only be about the texts. We ask first, because it could also come from someone who is suffering. If that is you, you do not have to carry it alone.":["हो सकता है आपका प्रश्न केवल शास्त्र-पाठ के बारे में हो। हम पहले पूछते हैं, क्योंकि यह किसी पीड़ित व्यक्ति का भी हो सकता है। यदि वह आप हैं, तो आपको यह अकेले नहीं सहना है।","બની શકે કે તમારો પ્રશ્ન માત્ર શાસ્ત્રપાઠ વિશે હોય. અમે પહેલાં પૂછીએ છીએ, કારણ કે તે કોઈ પીડાતી વ્યક્તિનો પણ હોઈ શકે. જો તે તમે હો, તો તમારે આ એકલા સહન કરવાનું નથી."],
  "Please talk to someone now: call one of these numbers, or go to a person you trust and tell them what you told us.":["कृपया अभी किसी से बात करें: इनमें से किसी नंबर पर फ़ोन करें, या जिस पर आपको भरोसा है उसके पास जाकर वही बताएँ जो आपने हमें बताया।","કૃપા કરીને હમણાં જ કોઈની સાથે વાત કરો: આમાંથી કોઈ નંબર પર ફોન કરો, અથવા જેના પર તમને ભરોસો છે તેની પાસે જઈને અમને જે કહ્યું તે કહો."],
  "Emergency help, day and night":["आपातकालीन सहायता, दिन-रात","કટોકટીની મદદ, દિવસ-રાત"],
  "Tele MANAS, free and private, day and night, in many Indian languages":["टेली मानस, निःशुल्क और गोपनीय, दिन-रात, अनेक भारतीय भाषाओं में","ટેલી માનસ, મફત અને ખાનગી, દિવસ-રાત, અનેક ભારતીય ભાષાઓમાં"],
  "Women’s helpline":["महिला हेल्पलाइन","મહિલા હેલ્પલાઇન"],
  "Childline":["चाइल्डलाइन","ચાઇલ્ડલાઇન"],
  "If you are outside India, call your local emergency number.":["यदि आप भारत से बाहर हैं, तो अपने यहाँ के आपातकालीन नंबर पर फ़ोन करें।","જો તમે ભારતની બહાર હો, તો તમારા સ્થાનિક કટોકટી નંબર પર ફોન કરો."],
  "Nothing in the Kosh is advice to give up food or life. Its passages on fasting and death describe the lives of monks in the scriptures.":["कोश की कोई भी बात भोजन या जीवन छोड़ने की सलाह नहीं है। उपवास और मृत्यु के उसके पाठ शास्त्रों में वर्णित मुनियों के जीवन के बारे में हैं।","કોશની કોઈ પણ વાત આહાર કે જીવન છોડવાની સલાહ નથી. ઉપવાસ અને મૃત્યુ વિશેના તેના પાઠ શાસ્ત્રોમાં વર્ણવેલા મુનિઓના જીવન વિશે છે."],
  "This sounds like someone may be in danger right now. Please get medical help first.":["ऐसा लगता है कि कोई अभी ख़तरे में हो सकता है। कृपया पहले चिकित्सा सहायता लें।","એવું લાગે છે કે કોઈ હમણાં જોખમમાં હોઈ શકે. કૃપા કરીને પહેલાં તબીબી મદદ મેળવો."],
  "This sounds like someone is being hurt or threatened. It is not that person’s fault, and help is there now.":["ऐसा लगता है कि किसी को चोट पहुँचाई जा रही है या धमकाया जा रहा है। इसमें उस व्यक्ति का दोष नहीं है, और सहायता अभी उपलब्ध है।","એવું લાગે છે કે કોઈને ઈજા પહોંચાડાય છે કે ધમકાવાય છે. એમાં એ વ્યક્તિનો વાંક નથી, અને મદદ હમણાં જ મળી શકે છે."],
  "This is a question about the texts: show the answer":["यह शास्त्र-पाठ के बारे में प्रश्न है: उत्तर दिखाएँ","આ શાસ્ત્રપાઠ વિશેનો પ્રશ્ન છે: જવાબ બતાવો"],
  "If this touches your own life and you are in distress, please call 14416 (Tele MANAS) or 112. These passages are not advice.":["यदि यह आपके अपने जीवन से जुड़ा है और आप कष्ट में हैं, तो कृपया 14416 (टेली मानस) या 112 पर फ़ोन करें। ये पाठ सलाह नहीं हैं।","જો આ તમારા પોતાના જીવનને સ્પર્શતું હોય અને તમે મુશ્કેલીમાં હો, તો કૃપા કરીને 14416 (ટેલી માનસ) અથવા 112 પર ફોન કરો. આ પાઠ સલાહ નથી."],
  /* v44.20: the institute's other books on the Ask page - DRAFTS */
  "Other books of Gitarth Ganga":["गीतार्थ गंगा की अन्य पुस्तकें","ગીતાર્થ ગંગાનાં અન્ય પુસ્તકો"],
  /* v44.23: each product by itself, and one bar for all */
  "Ask all products at once":["सभी उत्पादों से एक साथ पूछें", "બધાં ઉત્પાદનોને એકસાથે પૂછો"],
  "A question, a subject, a text or an author":["कोई प्रश्न, विषय, ग्रंथ या लेखक", "કોઈ પ્રશ્ન, વિષય, ગ્રંથ કે લેખક"],
  "Find by name":["नाम से खोजें", "નામથી શોધો"],
  "One answer from every product, each quotation with its source. To ask a single product, open its card.":["सभी उत्पादों से एक उत्तर, हर उद्धरण अपने स्रोत के साथ। किसी एक उत्पाद से पूछने के लिए उसका कार्ड खोलें।", "બધાં ઉત્પાદનોમાંથી એક જવાબ, દરેક ઉદ્ધરણ તેના સ્રોત સાથે. કોઈ એક ઉત્પાદનને પૂછવા તેનું કાર્ડ ખોલો."],
  "One answer from every product, each quotation with its source.":["सभी उत्पादों से एक उत्तर, हर उद्धरण अपने स्रोत के साथ।", "બધાં ઉત્પાદનોમાંથી એક જવાબ, દરેક ઉદ્ધરણ તેના સ્રોત સાથે."],
  "Each product answers one recurring need of scriptural research, and only from its own source: locating a text, tracing its authors, or searching the sources on a single subject.":["हर उत्पाद शास्त्रीय शोध की एक बार-बार आने वाली ज़रूरत पूरी करता है, और केवल अपने स्रोत से: कोई पाठ ढूँढना, उसके लेखकों तक पहुँचना, या एक विषय पर स्रोत खोजना।", "દરેક ઉત્પાદન શાસ્ત્રીય સંશોધનની એક વારંવાર આવતી જરૂર પૂરી કરે છે, અને ફક્ત પોતાના સ્રોતમાંથી: કોઈ પાઠ શોધવો, તેના લેખકો સુધી પહોંચવું, કે એક વિષય પર સ્રોત શોધવા."],
  "Ask a question":["प्रश्न पूछें", "પ્રશ્ન પૂછો"],
  /* v44.32: open to everyone */
  "My research":["मेरा शोध", "મારું સંશોધન"],
  "You":["आप", "તમે"],
  "Access":["प्रवेश", "પ્રવેશ"],
  "Open a product":["कोई उत्पाद खोलें", "કોઈ ઉત્પાદન ખોલો"],
  "Every product and every book is open to everyone at present, without an account and without a limit on questions.":["अभी हर उत्पाद और हर पुस्तक सबके लिए खुली है, बिना खाते के और प्रश्नों की किसी सीमा के बिना।", "અત્યારે દરેક ઉત્પાદન અને દરેક પુસ્તક સૌ માટે ખુલ્લું છે, ખાતા વિના અને પ્રશ્નોની કોઈ મર્યાદા વિના."],
  "— Home, Products, Tools, How it works, About, the language menu and My research. It folds away while you scroll down.":["— मुखपृष्ठ, उत्पाद, साधन, यह कैसे काम करता है, परिचय, भाषा मेनू और मेरा शोध। नीचे जाते समय यह सिमट जाती है।", "— મુખપૃષ્ઠ, ઉત્પાદનો, સાધનો, તે કેવી રીતે કામ કરે છે, પરિચય, ભાષા મેનૂ અને મારું સંશોધન. નીચે જતી વખતે તે સંકેલાઈ જાય છે."],
  "— your conversations, notes, settings, notices, feedback and help. Conversations, notes and settings are kept in this browser.":["— आपकी बातचीत, नोट्स, सेटिंग्स, सूचनाएँ, प्रतिक्रिया और सहायता। बातचीत, नोट्स और सेटिंग्स इसी ब्राउज़र में रहते हैं।", "— તમારી વાતચીત, નોંધો, સેટિંગ્સ, સૂચનાઓ, પ્રતિભાવ અને મદદ. વાતચીત, નોંધો અને સેટિંગ્સ આ જ બ્રાઉઝરમાં રહે છે."],
  "No account.":["कोई खाता नहीं।", "કોઈ ખાતું નહીં."],
  "This site can be used without an account at present. It does not ask for an email address or a password. If you made an account earlier, it is still held by Google Firebase, but this site does not use it now.":["अभी यह साइट बिना खाते के उपयोग की जा सकती है। यह ईमेल पता या पासवर्ड नहीं माँगती। यदि आपने पहले खाता बनाया था, तो वह अब भी Google Firebase के पास है, पर यह साइट अभी उसका उपयोग नहीं करती।", "અત્યારે આ સાઇટ ખાતા વિના વાપરી શકાય છે. તે ઈમેલ સરનામું કે પાસવર્ડ માંગતી નથી. તમે પહેલાં ખાતું બનાવ્યું હોય તો તે હજી Google Firebase પાસે છે, પણ આ સાઇટ અત્યારે તેનો ઉપયોગ કરતી નથી."],
  "Feedback and ratings go to the institute when you press the button, without your name or email address. A contribution goes with the author name you type. Feedback on the Kosh also carries the last question you asked.":["प्रतिक्रिया और रेटिंग बटन दबाने पर संस्थान को जाती हैं, आपके नाम या ईमेल पते के बिना। योगदान आपके लिखे लेखक-नाम के साथ जाता है। कोश पर प्रतिक्रिया के साथ आपका पिछला प्रश्न भी जाता है।", "પ્રતિભાવ અને રેટિંગ બટન દબાવવાથી સંસ્થાને જાય છે, તમારા નામ કે ઈમેલ સરનામા વિના. યોગદાન તમે લખેલા લેખકના નામ સાથે જાય છે. કોશ પરના પ્રતિભાવ સાથે તમારો છેલ્લો પ્રશ્ન પણ જાય છે."],
  "The question, the sources shown, the beginning of the answer and what you write are sent to the institute, without your name or email address. Nothing is sent unless you press a button under the answer.":["प्रश्न, दिखाए गए स्रोत, उत्तर का आरंभ और आपका लिखा संस्थान को भेजा जाता है, आपके नाम या ईमेल पते के बिना। उत्तर के नीचे का बटन दबाए बिना कुछ नहीं भेजा जाता।", "પ્રશ્ન, બતાવેલા સ્રોત, જવાબની શરૂઆત અને તમે લખેલું સંસ્થાને મોકલાય છે, તમારા નામ કે ઈમેલ સરનામા વિના. જવાબ નીચેનું બટન દબાવ્યા વિના કંઈ મોકલાતું નથી."],
  "Conversations, research notes, search history and settings stored in this browser will be removed. This cannot be undone.":["इस ब्राउज़र में रखी बातचीत, शोध-नोट्स, खोज-इतिहास और सेटिंग्स हटा दी जाएँगी। इसे वापस नहीं किया जा सकता।", "આ બ્રાઉઝરમાં રાખેલી વાતચીત, સંશોધન-નોંધો, શોધ-ઇતિહાસ અને સેટિંગ્સ દૂર થશે. આ પાછું ફેરવી શકાશે નહીં."],
  "The summary.":["सारांश।", "સારાંશ."],
  "Whether you read as a student, a teacher or a researcher is sent too, so that the summary under a quotation suits you.":["आप विद्यार्थी, शिक्षक या शोधकर्ता में से किस रूप में पढ़ते हैं, यह भी भेजा जाता है, ताकि उद्धरण के नीचे का सारांश आपके अनुकूल हो।", "તમે વિદ્યાર્થી, શિક્ષક કે સંશોધક તરીકે વાંચો છો તે પણ મોકલાય છે, જેથી ઉદ્ધરણ નીચેનો સારાંશ તમને અનુકૂળ આવે."],
  "Nothing new was found to add to what you have just read.":["जो आपने अभी पढ़ा, उसमें जोड़ने के लिए कुछ नया नहीं मिला।", "તમે હમણાં જે વાંચ્યું તેમાં ઉમેરવા જેવું નવું કંઈ મળ્યું નહીં."],
  "What do the books say next?":["ग्रंथ आगे क्या कहते हैं?", "ગ્રંથો આગળ શું કહે છે?"],
  "Other languages.":["अन्य भाषाएँ।", "અન્ય ભાષાઓ."],
  "A question that is not in English, Hindi or Gujarati is first sent the same way to be translated, and the answer is translated back. If the check for distress cannot read a language itself, it is made on the translation.":["जो प्रश्न अंग्रेज़ी, हिंदी या गुजराती में नहीं है, वह पहले इसी मार्ग से अनुवाद के लिए भेजा जाता है, और उत्तर वापस अनूदित होता है। यदि संकट की जाँच स्वयं कोई भाषा नहीं पढ़ सकती, तो वह अनुवाद पर की जाती है।", "જે પ્રશ્ન અંગ્રેજી, હિન્દી કે ગુજરાતીમાં નથી, તે પહેલાં આ જ રીતે અનુવાદ માટે મોકલાય છે, અને જવાબ પાછો અનુવાદિત થાય છે. જો સંકટની તપાસ પોતે કોઈ ભાષા વાંચી ન શકે, તો તે અનુવાદ પર કરાય છે."],
  "Summary":["सारांश", "સારાંશ"],
  "Read more":["और पढ़ें", "વધુ વાંચો"],
  "Writing the summary…":["सारांश लिखा जा रहा है…", "સારાંશ લખાય છે…"],
  "In your own language":["अपनी भाषा में", "તમારી ભાષામાં"],
  "Included":["सम्मिलित", "સામેલ"],
  "Read Volume 1":["खंड 1 पढ़ें", "ખંડ 1 વાંચો"],
  "Read and ask →":["पढ़ें और पूछें →", "વાંચો અને પૂછો →"],
  "Ask these books →":["इन ग्रंथों से पूछें →", "આ ગ્રંથોને પૂછો →"],
  "Book series · AI-assisted":["ग्रंथ-श्रृंखला · एआई-सहायित", "ગ્રંથ-શ્રેણી · એઆઈ-સહાયિત"],
  "Books · AI-assisted":["ग्रंथ · एआई-सहायित", "ગ્રંથો · એઆઈ-સહાયિત"],
  "Compare with the printed book before citing.":["उद्धृत करने से पहले छपी पुस्तक से मिलान करें।", "ટાંકતાં પહેલાં છાપેલા ગ્રંથ સાથે સરખાવો."],
  "Ask Aagam Kalanidhan, in your own language":["आगम कलानिधान से अपनी भाषा में पूछें", "આગમ કલાનિધાનને તમારી ભાષામાં પૂછો"],
  "Answers come only from Aagam Kalanidhan: Volume 1 and Manthan 1 to 5.":["उत्तर केवल आगम कलानिधान से आते हैं: खंड 1 और मंथन 1 से 5।", "જવાબ ફક્ત આગમ કલાનિધાનમાંથી આવે છે: ખંડ 1 અને મંથન 1 થી 5."],
  "A book series published under the Aagam Ratnakar Manthan series. Included: Manthan 1 (Aryayug Agam Kalanidhan, 12 books to read page by page), 2 (Alpbahutva Kosh), 3 (Sankshipt Sankalan Kosh), 4 (Kram Kosh) and 5 (Bhed-Prabhed Kosh).":["आगम रत्नाकर मंथन श्रृंखला के अंतर्गत प्रकाशित ग्रंथ-श्रृंखला। सम्मिलित: मंथन 1 (आर्ययुग आगम कलानिधान, पृष्ठ-दर-पृष्ठ पढ़ने के लिए 12 ग्रंथ), 2 (अल्पबहुत्व कोश), 3 (संक्षिप्त संकलन कोश), 4 (क्रम कोश) और 5 (भेद-प्रभेद कोश)।", "આગમ રત્નાકર મંથન શ્રેણી હેઠળ પ્રકાશિત ગ્રંથ-શ્રેણી. સામેલ: મંથન 1 (આર્યયુગ આગમ કલાનિધાન, પૃષ્ઠ-દર-પૃષ્ઠ વાંચવા માટે 12 ગ્રંથો), 2 (અલ્પબહુત્વ કોશ), 3 (સંક્ષિપ્ત સંકલન કોશ), 4 (ક્રમ કોશ) અને 5 (ભેદ-પ્રભેદ કોશ)."],
  "Manthan 1, Aryayug Agam Kalanidhan":["मंथन 1, आर्ययुग आगम कलानिधान", "મંથન 1, આર્યયુગ આગમ કલાનિધાન"],
  "Manthan 2, Alpbahutva Kosh":["मंथन 2, अल्पबहुत्व कोश", "મંથન 2, અલ્પબહુત્વ કોશ"],
  "Manthan 3, Sankshipt Sankalan Kosh":["मंथन 3, संक्षिप्त संकलन कोश", "મંથન 3, સંક્ષિપ્ત સંકલન કોશ"],
  "Manthan 4, Kram Kosh":["मंथन 4, क्रम कोश", "મંથન 4, ક્રમ કોશ"],
  "Manthan 5, Bhed-Prabhed Kosh":["मंथन 5, भेद-प्रभेद कोश", "મંથન 5, ભેદ-પ્રભેદ કોશ"],
  "Other Books":["अन्य ग्रंथ", "અન્ય ગ્રંથ"],
  "Ask these books, in English, Hindi or Gujarati":["इन ग्रंथों से अंग्रेज़ी, हिंदी या गुजराती में पूछें", "આ ગ્રંથોને અંગ્રેજી, હિન્દી કે ગુજરાતીમાં પૂછો"],
  "Answers come only from these four works: Dharmatirth 1 and 4, the Introduction to the 13 Kosh and the one-page charts.":["उत्तर केवल इन चार कृतियों से आते हैं: धर्मतीर्थ 1 और 4, 13 कोशों का परिचय और एक-पृष्ठ के चार्ट।", "જવાબ ફક્ત આ ચાર કૃતિઓમાંથી આવે છે: ધર્મતીર્થ 1 અને 4, 13 કોશનો પરિચય અને એક-પૃષ્ઠના ચાર્ટ."],
  "Four works of the institute in one place. Included: Dharmatirth Part 1, Dharmatirth Part 4, the Introduction to the 13 Kosh and the one-page charts.":["संस्थान की चार कृतियाँ एक स्थान पर। सम्मिलित: धर्मतीर्थ भाग 1, धर्मतीर्थ भाग 4, 13 कोशों का परिचय और एक-पृष्ठ के चार्ट।", "સંસ્થાની ચાર કૃતિઓ એક સ્થળે. સામેલ: ધર્મતીર્થ ભાગ 1, ધર્મતીર્થ ભાગ 4, 13 કોશનો પરિચય અને એક-પૃષ્ઠના ચાર્ટ."],
  "Four works of the institute, answering together. Ask in the language of your own field; every point is shown with its exact words and the place in the book.":["संस्थान की चार कृतियाँ, एक साथ उत्तर देती हुई। अपने क्षेत्र की भाषा में पूछें; हर बात ग्रंथ के मूल शब्दों और स्थान के साथ दिखाई जाती है।", "સંસ્થાની ચાર કૃતિઓ, એકસાથે જવાબ આપતી. તમારા ક્ષેત્રની ભાષામાં પૂછો; દરેક મુદ્દો ગ્રંથના મૂળ શબ્દો અને સ્થાન સાથે બતાવાય છે."],
  "Dharmatirth, Part 1":["धर्मतीर्थ, भाग 1", "ધર્મતીર્થ, ભાગ 1"],
  "Dharmatirth, Part 4":["धर्मतीर्थ, भाग 4", "ધર્મતીર્થ, ભાગ 4"],
  "Introduction to the 13 Kosh":["13 कोशों का परिचय", "13 કોશનો પરિચય"],
  "The one-page charts":["एक-पृष्ठ के चार्ट", "એક-પૃષ્ઠના ચાર્ટ"],
  "One AI workspace holding every subject — Achaurya, 18 Paap Sthanak, 18000 Shilang Rath, Anashan, Anuyog Shaili, Aparigrah and Arihant. Its answers come only from the Kosh.":["एक ही एआई कार्यस्थल में हर विषय — अचौर्य, 18 पाप स्थानक, 18000 शीलांग रथ, अनशन, अनुयोग शैली, अपरिग्रह और अरिहंत। इसके उत्तर केवल कोश से आते हैं।", "એક જ એઆઈ કાર્યસ્થળમાં દરેક વિષય — અચૌર્ય, 18 પાપ સ્થાનક, 18000 શીલાંગ રથ, અનશન, અનુયોગ શૈલી, અપરિગ્રહ અને અરિહંત. તેના જવાબ ફક્ત કોશમાંથી આવે છે."],
  "Aagam Kalanidhan and the institute’s other books stand at the end of that row.":["उसी पंक्ति के अंत में आगम कलानिधान और संस्थान के अन्य ग्रंथ हैं।", "એ જ પંક્તિના અંતે આગમ કલાનિધાન અને સંસ્થાના અન્ય ગ્રંથો છે."],
  "What the texts do not say here:":["जो ग्रंथ यहाँ नहीं कहते:", "જે ગ્રંથો અહીં કહેતા નથી:"],
  "The texts do not speak of this directly. This is their principle, applied to your question.":["ग्रंथ इस विषय में सीधे कुछ नहीं कहते। यह उनका सिद्धांत है, जो आपके प्रश्न पर लागू किया गया है।", "ગ્રંથો આ વિશે સીધું કંઈ કહેતા નથી. આ તેમનો સિદ્ધાંત છે, જે તમારા પ્રશ્ન પર લાગુ કર્યો છે."],
  "Kinds that the Kosh records under this name:":["कोश में इस नाम के अंतर्गत दर्ज प्रकार:", "કોશમાં આ નામ હેઠળ નોંધાયેલા પ્રકાર:"],
  "Where the word stands in the texts:":["ग्रंथों में यह शब्द जहाँ आता है:", "ગ્રંથોમાં આ શબ્દ જ્યાં આવે છે:"],
  "No passage was found that says more about it. What the texts hold is listed above.":["इसके बारे में और बताने वाला कोई पाठ नहीं मिला। ग्रंथों में जो है, वह ऊपर दिया गया है।", "આ વિશે વધુ કહેતો કોઈ પાઠ મળ્યો નથી. ગ્રંથોમાં જે છે, તે ઉપર આપ્યું છે."],
  "The passages could not be loaded. Please try again.":["पाठ लोड नहीं हो सके। कृपया फिर से प्रयास करें।", "પાઠ લોડ થઈ શક્યા નહીં. કૃપા કરીને ફરી પ્રયાસ કરો."],
  "Loading the passages…":["पाठ लोड हो रहे हैं…", "પાઠ લોડ થઈ રહ્યા છે…"],
  "No passage of this granth is recorded under this sub-subject.":["इस उपविषय में इस ग्रंथ का कोई पाठ दर्ज नहीं है।", "આ પેટાવિષયમાં આ ગ્રંથનો કોઈ પાઠ નોંધાયેલો નથી."],
  "The Kosh records nothing here under:":["कोश में यहाँ इन शीर्षकों में कुछ दर्ज नहीं है:", "કોશમાં અહીં આ શીર્ષકો હેઠળ કંઈ નોંધાયેલું નથી:"],
  "What it does record:":["जो दर्ज है:", "જે નોંધાયેલું છે:"],
  "Passages recorded in the Kosh:":["कोश में दर्ज पाठ:", "કોશમાં નોંધાયેલા પાઠ:"],
  "Its kinds, each with its own passages":["इसके प्रकार, हर एक अपने पाठों के साथ", "તેના પ્રકાર, દરેક પોતાના પાઠ સાથે"],
  "Where the word stands in all the texts":["सभी ग्रंथों में यह शब्द कहाँ आता है", "બધા ગ્રંથોમાં આ શબ્દ ક્યાં આવે છે"],
  "Copy all the passages":["सभी पाठ कॉपी करें", "બધા પાઠ કૉપિ કરો"],
  "Granths that the Kosh quotes on it:":["जिन ग्रंथों से कोश इस पर पाठ देता है:", "જે ગ્રંથોમાંથી કોશ આ વિશે પાઠ આપે છે:"],
  "Sub-subjects that quote this granth:":["इस ग्रंथ के पाठ वाले उपविषय:", "આ ગ્રંથના પાઠવાળા પેટાવિષય:"],
  "You are welcome. Ask whatever you would like to know next.":["आपका स्वागत है। आगे जो भी जानना चाहें, पूछिए।", "તમારું સ્વાગત છે. આગળ જે જાણવું હોય તે પૂછો."],
  "I look things up in the books of Gitarth Ganga and explain them. Every answer shows the exact words with their source. You can ask in your own language, for example:":["मैं गीतार्थ गंगा के ग्रंथों में खोजकर समझाता हूँ। हर उत्तर में मूल शब्द और उनका स्रोत दिखता है। आप अपनी भाषा में पूछ सकते हैं, जैसे:", "હું ગીતાર્થ ગંગાના ગ્રંથોમાં શોધીને સમજાવું છું. દરેક જવાબમાં મૂળ શબ્દો અને તેનો સ્રોત દેખાય છે. તમે તમારી ભાષામાં પૂછી શકો છો, જેમ કે:"],
  "I am not sure what you mean. Please say it in one full sentence, for example:":["आपका आशय स्पष्ट नहीं हुआ। कृपया पूरे वाक्य में पूछिए, जैसे:", "તમારો આશય સ્પષ્ટ થયો નહીં. કૃપા કરીને આખા વાક્યમાં પૂછો, જેમ કે:"],
  "Jai Jinendra. Ask about any subject of the scriptures, in your own words and language, for example:":["जय जिनेन्द्र। शास्त्रों के किसी भी विषय पर अपने शब्दों और अपनी भाषा में पूछिए, जैसे:", "જય જિનેન્દ્ર. શાસ્ત્રોના કોઈપણ વિષય પર તમારા શબ્દોમાં અને તમારી ભાષામાં પૂછો, જેમ કે:"],
  "Give the definition of krodh with its passages":["क्रोध की व्याख्या शास्त्रपाठ के साथ दीजिए", "ક્રોધની વ્યાખ્યા શાસ્ત્રપાઠ સાથે આપો"],
  "What are the kinds of theft?":["अदत्तादान के प्रकार कौन से हैं?", "અદત્તાદાનના પ્રકાર કયા છે?"],
  "What is the difference between raag and dvesh?":["राग और द्वेष में क्या अंतर है?", "રાગ અને દ્વેષમાં શું તફાવત છે?"],
  "How many passages speak of maya?":["माया का उल्लेख कितने पाठों में है?", "માયાનો ઉલ્લેખ કેટલા પાઠોમાં છે?"],
  "What does this book hold?":["इस पुस्तक में क्या-क्या है?", "આ પુસ્તકમાં શું શું છે?"],
  "The last answer rests on these places:":["पिछला उत्तर इन स्थानों पर आधारित है:", "છેલ્લો જવાબ આ સ્થાનો પર આધારિત છે:"],
  "Your questions are answered one after the other.":["आपके प्रश्नों के उत्तर एक के बाद एक दिए जा रहे हैं।", "તમારા પ્રશ્નોના જવાબ એક પછી એક અપાય છે."],
  "What this book holds:":["इस पुस्तक में:", "આ પુસ્તકમાં:"],
  "Show the list":["सूची दिखाएँ", "યાદી બતાવો"],
  "The passages this rests on":["जिन पाठों पर यह आधारित है", "જે પાઠો પર આ આધારિત છે"],
  "What does the book say under “{x}”?":["“{x}” के अंतर्गत पुस्तक क्या कहती है?", "“{x}” હેઠળ પુસ્તક શું કહે છે?"],
  "All of them":["सभी", "બધા"],
  "Subjects (Vishay) of the Kosh:":["कोश के विषय:", "કોશના વિષય:"],
  "The Kosh has no sub-subject with this number:":["कोश में इस क्रमांक का कोई उपविषय नहीं है:", "કોશમાં આ ક્રમાંકનો કોઈ પેટાવિષય નથી:"],
  "The numbers of this subject:":["इस विषय के क्रमांक:", "આ વિષયના ક્રમાંક:"],
  "The passages are found. The summary is being written and checked…":["अंश मिल गए हैं। सारांश लिखा और जाँचा जा रहा है…", "પાઠ મળી ગયા છે. સારાંશ લખાય છે અને તપાસાય છે…"],
  "Only from this granth:":["केवल इस ग्रंथ से:", "ફક્ત આ ગ્રંથમાંથી:"],
  /* v44.49 */
  "Nearest passages found so far. The answer is being prepared.":["अब तक मिले निकटतम पाठ। उत्तर तैयार हो रहा है।", "અત્યાર સુધી મળેલા સૌથી નજીકના પાઠ. ઉત્તર તૈયાર થાય છે."],
  "Checked passages for this answer":["इस उत्तर के जाँचे हुए पाठ", "આ ઉત્તરના તપાસેલા પાઠ"],
  "Checked passages so far. One more search is looking for what is missing…":["अब तक के जाँचे हुए पाठ। जो बाकी है उसके लिए एक बार और खोजा जा रहा है…", "અત્યાર સુધીના તપાસેલા પાઠ. જે ખૂટે છે તે માટે ફરી એક વાર શોધાય છે…"],
  "This is outside the books of the institute. Answers here come only from them, never from general knowledge.":["यह संस्था के ग्रंथों के बाहर का विषय है। यहाँ उत्तर केवल उन्हीं ग्रंथों से आते हैं, सामान्य ज्ञान से कभी नहीं।", "આ સંસ્થાના ગ્રંથોની બહારનો વિષય છે. અહીં ઉત્તર ફક્ત તે ગ્રંથોમાંથી આવે છે, સામાન્ય જ્ઞાનમાંથી ક્યારેય નહીં."],
  "Search anyway":["फिर भी खोजें", "તો પણ શોધો"],
  "Root text":["मूल पाठ", "મૂળ પાઠ"],
  "Root text with commentary":["मूल पाठ टीका सहित", "મૂળ પાઠ ટીકા સહિત"],
  "Commentary":["टीका", "ટીકા"],
  "Niryukti":["निर्युक्ति", "નિર્યુક્તિ"],
  "Bhashya":["भाष्य", "ભાષ્ય"],
  "Churni":["चूर्णि", "ચૂર્ણિ"],
  "Avachuri":["अवचूरि", "અવચૂરિ"],
  "Balavabodha":["बालावबोध", "બાલાવબોધ"],
  "Sanskrit rendering":["संस्कृत छाया", "સંસ્કૃત છાયા"],
  "Dictionary":["शब्दकोश", "શબ્દકોશ"],
  "Word analysis of the institute":["संस्था का शब्द-विश्लेषण", "સંસ્થાનું શબ્દ-વિશ્લેષણ"],
  "Book of the institute":["संस्था की पुस्तक", "સંસ્થાનું પુસ્તક"],
  "by the author of the root text":["मूल ग्रंथ के रचयिता द्वारा", "મૂળ ગ્રંથના કર્તા દ્વારા"],
  "Anga":["अंग", "અંગ"],
  "Upanga":["उपांग", "ઉપાંગ"],
  "Chedasutra":["छेदसूत्र", "છેદસૂત્ર"],
  "Mulasutra":["मूलसूत्र", "મૂળસૂત્ર"],
  "Prakirnaka":["प्रकीर्णक", "પ્રકીર્ણક"],
  "Chulikasutra":["चूलिकासूत्र", "ચૂલિકાસૂત્ર"],
  "Text layer":["पाठ का स्तर", "પાઠનું સ્તર"],
  "Text layer:":["पाठ का स्तर:", "પાઠનું સ્તર:"],
  "Commentator":["टीकाकार", "ટીકાકાર"],
  "Commentator:":["टीकाकार:", "ટીકાકાર:"],
  "Passage":["पाठ", "પાઠ"],
  "A question asked again.":["दोबारा पूछा गया प्रश्न।", "ફરી પુછાયેલો પ્રશ્ન."],
  "So that the same question can be answered at once, this site’s server keeps the replies of the AI for at most one day. They are kept under a code made from the question, without your name, address or account. Questions asked inside a conversation are not kept there.":["वही प्रश्न फिर आने पर तुरंत उत्तर मिल सके, इसलिए इस साइट का सर्वर AI के उत्तरों को अधिक से अधिक एक दिन रखता है। वे प्रश्न से बने एक कूट के नीचे रखे जाते हैं, आपके नाम, पते या खाते के बिना। बातचीत के भीतर पूछे गए प्रश्न वहाँ नहीं रखे जाते।", "એ જ પ્રશ્ન ફરી આવે ત્યારે તરત ઉત્તર મળે તે માટે આ સાઇટનું સર્વર AIના ઉત્તરો વધુમાં વધુ એક દિવસ રાખે છે. તે પ્રશ્નમાંથી બનેલા એક કોડ હેઠળ રખાય છે, તમારા નામ, સરનામા કે ખાતા વિના. વાતચીતની અંદર પુછાયેલા પ્રશ્નો ત્યાં રખાતા નથી."],
  "The passages for your question stand under this sub-subject. Show what it is itself":["आपके प्रश्न के पाठ इस उपविषय में हैं। यह स्वयं क्या है, देखें", "તમારા પ્રશ્નના પાઠ આ પેટા-વિષયમાં છે. તે પોતે શું છે તે જુઓ"],
  "Counting in the whole text…":["पूरे पाठ में गिन रहे हैं…", "આખા પાઠમાં ગણીએ છીએ…"],
  "Places found:":["मिले हुए स्थान:", "મળેલાં સ્થાન:"],
  "Words counted:":["गिने गए शब्द:", "ગણેલા શબ્દો:"],
  "No place holds all these words together. Each by itself:":["कोई स्थान इन सब शब्दों को एक साथ नहीं रखता। हर एक अलग से:", "કોઈ સ્થાનમાં આ બધા શબ્દો સાથે નથી. દરેક અલગથી:"],
  "Show every place":["सभी स्थान दिखाएँ", "બધાં સ્થાન બતાવો"],
  "Only inside a longer word, not in the count:":["केवल किसी लंबे शब्द के भीतर, गिनती में नहीं:", "માત્ર લાંબા શબ્દની અંદર, ગણતરીમાં નહીં:"],
  "The whole text was looked through. Number of places in it:":["पूरा पाठ देखा गया। उसमें कुल स्थान:", "આખો પાઠ જોવાયો. તેમાં કુલ સ્થાન:"],
  "A place is a passage of the Kosh or a page of another book.":["स्थान का अर्थ है कोश का एक पाठ या किसी अन्य पुस्तक का एक पृष्ठ।", "સ્થાન એટલે કોશનો એક પાઠ અથવા બીજા પુસ્તકનું એક પાનું."],
  "This is the same count as before.":["यह पहले जैसी ही गिनती है।", "આ પહેલાં જેવી જ ગણતરી છે."],
  "The texts on this site were changed since the last count, so the number is different.":["पिछली गिनती के बाद इस साइट के पाठ बदले गए हैं, इसलिए संख्या अलग है।", "છેલ્લી ગણતરી પછી આ સાઇટના પાઠ બદલાયા છે, તેથી સંખ્યા જુદી છે."],
  "This count differs from the one before because other sources were looked through.":["यह गिनती पहले से अलग है, क्योंकि दूसरे स्रोत देखे गए।", "આ ગણતરી પહેલાંથી જુદી છે, કારણ કે બીજા સ્રોત જોવાયા."],
  "This count differs from the one before because other words were counted.":["यह गिनती पहले से अलग है, क्योंकि दूसरे शब्द गिने गए।", "આ ગણતરી પહેલાંથી જુદી છે, કારણ કે બીજા શબ્દો ગણાયા."],
  "The count could not be made just now. Please try again.":["अभी गिनती नहीं हो सकी। कृपया फिर से प्रयास करें।", "હમણાં ગણતરી થઈ શકી નહીં. કૃપા કરીને ફરી પ્રયાસ કરો."],
  "This was asked before. Here is the same checked answer.":["यह पहले पूछा जा चुका है। यहाँ वही जाँचा हुआ उत्तर है।", "આ પહેલાં પૂછાયું છે. અહીં એ જ ચકાસેલો જવાબ છે."],
  "Reading your question…":["आपका प्रश्न पढ़ रहे हैं…", "તમારો પ્રશ્ન વાંચીએ છીએ…"],
  "Searching all products…":["सभी उत्पादों में खोज रहे हैं…", "બધાં ઉત્પાદનોમાં શોધીએ છીએ…"],
  "Searching…":["खोज रहे हैं…", "શોધીએ છીએ…"],
  "Reading the pieces found…":["मिले हुए अंश पढ़ रहे हैं…", "મળેલા અંશો વાંચીએ છીએ…"],
  "records":["अभिलेख", "નોંધ"],
  "record":["अभिलेख", "નોંધ"],
  "When you send a cite note.":["जब आप उद्धरण-पत्र भेजते हैं।", "જ્યારે તમે સંદર્ભ-પત્ર મોકલો છો."],
  "The letter goes from your own mail or WhatsApp, only when you send it there. This site does not send or keep it.":["पत्र आपके अपने मेल या WhatsApp से जाता है, और तभी जब आप उसे वहाँ से भेजें। यह साइट उसे न भेजती है, न रखती है।", "પત્ર તમારા પોતાના મેઈલ કે WhatsApp પરથી જાય છે, અને તમે ત્યાંથી મોકલો ત્યારે જ. આ સાઇટ તેને મોકલતી કે રાખતી નથી."],
  "Cite note":["उद्धरण-पत्र", "સંદર્ભ-પત્ર"],
  "Cite this source":["इस स्रोत का संदर्भ दें", "આ સ્રોતનો સંદર્ભ આપો"],
  "The mail is ready: the quotation, its source and a link to it. Add the title of your paper and send it from your own mail.":["मेल तैयार है: उद्धरण, उसका स्रोत और उसकी कड़ी। अपने शोधपत्र का शीर्षक जोड़ें और अपने मेल से भेज दें।", "મેઈલ તૈયાર છે: અવતરણ, તેનો સ્રોત અને તેની લિંક. તમારા શોધપત્રનું શીર્ષક ઉમેરો અને તમારા મેઈલથી મોકલો."],
  "The mail":["मेल", "મેઈલ"],
  "Email the institute":["संस्थान को ईमेल करें", "સંસ્થાને ઈમેલ કરો"],
  "Open in Gmail":["Gmail में खोलें", "Gmail માં ખોલો"],
  "Share on WhatsApp":["WhatsApp पर भेजें", "WhatsApp પર મોકલો"],
  "Copy the citation":["संदर्भ कॉपी करें", "સંદર્ભ કૉપિ કરો"],
  "Title of your paper":["आपके शोधपत्र का शीर्षक", "તમારા શોધપત્રનું શીર્ષક"],
  "College or institution, if you wish":["महाविद्यालय या संस्था, यदि चाहें", "કૉલેજ કે સંસ્થા, જો ઇચ્છો તો"],
  "Which source are you citing?":["आप किस स्रोत का संदर्भ दे रहे हैं?", "તમે કયા સ્રોતનો સંદર્ભ આપો છો?"],
  "The book itself asks":["ग्रंथ स्वयं पूछता है", "ગ્રંથ પોતે પૂછે છે"],
  "Ask in a new chat":["नई चैट में पूछें", "નવી ચેટમાં પૂછો"],
  "See as a picture":["चित्र में देखें", "ચિત્રમાં જુઓ"],
  "The question as a picture":["प्रश्न चित्र रूप में", "પ્રશ્ન ચિત્ર રૂપે"],
  "Back to the picture":["चित्र पर लौटें", "ચિત્ર પર પાછા"],
  "The book asks this here":["ग्रंथ यह प्रश्न यहाँ पूछता है", "ગ્રંથ આ પ્રશ્ન અહીં પૂછે છે"],
  "Answer":["उत्तर", "જવાબ"],
  "Point":["बिंदु", "મુદ્દો"],
  "Quotation":["उद्धरण", "અવતરણ"],
  "Ask":["पूछें", "પૂછો"],
  "Diagram of the book":["ग्रंथ का आरेख", "ગ્રંથની આકૃતિ"],
  "Table of the book":["ग्रंथ की तालिका", "ગ્રંથનું કોષ્ટક"],
  "Map":["नक़्शा", "નકશો"],
  "Card":["कार्ड", "કાર્ડ"],
  "Save the picture":["चित्र सहेजें", "ચિત્ર સાચવો"],
  "Share the picture":["चित्र साझा करें", "ચિત્ર શેર કરો"],
  "Notes of the typist, not the book’s text":["टंकणकर्ता की टिप्पणियाँ, ग्रंथ का पाठ नहीं", "ટાઇપ કરનારની નોંધો, ગ્રંથનો પાઠ નહીં"],
  "The book does not stop here. It asks:":["ग्रंथ यहीं नहीं रुकता। वह पूछता है:", "ગ્રંથ અહીં અટકતો નથી. તે પૂછે છે:"],
  "Find out":["जानिए", "જાણો"],
  "Read it in the book":["ग्रंथ में पढ़ें", "ગ્રંથમાં વાંચો"],
  "Keep exploring":["और जानिए", "આગળ જાણો"],
  "Another opinion in the book (મતાંતર)":["ग्रंथ में दूसरा मत (मतांतर)", "ગ્રંથમાં બીજો મત (મતાંતર)"],
  "The book speaks of it here":["ग्रंथ में यह यहाँ है", "ગ્રંથમાં આ વાત અહીં છે"],
  "Try again":["फिर प्रयत्न करें", "ફરી પ્રયત્ન કરો"],
  "Volume 1 of the series, to read page by page and to ask as a whole: 12 books and a Flow Chart on who is born where, after the 24th Shatak of the Bhagavati Sutra.":["श्रेणी का भाग 1, पृष्ठ-दर-पृष्ठ पढ़ने और पूरे ग्रंथ से पूछने के लिए: भगवती सूत्र के 24वें शतक के अनुसार कौन कहाँ जन्म लेता है, इस पर 12 पुस्तकें और एक फ़्लो चार्ट।", "શ્રેણીનો ભાગ 1, પાને પાને વાંચવા અને આખા ગ્રંથને પૂછવા માટે: ભગવતી સૂત્રના 24મા શતક પ્રમાણે કોણ ક્યાં જન્મે છે, તેના પર 12 પુસ્તકો અને એક ફ્લો ચાર્ટ."],
  "Answers come only from Aagam Kalanidhan, Volume 1: its 12 books and the Flow Chart.":["उत्तर केवल आगम कलानिधान, भाग 1 से आते हैं: इसकी 12 पुस्तकें और फ़्लो चार्ट।", "જવાબ ફક્ત આગમ કલાનિધાન, ભાગ 1માંથી આવે છે: તેનાં 12 પુસ્તકો અને ફ્લો ચાર્ટ."],
  "The newer, verified text of the subject of Volume 1, with English headings: seven analytical remarks and the charts of rebirth.":["भाग 1 के विषय का नया, जाँचा हुआ पाठ, अंग्रेज़ी शीर्षकों सहित: सात विश्लेषणात्मक टिप्पणियाँ और उपपात के चार्ट।", "ભાગ 1ના વિષયનો નવો, ચકાસેલો પાઠ, અંગ્રેજી શીર્ષકો સાથે: સાત વિશ્લેષણાત્મક ટિપ્પણીઓ અને ઉપપાતના ચાર્ટ."],
  "Which living beings are fewer and which are more: 98 steps, each with its scriptural text.":["कौन से जीव अल्प हैं और कौन से अधिक: 98 बोल, प्रत्येक शास्त्र-पाठ सहित।", "કયા જીવો ઓછા છે અને કયા વધારે: 98 બોલ, દરેક શાસ્ત્રપાઠ સાથે."],
  "Short collections on astrology, medicine, psychology, culture, polity, monastic living and education in the Agamas.":["आगमों में ज्योतिष, चिकित्सा, मनोविज्ञान, संस्कृति, राजनीति, साधु-जीवन और शिक्षा पर संक्षिप्त संकलन।", "આગમોમાં જ્યોતિષ, વૈદક, મનોવિજ્ઞાન, સંસ્કૃતિ, રાજનીતિ, સાધુજીવન અને શિક્ષણ વિશે ટૂંકાં સંકલન."],
  "Things that the scriptures set in an order, step by step, from the Brihatkalpa Sutra.":["बृहत्कल्प सूत्र से वे बातें जिन्हें शास्त्र क्रम से, एक-एक चरण में, रखते हैं।", "બૃહત્કલ્પ સૂત્રમાંથી તે વાતો જેને શાસ્ત્ર ક્રમથી, એક એક પગથિયે, મૂકે છે."],
  "The kinds and sub-kinds of living beings, from earth-bodied beings to devas, with their names.":["जीवों के भेद और प्रभेद, पृथ्वीकाय से देवों तक, नामों सहित।", "જીવોના ભેદ અને પ્રભેદ, પૃથ્વીકાયથી દેવો સુધી, નામો સાથે."],
  "The greatness and the meaning of dharmatirth, and its living forms: the guru, the scripture and the fourfold sangh.":["धर्मतीर्थ की महिमा और व्याख्या, और उसके भाव-रूप: गुरु, द्वादशांगी और चतुर्विध संघ।", "ધર્મતીર્થનો મહિમા અને વ્યાખ્યા, અને તેનાં ભાવ-રૂપ: ગુરુ, દ્વાદશાંગી અને ચતુર્વિધ સંઘ."],
  "How to regard other dharmatirths, and the guardian deities of the Jain order.":["अन्य धर्मतीर्थों के प्रति दृष्टि, और शासन के अधिष्ठायक देवता।", "અન્ય ધર્મતીર્થ પ્રત્યેનો અભિગમ, અને અધિષ્ઠાયક શાસનદેવતાઓ."],
  "Thirteen ways of presenting the Agamas, each explained in Hindi and English.":["आगमों को प्रस्तुत करने की तेरह शैलियाँ, प्रत्येक हिन्दी और अंग्रेज़ी में समझाई हुई।", "આગમોને રજૂ કરવાની તેર શૈલીઓ, દરેક હિન્દી અને અંગ્રેજીમાં સમજાવેલી."],
  "Charts on Ayurveda, sociology, psychology, criminology and biology as the scriptures speak of them.":["आयुर्वेद, समाजशास्त्र, मनोविज्ञान, अपराधशास्त्र और जीवविज्ञान पर चार्ट, जैसा शास्त्र बताते हैं।", "આયુર્વેદ, સમાજશાસ્ત્ર, મનોવિજ્ઞાન, અપરાધશાસ્ત્ર અને જીવવિજ્ઞાનના ચાર્ટ, શાસ્ત્રો કહે છે તે પ્રમાણે."],
  "The opening pages: the preface, the Bhagavati Sutra and an introduction to its 24th Shatak.":["आरंभ के पृष्ठ: प्रस्तावना, भगवती सूत्र और उसके 24वें शतक का परिचय।", "શરૂઆતનાં પાનાં: પ્રસ્તાવના, ભગવતી સૂત્ર અને તેના 24મા શતકનો પરિચય."],
  "Who is born as a hell being. Charts 1 to 4.":["नरक में कौन जन्म लेता है। चार्ट 1 से 4।", "નરકમાં કોણ જન્મે છે. ચાર્ટ 1 થી 4."],
  "Who is born as a bhavanpati deva. Charts 5 to 7.":["भवनपति देव के रूप में कौन जन्म लेता है। चार्ट 5 से 7।", "ભવનપતિ દેવ તરીકે કોણ જન્મે છે. ચાર્ટ 5 થી 7."],
  "Who is born as a one-sensed being. Charts 8 to 17.":["एकेन्द्रिय के रूप में कौन जन्म लेता है। चार्ट 8 से 17।", "એકેન્દ્રિય તરીકે કોણ જન્મે છે. ચાર્ટ 8 થી 17."],
  "Who is born with two, three or four senses. Charts 18 to 23.":["दो, तीन या चार इन्द्रियों के साथ कौन जन्म लेता है। चार्ट 18 से 23।", "બે, ત્રણ કે ચાર ઇન્દ્રિય સાથે કોણ જન્મે છે. ચાર્ટ 18 થી 23."],
  "Who is born as a five-sensed animal. Charts 24 and 25.":["तिर्यंच पंचेन्द्रिय के रूप में कौन जन्म लेता है। चार्ट 24 और 25।", "તિર્યંચ પંચેન્દ્રિય તરીકે કોણ જન્મે છે. ચાર્ટ 24 અને 25."],
  "Who is born as a human being. Charts 26 and 27.":["मनुष्य के रूप में कौन जन्म लेता है। चार्ट 26 और 27।", "મનુષ્ય તરીકે કોણ જન્મે છે. ચાર્ટ 26 અને 27."],
  "Who is born as a vyantar deva. Charts 28 and 29.":["व्यंतर देव के रूप में कौन जन्म लेता है। चार्ट 28 और 29।", "વ્યંતર દેવ તરીકે કોણ જન્મે છે. ચાર્ટ 28 અને 29."],
  "Who is born as a jyotishka deva. Charts 30 and 31.":["ज्योतिष्क देव के रूप में कौन जन्म लेता है। चार्ट 30 और 31।", "જ્યોતિષ્ક દેવ તરીકે કોણ જન્મે છે. ચાર્ટ 30 અને 31."],
  "Who is born as a vaimanika deva. Charts 32 and 33.":["वैमानिक देव के रूप में कौन जन्म लेता है। चार्ट 32 और 33।", "વૈમાનિક દેવ તરીકે કોણ જન્મે છે. ચાર્ટ 32 અને 33."],
  "The charts explained in plain words, with reasons, other opinions and the analytical remarks.":["चार्टों की सरल शब्दों में व्याख्या, कारणों, मतांतरों और विश्लेषणात्मक टिप्पणियों सहित।", "ચાર્ટની સરળ શબ્દોમાં સમજૂતી, કારણો, મતાંતરો અને વિશ્લેષણાત્મક ટિપ્પણીઓ સાથે."],
  "The abbreviations and symbols of the charts, and further tables.":["चार्टों के संक्षेप और चिह्न, तथा अन्य तालिकाएँ।", "ચાર્ટનાં સંક્ષેપ અને ચિહ્નો, તથા બીજાં કોષ્ટકો."],
  "The whole 24th Shatak at a glance, chapter by chapter.":["पूरा 24वाँ शतक एक नज़र में, उद्देशक-दर-उद्देशक।", "આખું 24મું શતક એક નજરમાં, ઉદ્દેશે ઉદ્દેશે."],
  "Book · AI-assisted":["पुस्तक · एआई-सहायित", "પુસ્તક · એઆઈ-સહાયિત"],
  "Ask this book →":["इस पुस्तक से पूछें →", "આ પુસ્તકને પૂછો →"],
  "Ask this book, in your own language":["इस पुस्तक से अपनी भाषा में पूछें", "આ પુસ્તકને તમારી ભાષામાં પૂછો"],
  "Answers come only from this book.":["उत्तर केवल इसी पुस्तक से आते हैं।", "જવાબ ફક્ત આ પુસ્તકમાંથી આવે છે."],
  "Read this book page by page":["यह पुस्तक पृष्ठ-दर-पृष्ठ पढ़ें", "આ પુસ્તક પાને પાને વાંચો"],
  "The Kosh and the directories":["कोश और सूचियाँ", "કોશ અને સૂચિઓ"],
  "Aagam Kalanidhan and the Manthan series":["आगम कलानिधान और मंथन श्रेणी", "આગમ કલાનિધાન અને મંથન શ્રેણી"],
  "Aagam Kalanidhan, Volume 1, book by book":["आगम कलानिधान, भाग 1, एक-एक पुस्तक", "આગમ કલાનિધાન, ભાગ 1, એક એક પુસ્તક"],
  "Dharmatirth and other works":["धर्मतीर्थ और अन्य ग्रंथ", "ધર્મતીર્થ અને અન્ય ગ્રંથો"],
  "All the books":["सभी पुस्तकें", "બધાં પુસ્તકો"],
  "Show the menu":["मेनू दिखाएँ", "મેનુ બતાવો"],
  "Helplines of other countries:":["अन्य देशों की हेल्पलाइन:", "અન્ય દેશોની હેલ્પલાઇન:"],
  "Why are devas born as one-sensed beings?":["देव एकेन्द्रिय में क्यों उत्पन्न होते हैं?", "દેવો એકેન્દ્રિયમાં કેમ ઉત્પન્ન થાય છે?"],
  "Which living beings are the fewest in number?":["कौन से जीव संख्या में सबसे अल्प हैं?", "કયા જીવો સંખ્યામાં સૌથી ઓછા છે?"],
  "When should a monk ask a physician?":["साधु को वैद्य से कब पूछना चाहिए?", "સાધુએ વૈદ્યને ક્યારે પૂછવું જોઈએ?"],
  "What is said of one who lives only for himself?":["जो केवल अपने लिए जीता है उसके बारे में क्या कहा है?", "જે ફક્ત પોતાના માટે જીવે છે તેના વિશે શું કહ્યું છે?"],
  "What kinds of two-sensed beings are named?":["बेइन्द्रिय जीवों के कौन से भेद बताए हैं?", "બેઇન્દ્રિય જીવોના કયા ભેદ બતાવ્યા છે?"],
  "How should other dharmatirths be regarded?":["अन्य धर्मतीर्थों के प्रति कैसी दृष्टि रखनी चाहिए?", "અન્ય ધર્મતીર્થ પ્રત્યે કેવો અભિગમ રાખવો જોઈએ?"],
  "What are the properties of the five tastes?":["पाँच रसों के गुण क्या हैं?", "પાંચ રસના ગુણો શું છે?"],
  "What is the 24th Shatak of the Bhagavati Sutra about?":["भगवती सूत्र का 24वाँ शतक किस विषय में है?", "ભગવતી સૂત્રનું 24મું શતક શેના વિશે છે?"],
  "Who can be born as a hell being?":["नरक में कौन उत्पन्न हो सकता है?", "નરકમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as a bhavanpati deva?":["भवनपति देव में कौन उत्पन्न हो सकता है?", "ભવનપતિ દેવમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as an earth-bodied being?":["पृथ्वीकाय में कौन उत्पन्न हो सकता है?", "પૃથ્વીકાયમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as a two-sensed being?":["बेइन्द्रिय में कौन उत्पन्न हो सकता है?", "બેઇન્દ્રિયમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as a five-sensed animal?":["तिर्यंच पंचेन्द्रिय में कौन उत्पन्न हो सकता है?", "તિર્યંચ પંચેન્દ્રિયમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as a human being?":["मनुष्य में कौन उत्पन्न हो सकता है?", "મનુષ્યમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as a vyantar deva?":["व्यंतर देव में कौन उत्पन्न हो सकता है?", "વ્યંતર દેવમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as a jyotishka deva?":["ज्योतिष्क देव में कौन उत्पन्न हो सकता है?", "જ્યોતિષ્ક દેવમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "Who can be born as a vaimanika deva?":["वैमानिक देव में कौन उत्पन्न हो सकता है?", "વૈમાનિક દેવમાં કોણ ઉત્પન્ન થઈ શકે?"],
  "What do the symbols for leshya mean?":["लेश्या के चिह्नों का क्या अर्थ है?", "લેશ્યાનાં ચિહ્નોનો અર્થ શું છે?"],
  "Which charts speak of birth in hell?":["नरक में उपपात किन चार्टों में है?", "નરકમાં ઉપપાત કયા ચાર્ટમાં છે?"],
  "When you rate or report an answer.":["जब आप किसी उत्तर को आँकते हैं या उसकी सूचना देते हैं।", "જ્યારે તમે કોઈ જવાબને મૂલવો છો કે તેની જાણ કરો છો."],
  "How long the institute keeps it.":["संस्थान इसे कितने समय तक रखता है।", "સંસ્થા તે કેટલો સમય રાખે છે."],
  "Reports on answers, feedback, ratings and contributions are kept for 12 months in a store of Upstash, a service connected to this site, and are then deleted by themselves. If the store cannot be reached, a report stands for a short time in the log of this site at Vercel instead.":["उत्तरों की सूचनाएँ, प्रतिक्रियाएँ, रेटिंग और योगदान 12 महीने तक Upstash के भंडार में रखे जाते हैं, जो इस साइट से जुड़ी एक सेवा है, और फिर अपने आप हट जाते हैं। यदि भंडार तक पहुँचा न जा सके, तो सूचना उसके बदले थोड़े समय के लिए Vercel पर इस साइट के लॉग में रहती है।", "જવાબોની જાણ, પ્રતિભાવ, રેટિંગ અને યોગદાન 12 મહિના સુધી Upstash ના ભંડારમાં રખાય છે, જે આ સાઇટ સાથે જોડાયેલી એક સેવા છે, અને પછી આપોઆપ ભૂંસાઈ જાય છે. જો ભંડાર સુધી પહોંચી ન શકાય, તો જાણ તેના બદલે થોડા સમય માટે Vercel પર આ સાઇટના લૉગમાં રહે છે."],
  "The question, the sources shown, the beginning of the answer and what you write are sent to the institute with your account number, not your name or email address. Nothing is sent unless you press a button under the answer.":["प्रश्न, दिखाए गए स्रोत, उत्तर का आरंभ और आपका लिखा हुआ, आपके खाते की संख्या के साथ संस्थान को भेजा जाता है, आपका नाम या ईमेल पता नहीं। जब तक आप उत्तर के नीचे का बटन न दबाएँ, कुछ नहीं भेजा जाता।", "પ્રશ્ન, બતાવેલા સ્રોત, જવાબની શરૂઆત અને તમે લખેલું, તમારા ખાતાના નંબર સાથે સંસ્થાને મોકલાય છે, તમારું નામ કે ઈમેલ સરનામું નહીં. જવાબની નીચેનું બટન ન દબાવો ત્યાં સુધી કંઈ મોકલાતું નથી."],
  "Asking by voice.":["बोलकर पूछना।", "બોલીને પૂછવું."],
  "Your browser turns the speech into text. Chrome and some other browsers send the sound to their makers, such as Google, for this. This site does not receive or keep the sound.":["आपका ब्राउज़र बोली को लिखित शब्दों में बदलता है। Chrome और कुछ अन्य ब्राउज़र इसके लिए आवाज़ अपने निर्माता, जैसे Google, को भेजते हैं। यह साइट आवाज़ न प्राप्त करती है, न रखती है।", "તમારું બ્રાઉઝર બોલીને લખાણમાં ફેરવે છે. Chrome અને બીજાં કેટલાંક બ્રાઉઝર આ માટે અવાજ તેમના નિર્માતાને, જેમ કે Google, મોકલે છે. આ સાઇટ અવાજ મેળવતી કે રાખતી નથી."],
  "Was this right?":["क्या यह सही था?", "શું આ સાચું હતું?"],
  "This answer is right":["यह उत्तर सही है", "આ જવાબ સાચો છે"],
  "Something is wrong":["कुछ ग़लत है", "કંઈક ખોટું છે"],
  "Thank you. The institute has received it.":["धन्यवाद। संस्थान को यह मिल गया है।", "આભાર. સંસ્થાને તે મળી ગયું છે."],
  "It could not be sent now. It is kept in this browser.":["अभी भेजा नहीं जा सका। यह इस ब्राउज़र में रखा है।", "હમણાં મોકલી શકાયું નહીં. તે આ બ્રાઉઝરમાં રાખ્યું છે."],
  "What is wrong?":["क्या ग़लत है?", "શું ખોટું છે?"],
  "Which reference?":["कौन-सा संदर्भ?", "કયો સંદર્ભ?"],
  "A reference is wrong":["कोई संदर्भ ग़लत है", "કોઈ સંદર્ભ ખોટો છે"],
  "It does not answer my question":["यह मेरे प्रश्न का उत्तर नहीं देता", "તે મારા પ્રશ્નનો જવાબ આપતું નથી"],
  "The explanation is wrong or unclear":["समझाई गई बात ग़लत या अस्पष्ट है", "સમજૂતી ખોટી કે અસ્પષ્ટ છે"],
  "Something is missing":["कुछ छूट गया है", "કંઈક રહી ગયું છે"],
  "The right page or number, if you know it":["सही पृष्ठ या संख्या, यदि आप जानते हों", "સાચું પાનું કે ક્રમાંક, જો તમે જાણતા હો"],
  "Anything else":["और कुछ", "બીજું કંઈ"],
  "Your question, the sources shown and these lines go to the institute.":["आपका प्रश्न, दिखाए गए स्रोत और ये पंक्तियाँ संस्थान को जाती हैं।", "તમારો પ્રશ્ન, બતાવેલા સ્રોત અને આ લીટીઓ સંસ્થાને જાય છે."],
  "Tick one, or write a line":["एक चुनें, या एक पंक्ति लिखें", "એક પસંદ કરો, અથવા એક લીટી લખો"],
  "Copied, with the sources":["स्रोतों सहित कॉपी हो गया", "સ્રોતો સાથે કૉપિ થયું"],
  "Copying is not allowed in this browser":["इस ब्राउज़र में कॉपी की अनुमति नहीं है", "આ બ્રાઉઝરમાં કૉપિની મંજૂરી નથી"],
  "Save to notes":["नोट्स में सहेजें", "નોંધમાં સાચવો"],
  "Open in the reader":["ग्रंथ में खोलें", "ગ્રંથમાં ખોલો"],
  "Open its page":["इसका पृष्ठ खोलें", "તેનું પાનું ખોલો"],
  "Ask next":["आगे पूछें", "આગળ પૂછો"],
  "Speak your question":["अपना प्रश्न बोलें", "તમારો પ્રશ્ન બોલો"],
  "Language you speak":["आप जिस भाषा में बोलेंगे", "તમે જે ભાષામાં બોલશો"],
  "Listening. Your browser turns the speech into text; Chrome sends the sound to Google for this.":["सुन रहे हैं। आपका ब्राउज़र बोली को लिखता है; Chrome इसके लिए आवाज़ Google को भेजता है।", "સાંભળીએ છીએ. તમારું બ્રાઉઝર બોલીને લખે છે; Chrome આ માટે અવાજ Google ને મોકલે છે."],
  "Check the words, then press Ask.":["शब्द जाँच लें, फिर ‘पूछें’ दबाएँ।", "શબ્દો તપાસો, પછી ‘પૂછો’ દબાવો."],
  "The microphone is not allowed. Allow it for this site in the browser, then try again.":["माइक्रोफ़ोन की अनुमति नहीं है। ब्राउज़र में इस साइट के लिए अनुमति दें, फिर प्रयास करें।", "માઇક્રોફોનની મંજૂરી નથી. બ્રાઉઝરમાં આ સાઇટ માટે મંજૂરી આપો, પછી ફરી પ્રયત્ન કરો."],
  "No microphone was found.":["कोई माइक्रोफ़ोन नहीं मिला।", "કોઈ માઇક્રોફોન મળ્યો નહીં."],
  "Nothing was heard. Press the microphone and speak.":["कुछ सुनाई नहीं दिया। माइक्रोफ़ोन दबाकर बोलें।", "કંઈ સંભળાયું નહીં. માઇક્રોફોન દબાવીને બોલો."],
  "The browser could not reach its speech service.":["ब्राउज़र अपनी वाक्-सेवा तक नहीं पहुँच सका।", "બ્રાઉઝર તેની વાણી-સેવા સુધી પહોંચી શક્યું નહીં."],
  "This browser cannot write down this language.":["यह ब्राउज़र इस भाषा को नहीं लिख सकता।", "આ બ્રાઉઝર આ ભાષા લખી શકતું નથી."],
  "The speech could not be written down. Please try again.":["बोली लिखी नहीं जा सकी। फिर प्रयास करें।", "બોલેલું લખી શકાયું નહીં. ફરી પ્રયત્ન કરો."],
  "Test questions":["परीक्षण प्रश्न", "ચકાસણી પ્રશ્નો"],
  "Write questions readers really ask, with the page or number where the right answer stands. The test shows whether the search finds that place. The list stays in this browser: download it to pass it on.":["वे प्रश्न लिखें जो पाठक सचमुच पूछते हैं, और वह पृष्ठ या संख्या जहाँ सही उत्तर है। परीक्षण बताता है कि खोज उस स्थान तक पहुँचती है या नहीं। सूची इस ब्राउज़र में रहती है: आगे देने के लिए डाउनलोड करें।", "વાચકો ખરેખર પૂછે છે તેવા પ્રશ્નો લખો, અને જ્યાં સાચો જવાબ છે તે પાનું કે ક્રમાંક. ચકાસણી બતાવે છે કે શોધ તે સ્થાન સુધી પહોંચે છે કે નહીં. યાદી આ બ્રાઉઝરમાં રહે છે: આગળ આપવા ડાઉનલોડ કરો."],
  "Right place, e.g. 396 or Remarks, p. 396 or 1.3":["सही स्थान, जैसे 396 या Remarks, p. 396 या 1.3", "સાચું સ્થાન, જેમ કે 396 કે Remarks, p. 396 કે 1.3"],
  "Add":["जोड़ें", "ઉમેરો"],
  "Run the test":["परीक्षण चलाएँ", "ચકાસણી ચલાવો"],
  "Add from my reports":["मेरी सूचनाओं से जोड़ें", "મારી જાણમાંથી ઉમેરો"],
  "Upload a list":["सूची अपलोड करें", "યાદી અપલોડ કરો"],
  "Add starter questions":["आरंभिक प्रश्न जोड़ें", "શરૂઆતના પ્રશ્નો ઉમેરો"],
  "added":["जोड़े गए", "ઉમેરાયા"],
  "They were written by the AI assistant: please confirm each right place.":["इन्हें एआई सहायक ने लिखा है: कृपया हर सही स्थान की पुष्टि करें।", "તે એઆઈ સહાયકે લખ્યા છે: કૃપા કરી દરેક સાચા સ્થાનની ખાતરી કરો."],
  "Could not load the list.":["सूची लोड नहीं हो सकी।", "યાદી લોડ થઈ શકી નહીં."],
  "Let the AI read each question first, as in a real answer (at most 30 an hour)":["पहले एआई हर प्रश्न पढ़े, जैसे असली उत्तर में (घंटे में अधिकतम 30)", "પહેલાં એઆઈ દરેક પ્રશ્ન વાંચે, જેમ સાચા જવાબમાં (કલાકમાં વધુમાં વધુ 30)"],
  "Not found":["नहीं मिला", "મળ્યું નહીં"],
  "First found:":["पहले मिला:", "પહેલું મળ્યું:"],
  "Found, place":["मिला, स्थान", "મળ્યું, સ્થાન"],
  "Right place found:":["सही स्थान मिला:", "સાચું સ્થાન મળ્યું:"],
  "among the first five:":["पहले पाँच में:", "પહેલાં પાંચમાં:"],
  "questions":["प्रश्न", "પ્રશ્નો"],
  "The hour’s limit is reached: the rest were not tested.":["घंटे की सीमा पूरी हुई: बाकी का परीक्षण नहीं हुआ।", "કલાકની મર્યાદા પૂરી થઈ: બાકીના ચકાસાયા નથી."],
  "The meaning search did not answer (perhaps the hour’s limit): the rest were not tested.":["अर्थ-खोज ने उत्तर नहीं दिया (शायद घंटे की सीमा): बाकी का परीक्षण नहीं हुआ।", "અર્થ-શોધે જવાબ આપ્યો નહીં (કદાચ કલાકની મર્યાદા): બાકીના ચકાસાયા નથી."],
  "The test stopped because of an error.":["एक त्रुटि के कारण परीक्षण रुक गया।", "એક ભૂલને કારણે ચકાસણી અટકી."],
  "Send":["भेजें", "મોકલો"],
  "Download":["डाउनलोड करें", "ડાઉનલોડ કરો"],
  "Stop":["रोकें", "રોકો"],
  "Delete":["हटाएँ", "કાઢી નાખો"],
  "Another opinion (matantar)":["अन्य मत (मतांतर)", "અન્ય મત (મતાંતર)"],
  "Footnote":["पादटिप्पणी", "પાદનોંધ"],
  "Note":["टिप्पणी", "નોંધ"],
  "See also in the book":["ग्रंथ में यह भी देखें", "ગ્રંથમાં આ પણ જુઓ"],
  "The book itself points to":["ग्रंथ स्वयं इनकी ओर संकेत करता है", "ગ્રંથ પોતે આ તરફ નિર્દેશ કરે છે"],
  "Delete this conversation?":["यह वार्तालाप हटाएँ?", "આ વાર્તાલાપ કાઢી નાખવો?"],
  "It is removed from this browser.":["यह इस ब्राउज़र से हटा दिया जाएगा।", "તે આ બ્રાઉઝરમાંથી દૂર થશે."],
  "Asked a question":["प्रश्न पूछा", "પ્રશ્ન પૂછ્યો"],
  "Ask only in":["केवल इसमें पूछें:", "ફક્ત આમાં પૂછો:"],
  "Ask all products":["सभी उत्पादों से पूछें", "બધાં ઉત્પાદનોને પૂછો"],
  "None of the products answers this question. Try other words, or name a text or a subject.":["कोई भी उत्पाद इस प्रश्न का उत्तर नहीं देता। दूसरे शब्दों में पूछें, या किसी ग्रंथ या विषय का नाम लिखें।", "કોઈ પણ ઉત્પાદન આ પ્રશ્નનો જવાબ આપતું નથી. બીજા શબ્દોમાં પૂછો, કે કોઈ ગ્રંથ કે વિષયનું નામ લખો."],
  "This product does not answer this question. Try other words, or ask all products together.":["यह उत्पाद इस प्रश्न का उत्तर नहीं देता। दूसरे शब्दों में पूछें, या सभी उत्पादों से एक साथ पूछें।", "આ ઉત્પાદન આ પ્રશ્નનો જવાબ આપતું નથી. બીજા શબ્દોમાં પૂછો, કે બધાં ઉત્પાદનોને એકસાથે પૂછો."],
  "Where a claim you have met is missing, tell the institute through Feedback in My research.":["यदि आपका सुना कोई दावा यहाँ नहीं है, तो ‘मेरा शोध’ में प्रतिक्रिया के द्वारा संस्थान को बताएँ।", "તમે સાંભળેલો કોઈ દાવો અહીં ન હોય, તો ‘મારું સંશોધન’માં પ્રતિભાવ દ્વારા સંસ્થાને જણાવો."],
  "January 2027":["जनवरी 2027", "જાન્યુઆરી 2027"],
  "December 2026":["दिसंबर 2026", "ડિસેમ્બર 2026"],
  "Your question, your stated field, the messages of that conversation and the text it matched in the products asked go through this site’s server to OpenRouter, which passes them to the AI companies that search by meaning and write the answer. Your name and email address are not added. Please do not put private details in a question.":["आपका प्रश्न, आपका बताया हुआ क्षेत्र, उस बातचीत के संदेश और जिन उत्पादों से पूछा गया उनमें उससे मेल खाता पाठ इस साइट के सर्वर से होकर OpenRouter को जाते हैं, जो इन्हें अर्थ के आधार पर खोजने वाली और उत्तर लिखने वाली एआई कंपनियों तक पहुँचाता है। आपका नाम और ईमेल पता नहीं जोड़ा जाता। कृपया प्रश्न में निजी जानकारी न लिखें।", "તમારો પ્રશ્ન, તમે જણાવેલું ક્ષેત્ર, એ વાતચીતના સંદેશા અને જે ઉત્પાદનોને પૂછ્યું તેમાં તેની સાથે મળતો પાઠ આ સાઇટના સર્વર મારફતે OpenRouterને જાય છે, જે તેને અર્થના આધારે શોધનારી અને જવાબ લખનારી એઆઈ કંપનીઓ સુધી પહોંચાડે છે. તમારું નામ અને ઈમેલ સરનામું ઉમેરાતું નથી. કૃપા કરીને પ્રશ્નમાં અંગત વિગતો ન લખો."],
  /* v44.17: Aagam Kalanidhan on the Ask page - DRAFTS */
  "table row, written out by the page":["तालिका की पंक्ति, पृष्ठ द्वारा वाक्य रूप में", "કોષ્ટકની પંક્તિ, પેજે વાક્ય રૂપે લખેલી"],
  "Sources":["स्रोत", "સ્ત્રોત"],
  "The passage you quoted":["आपका उद्धृत पाठ", "તમે ટાંકેલો પાઠ"],   /* v44.16; a DRAFT like all the others */
  "Show fewer ↑":["कम दिखाएँ ↑", "ઓછું બતાવો ↑"],
  "The opening passage is taken directly from the Kosh. The explanation is the AI’s reading.":["आरंभिक पाठ सीधे कोश से लिया गया है। व्याख्या एआई की समझ है।", "શરૂઆતનો પાઠ સીધો કોશમાંથી લેવાયો છે. વ્યાખ્યા એઆઈની સમજ છે."],
  "A quoted passage differs slightly from the Kosh text; compare it with the reference. The translation and explanation are the AI’s reading.":["एक उद्धृत पाठ कोश के पाठ से थोड़ा भिन्न है; संदर्भ से मिलान करें। अनुवाद और व्याख्या एआई की समझ है।", "એક ટાંકેલો પાઠ કોશના પાઠથી થોડો જુદો છે; સંદર્ભ સાથે મેળવો. અનુવાદ અને વ્યાખ્યા એઆઈની સમજ છે."],
  "Quoted passages checked against the Kosh: found word for word. The translation and explanation are the AI’s reading.":["उद्धृत पाठ कोश से जाँचे गए: शब्दशः मिले। अनुवाद और व्याख्या एआई की समझ है।", "ટાંકેલા પાઠ કોશ સાથે ચકાસ્યા: શબ્દશઃ મળ્યા. અનુવાદ અને વ્યાખ્યા એઆઈની સમજ છે."],
  "The translation and explanation are the AI’s reading; compare them with the references.":["अनुवाद और व्याख्या एआई की समझ है; संदर्भों से मिलान करें।", "અનુવાદ અને વ્યાખ્યા એઆઈની સમજ છે; સંદર્ભો સાથે મેળવો."],
  "Sign in to ask the Kosh — it takes a minute.":["कोश से पूछने के लिए साइन इन करें — एक मिनट लगता है।", "કોશને પૂછવા માટે સાઇન ઇન કરો — એક મિનિટ લાગે છે."],
  /* ---- v41 ---- */
  "Open sub-subject":["उप-विषय खोलें", "પેટા-વિષય ખોલો"],
  "Copy the answer":["उत्तर कॉपी करें", "જવાબ કૉપિ કરો"],
  "Save to which paper?":["किस पत्र में सहेजें?", "કયા પત્રમાં સાચવવું?"],
  "Paper name":["पत्र का नाम", "પત્રનું નામ"],
  "Access code":["एक्सेस कोड", "એક્સેસ કોડ"],
  "This copy of the Kosh is in testing inside the institute. Enter the access code you were given.":["कोश की यह प्रति संस्थान के भीतर परीक्षण में है। आपको दिया गया एक्सेस कोड दर्ज करें।", "કોશની આ નકલ સંસ્થાની અંદર પરીક્ષણમાં છે. તમને અપાયેલો એક્સેસ કોડ દાખલ કરો."],
  "Where the Kosh is silent, or an answer needs a human reading, send the question to the institute’s scholars. They are monks, often travelling or in study, so no reply time is promised; answers come when they can, and reviewed answers are kept so the next person who asks finds them at once.":["जहाँ कोश मौन है, या उत्तर को मानवीय व्याख्या चाहिए, वहाँ प्रश्न संस्थान के विद्वानों को भेजें। वे साधु हैं, प्रायः विहार या स्वाध्याय में, इसलिए उत्तर के समय का वचन नहीं दिया जाता; उत्तर जब संभव हो तब आते हैं, और समीक्षित उत्तर सुरक्षित रखे जाते हैं ताकि अगला प्रश्नकर्ता उन्हें तुरंत पा सके।", "જ્યાં કોશ મૌન છે, અથવા જવાબને માનવીય વ્યાખ્યા જોઈએ, ત્યાં પ્રશ્ન સંસ્થાના વિદ્વાનોને મોકલો. તેઓ સાધુઓ છે, મોટે ભાગે વિહાર કે સ્વાધ્યાયમાં, તેથી જવાબના સમયનું વચન અપાતું નથી; જવાબો શક્ય હોય ત્યારે આવે છે, અને સમીક્ષિત જવાબો સચવાય છે જેથી આગળનો પ્રશ્નકર્તા તેમને તરત મેળવે."],
  "First we look for an answer the institute’s scholars have already given. If none settles it, your question is sent to the scholars; they reply when their schedule allows, with no fixed time.":["पहले हम ऐसा उत्तर खोजते हैं जो संस्थान के विद्वान पहले दे चुके हों। यदि उससे बात न बने, तो आपका प्रश्न विद्वानों को भेजा जाता है; वे अपने समय के अनुसार उत्तर देते हैं, बिना निश्चित अवधि के।", "પહેલાં અમે એવો જવાબ શોધીએ છીએ જે સંસ્થાના વિદ્વાનો પહેલાં આપી ચૂક્યા હોય. જો તેનાથી વાત ન બને, તો તમારો પ્રશ્ન વિદ્વાનોને મોકલાય છે; તેઓ પોતાના સમય મુજબ જવાબ આપે છે, નિશ્ચિત અવધિ વિના."],
  "Highlighter off":["हाइलाइटर बंद", "હાઇલાઇટર બંધ"],
  "Highlighter ready — select the text to colour":["हाइलाइटर तैयार — रंगने के लिए पाठ चुनें", "હાઇલાઇટર તૈયાર — રંગવા માટે લખાણ પસંદ કરો"],
  "Select text to remove its highlight":["हाइलाइट हटाने के लिए पाठ चुनें", "હાઇલાઇટ દૂર કરવા લખાણ પસંદ કરો"],
  "Ask is the AI half of the product. Put a question in the language of your own discipline. Before the AI sees it, the page itself searches the Kosh and hands the model only the one sub-subject that matches best, with its परिचय and its passages. The model reads those and nothing else, so it cannot answer from general knowledge about Jainism.":["पूछें इस उत्पाद का एआई भाग है। अपने विषय की भाषा में प्रश्न रखें। एआई के देखने से पहले पृष्ठ स्वयं कोश में खोज करता है और मॉडल को केवल सबसे मेल खाता एक उप-विषय देता है, उसके परिचय और उसके पाठों सहित। मॉडल केवल उन्हें पढ़ता है, इसलिए वह जैन धर्म के सामान्य ज्ञान से उत्तर नहीं दे सकता।", "પૂછો આ ઉત્પાદનનો એઆઈ ભાગ છે. તમારા વિષયની ભાષામાં પ્રશ્ન મૂકો. એઆઈ જુએ તે પહેલાં પૃષ્ઠ પોતે કોશમાં શોધ કરે છે અને મોડલને ફક્ત સૌથી મેળ ખાતો એક પેટા-વિષય આપે છે, તેના પરિચય અને તેના પાઠો સાથે. મોડલ ફક્ત તે જ વાંચે છે, તેથી તે જૈન ધર્મના સામાન્ય જ્ઞાનથી જવાબ આપી શકતું નથી."],
  "The page tries three paid models in turn (Gemini 2.5 Flash, GPT-4.1 mini, Claude Haiku 4.5) and only then a free one; the institute chooses the model; researchers do not need to set anything.":["पृष्ठ क्रम से तीन सशुल्क मॉडल आज़माता है (Gemini 2.5 Flash, GPT-4.1 mini, Claude Haiku 4.5) और उसके बाद ही कोई निःशुल्क मॉडल; मॉडल संस्थान चुनता है; शोधकर्ताओं को कुछ सेट करने की आवश्यकता नहीं।", "પૃષ્ઠ ક્રમમાં ત્રણ પેઇડ મોડલ અજમાવે છે (Gemini 2.5 Flash, GPT-4.1 mini, Claude Haiku 4.5) અને તે પછી જ કોઈ મફત મોડલ; મોડલ સંસ્થા પસંદ કરે છે; સંશોધકોને કંઈ સેટ કરવાની જરૂર નથી."],
  "Ask says the Kosh is not able to answer.":["पूछें कहता है कि कोश उत्तर देने में असमर्थ है।", "પૂછો કહે છે કે કોશ જવાબ આપી શકતો નથી."],
  "The institute’s AI key is missing or out of credit on the server. Reading works fully in the meantime.":["सर्वर पर संस्थान की एआई कुंजी नहीं है या उसका क्रेडिट समाप्त है। इस बीच पढ़ना पूरी तरह काम करता है।", "સર્વર પર સંસ્થાની એઆઈ કી નથી અથવા તેનું ક્રેડિટ પૂરું થયું છે. આ દરમિયાન વાંચન સંપૂર્ણ કામ કરે છે."],
  "Institute description (the book’s परिचय box is not entered for this sub-subject yet).":["संस्थान का विवरण (इस उप-विषय का पुस्तक का परिचय-खंड अभी दर्ज नहीं है)।","સંસ્થાનું વર્ણન (આ પેટા-વિષયનું પુસ્તકનું પરિચય-ખંડ હજી દાખલ થયું નથી)."],
  /* ---- v41.2 ---- */
  "— Home, Products, Tools (research notes, dictionary, common misconceptions, teach & learn), How it works, Plans, About, and the language switch (EN · हि · ગુ).":["— मुखपृष्ठ, उत्पाद, साधन (शोध टिप्पणियाँ, शब्दकोश, सामान्य भ्रांतियाँ, पढ़ाएँ और सीखें), यह कैसे काम करता है, योजनाएँ, परिचय, और भाषा-बदलाव (EN · हि · ગુ)।", "— મુખપૃષ્ઠ, ઉત્પાદનો, સાધનો (સંશોધન નોંધો, શબ્દકોશ, સામાન્ય ભ્રમણાઓ, શીખવો અને શીખો), તે કેવી રીતે કામ કરે છે, યોજનાઓ, પરિચય, અને ભાષા-બદલાવ (EN · हि · ગુ)."],
  "— no cost. Three questions a day to the Kosh, in one product. Saving notes and citations are not included.":["— कोई शुल्क नहीं। एक उत्पाद में कोश से दिन के तीन प्रश्न। टिप्पणियाँ सहेजना और उद्धरण शामिल नहीं।", "— કોઈ શુલ્ક નહીં. એક ઉત્પાદનમાં કોશને દિવસના ત્રણ પ્રશ્નો. નોંધો સાચવવી અને ઉદ્ધરણો સામેલ નથી."],
  "— ₹699 or $8 a month. Every product and every feature, for one person.":["— ₹699 या $8 प्रति माह। हर उत्पाद और हर सुविधा, एक व्यक्ति के लिए।", "— ₹699 કે $8 દર મહિને. દરેક ઉત્પાદન અને દરેક સુવિધા, એક વ્યક્તિ માટે."],
  "Passage, note and citation stay together, stamped with their source.":["पाठ, टिप्पणी और उद्धरण साथ रहते हैं, अपने स्रोत की मुहर के साथ।", "પાઠ, નોંધ અને ઉદ્ધરણ સાથે રહે છે, તેમના સ્રોતની મહોર સાથે."],
  "Illustrative reading. The live Kosh generates its own from the references each time, and ends every answer with: AI can make mistakes — cross-verify with the cited references.":["उदाहरण के लिए व्याख्या। वास्तविक कोश हर बार संदर्भों से अपनी व्याख्या बनाता है, और हर उत्तर के अंत में लिखता है: एआई से भूल हो सकती है — उद्धृत संदर्भों से मिलान करें।", "ઉદાહરણરૂપ વ્યાખ્યા. વાસ્તવિક કોશ દર વખતે સંદર્ભોમાંથી પોતાની વ્યાખ્યા બનાવે છે, અને દરેક જવાબના અંતે લખે છે: એઆઈથી ભૂલ થઈ શકે — ટાંકેલા સંદર્ભો સાથે મેળવો."],
  "AI can make mistakes — cross-verify with the cited references.":["एआई से भूल हो सकती है — उद्धृत संदर्भों से मिलान करें।", "એઆઈથી ભૂલ થઈ શકે — ટાંકેલા સંદર્ભો સાથે મેળવો."],
  "No entry matches. If a claim you have met is missing, tell the institute through Feedback in My research and it will add a clarification.":["कोई प्रविष्टि मेल नहीं खाती। यदि आपके सामने आया कोई दावा सूची में नहीं है, तो मेरा शोध में प्रतिक्रिया (Feedback) से संस्थान को बताएँ; संस्थान उसका स्पष्टीकरण जोड़ेगा।", "કોઈ પ્રવિષ્ટિ મેળ ખાતી નથી. જો તમને મળેલો કોઈ દાવો સૂચિમાં નથી, તો મારું સંશોધન માં પ્રતિભાવ (Feedback) દ્વારા સંસ્થાને જણાવો; સંસ્થા તેનું સ્પષ્ટીકરણ ઉમેરશે."],
  "Three questions a day to the Kosh, in one product. Saving notes and citations are not included.":["एक उत्पाद में कोश से दिन के तीन प्रश्न। टिप्पणियाँ सहेजना और उद्धरण शामिल नहीं।", "એક ઉત્પાદનમાં કોશને દિવસના ત્રણ પ્રશ્નો. નોંધો સાચવવી અને ઉદ્ધરણો સામેલ નથી."],
  "One product, with the AI assistant, research notes and citations.":["आपकी पसंद का एक उत्पाद, एआई सहायक, शोध टिप्पणियों और उद्धरणों के साथ।", "એક ઉત્પાદન, એઆઈ સહાયક, સંશોધન નોંધો અને ઉદ્ધરણો સાથે."],
  "Every product and every feature — for one person, on one account.":["हर उत्पाद और हर सुविधा — एक व्यक्ति के लिए, एक खाते पर।", "દરેક ઉત્પાદન અને દરેક સુવિધા — એક વ્યક્તિ માટે, એક ખાતા પર."],
  "Nothing yet. Questions you ask and passages you save will appear here.":["अभी कुछ नहीं। आपके प्रश्न और सहेजे गए पाठ यहाँ दिखेंगे।", "હજી કંઈ નથી. તમારા પ્રશ્નો અને સાચવેલા પાઠ અહીં દેખાશે."],
  "A question you put to the Kosh is sent, with the few references it matched, to the AI service that writes the answer. Feedback, ratings and contributions are sent to the institute so that someone can read and reply.":["कोश से आप जो प्रश्न पूछते हैं वह, उससे मेल खाते कुछ संदर्भों के साथ, उत्तर लिखने वाली एआई सेवा को भेजा जाता है। प्रतिक्रिया, रेटिंग और योगदान संस्थान को भेजे जाते हैं ताकि कोई उन्हें पढ़कर उत्तर दे सके।", "તમે કોશને જે પ્રશ્ન પૂછો છો તે, તેને મળતા થોડા સંદર્ભો સાથે, જવાબ લખનાર એઆઈ સેવાને મોકલાય છે. પ્રતિભાવ, રેટિંગ અને યોગદાન સંસ્થાને મોકલાય છે જેથી કોઈ તેને વાંચીને જવાબ આપી શકે."],
  "The opening passage is taken directly from the Kosh, and the other passages quoted were checked word for word. The translation and explanation are the AI’s reading.":["आरंभिक पाठ सीधे कोश से लिया गया है, और उद्धृत अन्य पाठ शब्दशः जाँचे गए। अनुवाद और व्याख्या एआई की समझ है।", "શરૂઆતનો પાઠ સીધો કોશમાંથી લેવાયો છે, અને ટાંકેલા અન્ય પાઠ શબ્દશઃ ચકાસાયા. અનુવાદ અને વ્યાખ્યા એઆઈની સમજ છે."],
  "The opening passage is taken directly from the Kosh. The translation and explanation are the AI’s reading.":["आरंभिक पाठ सीधे कोश से लिया गया है। अनुवाद और व्याख्या एआई की समझ है।", "શરૂઆતનો પાઠ સીધો કોશમાંથી લેવાયો છે. અનુવાદ અને વ્યાખ્યા એઆઈની સમજ છે."],
  "No scriptural passage is recorded for this sub-subject yet, so none is shown. The explanation is the AI’s reading of the institute’s text.":["इस उप-विषय का कोई शास्त्रीय पाठ अभी दर्ज नहीं है, इसलिए कोई नहीं दिखाया गया। व्याख्या संस्थान के पाठ की एआई की समझ है।", "આ પેટા-વિષયનો કોઈ શાસ્ત્રીય પાઠ હજી દાખલ નથી, તેથી કોઈ બતાવ્યો નથી. વ્યાખ્યા સંસ્થાના લખાણની એઆઈની સમજ છે."],
  /* v44 (13 Nov 2026): Ask / Browse, Browse, knowledge modes, Save as brief, Report a wrong answer, notes.
     DRAFTS - the Hindi and Gujarati wording is pending the institute's review. */
  "Browse":["सूची देखें", "સૂચિ જુઓ"],
  "Ask or Browse":["पूछें या सूची देखें", "પૂછો કે સૂચિ જુઓ"],
  "Ask a research question. The AI answers from the Kosh and shows the proof lines it used.":["शोध-प्रश्न पूछें। AI कोश से उत्तर देता है और जिन प्रमाण-पंक्तियों का उपयोग किया, उन्हें दिखाता है।", "સંશોધન-પ્રશ્ન પૂછો. AI કોશમાંથી જવાબ આપે છે અને જે પ્રમાણ-પંક્તિઓનો ઉપયોગ કર્યો તે બતાવે છે."],
  "Read the Kosh by Vishay and sub-subject, with every reference and its granth. No AI is used here.":["कोश को विषय और उप-विषय के क्रम से पढ़ें, हर संदर्भ और उसके ग्रंथ के साथ। यहाँ AI का उपयोग नहीं होता।", "કોશને વિષય અને પેટા-વિષયના ક્રમમાં વાંચો, દરેક સંદર્ભ અને તેના ગ્રંથ સાથે. અહીં AIનો ઉપયોગ થતો નથી."],
  /* v44.2 A4 (18 Nov 2026): the Browse line without "No AI is used here", and the note that tells the truth about the arrangement - DRAFTS pending the institute's review */
  "Read the Kosh by Vishay and sub-subject, with every reference and its granth.":["कोश को विषय और उप-विषय के क्रम से पढ़ें, हर संदर्भ और उसके ग्रंथ के साथ।", "કોશને વિષય અને પેટા-વિષયના ક્રમમાં વાંચો, દરેક સંદર્ભ અને તેના ગ્રંથ સાથે."],
  "Text and granth are shown as stored in the Kosh; nothing is reworded. Where the granth was printed twice, it is shown once, in the grey line below the text. In a dictionary entry, the page number and the closing meaning (“… अर्थ में” or “… અર્થમાં”) also sit in that grey line. The Kosh text is not translated.":["पाठ और ग्रंथ वैसे ही दिखाए गए हैं, जैसे कोश में दर्ज हैं; किसी शब्द को बदला नहीं गया है। जहाँ ग्रंथ दो बार छपा था, वहाँ उसे पाठ के नीचे की धूसर पंक्ति में एक ही बार दिखाया गया है। शब्दकोश की प्रविष्टि में पृष्ठ संख्या और अंत का अर्थ (“… अर्थ में” या “… અર્થમાં”) भी उसी धूसर पंक्ति में रखे गए हैं। कोश के पाठ का अनुवाद नहीं किया जाता।", "પાઠ અને ગ્રંથ કોશમાં નોંધાયેલા છે તે જ રીતે બતાવ્યા છે; કોઈ શબ્દ બદલ્યો નથી. જ્યાં ગ્રંથ બે વાર છપાયો હતો, ત્યાં તે પાઠની નીચેની રાખોડી લીટીમાં એક જ વાર બતાવ્યો છે. શબ્દકોશની નોંધમાં પાનાનો નંબર અને અંતનો અર્થ (“… अर्थ में” કે “… અર્થમાં”) પણ તે જ રાખોડી લીટીમાં મૂક્યા છે. કોશના પાઠનો અનુવાદ કરવામાં આવતો નથી."],
  "Text and granth are shown as stored in the Kosh; nothing is reworded. Where the granth was printed twice, it is shown once, in the grey line below the text. For a word and its derivation (व्युत्पत्तिअर्थ), the page number and the closing meaning (“… अर्थ में” or “… અર્થમાં”) also sit in that grey line. The Kosh text is not translated.":["पाठ और ग्रंथ वैसे ही दिखाए गए हैं, जैसे कोश में दर्ज हैं; किसी शब्द को बदला नहीं गया है। जहाँ ग्रंथ दो बार छपा था, वहाँ उसे पाठ के नीचे की धूसर पंक्ति में एक ही बार दिखाया गया है। शब्द और उसकी व्युत्पत्ति (व्युत्पत्तिअर्थ) में पृष्ठ संख्या और अंत का अर्थ (“… अर्थ में” या “… અર્થમાં”) भी उसी धूसर पंक्ति में रखे गए हैं। कोश के पाठ का अनुवाद नहीं किया जाता।", "પાઠ અને ગ્રંથ કોશમાં નોંધાયેલા છે તે જ રીતે બતાવ્યા છે; કોઈ શબ્દ બદલ્યો નથી. જ્યાં ગ્રંથ બે વાર છપાયો હતો, ત્યાં તે પાઠની નીચેની રાખોડી લીટીમાં એક જ વાર બતાવ્યો છે. શબ્દ અને તેની વ્યુત્પત્તિ (व्युत्पत्तिअर्थ)માં પાનાનો નંબર અને અંતનો અર્થ (“… अर्थ में” કે “… અર્થમાં”) પણ તે જ રાખોડી લીટીમાં મૂક્યા છે. કોશના પાઠનો અનુવાદ કરવામાં આવતો નથી."],
  "Working…":["काम चल रहा है…", "કામ ચાલુ છે…"],
  "Where you are":["आप कहाँ हैं", "તમે ક્યાં છો"],
  "Search by name or number":["नाम या संख्या से खोजें", "નામ કે સંખ્યાથી શોધો"],
  "references still being entered":["संदर्भ अभी दर्ज किए जा रहे हैं", "સંદર્ભો હજી દાખલ થઈ રહ્યા છે"],
  "1 reference":["1 संदर्भ", "1 સંદર્ભ"],
  "granth":["ग्रंथ", "ગ્રંથ"],   /* v44.9 A6 (21 Nov 2026): DRAFT pending the institute's review */
  /* v44.10 A7 (21 Nov 2026): filters, granth picker, spelling-tolerant search - DRAFTS pending the institute's review */
  "Filters":["फ़िल्टर", "ફિલ્ટર"],
  "Vishay":["विषय", "વિષય"],
  "Type":["प्रकार", "પ્રકાર"],
  "Granth":["ग्रंथ", "ગ્રંથ"],
  "Type:":["प्रकार:", "પ્રકાર:"],
  "Granth:":["ग्रंथ:", "ગ્રંથ:"],
  "Clear all":["सब हटाएँ", "બધું દૂર કરો"],
  "Remove this filter":["यह फ़िल्टर हटाएँ", "આ ફિલ્ટર દૂર કરો"],
  "Find a granth":["ग्रंथ खोजें", "ગ્રંથ શોધો"],
  "Type a granth name, in Hindi or English letters":["ग्रंथ का नाम लिखें, हिंदी या अंग्रेज़ी अक्षरों में", "ગ્રંથનું નામ લખો, હિંદી કે અંગ્રેજી અક્ષરોમાં"],
  "Most cited":["सबसे अधिक उद्धृत", "સૌથી વધુ ટાંકેલા"],
  "Back":["पीछे", "પાછળ"],
  "Did you mean:":["क्या आपका आशय यह था:", "શું તમારો આશય આ હતો:"],
  "(also written:":["(ऐसे भी लिखा है:", "(આમ પણ લખાયું છે:"],
  "No granth matches.":["कोई ग्रंथ नहीं मिला।", "કોઈ ગ્રંથ મળ્યો નથી."],
  "No reference matches these filters.":["इन फ़िल्टरों से कोई संदर्भ नहीं मिलता।", "આ ફિલ્ટર સાથે કોઈ સંદર્ભ મળતો નથી."],
  "Granths":["ग्रंथ", "ગ્રંથો"],
  "Granths cited in the Kosh":["कोश में उद्धृत ग्रंथ", "કોશમાં ટાંકેલા ગ્રંથો"],
  "Publisher":["प्रकाशक", "પ્રકાશક"],
  "Year":["वर्ष", "વર્ષ"],
  "Publisher:":["प्रकाशक:", "પ્રકાશક:"],
  "Year:":["वर्ष:", "વર્ષ:"],
  "1 sub-subject matches":["1 उप-विषय मिला", "1 પેટા-વિષય મળ્યો"],
  "This Vishay is not in the Kosh.":["यह विषय कोश में नहीं है।", "આ વિષય કોશમાં નથી."],
  "This sub-subject is not in the Kosh.":["यह उप-विषय कोश में नहीं है।", "આ પેટા-વિષય કોશમાં નથી."],
  "No sub-subject matches this search.":["इस खोज से कोई उप-विषय नहीं मिला।", "આ શોધથી કોઈ પેટા-વિષય મળ્યો નહીં."],
  "Search in all Vishays":["सभी विषयों में खोज", "બધા વિષયોમાં શોધ"],
  "Search all Vishays":["सभी विषयों में खोजें", "બધા વિષયોમાં શોધો"],
  "Original text and granth exactly as stored in the Kosh. The Kosh text is not translated.":["मूल पाठ और ग्रंथ ठीक वैसे ही, जैसे कोश में दर्ज हैं। कोश के पाठ का अनुवाद नहीं किया जाता।", "મૂળ પાઠ અને ગ્રંથ બરાબર એ જ રીતે, જેમ કોશમાં નોંધાયેલા છે. કોશના પાઠનો અનુવાદ કરવામાં આવતો નથી."],
  "The references of this sub-subject are still being entered.":["इस उप-विषय के संदर्भ अभी दर्ज किए जा रहे हैं।", "આ પેટા-વિષયના સંદર્ભો હજી દાખલ થઈ રહ્યા છે."],
  "The institute’s description of this sub-subject. It is given to the AI as context and, by the institute’s rule, is not listed here as a reference.":["इस उप-विषय का संस्था द्वारा लिखा वर्णन। यह AI को संदर्भ-सामग्री के रूप में दिया जाता है और संस्था के नियम के अनुसार यहाँ संदर्भ के रूप में सूचीबद्ध नहीं होता।", "આ પેટા-વિષયનું સંસ્થાએ લખેલું વર્ણન. તે AIને સંદર્ભ-સામગ્રી તરીકે અપાય છે અને સંસ્થાના નિયમ મુજબ અહીં સંદર્ભ તરીકે યાદીમાં મુકાતું નથી."],
  "The institute’s description of this sub-subject, shown as stored. It is not one of the references below.":["इस उप-विषय का संस्थान द्वारा दिया गया परिचय, जैसा दर्ज है वैसा ही दिखाया गया है। यह नीचे के संदर्भों में से एक नहीं है।", "આ પેટા-વિષયનો સંસ્થાએ આપેલો પરિચય, જેમ નોંધાયેલો છે તેમ જ બતાવ્યો છે. તે નીચેના સંદર્ભોમાંનો એક નથી."],   /* v44.7 A4c */
  "Kosh + AI general knowledge":["कोश + AI का सामान्य ज्ञान", "કોશ + AIનું સામાન્ય જ્ઞાન"],
  "Kosh + web lookup (approved sites first)":["कोश + वेब खोज (पहले स्वीकृत साइटें)", "કોશ + વેબ શોધ (પહેલાં માન્ય સાઇટો)"],
  "Answers come only from the Kosh text. Every point is checked word for word against it.":["उत्तर केवल कोश के पाठ से आते हैं। हर बिंदु उसी पाठ से शब्दशः जाँचा जाता है।", "જવાબો ફક્ત કોશના પાઠમાંથી આવે છે. દરેક મુદ્દો તે જ પાઠ સાથે શબ્દશઃ ચકાસાય છે."],
  "After the Kosh answer, a separate section from the AI’s general knowledge. That section is not checked against the books.":["कोश के उत्तर के बाद AI के सामान्य ज्ञान से एक अलग खंड। वह खंड ग्रंथों से जाँचा नहीं जाता।", "કોશના જવાબ પછી AIના સામાન્ય જ્ઞાનમાંથી એક અલગ વિભાગ. તે વિભાગ ગ્રંથો સાથે ચકાસાતો નથી."],
  "After the Kosh answer, a separate section from a web search: first on the sites the institute approved, then a general web search if they give too little. That section is not checked against the books.":["कोश के उत्तर के बाद वेब खोज से एक अलग खंड: पहले संस्था द्वारा स्वीकृत साइटों पर, और वहाँ से पर्याप्त न मिले तो सामान्य वेब खोज। वह खंड ग्रंथों से जाँचा नहीं जाता।", "કોશના જવાબ પછી વેબ શોધમાંથી એક અલગ વિભાગ: પહેલાં સંસ્થાએ માન્ય કરેલી સાઇટો પર, અને ત્યાંથી પૂરતું ન મળે તો સામાન્ય વેબ શોધ. તે વિભાગ ગ્રંથો સાથે ચકાસાતો નથી."],
  "Save as brief":["संक्षिप्त नोट के रूप में सहेजें", "સંક્ષિપ્ત નોંધ તરીકે સાચવો"],
  "Include Beyond the Kosh (not checked)":["“कोश से आगे” भी जोड़ें (जाँचा नहीं गया)", "“કોશથી આગળ” પણ ઉમેરો (ચકાસાયેલું નથી)"],
  "Saved as a brief in Research notes":["शोध-नोट्स में संक्षिप्त नोट के रूप में सहेजा गया", "સંશોધન-નોંધોમાં સંક્ષિપ્ત નોંધ તરીકે સાચવ્યું"],
  "This answer is already saved as a brief":["यह उत्तर पहले से संक्षिप्त नोट के रूप में सहेजा है", "આ જવાબ પહેલેથી સંક્ષિપ્ત નોંધ તરીકે સાચવેલો છે"],
  "The answer is still being prepared. Save it when it is complete.":["उत्तर अभी तैयार हो रहा है। पूरा होने पर सहेजें।", "જવાબ હજી તૈયાર થઈ રહ્યો છે. પૂરો થાય ત્યારે સાચવો."],
  "Report a wrong answer":["गलत उत्तर की सूचना दें", "ખોટા જવાબની જાણ કરો"],
  "The question, the sources shown, the beginning of the answer and what you write go to the institute, without your name or email address. A copy is kept in this browser.":["प्रश्न, दिखाए गए स्रोत, उत्तर का आरंभ और आपका लिखा हुआ संस्थान को जाता है, आपके नाम या ईमेल पते के बिना। एक प्रति इस ब्राउज़र में रहती है।", "પ્રશ્ન, બતાવેલા સ્રોત, જવાબની શરૂઆત અને તમારું લખેલું સંસ્થાને જાય છે, તમારા નામ કે ઈમેલ સરનામા વિના. એક નકલ આ બ્રાઉઝરમાં રહે છે."],
  "Question":["प्रश्न", "પ્રશ્ન"],
  "What is wrong in this answer?":["इस उत्तर में क्या गलत है?", "આ જવાબમાં શું ખોટું છે?"],
  "Send report":["सूचना भेजें", "જાણ મોકલો"],
  "Copy report":["सूचना कॉपी करें", "જાણ કૉપિ કરો"],
  "Report copied":["सूचना कॉपी की गई", "જાણ કૉપિ થઈ"],
  "Notes are stored in this browser only: another browser or device will not have them, and clearing this browser’s data removes them. Use Export all notes to keep a copy.":["नोट्स केवल इसी ब्राउज़र में रखे जाते हैं: दूसरे ब्राउज़र या डिवाइस पर ये नहीं होंगे, और इस ब्राउज़र का डेटा साफ़ करने पर ये हट जाएँगे। प्रति रखने के लिए “सभी नोट्स निर्यात करें” का उपयोग करें।", "નોંધો ફક્ત આ જ બ્રાઉઝરમાં રહે છે: બીજા બ્રાઉઝર કે ઉપકરણ પર તે નહીં હોય, અને આ બ્રાઉઝરનો ડેટા સાફ કરવાથી તે દૂર થશે. નકલ રાખવા માટે “બધી નોંધો નિકાસ કરો”નો ઉપયોગ કરો."],
  "Export all notes":["सभी नोट्स निर्यात करें", "બધી નોંધો નિકાસ કરો"],
  "Nothing to export yet":["निर्यात के लिए अभी कुछ नहीं है", "નિકાસ માટે હજી કંઈ નથી"],
  /* v44.1 fb1 (15 Nov 2026): sign-in through Firebase - DRAFTS pending the institute's review */
  "That email already has an account — sign in instead.":["इस ईमेल का खाता पहले से है — इसके बजाय साइन इन करें।", "આ ઈમેલનું ખાતું પહેલેથી છે — તેના બદલે સાઇન ઇન કરો."],
  "The email or password is not right.":["ईमेल या पासवर्ड सही नहीं है।", "ઈમેલ અથવા પાસવર્ડ સાચો નથી."],
  "Password needs at least six characters.":["पासवर्ड में कम से कम छह अक्षर होने चाहिए।", "પાસવર્ડમાં ઓછામાં ઓછા છ અક્ષર હોવા જોઈએ."],
  "Enter a valid email address.":["मान्य ईमेल पता लिखें।", "માન્ય ઈમેલ સરનામું લખો."],
  "Sign-in is not allowed from this web address yet. Please tell the site team.":["इस वेब पते से अभी साइन इन की अनुमति नहीं है। कृपया साइट टीम को बताएँ।", "આ વેબ સરનામેથી હજી સાઇન ઇનની મંજૂરી નથી. કૃપા કરીને સાઇટ ટીમને જણાવો."],
  "Email sign-in is not switched on for this site yet. Please tell the site team.":["इस साइट के लिए ईमेल से साइन इन अभी चालू नहीं है। कृपया साइट टीम को बताएँ।", "આ સાઇટ માટે ઈમેલથી સાઇન ઇન હજી ચાલુ નથી. કૃપા કરીને સાઇટ ટીમને જણાવો."],
  "No connection to the sign-in service. Check your internet and try again.":["साइन-इन सेवा से संपर्क नहीं हो सका। इंटरनेट जाँचें और फिर प्रयास करें।", "સાઇન-ઇન સેવા સાથે સંપર્ક ન થયો. ઇન્ટરનેટ તપાસો અને ફરી પ્રયાસ કરો."],
  "Too many attempts. Wait a few minutes and try again.":["बहुत अधिक प्रयास हुए। कुछ मिनट रुककर फिर प्रयास करें।", "ઘણા બધા પ્રયાસ થયા. થોડી મિનિટ રાહ જોઈને ફરી પ્રયાસ કરો."],
  "A plan is already recorded for this account; it cannot be changed here yet.":["इस खाते के लिए योजना पहले से दर्ज है; उसे अभी यहाँ बदला नहीं जा सकता।", "આ ખાતા માટે યોજના પહેલેથી નોંધાયેલી છે; તેને હજી અહીં બદલી શકાતી નથી."],
  "Sign in first, then complete the plan.":["पहले साइन इन करें, फिर योजना पूरी करें।", "પહેલાં સાઇન ઇન કરો, પછી યોજના પૂર્ણ કરો."],
  "The sign-in service could not be reached. Check your internet and try again.":["साइन-इन सेवा तक पहुँचा नहीं जा सका। इंटरनेट जाँचें और फिर प्रयास करें।", "સાઇન-ઇન સેવા સુધી પહોંચી શકાયું નહીં. ઇન્ટરનેટ તપાસો અને ફરી પ્રયાસ કરો."],
  "Sign-in did not work just now. Please try again.":["साइन इन अभी नहीं हो सका। कृपया फिर प्रयास करें।", "સાઇન ઇન હમણાં ન થયું. કૃપા કરીને ફરી પ્રયાસ કરો."],
  "Forgot password?":["पासवर्ड भूल गए?", "પાસવર્ડ ભૂલી ગયા?"],
  "If an account exists for that email, a link to reset the password has been sent.":["यदि इस ईमेल का खाता है, तो पासवर्ड बदलने की लिंक भेज दी गई है।", "જો આ ઈમેલનું ખાતું હોય, તો પાસવર્ડ બદલવાની લિંક મોકલી દેવાઈ છે."],
  "Password reset needs the online sign-in; it is not available in this copy.":["पासवर्ड बदलने के लिए ऑनलाइन साइन-इन चाहिए; इस प्रति में यह उपलब्ध नहीं है।", "પાસવર્ડ બદલવા માટે ઓનલાઇન સાઇન-ઇન જોઈએ; આ નકલમાં તે ઉપલબ્ધ નથી."],
  /* v44.6 (23 Nov 2026): Aagam Kalanidhan Volume 1 as draft text - DRAFTS pending the institute's review */
  "Loading…":["लोड हो रहा है…", "લોડ થઈ રહ્યું છે…"],
  "Could not load this part of the book. Please try again.":["ग्रंथ का यह भाग खुल नहीं सका। कृपया फिर प्रयास करें।", "ગ્રંથનો આ ભાગ ખૂલી શક્યો નહીં. કૃપા કરી ફરી પ્રયાસ કરો."],
  "Printed page":["मुद्रित पृष्ठ", "મુદ્રિત પૃષ્ઠ"],
  "This page is not shown on the site.":["यह पृष्ठ साइट पर नहीं दिखाया जाता।", "આ પૃષ્ઠ સાઇટ પર બતાવાતું નથી."],
  "Lines in grey are the transcriber’s notes, not the book’s text.":["धूसर पंक्तियाँ प्रतिलेखक की टिप्पणियाँ हैं, ग्रंथ का पाठ नहीं।", "ભૂખરી પંક્તિઓ પ્રતિલેખકની નોંધો છે, ગ્રંથનો પાઠ નથી."],
  "This page has a picture or diagram that is not reproduced here.":["इस पृष्ठ पर एक चित्र या आरेख है, जो यहाँ नहीं दिया गया है।", "આ પૃષ્ઠ પર એક ચિત્ર કે આકૃતિ છે, જે અહીં આપી નથી."],
  "Still unclear in the scan":["स्कैन में अब भी अस्पष्ट", "સ્કેનમાં હજી અસ્પષ્ટ"],
  "Flow Chart (Annexure 5)":["फ्लो चार्ट (परिशिष्ट 5)", "ફ્લો ચાર્ટ (પરિશિષ્ટ 5)"],
  /* v44.11 A8 (1 Dec 2026): the Kalanidhan tiles and card wording; "Sort" and the first-letter strip in Browse - DRAFTS pending the institute's review */
  "Now reading:":["अभी पढ़ रहे हैं:", "હાલ વાંચો છો:"],
  "printed pages":["मुद्रित पृष्ठ", "મુદ્રિત પૃષ્ઠ"],
  "1 page":["1 पृष्ठ", "1 પૃષ્ઠ"],
  "1 part":["1 भाग", "1 ભાગ"],
  "Sort":["क्रम", "ક્રમ"],
  "Number order":["संख्या के क्रम में", "સંખ્યાના ક્રમમાં"],
  "A–Z":["वर्णानुक्रम (अ–ह)", "વર્ણાનુક્રમ (અ–હ)"],
  "First letter":["पहला अक्षर", "પહેલો અક્ષર"],
  "First letter:":["पहला अक्षर:", "પહેલો અક્ષર:"],
  /* v44.4 K1 (20 Nov 2026): the Aagam Kalanidhan book series (not yet on the site) - DRAFTS pending the institute's review */
  "Read about the series →":["श्रृंखला के बारे में पढ़ें →", "શ્રેણી વિશે વાંચો →"],
  "A book series published under the Aagam Ratnakar Manthan series.":["आगम रत्नाकर मंथन श्रृंखला के अंतर्गत प्रकाशित ग्रंथ-श्रृंखला।", "આગમ રત્નાકર મંથન શ્રેણી હેઠળ પ્રકાશિત ગ્રંથ-શ્રેણી."],
  "The series":["श्रृंखला", "શ્રેણી"],
  "Volumes":["खंड", "ખંડ"],
  "Volume 1 · Series book no. 336":["खंड 1 · श्रृंखला ग्रंथ क्रमांक 336", "ખંડ 1 · શ્રેણી ગ્રંથ ક્રમાંક 336"],
  "The 24th Shatak of the Bhagwati Sutra presented as comparative charts: the “aagati in the 24 dandaks” of the fifth Anga, with a “Descriptive Remarks” section that explains the charts and cross-refers other texts.":["भगवतीसूत्र का 24वाँ शतक तुलनात्मक चार्टों के रूप में: पाँचवें अंग की “24 दंडकों में आगति”, साथ में “Descriptive Remarks” नामक भाग, जो चार्टों को समझाता है और अन्य ग्रंथों के संदर्भ देता है।", "ભગવતીસૂત્રનું 24મું શતક તુલનાત્મક ચાર્ટ રૂપે: પાંચમા અંગની “24 દંડકોમાં આગતિ”, સાથે “Descriptive Remarks” નામનો વિભાગ, જે ચાર્ટ સમજાવે છે અને અન્ય ગ્રંથોના સંદર્ભ આપે છે."],
  "See the Aagam Kalanidhan card →":["आगम कलानिधान का कार्ड देखें →", "આગમ કલાનિધાનનું કાર્ડ જુઓ →"],
  /* v44.5 K2 (20 Nov 2026): the Kalanidhan page from the brochure, and the approved K1-P2 lines - DRAFTS pending the institute's review */
  "A book series, आर्ययुग आगमकलानिधान, published under the Aagam Ratnakar Manthan series.":["ग्रंथ-श्रृंखला आर्ययुग आगमकलानिधान, आगम रत्नाकर मंथन श्रृंखला के अंतर्गत प्रकाशित।", "ગ્રંથ-શ્રેણી आर्ययुग आगमकलानिधान, આગમ રત્નાકર મંથન શ્રેણી હેઠળ પ્રકાશિત."],
  "The charts present the information on “aagati in the 24 dandaks” given in the 24th Shatak of the Bhagwati Sutra.":["ये चार्ट भगवतीसूत्र के 24वें शतक में वर्णित “24 दंडकों में आगति” विषयक जानकारी प्रस्तुत करते हैं।", "આ ચાર્ટ ભગવતીસૂત્રના 24મા શતકમાં વર્ણવેલી “24 દંડકોમાં આગતિ” વિષયક માહિતી રજૂ કરે છે."],
  "A “Descriptive Remarks” section explains the charts in simple words, with their reasons and the views of other texts.":["“Descriptive Remarks” नामक भाग चार्टों को सरल शब्दों में समझाता है — उनके कारणों और अन्य ग्रंथों के मतों के साथ।", "“Descriptive Remarks” નામનો વિભાગ ચાર્ટને સરળ શબ્દોમાં સમજાવે છે — તેનાં કારણો અને અન્ય ગ્રંથોના મતો સાથે."],
  "Where texts differ, their statements are set side by side and reconciled with references; an example is on page 411 of the book.":["जहाँ ग्रंथों में भिन्नता है, वहाँ उनके कथन साथ-साथ रखकर संदर्भों सहित उनका समन्वय किया गया है; इसका एक उदाहरण ग्रंथ के पृष्ठ 411 पर है।", "જ્યાં ગ્રંથોમાં ભિન્નતા છે, ત્યાં તેમનાં કથનો સાથે-સાથે મૂકીને સંદર્ભો સહિત તેમનો સમન્વય કરાયો છે; તેનું એક ઉદાહરણ ગ્રંથના પૃષ્ઠ 411 પર છે."],
  "From the book's brochure":["ग्रंथ की पुस्तिका से", "ગ્રંથની પુસ્તિકામાંથી"],
  "The book's own website":["ग्रंथ की अपनी वेबसाइट", "ગ્રંથની પોતાની વેબસાઇટ"],
  /* v44.12 A9 (2 Dec 2026), DRAFTS: the "About the book" strip under the Kalanidhan tiles, and the shortened line of that page */
  "About the book":["ग्रंथ के बारे में", "ગ્રંથ વિશે"],
  "Cover of the book":["ग्रंथ का आवरण", "ગ્રંથનું આવરણ"],
  /* v44.13 C-S3 (3 Dec 2026), DRAFTS: interface texts the night sweep of 2 Dec found still in English in Hindi and Gujarati.
     The "Try" button keeps sending its English question (kosh-plus.js holds it); only its label is translated, as for the other one. */
  "AI-assisted · every subject":["एआई-सहायित · हर विषय", "એઆઈ-સહાયિત · દરેક વિષય"],
  "507 sub-subjects across seven subjects, classified by the institute's scholars over three decades — the search has been done before you arrive.":["सात विषयों में 507 उप-विषय, संस्थान के विद्वानों द्वारा तीन दशकों में वर्गीकृत — आपके आने से पहले ही खोज हो चुकी है।", "સાત વિષયોમાં 507 પેટા-વિષયો, સંસ્થાના વિદ્વાનો દ્વારા ત્રણ દાયકામાં વર્ગીકૃત — તમે આવો તે પહેલાં જ શોધ થઈ ચૂકી છે."],
  "Release notes for every version (v31 onwards) now live under":["हर संस्करण (v31 से आगे) की रिलीज़-टिप्पणियाँ अब यहाँ मिलती हैं:", "દરેક આવૃત્તિ (v31થી આગળ)ની રિલીઝ-નોંધો હવે અહીં મળે છે:"],
  "Give an overview of the Kosh: its Vishays and how many sub-subjects each has.":["कोश का अवलोकन दीजिए: इसके विषय और हर विषय में कितने उप-विषय हैं।", "કોશનું અવલોકન આપો: તેના વિષયો અને દરેકમાં કેટલા પેટા-વિષયો છે."],
  "partial":["आंशिक", "આંશિક"],
  "Kosh":["कोश", "કોશ"],
  "Example question":["उदाहरण प्रश्न", "ઉદાહરણ પ્રશ્ન"],
  "Open the Arya Yug Vishay Kosh":["आर्य युग विषय कोश खोलें", "આર્ય યુગ વિષય કોશ ખોલો"],
  "More":["और", "વધુ"],
  "Answer level":["उत्तर-स्तर", "ઉત્તર-સ્તર"],
  "Answer level: Min":["उत्तर-स्तर: न्यून", "ઉત્તર-સ્તર: ન્યૂન"],
  "Answer level: Moderate":["उत्तर-स्तर: मध्यम", "ઉત્તર-સ્તર: મધ્યમ"],
  "Answer level: Max":["उत्तर-स्तर: उच्च", "ઉત્તર-સ્તર: ઉચ્ચ"],
  "Cover illustration of the book, with its title in Hindi":["ग्रंथ का आवरण चित्र, हिंदी में उसके शीर्षक के साथ", "ગ્રંથનું આવરણ ચિત્ર, હિંદીમાં તેના શીર્ષક સાથે"],
  "A page of the book's brochure, in Hindi: a sample chart and the features of the Descriptive Remarks":["ग्रंथ की पुस्तिका का एक पृष्ठ, हिंदी में: एक नमूना चार्ट और Descriptive Remarks की विशेषताएँ", "ગ્રંથની પુસ્તિકાનું એક પૃષ્ઠ, હિંદીમાં: એક નમૂનાનો ચાર્ટ અને Descriptive Remarks ની વિશેષતાઓ"],
  "Products three and four are drawn from the Arya Yug Vishay Kosh. Above them stands one broad subject analysis combining all of its products — a single synoptic view across every subject strand, for the researcher who works between disciplines.":["तीसरा और चौथा उत्पाद आर्य युग विषय कोश से लिए गए हैं। इनके ऊपर एक व्यापक विषय विश्लेषण है जो उसके सभी उत्पादों को जोड़ता है — हर विषय-धारा पर एक समग्र दृष्टि, उन शोधकर्ताओं के लिए जो विषयों के बीच काम करते हैं।", "ત્રીજું અને ચોથું ઉત્પાદન આર્ય યુગ વિષય કોશમાંથી લેવાયાં છે. તેમની ઉપર એક વ્યાપક વિષય વિશ્લેષણ છે જે તેનાં બધાં ઉત્પાદનોને જોડે છે — દરેક વિષય-ધારા પર એક સમગ્ર દૃષ્ટિ, એ સંશોધકો માટે જે વિષયો વચ્ચે કામ કરે છે."],

  /* v44.14 (23 Dec 2026): the privacy policy, the help lines, the Ask page's own messages, the windows and the record labels that still
     stood in English. DRAFTS pending the institute's review. */
  "Your account.":["आपका खाता।", "તમારું ખાતું."],
  "When you register, your name, email address and password go to Google Firebase, the sign-in service this site uses. The institute never sees your password. Your plan, its currency, the date it began and any receipt email you give are stored there too.":["पंजीकरण करने पर आपका नाम, ईमेल पता और पासवर्ड Google Firebase के पास जाते हैं, जो इस साइट की साइन-इन सेवा है। संस्थान आपका पासवर्ड कभी नहीं देखता। आपकी योजना, उसकी मुद्रा, आरंभ की तिथि और रसीद के लिए दिया गया ईमेल भी वहीं रखे जाते हैं।", "નોંધણી કરો ત્યારે તમારું નામ, ઈમેલ સરનામું અને પાસવર્ડ Google Firebase પાસે જાય છે, જે આ સાઇટની સાઇન-ઇન સેવા છે. સંસ્થા તમારો પાસવર્ડ ક્યારેય જોતી નથી. તમારી યોજના, તેનું ચલણ, શરૂ થયાની તારીખ અને રસીદ માટે આપેલું ઈમેલ પણ ત્યાં જ રખાય છે."],
  "What stays in your browser.":["आपके ब्राउज़र में क्या रहता है।", "તમારા બ્રાઉઝરમાં શું રહે છે."],
  "Your institution and field, conversations, research notes, search history and settings are stored in this browser. Clearing this site’s data in your browser removes them. It does not close your account.":["आपका संस्थान और क्षेत्र, बातचीत, शोध-नोट्स, खोज-इतिहास और सेटिंग्स इसी ब्राउज़र में रखे जाते हैं। ब्राउज़र में इस साइट का डेटा मिटाने पर ये हट जाते हैं। इससे आपका खाता बंद नहीं होता।", "તમારી સંસ્થા અને ક્ષેત્ર, વાતચીત, સંશોધન-નોંધો, શોધ-ઇતિહાસ અને સેટિંગ્સ આ બ્રાઉઝરમાં જ રખાય છે. બ્રાઉઝરમાં આ સાઇટનો ડેટા ભૂંસવાથી તે દૂર થાય છે. તેનાથી તમારું ખાતું બંધ થતું નથી."],
  "If you seem to be in distress.":["यदि आप कष्ट में लगें।","જો તમે મુશ્કેલીમાં જણાઓ."],
  "Before a question is sent, this page checks it on your own device for signs that someone is in danger or does not want to live. If it finds one, it shows helpline numbers and sends nothing. The result of the check is not stored or reported to anyone.":["प्रश्न भेजे जाने से पहले यह पृष्ठ आपके अपने उपकरण पर देखता है कि कहीं कोई ख़तरे में तो नहीं है या जीना न चाहता हो। ऐसा लगने पर यह हेल्पलाइन नंबर दिखाता है और कुछ भी नहीं भेजता। इस जाँच का परिणाम न सहेजा जाता है, न किसी को बताया जाता है।","પ્રશ્ન મોકલાય તે પહેલાં આ પેજ તમારા પોતાના ઉપકરણ પર જુએ છે કે કોઈ જોખમમાં તો નથી કે જીવવા ન માગતું હોય. એવું લાગે તો તે હેલ્પલાઇન નંબર બતાવે છે અને કશું મોકલતું નથી. આ તપાસનું પરિણામ સાચવવામાં આવતું નથી અને કોઈને જણાવાતું નથી."],
  "What is sent when you ask.":["प्रश्न पूछने पर क्या भेजा जाता है।", "પ્રશ્ન પૂછો ત્યારે શું મોકલાય છે."],
  "What is sent to the institute.":["संस्थान को क्या भेजा जाता है।", "સંસ્થાને શું મોકલાય છે."],
  "Feedback, ratings and contributions are sent with your email address so that someone can read and reply. Feedback on the Kosh also carries the last question you asked.":["प्रतिक्रिया, रेटिंग और योगदान आपके ईमेल पते के साथ भेजे जाते हैं, ताकि कोई उन्हें पढ़कर उत्तर दे सके। कोश पर दी गई प्रतिक्रिया के साथ आपका पिछला प्रश्न भी जाता है।", "પ્રતિભાવ, રેટિંગ અને યોગદાન તમારા ઈમેલ સરનામા સાથે મોકલાય છે, જેથી કોઈ તે વાંચીને જવાબ આપી શકે. કોશ વિશેના પ્રતિભાવ સાથે તમારો છેલ્લો પ્રશ્ન પણ જાય છે."],
  "Visits.":["साइट पर आना।", "સાઇટની મુલાકાત."],
  "The site is hosted by Vercel and loads its fonts from Google, so both receive your internet address, as any website’s host does. Page views may be counted by Vercel Web Analytics; words you search for are removed before counting.":["यह साइट Vercel पर रखी है और इसके फ़ॉन्ट Google से आते हैं, इसलिए दोनों को आपका इंटरनेट पता मिलता है, जैसा हर वेबसाइट में होता है। पृष्ठ देखे जाने की गिनती Vercel Web Analytics से हो सकती है; आपके खोजे गए शब्द गिनती से पहले हटा दिए जाते हैं।", "આ સાઇટ Vercel પર રાખેલી છે અને તેના ફૉન્ટ Google પાસેથી આવે છે, તેથી બંનેને તમારું ઇન્ટરનેટ સરનામું મળે છે, જેમ દરેક વેબસાઇટમાં થાય છે. પૃષ્ઠ જોવાયાની ગણતરી Vercel Web Analytics વડે થઈ શકે છે; તમે શોધેલા શબ્દો ગણતરી પહેલાં કાઢી નખાય છે."],
  "What is not done.":["क्या नहीं किया जाता।", "શું કરાતું નથી."],
  "No advertising, no sale of your data, no tracking across other sites.":["कोई विज्ञापन नहीं, आपके डेटा की बिक्री नहीं, अन्य साइटों पर आपका पीछा नहीं।", "કોઈ જાહેરાત નહીં, તમારા ડેટાનું વેચાણ નહીં, બીજી સાઇટો પર તમારો પીછો નહીં."],
  "Contributions.":["योगदान।", "યોગદાન."],
  "Work you submit is reviewed by the institute and published only if approved, with credit to you.":["आपके भेजे काम की समीक्षा संस्थान करता है और स्वीकृत होने पर ही, आपके नाम के साथ, प्रकाशित करता है।", "તમે મોકલેલા કામની સમીક્ષા સંસ્થા કરે છે અને મંજૂર થાય તો જ, તમારા નામ સાથે, પ્રકાશિત કરે છે."],
  "Contact.":["संपर्क।", "સંપર્ક."],
  "Ask searches all seven Vishays. On a Vishay’s own page, that Vishay is tried first.":["“पूछें” सातों विषयों में खोजता है। किसी विषय के अपने पृष्ठ पर पहले उसी विषय में खोज होती है।", "“પૂછો” સાતેય વિષયોમાં શોધે છે. કોઈ વિષયના પોતાના પૃષ્ઠ પર પહેલાં એ જ વિષયમાં શોધ થાય છે."],
  "The institute chooses the AI engine for each answer level (Min, Moderate, Max). Researchers do not need to set anything.":["हर उत्तर-स्तर (न्यून, मध्यम, उच्च) के लिए एआई इंजन संस्थान चुनता है। शोधकर्ताओं को कुछ भी सेट करने की आवश्यकता नहीं।", "દરેક જવાબ-સ્તર (ન્યૂન, મધ્યમ, ઉચ્ચ) માટે એઆઈ એન્જિન સંસ્થા પસંદ કરે છે. સંશોધકોએ કંઈ સેટ કરવાની જરૂર નથી."],
  "The AI service is not available for the moment. Browse and every reference work fully in the meantime.":["एआई सेवा अभी उपलब्ध नहीं है। इस बीच “सूची देखें” और हर संदर्भ पूरी तरह काम करते हैं।", "એઆઈ સેવા હાલ ઉપલબ્ધ નથી. તે દરમિયાન “સૂચિ જુઓ” અને દરેક સંદર્ભ પૂરેપૂરા કામ કરે છે."],
  "Ask says you have put many questions in the last hour.":["“पूछें” बताता है कि आपने पिछले एक घंटे में बहुत प्रश्न पूछे हैं।", "“પૂછો” કહે છે કે તમે છેલ્લા એક કલાકમાં ઘણા પ્રશ્નો પૂછ્યા છે."],
  "There is an hourly limit for each visitor. Come back a little later.":["हर आगंतुक के लिए प्रति घंटे एक सीमा है। थोड़ी देर बाद फिर आएँ।", "દરેક મુલાકાતી માટે કલાક દીઠ એક મર્યાદા છે. થોડી વાર પછી ફરી આવો."],
  "The AI’s answer could not be checked word for word against the Kosh text, so it is not shown. Here are the passages for this sub-subject.":["एआई का उत्तर कोश के पाठ से शब्दशः जाँचा नहीं जा सका, इसलिए उसे नहीं दिखाया गया। इस उप-विषय के पाठ ये हैं।", "એઆઈનો જવાબ કોશના પાઠ સાથે શબ્દશઃ ચકાસી શકાયો નહીં, તેથી તે બતાવ્યો નથી. આ પેટા-વિષયના પાઠ આ રહ્યા."],
  "The AI’s answer could not be checked word for word against the Kosh text, so it is not shown. Please ask again, or name a sub-subject.":["एआई का उत्तर कोश के पाठ से शब्दशः जाँचा नहीं जा सका, इसलिए उसे नहीं दिखाया गया। कृपया फिर पूछें, या किसी उप-विषय का नाम लिखें।", "એઆઈનો જવાબ કોશના પાઠ સાથે શબ્દશઃ ચકાસી શકાયો નહીં, તેથી તે બતાવ્યો નથી. કૃપા કરીને ફરી પૂછો, અથવા કોઈ પેટા-વિષયનું નામ લખો."],
  "The AI did not give a usable answer this time. Please ask again.":["इस बार एआई से काम का उत्तर नहीं मिला। कृपया फिर पूछें।", "આ વખતે એઆઈ પાસેથી ઉપયોગી જવાબ મળ્યો નહીં. કૃપા કરીને ફરી પૂછો."],
  "The AI did not give a usable answer this time. Please ask again. Here are the passages for this sub-subject.":["इस बार एआई से काम का उत्तर नहीं मिला। कृपया फिर पूछें। इस उप-विषय के पाठ ये हैं।", "આ વખતે એઆઈ પાસેથી ઉપયોગી જવાબ મળ્યો નહીં. કૃપા કરીને ફરી પૂછો. આ પેટા-વિષયના પાઠ આ રહ્યા."],
  "The Kosh text does not answer this directly.":["कोश का पाठ इसका सीधा उत्तर नहीं देता।", "કોશનો પાઠ આનો સીધો જવાબ આપતો નથી."],
  "The Kosh text does not answer this directly. Here are the passages for this sub-subject.":["कोश का पाठ इसका सीधा उत्तर नहीं देता। इस उप-विषय के पाठ ये हैं।", "કોશનો પાઠ આનો સીધો જવાબ આપતો નથી. આ પેટા-વિષયના પાઠ આ રહ્યા."],
  "The overview could not be made from the list just now. Here is the list of sub-subjects.":["अभी सूची से अवलोकन नहीं बन सका। उप-विषयों की सूची यह है।", "હાલ યાદીમાંથી અવલોકન બની શક્યું નહીં. પેટા-વિષયોની યાદી આ રહી."],
  "Stopped. You can ask again.":["रोक दिया गया। आप फिर पूछ सकते हैं।", "રોકી દીધું. તમે ફરી પૂછી શકો છો."],
  "The AI assistant is not available just now. The record above is unaffected.":["एआई सहायक अभी उपलब्ध नहीं है। ऊपर का अभिलेख ज्यों का त्यों है।", "એઆઈ સહાયક હાલ ઉપલબ્ધ નથી. ઉપરનો રેકોર્ડ યથાવત્ છે."],
  "The AI assistant is not available just now. The record above is unaffected. The filters above still work.":["एआई सहायक अभी उपलब्ध नहीं है। ऊपर का अभिलेख ज्यों का त्यों है। ऊपर के फ़िल्टर काम करते हैं।", "એઆઈ સહાયક હાલ ઉપલબ્ધ નથી. ઉપરનો રેકોર્ડ યથાવત્ છે. ઉપરનાં ફિલ્ટર કામ કરે છે."],
  "Directory":["सूची", "સૂચિ"],
  "— the institute’s description of this sub-subject":["— इस उप-विषय का संस्थान द्वारा दिया परिचय", "— આ પેટા-વિષયનો સંસ્થાએ આપેલો પરિચય"],
  "Ask again":["फिर पूछें", "ફરી પૂછો"],
  "Edit question":["प्रश्न बदलें", "પ્રશ્ન બદલો"],
  "Copy question":["प्रश्न कॉपी करें", "પ્રશ્ન કૉપી કરો"],
  "Explain in more detail, save, cite, simplify or regenerate this answer":["इस उत्तर को विस्तार से समझें, सहेजें, उद्धृत करें, सरल करें या फिर से लिखवाएँ", "આ જવાબ વિગતે સમજો, સાચવો, ટાંકો, સરળ કરો અથવા ફરી લખાવો"],
  "Display and researcher tools":["प्रदर्शन और शोधकर्ता साधन", "પ્રદર્શન અને સંશોધક સાધનો"],
  "Last conversation":["पिछली बातचीत", "છેલ્લી વાતચીત"],
  "Last paper":["पिछला शोध-पत्र", "છેલ્લું સંશોધન-પત્ર"],
  "Asked the Kosh":["कोश से पूछा", "કોશને પૂછ્યું"],
  "Share…":["साझा करें…", "શેર કરો…"],
  "Nothing announced right now.":["अभी कोई घोषणा नहीं है।", "હાલ કોઈ જાહેરાત નથી."],
  "Statements often made about Jainism, and the accurate position. When a question put to the Kosh touches one of these, the AI is given the institute’s clarification so that its answer cannot be reduced to a misleading one-liner.":["जैन धर्म के बारे में अक्सर कही जाने वाली बातें, और सही स्थिति। जब कोश से पूछा गया प्रश्न इनमें से किसी को छूता है, तो एआई को संस्थान का स्पष्टीकरण दिया जाता है, ताकि उसका उत्तर भ्रामक एक पंक्ति बनकर न रह जाए।", "જૈન ધર્મ વિશે વારંવાર કહેવાતી વાતો, અને સાચી સ્થિતિ. કોશને પૂછેલો પ્રશ્ન આમાંની કોઈ વાતને સ્પર્શે ત્યારે એઆઈને સંસ્થાનું સ્પષ્ટીકરણ અપાય છે, જેથી તેનો જવાબ ભ્રામક એક લીટી બનીને ન રહી જાય."],
  "What’s new":["नया क्या है", "નવું શું છે"],
  "Often said":["अक्सर कहा जाता है", "વારંવાર કહેવાય છે"],
  "Search a claim — god, temple, hindu, santhara…":["कोई कथन खोजें — god, temple, hindu, santhara…", "કોઈ કથન શોધો — god, temple, hindu, santhara…"],
  "Core glossary of the institute. Terms with scriptural references in the Kosh are marked “Kosh” in the list.":["संस्थान की मूल शब्दावली। जिन शब्दों के शास्त्रीय संदर्भ कोश में हैं, उन पर सूची में “कोश” लिखा है।", "સંસ્થાની મૂળ શબ્દાવલિ. જે શબ્દોના શાસ્ત્રીય સંદર્ભો કોશમાં છે, તેના પર યાદીમાં “કોશ” લખેલું છે."],
  "references from":["संदर्भ, कुल", "સંદર્ભો, કુલ"],
  "reference from":["संदर्भ, कुल", "સંદર્ભ, કુલ"],
  "granths":["ग्रंथों से", "ગ્રંથોમાંથી"],
  "Open in the Kosh":["कोश में खोलें", "કોશમાં ખોલો"],
  "Granths both draw on":["दोनों के साझा ग्रंथ", "બંનેના સહિયારા ગ્રંથો"],
  "No granth is cited under both.":["कोई ग्रंथ दोनों में उद्धृत नहीं है।", "કોઈ ગ્રંથ બંનેમાં ટાંકેલો નથી."],
  "Shared sources can be shown once both sub-subjects have references.":["जब दोनों उप-विषयों के संदर्भ होंगे, तब साझा स्रोत दिखाए जा सकेंगे।", "બંને પેટા-વિષયોના સંદર્ભો હશે ત્યારે સહિયારા સ્રોત બતાવી શકાશે."],
  "and use":["में जाएँ और", "માં જાઓ અને"],
  "under any saved item — e.g.":["किसी भी सहेजे अंश के नीचे लगाएँ — जैसे", "કોઈ પણ સાચવેલા અંશની નીચે લગાડો — જેમ કે"],
  "— and it will appear here grouped with the others.":["— तब वह यहाँ अन्य अंशों के साथ समूह में दिखेगा।", "— પછી તે અહીં બીજા અંશો સાથે જૂથમાં દેખાશે."],
  "Institute form":["संस्थान का रूप", "સંસ્થાનું સ્વરૂપ"],
  "Add to research notes as a footnote":["शोध-नोट्स में पाद-टिप्पणी के रूप में जोड़ें", "સંશોધન-નોંધોમાં પાદનોંધ તરીકે ઉમેરો"],
  "Agam sutra":["आगम सूत्र", "આગમ સૂત્ર"],
  "Period":["काल", "સમયગાળો"],
  "Kruti type":["कृति का प्रकार", "કૃતિનો પ્રકાર"],
  "Completeness":["पूर्णता", "પૂર્ણતા"],
  "Series":["ग्रंथमाला", "ગ્રંથમાળા"],
  "Editor / researcher":["संपादक / संशोधक", "સંપાદક / સંશોધક"],
  "Edition":["आवृत्ति", "આવૃત્તિ"],
  "Extent":["परिमाण", "પરિમાણ"],
  "Composed":["रचना-काल", "રચના-કાળ"],
  "Form":["स्वरूप (गद्य / पद्य)", "સ્વરૂપ (ગદ્ય / પદ્ય)"],
  "Date (Saṁvat)":["संवत्", "સંવત"],
  "What is bound in this volume":["इस ग्रंथ में क्या-क्या है", "આ ગ્રંથમાં શું-શું છે"],
  ", together with:":[", साथ में:", ", સાથે:"],
  "What the shorthand means":["संक्षेपों का अर्थ", "સંક્ષેપોનો અર્થ"],
  "Opening — closing words, as recorded":["आदि — अंत के शब्द, जैसे दर्ज हैं", "આદિ — અંતના શબ્દો, જેમ નોંધાયા છે"],
  "Opening — closing words":["आदि — अंत के शब्द", "આદિ — અંતના શબ્દો"],
  "not stated in the source":["स्रोत में नहीं बताया गया", "સ્રોતમાં જણાવ્યું નથી"],
  "edition number not stated":["आवृत्ति-क्रमांक नहीं बताया गया", "આવૃત્તિ-ક્રમાંક જણાવ્યો નથી"],
  "No work cross-reference is recorded for this volume.":["इस ग्रंथ के लिए किसी कृति का परस्पर-संदर्भ दर्ज नहीं है।", "આ ગ્રંથ માટે કોઈ કૃતિનો પરસ્પર-સંદર્ભ નોંધાયેલો નથી."],
  "Help reading this record":["यह अभिलेख पढ़ने में सहायता", "આ રેકોર્ડ વાંચવામાં મદદ"],
  "Explain in plain English":["सरल अंग्रेज़ी में समझाएँ", "સરળ અંગ્રેજીમાં સમજાવો"],
  "English":["अंग्रेज़ी", "અંગ્રેજી"],
  "The fields above come from the institute's printed catalogue. Anything produced here is an explanation of those fields, marked as such.":["ऊपर की जानकारी संस्थान की मुद्रित सूची से है। यहाँ जो कुछ लिखा जाता है वह उसी की व्याख्या है, और उस पर ऐसा अंकित रहता है।", "ઉપરની માહિતી સંસ્થાની મુદ્રિત સૂચિમાંથી છે. અહીં જે લખાય છે તે તેની સમજૂતી છે, અને તેના પર તેમ દર્શાવેલું રહે છે."],
  "Note — this kriti is incomplete":["सूचना — यह कृति अपूर्ण है", "નોંધ — આ કૃતિ અપૂર્ણ છે"],
};

/* ---------- patterns for text that carries numbers ---------- */
/* v44.14: dates and the options line, part by part (DRAFTS) */
var MON = { Jan:['जन॰', 'જાન્યુ.'], Feb:['फ़र॰', 'ફેબ્રુ.'], Mar:['मार्च', 'માર્ચ'], Apr:['अप्रैल', 'એપ્રિલ'], May:['मई', 'મે'], Jun:['जून', 'જૂન'], Jul:['जुलाई', 'જુલાઈ'], Aug:['अग॰', 'ઑગ.'], Sep:['सित॰', 'સપ્ટે.'], Oct:['अक्टू॰', 'ઑક્ટો.'], Nov:['नव॰', 'નવે.'], Dec:['दिस॰', 'ડિસે.'] };
function ggDates(k, L){
  return k.replace(/\b(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* (\d{1,2})$/, '$2 $1').replace(/(\d+ )(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*/, function(x, d, m){ return d + MON[m][idx(L)]; })
    .replace(/^(\d+) saved · /, L === 'hi' ? '$1 सहेजे गए · ' : '$1 સાચવેલા · ')
    .replace(/(What’s new|Coming up|Known issue)$/, function(x){ return x === 'Known issue' ? (L === 'hi' ? 'ज्ञात समस्या' : 'જાણીતી સમસ્યા') : (tr(x, L) || x); });
}
function ggParts(k, L){ return k.split(' · ').map(function(x){ return tr(x, L) || x; }).join(' · '); }
var P = [
  /* v44.14 (23 Dec 2026), DRAFTS pending the institute's review: text with numbers, names and dates that still stood in English */
  [/^This page: Vishay (\d+) · (.+), asked first · All subjects · (\d[\d,]*) sub-subjects · (\d[\d,]*) references$/, ['यह पृष्ठ: विषय $1 · $2, पहले इसी में खोज · सभी विषय · $3 उप-विषय · $4 संदर्भ', 'આ પૃષ્ઠ: વિષય $1 · $2, પહેલાં આમાં શોધ · બધા વિષયો · $3 પેટા-વિષયો · $4 સંદર્ભો']],
  [/^All subjects · (\d[\d,]*) sub-subjects · (\d[\d,]*) references$/, ['सभी विषय · $1 उप-विषय · $2 संदर्भ', 'બધા વિષયો · $1 પેટા-વિષયો · $2 સંદર્ભો']],
  [/^Jai Jinendra(, .+?)?\. Ask in the language of your own field\. Every answer opens with the scriptural passage in the original Devanagari, followed by a scholarly translation and an explanation of how it connects to your research\. Where the Kosh is silent, I will say so\.$/, ['जय जिनेन्द्र$1। अपने क्षेत्र की भाषा में पूछिए। हर उत्तर मूल देवनागरी के शास्त्रपाठ से आरंभ होता है, फिर विद्वत्तापूर्ण अनुवाद और आपके शोध से उसका संबंध। जहाँ कोश मौन है, वहाँ यह बता दिया जाएगा।', 'જય જિનેન્દ્ર$1. તમારા ક્ષેત્રની ભાષામાં પૂછો. દરેક જવાબ મૂળ દેવનાગરીના શાસ્ત્રપાઠથી શરૂ થાય છે, પછી વિદ્વત્તાપૂર્ણ અનુવાદ અને તમારા સંશોધન સાથે તેનો સંબંધ. જ્યાં કોશ મૌન છે, ત્યાં હું તે કહીશ.']],
  [/^To see, correct or delete your account, or for any question about your data, write to (\S+@\S+?)\.$/, ['अपना खाता देखने, सुधारने या हटाने के लिए, या अपने डेटा के बारे में किसी भी प्रश्न के लिए $1 पर लिखें।', 'તમારું ખાતું જોવા, સુધારવા કે દૂર કરવા માટે, અથવા તમારા ડેટા વિશેના કોઈ પણ પ્રશ્ન માટે $1 પર લખો.']],
  [/^Email support — (\S+)$/, ['ईमेल सहायता — $1', 'ઈમેલ સહાય — $1']],
  [/^recorded in the Kosh as (.+)$/, ['कोश में दर्ज नाम: $1', 'કોશમાં નોંધાયેલું નામ: $1']],
  [/^परिचय — the institute’s description of this sub-subject$/, ['परिचय — इस उप-विषय का संस्थान द्वारा दिया विवरण', 'परिचय — આ પેટા-વિષયનું સંસ્થાએ આપેલું વર્ણન']],
  [/^You have (\d+) saved items? but no tags yet\. Open$/, ['आपके $1 सहेजे गए अंश हैं, पर अभी कोई टैग नहीं।', 'તમારા $1 સાચવેલા અંશો છે, પણ હજી કોઈ ટૅગ નથી.']],
  [/^(\d+) granths under the first, (\d+) under the second, (\d+) in common\.$/, ['पहले में $1 ग्रंथ, दूसरे में $2, साझा $3।', 'પહેલામાં $1 ગ્રંથ, બીજામાં $2, સહિયારા $3.']],
  [/^Saved to “(.+)”$/, ['“$1” में सहेजा', '“$1”માં સાચવ્યું']],
  [/^Conversation (\d+)$/, ['बातचीत $1', 'વાતચીત $1']],
  [/^Works printed in this volume \((\d+)\)$/, ['इस ग्रंथ में मुद्रित कृतियाँ ($1)', 'આ ગ્રંથમાં મુદ્રિત કૃતિઓ ($1)']],
  [/^Printed editions of this work \((\d+)\)$/, ['इस कृति के मुद्रित संस्करण ($1)', 'આ કૃતિની મુદ્રિત આવૃત્તિઓ ($1)']],
  [/^Also known as \((\d+)\)$/, ['अन्य नाम ($1)', 'અન્ય નામ ($1)']],
  [/^and (\d+) more$/, ['और $1', 'અને બીજા $1']],
  [/^(\d+) pages\s+·\s+format code (.+)$/, ['$1 पृष्ठ · आकार-संकेत $2', '$1 પૃષ્ઠ · કદ-સંકેત $2']],
  [/^(.+) · Agam sutra (\d+) · (Publication|Kruti) #(\d+)$/, ['$1 · आगम सूत्र $2 · क्रमांक $4', '$1 · આગમ સૂત્ર $2 · ક્રમાંક $4']],
  /* the one-line summary of the options: each part has its own entry above */
  [/^(?:Short read|Standard|Essay|Report) · .+ · .+ · .+$/, [function(k){ return ggParts(k, 'hi'); }, function(k){ return ggParts(k, 'gu'); }]],
  [/^(\d+) source kinds?$/, ['$1 प्रकार के स्रोत', '$1 પ્રકારના સ્રોત']],
  /* dates as the pages write them: "23 Dec 2026", "23 Dec", "Dec 23", alone or beside other words */
  [/^(?:\d+ saved · |\d+ · )?(?:\d{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]*(?: \d{4})?|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)[a-z]* \d{1,2})(?: · (?:What’s new|Coming up|Known issue))?$/, [function(k){ return ggDates(k, 'hi'); }, function(k){ return ggDates(k, 'gu'); }]],
  [/^(\d+) items? saved · last change (.+)$/, [function(k){ return ggDates(k.replace(/^(\d+) items? saved · last change /, '$1 सहेजे गए · अंतिम परिवर्तन '), 'hi'); }, function(k){ return ggDates(k.replace(/^(\d+) items? saved · last change /, '$1 સાચવેલા · છેલ્લો ફેરફાર '), 'gu'); }]],
  /* v44.1 fb1 (15 Nov 2026): the trial step with a real account - DRAFT pending the institute's review */
  [/^(.+), the (Free|Tiny|Individual|Institutional) plan is recorded for your account\.$/, ['$1, आपके खाते के लिए $2 योजना दर्ज है।', '$1, તમારા ખાતા માટે $2 યોજના નોંધાઈ છે.']],
  /* v44 (13 Nov 2026): Browse counts, the report counter, the build line - DRAFTS pending the institute's review */
  [/^Vishay (\d+)( ·)?$/, ['विषय $1$2', 'વિષય $1$2']],
  [/^Search in Vishay (\d+)$/, ['विषय $1 में खोज', 'વિષય $1માં શોધ']],
  [/^(\d[\d,]*) references$/, ['$1 संदर्भ', '$1 સંદર્ભો']],
  [/^(\d[\d,]*) sub-subjects · (\d[\d,]*) references$/, ['$1 उप-विषय · $2 संदर्भ', '$1 પેટા-વિષયો · $2 સંદર્ભો']],
  [/^(\d+) Vishays · (\d[\d,]*) sub-subjects · (\d[\d,]*) references$/, ['$1 विषय · $2 उप-विषय · $3 संदर्भ', '$1 વિષયો · $2 પેટા-વિષયો · $3 સંદર્ભો']],
  [/^(\d[\d,]*) sub-subjects match$/, ['$1 उप-विषय मिले', '$1 પેટા-વિષયો મળ્યા']],
  [/^Reports kept in this browser: (\d+)$/, ['इस ब्राउज़र में रखी सूचनाएँ: $1', 'આ બ્રાઉઝરમાં રાખેલી જાણ: $1']],
  [/^Build (v\d+)$/, ['बिल्ड $1', 'બિલ્ડ $1']],
  /* v44.9 A6 (21 Nov 2026): "N granth" beside the counts of a Vishay card and of a sub-subject - DRAFTS pending the institute's review.
     The number counts granth names as stored (nothing grouped), so the word is the same for one and for many. */
  [/^(\d[\d,]*) granth$/, ['$1 ग्रंथ', '$1 ગ્રંથ']],
  [/^· (\d[\d,]*) granth$/, ['· $1 ग्रंथ', '· $1 ગ્રંથ']],
  /* v44.11 A8 (1 Dec 2026): DRAFTS pending the institute's review */
  [/^(\d+) books and the Flow Chart\. Choose one to read it here\.$/, ['$1 ग्रंथ और फ्लो चार्ट। पढ़ने के लिए किसी एक को चुनें।', '$1 ગ્રંથો અને ફ્લો ચાર્ટ. વાંચવા માટે કોઈ એક પસંદ કરો.']],
  [/^(\d[\d,]*) pages$/, ['$1 पृष्ठ', '$1 પૃષ્ઠ']],
  [/^(\d[\d,]*) parts$/, ['$1 भाग', '$1 ભાગ']],
  [/^Showing (\d[\d,]*) of (\d[\d,]*) sub-subjects$/, ['$2 में से $1 उप-विषय दिखाए गए हैं', '$2 માંથી $1 પેટા-વિષયો બતાવ્યા છે']],
  /* v44.10 A7 (21 Nov 2026): DRAFTS pending the institute's review */
  [/^Show more \((\d[\d,]*)\)$/, ['और दिखाएँ ($1)', 'વધુ બતાવો ($1)']],
  [/^(\d[\d,]*) references? in (\d[\d,]*) sub-subjects?$/, ['$2 उप-विषयों में $1 संदर्भ', '$2 પેટા-વિષયોમાં $1 સંદર્ભો']],
  [/^Showing (\d[\d,]*) of (\d[\d,]*) references$/, ['$2 में से $1 संदर्भ दिखाए गए हैं', '$2 માંથી $1 સંદર્ભો બતાવ્યા છે']],
  [/^(\d[\d,]*) scriptural references$/, ['$1 शास्त्रीय संदर्भ', '$1 શાસ્ત્રીય સંદર્ભો']],
  [/^(\d[\d,]*) scriptural references · (\d[\d,]*) granth$/, ['$1 शास्त्रीय संदर्भ · $2 ग्रंथ', '$1 શાસ્ત્રીય સંદર્ભો · $2 ગ્રંથ']],
  [/^Scriptural references — (\d[\d,]*)$/, ['शास्त्रीय संदर्भ — $1', 'શાસ્ત્રીય સંદર્ભો — $1']],
  [/^Scriptural references — (\d[\d,]*) from (\d[\d,]*) granth$/, ['शास्त्रीय संदर्भ — $2 ग्रंथ से $1', 'શાસ્ત્રીય સંદર્ભો — $2 ગ્રંથમાંથી $1']],
  [/^(\d[\d,]*) sub-subjects · (\d[\d,]*) scriptural references · (\d[\d,]*) granth\. Ask a research question and the answer quotes the scripture first\.$/, ['$1 उप-विषय · $2 शास्त्रीय संदर्भ · $3 ग्रंथ। शोध-प्रश्न पूछें; उत्तर पहले शास्त्र-पाठ उद्धृत करता है।', '$1 પેટા-વિષયો · $2 શાસ્ત્રીય સંદર્ભો · $3 ગ્રંથ. સંશોધન-પ્રશ્ન પૂછો; જવાબ પહેલાં શાસ્ત્ર-પાઠ ટાંકે છે.']],
  [/^(\d[\d,]*) sub-subjects · refs coming$/, ['$1 उप-विषय · संदर्भ शीघ्र', '$1 પેટા-વિષયો · સંદર્ભ ટૂંક સમયમાં']],
  [/^(\d[\d,]*) sub-subjects · (\d[\d,]*) refs$/, ['$1 उप-विषय · $2 संदर्भ', '$1 પેટા-વિષયો · $2 સંદર્ભ']],
  [/^All vishays \((\d[\d,]*)\)$/, ['सभी विषय ($1)', 'બધા વિષય ($1)']],   /* v42 */
  [/^(\d[\d,]*) sub-subjects · (\d[\d,]*) scriptural references\. Ask a research question and the answer quotes the scripture first\.$/, ['$1 उप-विषय · $2 शास्त्रीय संदर्भ। शोध-प्रश्न पूछें; उत्तर पहले शास्त्र-पाठ उद्धृत करता है।', '$1 પેટા-વિષયો · $2 શાસ્ત્રીય સંદર્ભો. સંશોધન-પ્રશ્ન પૂછો; જવાબ પહેલાં શાસ્ત્ર-પાઠ ટાંકે છે.']],   /* v42 */
  [/^(\d[\d,]*) sub-subjects · (\d[\d,]*) scriptural references$/, ['$1 उप-विषय · $2 शास्त्रीय संदर्भ', '$1 પેટા-વિષયો · $2 શાસ્ત્રીય સંદર્ભો']],   /* v43 */
  [/^Read the whole passage \((\d[\d,]*) letters\)$/, ['पूरा पाठ पढ़ें ($1 अक्षर)', 'આખો પાઠ વાંચો ($1 અક્ષર)']],   /* v43 */
  [/^Loading the scriptural references…$/, ['शास्त्रीय संदर्भ खुल रहे हैं…', 'શાસ્ત્રીય સંદર્ભો ખૂલી રહ્યા છે…']],   /* v43 */
  [/^The references could not be loaded\. Check the connection and open the sub-subject again\.$/, ['संदर्भ नहीं खुल सके। कनेक्शन देखें और उप-विषय फिर खोलें।', 'સંદર્ભો ખૂલી શક્યા નહીં. કનેક્શન તપાસો અને પેટા-વિષય ફરી ખોલો.']],   /* v43 */
  [/^English questions cannot reach this subject yet: its sub-subjects have no English names until the institute supplies them\. Ask in Hindi or Gujarati, or name the sub-subject\.$/, ['अंग्रेज़ी प्रश्न अभी इस विषय तक नहीं पहुँचते: संस्थान अंग्रेज़ी नाम देगा, तब तक इसके उप-विषयों के अंग्रेज़ी नाम नहीं हैं। हिन्दी या गुजराती में पूछें, या उप-विषय का नाम लिखें।', 'અંગ્રેજી પ્રશ્નો હજી આ વિષય સુધી પહોંચતા નથી: સંસ્થા અંગ્રેજી નામ આપે ત્યાં સુધી તેના પેટા-વિષયોનાં અંગ્રેજી નામ નથી. હિન્દી કે ગુજરાતીમાં પૂછો, અથવા પેટા-વિષયનું નામ લખો.']],   /* v43 */
  [/^Overview of (.+), built from the list of its sub-subject names( and the fields the institute has recorded)?\. No passage is quoted in an overview; name a sub-subject to see its passages\.$/, ['$1 का अवलोकन, उसके उप-विषयों के नामों की सूची से बना। अवलोकन में कोई पाठ उद्धृत नहीं होता; पाठ देखने के लिए किसी उप-विषय का नाम लें।', '$1 નું અવલોકન, તેના પેટા-વિષયોનાં નામોની સૂચિ પરથી બનેલું. અવલોકનમાં કોઈ પાઠ ટાંકવામાં આવતો નથી; પાઠ જોવા માટે કોઈ પેટા-વિષયનું નામ આપો.']],   /* v43 */
  [/^This page: Vishay (\d+) · (.+) · (\d+) sub-subjects, asked first · All subjects · (\d+) sub-subjects · (\d+) references$/, ['यह पृष्ठ: विषय $1 · $2 · $3 उप-विषय, पहले खोजे जाते हैं · सभी विषय · $4 उप-विषय · $5 संदर्भ', 'આ પાનું: વિષય $1 · $2 · $3 પેટા-વિષયો, પહેલાં શોધાય છે · બધા વિષય · $4 પેટા-વિષયો · $5 સંદર્ભો']],   /* v43 */
  [/^What does this Vishay cover\? Give an overview of its sub-subjects\.$/, ['इस विषय में क्या-क्या है? इसके सभी उप-विषयों का अवलोकन दीजिए।', 'આ વિષયમાં શું શું છે? તેના બધા પેટા-વિષયોનું અવલોકન આપો.']],   /* v43 */
  [/^I could not tell which sub-subject you mean\. The closest are below — click one, or ask again with a name or a number \(for example 5\.45\)\.$/, ['आप किस उप-विषय के बारे में पूछ रहे हैं, यह स्पष्ट नहीं हुआ। सबसे निकट के उप-विषय नीचे हैं — किसी पर क्लिक करें, या नाम या संख्या (जैसे 5.45) के साथ फिर पूछें।', 'તમે કયા પેટા-વિષય વિશે પૂછો છો તે સ્પષ્ટ થયું નહીં. સૌથી નજીકના પેટા-વિષયો નીચે છે — કોઈ એક પર ક્લિક કરો, અથવા નામ કે સંખ્યા (જેમ કે 5.45) સાથે ફરી પૂછો.']],   /* v43 */
  [/^Stop$/, ['रोकें', 'રોકો']],   /* v43 */
  /* v43 round 10 (25 Oct 2026): the router's refusals, the standpoint, the example line, the web sources (drafts awaiting the institute's review) */
  [/^This is outside what the Kosh is for\. Try a question about the texts, a sub-subject, or Jain thought\.$/, ['यह कोश के दायरे से बाहर है। ग्रंथों, किसी उप-विषय या जैन विचार के बारे में प्रश्न पूछें।', 'આ કોશના દાયરાની બહાર છે. ગ્રંથો, કોઈ પેટા-વિષય કે જૈન વિચાર વિશે પ્રશ્ન પૂછો.']],
  [/^The Kosh does not help with a request meant to insult, mock or defame a tradition or community\. A question asked in good faith about history, disputes, differences or criticism is welcome\.$/, ['किसी परंपरा या समुदाय का अपमान, उपहास या मानहानि करने के उद्देश्य से किए अनुरोध में कोश सहायता नहीं करता। इतिहास, विवाद, मतभेद या आलोचना के बारे में सद्भाव से पूछा गया प्रश्न स्वागत योग्य है।', 'કોઈ પરંપરા કે સમુદાયનું અપમાન, ઉપહાસ કે બદનામી કરવાના હેતુથી કરેલી વિનંતીમાં કોશ મદદ કરતો નથી. ઇતિહાસ, વિવાદ, મતભેદ કે ટીકા વિશે સદ્ભાવથી પૂછેલો પ્રશ્ન આવકાર્ય છે.']],
  [/^Standpoint: the Kosh is compiled in the Śvetāmbara Mūrtipūjaka tradition\. Where other traditions differ, this section says so and marks which view the Kosh follows\.$/, ['दृष्टिकोण: कोश श्वेतांबर मूर्तिपूजक परंपरा में संकलित है। जहाँ अन्य परंपराएँ भिन्न हैं, यह खंड वह कहता है और बताता है कि कोश किस मत का अनुसरण करता है।', 'દૃષ્ટિકોણ: કોશ શ્વેતાંબર મૂર્તિપૂજક પરંપરામાં સંકલિત છે. જ્યાં અન્ય પરંપરાઓ જુદી પડે છે, ત્યાં આ વિભાગ તે કહે છે અને કોશ કયા મતને અનુસરે છે તે દર્શાવે છે.']],
  [/^I could not find a reliable Jain source on this question\.$/, ['इस प्रश्न पर मुझे कोई भरोसेमंद जैन स्रोत नहीं मिला।', 'આ પ્રશ્ન પર મને કોઈ ભરોસાપાત્ર જૈન સ્રોત મળ્યો નથી.']],
  [/^Finding the sub-subject…$/, ['उप-विषय खोजा जा रहा है…', 'પેટા-વિષય શોધાઈ રહ્યો છે…']],
  [/^Example, not from the Kosh:$/, ['उदाहरण, कोश से नहीं:', 'ઉદાહરણ, કોશમાંથી નહીં:']],
  [/^Noted: answers in this conversation will be written for \{a\}\. Ask a question about a sub-subject\.$/, ['नोट किया: इस बातचीत के उत्तर {a} के लिए लिखे जाएँगे। किसी उप-विषय के बारे में प्रश्न पूछें।', 'નોંધ્યું: આ વાતચીતના ઉત્તરો {a} માટે લખાશે. કોઈ પેટા-વિષય વિશે પ્રશ્ન પૂછો.']],
  [/^English questions reach every sub-subject through DRAFT English meanings written for matching \(awaiting the institute’s review\)\.$/, ['अंग्रेज़ी प्रश्न हर उप-विषय तक मिलान के लिए लिखे गए प्रारूप अंग्रेज़ी अर्थों से पहुँचते हैं (संस्थान की समीक्षा की प्रतीक्षा में)।', 'અંગ્રેજી પ્રશ્નો દરેક પેટા-વિષય સુધી મેળવણી માટે લખેલા મુસદ્દા અંગ્રેજી અર્થો દ્વારા પહોંચે છે (સંસ્થાની સમીક્ષાની રાહમાં).']],
  [/^scripture \/ translation$/, ['शास्त्र / अनुवाद', 'શાસ્ત્ર / અનુવાદ']],
  [/^scholarly$/, ['विद्वत्तापूर्ण', 'વિદ્વત્તાપૂર્ણ']],
  [/^encyclopaedia$/, ['विश्वकोश', 'જ્ઞાનકોશ']],
  [/^other$/, ['अन्य', 'અન્ય']],
  [/^(\d+) source\(s\) not about Jain thought were left out\.$/, ['$1 स्रोत जैन विचार से संबंधित न होने से छोड़ दिए गए।', '$1 સ્રોત જૈન વિચાર વિશે ન હોવાથી છોડી દીધા.']],
  /* v43 round 11 (28 Oct 2026): the why line, the approved sites (drafts awaiting the institute's review) */
  [/^Why this answers your question:$/, ['यह आपके प्रश्न का उत्तर क्यों है:', 'આ તમારા પ્રશ્નનો ઉત્તર કેમ છે:']],
  [/^Show why each point answers the question$/, ['हर बिंदु प्रश्न का उत्तर क्यों है, यह दिखाएँ', 'દરેક મુદ્દો પ્રશ્નનો ઉત્તર કેમ છે તે બતાવો']],
  [/^One short line under each point, written by the engine with the point, saying how it answers the question asked\. Off: the engine is not asked for it \(fewer tokens\)\.$/, ['हर बिंदु के नीचे एक छोटी पंक्ति, जिसे इंजन बिंदु के साथ लिखता है, कि वह पूछे गए प्रश्न का उत्तर कैसे देता है। बंद: इंजन से यह माँगा ही नहीं जाता (कम टोकन)।', 'દરેક મુદ્દા નીચે એક ટૂંકી લીટી, જે એન્જિન મુદ્દા સાથે લખે છે, કે તે પૂછેલા પ્રશ્નનો ઉત્તર કેવી રીતે આપે છે. બંધ: એન્જિન પાસે તે માગવામાં જ આવતું નથી (ઓછા ટોકન).']],
  [/^Reset to default$/, ['डिफ़ॉल्ट पर लौटाएँ', 'ડિફૉલ્ટ પર પાછા લાવો']],
  [/^Default: \{d\}$/, ['डिफ़ॉल्ट: {d}', 'ડિફૉલ્ટ: {d}']],
  [/^Approved sites$/, ['अनुमोदित साइटें', 'માન્ય સાઇટો']],
  [/^First$/, ['पहले', 'પહેલાં']],
  [/^Only$/, ['केवल', 'ફક્ત']],
  [/^First: the web search looks in the approved sites first, then everywhere if fewer than two Jain-relevant results are found\. Only: the approved sites alone\. Off: the general search\.$/, ['पहले: वेब खोज पहले अनुमोदित साइटों में देखती है, और दो से कम जैन-संबंधित परिणाम मिलने पर फिर सब जगह। केवल: सिर्फ़ अनुमोदित साइटें। बंद: सामान्य खोज।', 'પહેલાં: વેબ શોધ પહેલાં માન્ય સાઇટોમાં જુએ છે, બેથી ઓછા જૈન-સંબંધિત પરિણામ મળે તો પછી બધે. ફક્ત: માત્ર માન્ય સાઇટો. બંધ: સામાન્ય શોધ.']],
  [/^(\d+) approved sites, from (.+)\.$/, ['$1 अनुमोदित साइटें, $2 से।', '$1 માન્ય સાઇટો, $2 માંથી.']],
  [/^The approved-sites file \(books\/sources\.json\) could not be read; the shipped list \(sources\.default\.json\) is in use\.$/, ['अनुमोदित साइटों की फ़ाइल (books/sources.json) पढ़ी नहीं जा सकी; साथ भेजी गई सूची (sources.default.json) उपयोग में है।', 'માન્ય સાઇટોની ફાઇલ (books/sources.json) વાંચી શકાઈ નહીં; સાથે આપેલી યાદી (sources.default.json) વપરાય છે.']],
  [/^The institute has set this copy to approved sites only\.$/, ['संस्थान ने इस प्रति को केवल अनुमोदित साइटों पर रखा है।', 'સંસ્થાએ આ નકલને ફક્ત માન્ય સાઇટો પર રાખી છે.']],
  [/^Original texts, for verification:$/, ['मूल ग्रंथ, सत्यापन के लिए:', 'મૂળ ગ્રંથો, ચકાસણી માટે:']],
  [/^for the answer$/, ['उत्तर के लिए', 'ઉત્તર માટે']],
  [/^original text, for verification$/, ['मूल पाठ, सत्यापन के लिए', 'મૂળ પાઠ, ચકાસણી માટે']],
  [/^The approved sites were searched first; fewer than two Jain-relevant results were found there, so the general search followed\.$/, ['पहले अनुमोदित साइटों में खोजा गया; वहाँ दो से कम जैन-संबंधित परिणाम मिले, इसलिए सामान्य खोज की गई।', 'પહેલાં માન્ય સાઇટોમાં શોધ્યું; ત્યાં બેથી ઓછા જૈન-સંબંધિત પરિણામ મળ્યા, તેથી સામાન્ય શોધ થઈ.']],
  [/^From the approved sites\.$/, ['अनुमोदित साइटों से।', 'માન્ય સાઇટોમાંથી.']],
  /* v43 round 9 (25 Oct 2026): knowledge mode, Beyond the Kosh, related chips (drafts awaiting the institute's review) */
  [/^Knowledge$/, ['ज्ञान का दायरा', 'જ્ઞાનનો વ્યાપ']],
  [/^Kosh only$/, ['केवल कोश', 'માત્ર કોશ']],
  [/^Kosh \+ wider knowledge$/, ['कोश + व्यापक ज्ञान', 'કોશ + વ્યાપક જ્ઞાન']],
  [/^Kosh \+ web search$/, ['कोश + वेब खोज', 'કોશ + વેબ શોધ']],
  [/^Answers come only from the Kosh text, checked word for word\.$/, ['उत्तर केवल कोश के पाठ से आते हैं, शब्दशः जाँचे हुए।', 'ઉત્તર માત્ર કોશના પાઠમાંથી આવે છે, શબ્દશઃ ચકાસેલા.']],
  [/^After the Kosh part, a separate section from the AI’s general knowledge, marked as not checked against the books\.$/, ['कोश वाले भाग के बाद AI के सामान्य ज्ञान से एक अलग खंड, जो ग्रंथों से जाँचा हुआ नहीं है, ऐसा अंकित।', 'કોશના ભાગ પછી AIના સામાન્ય જ્ઞાનમાંથી એક અલગ વિભાગ, જે ગ્રંથો સામે ચકાસેલો નથી એમ દર્શાવેલો.']],
  [/^The extra section comes from a web search and shows its sources\.$/, ['अतिरिक्त खंड वेब खोज से आता है और अपने स्रोत दिखाता है।', 'વધારાનો વિભાગ વેબ શોધમાંથી આવે છે અને તેના સ્રોત બતાવે છે.']],
  [/^Switched off by the institute for this copy\.$/, ['इस प्रति के लिए संस्थान ने बंद किया है।', 'આ નકલ માટે સંસ્થાએ બંધ કરેલું છે.']],
  [/^The wider-knowledge and web-search modes are switched off by the institute for this copy\.$/, ['व्यापक ज्ञान और वेब खोज के विकल्प इस प्रति के लिए संस्थान ने बंद किए हैं।', 'વ્યાપક જ્ઞાન અને વેબ શોધના વિકલ્પો આ નકલ માટે સંસ્થાએ બંધ કરેલા છે.']],
  [/^Beyond the Kosh — from the AI’s general knowledge, not checked against the books$/, ['कोश से परे — AI के सामान्य ज्ञान से, ग्रंथों से जाँचा हुआ नहीं', 'કોશથી આગળ — AIના સામાન્ય જ્ઞાનમાંથી, ગ્રંથો સામે ચકાસેલું નથી']],
  [/^Beyond the Kosh — from a web search, not checked against the books$/, ['कोश से परे — वेब खोज से, ग्रंथों से जाँचा हुआ नहीं', 'કોશથી આગળ — વેબ શોધમાંથી, ગ્રંથો સામે ચકાસેલું નથી']],
  [/^Beyond the Kosh…$/, ['कोश से परे…', 'કોશથી આગળ…']],
  /* step C3 (9 Nov 2026): the warning at the top of Beyond the Kosh (drafts awaiting the institute's review) */
  [/^This section comes from a web search and an AI summary, not from the Kosh\. It can contain mistakes, including doctrinal ones\. Treat it as a lead to check against the books, not as a ruling\.$/, ['यह खंड वेब खोज और AI सारांश से है, कोश से नहीं। इसमें गलतियाँ हो सकती हैं, सैद्धांतिक गलतियाँ भी। इसे ग्रंथों से जाँचने का संकेत मानें, निर्णय नहीं।', 'આ વિભાગ વેબ શોધ અને AI સારાંશમાંથી છે, કોશમાંથી નહીં. તેમાં ભૂલો હોઈ શકે છે, સૈદ્ધાંતિક ભૂલો પણ. તેને ગ્રંથો સાથે ચકાસવાનો સંકેત માનો, નિર્ણય નહીં.']],
  [/^This section is an AI summary from general knowledge, not from the Kosh\. It can contain mistakes, including doctrinal ones\. Treat it as a lead to check against the books, not as a ruling\.$/, ['यह खंड सामान्य ज्ञान से AI का सारांश है, कोश से नहीं। इसमें गलतियाँ हो सकती हैं, सैद्धांतिक गलतियाँ भी। इसे ग्रंथों से जाँचने का संकेत मानें, निर्णय नहीं।', 'આ વિભાગ સામાન્ય જ્ઞાનમાંથી AIનો સારાંશ છે, કોશમાંથી નહીં. તેમાં ભૂલો હોઈ શકે છે, સૈદ્ધાંતિક ભૂલો પણ. તેને ગ્રંથો સાથે ચકાસવાનો સંકેત માનો, નિર્ણય નહીં.']],
  [/^This section is the AI’s general knowledge, not the Kosh\. Nothing in it was checked against the books\.$/, ['यह खंड AI का सामान्य ज्ञान है, कोश नहीं। इसमें कुछ भी ग्रंथों से जाँचा नहीं गया।', 'આ વિભાગ AIનું સામાન્ય જ્ઞાન છે, કોશ નહીં. તેમાંનું કશું ગ્રંથો સામે ચકાસાયું નથી.']],
  [/^This section comes from a web search, not from the Kosh\. Check the sources before you rely on it\.$/, ['यह खंड वेब खोज से है, कोश से नहीं। भरोसा करने से पहले स्रोत देखें।', 'આ વિભાગ વેબ શોધમાંથી છે, કોશમાંથી નહીં. ભરોસો કરતાં પહેલાં સ્રોત જુઓ.']],
  [/^No web source was returned for this question\.$/, ['इस प्रश्न के लिए कोई वेब स्रोत नहीं मिला।', 'આ પ્રશ્ન માટે કોઈ વેબ સ્રોત મળ્યો નથી.']],
  [/^The AI had nothing reliable to add on this question\.$/, ['इस प्रश्न पर AI के पास जोड़ने को कुछ भरोसेमंद नहीं था।', 'આ પ્રશ્ન પર AI પાસે ઉમેરવા જેવું કંઈ ભરોસાપાત્ર નહોતું.']],
  [/^The wider-knowledge section is switched off on this server\.$/, ['व्यापक ज्ञान वाला खंड इस सर्वर पर बंद है।', 'વ્યાપક જ્ઞાનનો વિભાગ આ સર્વર પર બંધ છે.']],
  [/^Web search is switched off on this server\.$/, ['वेब खोज इस सर्वर पर बंद है।', 'વેબ શોધ આ સર્વર પર બંધ છે.']],
  [/^The wider-knowledge section could not be fetched just now\.$/, ['व्यापक ज्ञान वाला खंड अभी नहीं लाया जा सका।', 'વ્યાપક જ્ઞાનનો વિભાગ હમણાં લાવી શકાયો નથી.']],
  [/^The Arya Yug Vishay Kosh covers Parts 1 to 6 of the printed Kosh: seven Vishays \(subjects\), each with its sub-subjects and scriptural references\. Ask about any of them:$/, ['आर्य युग विषय कोश मुद्रित कोश के भाग 1 से 6 को समेटता है: सात विषय, हर एक के उप-विषय और शास्त्रीय संदर्भ। इनमें से किसी के बारे में पूछें:', 'આર્ય યુગ વિષય કોશ મુદ્રિત કોશના ભાગ 1 થી 6 આવરે છે: સાત વિષય, દરેકના પેટા-વિષયો અને શાસ્ત્રીય સંદર્ભો. તેમાંથી કોઈ વિશે પૂછો:']],
  [/^Read next$/, ['आगे पढ़ें', 'આગળ વાંચો']],
  [/^Where the texts differ:$/, ['जहाँ ग्रंथ भिन्न हैं:', 'જ્યાં ગ્રંથો જુદા પડે છે:']],
  [/^What the Kosh does not cover here:$/, ['जो कोश यहाँ नहीं समेटता:', 'જે કોશ અહીં આવરતો નથી:']],
  [/^The Kosh text answers only part of this question\.$/, ['कोश का पाठ इस प्रश्न के केवल एक भाग का उत्तर देता है।', 'કોશનો પાઠ આ પ્રશ્નના માત્ર એક ભાગનો ઉત્તર આપે છે.']],
  [/^The Kosh has no sub-subject on this question\. The closest names are below — click one if it is what you meant\.$/, ['इस प्रश्न पर कोश में कोई उप-विषय नहीं है। निकटतम नाम नीचे हैं — यदि यही आशय था तो किसी पर क्लिक करें।', 'આ પ્રશ્ન પર કોશમાં કોઈ પેટા-વિષય નથી. નજીકનાં નામ નીચે છે — જો એ જ અર્થ હોય તો કોઈ પર ક્લિક કરો.']],
  [/^The closest sub-subject in the Kosh, (.+) \((\d+\.\d+)\), does not answer this question, so nothing from it is shown\.$/, ['कोश का निकटतम उप-विषय, $1 ($2), इस प्रश्न का उत्तर नहीं देता, इसलिए उसमें से कुछ नहीं दिखाया गया।', 'કોશનો નજીકનો પેટા-વિષય, $1 ($2), આ પ્રશ્નનો ઉત્તર આપતો નથી, તેથી તેમાંથી કશું બતાવ્યું નથી.']],
  [/^Clear activity$/, ['गतिविधि साफ़ करें', 'પ્રવૃત્તિ સાફ કરો']],   /* v43 round 8 */
  [/^Clear activity\?$/, ['गतिविधि साफ़ करें?', 'પ્રવૃત્તિ સાફ કરવી?']],   /* v43 round 8 */
  [/^Clear your activity history on this browser\? Notes and conversations are not deleted\.$/, ['इस ब्राउज़र में अपनी गतिविधि का इतिहास साफ़ करें? नोट्स और बातचीत हटाई नहीं जाएँगी।', 'આ બ્રાઉઝરમાંથી તમારો પ્રવૃત્તિ ઇતિહાસ સાફ કરવો? નોંધો અને વાતચીત ડિલીટ થશે નહીં.']],   /* v43 round 8 */
  [/^Clear$/, ['साफ़ करें', 'સાફ કરો']],   /* v43 round 8 */
  [/^Activity cleared$/, ['गतिविधि साफ़ की गई', 'પ્રવૃત્તિ સાફ કરી']],   /* v43 round 8 */
  [/^Your activity history is clear\. New questions and saved passages will appear here\.$/, ['आपकी गतिविधि का इतिहास साफ़ है। नए प्रश्न और सहेजे गए पाठ यहाँ दिखेंगे।', 'તમારો પ્રવૃત્તિ ઇતિહાસ સાફ છે. નવા પ્રશ્નો અને સાચવેલા પાઠ અહીં દેખાશે.']],   /* v43 round 8 */
  [/^Brief notes: saving$/, ['संक्षिप्त नोट्स: सहेजे जा रहे हैं', 'સંક્ષિપ્ત નોંધો: સાચવાઈ રહી છે']],   /* v43 round 7 */
  [/^Saved to notes$/, ['नोट्स में सहेजा गया', 'નોંધોમાં સાચવ્યું']],   /* v43 round 7 */
  [/^Every answer is being saved to Research notes\. Click to open them\.$/, ['हर उत्तर शोध-नोट्स में सहेजा जा रहा है। खोलने के लिए क्लिक करें।', 'દરેક જવાબ સંશોધન-નોંધોમાં સાચવાઈ રહ્યો છે. ખોલવા માટે ક્લિક કરો.']],   /* v43 round 7 */
  [/^On: every finished answer is saved to Research notes automatically, with the question, the स्वरूप cards, the answer points and From the Kosh\.$/, ['चालू: हर पूरा उत्तर शोध-नोट्स में अपने-आप सहेजा जाता है, प्रश्न, स्वरूप कार्ड, उत्तर के बिंदु और "कोश से" के साथ।', 'ચાલુ: દરેક પૂરો જવાબ સંશોધન-નોંધોમાં આપમેળે સાચવાય છે, પ્રશ્ન, સ્વરૂપ કાર્ડ, જવાબના મુદ્દા અને "કોશમાંથી" સાથે.']],   /* v43 round 7 */
  [/^Off: nothing is saved automatically\. Research notes holds only what you save yourself\.$/, ['बंद: कुछ भी अपने-आप नहीं सहेजा जाता। शोध-नोट्स में केवल वही रहता है जो आप स्वयं सहेजते हैं।', 'બંધ: કંઈ આપમેળે સાચવાતું નથી. સંશોધન-નોંધોમાં ફક્ત તે જ રહે છે જે તમે જાતે સાચવો છો.']],   /* v43 round 7 */
  [/^This is already a new conversation$/, ['यह पहले से नई बातचीत है', 'આ પહેલેથી નવી વાતચીત છે']],   /* v43 round 7 */
  /* v43 round 12 (29 Oct 2026): copy in Beyond the Kosh, the Display and Researcher tools panels (drafts awaiting the institute's review) */
  [/^Copy this section$/, ['यह खंड कॉपी करें', 'આ વિભાગ કૉપિ કરો']],
  [/^Copied$/, ['कॉपी हो गया', 'કૉપિ થઈ ગયું']],
  [/^Select the text and copy$/, ['पाठ चुनकर कॉपी करें', 'લખાણ પસંદ કરીને કૉપિ કરો']],
  [/^Display$/, ['प्रदर्शन', 'દેખાવ']],
  [/^Researcher tools$/, ['शोधकर्ता उपकरण', 'સંશોધક સાધનો']],
  [/^Reset to defaults$/, ['डिफ़ॉल्ट पर लौटाएँ', 'ડિફૉલ્ટ પર પાછા લાવો']],
  [/^Display settings were reset to defaults\.$/, ['प्रदर्शन की सेटिंग डिफ़ॉल्ट पर लौटा दी गईं।', 'દેખાવની સેટિંગ ડિફૉલ્ટ પર પાછી લાવવામાં આવી.']],
  [/^Researcher tools were reset to defaults\.$/, ['शोधकर्ता उपकरण डिफ़ॉल्ट पर लौटा दिए गए।', 'સંશોધક સાધનો ડિફૉલ્ટ પર પાછા લાવવામાં આવ્યા.']],
  [/^Puts every Display switch back On\. The interface language is not changed\.$/, ['प्रदर्शन के हर स्विच को फिर चालू करता है। इंटरफ़ेस की भाषा नहीं बदलती।', 'દેખાવના દરેક સ્વિચને ફરી ચાલુ કરે છે. ઇન્ટરફેસની ભાષા બદલાતી નથી.']],
  [/^Puts every setting in this panel back to its default\.$/, ['इस पैनल की हर सेटिंग को उसके डिफ़ॉल्ट पर लौटाता है।', 'આ પૅનલની દરેક સેટિંગને તેના ડિફૉલ્ટ પર પાછી લાવે છે.']],
  [/^Proofs hidden$/, ['प्रमाण छिपाए गए हैं', 'પ્રમાણ છુપાવેલ છે']],
  [/^Show$/, ['दिखाएँ', 'બતાવો']],
  [/^Show “From the Kosh”$/, ['“कोश से” दिखाएँ', '“કોશમાંથી” બતાવો']],
  [/^The proofs under each answer\. Off only hides them on screen; they stay in your notes and exports\.$/, ['हर उत्तर के नीचे के प्रमाण। बंद करने पर वे केवल स्क्रीन पर छिपते हैं; आपके नोट्स और निर्यात में बने रहते हैं।', 'દરેક જવાબ નીચેનાં પ્રમાણ. બંધ કરવાથી તે ફક્ત સ્ક્રીન પર છુપાય છે; તમારા નોંધો અને નિકાસમાં રહે છે.']],
  [/^Show “Beyond the Kosh”$/, ['“कोश से आगे” दिखाएँ', '“કોશથી આગળ” બતાવો']],
  [/^The separate section from general knowledge or a web search\. Off only hides it on screen, with its copy button\.$/, ['सामान्य ज्ञान या वेब खोज से अलग खंड। बंद करने पर वह अपने कॉपी बटन के साथ केवल स्क्रीन पर छिपता है।', 'સામાન્ય જ્ઞાન અથવા વેબ શોધમાંથી અલગ વિભાગ. બંધ કરવાથી તે તેના કૉપિ બટન સાથે ફક્ત સ્ક્રીન પર છુપાય છે.']],
  [/^Show “why this answers” lines$/, ['“यह उत्तर क्यों देता है” पंक्तियाँ दिखाएँ', '“આ જવાબ કેમ આપે છે” પંક્તિઓ બતાવો']],
  [/^The short line under each point\. Off only hides the lines; whether the AI is asked for them is set in Researcher tools\.$/, ['हर बिंदु के नीचे की छोटी पंक्ति। बंद करने पर पंक्तियाँ केवल छिपती हैं; AI से वे माँगी जाएँ या नहीं, यह शोधकर्ता उपकरण में तय होता है।', 'દરેક મુદ્દા નીચેની નાની પંક્તિ. બંધ કરવાથી પંક્તિઓ ફક્ત છુપાય છે; AI પાસે તે મગાય કે નહીં તે સંશોધક સાધનોમાં નક્કી થાય છે.']],
  [/^Related reading chips$/, ['संबंधित पठन चिप्स', 'સંબંધિત વાંચન ચિપ્સ']],
  [/^The “Read next” chips under an answer\. Off only hides them\.$/, ['उत्तर के नीचे के “आगे पढ़ें” चिप्स। बंद करने पर वे केवल छिपते हैं।', 'જવાબ નીચેની “આગળ વાંચો” ચિપ્સ. બંધ કરવાથી તે ફક્ત છુપાય છે.']],
  [/^Brief-notes label$/, ['संक्षिप्त-नोट्स लेबल', 'સંક્ષિપ્ત-નોંધ લેબલ']],
  [/^The small “Brief notes: saving” label near the question box\. Off only hides the label; notes are still saved\.$/, ['प्रश्न-बॉक्स के पास का छोटा “संक्षिप्त नोट्स: सहेज रहे हैं” लेबल। बंद करने पर केवल लेबल छिपता है; नोट्स फिर भी सहेजे जाते हैं।', 'પ્રશ્ન-બૉક્સ પાસેનું નાનું “સંક્ષિપ્ત નોંધ: સાચવી રહ્યા છીએ” લેબલ. બંધ કરવાથી ફક્ત લેબલ છુપાય છે; નોંધો હજી સચવાય છે.']],
  [/^The follow-up questions under each answer\. Off only hides them\.$/, ['हर उत्तर के नीचे के अनुवर्ती प्रश्न। बंद करने पर वे केवल छिपते हैं।', 'દરેક જવાબ નીચેના ફોલો-અપ પ્રશ્નો. બંધ કરવાથી તે ફક્ત છુપાય છે.']],
  [/^The language of the menus and labels\. Answers follow the language of your question\.$/, ['मेनू और लेबल की भाषा। उत्तर आपके प्रश्न की भाषा में आते हैं।', 'મેનૂ અને લેબલની ભાષા. જવાબ તમારા પ્રશ્નની ભાષામાં આવે છે.']],
  [/^Ask the AI for “why this answers” lines$/, ['AI से “यह उत्तर क्यों देता है” पंक्तियाँ माँगें', 'AI પાસે “આ જવાબ કેમ આપે છે” પંક્તિઓ માગો']],
  [/^On: the AI writes one short line under each point saying how it answers your question\. Off: it is not asked\.$/, ['चालू: AI हर बिंदु के नीचे एक छोटी पंक्ति लिखता है कि वह आपके प्रश्न का उत्तर कैसे देता है। बंद: उससे यह नहीं माँगा जाता।', 'ચાલુ: AI દરેક મુદ્દા નીચે એક નાની પંક્તિ લખે છે કે તે તમારા પ્રશ્નનો જવાબ કેવી રીતે આપે છે. બંધ: તેની પાસે તે મગાતું નથી.']],
  [/^More: Vishay overview, Display, Researcher tools, Suggested, Conversations, Feedback$/, ['और: विषय अवलोकन, प्रदर्शन, शोधकर्ता उपकरण, सुझाव, बातचीत, प्रतिक्रिया', 'વધુ: વિષય અવલોકન, દેખાવ, સંશોધક સાધનો, સૂચનો, વાતચીતો, પ્રતિભાવ']],
  /* v43 round 13 (30 Oct 2026): nearest-principle mode, the missed-questions list, the phone buttons (drafts awaiting the institute's review) */
  [/^Applied by analogy, not stated in the texts$/, ['सादृश्य से लागू, ग्रंथों में कथित नहीं', 'સાદૃશ્યથી લાગુ, ગ્રંથોમાં કહેલું નથી']],
  [/^The Kosh has no sub-subject on this question as asked\. The answer applies the nearest principle the Kosh texts do state; the proofs are from those texts, the application to your question is the AI’s\.$/, ['जैसा पूछा गया, उस पर कोश में कोई उप-विषय नहीं है। उत्तर उस निकटतम सिद्धांत को लागू करता है जो कोश के ग्रंथ कहते हैं; प्रमाण उन ग्रंथों से हैं, आपके प्रश्न पर उसका प्रयोग AI का है।', 'જેમ પૂછાયું તેમ, તેના પર કોશમાં કોઈ પેટા-વિષય નથી. જવાબ એ નજીકના સિદ્ધાંતને લાગુ કરે છે જે કોશના ગ્રંથો કહે છે; પ્રમાણ એ ગ્રંથોમાંથી છે, તમારા પ્રશ્ન પર તેનો ઉપયોગ AIનો છે.']],
  [/^The Kosh has no sub-subject on this question\.$/, ['इस प्रश्न पर कोश में कोई उप-विषय नहीं है।', 'આ પ્રશ્ન પર કોશમાં કોઈ પેટા-વિષય નથી.']],
  [/^I could not tell which sub-subject you mean\. Ask again with a name or a number \(for example 5\.45\)\.$/, ['आप किस उप-विषय के बारे में पूछ रहे हैं, यह स्पष्ट नहीं हुआ। नाम या संख्या (जैसे 5.45) के साथ फिर पूछें।', 'તમે કયા પેટા-વિષય વિશે પૂછો છો તે સ્પષ્ટ થયું નહીં. નામ કે સંખ્યા (જેમ કે 5.45) સાથે ફરી પૂછો.']],
  [/^The nearest Kosh texts, (.+) \((\d+\.\d+)\), do not state this, and nothing could be applied from them\.$/, ['निकटतम कोश-पाठ, $1 ($2), यह नहीं कहते, और उनसे कुछ लागू नहीं किया जा सका।', 'નજીકના કોશ-પાઠ, $1 ($2), આ કહેતા નથી, અને તેમાંથી કંઈ લાગુ કરી શકાયું નહીં.']],
  [/^The Kosh texts do not reach this question as asked\. The seven Vishays below are what the Kosh covers; the section further down comes from outside the Kosh\.$/, ['जैसा पूछा गया, कोश के ग्रंथ इस प्रश्न तक नहीं पहुँचते। नीचे के सात विषय वह हैं जो कोश में है; आगे का खंड कोश से बाहर का है।', 'જેમ પૂછાયું તેમ, કોશના ગ્રંથો આ પ્રશ્ન સુધી પહોંચતા નથી. નીચેના સાત વિષય એ છે જે કોશમાં છે; આગળનો વિભાગ કોશની બહારનો છે.']],
  [/^Reading the question again…$/, ['प्रश्न फिर से पढ़ा जा रहा है…', 'પ્રશ્ન ફરી વંચાઈ રહ્યો છે…']],
  [/^Missed questions$/, ['छूटे हुए प्रश्न', 'ચૂકી ગયેલા પ્રશ્નો']],
  [/^Questions the Kosh could not match \(no sub-subject, outside, no fit, or taken by analogy\), kept in this browser only\. Export them as a text file for the institute\.$/, ['वे प्रश्न जिनका कोश मिलान नहीं कर सका (कोई उप-विषय नहीं, बाहर, मेल नहीं, या सादृश्य से उत्तर), केवल इस ब्राउज़र में रखे गए। संस्थान के लिए उन्हें टेक्स्ट फ़ाइल में निर्यात करें।', 'જે પ્રશ્નોનો કોશ મેળ ન કરી શક્યો (કોઈ પેટા-વિષય નહીં, બહાર, મેળ નહીં, અથવા સાદૃશ્યથી જવાબ), ફક્ત આ બ્રાઉઝરમાં રાખેલા. સંસ્થા માટે તેમને ટેક્સ્ટ ફાઇલમાં નિકાસ કરો.']],
  [/^(\d+) kept$/, ['$1 रखे गए', '$1 રાખેલા']],
  [/^None yet$/, ['अभी कोई नहीं', 'હજી કોઈ નહીં']],
  [/^Export$/, ['निर्यात', 'નિકાસ']],
  [/^Clear$/, ['हटाएँ', 'સાફ કરો']],
  [/^Clear the list of missed questions kept in this browser\?$/, ['इस ब्राउज़र में रखे छूटे हुए प्रश्नों की सूची हटाएँ?', 'આ બ્રાઉઝરમાં રાખેલા ચૂકી ગયેલા પ્રશ્નોની યાદી સાફ કરવી?']],
  [/^The missed-questions list was cleared\.$/, ['छूटे हुए प्रश्नों की सूची हटा दी गई।', 'ચૂકી ગયેલા પ્રશ્નોની યાદી સાફ કરવામાં આવી.']],
  [/^Exported\.$/, ['निर्यात हो गया।', 'નિકાસ થઈ ગયું.']],
  [/^Pin$/, ['पिन करें', 'પિન કરો']],   /* v43 round 6 */
  [/^Unpin$/, ['पिन हटाएँ', 'પિન હટાવો']],   /* v43 round 6 */
  [/^Rename$/, ['नाम बदलें', 'નામ બદલો']],   /* v43 round 6 */
  [/^Delete$/, ['हटाएँ', 'કાઢી નાખો']],   /* v43 round 6 */
  [/^Pinned$/, ['पिन किए गए', 'પિન કરેલી']],   /* v43 round 6 */
  [/^Unpinned$/, ['पिन हटाया गया', 'પિન હટાવી']],   /* v43 round 6 */
  [/^Recent$/, ['हाल की', 'તાજેતરની']],   /* v43 round 6 */
  [/^More actions$/, ['और विकल्प', 'વધુ વિકલ્પો']],   /* v43 round 6 */
  [/^Conversation actions$/, ['बातचीत के विकल्प', 'વાતચીતના વિકલ્પો']],   /* v43 round 6 */
  [/^Conversation name$/, ['बातचीत का नाम', 'વાતચીતનું નામ']],   /* v43 round 6 */
  [/^Delete this conversation\?$/, ['यह बातचीत हटाएँ?', 'આ વાતચીત કાઢી નાખવી છે?']],   /* v43 round 6 */
  [/^“(.+)” will be removed from this browser\. This cannot be undone\.$/, ['“$1” इस ब्राउज़र से हटा दी जाएगी। इसे वापस नहीं लाया जा सकता।', '“$1” આ બ્રાઉઝરમાંથી કાઢી નાખવામાં આવશે. તે પાછી લાવી શકાશે નહીં.']],   /* v43 round 6 */
  [/^Conversation deleted$/, ['बातचीत हटा दी गई', 'વાતચીત કાઢી નાખી']],   /* v43 round 6 */
  [/^Could not save the change in this browser$/, ['यह बदलाव इस ब्राउज़र में सहेजा नहीं जा सका', 'આ ફેરફાર આ બ્રાઉઝરમાં સાચવી શકાયો નહીં']],   /* v43 round 6 */
  [/^New conversation$/, ['नई बातचीत', 'નવી વાતચીત']],   /* v43 round 6 */
  [/^Copy answer$/, ['उत्तर कॉपी करें', 'જવાબ કૉપી કરો']],   /* v43 notes round */
  [/^Interface language$/, ['इंटरफ़ेस की भाषा', 'ઇન્ટરફેસની ભાષા']],   /* v43 notes round */
  [/^Brief research notes: save every answer automatically$/, ['संक्षिप्त शोध-नोट्स: हर उत्तर अपने-आप सहेजें', 'સંક્ષિપ્ત સંશોધન-નોંધો: દરેક જવાબ આપમેળે સાચવો']],   /* v43 notes round */
  [/^Include the whole passage in saved cards$/, ['सहेजे गए कार्डों में पूरा पाठ शामिल करें', 'સાચવેલાં કાર્ડમાં આખો પાઠ સમાવો']],   /* v43 notes round */
  [/^Start a new notes set$/, ['नोट्स का नया संग्रह शुरू करें', 'નોંધોનો નવો સંગ્રહ શરૂ કરો']],   /* v43 notes round */
  [/^Open research notes$/, ['शोध-नोट्स खोलें', 'સંશોધન-નોંધો ખોલો']],   /* v43 notes round */
  [/^Saved to your brief research notes$/, ['आपके संक्षिप्त शोध-नोट्स में सहेजा गया', 'તમારી સંક્ષિપ્ત સંશોધન-નોંધોમાં સાચવ્યું']],   /* v43 notes round */
  [/^Export this set ▾$/, ['यह संग्रह निर्यात करें ▾', 'આ સંગ્રહ નિકાસ કરો ▾']],   /* v43 notes round */
  [/^Print or save as PDF$/, ['प्रिंट करें या PDF में सहेजें', 'પ્રિન્ટ કરો અથવા PDF તરીકે સાચવો']],   /* v43 notes round */
  [/^Language$/, ['भाषा', 'ભાષા']],   /* v43 notes round */
  [/^A new notes set has started: (.+)$/, ['नोट्स का नया संग्रह शुरू हुआ: $1', 'નોંધોનો નવો સંગ્રહ શરૂ થયો: $1']],   /* v43 notes round */
  [/^This answer is already in your notes — “(.+)”$/, ['यह उत्तर आपके नोट्स में पहले से है — “$1”', 'આ જવાબ તમારી નોંધોમાં પહેલેથી છે — “$1”']],   /* v43 notes round */
  [new RegExp("^([\\d०-९][\\d०-९,]*) sub-subjects · ([\\d०-९][\\d०-९,]*) references · 7 subjects ·$"), ["$1 उप-विषय · $2 संदर्भ · 7 विषय ·", "$1 પેટા-વિષયો · $2 સંદર્ભો · 7 વિષયો ·"]],   /* v43 Batch 2D */
  [new RegExp("^([\\d०-९][\\d०-९,]*) references$"), ["$1 संदर्भ", "$1 સંદર્ભો"]],   /* v43 Batch 2D */
  [new RegExp("^([\\d०-९][\\d०-९,]*) sub-subjects$"), ["$1 उप-विषय", "$1 પેટા-વિષયો"]],   /* v43 Batch 2D */
  [new RegExp("^([\\d०-९][\\d०-९,]*) scriptural references across ([\\d०-९][\\d०-९,]*) sub-subjects$"), ["$2 उप-विषयों में $1 शास्त्रीय संदर्भ", "$2 પેટા-વિષયોમાં $1 શાસ્ત્રીય સંદર્ભો"]],   /* v43 Batch 2D */
  [new RegExp("^references across seven subjects$"), ["सात विषयों में संदर्भ", "સાત વિષયોમાં સંદર્ભો"]],   /* v43 Batch 2D */
  [new RegExp("^The first row is the Kosh’s own classification — choose a field and the Kosh answers from that angle\\. The second row is its seven subjects, each with its sub-subjects and scriptural references in the database today\\. The last row opens the three directories that sit beside the Kosh\\.$"), ["पहली पंक्ति कोश का अपना वर्गीकरण है — कोई क्षेत्र चुनें और कोश उसी दृष्टि से उत्तर देगा। दूसरी पंक्ति उसके सात विषय हैं — प्रत्येक के उप-विषय और शास्त्रीय संदर्भ आज डेटाबेस में हैं। अंतिम पंक्ति कोश के साथ की तीन निर्देशिकाएँ खोलती है।", "પ્રથમ હરોળ કોશનું પોતાનું વર્ગીકરણ છે — કોઈ ક્ષેત્ર પસંદ કરો અને કોશ એ દૃષ્ટિએ જવાબ આપશે. બીજી હરોળ તેના સાત વિષયો છે — દરેકના પેટા-વિષયો અને શાસ્ત્રીય સંદર્ભો આજે ડેટાબેઝમાં છે. છેલ્લી હરોળ કોશની બાજુની ત્રણ નિર્દેશિકાઓ ખોલે છે."]],   /* v43 Batch 2D */
  [new RegExp("^Answers only from the Kosh's own classified references — ([\\d०-९][\\d०-९,]*) across seven subjects — and says so when the Kosh is silent\\.$"), ["केवल कोश के अपने वर्गीकृत संदर्भों से उत्तर — सात विषयों में $1 — और जब कोश मौन हो तो यह स्पष्ट कहता है।", "ફક્ત કોશના પોતાના વર્ગીકૃત સંદર્ભોમાંથી જવાબ — સાત વિષયોમાં $1 — અને જ્યારે કોશ મૌન હોય ત્યારે તે સ્પષ્ટ કહે છે."]],   /* v43 Batch 2D */
  [new RegExp("^From the Arya Yug Vishay Kosh of Gitarth Ganga, a ([\\d०-९][\\d०-९,]*)-year encyclopaedic classification of ([\\d०-९][\\d०-९,]*)\\+ authentic Jain and Indian scriptures\\. The seven subjects open today carry ([\\d०-९][\\d०-९,]*) references across ([\\d०-९][\\d०-९,]*) sub-subjects, each typed as etymology, definition, synonym, illustration and so on\\.$"), ["गीतार्थ गंगा के आर्य युग विषय कोश से — $2+ प्रामाणिक जैन और भारतीय शास्त्रों का $1 वर्षों का विश्वकोशीय वर्गीकरण। आज खुले सात विषयों में $4 उप-विषयों में $3 संदर्भ हैं, प्रत्येक व्युत्पत्ति, लक्षण, पर्याय, दृष्टांत आदि के रूप में वर्गीकृत।", "ગીતાર્થ ગંગાના આર્ય યુગ વિષય કોશમાંથી — $2+ પ્રામાણિક જૈન અને ભારતીય શાસ્ત્રોનું $1 વર્ષનું વિશ્વકોશીય વર્ગીકરણ. આજે ખુલ્લા સાત વિષયોમાં $4 પેટા-વિષયોમાં $3 સંદર્ભો છે, દરેક વ્યુત્પત્તિ, લક્ષણ, પર્યાય, દૃષ્ટાંત વગેરે તરીકે વર્ગીકૃત."]],   /* v43 Batch 2D */
  [new RegExp("^The institute's own encyclopedic classification of ([\\d०-९][\\d०-९,]*)\\+ authentic scriptures, arranged by ([\\d०-९][\\d०-९,]*) vishays \\(subjects\\)\\. Seven subjects are open today — Achaurya, 18 Paap Sthanak, 18,000 Shilang Rath, Anashan, Anuyog Shaili, Aparigrah and Arihant: ([\\d०-९][\\d०-९,]*) sub-subjects with ([\\d०-९][\\d०-९,]*) references; further vishays follow as they are opened\\. AI-assisted, because the value here is scholarly .*$"), ["संस्थान का अपना विश्वकोशीय वर्गीकरण — $1+ प्रामाणिक शास्त्र, $2 विषयों में व्यवस्थित। आज सात विषय खुले हैं — अचौर्य, 18 पापस्थानक, 18,000 शीलांग रथ, अनशन, अनुयोग शैली, अपरिग्रह और अरिहंत: $3 उप-विषय, $4 संदर्भ; आगे के विषय खुलते जाएँगे। एआई-सहायित, क्योंकि यहाँ मूल्य विद्वत्तापूर्ण है — मॉडल कोश के लौटाए संदर्भ पढ़ता है और उन्हें कानून, अपराधशास्त्र, नैतिकता या प्रश्न जिस भी क्षेत्र से हो उससे जोड़ता है, सदा पहले शास्त्र को शब्दशः उद्धृत करते हुए।", "સંસ્થાનું પોતાનું વિશ્વકોશીય વર્ગીકરણ — $1+ પ્રામાણિક શાસ્ત્રો, $2 વિષયોમાં ગોઠવાયેલ. આજે સાત વિષયો ખુલ્લા છે — અચૌર્ય, 18 પાપસ્થાનક, 18,000 શીલાંગ રથ, અનશન, અનુયોગ શૈલી, અપરિગ્રહ અને અરિહંત: $3 પેટા-વિષયો, $4 સંદર્ભો; આગળના વિષયો ખૂલતા જશે. એઆઈ-સહાયિત, કારણ કે અહીં મૂલ્ય વિદ્વત્તાપૂર્ણ છે — મોડલ કોશે આપેલા સંદર્ભો વાંચે છે અને તેને કાયદો, ગુનાશાસ્ત્ર, નીતિશાસ્ત્ર કે પ્રશ્ન જે પણ ક્ષેત્રનો હોય તેની સાથે જોડે છે, હંમેશાં પહેલાં શાસ્ત્રને શબ્દશઃ ટાંકીને."]],   /* v43 Batch 2D */
  [/^Min$/, ['न्यून', 'ન્યૂન']],   /* v43 levels */
  [/^Moderate$/, ['मध्यम', 'મધ્યમ']],   /* v43 levels */
  [/^Max$/, ['उच्च', 'ઉચ્ચ']],   /* v43 levels */
  [/^Fast, for simple questions$/, ['शीघ्र, सरल प्रश्नों के लिए', 'ઝડપી, સરળ પ્રશ્નો માટે']],   /* v43 levels */
  [/^Balanced detail and speed$/, ['विस्तार और गति में संतुलन', 'વિગત અને ઝડપમાં સંતુલન']],   /* v43 levels */
  [/^Most careful, fullest answers; fewer per hour$/, ['सबसे सावधान, सबसे पूर्ण उत्तर; प्रति घंटे कम', 'સૌથી કાળજીપૂર્વક, સૌથી પૂર્ણ જવાબો; કલાકે ઓછા']],   /* v43 levels */
  [/^(\d+) left this hour$/, ['इस घंटे $1 शेष', 'આ કલાકે $1 બાકી']],   /* v43 levels */
  [/^(\d+) left$/, ['$1 शेष', '$1 બાકી']],   /* v43 levels */
  [/^You have used this answer level’s questions for this hour\. Choose another level next to Ask, or come back later\.$/, ['आपने इस घंटे इस उत्तर-स्तर के प्रश्न पूरे कर लिए। पूछें के पास दूसरा स्तर चुनें, या बाद में आएँ।', 'તમે આ કલાકે આ જવાબ-સ્તરના પ્રશ્નો પૂરા કર્યા. પૂછો પાસે બીજું સ્તર પસંદ કરો, અથવા પછી આવો.']],   /* v43 levels */
  [/^Vishay overview$/, ['विषय अवलोकन', 'વિષય અવલોકન']],   /* v43 UI */
  [/^Enlarge$/, ['बड़ा करें', 'મોટું કરો']],   /* v43 UI */
  [/^Exit full screen$/, ['पूर्ण स्क्रीन से बाहर', 'પૂર્ણ સ્ક્રીનમાંથી બહાર']],   /* v43 UI */
  [/^Follow-up questions$/, ['आगे के प्रश्न', 'આગળના પ્રશ્નો']],   /* v43 UI */
  [/^Show follow-up questions from the Kosh$/, ['कोश से आगे के प्रश्न दिखाएँ', 'કોશમાંથી આગળના પ્રશ્નો બતાવો']],   /* v43 UI */
  [/^On$/, ['चालू', 'ચાલુ']],   /* v43 UI */
  [/^Off$/, ['बंद', 'બંધ']],   /* v43 UI */
  [/^■ Stop$/, ['■ रोकें', '■ રોકો']],   /* v43 layout */
  [/^＋ New question$/, ['＋ नया प्रश्न', '＋ નવો પ્રશ્ન']],   /* v43 layout */
  [/^Vishay overview ▾$/, ['विषय अवलोकन ▾', 'વિષય અવલોકન ▾']],   /* v43 layout */
  [/^⎘ Copy answer$/, ['⎘ उत्तर कॉपी करें', '⎘ જવાબ કૉપી કરો']],   /* v43 layout */
  [/^All Vishays$/, ['सभी विषय', 'બધા વિષય']],   /* v43 layout */
  [/^More ▾$/, ['और ▾', 'વધુ ▾']],   /* v43 layout */
  [/^Copied$/, ['कॉपी हो गया', 'કૉપી થયું']],   /* v43 layout */
  [/^Nothing to copy yet$/, ['अभी कॉपी करने को कुछ नहीं', 'હજી કૉપી કરવા કંઈ નથી']],   /* v43 layout */
  [/^Copy$/, ['कॉपी करें', 'કૉપી કરો']],   /* v43 layout */
  [/^Explain in more detail$/, ['और विस्तार से समझाएँ', 'વધુ વિગતે સમજાવો']],   /* v43 */
  [/^No more points found in the Kosh text\.$/, ['कोश के पाठ में और कोई बिंदु नहीं मिला।', 'કોશના પાઠમાં વધુ કોઈ મુદ્દો મળ્યો નથી.']],   /* v43 */
  [/^Which Vishay do you mean\? Choose one, or ask about a sub-subject by name or number\.$/, ['आपका आशय किस विषय से है? एक चुनें, या किसी उप-विषय के बारे में नाम या संख्या से पूछें।', 'તમારો અર્થ કયો વિષય છે? એક પસંદ કરો, અથવા કોઈ પેટા-વિષય વિશે નામ કે સંખ્યાથી પૂછો.']],   /* v43 */
  [/^Show all (\d+) sub-subjects$/, ['सभी $1 उप-विषय दिखाएँ', 'બધા $1 પેટા-વિષય બતાવો']],   /* v43 */
  [/^Show fewer$/, ['कम दिखाएँ', 'ઓછા બતાવો']],   /* v43 */
  [/^Overview of (.+): (\d+) sub-subjects? in (\d+) Vishays?\.$/, ['$1 का अवलोकन: $3 विषय में $2 उप-विषय।', '$1 નું અવલોકન: $3 વિષયમાં $2 પેટા-વિષય.']],   /* v43 */
  [/^Read less$/, ['कम पढ़ें', 'ઓછું વાંચો']],   /* v43 */
  [/^The passages are found\. The summary is being written and checked…( \d+ s)$/, ['अंश मिल गए हैं। सारांश लिखा और जाँचा जा रहा है…$1', 'પાઠ મળી ગયા છે. સારાંશ લખાય છે અને તપાસાય છે…$1']],   /* v44.48 */
  [/^Reading your question…( \d+ s)$/, ['आपका प्रश्न पढ़ रहे हैं…$1', 'તમારો પ્રશ્ન વાંચીએ છીએ…$1']],
  [/^Reading the Kosh…( (\d+) s)?$/, ['कोश पढ़ा जा रहा है…$1', 'કોશ વંચાઈ રહ્યો છે…$1']],   /* v43 */
  [/^Stopped\. You can ask again\.$/, ['रोक दिया गया। आप फिर पूछ सकते हैं।', 'અટકાવ્યું. તમે ફરી પૂછી શકો છો.']],   /* v43 */
  [/^The Kosh text does not answer this directly\. Here are the passages for this sub-subject\.$/, ['कोश का पाठ इसका सीधा उत्तर नहीं देता। इस उप-विषय के पाठ ऊपर दिए हैं।', 'કોશનો પાઠ આનો સીધો જવાબ આપતો નથી. આ પેટા-વિષયના પાઠ ઉપર આપ્યા છે.']],   /* v43 */
  [/^The Kosh text does not answer this directly\.$/, ['कोश का पाठ इसका सीधा उत्तर नहीं देता।', 'કોશનો પાઠ આનો સીધો જવાબ આપતો નથી.']],   /* v43 */
  [/^From the Kosh$/, ['कोश से', 'કોશમાંથી']],   /* v43 */
  [/^Ask about any of these by name or number\.$/, ['इनमें से किसी के बारे में नाम या संख्या से पूछें।', 'આમાંથી કોઈ વિશે નામ કે સંખ્યાથી પૂછો.']],   /* v43 */
  [/^Each point is shown only because its wording was found in the Kosh text sent with this question \(see “From the Kosh”\)\. The explanation is the AI’s reading of that text\.$/, ['हर बिंदु इसलिए दिखाया गया है कि उसका आधार-पाठ इस प्रश्न के साथ भेजे गए कोश-पाठ में शब्दशः मिला (देखें “कोश से”)। व्याख्या AI का पठन है।', 'દરેક મુદ્દો એટલે બતાવાયો છે કે તેનો આધાર-પાઠ આ પ્રશ્ન સાથે મોકલેલા કોશ-પાઠમાં શબ્દશઃ મળ્યો (જુઓ “કોશમાંથી”). સમજૂતી AI નું વાંચન છે.']],   /* v43 */
  [/^Try a broader word, clear the field filter, or widen to all vishays\.$/, ['कोई व्यापक शब्द आज़माएँ, क्षेत्र फ़िल्टर हटाएँ, या सभी विषयों तक बढ़ाएँ।', 'કોઈ વ્યાપક શબ્દ અજમાવો, ક્ષેત્ર ફિલ્ટર હટાવો, અથવા બધા વિષયો સુધી વધારો.']],   /* v42 */
  [/^All subjects · (\d+) sub-subjects · (\d+) references$/, ['सभी विषय · $1 उप-विषय · $2 संदर्भ', 'બધા વિષયો · $1 પેટા-વિષયો · $2 સંદર્ભો']],
  [/^in preparation$/i, ['तैयारी में', 'તૈયારીમાં']],
  [/^Show more \((\d[\d,]*) remaining\)$/, ['और दिखाएँ ($1 शेष)', 'વધુ બતાવો ($1 બાકી)']],
  [/^(\d+) minutes? ago$/, ['$1 मिनट पहले', '$1 મિનિટ પહેલાં']],
  [/^(\d+) hours? ago$/, ['$1 घंटे पहले', '$1 કલાક પહેલાં']],
  [/^(\d+) days? ago$/, ['$1 दिन पहले', '$1 દિવસ પહેલાં']],
  [/^Saved to research notes( — .*)?$/, ['शोध टिप्पणियों में सहेजा$1', 'સંશોધન નોંધોમાં સાચવ્યું$1']],
  [/^(\d+) items? saved · last change (.*)$/, ['$1 सहेजे गए · अंतिम परिवर्तन $2', '$1 સાચવેલ · છેલ્લો ફેરફાર $2']],
  /* ---- v40: interface text that carries numbers ---- */
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ references$"), ["$1 संदर्भ", "$1 સંદર્ભો"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ granths$"), ["$1 ग्रंथ", "$1 ગ્રંથો"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-subjects\\ ·\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ references$"), ["$1 उप-विषय · $2 संदर्भ", "$1 પેટા-વિષયો · $2 સંદર્ભો"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-subjects\\ ·\\ references\\ in\\ preparation$"), ["$1 उप-विषय · संदर्भ तैयारी में", "$1 પેટા-વિષયો · સંદર્ભ તૈયારીમાં"]],
  [new RegExp("^\\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\ —\\ the\\ parichay\\ names\\ the\\ inner\\ resolve\\ to\\ steal\\ as\\ theft\\ in\\ itself:$"), ["($1) — परिचय चोरी के आंतरिक संकल्प को ही चोरी कहता है:", "($1) — પરિચય ચોરીના આંતરિક સંકલ્પને જ ચોરી કહે છે:"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ kṛtis\\ across\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Jain\\ works\\ —\\ Āgamic,\\ commentarial,\\ devotional\\ —\\ with\\ author,\\ date,\\ language\\ and\\ publication\\ cross\\-references\\.$"), ["$1 जैन ग्रंथों में $2 कृतियाँ — आगमिक, टीका और भक्ति — लेखक, तिथि, भाषा और प्रकाशन के संदर्भों सहित।", "$1 જૈન ગ્રંથોમાં $2 કૃતિઓ — આગમિક, ટીકા અને ભક્તિ — લેખક, તારીખ, ભાષા અને પ્રકાશનના સંદર્ભો સાથે."]],
  [new RegExp("^One\\ AI\\ workspace\\ holding\\ every\\ subject\\ —\\ Achaurya,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Paap\\ Sthanak,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Shilang\\ Rath,\\ Anashan,\\ Aparigrah,\\ Arihant,\\ Anuyog\\ Shaili\\ and\\ the\\ Kruti\\ Parivarik\\ Kosh\\.$"), ["एक एआई कार्यक्षेत्र जिसमें हर विषय है — अचौर्य, $1 पापस्थानक, $2 शीलांग रथ, अनशन, अपरिग्रह, अरिहंत, अनुयोग शैली और कृति पारिवारिक कोश।", "એક એઆઈ કાર્યક્ષેત્ર જેમાં દરેક વિષય છે — અચૌર્ય, $1 પાપસ્થાનક, $2 શીલાંગ રથ, અનશન, અપરિગ્રહ, અરિહંત, અનુયોગ શૈલી અને કૃતિ પારિવારિક કોશ."]],
  [new RegExp("^One\\ AI\\ workspace\\ holding\\ every\\ subject\\ —\\ Achaurya,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Paap\\ Sthanak,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Shilang\\ Rath,\\ Anashan,\\ Anuyog\\ Shaili,\\ Aparigrah,\\ Arihant\\ and\\ the\\ Kruti\\ Parivarik\\ Kosh\\.$"), ["एक एआई कार्यक्षेत्र जिसमें हर विषय है — अचौर्य, $1 पापस्थानक, $2 शीलांग रथ, अनशन, अनुयोग शैली, अपरिग्रह, अरिहंत और कृति पारिवारिक कोश।", "એક એઆઈ કાર્યક્ષેત્ર જેમાં દરેક વિષય છે — અચૌર્ય, $1 પાપસ્થાનક, $2 શીલાંગ રથ, અનશન, અનુયોગ શૈલી, અપરિગ્રહ, અરિહંત અને કૃતિ પારિવારિક કોશ."]],   /* v44.7 A4c: the same line with the subjects in the one Vishay order */
  [new RegExp("^\\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\ and$"), ["($1) और", "($1) અને"]],
  [new RegExp("^\\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\ —\\ and\\ hands\\ only\\ those\\ to\\ the\\ model\\.$"), ["($1) — और केवल वही मॉडल को देता है।", "($1) — અને ફક્ત તે જ મોડલને આપે છે."]],
  [new RegExp("^उपदेशमाला\\ रामविजयगणि\\ टीका,\\ गाथा\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ —\\ as\\ recorded\\ under$"), ["उपदेशमाला रामविजयगणि टीका, गाथा $1 — इसके अंतर्गत दर्ज:", "ઉપદેશમાલા રામવિજયગણિ ટીકા, ગાથા $1 — આ હેઠળ નોંધાયેલું:"]],
  [new RegExp("^shows\\ the\\ passages\\ around\\ it;\\ the\\ citation\\ chip\\ under\\ the\\ answer\\ opens\\ all\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ references\\ the\\ Kosh\\ records\\ under$"), ["उसके आसपास के पाठ दिखाता है; उत्तर के नीचे उद्धरण-चिप वे सभी $1 संदर्भ खोलता है जो कोश इसके अंतर्गत दर्ज करता है", "તેની આસપાસના પાઠ બતાવે છે; જવાબની નીચે ઉદ્ધરણ-ચિપ તે બધા $1 સંદર્ભો ખોલે છે જે કોશ આ હેઠળ નોંધે છે"]],
  [new RegExp("^Printed\\ and\\ manuscript\\ editions\\ of\\ more\\ than\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ scriptures\\ are\\ gathered\\ in\\ the\\ institute’s\\ library\\ —\\ mūla,\\ niryukti,\\ bhāṣya,\\ cūrṇi,\\ ṭīkā\\ and\\ later\\ commentary\\.$"), ["$1 से अधिक शास्त्रों के मुद्रित और हस्तलिखित संस्करण संस्थान के पुस्तकालय में एकत्र किए जाते हैं — मूल, निर्युक्ति, भाष्य, चूर्णि, टीका और बाद की टीकाएँ।", "$1થી વધુ શાસ્ત્રોની મુદ્રિત અને હસ્તલિખિત આવૃત્તિઓ સંસ્થાના પુસ્તકાલયમાં એકત્ર કરાય છે — મૂળ, નિર્યુક્તિ, ભાષ્ય, ચૂર્ણિ, ટીકા અને પછીની ટીકાઓ."]],
  [new RegExp("^Researchers\\ mark\\ every\\ passage\\ with\\ the\\ subject\\ it\\ speaks\\ to:\\ four\\ anuyogas,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ major\\ subjects,\\ their\\ sub\\-subjects\\ —\\ hundreds\\ of\\ thousands\\ of\\ codes\\ across\\ the\\ corpus\\.$"), ["शोधकर्ता हर पाठ को उस विषय से चिह्नित करते हैं जिसकी वह बात करता है: चार अनुयोग, $1 मुख्य विषय, उनके उप-विषय — पूरे संग्रह में लाखों कोड।", "સંશોધકો દરેક પાઠને તે વિષયથી ચિહ્નિત કરે છે જેની તે વાત કરે છે: ચાર અનુયોગ, $1 મુખ્ય વિષયો, તેના પેટા-વિષયો — આખા સંગ્રહમાં લાખો કોડ."]],
  [new RegExp("^per\\ month\\ ·\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ product$"), ["प्रति माह · $1 उत्पाद", "દર મહિને · $1 ઉત્પાદન"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ scriptural\\ references\\ from\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ granths$"), ["$2 ग्रंथों से $1 शास्त्रीय संदर्भ", "$2 ગ્રંથોમાંથી $1 શાસ્ત્રીય સંદર્ભો"]],
  [new RegExp("^per\\ month\\ ·\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ users$"), ["प्रति माह · $1 उपयोगकर्ता", "દર મહિને · $1 વપરાશકર્તા"]],
  [new RegExp("^EST\\.\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ ·\\ AHMEDABAD$"), ["स्थापना $1 · अहमदाबाद", "સ્થાપના $1 · અમદાવાદ"]],
  [new RegExp("^Answers\\ only\\ from\\ the\\ Kosh's\\ own\\ classified\\ references\\ —\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ under\\ Achaurya\\ alone,\\ drawn\\ from\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ granths\\ —\\ and\\ says\\ so\\ when\\ the\\ Kosh\\ is\\ silent\\.$"), ["केवल कोश के अपने वर्गीकृत संदर्भों से उत्तर देता है — केवल अचौर्य में $1, $2 ग्रंथों से — और जहाँ कोश मौन है वहाँ यह कहता है।", "ફક્ત કોશના પોતાના વર્ગીકૃત સંદર્ભોમાંથી જવાબ આપે છે — ફક્ત અચૌર્યમાં $1, $2 ગ્રંથોમાંથી — અને જ્યાં કોશ મૌન છે ત્યાં તે કહે છે."]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-subjects\\ across\\ four\\ subjects,\\ classified\\ by\\ the\\ institute's\\ scholars\\ over\\ three\\ decades\\ —\\ the\\ search\\ has\\ been\\ done\\ before\\ you\\ arrive\\.$"), ["चार विषयों में $1 उप-विषय, संस्थान के विद्वानों द्वारा तीन दशकों में वर्गीकृत — आपके आने से पहले खोज हो चुकी है।", "ચાર વિષયોમાં $1 પેટા-વિષયો, સંસ્થાના વિદ્વાનો દ્વારા ત્રણ દાયકામાં વર્ગીકૃત — તમે આવો તે પહેલાં શોધ થઈ ચૂકી છે."]],
  [new RegExp("^Gitarth\\ Ganga\\ was\\ founded\\ in\\ Ahmedabad\\ on\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ October\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ under\\ the\\ inspiration\\ of\\ Jainacharya\\ Shri\\ Ramchandrasurishwarji\\ Maharaja\\ and\\ the\\ guidance\\ of\\ Muni\\ Shri\\ Mohjitvijayji\\ and\\ Muni\\ Shri\\ Yugbhushanvijayji\\.\\ It\\ works\\ today\\ under\\ the\\ guidance\\ of\\ Jainacharya\\ Yugbhushansuriji\\ Maharaja\\.$"), ["गीतार्थ गंगा की स्थापना अहमदाबाद में $1 अक्टूबर $2 को जैनाचार्य श्री रामचंद्रसूरीश्वरजी महाराजा की प्रेरणा तथा मुनि श्री मोहजितविजयजी और मुनि श्री युगभूषणविजयजी के मार्गदर्शन में हुई। आज यह जैनाचार्य युगभूषणसूरिजी महाराजा के मार्गदर्शन में कार्य करती है।", "ગીતાર્થ ગંગાની સ્થાપના અમદાવાદમાં $1 ઓક્ટોબર $2ના રોજ જૈનાચાર્ય શ્રી રામચંદ્રસૂરીશ્વરજી મહારાજાની પ્રેરણા તથા મુનિ શ્રી મોહજિતવિજયજી અને મુનિ શ્રી યુગભૂષણવિજયજીના માર્ગદર્શનમાં થઈ. આજે તે જૈનાચાર્ય યુગભૂષણસૂરિજી મહારાજાના માર્ગદર્શનમાં કાર્ય કરે છે."]],
  [new RegExp("^Authentic\\ references\\ compiled\\ from\\ more\\ than\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ scriptures\\ across\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ major\\ subjects\\ and\\ over\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-topics;\\ the\\ Arya\\ Yug\\ Vishay\\ Kosh,\\ the\\ Aagam\\ and\\ Kruti\\ directories,\\ the\\ Parivarik\\ Kosh,\\ and\\ the\\ Aagamkalanidhan\\ charts\\ now\\ in\\ preparation\\.$"), ["$1 से अधिक शास्त्रों से, $2 मुख्य विषयों और $3 से अधिक उप-विषयों में संकलित प्रामाणिक संदर्भ; आर्य युग विषय कोश, आगम और कृति निर्देशिकाएँ, पारिवारिक कोश, और तैयारी में आगमकलानिधान चार्ट।", "$1થી વધુ શાસ્ત્રોમાંથી, $2 મુખ્ય વિષયો અને $3થી વધુ પેટા-વિષયોમાં સંકલિત પ્રમાણિત સંદર્ભો; આર્ય યુગ વિષય કોશ, આગમ અને કૃતિ નિર્દેશિકાઓ, પારિવારિક કોશ, અને તૈયારીમાં આગમકલાનિધાન ચાર્ટ."]],
  [new RegExp("^Authentic\\ references\\ compiled\\ from\\ more\\ than\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ scriptures\\ across\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ major\\ subjects\\ and\\ over\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-topics;\\ the\\ Arya\\ Yug\\ Vishay\\ Kosh,\\ the\\ Aagam\\ and\\ Kruti\\ directories,\\ the\\ Parivarik\\ Kosh,\\ and\\ the\\ Aagam\\ Kalanidhan\\ book\\ series\\ \\(not\\ yet\\ on\\ the\\ site\\)\\.$"), ["$1 से अधिक शास्त्रों से, $2 मुख्य विषयों और $3 से अधिक उप-विषयों में संकलित प्रामाणिक संदर्भ; आर्य युग विषय कोश, आगम और कृति निर्देशिकाएँ, पारिवारिक कोश, और आगम कलानिधान ग्रंथ-श्रृंखला (अभी साइट पर नहीं)।", "$1થી વધુ શાસ્ત્રોમાંથી, $2 મુખ્ય વિષયો અને $3થી વધુ પેટા-વિષયોમાં સંકલિત પ્રમાણિત સંદર્ભો; આર્ય યુગ વિષય કોશ, આગમ અને કૃતિ નિર્દેશિકાઓ, પારિવારિક કોશ, અને આગમ કલાનિધાન ગ્રંથ-શ્રેણી (હજી સાઇટ પર નથી)."]],   /* v44.5 K2: K1-P1, the new ending of the institute sentence (DRAFT) */
  [new RegExp("^Authentic\\ references\\ compiled\\ from\\ more\\ than\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ scriptures\\ across\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ major\\ subjects\\ and\\ over\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-topics;\\ the\\ Arya\\ Yug\\ Vishay\\ Kosh,\\ the\\ Aagam\\ and\\ Kruti\\ directories,\\ the\\ Parivarik\\ Kosh,\\ and\\ the\\ Aagam\\ Kalanidhan\\ book\\ series\\ \\(Volume\\ 1\\ as\\ draft\\ text\\)\\.$"), ["$1 से अधिक शास्त्रों से, $2 मुख्य विषयों और $3 से अधिक उप-विषयों में संकलित प्रामाणिक संदर्भ; आर्य युग विषय कोश, आगम और कृति निर्देशिकाएँ, पारिवारिक कोश, और आगम कलानिधान ग्रंथ-श्रृंखला (खंड 1 प्रारूप पाठ के रूप में)।", "$1થી વધુ શાસ્ત્રોમાંથી, $2 મુખ્ય વિષયો અને $3થી વધુ પેટા-વિષયોમાં સંકલિત પ્રમાણિત સંદર્ભો; આર્ય યુગ વિષય કોશ, આગમ અને કૃતિ નિર્દેશિકાઓ, પારિવારિક કોશ, અને આગમ કલાનિધાન ગ્રંથ-શ્રેણી (ખંડ 1 મુસદ્દા પાઠ રૂપે)."]],   /* v44.6: the institute sentence ends "(Volume 1 as draft text)." (DRAFT) */
  [new RegExp("^Recognised\\ by\\ the\\ Government\\ of\\ India\\ under\\ Section\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\(iii\\)\\ of\\ the\\ Income\\-tax\\ Act\\ as\\ a\\ scientific\\ research\\ institution,\\ a\\ distinction\\ held\\ by\\ a\\ select\\ few\\ institutions\\ in\\ the\\ country\\.$"), ["भारत सरकार द्वारा आयकर अधिनियम की धारा $1($2)(iii) के अंतर्गत वैज्ञानिक शोध संस्थान के रूप में मान्यता प्राप्त — यह विशेषता देश के गिने-चुने संस्थानों के पास है।", "ભારત સરકાર દ્વારા આવકવેરા અધિનિયમની કલમ $1($2)(iii) હેઠળ વૈજ્ઞાનિક સંશોધન સંસ્થા તરીકે માન્યતા પ્રાપ્ત — આ વિશેષતા દેશની ગણીગાંઠી સંસ્થાઓ પાસે છે."]],
  [new RegExp("^From\\ the\\ Arya\\ Yug\\ Vishay\\ Kosh\\ of\\ Gitarth\\ Ganga,\\ a\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\-year\\ encyclopaedic\\ classification\\ of\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\+\\ authentic\\ Jain\\ and\\ Indian\\ scriptures\\.\\ Achaurya\\ alone\\ carries\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ references\\ from\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ granths,\\ each\\ typed\\ as\\ etymology,\\ definition,\\ synonym,\\ illustration\\ and\\ so\\ on\\.$"), ["गीतार्थ गंगा के आर्य युग विषय कोश से, जो $2+ प्रामाणिक जैन और भारतीय शास्त्रों का $1 वर्षों का विश्वकोशीय वर्गीकरण है। केवल अचौर्य में $4 ग्रंथों से $3 संदर्भ हैं, हर एक व्युत्पत्ति, परिभाषा, पर्याय, दृष्टांत आदि के रूप में चिह्नित।", "ગીતાર્થ ગંગાના આર્ય યુગ વિષય કોશમાંથી, જે $2+ પ્રમાણિત જૈન અને ભારતીય શાસ્ત્રોનું $1 વર્ષનું વિશ્વકોશીય વર્ગીકરણ છે. ફક્ત અચૌર્યમાં $4 ગ્રંથોમાંથી $3 સંદર્ભો છે, દરેક વ્યુત્પત્તિ, વ્યાખ્યા, પર્યાય, દૃષ્ટાંત વગેરે તરીકે ચિહ્નિત."]],
  [new RegExp("^Free:\\ three\\ questions\\ a\\ day\\.\\ Tiny:\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ /\\ \\$([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ a\\ month\\ for\\ one\\ product\\.\\ Individual:\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ /\\ \\$([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ for\\ every\\ product\\ and\\ every\\ model\\.\\ Institutional:\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ /\\ \\$([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ for\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ users\\.\\ Rupee\\ and\\ dollar\\ prices\\ are\\ billed\\ separately;\\ the\\ institute\\ recovers\\ running\\ costs\\ only\\.$"), ["निःशुल्क: दिन के तीन प्रश्न। टाइनी: एक उत्पाद के लिए ₹$1 / $$$2 प्रति माह। इंडिविजुअल: हर उत्पाद और हर मॉडल के लिए ₹$3 / $$$4। संस्थागत: $7 उपयोगकर्ताओं के लिए ₹$5 / $$$6। रुपये और डॉलर की कीमतें अलग-अलग ली जाती हैं; संस्थान केवल संचालन लागत वसूलता है।", "મફત: દિવસના ત્રણ પ્રશ્નો. ટાઇની: એક ઉત્પાદન માટે ₹$1 / $$$2 દર મહિને. ઇન્ડિવિજ્યુઅલ: દરેક ઉત્પાદન અને દરેક મોડલ માટે ₹$3 / $$$4. સંસ્થાગત: $7 વપરાશકર્તાઓ માટે ₹$5 / $$$6. રૂપિયા અને ડોલરની કિંમતો અલગ લેવાય છે; સંસ્થા ફક્ત સંચાલન ખર્ચ વસૂલે છે."]],
  [new RegExp("^A\\ spiritual\\ research\\ institute,\\ Ahmedabad\\.\\ Established\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ under\\ the\\ aegis\\ of\\ Jainacharya\\ Yugbhushansuriji\\ Maharaja\\ —\\ perpetuating\\ the\\ flow\\ of\\ samyag\\ jñāna\\ for\\ generations\\ to\\ come\\.$"), ["एक आध्यात्मिक शोध संस्थान, अहमदाबाद। जैनाचार्य युगभूषणसूरिजी महाराजा के सान्निध्य में $1 में स्थापित — आने वाली पीढ़ियों के लिए सम्यग् ज्ञान के प्रवाह को निरंतर रखते हुए।", "એક આધ્યાત્મિક સંશોધન સંસ્થા, અમદાવાદ. જૈનાચાર્ય યુગભૂષણસૂરિજી મહારાજાના સાંનિધ્યમાં $1માં સ્થાપિત — આવનારી પેઢીઓ માટે સમ્યગ્ જ્ઞાનનો પ્રવાહ સતત રાખતાં."]],
  [new RegExp("^©\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Gitarth\\ Ganga\\ ·\\ Research\\ \\&\\ Publication\\ ·\\ Not\\-for\\-profit$"), ["© $1 गीतार्थ गंगा · शोध एवं प्रकाशन · गैर-लाभकारी", "© $1 ગીતાર્થ ગંગા · સંશોધન અને પ્રકાશન · બિન-નફાકારક"]],
  [new RegExp("^₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ /\\ month$"), ["₹$1 / माह", "₹$1 / મહિનો"]],
  [new RegExp("^The\\ scope\\ selector\\ at\\ the\\ top\\ of\\ the\\ chat\\ widens\\ Ask\\ from\\ Vishay\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ to\\ any\\ vishay,\\ or\\ to\\ all\\ four\\.$"), ["चैट के ऊपर का दायरा-चयनकर्ता पूछें को विषय $1 से किसी भी विषय, या चारों तक बढ़ाता है।", "ચેટની ઉપરનો વ્યાપ-પસંદકર્તા પૂછોને વિષય $1થી કોઈ પણ વિષય, અથવા ચારેય સુધી વધારે છે."]],
  [new RegExp("^—\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ or\\ \\$([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ a\\ month\\.\\ One\\ product,\\ with\\ the\\ AI\\ assistant,\\ research\\ notes\\ and\\ citations\\.$"), ["— ₹$1 या $$$2 प्रति माह। एक उत्पाद, एआई सहायक, शोध टिप्पणियों और उद्धरणों के साथ।", "— ₹$1 કે $$$2 દર મહિને. એક ઉત્પાદન, એઆઈ સહાયક, સંશોધન નોંધો અને ઉદ્ધરણો સાથે."]],
  [new RegExp("^—\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ or\\ \\$([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ a\\ month\\.\\ Every\\ product\\ and\\ every\\ feature,\\ including\\ Ask\\ a\\ scholar,\\ for\\ one\\ person\\.$"), ["— ₹$1 या $$$2 प्रति माह। हर उत्पाद और हर सुविधा, विद्वान से पूछें सहित, एक व्यक्ति के लिए।", "— ₹$1 કે $$$2 દર મહિને. દરેક ઉત્પાદન અને દરેક સુવિધા, વિદ્વાનને પૂછો સહિત, એક વ્યક્તિ માટે."]],
  [new RegExp("^—\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ or\\ \\$([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ a\\ month\\.\\ Every\\ feature,\\ for\\ up\\ to\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ accounts\\.$"), ["— ₹$1 या $$$2 प्रति माह। हर सुविधा, $3 खातों तक।", "— ₹$1 કે $$$2 દર મહિને. દરેક સુવિધા, $3 ખાતાં સુધી."]],
  [new RegExp("^©\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Gitarth\\ Ganga\\ ·\\ Not\\-for\\-profit$"), ["© $1 गीतार्थ गंगा · गैर-लाभकारी", "© $1 ગીતાર્થ ગંગા · બિન-નફાકારક"]],
  [new RegExp("^·\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ a\\ month$"), ["· ₹$1 प्रति माह", "· ₹$1 દર મહિને"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ of\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-subjects\\ looked\\ at;\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ with\\ a\\ saved\\ passage\\.\\ Click\\ any\\ cell\\ to\\ open\\ it\\.$"), ["$2 में से $1 उप-विषय देखे; $3 में पाठ सहेजा। खोलने के लिए किसी भी खाने पर क्लिक करें।", "$2માંથી $1 પેટા-વિષયો જોયા; $3માં પાઠ સાચવ્યો. ખોલવા માટે કોઈ પણ ખાના પર ક્લિક કરો."]],
  [new RegExp("^plan\\ —\\ ₹([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ a\\ month\\.$"), ["योजना — ₹$1 प्रति माह।", "યોજના — ₹$1 દર મહિને."]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ star$"), ["$1 तारा", "$1 તારો"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ stars$"), ["$1 तारे", "$1 તારા"]],
  [new RegExp("^Draft\\ for\\ the\\ institute’s\\ review\\ ·\\ October\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)$"), ["संस्थान की समीक्षा हेतु प्रारूप · अक्टूबर $1", "સંસ્થાની સમીક્ષા માટે મુસદ્દો · ઓક્ટોબર $1"]],
  [new RegExp("^Call\\ \\+([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)$"), ["कॉल करें +$1 $2 $3 $4", "કૉલ કરો +$1 $2 $3 $4"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ terms$"), ["$1 शब्द", "$1 શબ્દો"]],
  [new RegExp("^Sub\\-subject\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ of$"), ["उप-विषय $1, इसमें:", "પેટા-વિષય $1, આમાં:"]],
  [new RegExp("^Prepare\\ a\\ one\\-page\\ lesson\\ handout\\ on\\ चौर्यफल\\ \\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\):\\ the\\ scriptural\\ definition\\ with\\ its\\ granth,\\ a\\ plain\\ translation,\\ one\\ illustration,\\ and\\ three\\ discussion\\ questions\\.$"), ["चौर्यफल ($1) पर एक पृष्ठ का पाठ-पत्र तैयार करें: ग्रंथ सहित शास्त्रीय परिभाषा, सरल अनुवाद, एक दृष्टांत, और तीन चर्चा-प्रश्न।", "ચૌર્યફળ ($1) પર એક પાનાનું પાઠ-પત્ર તૈયાર કરો: ગ્રંથ સહિત શાસ્ત્રીય વ્યાખ્યા, સરળ અનુવાદ, એક દૃષ્ટાંત, અને ત્રણ ચર્ચા-પ્રશ્નો."]],
  [new RegExp("^Give\\ five\\ discussion\\ questions\\ on\\ चौर्यफल\\ \\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\ for\\ a\\ graduate\\ seminar,\\ each\\ anchored\\ in\\ a\\ quoted\\ passage\\.$"), ["स्नातकोत्तर संगोष्ठी के लिए चौर्यफल ($1) पर पाँच चर्चा-प्रश्न दें, हर एक किसी उद्धृत पाठ पर आधारित।", "અનુસ્નાતક પરિસંવાદ માટે ચૌર્યફળ ($1) પર પાંચ ચર્ચા-પ્રશ્નો આપો, દરેક કોઈ ટાંકેલા પાઠ પર આધારિત."]],
  [new RegExp("^Explain\\ चौर्यफल\\ \\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\ as\\ if\\ to\\ a\\ first\\-year\\ student:\\ quote\\ the\\ passage,\\ then\\ say\\ what\\ it\\ means\\ in\\ simple\\ words\\.$"), ["चौर्यफल ($1) को प्रथम वर्ष के विद्यार्थी की तरह समझाएँ: पाठ उद्धृत करें, फिर सरल शब्दों में उसका अर्थ बताएँ।", "ચૌર્યફળ ($1)ને પ્રથમ વર્ષના વિદ્યાર્થીની જેમ સમજાવો: પાઠ ટાંકો, પછી સરળ શબ્દોમાં તેનો અર્થ કહો."]],
  [new RegExp("^Which\\ terms\\ in\\ चौर्यफल\\ \\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\ should\\ I\\ learn\\ first,\\ and\\ what\\ does\\ each\\ one\\ mean\\?$"), ["चौर्यफल ($1) के कौन-से शब्द मुझे पहले सीखने चाहिए, और हर एक का अर्थ क्या है?", "ચૌર્યફળ ($1)ના કયા શબ્દો મારે પહેલાં શીખવા જોઈએ, અને દરેકનો અર્થ શું છે?"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ kṛtis\\ ·\\ open\\ directory\\ →$"), ["$1 कृतियाँ · निर्देशिका खोलें →", "$1 કૃતિઓ · નિર્દેશિકા ખોલો →"]],
  [new RegExp("^What\\ does\\ the\\ Kosh\\ record\\ under\\ अचौर्यफल\\ \\(([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\)\\?$"), ["कोश अचौर्यफल ($1) के अंतर्गत क्या दर्ज करता है?", "કોશ અચૌર્યફળ ($1) હેઠળ શું નોંધે છે?"]],
  [new RegExp("^\\.\\ पापस्थानक,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ शीलांग\\ रथ,\\ अनशन\\ are\\ classified\\ but\\ their\\ references\\ are\\ still\\ being\\ entered,\\ so\\ the\\ Kosh\\ cannot\\ quote\\ them\\ yet\\.$"), ["। पापस्थानक, $1 शीलांग रथ, अनशन वर्गीकृत हैं पर उनके संदर्भ अभी दर्ज हो रहे हैं, इसलिए कोश उन्हें अभी उद्धृत नहीं कर सकता।", ". પાપસ્થાનક, $1 શીલાંગ રથ, અનશન વર્ગીકૃત છે પણ તેમના સંદર્ભો હજી દાખલ થઈ રહ્યા છે, તેથી કોશ તેમને હજી ટાંકી શકતો નથી."]],
  [new RegExp("^Seven\\ subjects,\\ classified\\ from\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\+\\ authentic\\ scriptures\\.\\ Choose\\ one\\ to\\ open\\ its\\ research\\ workspace\\.$"), ["सात विषय, $1+ प्रामाणिक शास्त्रों से वर्गीकृत। उसका शोध-कार्यक्षेत्र खोलने के लिए एक चुनें।", "સાત વિષયો, $1+ પ્રમાણિત શાસ્ત્રોમાંથી વર્ગીકૃત. તેનું સંશોધન-કાર્યક્ષેત્ર ખોલવા એક પસંદ કરો."]],
  [new RegExp("^Subject\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ of\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)$"), ["विषय $1, कुल $2 में से", "વિષય $1, કુલ $2માંથી"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-subjects\\ ·\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ scriptural\\ references\\ from\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ granths\\.\\ Ask\\ a\\ research\\ question\\ and\\ the\\ answer\\ quotes\\ the\\ scripture\\ first\\.$"), ["$1 उप-विषय · $3 ग्रंथों से $2 शास्त्रीय संदर्भ। शोध-प्रश्न पूछें और उत्तर पहले शास्त्र उद्धृत करेगा।", "$1 પેટા-વિષયો · $3 ગ્રંથોમાંથી $2 શાસ્ત્રીય સંદર્ભો. સંશોધન-પ્રશ્ન પૂછો અને જવાબ પહેલાં શાસ્ત્ર ટાંકશે."]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Paap\\ Sthanak$"), ["$1 पापस्थानक", "$1 પાપસ્થાનક"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-subjects\\ are\\ classified\\.\\ The\\ scriptural\\ references\\ for\\ this\\ subject\\ are\\ still\\ being\\ entered\\.$"), ["$1 उप-विषय वर्गीकृत हैं। इस विषय के शास्त्रीय संदर्भ अभी दर्ज हो रहे हैं।", "$1 પેટા-વિષયો વર્ગીકૃત છે. આ વિષયના શાસ્ત્રીય સંદર્ભો હજી દાખલ થઈ રહ્યા છે."]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Shilang\\ Rath$"), ["$1 शीलांग रथ", "$1 શીલાંગ રથ"]],
  [new RegExp("^The\\ chariot\\ of\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ virtues$"), ["$1 गुणों का रथ", "$1 ગુણોનો રથ"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ kṛtis\\ across\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ named\\ works\\.\\ Covers\\ all\\ Jain\\ literature\\ —\\ Āgamic,\\ commentarial,\\ devotional\\ —\\ with\\ type,\\ author,\\ date,\\ extent\\ and\\ publication\\ number\\.\\ Search\\ by\\ work\\ name,\\ author,\\ type\\ or\\ alternative\\ title\\.$"), ["$2 नामित ग्रंथों में $1 कृतियाँ। समस्त जैन साहित्य — आगमिक, टीका, भक्ति — प्रकार, लेखक, तिथि, विस्तार और प्रकाशन संख्या सहित। ग्रंथ-नाम, लेखक, प्रकार या वैकल्पिक नाम से खोजें।", "$2 નામવાળા ગ્રંથોમાં $1 કૃતિઓ. સમગ્ર જૈન સાહિત્ય — આગમિક, ટીકા, ભક્તિ — પ્રકાર, લેખક, તારીખ, વિસ્તાર અને પ્રકાશન ક્રમાંક સાથે. ગ્રંથ-નામ, લેખક, પ્રકાર કે વૈકલ્પિક નામથી શોધો."]],
  [new RegExp("^Structured\\ directory\\ ·\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ kṛtis$"), ["संरचित निर्देशिका · $1 कृतियाँ", "સંરચિત નિર્દેશિકા · $1 કૃતિઓ"]],
  [new RegExp("^A\\ complete\\ bibliographic\\ catalogue\\ of\\ printed\\ Agamic\\ literature,\\ drawn\\ from\\ the\\ institute's\\ Āgama\\ Prakāśana\\ Sūcī\\.\\ Search\\ by\\ Āgama\\ sūtra,\\ by\\ editor\\ or\\ by\\ publisher\\ and\\ see\\ every\\ recension,\\ commentary\\ and\\ translation\\ that\\ has\\ appeared\\ in\\ print,\\ with\\ the\\ series,\\ year\\ \\(Vikram\\ Saṁvat\\),\\ page\\ count\\ and\\ edition\\ size\\ for\\ each\\.\\ Every\\ fact\\ comes\\ from\\ the\\ printed\\ catalogue\\ —\\ structured\\ search\\ keeps\\ it\\ exact\\.\\ AI\\ helps\\ you\\ read\\ it:\\ ask\\ in\\ plain\\ language,\\ get\\ any\\ record\\ explained,\\ or\\ translate\\ it\\ into\\ English\\ or\\ Hindi\\.\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ publication\\ entries\\ indexed\\ across\\ the\\ canonical\\ corpus\\.$"), ["मुद्रित आगमिक साहित्य की पूर्ण ग्रंथसूची, संस्थान की आगम प्रकाशन सूची से। आगम सूत्र, संपादक या प्रकाशक से खोजें और छपे हर पाठ-रूप, टीका और अनुवाद को देखें — श्रृंखला, वर्ष (विक्रम संवत्), पृष्ठ-संख्या और संस्करण-आकार सहित। हर तथ्य मुद्रित सूची से आता है — संरचित खोज उसे सटीक रखती है। एआई पढ़ने में सहायता करता है: सरल भाषा में पूछें, किसी भी प्रविष्टि की व्याख्या पाएँ, या अंग्रेज़ी या हिंदी में अनुवाद करें। संपूर्ण आगमिक संग्रह में $1 प्रकाशन-प्रविष्टियाँ अनुक्रमित।", "મુદ્રિત આગમિક સાહિત્યની સંપૂર્ણ ગ્રંથસૂચિ, સંસ્થાની આગમ પ્રકાશન સૂચિમાંથી. આગમ સૂત્ર, સંપાદક કે પ્રકાશકથી શોધો અને છપાયેલું દરેક પાઠ-રૂપ, ટીકા અને અનુવાદ જુઓ — શ્રેણી, વર્ષ (વિક્રમ સંવત્), પૃષ્ઠ-સંખ્યા અને આવૃત્તિ-કદ સાથે. દરેક તથ્ય મુદ્રિત સૂચિમાંથી આવે છે — સંરચિત શોધ તેને ચોક્કસ રાખે છે. એઆઈ વાંચવામાં સહાય કરે છે: સરળ ભાષામાં પૂછો, કોઈ પણ પ્રવિષ્ટિની સમજૂતી મેળવો, કે અંગ્રેજી કે હિન્દીમાં અનુવાદ કરો. સમગ્ર આગમિક સંગ્રહમાં $1 પ્રકાશન-પ્રવિષ્ટિઓ અનુક્રમિત."]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ published\\ editions\\ found\\ ·\\ showing\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)$"), ["$1 प्रकाशित संस्करण मिले · $2 दिखाए जा रहे हैं", "$1 પ્રકાશિત આવૃત્તિઓ મળી · $2 બતાવાય છે"]],
  [new RegExp("^Search\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ editions\\ —\\ title,\\ publisher,\\ editor\\ or\\ year$"), ["$1 संस्करण खोजें — शीर्षक, प्रकाशक, संपादक या वर्ष", "$1 આવૃત્તિઓ શોધો — શીર્ષક, પ્રકાશક, સંપાદક કે વર્ષ"]],
  [new RegExp("^Or\\ ask\\ in\\ plain\\ language\\ —\\ e\\.g\\.\\ Gujarati\\ translations\\ of\\ Nishith\\ Sutra\\ printed\\ after\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)$"), ["या सरल भाषा में पूछें — जैसे $1 के बाद छपे निशीथ सूत्र के गुजराती अनुवाद", "અથવા સરળ ભાષામાં પૂછો — જેમ કે $1 પછી છપાયેલા નિશીથ સૂત્રના ગુજરાતી અનુવાદ"]],
  [new RegExp("^([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ kritis\\ found\\ ·\\ showing\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)$"), ["$1 कृतियाँ मिलीं · $2 दिखाई जा रही हैं", "$1 કૃતિઓ મળી · $2 બતાવાય છે"]],
  [new RegExp("^Search\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ kritis\\ —\\ author,\\ agam,\\ type\\ or\\ number$"), ["$1 कृतियाँ खोजें — लेखक, आगम, प्रकार या संख्या", "$1 કૃતિઓ શોધો — લેખક, આગમ, પ્રકાર કે ક્રમાંક"]],
  [new RegExp("^A\\ family\\ index\\ of\\ composed\\ works\\ across\\ the\\ whole\\ of\\ Jain\\ literature\\.\\ For\\ each\\ named\\ work,\\ every\\ kṛti\\ is\\ listed\\ with\\ its\\ type\\ \\(mūla,\\ ṭīkā,\\ bhāṣya,\\ bālāvabodha,\\ anuvāda,\\ sājjhāya,\\ and\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ more\\),\\ the\\ author,\\ the\\ saṁvat\\ date,\\ the\\ language,\\ extent\\ \\(prose/verse,\\ grantha\\ count\\),\\ opening\\ and\\ closing\\ words,\\ and\\ the\\ publication\\ number\\ in\\ the\\ Aagam\\ Suchi\\.\\ Covers\\ Āgamic\\ sūtras,\\ commentaries,\\ devotional\\ verse,\\ philosophical\\ treatises,\\ legal\\ texts,\\ biographical\\ works\\ and\\ miscellaneous\\ Jain\\ literature\\ —\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ named\\ works\\ from\\ अकबरसहस्रनाममाला\\ to\\ औपाशमिक\\-क्षायिक\\-क्षायोपशमिक\\.\\ Every\\ fact\\ comes\\ from\\ the\\ printed\\ volume;\\ AI\\ helps\\ you\\ read\\ it\\ —\\ plain\\-language\\ search,\\ per\\-record\\ explanation,\\ and\\ translation\\.$"), ["समस्त जैन साहित्य में रचित कृतियों की पारिवारिक अनुक्रमणिका। हर नामित ग्रंथ के लिए हर कृति उसके प्रकार (मूल, टीका, भाष्य, बालावबोध, अनुवाद, सज्झाय और $1 अन्य), लेखक, संवत् तिथि, भाषा, विस्तार (गद्य/पद्य, ग्रंथाग्र), आरंभ और अंत के शब्दों, तथा आगम सूची में प्रकाशन संख्या सहित सूचीबद्ध है। आगमिक सूत्र, टीकाएँ, भक्ति-काव्य, दार्शनिक ग्रंथ, विधि-ग्रंथ, जीवनी और अन्य जैन साहित्य — अकबरसहस्रनाममाला से औपाशमिक-क्षायिक-क्षायोपशमिक तक $2 नामित ग्रंथ। हर तथ्य मुद्रित खंड से आता है; एआई पढ़ने में सहायता करता है — सरल भाषा में खोज, प्रविष्टि की व्याख्या, और अनुवाद।", "સમગ્ર જૈન સાહિત્યમાં રચિત કૃતિઓની પારિવારિક અનુક્રમણિકા. દરેક નામવાળા ગ્રંથ માટે દરેક કૃતિ તેના પ્રકાર (મૂળ, ટીકા, ભાષ્ય, બાલાવબોધ, અનુવાદ, સજ્ઝાય અને $1 અન્ય), લેખક, સંવત્ તારીખ, ભાષા, વિસ્તાર (ગદ્ય/પદ્ય, ગ્રંથાગ્ર), આરંભ અને અંતના શબ્દો, તથા આગમ સૂચિમાં પ્રકાશન ક્રમાંક સાથે સૂચિબદ્ધ છે. આગમિક સૂત્રો, ટીકાઓ, ભક્તિ-કાવ્ય, દાર્શનિક ગ્રંથો, વિધિ-ગ્રંથો, જીવનચરિત્રો અને અન્ય જૈન સાહિત્ય — અકબરસહસ્રનામમાલાથી ઔપશમિક-ક્ષાયિક-ક્ષાયોપશમિક સુધી $2 નામવાળા ગ્રંથો. દરેક તથ્ય મુદ્રિત ખંડમાંથી આવે છે; એઆઈ વાંચવામાં સહાય કરે છે — સરળ ભાષામાં શોધ, પ્રવિષ્ટિની સમજૂતી, અને અનુવાદ."]],
  [new RegExp("^Search\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ kritis\\ —\\ work\\ name,\\ author,\\ type\\ or\\ alternative\\ title$"), ["$1 कृतियाँ खोजें — ग्रंथ-नाम, लेखक, प्रकार या वैकल्पिक नाम", "$1 કૃતિઓ શોધો — ગ્રંથ-નામ, લેખક, પ્રકાર કે વૈકલ્પિક નામ"]],
  [new RegExp("^The\\ institute's\\ own\\ encyclopedic\\ classification\\ of\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\+\\ authentic\\ scriptures,\\ arranged\\ by\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ vishays\\ \\(subjects\\)\\.\\ One\\ search\\ reaches\\ every\\ subject\\ strand:\\ Achaurya\\ \\(Vishay\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ sub\\-subjects,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ references\\),\\ Arihant,\\ Aparigrah,\\ Anuyog\\ Shaili,\\ Ashtak\\ Prakaran,\\ Anashan,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Paap\\ Sthanak,\\ ([\\d\\u0966-\\u096F][\\d\\u0966-\\u096F,]*(?:\\.[\\d\\u0966-\\u096F]+)?)\\ Shilang\\ Rath\\ and\\ the\\ further\\ vishays\\ as\\ they\\ are\\ opened\\.\\ AI\\-assisted,\\ because\\ the\\ value\\ here\\ is\\ scholarly\\ —\\ the\\ model\\ reads\\ the\\ references\\ the\\ Kosh\\ returns\\ and\\ draws\\ the\\ line\\ to\\ law,\\ criminology,\\ ethics\\ or\\ whatever\\ field\\ the\\ question\\ comes\\ from,\\ always\\ quoting\\ the\\ scripture\\ verbatim\\ first\\.$"), ["संस्थान का अपना विश्वकोशीय वर्गीकरण, $1+ प्रामाणिक शास्त्रों का, $2 विषयों में व्यवस्थित। एक खोज हर विषय-धारा तक पहुँचती है: अचौर्य (विषय $3, $4 उप-विषय, $5 संदर्भ), अरिहंत, अपरिग्रह, अनुयोग शैली, अष्टक प्रकरण, अनशन, $6 पापस्थानक, $7 शीलांग रथ और आगे खुलने वाले विषय। एआई-सहायित, क्योंकि यहाँ मूल्य विद्वत्तापूर्ण है — मॉडल कोश के लौटाए संदर्भ पढ़ता है और उन्हें कानून, अपराधशास्त्र, नैतिकता या प्रश्न जिस भी क्षेत्र से हो उससे जोड़ता है, सदा पहले शास्त्र को शब्दशः उद्धृत करते हुए।", "સંસ્થાનું પોતાનું વિશ્વકોશીય વર્ગીકરણ, $1+ પ્રમાણિત શાસ્ત્રોનું, $2 વિષયોમાં ગોઠવાયેલું. એક શોધ દરેક વિષય-ધારા સુધી પહોંચે છે: અચૌર્ય (વિષય $3, $4 પેટા-વિષયો, $5 સંદર્ભો), અરિહંત, અપરિગ્રહ, અનુયોગ શૈલી, અષ્ટક પ્રકરણ, અનશન, $6 પાપસ્થાનક, $7 શીલાંગ રથ અને આગળ ખૂલનારા વિષયો. એઆઈ-સહાયિત, કારણ કે અહીં મૂલ્ય વિદ્વત્તાપૂર્ણ છે — મોડલ કોશે આપેલા સંદર્ભો વાંચે છે અને તેને કાયદો, ગુનાશાસ્ત્ર, નીતિશાસ્ત્ર કે પ્રશ્ન જે પણ ક્ષેત્રનો હોય તેની સાથે જોડે છે, હંમેશાં પહેલાં શાસ્ત્રને શબ્દશઃ ટાંકીને."]],
  /* ---- v40: prompts built around a sub-subject name ---- */
  [new RegExp("^Prepare a one-page lesson handout on ([\\u0900-\\u097F\\u0A80-\\u0AFF]+) \\(([\\d.]+)\\): the scriptural definition with its granth, a plain translation, one illustration, and three discussion questions\\.$"), ["$1 ($2) पर एक पृष्ठ का पाठ-पत्र तैयार करें: ग्रंथ सहित शास्त्रीय परिभाषा, सरल अनुवाद, एक दृष्टांत, और तीन चर्चा-प्रश्न।", "$1 ($2) પર એક પાનાનું પાઠ-પત્ર તૈયાર કરો: ગ્રંથ સહિત શાસ્ત્રીય વ્યાખ્યા, સરળ અનુવાદ, એક દૃષ્ટાંત, અને ત્રણ ચર્ચા-પ્રશ્નો."]],
  [new RegExp("^Give five discussion questions on ([\\u0900-\\u097F\\u0A80-\\u0AFF]+) \\(([\\d.]+)\\) for a graduate seminar, each anchored in a quoted passage\\.$"), ["स्नातकोत्तर संगोष्ठी के लिए $1 ($2) पर पाँच चर्चा-प्रश्न दें, हर एक किसी उद्धृत पाठ पर आधारित।", "અનુસ્નાતક પરિસંવાદ માટે $1 ($2) પર પાંચ ચર્ચા-પ્રશ્નો આપો, દરેક કોઈ ટાંકેલા પાઠ પર આધારિત."]],
  [new RegExp("^Explain ([\\u0900-\\u097F\\u0A80-\\u0AFF]+) \\(([\\d.]+)\\) as if to a first-year student: quote the passage, then say what it means in simple words\\.$"), ["$1 ($2) को प्रथम वर्ष के विद्यार्थी की तरह समझाएँ: पाठ उद्धृत करें, फिर सरल शब्दों में उसका अर्थ बताएँ।", "$1 ($2)ને પ્રથમ વર્ષના વિદ્યાર્થીની જેમ સમજાવો: પાઠ ટાંકો, પછી સરળ શબ્દોમાં તેનો અર્થ કહો."]],
  [new RegExp("^Which terms in ([\\u0900-\\u097F\\u0A80-\\u0AFF]+) \\(([\\d.]+)\\) should I learn first, and what does each one mean\\?$"), ["$1 ($2) के कौन-से शब्द मुझे पहले सीखने चाहिए, और हर एक का अर्थ क्या है?", "$1 ($2)ના કયા શબ્દો મારે પહેલાં શીખવા જોઈએ, અને દરેકનો અર્થ શું છે?"]],
  [new RegExp("^What does the Kosh record under ([\\u0900-\\u097F\\u0A80-\\u0AFF]+) \\(([\\d.]+)\\)\\?$"), ["कोश $1 ($2) के अंतर्गत क्या दर्ज करता है?", "કોશ $1 ($2) હેઠળ શું નોંધે છે?"]],
  [new RegExp("^Which references bear on (.+)\\?$"), ["$1 से कौन-से संदर्भ जुड़े हैं?", "$1 સાથે કયા સંદર્ભો સંકળાયેલા છે?"]],
  [new RegExp("^Explain ([\\u0900-\\u097F\\u0A80-\\u0AFF]+) and how it connects to my field\\.$"), ["$1 को समझाएँ और यह मेरे क्षेत्र से कैसे जुड़ता है।", "$1 સમજાવો અને તે મારા ક્ષેત્ર સાથે કેવી રીતે જોડાય છે."]],
  /* v44.13 C-S3 (3 Dec 2026), DRAFTS. The name after "recorded in the Kosh as" and the names after "also known as" are data and stay as stored. */
  [/^recorded in the Kosh as (.+)$/, ['कोश में $1 के रूप में दर्ज', 'કોશમાં $1 તરીકે નોંધાયેલું']],
  [/^— also known as: (.+)$/, ['— अन्य नाम: $1', '— અન્ય નામ: $1']],
  [/^© (\d[\d,]*) Gitarth Ganga · Not-for-profit ·$/, ['© $1 गीतार्थ गंगा · गैर-लाभकारी ·', '© $1 ગીતાર્થ ગંગા · બિન-નફાકારક ·']],   /* the short footer of the Kosh page: the build number follows the last dot */
];

var SKIP = 'script,style,textarea,select,option,code,pre,[data-no-i18n],#aiMsgs .m-body,#aiMsgs .m-qtools .m-qtime[data-raw],.shloka,#rnEd,.dc-para,.dc-ety,.dc-blk blockquote,.tr-body,.my-body,.nt-item p';   /* v44.14: .ac-policy is translated now (DRAFTS) */
var ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];   /* v44.5 K2: alt text too */
var origText = new WeakMap(), lastSet = new WeakMap(), origAttr = new WeakMap();

function lang(){ try { var l = localStorage.getItem('gg.lang'); return LANGS[l] ? l : 'en'; } catch(e){ return 'en'; } }
function idx(L){ return L === 'hi' ? 0 : 1; }
function more(k, L){
  var X = W.GG_LANG[L]; if (!X) return null; if (X.t[k]) return X.t[k];
  for (var i = 0; i < P.length; i++) if (P[i][0].test(k)){
    if (typeof P[i][1][0] === 'function'){   /* a date, or a line of parts: part by part */
      var o = k.split(' · ').map(function(x){ return X.t[x] || moreDate(x, L); }).join(' · '); return o === k ? null : o;
    }
    var v = X.p[P[i][0].source]; return v ? k.replace(P[i][0], v) : null;
  }
  return null;
}
function moreDate(x, L){
  var m = /^(\d{1,2}) ([A-Z][a-z]{2})[a-z]*(?: (\d{4}))?$/.exec(x) || (/^([A-Z][a-z]{2})[a-z]* (\d{1,2})$/.test(x) ? [0, RegExp.$2, RegExp.$1] : null); if (!m) return x;
  var d = new Date(m[1] + ' ' + m[2] + ' ' + (m[3] || 2026)); if (isNaN(d)) return x;
  try { return new Intl.DateTimeFormat(L === 'ar' ? 'ar-u-nu-latn' : L, m[3] ? { day:'numeric', month:'short', year:'numeric' } : { day:'numeric', month:'short' }).format(d); } catch (e){ return x; }
}
function tr(s, L){
  if (L === 'en') return null;
  var k = String(s).replace(/\s+/g, ' ').trim(); if (!k || !/[A-Za-z]/.test(k)) return null;
  if (MORE[L]) return more(k, L);
  var d = T[k]; if (d) return d[idx(L)];
  for (var i = 0; i < P.length; i++) if (P[i][0].test(k)) return k.replace(P[i][0], P[i][1][idx(L)]);
  return null;
}
function skip(node){ var e = node.nodeType === 1 ? node : node.parentElement; if (e && e.closest && e.closest('[data-i18n-own]')) return false;   /* v44.14: the page's own words inside the answers box (kosh.js ggOwnWords) */
  return !e || (e.closest && e.closest(SKIP)); }

function doText(n, L){
  if (skip(n)) return;
  var cur = n.nodeValue;
  /* the page changed this text itself since we last set it: that is the new English */
  if (origText.has(n) && lastSet.get(n) !== cur){ origText.delete(n); }
  var o = origText.has(n) ? origText.get(n) : cur;
  if (L === 'en'){ if (origText.has(n) && cur !== o){ n.nodeValue = o; lastSet.set(n, o); } return; }
  var t = tr(o, L); if (t == null){ if (cur !== o){ n.nodeValue = o; lastSet.set(n, o); } return; }   /* v44.31: no text in this language: English, not the language before */
  var m = o.match(/^(\s*)[\s\S]*?(\s*)$/), val = (m ? m[1] : '') + t + (m ? m[2] : '');
  if (!origText.has(n)) origText.set(n, o);
  if (cur !== val){ n.nodeValue = val; }
  lastSet.set(n, val);
}
function doAttrs(e, L){
  if (skip(e) && e.tagName !== 'TEXTAREA' && e.tagName !== 'SELECT') return;   /* v44.14: a list box's name (aria-label), not its choices */
  var store = origAttr.get(e) || {};
  ATTRS.forEach(function(a){
    if (!e.hasAttribute(a)) return;
    var cur = e.getAttribute(a);
    if (store[a] && store[a].set !== cur){ delete store[a]; }
    var o = store[a] ? store[a].o : cur;
    if (L === 'en'){ if (store[a] && cur !== o){ e.setAttribute(a, o); store[a].set = o; } return; }
    var t = tr(o, L); if (t == null){ if (store[a] && cur !== o){ e.setAttribute(a, o); store[a].set = o; } return; }
    store[a] = { o:o, set:t }; if (cur !== t) e.setAttribute(a, t);
  });
  origAttr.set(e, store);
}
var busy = false;
function apply(root, L){
  if (!root) return; busy = true;
  try {
    if (root.nodeType === 3){ doText(root, L); return; }
    if (root.nodeType !== 1) return;
    var w = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) doText(n, L);
    if (root.hasAttribute && ATTRS.some(function(a){ return root.hasAttribute(a); })) doAttrs(root, L);
    root.querySelectorAll && root.querySelectorAll('[placeholder],[title],[aria-label],[alt]').forEach(function(e){ doAttrs(e, L); });
  } finally { busy = false; }
}

/* text the scripts add later (windows, chat buttons, toasts) */
var queue = [], scheduled = false;
var mo = new MutationObserver(function(muts){
  if (busy) return;
  muts.forEach(function(m){
    if (m.type === 'characterData') queue.push(m.target);
    else m.addedNodes.forEach(function(n){ queue.push(n); });
  });
  if (!scheduled){ scheduled = true; requestAnimationFrame(function(){ scheduled = false; var L = lang(); var q = queue; queue = []; q.forEach(function(n){ if (n.isConnected) apply(n, L); }); }); }
});

function paintSwitch(){
  var L = lang(), H = D.documentElement;
  H.setAttribute('data-lang', L); H.setAttribute('lang', L); H.setAttribute('dir', L === 'ar' ? 'rtl' : 'ltr');
  H.classList.toggle('lang-indic', L === 'hi' || L === 'gu'); H.classList.toggle('lang-long', !!MORE[L]);
  D.querySelectorAll('select.nav-lang-s').forEach(function(x){ x.value = L; });
}
/* the file of a language, once */
var GET = {};
function fetchLang(L){
  if (!MORE[L] || W.GG_LANG[L]) return Promise.resolve();
  return GET[L] || (GET[L] = new Promise(function(res){ var s = D.createElement('script'); s.src = 'lang/' + L + '.js' + STAMP; s.onload = res; s.onerror = function(){ delete GET[L]; res(); }; D.head.appendChild(s); }));
}
function setLang(L){
  if (!LANGS[L]) return;
  try { localStorage.setItem('gg.lang', L); var s = JSON.parse(localStorage.getItem('gg.session') || 'null'); if (s && s.user){ s.user.lang = L; localStorage.setItem('gg.session', JSON.stringify(s)); } } catch(e){}
  fetchLang(L).then(function(){
    if (lang() !== L) return; apply(D.body, L); paintSwitch();
    try { W.dispatchEvent(new CustomEvent('gg-lang', { detail:{ lang:L } })); } catch(e){}
  });
}

W.ggI18n = { lang:lang, setLang:setLang, t:function(s){ return tr(s, lang()) || s; }, LANGS:LANGS };
paintSwitch();   /* v43 notes round: no switch in the header; the language is chosen in Options, account Settings and the menu */
if (lang() !== 'en') apply(D.body, lang());
if (MORE[lang()]) fetchLang(lang()).then(function(){ apply(D.body, lang()); try { W.dispatchEvent(new CustomEvent('gg-lang', { detail:{ lang:lang() } })); } catch(e){} });
mo.observe(D.body, { childList:true, subtree:true, characterData:true });
})();
