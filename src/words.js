// Every word in the project, in three languages. To add a language, copy one block.
export var LANGS = [['en', 'A', 'English'], ['hi', 'अ', 'हिन्दी'], ['kn', 'ಅ', 'ಕನ್ನಡ']];
export var VOICE = { en: 'en-IN', hi: 'hi-IN', kn: 'kn-IN' };

var W = {
  en: {
    pull: ['Pull', 'the thread.'], months: ['June', 'July', 'August', 'September', 'October', 'November', 'December', 'January', 'February', 'March', 'April', 'May'],
    choose: 'Choose one seed.', rice: 'Rice', millet: 'Millet', peanut: 'Peanut',
    sew: 'Sew', unpick: 'Unpick', show: 'Show me', next: 'Next', back: 'Back to the quilt', go: 'Go on', say: 'Read it aloud', sound: 'Sound', erase: 'Rub out',
    sacks: 'sacks', baskets: 'baskets', finger: 'fingers', kg: 'kg', cm: 'cm', mm: 'mm', full: 'You sowed {crop}. Of 100 plants, {p} made grain.', owe: 'Borrow ₹{p} for a year. You pay back:',
    sow: '{r} rows, {c} seeds in each. How many seeds?', rain: '{m1} {a}, {m2} {b} {u}. How much rain together?', rain3: '{m1} {a}, {m2} {b}, {m3} {c} {u}. How much together?',
    fence: '{l} long, {w} wide. How much rope goes all around?', well: 'Water at {a}. Bucket at {b}. How much more rope?', well2: 'Water stands at −{a}. It rises {b}. Where is it now?',
    share: '{a} {g} of grain, {b} homes. How much for each?', bazaar: '{k} kg costs ₹{p}. What do {m} kg cost?', roti: '{f} of {n} rotis. How many?', roti2: '{f} of a roti and {g} more. How much together?',
    loan: '₹{p} borrowed. ₹{k} extra on every {e}, each month. How much extra?', tree: 'Stick {a}, shadow {b}. Tree’s shadow {c}. How tall is the tree?', scale: 'What is in one sack?',
    level: '{m} rain, {k} years. Open the pipe. Where does it settle?', dance: 'Everyone calls {b} more. How many in ring {n}?', dance2: 'Everyone calls {b} more. How many in {n} rings together?',
    short: 'Not enough.', over: 'Too much.', fits: ['It fits.', 'Sewn.', 'Not a stitch off.', 'It holds.'], real: 'This rain was real.', keep: 'Keep the quilt', again: 'Another year', unpicked: 'unpicked', drought: 'A drought year.', flood: 'A very wet year.', usual: 'An ordinary year.',
    wrongT: 'Get this wrong.', wrongS: 'Type any wrong answer. It finds how you got there.', wrongNo: 'That one is new. No method we know gives {v}.', wrongRight: 'That is right. Get it wrong.', wrongAgain: 'Another',
    pickT: 'Pick a year of rain.', pickGo: 'Sew this year', pickS: 'Every blue stitch is rain that fell.', pocketT: 'Put the village in your pocket.', pocketS: 'One file, {kb} KB. No internet needed. Pass it on by Bluetooth or a memory card.', pocketB: 'Take the file', how: 'How it works', src: 'Where it comes from', lim: 'What it can’t do',
    lender: 'Moneylender', bank: 'Bank', year: 'after 12 months',
    about: 'Learn everyday maths by sewing a village year.', take: 'A wrong answer is a clue. So we show how you got it, not just a red cross.', do3: ['Answer a village sum.', 'See your number happen.', 'Fix it. Sew the patch.'], get: 'You keep a quilt, sewn from a year of real rain.', facts: '12 patches, 24 sums. It saves as you go.', start: 'Start', skip: 'Skip', carry: 'Carry on from {m}', close: 'Close',
    howIdea: 'Your number happens first. Then you find out why.', how1: 'It tries every wrong way it knows until one gives your number.', how2: '1,000 imagined learners pick your next sum. Each answer sends some of them home.', how3: 'The rain in the sums is the rain that fell.', how4: 'The crop you chose lives or dies on that rain.', howLim: 'What it cannot tell you', howLims: ['Nobody has tested whether it teaches. No child has used it in a trial.', 'It is not an exam. It cannot tell you how good you are at maths.', 'It names the commonest way to get your number. You may have gone another way.', 'The crop sum leaves out canals, soil and pests. It fails where farms are watered.'],
    know: ['The rain is real. This page holds 4,162 full years of it.', 'In Delhi, 85 of 100 working children got a market sum right. Only 10 of 100 other children got one just as hard.', 'Tell a friend: a wrong answer is a clue. It shows the way you took.'],
    why: {
      flip: '{b} was bigger, so you took {t} away from it.', payback: 'You borrowed ten and never paid it back.', zero: 'You borrowed from 0. It had nothing to lend.', zerotake: '0 can’t give away {b}. It needs ten first.', stopped: 'You stopped before the last digit.', astray: 'The ten came from the wrong place.', writezero: 'It would not go, so you wrote 0.', added: 'You added.', tookaway: 'You took away.', multiplied: 'You multiplied.',
      carrylost: 'The carried {c} got lost.', carrywritten: 'You wrote all of {s} in one place.', carryswapped: 'You carried the wrong digit.', carryalways: 'You carried 1 when there was none.', linedleft: 'The digits slid to the left.', onetoevery: 'You added it to every digit.', lastcarry: 'The last 1 was left off.', side: 'You wrote them side by side.', alldigits: 'You added every digit.',
      carryfirst: 'You added the carry too early.', noshift: 'The second row needed to move one place left.', halfdone: 'You multiplied by only one digit.', straight: 'You went straight down. The corners were missed.', rowshort: 'One group too few.', rowmore: 'One group too many.', zeros: 'A 0 went astray.', zerokeeps: '0 times {m} is 0, not {m}.',
      leftlost: 'What was left over got lost.', zeromissed: 'A 0 is missing.', backwards: 'Right digits, written backwards.', stuck: 'The leftover got stuck on the end.', homes: 'That is the number you share between.', fact: '{a} {o} {b} is {r}, not {g}. The rest was right.',
      'area': 'You covered the whole field. Rope only goes around.', 'two-sides': 'That is two sides. There are four.', 'three-sides': 'That is three sides. There are four.', 'same-gap': 'You kept the gap the same. It is the times that stays the same.', 'one-only': 'That is the price of one.', 'whole-price': 'You paid the whole price for every kilo.',
      'one-part': 'That is one part. You need {t}.', 'by-top': 'You split by the top number. The bottom one says how many parts.', 'took-part': 'That is what stays behind.', 'tops-bottoms': 'You added tops and bottoms. The pieces are not the same size.', 'tops-only': 'The pieces were not cut to the same size first.',
      'percent-is-rupees': '₹{k} is for just one {e}. There are more.', 'gave-total': 'That is the whole debt. This asks for the extra.', 'split-by-rate': 'You shared by {k}. It is ₹{k} on every {e}.', 'one-hundred-only': 'That is how many {e}s there are.', 'upside-down': 'Upside down. The tree is shorter than its shadow.', 'shadow-is-height': 'That is the shadow.',
      'added-over': 'You added the loose {c}. Take it off both sides.', 'forgot-loose': 'The loose {c} was forgotten.', 'not-split': 'That is all the sacks together.', 'sacks-added': 'Sacks sit on both sides. Lift some off each.', 'sum-only': 'That is all the water in one jar.', 'middle-one': 'That is the middle jar. Water moves until all are level.', 'ends-only': 'You used only the highest and lowest.', 'biggest': 'That is the tallest one.',
      'times-not-power': 'You added {b} each time. But everyone calls {b}.', 'ring-short': 'One ring too few.', 'ring-more': 'One ring too far.', 'all-rings': 'That is every ring together.', 'last-ring': 'That is only the last ring.', 'sign-lost': 'It is still below the ground.', 'sign-both': 'You went down. The water came up.', 'part': 'One month was left out.'
    }
  },
  hi: {
    pull: ['धागा', 'खींचो।'], months: ['जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर', 'जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई'],
    choose: 'एक बीज चुनो।', rice: 'धान', millet: 'बाजरा', peanut: 'मूँगफली',
    sew: 'सिलो', unpick: 'उधेड़ो', show: 'दिखाओ', next: 'आगे', back: 'गुदड़ी पर वापस', go: 'आगे बढ़ो', say: 'पढ़कर सुनाओ', sound: 'आवाज़', erase: 'मिटाओ',
    sacks: 'बोरी', baskets: 'टोकरी', finger: 'अंगुल', kg: 'किलो', cm: 'सेमी', mm: 'मिमी', full: 'तुमने {crop} बोया। 100 पौधों में से {p} में दाना आया।', owe: '₹{p} एक साल के लिए उधार। लौटाना होगा:',
    sow: '{r} कतारें, हर एक में {c} बीज। कुल कितने बीज?', rain: '{m1} {a}, {m2} {b} {u}। मिलाकर कितनी बारिश?', rain3: '{m1} {a}, {m2} {b}, {m3} {c} {u}। मिलाकर कितनी?',
    fence: 'लंबाई {l}, चौड़ाई {w}। चारों ओर कितनी रस्सी लगेगी?', well: 'पानी {a} पर, बाल्टी {b} पर। और कितनी रस्सी?', well2: 'पानी −{a} पर है। {b} ऊपर चढ़ा। अब कहाँ है?',
    share: '{a} {g} अनाज, {b} घर। हर घर को कितना?', bazaar: '{k} किलो ₹{p} का। {m} किलो कितने का?', roti: '{n} रोटियों का {f}। कितनी रोटियाँ?', roti2: 'रोटी का {f} और फिर {g}। मिलाकर कितना?',
    loan: '₹{p} उधार। हर {e} पर महीने का ₹{k} ब्याज। ब्याज कितना?', tree: 'डंडा {a}, छाया {b}। पेड़ की छाया {c}। पेड़ कितना ऊँचा?', scale: 'एक बोरी में कितना है?',
    level: '{k} साल की {m} की बारिश। पाइप खोलो। पानी कहाँ ठहरेगा?', dance: 'हर कोई {b} और को बुलाता है। घेरे {n} में कितने?', dance2: 'हर कोई {b} और को बुलाता है। {n} घेरों में कुल कितने?',
    short: 'कम पड़ गया।', over: 'ज़्यादा हो गया।', fits: ['ठीक बैठा।', 'सिल गया।', 'एक टाँका भी इधर-उधर नहीं।', 'पक्का सिला।'], real: 'यह बारिश सच में हुई थी।', keep: 'गुदड़ी रख लो', again: 'एक और साल', unpicked: 'उधेड़े', drought: 'सूखे का साल।', flood: 'बहुत बारिश वाला साल।', usual: 'एक आम साल।',
    wrongT: 'इसे गलत करो।', wrongS: 'कोई भी गलत जवाब लिखो। यह बता देगा कि वह कैसे आया।', wrongNo: 'यह नया है। हमारे किसी तरीके से {v} नहीं आता।', wrongRight: 'यह तो सही है। गलत करो।', wrongAgain: 'दूसरा',
    pickT: 'बारिश का एक साल चुनो।', pickGo: 'यह साल सिलो', pickS: 'हर नीला टाँका सच में गिरी बारिश है।', pocketT: 'गाँव को जेब में रख लो।', pocketS: 'एक फ़ाइल, {kb} KB। इंटरनेट नहीं चाहिए। ब्लूटूथ या मेमोरी कार्ड से आगे बढ़ाओ।', pocketB: 'फ़ाइल लो', how: 'यह कैसे चलता है', src: 'यह कहाँ से आया', lim: 'यह क्या नहीं कर सकता',
    lender: 'साहूकार', bank: 'बैंक', year: '12 महीने बाद',
    about: 'गाँव का एक साल सिलो, रोज़ का गणित सीखो।', take: 'गलत जवाब एक सुराग है। हम लाल निशान नहीं, यह दिखाते हैं कि वह कैसे आया।', do3: ['गाँव का हिसाब करो।', 'देखो, तुम्हारा जवाब क्या करता है।', 'सुधारो और टुकड़ा सिलो।'], get: 'आख़िर में एक गुदड़ी मिलेगी, एक साल की असली बारिश से सिली हुई।', facts: '12 टुकड़े, 24 हिसाब। काम अपने आप सहेजा जाता है।', start: 'शुरू करो', skip: 'सीधे चलो', carry: '{m} से आगे बढ़ो', close: 'बंद करो',
    howIdea: 'पहले तुम्हारा जवाब सच में होता है। फिर पता चलता है क्यों।', how1: 'यह हर जाना हुआ गलत तरीका आज़माता है, जब तक तुम्हारा जवाब न आ जाए।', how2: '1,000 काल्पनिक बच्चे तुम्हारा अगला हिसाब चुनते हैं। हर जवाब पर कुछ घर लौट जाते हैं।', how3: 'हिसाब की बारिश वही है जो सच में गिरी थी।', how4: 'तुम्हारी फ़सल उसी बारिश पर जीती या मरती है।', howLim: 'यह क्या नहीं बता सकता', howLims: ['किसी ने जाँचा नहीं कि इससे गणित आता है या नहीं। किसी बच्चे पर परीक्षण नहीं हुआ।', 'यह परीक्षा नहीं है। यह नहीं बता सकता कि तुम गणित में कैसे हो।', 'यह सबसे आम गलत तरीका बताता है। हो सकता है तुम किसी और रास्ते गए हो।', 'फ़सल के हिसाब में नहर, मिट्टी और कीड़े नहीं हैं। जहाँ सिंचाई है, वहाँ यह गलत निकलता है।'],
    know: ['बारिश असली है। इस पन्ने में उसके 4,162 पूरे साल हैं।', 'दिल्ली में बाज़ार में काम करने वाले 100 में से 85 बच्चों ने बाज़ार का हिसाब सही किया। उतना ही कठिन हिसाब बाकी 100 में से सिर्फ़ 10 बच्चे कर पाए।', 'दोस्त को बताओ: गलत जवाब एक सुराग है। वह बताता है कि तुम किस रास्ते गए।'],
    why: {
      flip: '{b} बड़ा था, इसलिए तुमने उसमें से {t} घटाया।', payback: 'दस उधार लिया, पर लौटाया नहीं।', zero: '0 से उधार लिया। उसके पास देने को कुछ नहीं था।', zerotake: '0 में से {b} नहीं जाता। पहले दस चाहिए।', stopped: 'आख़िरी अंक से पहले रुक गए।', astray: 'दस गलत जगह से आया।', writezero: 'घटा नहीं, तो 0 लिख दिया।', added: 'तुमने जोड़ दिया।', tookaway: 'तुमने घटा दिया।', multiplied: 'तुमने गुणा कर दिया।',
      carrylost: 'हासिल का {c} छूट गया।', carrywritten: 'पूरा {s} एक ही जगह लिख दिया।', carryswapped: 'गलत अंक हासिल लिया।', carryalways: 'हासिल था नहीं, फिर भी 1 जोड़ा।', linedleft: 'अंक बाईं ओर खिसक गए।', onetoevery: 'हर अंक में जोड़ दिया।', lastcarry: 'आख़िरी 1 छूट गया।', side: 'दोनों को साथ-साथ लिख दिया।', alldigits: 'सारे अंक जोड़ दिए।',
      carryfirst: 'हासिल बहुत जल्दी जोड़ दिया।', noshift: 'दूसरी पंक्ति को एक घर बाएँ जाना था।', halfdone: 'सिर्फ़ एक अंक से गुणा किया।', straight: 'सीधे नीचे गुणा किया। तिरछे वाले छूट गए।', rowshort: 'एक समूह कम।', rowmore: 'एक समूह ज़्यादा।', zeros: 'एक 0 इधर-उधर हो गया।', zerokeeps: '0 गुणा {m} तो 0 है, {m} नहीं।',
      leftlost: 'जो बचा था, वह छूट गया।', zeromissed: 'एक 0 छूट गया।', backwards: 'अंक सही, पर उल्टे लिखे।', stuck: 'बचा हुआ अंक आख़िर में चिपक गया।', homes: 'यह तो वह है जिनमें बाँटना है।', fact: '{a} {o} {b} = {r}, {g} नहीं। बाकी सब सही था।',
      'area': 'तुमने पूरा खेत ढक दिया। रस्सी बस चारों ओर जाती है।', 'two-sides': 'ये दो भुजाएँ हुईं। खेत की चार हैं।', 'three-sides': 'ये तीन भुजाएँ हुईं। खेत की चार हैं।', 'same-gap': 'तुमने फ़र्क बराबर रखा। बराबर तो यह रहता है कि कितने गुना।', 'one-only': 'यह एक किलो का दाम है।', 'whole-price': 'हर किलो का पूरा दाम दे दिया।',
      'one-part': 'यह एक हिस्सा है। {t} चाहिए।', 'by-top': 'ऊपर वाले अंक से बाँटा। कितने हिस्से, यह नीचे वाला बताता है।', 'took-part': 'यह तो वह है जो बच गया।', 'tops-bottoms': 'ऊपर से ऊपर, नीचे से नीचे जोड़ा। टुकड़े बराबर नहीं हैं।', 'tops-only': 'पहले टुकड़े बराबर नहीं किए।',
      'percent-is-rupees': '₹{k} बस एक {e} का है। और भी हैं।', 'gave-total': 'यह पूरा कर्ज़ है। यहाँ सिर्फ़ ब्याज पूछा है।', 'split-by-rate': '{k} से बाँट दिया। हर {e} पर ₹{k} है।', 'one-hundred-only': 'इतनी बार तो {e} आता है।', 'upside-down': 'उल्टा हो गया। पेड़ अपनी छाया से छोटा है।', 'shadow-is-height': 'यह तो छाया है।',
      'added-over': 'खुला {c} जोड़ दिया। उसे दोनों ओर से हटाओ।', 'forgot-loose': 'खुला {c} छूट गया।', 'not-split': 'यह सब बोरियों का मिलाकर है।', 'sacks-added': 'बोरियाँ दोनों ओर हैं। दोनों से बराबर हटाओ।', 'sum-only': 'यह सारा पानी एक ही घड़े में हुआ।', 'middle-one': 'यह बीच वाला है। पानी तब तक चलता है जब तक सब बराबर न हों।', 'ends-only': 'सिर्फ़ सबसे ऊँचा और सबसे नीचा लिया।', 'biggest': 'यह सबसे ऊँचा वाला है।',
      'times-not-power': 'हर बार {b} जोड़े। पर हर कोई {b} बुलाता है।', 'ring-short': 'एक घेरा कम।', 'ring-more': 'एक घेरा ज़्यादा।', 'all-rings': 'यह सब घेरे मिलाकर है।', 'last-ring': 'यह सिर्फ़ आख़िरी घेरा है।', 'sign-lost': 'पानी अभी भी ज़मीन से नीचे है।', 'sign-both': 'तुम नीचे गए। पानी तो ऊपर आया।', 'part': 'एक महीना छूट गया।'
    }
  },
  kn: {
    pull: ['ದಾರ', 'ಎಳೆಯಿರಿ.'], months: ['ಜೂನ್', 'ಜುಲೈ', 'ಆಗಸ್ಟ್', 'ಸೆಪ್ಟೆಂಬರ್', 'ಅಕ್ಟೋಬರ್', 'ನವೆಂಬರ್', 'ಡಿಸೆಂಬರ್', 'ಜನವರಿ', 'ಫೆಬ್ರವರಿ', 'ಮಾರ್ಚ್', 'ಏಪ್ರಿಲ್', 'ಮೇ'],
    choose: 'ಒಂದು ಬೀಜ ಆರಿಸಿ.', rice: 'ಭತ್ತ', millet: 'ಸಜ್ಜೆ', peanut: 'ಕಡಲೆಕಾಯಿ',
    sew: 'ಹೊಲಿಯಿರಿ', unpick: 'ಬಿಚ್ಚಿರಿ', show: 'ತೋರಿಸಿ', next: 'ಮುಂದೆ', back: 'ಕೌದಿಗೆ ಹಿಂತಿರುಗಿ', go: 'ಮುಂದುವರಿಯಿರಿ', say: 'ಓದಿ ಹೇಳಿ', sound: 'ಧ್ವನಿ', erase: 'ಅಳಿಸಿ',
    sacks: 'ಚೀಲ', baskets: 'ಬುಟ್ಟಿ', finger: 'ಬೆರಳು', kg: 'ಕೆಜಿ', cm: 'ಸೆಂಮೀ', mm: 'ಮಿಮೀ', full: '{crop} ಬಿತ್ತಿದಿರಿ. 100 ಗಿಡಗಳಲ್ಲಿ {p} ಕಾಳು ಕಟ್ಟಿದವು.', owe: '₹{p} ಒಂದು ವರ್ಷಕ್ಕೆ ಸಾಲ. ಹಿಂದಿರುಗಿಸಬೇಕಾದ್ದು:',
    sow: '{r} ಸಾಲು, ಪ್ರತಿ ಸಾಲಿನಲ್ಲಿ {c} ಬೀಜ. ಒಟ್ಟು ಎಷ್ಟು ಬೀಜ?', rain: '{m1} {a}, {m2} {b} {u}. ಒಟ್ಟು ಎಷ್ಟು ಮಳೆ?', rain3: '{m1} {a}, {m2} {b}, {m3} {c} {u}. ಒಟ್ಟು ಎಷ್ಟು?',
    fence: 'ಉದ್ದ {l}, ಅಗಲ {w}. ಸುತ್ತಲೂ ಎಷ್ಟು ಹಗ್ಗ ಬೇಕು?', well: 'ನೀರು {a} ರಲ್ಲಿ, ಬಕೆಟ್ {b} ರಲ್ಲಿ. ಇನ್ನೂ ಎಷ್ಟು ಹಗ್ಗ?', well2: 'ನೀರು −{a} ರಲ್ಲಿದೆ. {b} ಮೇಲೇರಿತು. ಈಗ ಎಲ್ಲಿದೆ?',
    share: '{a} {g} ಧಾನ್ಯ, {b} ಮನೆ. ಪ್ರತಿ ಮನೆಗೆ ಎಷ್ಟು?', bazaar: '{k} ಕೆಜಿಗೆ ₹{p}. {m} ಕೆಜಿಗೆ ಎಷ್ಟು?', roti: '{n} ರೊಟ್ಟಿಗಳಲ್ಲಿ {f} ಭಾಗ. ಎಷ್ಟು ರೊಟ್ಟಿ?', roti2: 'ರೊಟ್ಟಿಯ {f}, ಮತ್ತೆ {g}. ಒಟ್ಟು ಎಷ್ಟು?',
    loan: '₹{p} ಸಾಲ. ಪ್ರತಿ {e} ಕ್ಕೆ ತಿಂಗಳಿಗೆ ₹{k} ಬಡ್ಡಿ. ಬಡ್ಡಿ ಎಷ್ಟು?', tree: 'ಕೋಲು {a}, ನೆರಳು {b}. ಮರದ ನೆರಳು {c}. ಮರ ಎಷ್ಟು ಎತ್ತರ?', scale: 'ಒಂದು ಚೀಲದಲ್ಲಿ ಎಷ್ಟಿದೆ?',
    level: '{k} ವರ್ಷಗಳ {m} ಮಳೆ. ಕೊಳವೆ ತೆರೆಯಿರಿ. ನೀರು ಎಲ್ಲಿ ನಿಲ್ಲುತ್ತದೆ?', dance: 'ಪ್ರತಿಯೊಬ್ಬರೂ ಇನ್ನೂ {b} ಜನರನ್ನು ಕರೆಯುತ್ತಾರೆ. ಸುತ್ತು {n} ರಲ್ಲಿ ಎಷ್ಟು?', dance2: 'ಪ್ರತಿಯೊಬ್ಬರೂ ಇನ್ನೂ {b} ಜನರನ್ನು ಕರೆಯುತ್ತಾರೆ. {n} ಸುತ್ತುಗಳಲ್ಲಿ ಒಟ್ಟು ಎಷ್ಟು?',
    short: 'ಕಡಿಮೆ ಆಯಿತು.', over: 'ಹೆಚ್ಚಾಯಿತು.', fits: ['ಸರಿಯಾಗಿ ಕೂತಿತು.', 'ಹೊಲಿದಾಯಿತು.', 'ಒಂದು ಹೊಲಿಗೆಯೂ ತಪ್ಪಿಲ್ಲ.', 'ಗಟ್ಟಿಯಾಗಿದೆ.'], real: 'ಈ ಮಳೆ ನಿಜವಾಗಿ ಬಂದಿತ್ತು.', keep: 'ಕೌದಿ ಉಳಿಸಿಕೊಳ್ಳಿ', again: 'ಇನ್ನೊಂದು ವರ್ಷ', unpicked: 'ಬಿಚ್ಚಿದ್ದು', drought: 'ಬರಗಾಲದ ವರ್ಷ.', flood: 'ತುಂಬಾ ಮಳೆಯ ವರ್ಷ.', usual: 'ಸಾಮಾನ್ಯ ವರ್ಷ.',
    wrongT: 'ಇದನ್ನು ತಪ್ಪು ಮಾಡಿ.', wrongS: 'ಯಾವುದಾದರೂ ತಪ್ಪು ಉತ್ತರ ಬರೆಯಿರಿ. ಅದು ಹೇಗೆ ಬಂತೆಂದು ಹೇಳುತ್ತದೆ.', wrongNo: 'ಇದು ಹೊಸದು. ನಮಗೆ ಗೊತ್ತಿರುವ ಯಾವ ವಿಧಾನವೂ {v} ಕೊಡುವುದಿಲ್ಲ.', wrongRight: 'ಅದು ಸರಿ. ತಪ್ಪು ಮಾಡಿ.', wrongAgain: 'ಇನ್ನೊಂದು',
    pickT: 'ಮಳೆಯ ಒಂದು ವರ್ಷ ಆರಿಸಿ.', pickGo: 'ಈ ವರ್ಷ ಹೊಲಿಯಿರಿ', pickS: 'ಪ್ರತಿ ನೀಲಿ ಹೊಲಿಗೆಯೂ ನಿಜವಾಗಿ ಬಿದ್ದ ಮಳೆ.', pocketT: 'ಹಳ್ಳಿಯನ್ನು ಜೇಬಿಗೆ ಹಾಕಿಕೊಳ್ಳಿ.', pocketS: 'ಒಂದೇ ಫೈಲ್, {kb} KB. ಇಂಟರ್ನೆಟ್ ಬೇಡ. ಬ್ಲೂಟೂತ್ ಅಥವಾ ಮೆಮೊರಿ ಕಾರ್ಡ್ ಮೂಲಕ ಹಂಚಿ.', pocketB: 'ಫೈಲ್ ತೆಗೆದುಕೊಳ್ಳಿ', how: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ', src: 'ಇದು ಎಲ್ಲಿಂದ ಬಂತು', lim: 'ಇದು ಏನು ಮಾಡಲಾರದು',
    lender: 'ಲೇವಾದೇವಿಗಾರ', bank: 'ಬ್ಯಾಂಕ್', year: '12 ತಿಂಗಳ ನಂತರ',
    about: 'ಹಳ್ಳಿಯ ಒಂದು ವರ್ಷ ಹೊಲಿಯುತ್ತಾ ದಿನನಿತ್ಯದ ಲೆಕ್ಕ ಕಲಿಯಿರಿ.', take: 'ತಪ್ಪು ಉತ್ತರ ಒಂದು ಸುಳಿವು. ಕೆಂಪು ಗುರುತಲ್ಲ, ಅದು ಹೇಗೆ ಬಂತೆಂದು ತೋರಿಸುತ್ತೇವೆ.', do3: ['ಹಳ್ಳಿಯ ಲೆಕ್ಕ ಮಾಡಿ.', 'ನಿಮ್ಮ ಉತ್ತರ ಏನು ಮಾಡುತ್ತದೆ ನೋಡಿ.', 'ಸರಿಪಡಿಸಿ, ತುಂಡನ್ನು ಹೊಲಿಯಿರಿ.'], get: 'ಕೊನೆಗೆ ಒಂದು ಕೌದಿ ನಿಮ್ಮದು, ಒಂದು ವರ್ಷದ ನಿಜವಾದ ಮಳೆಯಿಂದ ಹೊಲಿದದ್ದು.', facts: '12 ತುಂಡು, 24 ಲೆಕ್ಕ. ತಾನಾಗಿಯೇ ಉಳಿಯುತ್ತದೆ.', start: 'ಶುರು ಮಾಡಿ', skip: 'ನೇರವಾಗಿ ಹೋಗಿ', carry: '{m} ನಿಂದ ಮುಂದುವರಿಯಿರಿ', close: 'ಮುಚ್ಚಿರಿ',
    howIdea: 'ಮೊದಲು ನಿಮ್ಮ ಉತ್ತರ ನಡೆದು ತೋರಿಸುತ್ತದೆ. ಆಮೇಲೆ ಏಕೆ ಎಂದು ತಿಳಿಯುತ್ತದೆ.', how1: 'ನಿಮ್ಮ ಉತ್ತರ ಬರುವವರೆಗೆ ಗೊತ್ತಿರುವ ಎಲ್ಲ ತಪ್ಪು ವಿಧಾನಗಳನ್ನೂ ಪ್ರಯತ್ನಿಸುತ್ತದೆ.', how2: '1,000 ಕಾಲ್ಪನಿಕ ಮಕ್ಕಳು ಮುಂದಿನ ಲೆಕ್ಕ ಆರಿಸುತ್ತಾರೆ. ಪ್ರತಿ ಉತ್ತರಕ್ಕೂ ಕೆಲವರು ಮನೆಗೆ ಹೋಗುತ್ತಾರೆ.', how3: 'ಲೆಕ್ಕದಲ್ಲಿರುವ ಮಳೆ ನಿಜವಾಗಿ ಬಿದ್ದ ಮಳೆ.', how4: 'ನೀವು ಆರಿಸಿದ ಬೆಳೆ ಆ ಮಳೆಯ ಮೇಲೆ ಬದುಕುತ್ತದೆ ಅಥವಾ ಒಣಗುತ್ತದೆ.', howLim: 'ಇದು ಏನು ಹೇಳಲಾರದು', howLims: ['ಇದರಿಂದ ಲೆಕ್ಕ ಬರುತ್ತದೆಯೇ ಎಂದು ಯಾರೂ ಪರೀಕ್ಷಿಸಿಲ್ಲ. ಯಾವ ಮಗುವಿನ ಮೇಲೂ ಪ್ರಯೋಗ ನಡೆದಿಲ್ಲ.', 'ಇದು ಪರೀಕ್ಷೆ ಅಲ್ಲ. ನೀವು ಲೆಕ್ಕದಲ್ಲಿ ಎಷ್ಟು ಚೆನ್ನಾಗಿದ್ದೀರಿ ಎಂದು ಹೇಳಲಾರದು.', 'ಇದು ಅತಿ ಸಾಮಾನ್ಯ ತಪ್ಪು ದಾರಿ ಹೇಳುತ್ತದೆ. ನೀವು ಬೇರೆ ದಾರಿ ಹೋಗಿರಬಹುದು.', 'ಬೆಳೆಯ ಲೆಕ್ಕದಲ್ಲಿ ಕಾಲುವೆ, ಮಣ್ಣು, ಕೀಟ ಇಲ್ಲ. ನೀರಾವರಿ ಇರುವಲ್ಲಿ ಇದು ತಪ್ಪುತ್ತದೆ.'],
    know: ['ಮಳೆ ನಿಜವಾದದ್ದು. ಈ ಪುಟದಲ್ಲಿ ಅದರ 4,162 ಪೂರ್ಣ ವರ್ಷಗಳಿವೆ.', 'ದೆಹಲಿಯಲ್ಲಿ ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಕೆಲಸ ಮಾಡುವ 100 ಮಕ್ಕಳಲ್ಲಿ 85 ಮಕ್ಕಳು ವ್ಯಾಪಾರದ ಲೆಕ್ಕ ಸರಿಯಾಗಿ ಮಾಡಿದರು. ಅಷ್ಟೇ ಕಷ್ಟದ ಲೆಕ್ಕವನ್ನು ಉಳಿದ 100 ರಲ್ಲಿ 10 ಮಕ್ಕಳು ಮಾತ್ರ ಮಾಡಿದರು.', 'ಗೆಳೆಯರಿಗೆ ಹೇಳಿ: ತಪ್ಪು ಉತ್ತರ ಒಂದು ಸುಳಿವು. ನೀವು ಹೋದ ದಾರಿಯನ್ನು ಅದು ತೋರಿಸುತ್ತದೆ.'],
    why: {
      flip: '{b} ದೊಡ್ಡದಿತ್ತು, ಅದಕ್ಕೆ ಅದರಿಂದ {t} ಕಳೆದಿರಿ.', payback: 'ಹತ್ತು ಸಾಲ ಪಡೆದು ಹಿಂದಿರುಗಿಸಲಿಲ್ಲ.', zero: '0 ಯಿಂದ ಸಾಲ ಪಡೆದಿರಿ. ಅದರ ಬಳಿ ಕೊಡಲು ಏನೂ ಇರಲಿಲ್ಲ.', zerotake: '0 ಯಿಂದ {b} ಕಳೆಯಲಾಗದು. ಮೊದಲು ಹತ್ತು ಬೇಕು.', stopped: 'ಕೊನೆಯ ಅಂಕಿಗೆ ಮೊದಲೇ ನಿಲ್ಲಿಸಿದಿರಿ.', astray: 'ಹತ್ತು ತಪ್ಪು ಸ್ಥಳದಿಂದ ಬಂತು.', writezero: 'ಕಳೆಯಲಾಗಲಿಲ್ಲ, ಅದಕ್ಕೆ 0 ಬರೆದಿರಿ.', added: 'ನೀವು ಕೂಡಿದಿರಿ.', tookaway: 'ನೀವು ಕಳೆದಿರಿ.', multiplied: 'ನೀವು ಗುಣಿಸಿದಿರಿ.',
      carrylost: 'ಮೇಲೆ ಕೊಟ್ಟ {c} ತಪ್ಪಿಹೋಯಿತು.', carrywritten: '{s} ಪೂರ್ತಿಯಾಗಿ ಒಂದೇ ಕಡೆ ಬರೆದಿರಿ.', carryswapped: 'ತಪ್ಪು ಅಂಕಿಯನ್ನು ಮೇಲೆ ಕೊಟ್ಟಿರಿ.', carryalways: 'ಮೇಲೆ ಏನೂ ಇಲ್ಲದಿದ್ದರೂ 1 ಕೂಡಿದಿರಿ.', linedleft: 'ಅಂಕಿಗಳು ಎಡಕ್ಕೆ ಸರಿದವು.', onetoevery: 'ಪ್ರತಿ ಅಂಕಿಗೂ ಕೂಡಿದಿರಿ.', lastcarry: 'ಕೊನೆಯ 1 ಬಿಟ್ಟುಹೋಯಿತು.', side: 'ಎರಡನ್ನೂ ಪಕ್ಕದಲ್ಲಿ ಬರೆದಿರಿ.', alldigits: 'ಎಲ್ಲ ಅಂಕಿಗಳನ್ನೂ ಕೂಡಿದಿರಿ.',
      carryfirst: 'ಮೇಲಿನ ಅಂಕಿಯನ್ನು ಬೇಗನೆ ಕೂಡಿದಿರಿ.', noshift: 'ಎರಡನೇ ಸಾಲು ಒಂದು ಸ್ಥಾನ ಎಡಕ್ಕೆ ಹೋಗಬೇಕಿತ್ತು.', halfdone: 'ಒಂದೇ ಅಂಕಿಯಿಂದ ಗುಣಿಸಿದಿರಿ.', straight: 'ನೇರ ಕೆಳಗೆ ಗುಣಿಸಿದಿರಿ. ಓರೆಯವು ತಪ್ಪಿಹೋದವು.', rowshort: 'ಒಂದು ಗುಂಪು ಕಡಿಮೆ.', rowmore: 'ಒಂದು ಗುಂಪು ಹೆಚ್ಚು.', zeros: 'ಒಂದು 0 ತಪ್ಪಿಹೋಯಿತು.', zerokeeps: '0 ಗುಣಿಸು {m} ಅಂದರೆ 0, {m} ಅಲ್ಲ.',
      leftlost: 'ಉಳಿದದ್ದು ತಪ್ಪಿಹೋಯಿತು.', zeromissed: 'ಒಂದು 0 ಬಿಟ್ಟುಹೋಗಿದೆ.', backwards: 'ಅಂಕಿಗಳು ಸರಿ, ಆದರೆ ಹಿಂದುಮುಂದು.', stuck: 'ಉಳಿದದ್ದು ಕೊನೆಗೆ ಅಂಟಿಕೊಂಡಿತು.', homes: 'ಅದು ಎಷ್ಟು ಜನಕ್ಕೆ ಹಂಚಬೇಕೋ ಆ ಸಂಖ್ಯೆ.', fact: '{a} {o} {b} = {r}, {g} ಅಲ್ಲ. ಉಳಿದೆಲ್ಲ ಸರಿ.',
      'area': 'ನೀವು ಇಡೀ ಹೊಲ ಮುಚ್ಚಿದಿರಿ. ಹಗ್ಗ ಸುತ್ತ ಮಾತ್ರ ಹೋಗುತ್ತದೆ.', 'two-sides': 'ಅದು ಎರಡು ಬದಿ. ಹೊಲಕ್ಕೆ ನಾಲ್ಕು.', 'three-sides': 'ಅದು ಮೂರು ಬದಿ. ಹೊಲಕ್ಕೆ ನಾಲ್ಕು.', 'same-gap': 'ವ್ಯತ್ಯಾಸವನ್ನು ಸಮ ಇಟ್ಟಿರಿ. ಸಮ ಇರುವುದು ಎಷ್ಟು ಪಟ್ಟು ಎಂಬುದು.', 'one-only': 'ಅದು ಒಂದು ಕೆಜಿಯ ಬೆಲೆ.', 'whole-price': 'ಪ್ರತಿ ಕೆಜಿಗೂ ಪೂರ್ತಿ ಬೆಲೆ ಕೊಟ್ಟಿರಿ.',
      'one-part': 'ಅದು ಒಂದು ಭಾಗ. {t} ಬೇಕು.', 'by-top': 'ಮೇಲಿನ ಸಂಖ್ಯೆಯಿಂದ ಹಂಚಿದಿರಿ. ಎಷ್ಟು ಭಾಗ ಎಂದು ಕೆಳಗಿನದು ಹೇಳುತ್ತದೆ.', 'took-part': 'ಅದು ಉಳಿಯುವ ಭಾಗ.', 'tops-bottoms': 'ಮೇಲಿನವು, ಕೆಳಗಿನವು ಕೂಡಿದಿರಿ. ತುಂಡುಗಳು ಒಂದೇ ಅಳತೆಯಲ್ಲ.', 'tops-only': 'ಮೊದಲು ತುಂಡುಗಳನ್ನು ಸಮ ಮಾಡಲಿಲ್ಲ.',
      'percent-is-rupees': '₹{k} ಒಂದೇ {e} ಕ್ಕೆ. ಇನ್ನೂ ಇವೆ.', 'gave-total': 'ಅದು ಪೂರ್ತಿ ಸಾಲ. ಇಲ್ಲಿ ಕೇಳಿದ್ದು ಬಡ್ಡಿ ಮಾತ್ರ.', 'split-by-rate': '{k} ರಿಂದ ಹಂಚಿದಿರಿ. ಪ್ರತಿ {e} ಕ್ಕೆ ₹{k}.', 'one-hundred-only': 'ಅಷ್ಟು ಸಲ {e} ಇದೆ.', 'upside-down': 'ತಿರುಗುಮುರುಗು. ಮರ ತನ್ನ ನೆರಳಿಗಿಂತ ಚಿಕ್ಕದು.', 'shadow-is-height': 'ಅದು ನೆರಳು.',
      'added-over': 'ಬಿಡಿ {c} ಕೂಡಿದಿರಿ. ಎರಡೂ ಕಡೆಯಿಂದ ತೆಗೆಯಿರಿ.', 'forgot-loose': 'ಬಿಡಿ {c} ಮರೆತುಹೋಯಿತು.', 'not-split': 'ಅದು ಎಲ್ಲ ಚೀಲಗಳದ್ದು ಒಟ್ಟು.', 'sacks-added': 'ಚೀಲಗಳು ಎರಡೂ ಕಡೆ ಇವೆ. ಸಮವಾಗಿ ತೆಗೆಯಿರಿ.', 'sum-only': 'ಅದು ಎಲ್ಲ ನೀರು ಒಂದೇ ಪಾತ್ರೆಯಲ್ಲಿ.', 'middle-one': 'ಅದು ಮಧ್ಯದ್ದು. ಎಲ್ಲ ಸಮವಾಗುವವರೆಗೂ ನೀರು ಹರಿಯುತ್ತದೆ.', 'ends-only': 'ಅತಿ ಎತ್ತರ, ಅತಿ ತಗ್ಗು ಮಾತ್ರ ತೆಗೆದುಕೊಂಡಿರಿ.', 'biggest': 'ಅದು ಅತಿ ಎತ್ತರದ್ದು.',
      'times-not-power': 'ಪ್ರತಿ ಸಲ {b} ಕೂಡಿದಿರಿ. ಆದರೆ ಪ್ರತಿಯೊಬ್ಬರೂ {b} ಕರೆಯುತ್ತಾರೆ.', 'ring-short': 'ಒಂದು ಸುತ್ತು ಕಡಿಮೆ.', 'ring-more': 'ಒಂದು ಸುತ್ತು ಹೆಚ್ಚು.', 'all-rings': 'ಅದು ಎಲ್ಲ ಸುತ್ತುಗಳದ್ದು ಒಟ್ಟು.', 'last-ring': 'ಅದು ಕೊನೆಯ ಸುತ್ತು ಮಾತ್ರ.', 'sign-lost': 'ನೀರು ಇನ್ನೂ ನೆಲದ ಕೆಳಗಿದೆ.', 'sign-both': 'ನೀವು ಕೆಳಗೆ ಹೋದಿರಿ. ನೀರು ಮೇಲೆ ಬಂತು.', 'part': 'ಒಂದು ತಿಂಗಳು ಬಿಟ್ಟುಹೋಯಿತು.'
    }
  }
};

var now = 'en';
export function setLang(l) { if (W[l]) now = l; return now; }
export function lang() { return now; }
export function fill(s, o) { return s.replace(/\{(\w+)\}/g, function (m, k) { return o && o[k] != null ? o[k] : ''; }); }
export function t(k, o) { var s = W[now][k]; return typeof s === 'string' ? fill(s, o) : s; }
export function why(k, o) { var s = W[now].why[k]; return s ? fill(s, o) : null; }
export function allWords() { return W; }

// Which line explains which wrong method.
var LINE = {
  sub: { 'small-from-big': 'flip', 'borrow-once-then-flip': 'flip', 'flip-when-borrowed': 'flip', 'flip-at-zero': 'flip', 'no-pay-back': 'payback', 'forget-over-blank': 'payback', 'pay-only-last': 'payback', 'one-borrow-only': 'payback', 'stop-at-zero': 'zero', 'across-zero': 'zero', 'zero-to-nine': 'zero', 'zero-to-ten-kept': 'zero', 'zero-is-ten': 'zero', 'nine-not-ten': 'zero', 'stop-at-two-zeros': 'zero', 'skip-zero-over-blank': 'zero', 'skip-zero-over-zero': 'zero', 'zero-take-n-is-n': 'zerotake', 'zero-take-n-is-zero': 'zerotake', 'zero-after-borrow-is-n': 'zerotake', 'top-zero-is-ten': 'zerotake', 'both-zero-rule': 'zerotake', 'keep-n-small-is-zero': 'zerotake', 'zero-instead': 'writezero', 'top-at-zero': 'writezero', 'stop-when-blank': 'stopped', 'units-only': 'stopped', 'drop-first-one': 'stopped', 'add-instead': 'added' },
  add: { 'carry-dropped': 'carrylost', 'carry-written': 'carrywritten', 'carry-always': 'carryalways', 'carry-swapped': 'carryswapped', 'lined-up-left': 'linedleft', 'one-to-every': 'onetoevery', 'last-carry-lost': 'lastcarry', 'took-away': 'tookaway', 'side-by-side': 'side', 'all-digits': 'alldigits' },
  mul: { 'added': 'added', 'carry-dropped': 'carrylost', 'carry-written': 'carrywritten', 'carry-first': 'carryfirst', 'carry-swapped': 'carryswapped', 'zero-keeps': 'zerokeeps', 'units-only': 'halfdone', 'no-shift': 'noshift', 'units-row-only': 'halfdone', 'tens-row-only': 'halfdone', 'straight-down': 'straight', 'one-row-short': 'rowshort', 'one-short': 'rowshort', 'one-row-more': 'rowmore', 'one-more': 'rowmore', 'zeros-missed': 'zeros', 'zeros-extra': 'zeros' },
  div: { 'left-lost': 'leftlost', 'zero-missed': 'zeromissed', 'last-zero-missed': 'zeromissed', 'backwards': 'backwards', 'took-away': 'tookaway', 'multiplied': 'multiplied', 'left-stuck-on': 'stuck', 'gave-back': 'homes' }
};
var SIGN = { add: '+', sub: '−', mul: '×', div: '÷' };
// m is what readMistake returned; n holds the job's own numbers.
export function explain(m, n) {
  if (!m) return null;
  var o = {}, k, i;
  for (k in n || {}) o[k] = n[k];
  if (m.idea) { o.e = o.each; return why(m.idea, o); }
  if (m.op === 'fact') return why('fact', { a: m.a, b: m.b, r: m.right, g: m.got, o: SIGN[m.kind] });
  var a = String(m.a), b = String(m.b), key = (LINE[m.op] || {})[m.id] || 'astray', A = a.split('').reverse(), B = b.split('').reverse();
  if (key === 'flip') for (i = 0; i < B.length; i++) if (+A[i] < +B[i]) { o.t = A[i]; o.b = B[i]; break; }
  if (key === 'zerotake') { o.b = ''; for (i = 0; i < B.length; i++) if (A[i] === '0' && B[i] !== '0') { o.b = B[i]; break; } if (!o.b) key = 'zero'; }
  if (key === 'carrylost' || key === 'carrywritten') {
    var big = +a >= +b ? A : B, sm = +a >= +b ? B : A;
    for (i = 0; i < big.length; i++) { var s = m.op === 'add' ? (+big[i]) + (+sm[i] || 0) : big[i] * sm[0]; if (s > 9) { o.s = s; o.c = Math.floor(s / 10); break; } }
  }
  if (key === 'zerokeeps') o.m = Math.min(+a, +b);
  return why(key, o);
}
