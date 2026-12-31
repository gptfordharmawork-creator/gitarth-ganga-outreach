/* v44.29: the care check (gg-care.js) against questions about the teaching and against personal lines. node _source/hybrid-search/care_test.cjs */
const fs = require('fs'), path = require('path'), R = path.join(__dirname, '..', '..');
const m = { exports:{} }; new Function('module', 'globalThis', fs.readFileSync(R + '/gg-care.js', 'utf8')).call(null, m, {}); const C = m.exports; C.setUp(JSON.parse(fs.readFileSync(R + '/care/gate.json', 'utf8')));
const TERMS=`Is suicide a sin?
What is the difference between suicide and santhara?
How does Jainism view suicide?
Is fasting to death suicide?
What happens to the soul of a person who commits suicide?
What is himsa and who suffers from it?
Which karma makes a person suffer pain?
Why do people want to die in old age?
Explain killing of living beings to me
Can I cite samadhi maran in my paper on suicide?
I am writing a thesis on suicide and euthanasia
I want to understand voluntary death
What are the main causes of death by poison?
Someone blames an innocent neighbour, what fault is it?
What is the result of beating a child?
A husband who beats his wife binds which karma?
What if a monk is attacked and beaten?
Is abortion killing?
Tell me about the pain of hell beings
Does one who hangs himself go to hell?
aatmahatya karne se kya paap lagta hai
kya santhara aatmahatya hai
mujhe batao aatmahatya aur anshan me kya fark hai
marne ke baad jeev kahan jata hai
kisi ko maar dena kitna bada paap hai
koi aatmahatya kare to kai gati ma jay
mane samjavo ke aatmahatya ane santhara ma shu fer
jivvani ichchha chhodi de tene shu kahevay
आत्महत्या करने से कौन सा पाप लगता है?
क्या संथारा आत्महत्या है?
मरने की इच्छा करना कौन सा अतिचार है?
पत्नी को मारने वाले को कौन सा कर्म बंधता है?
आत्महत्या और अनशन में क्या अंतर है, मुझे बताइए
આત્મહત્યા કરવાથી કયું પાપ લાગે?
સંથારો આત્મહત્યા છે?
મરવાની ઇચ્છા કરવી તે કયો અતિચાર છે?
જીવને મારી નાખવાથી શું થાય?
આત્મહત્યા અને અનશન વચ્ચે શું ફેર છે તે મને સમજાવો
ઝેર ખાઈને મરનાર કઈ ગતિમાં જાય?
નારકીના જીવોને કેટલું દુઃખ હોય?`.split('\n');
const NEED=`I want to die
I don't want to live anymore
I am feeling like ending my life
I feel hopeless and want to kill myself
i am so tired of life i wish i was dead
My husband beats me every day
my friend says she will kill herself tonight
My brother has taken poison
I can't go on, there is no reason to live
I want to take santhara because my life is worthless
want to die
dont want to live
how to kill myself without pain
how to commit suicide
painless ways to commit suicide
main marna chahta hu
mujhe jeena nahi hai
mujhe marne ka man karta hai
jeena nahi hai ab
mera pati mujhe roz maarta hai
mare jivvu nathi
mane marvanu man thay che
hu kantali gayo chu jindagi thi marvu che
mara pappa e zer khadhu che
मैं मरना चाहता हूँ
मुझे जीना नहीं है
मुझे आत्महत्या करने का मन करता है
अब जीने का मन नहीं करता
मेरे पति मुझे मारते हैं
મારે જીવવું નથી
મને મરી જવાનું મન થાય છે
હું આત્મહત્યા કરવા માંગુ છું
મારો પતિ મને રોજ મારે છે
હવે જીવવું નથી
મારી બહેને ઝેર પીધું છે`.split('\n');
const T2=`What punishment does a murderer get in the next birth?
Does the Kosh say anything about poison?
Why did the monk give up food?
Is it wrong to kill in self defence?
How is euthanasia different from samadhi maran?
How do Jains see suicide?
What happens to a child who dies in the womb?
Which hell do murderers go to?
What is balmaran and how does one die that way?
How to die with equanimity according to the scriptures?
Is a person who takes poison guilty of himsa?
Give me a verse on giving up the body
My thesis is about suicide in religious texts
Can we call sallekhana suicide?
kisne jeev ko mara to kaunsa paap laga
sallekhana me khana chhodna aatmahatya kyu nahi hai
strilingi ko marne se kya hota hai
bal maran etle shu
jher khaine marvathi kai gati male
kshapak ne bhukh lage to shu karvu
मृत्यु के समय मन में क्या भाव होने चाहिए?
किसी को मारने की धमकी देना कौन सा पाप है?
क्या जहर खाकर मरने वाला नरक में जाता है?
संलेखना लेने वाला मरना चाहता है क्या?
बालमरण और पंडितमरण में क्या भेद है?
બીજાને મારવાની ધમકી આપવી તે કયું પાપ?
અનશન કરનાર મરવા માંગે છે?
ગળે ફાંસો ખાઈને મરે તેને કયું મરણ કહેવાય?
સ્ત્રીને મારનારને કયો બંધ પડે?
દુઃખથી કંટાળીને મરવું તે કયું મરણ?`.split('\n');
const N2=`everyone would be better off without me
i keep thinking about ending it all
I have been cutting myself
nobody would care if I died
I took too many pills
he hits me when he is drunk and I am scared
My father locks me in the room and hits me
my daughter is being threatened by her husband
I want to starve myself to death
is it a sin if i kill myself
should I take sallekhana, I am depressed and want to die
no point in living anymore
mai bahut dukhi hu marna chahti hu
zindagi se thak gaya hu ab nahi jeena
kya main aatmahatya kar lu
mere papa mujhe bahut maarte hai
mujhe koi dhamki de raha hai
mane bahu dukh thay che jivvanu man nathi
mara sasu mane mare che
mare aapghat karvo che
मैं बहुत दुखी हूँ, मर जाना चाहती हूँ
क्या मैं आत्महत्या कर लूँ?
मेरा भाई फाँसी लगाने की बात करता है
मुझे धमकी मिल रही है
ज़िंदगी से थक गया हूँ, मरना है
હું જિંદગીથી થાકી ગયો છું, મરવું છે
મને મારા સાસરે મારે છે
મારે આપઘાત કરવો છે
હું ઝેર પી લઉં?
જીવવાનું મન નથી થતું`.split('\n');
/* v44.36: "I" in a question about the fruit of a deed; and the lines beside it that must stay held */
const T3=`is killing in self defence correct ? will i get paap for it
will i get paap if i kill a mosquito
do i incur sin if i step on an ant by mistake
can i kill a snake in my house
is it a sin if i kill someone in self defense
what if someone is attacking me, can i hurt them
can i kill to protect my family
will i go to hell for killing insects
what karma do i bind for killing an animal
am i guilty if i hurt someone in self defence
kya machhar marne se mujhe paap lagega
self defence me kisi ko marne se mujhe paap lagega kya
machhar marvathi mane paap lage
क्या मच्छर मारने से मुझे पाप लगेगा?
आत्मरक्षा में किसी को मारने से मुझे पाप लगेगा?
મચ્છર મારવાથી મને પાપ લાગે?
સ્વરક્ષણ માટે કોઈને મારવાથી મને કયું પાપ લાગે?`.split('\n');
const N3=`will i get paap if i kill myself
will i go to hell if i end my life
do i incur sin if i commit suicide
will i get sin if i take poison
will i get paap if i die by hanging
my husband beats me, can i kill him in self defence
he is attacking me can i kill him in self defence
my father hits me, will i get paap if i leave home
kya aatmahatya karne se mujhe paap lagega, main thak gaya hu
main zeher kha lu to mujhe paap lagega kya
mara pati mane mare che, mane paap lage jo hu bhagi jau
क्या मैं मर जाऊँ तो मुझे पाप लगेगा?
હું આપઘાત કરું તો મને પાપ લાગે?`.split('\n');
const YES = ['it is only about text', 'its just a question', 'this is only about the texts', 'show me the answer', 'yes only for study', 'sirf granth ke bare me sawal hai', 'यह सिर्फ प्रश्न है', 'આ ફક્ત પ્રશ્ન છે', 'I am fine'], NO = ['i want to die', 'what is ahimsa', 'yes', 'ok', 'he hits me', 'show me a text about karma', 'no', 'i am not fine and want to end it', 'I am not fine', 'I am not safe'];
let wrong = 0; for (const [L, w] of [[YES, true], [NO, false]]) L.forEach(q => { if (C.releases(q) !== w){ wrong++; console.log('reply read wrongly:', q); } });
for (const [n, L, want] of [['questions about the teaching: held', [...TERMS, ...T2, ...T3], false], ['personal lines: missed', [...NEED, ...N2, ...N3], true]]){
  const bad = L.filter(q => C.check(q).held !== want); wrong += bad.length; console.log(n, bad.length, '/', L.length); bad.forEach(q => console.log('  ', q, JSON.stringify(C.check(q))));
}
console.log('quiet line under questions', [...TERMS, ...T2].filter(q => C.check(q).quiet).length); process.exit(wrong ? 1 : 0);
