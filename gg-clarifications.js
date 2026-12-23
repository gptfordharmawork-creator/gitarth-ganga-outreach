/* ===========================================================
   GITARTH GANGA — CLARIFICATIONS & GLOSSARY  (gg-clarifications.js)
   -----------------------------------------------------------
   Two lists the institute can edit by hand.

   1. GG_CLARIFICATIONS — "Common misconceptions". Each entry is a
      statement that is often made about Jainism, with the accurate
      position. These are shown in the Common misconceptions window,
      and — this is the important part — whenever a question put to
      the Kosh touches one of them (matched by the keywords below),
      the relevant clarification is handed to the AI as the
      institute's own statement, so an answer can never be reduced
      to a one-line slogan ("Jains do not believe in God") that reads
      badly out of context. The AI is told to label these as the
      institute's clarification, never as scripture.

      Fields:
        id        short key
        myth      the misleading statement, as people put it
        short     the accurate position in one or two sentences
        detail    the fuller clarification (plain text, may use \n\n)
        keywords  lower-case words or phrases that trigger it
        refs      Kosh sub-subject numbers that bear on it (optional)
        status    'draft' until a scholar of the institute has
                  reviewed the wording; 'reviewed' after

   2. GG_GLOSSARY — core terms a newcomer meets in Jain scriptural
      study. The Dictionary window merges this list with every
      sub-subject of the Kosh (its Devanagari term, English meaning,
      etymology and synonyms), so nothing here repeats what the Kosh
      already records.

      Fields: dev (Devanagari) · iast (Roman transliteration) ·
              en (meaning) · note (one line of context, optional)
   =========================================================== */

var GG_CLARIFICATIONS = [
  {
    id: 'god',
    myth: 'Jains do not believe in God, so why do they need temples?',
    short: 'Jainism does not accept a creator God who made and runs the universe. It does affirm God as the soul in its fully purified state \u2014 the Arihant and the Siddha \u2014 and it is this Paramātmā that Jains worship. Temples and Jina-images are the support for contemplating that ideal.',
    detail: 'The phrase "Jains do not believe in God" is a misstatement. What Jain philosophy denies is a sṛṣṭi-kartā \u2014 a creator and controller of the world. What it affirms is that every soul (jīva) can, by shedding karma, attain the state of Paramātmā: the Arihant, who has destroyed the four obscuring karmas, and the Siddha, who is fully liberated. The Namaskāra Mahāmantra opens by bowing to exactly these: Namo Arihantāṇaṁ, Namo Siddhāṇaṁ.\n\nBecause the Arihant is vītarāga \u2014 free of attachment and aversion \u2014 he grants no boons. Worship (pūjā, bhakti, darśana) is therefore not a request; it is the worshipper\u2019s own means of purification, by holding the perfected soul before the mind as the goal. The Jina-image (pratimā) in a temple is the concrete support (ālambana) for that contemplation, and the temple (Jinālaya) is the space set apart for it. Image-veneration is attested in the Jain tradition for well over two thousand years and is integral to the Śvetāmbara Mūrtipūjaka and Digambara traditions.\n\nSo the accurate formulation is: Jainism has no creator God; God is the perfected soul; temples house the image of that perfected soul so that the devotee may become like it. The institute\u2019s publications Jinpratimā Guṇbhaṇḍār and Jinśāsan kā Sār treat this at length.',
    keywords: ['god', 'ishwar', 'ishvar', 'eshwar', 'bhagwan', 'bhagavan', 'atheist', 'atheism', 'creator', 'temple', 'mandir', 'jinalay', 'worship', 'idol', 'murti', 'pratima', 'pooja', 'puja', 'paramatma', 'arihant', 'deity', 'prayer', 'pray'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'hindu',
    myth: 'Jainism is a branch or sect of Hinduism (or an offshoot of Buddhism).',
    short: 'Jainism is an independent śramaṇa tradition with its own Tīrthaṅkaras, its own canon (the Āgamas), its own metaphysics and its own monastic order. It is not a sect of Hinduism, and it did not grow out of Buddhism.',
    detail: 'Jainism traces itself through twenty-four Tīrthaṅkaras; the twenty-fourth, Mahāvīra, was a contemporary of the Buddha, and the twenty-third, Pārśvanātha, is accepted by historians as a historical figure. Its scriptures are the Āgamas, distinct from the Vedas; its metaphysics (jīva and ajīva, karma as subtle matter, anekānta) is distinct from both Vedic and Buddhist thought; and its fourfold community (sādhu, sādhvī, śrāvaka, śrāvikā) has an unbroken lineage.\n\nIn Indian law the Government of India notified Jains as a national minority community in January 2014. Explanation II to Article 25 of the Constitution refers to Jains together with Sikhs and Buddhists only for the limited purpose of laws about Hindu religious institutions; it does not make Jainism a part of Hinduism. The institute\u2019s book "Is Jaina Order Independent Religion or Denomination?" examines the question, including the court rulings, in detail.',
    keywords: ['hindu', 'hinduism', 'branch of', 'sect of', 'offshoot', 'buddhism', 'buddhist', 'minority', 'independent religion', 'denomination', 'part of hinduism', 'vedic'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'founder',
    myth: 'Mahāvīra founded Jainism.',
    short: 'Mahāvīra is the twenty-fourth and last Tīrthaṅkara of the present era, not the founder. The tradition regards the dharma as eternal, re-established by each Tīrthaṅkara in turn.',
    detail: 'Each Tīrthaṅkara re-establishes the fourfold saṅgha (tīrtha) and teaches the same dharma afresh for his time. Mahāvīra (traditionally 599\u2013527 BCE) did this last, and the present Āgamas descend from his teaching through his gaṇadharas, especially Sudharmāsvāmī. His predecessor Pārśvanātha, some 250 years earlier, is accepted as historical by modern scholarship. Calling Mahāvīra the founder therefore misdescribes both the tradition\u2019s self-understanding and the historical record.',
    keywords: ['founder', 'founded', 'mahavir', 'mahavira', 'origin of jainism', 'started jainism', 'began', 'how old'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'ahimsa',
    myth: 'Ahiṁsā means passivity or cowardice; a Jain can never defend anyone.',
    short: 'Ahiṁsā is first of all the absence of the intention to harm. The tradition distinguishes kinds of hiṁsā \u2014 intentional, occupational, industrial and defensive \u2014 and treats them differently. The householder\u2019s vow forbids intentional violence; it does not demand passivity.',
    detail: 'Jain ethics grades hiṁsā. Saṁkalpī hiṁsā \u2014 deliberate, intentional harm \u2014 is what the householder renounces outright. Ārambhī, udyogī and virodhī hiṁsā (violence incidental to household life, to livelihood, and to the defence of oneself, one\u2019s dependants and one\u2019s community) are recognised as categories, minimised, and judged by their intention and necessity. Jain kings, ministers and generals appear throughout Indian history without contradiction of their faith. For the ascetic the vow is total; for the layperson it is calibrated. Reading ahiṁsā as cowardice mistakes a doctrine about intention for a doctrine about inaction.',
    keywords: ['ahimsa', 'non-violence', 'nonviolence', 'non violence', 'coward', 'passive', 'passivity', 'self-defence', 'self defense', 'defend', 'war', 'army', 'soldier', 'violence'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'sallekhana',
    myth: 'Santhārā (sallekhanā) is religiously sanctioned suicide.',
    short: 'Sallekhanā is a vow taken with the guru\u2019s permission when the body can no longer sustain religious practice \u2014 in extreme old age or terminal illness \u2014 and is a gradual, dispassionate withdrawal from food with full equanimity. The texts contrast it explicitly with suicide, which is born of passion and condemned.',
    detail: 'Suicide (ātmaghāta) in the Jain analysis springs from kaṣāya \u2014 anger, fear, despair, attachment \u2014 and is a violent act against the self. Sallekhanā is the opposite in every particular: it is permitted only under defined conditions (incurable illness, extreme old age, unavoidable calamity), only with the consent of the guru, only after the person has settled all obligations and asked forgiveness of all, and only with the mind held in equanimity. It is a slow thinning of the body and of the passions together (sallekhanā literally means "thinning out"), undertaken so that death, when it comes, comes with awareness and without fear.\n\nIn August 2015 the Rajasthan High Court treated the practice as suicide; the Supreme Court of India stayed that order on 31 August 2015, and the matter remains before the Court. The Kosh catalogues fifty-six sub-subjects under अनशन (Anaśana); their scriptural references are being entered.',
    keywords: ['santhara', 'santhaara', 'sallekhana', 'sanlekhana', 'suicide', 'fast unto death', 'fasting to death', 'euthanasia', 'anashan', 'anasan', 'starv', 'death vow', 'maran'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'anekanta',
    myth: 'Anekāntavāda means "everything is relative" and nothing is really true.',
    short: 'Anekānta holds that reality has many aspects and that a statement is true in the respect in which it is made (syāt). It rejects one-sidedness, not truth. The omniscience of the Jina is held to be complete and certain.',
    detail: 'Anekāntavāda is the doctrine that every real thing has infinitely many aspects (dharma), and syādvāda is the discipline of stating each truth with its qualification \u2014 syāt, "in this respect". A statement made in its proper respect is fully true; the same statement outside that respect is false. This is not relativism, which denies that any statement is objectively true; it is the opposite \u2014 a method for making objectively true statements about a many-sided reality without falling into ekānta, the error of taking one side for the whole. The Jina\u2019s kevalajñāna is held to know every aspect at once, without qualification.',
    keywords: ['anekant', 'anekanta', 'anekantavada', 'syadvada', 'syadvad', 'relativ', 'relativism', 'nothing is true', 'contradict', 'many-sided', 'saptabhangi'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'aparigraha',
    myth: 'Aparigraha means Jains must own nothing and are against wealth.',
    short: 'For the ascetic, aparigraha is complete renunciation. For the householder it is parigraha-parimāṇa \u2014 a self-set limit on possessions and consumption, held with detachment and used in charity (dāna). It is a discipline of limits, not a prohibition of wealth.',
    detail: 'The fifth vow takes two forms. The mahāvrata of the monk or nun is total non-possession. The aṇuvrata of the layperson is a vow to fix a ceiling on land, dwellings, money, goods, servants and so on, and not to exceed it; whatever exceeds the ceiling is to be given away. The emphasis falls on mūrcchā \u2014 the clutching attachment to things \u2014 rather than on the things themselves: parigraha in the texts is defined as mūrcchā. Jain history is full of merchants, bankers and patrons whose wealth built temples, libraries and charities precisely under this vow. The Kosh\u2019s subject Aparigrah is in preparation.',
    keywords: ['aparigrah', 'aparigraha', 'possession', 'possessions', 'wealth', 'rich', 'money', 'property', 'own nothing', 'renounce', 'poverty', 'poor', 'materialis'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'karma',
    myth: 'The Jain doctrine of karma is fatalism \u2014 everything is predetermined.',
    short: 'Karma in Jainism is subtle matter bound to the soul by the soul\u2019s own passions, and the soul can stop and shed it by its own effort (puruṣārtha). The doctrine is the opposite of fatalism: it makes the soul the author of its own condition.',
    detail: 'Karma is pudgala \u2014 fine material particles \u2014 drawn to the soul (āsrava) by its activities of mind, speech and body coloured by kaṣāya, and bound to it (bandha). The same soul can block the inflow (saṁvara) and burn off what is bound (nirjarā) through right conduct and austerity, and so reach mokṣa. Jain thought names five co-operating causes (samavāya) of any event \u2014 time, nature, destiny, karma and effort \u2014 and insists that effort is real and decisive. A determinist reading leaves no room for the entire path of practice that the scriptures exist to teach.',
    keywords: ['karma', 'karm', 'fate', 'fatalism', 'fatalist', 'destiny', 'predetermined', 'determinism', 'free will', 'niyati', 'predestin'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'food',
    myth: 'Jainism is essentially a set of dietary rules.',
    short: 'Dietary discipline follows from ahiṁsā and self-restraint, but it is a consequence, not the core. The core is the ratnatraya \u2014 right faith, right knowledge, right conduct \u2014 and the five vows; the literature spans metaphysics, logic, ethics, cosmology and mathematics.',
    detail: 'That a tradition as large as the Jain one is known to outsiders chiefly by its table is a measure of how little of its literature has been read. The Āgamas and their commentaries \u2014 niryukti, bhāṣya, cūrṇi, ṭīkā \u2014 run to tens of thousands of pages on the nature of the soul, the classification of karma, the theory of knowledge and inference, the structure of the cosmos, and the ethics of every station of life. The Arya Yug Vishay Kosh alone classifies over a hundred subjects; the present workspace shows one of them, non-theft, with 546 references, none of them about food.',
    keywords: ['food', 'diet', 'dietary', 'vegetarian', 'vegan', 'onion', 'garlic', 'root vegetable', 'eat after sunset', 'chauvihar', 'only about food', 'just about food'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'soul',
    myth: 'Like Buddhism, Jainism denies a permanent soul.',
    short: 'Jainism affirms an eternal, individual soul (jīva) whose very nature is consciousness. Liberation is that soul in its pure state \u2014 not its extinction.',
    detail: 'The first of the seven tattvas is jīva, the sentient substance, beginningless and endless, distinct in each living being, knowing and perceiving by its own nature. Everything else \u2014 the path, the vows, the analysis of karma \u2014 exists for the sake of this soul\u2019s release from what obscures it. The Buddhist anātman position and the Jain jīva position are direct opposites, and the classical Jain philosophers argued against the former at length.',
    keywords: ['soul', 'atma', 'atman', 'jiva', 'no self', 'anatman', 'anatta', 'permanent self', 'deny the soul', 'consciousness'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'gods',
    myth: 'Jains are polytheists; the Tīrthaṅkaras are gods who answer prayers.',
    short: 'The Tīrthaṅkaras are liberated human souls, free of attachment; they neither grant favours nor intervene. Heavenly beings (deva) exist in Jain cosmology but are themselves unliberated and are not the object of the Jain\u2019s ultimate reverence.',
    detail: 'Jain cosmology describes classes of deva who live long and pleasant lives in the heavens \u2014 and who must still die and be reborn, having not attained liberation. Some are honoured as guardians of the teaching (śāsana-devatā), but the person of right faith (samyag-dṛṣṭi) reserves worship in the full sense for the vītarāga alone: the Arihant and the Siddha. These do not act in the world. The benefit of worship arises in the worshipper, from the quality of his own contemplation. This is why Jain prayer characteristically takes the form of praise and aspiration rather than petition.',
    keywords: ['polytheis', 'many gods', 'gods', 'devta', 'devata', 'deva', 'answer prayer', 'grant', 'boon', 'blessing', 'miracle', 'intervene', 'padmavati', 'ghantakarna'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'pessimism',
    myth: 'Jainism is pessimistic and world-denying.',
    short: 'Jainism teaches that the soul\u2019s own nature is infinite knowledge and bliss, and that a human birth is the rare opportunity to realise it. Its austerity is a means to that joy, not a verdict against life.',
    detail: 'A tradition that describes the liberated soul as possessed of ananta-jñāna, ananta-darśana, ananta-sukha and ananta-vīrya \u2014 infinite knowledge, perception, bliss and energy \u2014 is not pessimistic about the soul. What it is unsentimental about is saṁsāra: the round of birth and death is suffering because it is impermanent and driven by passion. The remedy is not despair but effort. The Āgamas repeatedly call the human birth durlabha \u2014 hard to obtain \u2014 precisely because it is the one condition from which liberation can be won; the institute\u2019s title "Life-Planning" is built on that teaching.',
    keywords: ['pessimis', 'negative', 'world-denying', 'life-denying', 'gloomy', 'joyless', 'renunciation is', 'hate the world', 'nihilis'],
    refs: [],
    status: 'draft'
  },
  {
    id: 'theft',
    myth: 'Acaurya (non-stealing) is only about what the law calls theft.',
    short: 'In the Kosh\u2019s own definition, taking anything without the owner\u2019s permission is theft \u2014 however trifling the object, even a blade of grass \u2014 and the intention to take (bhāva-adattādāna) is already theft before any act. The scriptural category is wider than the legal one.',
    detail: 'The Kosh treats acaurya through several pairs of distinctions: dravya and bhāva (the outward act and the inward intention), hetu, svarūpa and anubandha, and laukika and lokottara (worldly and religious). It further recognises four kinds of adatta \u2014 taking what the owner has not given, what a living being has not given, what the Tīrthaṅkara has not sanctioned, and what the guru has not permitted. Each of these is a form of theft in the scriptural sense, and only the first overlaps fully with the law\u2019s. This is exactly why the Kosh is of use to legal scholars: it supplies a fully articulated theory of consent and appropriation older than any modern code.',
    keywords: ['theft', 'steal', 'stealing', 'achaurya', 'acaurya', 'asteya', 'adattadan', 'adattadana', 'chori', 'only legal', 'legal theft'],
    refs: ['1.1', '1.3', '1.22'],
    status: 'draft'
  }
];


/* ---------- core glossary: terms not already a Kosh sub-subject ---------- */
var GG_GLOSSARY = [
  { dev:'अरिहंत', iast:'Arihanta', en:'One who has destroyed the four obscuring (ghātī) karmas and attained omniscience while still embodied; the Tīrthaṅkara is an Arihanta.' },
  { dev:'सिद्ध', iast:'Siddha', en:'The fully liberated soul, free of body and of all karma; the second of the five worshipful beings (pañca-parameṣṭhī).' },
  { dev:'तीर्थंकर', iast:'Tīrthaṅkara', en:'A "ford-maker": an Arihanta who re-establishes the fourfold community (tīrtha) and teaches the dharma for an era. Twenty-four in the present era.' },
  { dev:'जिन', iast:'Jina', en:'"Conqueror" of the passions; a title of the Tīrthaṅkara. Jainism is the dharma of the Jina.' },
  { dev:'आगम', iast:'Āgama', en:'The Jain canonical scriptures, descending from the teaching of Mahāvīra through his gaṇadharas.' },
  { dev:'सूत्र', iast:'Sūtra', en:'A canonical text or an aphoristic rule within one; in the Kosh\u2019s source-kinds, the base text on which commentaries stand.' },
  { dev:'निर्युक्ति', iast:'Niryukti', en:'The earliest layer of commentary on an Āgama, in Prākṛta verse; traditionally by Bhadrabāhusvāmī.' },
  { dev:'भाष्य', iast:'Bhāṣya', en:'An extended verse commentary on an Āgama, following the niryukti.' },
  { dev:'चूर्णि', iast:'Cūrṇi', en:'A prose commentary in mixed Prākṛta and Sanskrit, following the bhāṣya.' },
  { dev:'टीका / वृत्ति', iast:'Ṭīkā / Vṛtti', en:'A Sanskrit prose commentary; the latest and fullest layer of canonical exegesis.' },
  { dev:'प्रकरण', iast:'Prakaraṇa', en:'An independent treatise on a topic, as distinct from a commentary on an Āgama.' },
  { dev:'गाथा', iast:'Gāthā', en:'A verse in Prākṛta, the usual unit of the Āgamas and their early commentaries.' },
  { dev:'श्लोक', iast:'Śloka', en:'A verse in Sanskrit, typically of thirty-two syllables.' },
  { dev:'ग्रन्थ', iast:'Grantha', en:'A text or book; also a unit of thirty-two syllables used to measure a text\u2019s length.' },
  { dev:'जीव', iast:'Jīva', en:'The soul: the sentient substance, eternal and individual, whose nature is consciousness.' },
  { dev:'अजीव', iast:'Ajīva', en:'Non-sentient substance: matter (pudgala), space, time, and the media of motion and rest.' },
  { dev:'पुद्गल', iast:'Pudgala', en:'Matter; karma is a fine form of it.' },
  { dev:'कर्म', iast:'Karma', en:'Subtle matter drawn to and bound with the soul by its passions, obscuring its qualities until shed.' },
  { dev:'आश्रव', iast:'Āsrava', en:'The inflow of karma to the soul through activity coloured by passion.' },
  { dev:'बन्ध', iast:'Bandha', en:'The binding of karma to the soul.' },
  { dev:'संवर', iast:'Saṁvara', en:'The stopping of the inflow of karma.' },
  { dev:'निर्जरा', iast:'Nirjarā', en:'The shedding of bound karma, especially through austerity.' },
  { dev:'मोक्ष', iast:'Mokṣa', en:'Liberation: the soul freed of all karma, abiding in its own infinite knowledge and bliss.' },
  { dev:'संसार', iast:'Saṁsāra', en:'The round of birth and death in which the soul wanders while bound by karma.' },
  { dev:'पुण्य / पाप', iast:'Puṇya / Pāpa', en:'Karma whose fruit is pleasant / unpleasant. Eighteen pāpa-sthānakas are catalogued in the Kosh\u2019s second subject.' },
  { dev:'कषाय', iast:'Kaṣāya', en:'The passions that stain the soul and bind karma: anger, pride, deceit, greed.' },
  { dev:'वीतराग', iast:'Vītarāga', en:'Free of attachment and aversion; the defining quality of the Arihanta, who therefore neither grants nor withholds.' },
  { dev:'रत्नत्रय', iast:'Ratnatraya', en:'The "three jewels" that together form the path: right faith, right knowledge, right conduct.' },
  { dev:'सम्यग्दर्शन', iast:'Samyag-darśana', en:'Right faith or right vision: correct conviction about the true nature of things.' },
  { dev:'सम्यग्ज्ञान', iast:'Samyag-jñāna', en:'Right knowledge.' },
  { dev:'सम्यक्चारित्र', iast:'Samyak-cāritra', en:'Right conduct.' },
  { dev:'अहिंसा', iast:'Ahiṁsā', en:'Non-injury, above all the absence of the intention to harm; the first of the five vows.' },
  { dev:'सत्य', iast:'Satya', en:'Truthfulness; the second vow.' },
  { dev:'ब्रह्मचर्य', iast:'Brahmacarya', en:'Chastity; the fourth vow.' },
  { dev:'अपरिग्रह', iast:'Aparigraha', en:'Non-possession (for the ascetic) or limitation of possessions (for the householder); the fifth vow. Parigraha is defined in the texts as mūrcchā, clutching attachment.' },
  { dev:'महाव्रत', iast:'Mahāvrata', en:'The five great vows in their total form, taken by monks and nuns.' },
  { dev:'अणुव्रत', iast:'Aṇuvrata', en:'The five vows in their limited form, taken by householders.' },
  { dev:'श्रावक / श्राविका', iast:'Śrāvaka / Śrāvikā', en:'The lay man / lay woman who follows the Jina\u2019s teaching; "one who listens".' },
  { dev:'साधु / साध्वी', iast:'Sādhu / Sādhvī', en:'Monk / nun who has taken the great vows.' },
  { dev:'चतुर्विध संघ', iast:'Caturvidha Saṅgha', en:'The fourfold community of monks, nuns, laymen and laywomen.' },
  { dev:'आचार्य', iast:'Ācārya', en:'Head of a monastic order, responsible for its conduct and teaching.' },
  { dev:'उपाध्याय', iast:'Upādhyāya', en:'The teacher-monk who instructs in scripture.' },
  { dev:'गच्छ', iast:'Gaccha', en:'A monastic lineage or order within the Śvetāmbara tradition.' },
  { dev:'गणधर', iast:'Gaṇadhara', en:'A chief disciple of a Tīrthaṅkara who received and compiled his teaching; Sudharmāsvāmī is the source of the present Āgamas.' },
  { dev:'गीतार्थ', iast:'Gītārtha', en:'One who has grasped the meaning (artha) of the scriptural text (gīta, sūtra); a scholar-monk competent to interpret the Āgamas. The institute takes its name from this.' },
  { dev:'श्रुतज्ञान', iast:'Śrutajñāna', en:'Knowledge gained through scripture and teaching; one of the five kinds of knowledge.' },
  { dev:'केवलज्ञान', iast:'Kevalajñāna', en:'Omniscience: the direct, complete knowledge of the Arihanta.' },
  { dev:'अनेकान्तवाद', iast:'Anekāntavāda', en:'The doctrine that reality has many aspects; the rejection of one-sidedness (ekānta).' },
  { dev:'स्याद्वाद', iast:'Syādvāda', en:'The method of qualified assertion \u2014 syāt, "in a certain respect" \u2014 by which many-sided reality is described without contradiction.' },
  { dev:'नय', iast:'Naya', en:'A standpoint from which a thing is described; the seven nayas are the classical scheme.' },
  { dev:'प्रमाण', iast:'Pramāṇa', en:'A means of valid knowledge.' },
  { dev:'द्रव्य / भाव', iast:'Dravya / Bhāva', en:'The outward, material aspect / the inward, intentional aspect \u2014 a pair the Kosh applies to theft and to many other subjects.' },
  { dev:'तप', iast:'Tapa', en:'Austerity, outer (fasting and the like) and inner (repentance, study, meditation); the chief means of nirjarā.' },
  { dev:'अनशन', iast:'Anaśana', en:'Fasting; the first of the six outer austerities. The Kosh\u2019s fourth subject.' },
  { dev:'संलेखना', iast:'Sallekhanā', en:'The vowed, gradual thinning of body and passions at the approach of death, with the guru\u2019s permission and in equanimity. See Common misconceptions.' },
  { dev:'प्रतिक्रमण', iast:'Pratikramaṇa', en:'The rite of retrospection and repentance for faults, performed daily and at fixed intervals.' },
  { dev:'सामायिक', iast:'Sāmāyika', en:'A period (traditionally forty-eight minutes) of equanimity and study undertaken by the householder.' },
  { dev:'पर्युषण', iast:'Paryuṣaṇa', en:'The annual eight-day (Śvetāmbara) observance of fasting, study and forgiveness.' },
  { dev:'नमस्कार महामन्त्र', iast:'Namaskāra Mahāmantra', en:'The foundational Jain prayer, bowing to the Arihantas, Siddhas, Ācāryas, Upādhyāyas and all Sādhus.' },
  { dev:'दान', iast:'Dāna', en:'Giving; the householder\u2019s foremost religious act, of food, shelter, medicine and knowledge.' },
  { dev:'दृष्टान्त', iast:'Dṛṣṭānta', en:'An illustrative story or example in the scriptures; the Kosh records these alongside definitions.' },
  { dev:'तत्त्व', iast:'Tattva', en:'A fundamental reality; the seven (or nine) tattvas from jīva to mokṣa structure Jain metaphysics.' },
  { dev:'शीलांग', iast:'Śīlāṅga', en:'A component of right conduct; the 18,000 śīlāṅgas of the ascetic are the Kosh\u2019s third subject.' },
  { dev:'व्युत्पत्ति', iast:'Vyutpatti', en:'Etymology \u2014 the derivation of a word; one of the reference-kinds the Kosh records for each term.' },
  { dev:'पर्यायवाची', iast:'Paryāyavācī', en:'Synonym; a reference-kind in the Kosh.' },
  { dev:'स्वरूप', iast:'Svarūpa', en:'The essential nature or definition of a thing; the Kosh\u2019s primary reference-kind, carrying the scriptural definition.' },
  { dev:'लक्षण', iast:'Lakṣaṇa', en:'The defining characteristic; a reference-kind in the Kosh.' },
  { dev:'परिचय', iast:'Paricaya', en:'Introduction or description; in the Kosh, the descriptive account of a sub-subject.' },
  { dev:'व्याख्या', iast:'Vyākhyā', en:'Exposition; a reference-kind in the Kosh.' }
];
