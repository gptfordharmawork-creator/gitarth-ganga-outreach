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
  { id:'new-v44.19', kind:'new', date:'2026-12-30', title:"v44.19 — helplines for a person in distress",
    text:"If a question on the Ask page sounds like it comes from someone in distress or danger, the page shows helpline numbers first, before any passage. The check runs on your own device.",
    title_hi:"v44.19 — कष्ट में पड़े व्यक्ति के लिए हेल्पलाइन", text_hi:"यदि प्रश्न पृष्ठ पर कोई प्रश्न ऐसा लगे कि लिखने वाला कष्ट या ख़तरे में है, तो पृष्ठ किसी भी पाठ से पहले हेल्पलाइन नंबर दिखाता है। यह जाँच आपके अपने उपकरण पर होती है।",
    title_gu:"v44.19 — મુશ્કેલીમાં હોય તેવી વ્યક્તિ માટે હેલ્પલાઇન", text_gu:"જો પ્રશ્ન પેજ પર કોઈ પ્રશ્ન એવો લાગે કે લખનાર મુશ્કેલી કે જોખમમાં છે, તો પેજ કોઈ પણ પાઠ પહેલાં હેલ્પલાઇન નંબર બતાવે છે. આ તપાસ તમારા પોતાના ઉપકરણ પર થાય છે." },
  /* v44.18 (30 Dec 2026): the search joins many lists with learned weights. Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.18', kind:'new', date:'2026-12-30', title:"v44.18 — everyday questions find their sub-subject far more often",
    text:"Ask now compares your question with everyday questions and with the plain meaning of every passage, and reads Gujarati, Devanagari and English letters alike. These only help to find the place: every answer and every quotation still comes from the Kosh's own text.",
    title_hi:"v44.18 — रोज़ की भाषा के प्रश्न अब अपना उपविषय कहीं अधिक बार पाते हैं", text_hi:"अब आपका प्रश्न रोज़मर्रा के प्रश्नों से और हर संदर्भ के सरल अर्थ से मिलाया जाता है, और गुजराती, देवनागरी तथा अंग्रेज़ी अक्षर एक समान पढ़े जाते हैं। इनसे केवल स्थान खोजा जाता है: हर उत्तर और हर उद्धरण अब भी कोश के अपने पाठ से ही आता है।",
    title_gu:"v44.18 — રોજિંદી ભાષાના પ્રશ્નો હવે પોતાનો પેટાવિષય ઘણી વધુ વાર શોધે છે", text_gu:"હવે તમારો પ્રશ્ન રોજિંદા પ્રશ્નો સાથે અને દરેક સંદર્ભના સરળ અર્થ સાથે સરખાવાય છે, અને ગુજરાતી, દેવનાગરી તથા અંગ્રેજી અક્ષરો સરખી રીતે વંચાય છે. આનાથી માત્ર સ્થાન શોધાય છે: દરેક જવાબ અને દરેક અવતરણ હજી પણ કોશના પોતાના લખાણમાંથી જ આવે છે." },
  /* v44.17 (30 Dec 2026): Aagam Kalanidhan on the Ask page. Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.17', kind:'new', date:'2026-12-30', title:"v44.17 — Aagam Kalanidhan on the Ask page (draft text)",
    text:"When a question is answered in Aagam Kalanidhan, Volume 1, Ask now shows that answer in a separate box under the Kosh's own, with links to the pages. The book's text here is a draft and is not proofread, so compare every quotation with the printed page.",
    title_hi:"v44.17 — पूछने के पृष्ठ पर आगम कलानिधान (प्रारूप पाठ)", text_hi:"जब किसी प्रश्न का उत्तर आगम कलानिधान, भाग 1 में मिलता है, तो वह उत्तर कोश के उत्तर के नीचे एक अलग खाने में, पृष्ठों के लिंक के साथ दिखता है। पुस्तक का यह पाठ प्रारूप है और प्रूफ़ नहीं जाँचा गया है, इसलिए हर उद्धरण को छपे पृष्ठ से मिलाएँ।",
    title_gu:"v44.17 — પૂછવાના પેજ પર આગમ કલાનિધાન (મુસદ્દો લખાણ)", text_gu:"જ્યારે કોઈ પ્રશ્નનો જવાબ આગમ કલાનિધાન, ભાગ 1માં મળે છે, ત્યારે તે જવાબ કોશના જવાબની નીચે અલગ ખાનામાં, પાનાંની લિંક સાથે દેખાય છે. પુસ્તકનું આ લખાણ મુસદ્દો છે અને પ્રૂફ તપાસ્યું નથી, તેથી દરેક અવતરણ છાપેલા પાના સાથે મેળવો." },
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
  /* v44.6 (23 Nov 2026): Aagam Kalanidhan Volume 1 as draft text. Hindi and Gujarati are DRAFTS pending the institute's review */
  { id:'new-v44.6', kind:'new', date:'2026-11-23', title:"v44.6 — Aagam Kalanidhan Volume 1 (draft text)",
    text:"The Aagam Kalanidhan page now has a reader for Volume 1: its twelve books and the Flow Chart, page by page in the order of the printed book. The text was read by machine from the printed pages and checked twice; it has not yet been proofread by the institute, so it is marked as draft. It cannot be searched or asked about, and pages with private details are not shown.",
    title_hi:"v44.6 — आगम कलानिधान खंड 1 (प्रारूप पाठ)", text_hi:"आगम कलानिधान के पृष्ठ पर अब खंड 1 पढ़ने की सुविधा है: उसके बारह ग्रंथ और फ्लो चार्ट, मुद्रित ग्रंथ के क्रम में पृष्ठ-दर-पृष्ठ। पाठ मुद्रित पृष्ठों से मशीन द्वारा पढ़ा गया और दो बार जाँचा गया है; संस्थान ने अभी इसका प्रूफ़-संशोधन नहीं किया है, इसलिए इसे प्रारूप कहा गया है। इसे न खोजा जा सकता है, न इसके बारे में पूछा जा सकता है, और निजी विवरण वाले पृष्ठ नहीं दिखाए जाते।",
    title_gu:"v44.6 — આગમ કલાનિધાન ખંડ 1 (મુસદ્દા પાઠ)", text_gu:"આગમ કલાનિધાનના પૃષ્ઠ પર હવે ખંડ 1 વાંચવાની સુવિધા છે: તેના બાર ગ્રંથો અને ફ્લો ચાર્ટ, મુદ્રિત ગ્રંથના ક્રમમાં પૃષ્ઠ-દર-પૃષ્ઠ. પાઠ મુદ્રિત પૃષ્ઠોમાંથી મશીન દ્વારા વાંચીને બે વાર ચકાસાયો છે; સંસ્થાએ હજી તેનું પ્રૂફ-સંશોધન કર્યું નથી, તેથી તેને મુસદ્દો કહ્યો છે. તેને શોધી શકાતું નથી કે તેના વિશે પૂછી શકાતું નથી, અને ખાનગી વિગતોવાળાં પૃષ્ઠો બતાવાતાં નથી." },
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
    text:'A language switch in the top bar and in Settings; notices and AI answers follow it (Hindi and Gujarati interface text is a draft under the institute\u2019s review). My account reordered with Help & support last; Manage account inside Settings. The \u0915\u094b\u0936 ball holds still with its ring text circling. Go to the products fixed.' },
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
