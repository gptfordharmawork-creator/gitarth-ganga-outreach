/* ===========================================================
   GITARTH GANGA — NOTICES & TERM GLOSS  (gg-notices.js)
   -----------------------------------------------------------
   1. GG_NOTICES — shown under "Notices" (My account and Tools). Three kinds:
        kind:'soon'   something the institute is preparing
        kind:'issue'  something currently not working as intended
        kind:'new'    release notes — what changed on the site (v38: moved here from Help)
      Fields: id (short, unique) · kind · date (YYYY-MM-DD) · title ·
              text · optional title_hi/text_hi and title_gu/text_gu
              (DRAFT translations — review before launch). Newest first is not required; the window sorts.
      A red dot appears on the menu until the visitor opens Notices
      after a new entry is added.

   2. GG_GLOSS — Devanagari components → short English gloss. The
      Dictionary uses it to build a WORKING meaning for the Kosh
      terms that have no English line yet (most of Vishay 2–4),
      by splitting the compound into known parts. It is shown as
      a working gloss, beside the institute's own Hindi/Gujarati
      description, never as the scholarly definition.
   =========================================================== */

var GG_NOTICES = [
  /* ---- What's new (kind:'new'). Release notes moved here from the Help page in v38 (B6). Newest first. ---- */
  /* v44.11 (1 Dec 2026, task A8; the sentence "without an account" is A8-P1, the owner's decision of the same day). Hindi and Gujarati are DRAFTS pending the institute's review */
  /* v44.19 (30 Dec 2026): a person in need comes first. Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.34', kind:'new', date:'2026-12-31', title:"v44.34 — the quotation, a summary for you, and the next question", text:"Every answer now begins with the quotation. Under it stands a summary written for a student, a teacher or a researcher; you can change the reader right there. Its last sentence is the next question: press it to read more.",
    title_hi:"v44.34 — उद्धरण, आपके लिए सारांश, और अगला प्रश्न", text_hi:"हर उत्तर अब उद्धरण से शुरू होता है। उसके नीचे विद्यार्थी, शिक्षक या शोधकर्ता के लिए लिखा सारांश है; पाठक वहीं बदला जा सकता है। उसका अंतिम वाक्य अगला प्रश्न है: और पढ़ने के लिए उसे दबाएँ।",
    title_gu:"v44.34 — ઉદ્ધરણ, તમારા માટે સારાંશ, અને આગળનો પ્રશ્ન", text_gu:"દરેક જવાબ હવે ઉદ્ધરણથી શરૂ થાય છે. તેની નીચે વિદ્યાર્થી, શિક્ષક કે સંશોધક માટે લખેલો સારાંશ છે; વાચક ત્યાં જ બદલી શકાય છે. તેનું છેલ્લું વાક્ય આગળનો પ્રશ્ન છે: વધુ વાંચવા તેને દબાવો." },
  { id:'new-v44.33', kind:'new', date:'2026-12-31', title:"v44.33 — ask in any language", text:"A question in almost any language is translated, answered from the books, and the answer is translated back. Quotations stay in the words of the book. English, Hindi and Gujarati work as before.",
    title_hi:"v44.33 — किसी भी भाषा में पूछें", text_hi:"लगभग किसी भी भाषा का प्रश्न अनूदित होता है, उसका उत्तर ग्रंथों से मिलता है, और उत्तर उसी भाषा में लौटता है। उद्धरण ग्रंथ के शब्दों में ही रहते हैं। अंग्रेज़ी, हिंदी और गुजराती पहले की तरह चलते हैं।",
    title_gu:"v44.33 — કોઈ પણ ભાષામાં પૂછો", text_gu:"લગભગ કોઈ પણ ભાષાનો પ્રશ્ન અનુવાદિત થાય છે, તેનો જવાબ ગ્રંથોમાંથી મળે છે, અને જવાબ એ જ ભાષામાં પાછો આવે છે. ઉદ્ધરણ ગ્રંથના શબ્દોમાં જ રહે છે. અંગ્રેજી, હિન્દી અને ગુજરાતી પહેલાંની જેમ ચાલે છે." },
  { id:'new-v44.32', kind:'new', date:'2026-12-31', title:"v44.32 — open to everyone", text:"No account is needed for now. Every product and every book is open, and there is no limit on questions. Your conversations and notes stay in this browser. Accounts will come later.",
    title_hi:"v44.32 — सबके लिए खुला", text_hi:"अभी खाते की ज़रूरत नहीं है। हर उत्पाद और हर पुस्तक खुली है, और प्रश्नों की कोई सीमा नहीं है। आपकी बातचीत और नोट्स इसी ब्राउज़र में रहते हैं। खाते बाद में आएँगे।",
    title_gu:"v44.32 — સૌ માટે ખુલ્લું", text_gu:"અત્યારે ખાતાની જરૂર નથી. દરેક ઉત્પાદન અને દરેક પુસ્તક ખુલ્લું છે, અને પ્રશ્નોની કોઈ મર્યાદા નથી. તમારી વાતચીત અને નોંધો આ જ બ્રાઉઝરમાં રહે છે. ખાતાં પછી આવશે." },
  { id:'new-v44.31', kind:'new', date:'2026-12-31', title:"v44.31 — every book has its own card, and seven languages",
    text:"Each book now stands by itself on the Products page: Manthan 1 to 5, Dharmatirth 1 and 4, the 13 Kosh, the one-page charts and every book of Aagam Kalanidhan, Volume 1. A book answers only from itself. The site can be read in German, Russian, Arabic and Malay too, and a question is answered in the language it is asked in; quotations stay in the words of the book. The top bar folds away while you scroll down.",
    title_hi:"v44.31 — हर पुस्तक का अपना कार्ड, और सात भाषाएँ", text_hi:"उत्पाद पृष्ठ पर अब हर पुस्तक अलग है: मंथन 1 से 5, धर्मतीर्थ 1 और 4, 13 कोश, एक पृष्ठ के चार्ट, और आगम कलानिधान, भाग 1 की हर पुस्तक। पुस्तक केवल अपने में से उत्तर देती है। साइट अब जर्मन, रूसी, अरबी और मलय में भी पढ़ी जा सकती है, और उत्तर प्रश्न की भाषा में आता है; उद्धरण ग्रंथ के शब्दों में ही रहते हैं। नीचे जाते समय ऊपर की पट्टी सिमट जाती है।",
    title_gu:"v44.31 — દરેક પુસ્તકનું પોતાનું કાર્ડ, અને સાત ભાષાઓ", text_gu:"ઉત્પાદનોના પાના પર હવે દરેક પુસ્તક અલગ છે: મંથન 1 થી 5, ધર્મતીર્થ 1 અને 4, 13 કોશ, એક પાનાના ચાર્ટ, અને આગમ કલાનિધાન, ભાગ 1નું દરેક પુસ્તક. પુસ્તક ફક્ત પોતાનામાંથી જવાબ આપે છે. સાઇટ હવે જર્મન, રશિયન, અરબી અને મલયમાં પણ વાંચી શકાય છે, અને જવાબ પ્રશ્નની ભાષામાં આવે છે; ઉદ્ધરણ ગ્રંથના શબ્દોમાં જ રહે છે. નીચે જતી વખતે ઉપરની પટ્ટી સંકેલાઈ જાય છે." },
  /* v44.30 */
  { id:'new-v44.30', kind:'new', date:'2026-12-31', title:"v44.30 — shorter answers, and the book’s own question to go on with",
    text:"An answer from Aagam Kalanidhan no longer says the same thing twice. Below it stands a question that the book itself asks, with the first lines of what follows: press ‘Find out’ to go on. Another opinion recorded by the book opens with one press.",
    title_hi:"v44.30 — छोटे उत्तर, और आगे बढ़ने के लिए ग्रंथ का अपना प्रश्न", text_hi:"आगम कलानिधान का उत्तर अब एक ही बात दो बार नहीं कहता। उसके नीचे वह प्रश्न है जो ग्रंथ स्वयं पूछता है, और आगे की पहली पंक्तियाँ: आगे बढ़ने के लिए ‘जानिए’ दबाएँ। ग्रंथ में दिया दूसरा मत एक बार दबाने से खुलता है।",
    title_gu:"v44.30 — ટૂંકા જવાબ, અને આગળ વધવા ગ્રંથનો પોતાનો પ્રશ્ન", text_gu:"આગમ કલાનિધાનનો જવાબ હવે એક જ વાત બે વાર કહેતો નથી. તેની નીચે ગ્રંથ પોતે જે પ્રશ્ન પૂછે છે તે છે, અને આગળની પહેલી લીટીઓ: આગળ વધવા ‘જાણો’ દબાવો. ગ્રંથમાં આપેલો બીજો મત એક વાર દબાવવાથી ખૂલે છે." },
  { id:'new-v44.28', kind:'new', date:'2026-12-31', title:"v44.28 — easier reading, and a picture that suits the question",
    text:"The pages of Aagam Kalanidhan are easier to read: whole sentences, larger letters if you wish, a bar that stays in view, and marks such as [1] that open their note. ‘See as a picture’ under an answer shows the book’s own diagram or table, a map, or a card with the quotation, whichever suits.",
    title_hi:"v44.28 — पढ़ना आसान, और प्रश्न के अनुरूप चित्र", text_hi:"आगम कलानिधान के पृष्ठ पढ़ना अब आसान है: पूरे वाक्य, चाहें तो बड़े अक्षर, सामने बनी रहने वाली पट्टी, और [1] जैसे चिह्न जो अपनी टिप्पणी खोलते हैं। उत्तर के नीचे ‘चित्र में देखें’ ग्रंथ का अपना आरेख या तालिका, नक़्शा, या उद्धरण का कार्ड दिखाता है, जो अनुरूप हो।",
    title_gu:"v44.28 — વાંચવું સહેલું, અને પ્રશ્નને અનુરૂપ ચિત્ર", text_gu:"આગમ કલાનિધાનનાં પાનાં વાંચવાં હવે સહેલાં છે: આખાં વાક્યો, જોઈએ તો મોટા અક્ષર, સામે રહેતી પટ્ટી, અને [1] જેવાં ચિહ્નો જે પોતાની નોંધ ખોલે છે. જવાબની નીચે ‘ચિત્રમાં જુઓ’ ગ્રંથની પોતાની આકૃતિ કે કોષ્ટક, નકશો, કે અવતરણનું કાર્ડ બતાવે છે, જે અનુરૂપ હોય." },
  { id:'new-v44.27', kind:'new', date:'2026-12-31', title:"v44.27 — the book’s own questions, and the question as a map",
    text:"Under an answer from Aagam Kalanidhan stand the questions that the book’s remarks ask. Press one: it opens in a new chat, with a map of the question beside it. ‘See as a map’ draws any answer. A cite note now holds the quotation, its source and a link that opens the printed page with the words marked.",
    title_hi:"v44.27 — ग्रंथ के अपने प्रश्न, और प्रश्न का नक़्शा", text_hi:"आगम कलानिधान के उत्तर के नीचे वे प्रश्न हैं जो ग्रंथ की टिप्पणियाँ पूछती हैं। किसी एक को दबाएँ: वह नई चैट में खुलता है और साथ में प्रश्न का नक़्शा दिखता है। ‘नक़्शे में देखें’ किसी भी उत्तर का नक़्शा बनाता है। उद्धरण-पत्र में अब उद्धरण, उसका स्रोत और एक कड़ी है, जो छपा पृष्ठ उन शब्दों को चिह्नित करके खोलती है।",
    title_gu:"v44.27 — ગ્રંથના પોતાના પ્રશ્નો, અને પ્રશ્નનો નકશો", text_gu:"આગમ કલાનિધાનના જવાબની નીચે ગ્રંથની remarks જે પ્રશ્નો પૂછે છે તે છે. એક દબાવો: તે નવી ચેટમાં ખૂલે છે અને સાથે પ્રશ્નનો નકશો દેખાય છે. ‘નકશામાં જુઓ’ કોઈ પણ જવાબનો નકશો દોરે છે. સંદર્ભ-પત્રમાં હવે અવતરણ, તેનો સ્રોત અને એક લિંક છે, જે છપાયેલું પાનું તે શબ્દો અંકિત કરીને ખોલે છે." },
  { id:'new-v44.26', kind:'new', date:'2026-12-31', title:"v44.26 — cite a source and tell the institute",
    text:"‘Cite note’ under an answer writes the citation and a letter to the institute for you. Add the title of your paper and send it from your own mail, or share the citation on WhatsApp.",
    title_hi:"v44.26 — स्रोत का संदर्भ दें और संस्थान को बताएँ", text_hi:"उत्तर के नीचे ‘उद्धरण-पत्र’ आपके लिए संदर्भ और संस्थान के नाम पत्र लिख देता है। अपने शोधपत्र का शीर्षक जोड़कर अपने मेल से भेजें, या संदर्भ WhatsApp पर भेजें।",
    title_gu:"v44.26 — સ્રોતનો સંદર્ભ આપો અને સંસ્થાને જણાવો", text_gu:"જવાબની નીચે ‘સંદર્ભ-પત્ર’ તમારા માટે સંદર્ભ અને સંસ્થાને પત્ર લખી આપે છે. તમારા શોધપત્રનું શીર્ષક ઉમેરીને તમારા મેઈલથી મોકલો, કે સંદર્ભ WhatsApp પર મોકલો." },
  { id:'new-v44.25', kind:'new', date:'2026-12-31', title:"v44.25 — ask by voice, open the source beside the answer, and tell us when an answer is wrong",
    text:"The microphone beside Ask writes down what you say in Gujarati, Hindi or English. Under an answer from Aagam Kalanidhan, press a mark such as [M3] to read its note there, or the source to see the printed page beside the answer with the quoted words marked. Every answer can be rated, and shared on WhatsApp. A second reading now removes a quotation that does not carry its point.",
    title_hi:"v44.25 — बोलकर पूछें, स्रोत उत्तर के साथ देखें, और ग़लत उत्तर की सूचना दें", text_hi:"‘पूछें’ के पास का माइक्रोफ़ोन गुजराती, हिन्दी या अंग्रेज़ी में आपकी बात लिखता है। आगम कलानिधान के उत्तर में [M3] जैसे चिह्न को दबाकर उसकी टिप्पणी वहीं पढ़ें, या स्रोत दबाकर छपा पृष्ठ उत्तर के साथ देखें, जिसमें उद्धृत शब्द चिह्नित हैं। हर उत्तर को आँका जा सकता है और WhatsApp पर भेजा जा सकता है। दूसरा पठन अब उस उद्धरण को हटा देता है जो अपनी बात सिद्ध नहीं करता।",
    title_gu:"v44.25 — બોલીને પૂછો, સ્રોત જવાબની સાથે જુઓ, અને ખોટા જવાબની જાણ કરો", text_gu:"‘પૂછો’ની પાસેનો માઇક્રોફોન ગુજરાતી, હિન્દી કે અંગ્રેજીમાં તમારી વાત લખે છે. આગમ કલાનિધાનના જવાબમાં [M3] જેવું ચિહ્ન દબાવીને તેની નોંધ ત્યાં જ વાંચો, કે સ્રોત દબાવીને છપાયેલું પાનું જવાબની સાથે જુઓ, જેમાં ટાંકેલા શબ્દો અંકિત છે. દરેક જવાબને મૂલવી શકાય છે અને WhatsApp પર મોકલી શકાય છે. બીજું વાંચન હવે એવું અવતરણ કાઢી નાખે છે જે તેની વાત સાબિત કરતું નથી." },
  { id:'new-v44.24', kind:'new', date:'2026-12-31', title:"v44.24 — the book’s own pointers, and conversations on the question page",
    text:"When a passage of Aagam Kalanidhan carries a mark such as [M3], a footnote or “see Analytical remark no. 2”, the text it leads to is now read for the answer and shown below it. A passage that only repeats the question is left out. Questions and answers stay on the page and are kept in your browser: open, continue or delete them under Conversations.",
    title_hi:"v44.24 — ग्रंथ के अपने संकेत, और प्रश्न वाले पृष्ठ पर वार्तालाप", text_hi:"आगम कलानिधान के अंश में [M3] जैसा चिह्न, पादटिप्पणी या “Analytical remark no. 2 देखें” हो, तो वह जिस पाठ की ओर ले जाता है उसे अब उत्तर के लिए पढ़ा जाता है और उत्तर के नीचे दिखाया जाता है। जो अंश केवल प्रश्न को दोहराता है, वह छोड़ दिया जाता है। प्रश्न और उत्तर पृष्ठ पर रहते हैं और आपके ब्राउज़र में रखे जाते हैं: “वार्तालाप” में उन्हें खोलें, आगे बढ़ाएँ या हटाएँ।",
    title_gu:"v44.24 — ગ્રંથના પોતાના નિર્દેશો, અને પ્રશ્નના પાના પર વાર્તાલાપ", text_gu:"આગમ કલાનિધાનના અંશમાં [M3] જેવું ચિહ્ન, પાદનોંધ કે “જુઓ Analytical remark no. 2” હોય, તો તે જે લખાણ તરફ લઈ જાય છે તે હવે જવાબ માટે વંચાય છે અને જવાબની નીચે બતાવાય છે. જે અંશ ફક્ત પ્રશ્નને ફરી કહે છે તે છોડી દેવાય છે. પ્રશ્નો અને જવાબો પાના પર રહે છે અને તમારા બ્રાઉઝરમાં સચવાય છે: “વાર્તાલાપ”માં તેમને ખોલો, આગળ ચલાવો કે કાઢી નાખો." },
  { id:'new-v44.23', kind:'new', date:'2026-12-31', title:"v44.23 — each product answers from its own source, and one bar asks them all",
    text:"The bar above the products answers from all of them together, and names the source of every quotation. Inside a product, the answer comes only from that product: the Arya Yug Vishay Kosh now answers from the Kosh alone. Aagam Kalanidhan can now be asked, with Manthan 1 to 5 included, and Other Books is new.",
    title_hi:"v44.23 — हर उत्पाद अपने ही स्रोत से उत्तर देता है, और एक खोज-पट्टी सबसे पूछती है", text_hi:"उत्पादों के ऊपर की पट्टी सभी उत्पादों से एक साथ उत्तर देती है और हर उद्धरण का स्रोत बताती है। किसी उत्पाद के भीतर उत्तर केवल उसी उत्पाद से आता है: आर्य युग विषय कोश अब केवल कोश से उत्तर देता है। अब आगम कलानिधान से भी पूछ सकते हैं, जिसमें मंथन 1 से 5 सम्मिलित हैं, और ‘अन्य ग्रंथ’ नया है।",
    title_gu:"v44.23 — દરેક ઉત્પાદન પોતાના જ સ્રોતમાંથી જવાબ આપે છે, અને એક શોધ-પટ્ટી બધાંને પૂછે છે", text_gu:"ઉત્પાદનોની ઉપરની પટ્ટી બધાં ઉત્પાદનોમાંથી એકસાથે જવાબ આપે છે અને દરેક ઉદ્ધરણનો સ્રોત જણાવે છે. કોઈ ઉત્પાદનની અંદર જવાબ ફક્ત તે જ ઉત્પાદનમાંથી આવે છે: આર્ય યુગ વિષય કોશ હવે ફક્ત કોશમાંથી જવાબ આપે છે. હવે આગમ કલાનિધાનને પણ પૂછી શકાય છે, જેમાં મંથન 1 થી 5 સામેલ છે, અને ‘અન્ય ગ્રંથ’ નવું છે." },
  { id:'new-v44.19', kind:'new', date:'2026-12-30', title:"v44.19 — helplines for a person in distress",
    text:"If a question on the Ask page sounds like it comes from someone in distress or danger, the page shows helpline numbers first, before any passage. The check runs on your own device.",
    title_hi:"v44.19 — कष्ट में पड़े व्यक्ति के लिए हेल्पलाइन", text_hi:"यदि प्रश्न पृष्ठ पर कोई प्रश्न ऐसा लगे कि लिखने वाला कष्ट या ख़तरे में है, तो पृष्ठ किसी भी पाठ से पहले हेल्पलाइन नंबर दिखाता है। यह जाँच आपके अपने उपकरण पर होती है।",
    title_gu:"v44.19 — મુશ્કેલીમાં હોય તેવી વ્યક્તિ માટે હેલ્પલાઇન", text_gu:"જો પ્રશ્ન પેજ પર કોઈ પ્રશ્ન એવો લાગે કે લખનાર મુશ્કેલી કે જોખમમાં છે, તો પેજ કોઈ પણ પાઠ પહેલાં હેલ્પલાઇન નંબર બતાવે છે. આ તપાસ તમારા પોતાના ઉપકરણ પર થાય છે." },
  /* v44.18 (30 Dec 2026): the search joins many lists with learned weights. Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.18', kind:'new', date:'2026-12-30', title:"v44.18 — everyday questions find their sub-subject far more often",
    text:"Ask now compares your question with everyday questions and with the plain meaning of every passage, and reads Gujarati, Devanagari and English letters alike. These only help to find the place: every answer and every quotation still comes from the Kosh's own text.",
    title_hi:"v44.18 — रोज़ की भाषा के प्रश्न अब अपना उपविषय कहीं अधिक बार पाते हैं", text_hi:"अब आपका प्रश्न रोज़मर्रा के प्रश्नों से और हर संदर्भ के सरल अर्थ से मिलाया जाता है, और गुजराती, देवनागरी तथा अंग्रेज़ी अक्षर एक समान पढ़े जाते हैं। इनसे केवल स्थान खोजा जाता है: हर उत्तर और हर उद्धरण अब भी कोश के अपने पाठ से ही आता है।",
    title_gu:"v44.18 — રોજિંદી ભાષાના પ્રશ્નો હવે પોતાનો પેટાવિષય ઘણી વધુ વાર શોધે છે", text_gu:"હવે તમારો પ્રશ્ન રોજિંદા પ્રશ્નો સાથે અને દરેક સંદર્ભના સરળ અર્થ સાથે સરખાવાય છે, અને ગુજરાતી, દેવનાગરી તથા અંગ્રેજી અક્ષરો સરખી રીતે વંચાય છે. આનાથી માત્ર સ્થાન શોધાય છે: દરેક જવાબ અને દરેક અવતરણ હજી પણ કોશના પોતાના લખાણમાંથી જ આવે છે." },
  /* v44.16 (30 Dec 2026): hybrid search. Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.16', kind:'new', date:'2026-12-30', title:"v44.16 — the Kosh understands questions in more wordings",
    text:"Ask now also searches by meaning, so a question in everyday words, in English, Hindi or Gujarati, finds its sub-subject more often. Paste a verse or a line from the Kosh into your question and its passage is shown exactly as the Kosh has it. A quotation inside an answer is shown only when it matches the Kosh text exactly.",
    title_hi:"v44.16 — कोश अब प्रश्न को अधिक रूपों में समझता है", text_hi:"अब पूछने पर अर्थ के आधार पर भी खोज होती है, इसलिए अंग्रेज़ी, हिंदी या गुजराती में साधारण शब्दों में पूछा गया प्रश्न अपने उप-विषय तक अधिक बार पहुँचता है। कोश की कोई गाथा या पंक्ति प्रश्न में चिपकाएँ, तो उसका पाठ ठीक वैसा ही दिखाया जाता है जैसा कोश में है। उत्तर के भीतर का उद्धरण तभी दिखता है जब वह कोश के पाठ से ठीक-ठीक मिलता हो।",
    title_gu:"v44.16 — કોશ હવે પ્રશ્નને વધુ રીતે સમજે છે", text_gu:"હવે પૂછવા પર અર્થના આધારે પણ શોધ થાય છે, તેથી અંગ્રેજી, હિન્દી કે ગુજરાતીમાં સાદા શબ્દોમાં પૂછેલો પ્રશ્ન પોતાના પેટા-વિષય સુધી વધુ વાર પહોંચે છે. કોશની કોઈ ગાથા કે પંક્તિ પ્રશ્નમાં મૂકો, તો તેનો પાઠ કોશમાં છે તેવો જ બતાવાય છે. જવાબની અંદરનું અવતરણ ત્યારે જ દેખાય છે જ્યારે તે કોશના પાઠ સાથે બરાબર મળતું હોય." },
  /* v44.14 (23 Dec 2026): the notes for v44.12, v44.13 and v44.14. Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.14', kind:'new', date:'2026-12-23', title:"v44.14 — more careful AI answers, and a clearer privacy policy",
    text:"The short summary above an AI answer now shows only sentences that the quoted points support. When an answer cannot be checked against the Kosh text, the page says so plainly. A name written in two words, such as लौकिक अदत्तादान, now finds its own sub-subject. The privacy policy has been rewritten, and more of the site can be read in Hindi and Gujarati.",
    title_hi:"v44.14 — एआई उत्तरों में अधिक सावधानी, और स्पष्ट गोपनीयता नीति", text_hi:"एआई उत्तर के ऊपर का संक्षिप्त सार अब केवल वे वाक्य दिखाता है जिनका आधार उद्धृत बिंदुओं में है। जब किसी उत्तर की कोश के पाठ से जाँच नहीं हो पाती, तो पृष्ठ यह साफ़ बताता है। दो शब्दों में लिखा नाम, जैसे लौकिक अदत्तादान, अब अपने ही उप-विषय तक पहुँचता है। गोपनीयता नीति फिर से लिखी गई है, और साइट का और अधिक भाग हिन्दी तथा गुजराती में पढ़ा जा सकता है।",
    title_gu:"v44.14 — એઆઈ જવાબોમાં વધુ કાળજી, અને સ્પષ્ટ ગોપનીયતા નીતિ", text_gu:"એઆઈ જવાબની ઉપરનો ટૂંકો સાર હવે ફક્ત એ વાક્યો બતાવે છે જેનો આધાર ટાંકેલા મુદ્દાઓમાં છે. જ્યારે કોઈ જવાબ કોશના પાઠ સાથે ચકાસી શકાતો નથી, ત્યારે પૃષ્ઠ તે સ્પષ્ટ કહે છે. બે શબ્દોમાં લખેલું નામ, જેમ કે લૌકિક અદત્તાદાન, હવે તેના પોતાના પેટા-વિષય સુધી પહોંચે છે. ગોપનીયતા નીતિ ફરીથી લખાઈ છે, અને સાઇટનો વધુ ભાગ હિન્દી અને ગુજરાતીમાં વાંચી શકાય છે." },
  { id:'new-v44.13', kind:'new', date:'2026-12-03', title:"v44.13 — small corrections",
    text:"Long names in the lists of results now stay inside the screen on a phone. The line above the title of the Kosh page counts all seven Vishays.",
    title_hi:"v44.13 — छोटे सुधार", text_hi:"परिणामों की सूचियों में लंबे नाम अब फ़ोन की स्क्रीन के भीतर रहते हैं। कोश के पृष्ठ के शीर्षक के ऊपर की पंक्ति अब सातों विषयों की गिनती बताती है।",
    title_gu:"v44.13 — નાના સુધારા", text_gu:"પરિણામોની યાદીઓમાં લાંબાં નામ હવે ફોનની સ્ક્રીનની અંદર રહે છે. કોશના પૃષ્ઠના શીર્ષક ઉપરની લીટી હવે સાતેય વિષયોની ગણતરી બતાવે છે." },
  { id:'new-v44.12', kind:'new', date:'2026-12-02', title:"v44.12 — the Aagam Kalanidhan page opens on the books",
    text:"The twelve books and the Flow Chart now come first on the Aagam Kalanidhan page. The cover and the link to the book’s own website are below them, in “About the book”.",
    title_hi:"v44.12 — आगम कलानिधान का पृष्ठ अब ग्रंथों से आरंभ होता है", text_hi:"आगम कलानिधान के पृष्ठ पर अब बारह ग्रंथ और फ्लो चार्ट सबसे पहले हैं। आवरण और ग्रंथ की अपनी वेबसाइट का लिंक उनके नीचे, ग्रंथ के परिचय वाले भाग में हैं।",
    title_gu:"v44.12 — આગમ કલાનિધાનનું પૃષ્ઠ હવે ગ્રંથોથી શરૂ થાય છે", text_gu:"આગમ કલાનિધાનના પૃષ્ઠ પર હવે બાર ગ્રંથો અને ફ્લો ચાર્ટ સૌથી પહેલાં છે. આવરણ અને ગ્રંથની પોતાની વેબસાઇટની લિંક તેની નીચે, ગ્રંથના પરિચયવાળા ભાગમાં છે." },
  { id:'new-v44.11', kind:'new', date:'2026-12-01', title:"v44.11 — A–Z order in Browse; the Aagam Kalanidhan books as tiles",
    text:"In Browse, a list of sub-subjects can now be put in alphabetical order (Sort: A–Z) and narrowed by the first letter of the name. The Aagam Kalanidhan page shows the twelve books of Volume 1 and the Flow Chart as tiles at the top of Volumes; a tile opens that book on the page. The text is still a draft, not yet proofread, and the other volumes are not on the site. This page can now be opened and read without an account. On a phone, the results of the home search box now stay inside the screen.",
    title_hi:"v44.11 — ब्राउज़ में वर्णानुक्रम; आगम कलानिधान के ग्रंथ टाइलों के रूप में", text_hi:"ब्राउज़ में उप-विषयों की सूची अब वर्णानुक्रम में रखी जा सकती है (क्रम: वर्णानुक्रम) और नाम के पहले अक्षर से छोटी की जा सकती है। आगम कलानिधान के पृष्ठ पर खंड 1 के बारह ग्रंथ और फ्लो चार्ट अब “खंड” के आरंभ में टाइलों के रूप में दिखते हैं; टाइल चुनने पर वह ग्रंथ उसी पृष्ठ पर खुलता है। पाठ अब भी प्रारूप है, इसका प्रूफ़-संशोधन नहीं हुआ है, और अन्य खंड साइट पर नहीं हैं। यह पृष्ठ अब बिना खाते के खोला और पढ़ा जा सकता है। फ़ोन पर होम पृष्ठ की खोज के परिणाम अब स्क्रीन के भीतर रहते हैं।",
    title_gu:"v44.11 — બ્રાઉઝમાં વર્ણાનુક્રમ; આગમ કલાનિધાનના ગ્રંથો ટાઇલ રૂપે", text_gu:"બ્રાઉઝમાં પેટા-વિષયોની યાદી હવે વર્ણાનુક્રમમાં ગોઠવી શકાય છે (ક્રમ: વર્ણાનુક્રમ) અને નામના પહેલા અક્ષરથી ટૂંકી કરી શકાય છે. આગમ કલાનિધાનના પૃષ્ઠ પર ખંડ 1 ના બાર ગ્રંથો અને ફ્લો ચાર્ટ હવે “ખંડ”ની શરૂઆતમાં ટાઇલ રૂપે દેખાય છે; ટાઇલ પસંદ કરતાં તે ગ્રંથ એ જ પૃષ્ઠ પર ખૂલે છે. પાઠ હજી મુસદ્દો છે, તેનું પ્રૂફ-સંશોધન થયું નથી, અને અન્ય ખંડો સાઇટ પર નથી. આ પૃષ્ઠ હવે ખાતા વિના ખોલી અને વાંચી શકાય છે. ફોન પર હોમ પૃષ્ઠની શોધનાં પરિણામો હવે સ્ક્રીનની અંદર રહે છે." },
  /* v44.5 K2 (20 Nov 2026), K1-P4: Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.5', kind:'new', date:'2026-11-20', title:'v44.5 \u2014 Aagam Kalanidhan',
    text:'Products now lists the Aagam Kalanidhan book series. Its page shows the book\u2019s cover, a page of its brochure, what the charts and the Descriptive Remarks of Volume 1 contain, and a link to the book\u2019s own website. The books themselves are not yet on the site.',
    title_hi:'v44.5 \u2014 आगम कलानिधान', text_hi:'उत्पादों में अब आगम कलानिधान ग्रंथ-श्रृंखला है। उसके पृष्ठ पर ग्रंथ का आवरण, उसकी पुस्तिका का एक पृष्ठ, खंड 1 के चार्ट और Descriptive Remarks में क्या है, और ग्रंथ की अपनी वेबसाइट का लिंक है। ग्रंथ स्वयं अभी साइट पर नहीं हैं।',
    title_gu:'v44.5 \u2014 આગમ કલાનિધાન', text_gu:'ઉત્પાદનોમાં હવે આગમ કલાનિધાન ગ્રંથ-શ્રેણી છે. તેના પૃષ્ઠ પર ગ્રંથનું આવરણ, તેની પુસ્તિકાનું એક પૃષ્ઠ, ખંડ 1 ના ચાર્ટ અને Descriptive Remarks માં શું છે, અને ગ્રંથની પોતાની વેબસાઇટની લિંક છે. ગ્રંથો પોતે હજી સાઇટ પર નથી.' },
  { id:'new-v39', kind:'new', date:'2026-10-06', title:'v39 \u2014 protection on the server, and the institute\u2019s story',
    text:'The AI endpoint now answers only for gitarthganga.com, with an hourly limit per visitor, a fixed list of models and a cap on answer length \u2014 a page edited in the browser can no longer choose expensive models or spend without limit. How it works gains \u201cHow the Kosh is made\u201d; About gains \u201cThe institute\u201d. Choose your domain folds to a few pills with Show all. The hero collage leads with sub-subjects that already carry scripture. Fixed: Collections, Compare and Bibliography opened under the top bar.' },
  { id:'new-v38', kind:'new', date:'2026-10-06', title:'v38 \u2014 your researcher dashboard',
    text:'My account \u203a Overview now shows Continue where you left off (last conversation, paper and sub-subject), a plan meter, and a coverage map of all 159 sub-subjects. Tools gains Collections (tags on saved notes), Compare sub-subjects and Bibliography. Home screens have real addresses (/products, /how-it-works, /plans, /about). The subject pills and directory links return beneath Choose your domain.' },
  { id:'new-v37', kind:'new', date:'2026-10-04', title:'v37 \u2014 English \u00b7 \u0939\u093f\u0928\u094d\u0926\u0940 \u00b7 \u0a97\u0ac1\u0a9c\u0ab0\u0abe\u0aa4\u0ac0',
    text:'A language switch in the top bar and in Settings; notices and AI answers follow it (Hindi and Gujarati). My account reordered with Help & support last; Manage account inside Settings. The \u0915\u094b\u0936 ball holds still with its ring text circling. Go to the products fixed.' },
  { id:'new-v36', kind:'new', date:'2026-10-03', title:'v36 \u2014 a calmer home page',
    text:'The hero shows a still preview of a Kosh answer; numbers count up on open; the scrolling word band stays removed. Tools opens as a list under the top bar. Product cards lift on hover. Fixed: unreadable walkthrough question, faded headings on How it works, Plans and About, overlapping back link.' },
  { id:'new-v35', kind:'new', date:'2026-10-02', title:'v35 \u2014 plans, roles and the top bar',
    text:'Free: questions only. Tiny: adds Save and Cite. Individual: everything. Locked buttons explain which plan includes them. Top bar: Home \u00b7 Products \u00b7 Tools \u00b7 How it works \u00b7 Plans \u00b7 About; your name opens My account with Settings. Choose your role (Researcher, Teacher, Student). Notes export to PDF, Word and PowerPoint with the institute\u2019s mark. Works on phones.' },
  { id:'new-v34', kind:'new', date:'2026-10-01', title:'v34 \u2014 My account',
    text:'Click your name for overview, plan with Change or Cancel, activity, notices, Contribute knowledge, help, feedback, rating, sharing and the privacy policy. Research notes download as PDF or PowerPoint with the logo watermark. All four products side by side on the home page.' },
  { id:'new-v33', kind:'new', date:'2026-09-30', title:'v33 \u2014 back links and screens',
    text:'Every tool window has a \u2190 Back link. Copy and Save confirm in place. Enlarge opens the chat larger over a dimmed page; Display, Researcher tools, Suggested and Conversations open as a drawer. The home page is split into screens instead of one long scroll; background animations removed.' },
  { id:'new-v32', kind:'new', date:'2026-09-29', title:'v32 \u2014 forgiving search and the Dictionary',
    text:'Roman spellings match Devanagari (jina finds \u091c\u093f\u0928), with Did you mean. Every Kosh term shows the institute\u2019s Hindi and Gujarati description. Notices arrive, with a red dot for new ones. Research notes gain highlighters and Move/Delete under each item. Simplify gives a genuinely short reading.' },
  { id:'new-v31', kind:'new', date:'2026-09-28', title:'v31 \u2014 Research notes, Cite, Answer for, Teach & learn',
    text:'Keep several papers; every saved item carries a stamp naming product, sub-subject and granth; download as Word, PDF, web page, Markdown or text with a Sources list. Cite in APA, MLA, Chicago or the institute\u2019s form. Answer for chooses the field the bridge is written for. Teach & learn adds teacher and student modes.' },
  { id:'v32', kind:'new', date:'2026-10-01', title:'Smarter dictionary search',
    text:'Searching the Dictionary or any product directory now matches Roman spellings against Devanagari (jina finds जिन), and offers "Did you mean" when nothing matches. An optional, on-device search history can be switched on inside the Dictionary.' ,
    title_hi:'बेहतर शब्दकोश खोज', text_hi:'शब्दकोश और हर उत्पाद-सूची में रोमन वर्तनी अब देवनागरी से मेल खाती है (jina से जिन मिलता है), और कुछ न मिलने पर “क्या आपका मतलब” सुझाव दिखते हैं। शब्दकोश में इस डिवाइस पर खोज-इतिहास चालू किया जा सकता है।',
    title_gu:'વધુ સારી શબ્દકોશ શોધ', text_gu:'શબ્દકોશ અને દરેક ઉત્પાદન-સૂચિમાં રોમન જોડણી હવે દેવનાગરી સાથે મેળ ખાય છે (jina થી जिन મળે છે), અને કંઈ ન મળે ત્યારે “શું તમારો અર્થ” સૂચનો દેખાય છે. શબ્દકોશમાં આ ઉપકરણ પર શોધ-ઇતિહાસ ચાલુ કરી શકાય છે.' },
  { id:'word-doc', kind:'new', date:'2026-10-04', title:'Research notes: PDF, Word and PowerPoint',
    text:'Research notes download as PDF, Word (.docx) or PowerPoint, each carrying the Gitarth Ganga mark on every page.' ,
    title_hi:'शोध टिप्पणियाँ: Word डाउनलोड', text_hi:'शोध टिप्पणियाँ PDF, Word और PowerPoint के रूप में डाउनलोड की जा सकती हैं।',
    title_gu:'સંશોધન નોંધો: Word ડાઉનલોડ', text_gu:'સંશોધન નોંધો PDF, Word અને PowerPoint તરીકે ડાઉનલોડ કરી શકાય છે.' },
  { id:'pdf-popup', kind:'issue', date:'2026-10-01', title:'PDF download needs pop-ups allowed',
    text:'Saving research notes as PDF opens the browser\u2019s print dialog in a new window. If nothing appears, allow pop-ups for this site and try again.' ,
    title_hi:'PDF डाउनलोड के लिए पॉप-अप की अनुमति चाहिए', text_hi:'शोध टिप्पणियों को PDF में सहेजने पर ब्राउज़र का प्रिंट संवाद नई विंडो में खुलता है। कुछ न दिखे तो इस साइट के लिए पॉप-अप की अनुमति दें और फिर प्रयास करें।',
    title_gu:'PDF ડાઉનલોડ માટે પૉપ-અપની મંજૂરી જોઈએ', text_gu:'સંશોધન નોંધોને PDFમાં સાચવતાં બ્રાઉઝરનો પ્રિન્ટ સંવાદ નવી વિન્ડોમાં ખૂલે છે. કંઈ ન દેખાય તો આ સાઇટ માટે પૉપ-અપની મંજૂરી આપો અને ફરી પ્રયત્ન કરો.' }
];

var GG_GLOSS = {
  /* Vishay 2 — पापस्थानक */
  'पापस्थानक':'seat (sthānaka) of sin', 'पाप':'sin', 'फल':'fruit, consequence',
  'अदत्तादान':'theft (taking the un-given)', 'अप्रशस्त':'unwholesome, inauspicious', 'प्रशस्त':'wholesome',
  'इच्छा':'desire', 'द्वेष':'aversion', 'राग':'attachment', 'अभ्याख्यान':'false accusation',
  'ऋद्धि':'power, status', 'रस':'taste, flavour', 'साता':'comfort, ease', 'गारव':'pride, conceit (gaurava)', 'गौरव':'pride, conceit',
  'कलह':'quarrel', 'काम':'sensual desire', 'क्रोध':'anger', 'दृष्टि':'view, outlook', 'द्रव्य':'outward (material aspect)', 'भाव':'inward (intentional aspect)',
  'शल्य':'thorn — a hidden, unconfessed fault', 'निदान':'nidāna — craving for a reward of one\u2019s practice', 'परपरिवाद':'speaking ill of others',
  'परिग्रह':'possessiveness', 'पैशुन्य':'backbiting', 'प्राणातिपात':'injury to life', 'मान':'pride', 'माया':'deceit', 'मृषावाद':'falsehood',
  'मायामृषावाद':'deceitful falsehood', 'मैथुन':'unchastity', 'रति':'liking', 'अरति':'disliking', 'रतिअरति':'liking and disliking', 'लोभ':'greed',
  'मिथ्यात्व':'wrong belief', 'स्नेह':'affection',
  /* Vishay 3 — १८००० शीलांग रथ */
  'अढारहजार':'eighteen thousand', 'रथ':'chariot — the Kosh\u2019s mnemonic diagram of the 18,000 components', 'शीलांग':'component of right conduct (śīlāṅga)',
  'अशुभ':'inauspicious', 'शुभ':'auspicious', 'लेश्या':'colouring of the soul (leśyā)', 'त्रिक':'triad, set of three', 'लेश्यात्रिक':'the three soul-colourings',
  'आलोचनांग':'component of confession', 'आलोचना':'confession', 'ईरियावही':'īryāpathikī — the formula for faults incurred in moving about',
  'खामणा':'seeking forgiveness', 'तपांग':'component of austerity', 'तप':'austerity', 'दशविध':'tenfold', 'चक्रवाल':'cycle, round', 'सामाचारी':'rules of daily conduct',
  'धर्म':'dharma', 'निंदा':'self-censure', 'पच्चक्खाण':'vow of renunciation (pratyākhyāna)', 'परिहार':'abandoning', 'संयमांग':'component of restraint', 'संयम':'restraint',
  'संसार':'the round of rebirth', 'परिभ्रमण':'wandering', 'सज्झाय':'scriptural study (svādhyāya)', 'श्रमणधर्म':'the monastic virtues',
  /* Vishay 4 — stored as मरण एवं संलेखना; shown as अनशन (v44.8) */
  'मरण':'death', 'मृत्यु':'death', 'अंतःशल्य':'with a hidden fault left unconfessed', 'अंतक्रिया':'the final act — liberation at death', 'अंतिम':'final', 'आराधना':'religious practice',
  'अकाम':'without desire for it (involuntary)', 'सकाम':'willingly, with purpose', 'अकाल':'untimely', 'अवधि':'for a fixed term', 'असमाधि':'without equanimity', 'समाधि':'with equanimity',
  'आत्यंतिक':'ultimate, final', 'आवीचि':'moment to moment', 'इंगिनी':'iṅginī — fast within a fixed space, self-tended', 'अनशन':'fasting', 'इत्वर':'temporary, time-bound', 'कथिक':'for a stated term',
  'इहलोक':'this world', 'परलोक':'the next world', 'आशंसा':'longing, expectation', 'अतिचार':'transgression of a vow', 'कामभोग':'sensual enjoyment', 'जीवित':'living on', 'केवली':'of the omniscient',
  'गृध्रपृष्ठ':'"vulture\u2019s back" — exposing the body to be eaten', 'छद्मस्थ':'of one not yet omniscient', 'तद्भव':'in this very birth', 'संलेखना':'sallekhanā — the vowed thinning of body and passions',
  'निरागार':'without exceptions', 'सागार':'with stated exceptions', 'निर्यापक':'the monk who guides one through the final fast', 'निर्यामणा':'guiding through the final fast',
  'पंडित':'wise, of the wise', 'बाल':'ignorant, of the unwise', 'पादपोपगमन':'pādapopagamana — lying motionless like a fallen tree', 'भक्तपरिज्ञा':'bhakta-parijñā — fast with knowledge of food renounced',
  'मित्रानुराग':'attachment to friends', 'यावत्कथिक':'for life', 'वलन्':'turning away (from a vow taken)', 'वशार्त':'in the grip of distress', 'वैहायस':'by hanging', 'व्रत':'vow',
  'मारणांतिकी':'at the end of life', 'सुखानुबंध':'clinging to pleasures', 'मिथ्यात्वशल्य':'the thorn of wrong belief', 'निदानशल्य':'the thorn of nidāna', 'मायाशल्य':'the thorn of deceit'
};
