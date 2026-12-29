// Pitch numbers come from the Kanjium data, except こんにちは, いいえ, これ and おはし, which use the usual flat or NHK-style reading.
// Polite ます verbs always drop after ま.
const w = (kana, kanji, en, accent, ex, exEn, note) => ({ id: kana + '|' + kanji, kana, kanji, en, accent, ex, exEn, note });
const s = (who, jp, en) => ({ who, jp, en });
// A sentence to put together. Spaces split the pieces, extra is what doesn't belong, and also lists other correct orders.
const b = (en, jp, extra = '', ...also) => ({ en, jp: jp.replaceAll(' ', '') + '。', parts: jp.split(' '), extra: extra ? extra.split(' ') : [], also });
// Same sounds, different pitch. The kanji names the clip.
const chopsticks = [['箸', 'はし', 1, 'chopsticks'], ['橋', 'はし', 2, 'bridge']], rain = [['雨', 'あめ', 1, 'rain'], ['飴', 'あめ', 0, 'candy']], salmon = [['鮭', 'さけ', 1, 'salmon'], ['酒', 'さけ', 0, 'alcohol']];

export const lessons = [
  {
    title: 'Saying hello and thanks', can: 'You can greet a neighbor and thank them.', key: 'ありがとうございます。', jpTitle: 'となりのひと',
    kana: { set: 'hiragana', label: 'Hiragana check' },
    words: [
      w('こんにちは', '', 'hello', 0, 'こんにちは。', 'Hello.', 'The last kana is は, but you say it “wa.”'),
      w('ありがとう', '', 'thank you', 2, 'ありがとうございます。', 'Thank you. (polite)'),
      w('はい', '', 'yes', 1, 'はい、どうぞ。', 'Yes, go ahead.'),
    ],
    note: { mark: 'ございます', title: 'Makes your thanks polite', jp: 'ありがとうございます。', hit: 'ございます', en: 'Thank you.', ru: null,
      text: ['ありがとう is for friends. Add ございます for everyone else. It’s the same choice you make between ты and вы.', 'Keep every vowel full. An unstressed Russian о drifts toward а, but a Japanese お never does.'] },
    scene: [s('Neighbor', 'こんにちは。', 'Hello.'), s('You', 'こんにちは。', 'Hello.'), s('Neighbor', 'これ、どうぞ。', 'Here, this is for you.'), s('You', 'ありがとうございます。', 'Thank you.')],
  },
  {
    title: 'Getting someone’s attention', can: 'You can stop someone politely.', key: 'すみません。', jpTitle: 'すみません！',
    kana: { set: 'hiraganaVoiced', label: 'Hiragana with marks' },
    words: [
      w('すみません', '', 'excuse me, sorry', 4, 'すみません！', 'Excuse me!'),
      w('これ', '', 'this', 0, 'これ、どうぞ。', 'Here, this is for you.'),
      w('どうぞ', '', 'go ahead, here you are', 1, 'はい、どうぞ。', 'Yes, go ahead.'),
    ],
    note: { mark: 'すみません', title: 'One word, three jobs', jp: 'すみません！', hit: '', en: 'Excuse me!', ru: null,
      text: ['It gets a stranger’s attention, apologizes for something small, and thanks someone who went out of their way.', 'Think извините, with a little спасибо mixed in.'] },
    scene: [s('You', 'すみません！', 'Excuse me!'), s('Woman', 'はい？', 'Yes?'), s('You', 'これ、どうぞ。', 'Here, this is yours.'), s('Woman', 'あっ、ありがとうございます！', 'Oh, thank you!')],
  },
  {
    title: 'Reading a café menu', can: 'You can order a coffee.', key: 'コーヒー、おねがいします。', jpTitle: 'カフェで',
    kana: { set: 'katakana', label: 'Katakana check' },
    words: [
      w('コーヒー', '', 'coffee', 3, 'コーヒー、おねがいします。', 'A coffee, please.'),
      w('ケーキ', '', 'cake', 1, 'ケーキ、おねがいします。', 'Some cake, please.'),
      w('メニュー', '', 'menu', 1, 'メニュー、おねがいします。', 'The menu, please.'),
    ],
    note: { mark: 'ー', title: 'Hold the vowel for one more beat', jp: 'コーヒー', hit: 'ー', en: 'coffee: ko, o, hi, i', ru: null,
      text: ['コーヒー takes four even beats. Tap them on the table as you say it.', 'To order, name the thing and add おねがいします, “please.”'] },
    scene: [s('Staff', 'いらっしゃいませ。', 'Welcome.'), s('Staff', 'メニューです。どうぞ。', 'Here’s the menu.'), s('You', 'コーヒー、おねがいします。', 'A coffee, please.'), s('Staff', 'はい。', 'Of course.')],
  },
  {
    title: 'Reading shop signs', can: 'You can find a toilet in a hurry.', key: 'トイレは？', jpTitle: 'トイレは？',
    kana: { set: 'katakanaVoiced', label: 'Katakana with marks' },
    words: [
      w('コンビニ', '', 'convenience store', 0, 'あっ、コンビニ！', 'Oh, a convenience store!'),
      w('トイレ', '', 'toilet, restroom', 1, 'トイレは？', 'What about a toilet?'),
      w('レストラン', '', 'restaurant', 1, 'レストランです。', 'It’s a restaurant.'),
    ],
    note: { mark: 'シツ', title: 'Look at how the short strokes line up', jp: 'シ　ン　／　ツ　ソ', hit: '', en: 'shi, n / tsu, so', ru: null,
      text: ['In シ and ン, the short strokes are stacked on the left and the long one sweeps up.', 'In ツ and ソ, the short strokes sit side by side on top and the long one comes down.'] },
    scene: [s('Ken', 'あっ、コンビニ！', 'Oh, a convenience store!'), s('You', 'トイレは？', 'What about a toilet?'), s('Ken', 'あそこ！', 'Over there!'), s('You', 'よかった…', 'Thank goodness…')],
  },
  {
    title: 'In the snack aisle', can: 'You can pick snacks with a friend.', key: 'おちゃ、おねがい。', jpTitle: 'おかし',
    kana: { set: 'combos', label: 'Small ゃ, ゅ, ょ' },
    words: [
      w('おちゃ', 'お茶', 'tea', 0, 'おちゃ、おねがいします。', 'Tea, please.'),
      w('ジュース', '', 'juice', 1, 'ジュースは？', 'What about juice?'),
      w('チョコレート', '', 'chocolate', 3, 'チョコレート、どうぞ。', 'Have some chocolate.'),
    ],
    ear: [['きて', 'come', 'きって', 'stamp'], ['おばさん', 'aunt', 'おばあさん', 'grandmother'], ['ビル', 'building', 'ビール', 'beer']],
    note: { mark: 'っ', title: 'A silent beat', jp: 'きって', hit: 'っ', en: 'stamp', ru: null,
      text: ['Hold still for one beat before the next sound. きて is two beats and きって is three.', 'Skip the pause and you’ve said a different word.'] },
    scene: [s('Ken', 'チョコレート？', 'Chocolate?'), s('You', 'うん！', 'Yeah!'), s('Ken', 'ジュースは？', 'What about juice?'), s('You', 'おちゃ、おねがい。', 'Tea, please.')],
  },
  {
    title: 'Introducing yourself', can: 'You can introduce yourself.', key: 'はじめまして。{me}です。', jpTitle: 'はじめまして',
    words: [
      w('わたし', '私', 'I, me', 0, 'わたしは{me}です。', 'I’m {me}.'),
      w('なまえ', '名前', 'name', 0, 'なまえは{me}です。', 'My name is {me}.'),
      w('ともだち', '友達', 'friend', 0, 'ともだちです。', 'This is my friend.'),
    ],
    note: { mark: 'は', title: 'Says what you’re talking about', jp: 'わたしは{me}です。', hit: 'は', en: 'I’m {me}.', ru: 'Я — {me}.',
      text: ['Russian uses a dash where English needs “am.” Japanese puts は after the topic and closes politely with です.', 'Say this は as “wa.” When it’s obvious who you mean, drop わたしは and just say {me}です.'] },
    scene: [s('Ken', 'ともだちのミカです。', 'This is my friend Mika.'), s('Mika', 'はじめまして。', 'Nice to meet you.'), s('You', 'はじめまして。{me}です。', 'Nice to meet you. I’m {me}.'), s('Mika', 'よろしくおねがいします。', 'I look forward to getting to know you.')],
  },
  {
    title: 'Meeting someone new', can: 'You can ask and answer a simple question.', key: 'がくせいですか。', jpTitle: 'がくせいですか',
    words: [
      w('がくせい', '学生', 'student', 0, 'がくせいです。', 'I’m a student.'),
      w('にほんご', '日本語', 'Japanese (language)', 0, 'にほんごです。', 'It’s Japanese.'),
      w('いいえ', '', 'no', 3, 'いいえ、がくせいです。', 'No, I’m a student.'),
    ],
    ear: [['ビル', 'building', 'ビール', 'beer'], ['おじさん', 'uncle', 'おじいさん', 'grandfather'], ['きて', 'come', 'きって', 'stamp']],
    note: { mark: 'か', title: 'Turns a sentence into a question', jp: 'がくせいですか。', hit: 'か', en: 'Are you a student?', ru: 'Вы студент?',
      text: ['Nothing moves. Russian asks with your voice alone, and Japanese adds か at the end.', 'There’s no word for “you” here. It’s left out when it’s obvious.'] },
    scene: [s('Mika', 'がくせいですか。', 'Are you a student?'), s('You', 'はい、がくせいです。', 'Yes, I’m a student.'), s('You', 'ミカさんは？', 'How about you, Mika?'), s('Mika', 'わたしもです。', 'Me too.'), s('Mika', 'にほんご、じょうずですね！', 'Your Japanese is good!'), s('You', 'ありがとうございます。', 'Thank you.')],
  },
  {
    title: 'Ordering by pointing', can: 'You can order anything you can point at.', key: 'これ、ください。', jpTitle: 'パンやで',
    words: [
      w('それ', '', 'that (near you)', 0, 'それ、ください。', 'That one, please.'),
      w('あれ', '', 'that over there', 0, 'あれはパンですか。', 'Is that over there bread?'),
      w('なに', '何', 'what', 1, 'それはなんですか。', 'What’s that?', 'Before です it shortens to なん.'),
      w('ひとつ', '一つ', 'one (thing)', 2, 'これ、ひとつください。', 'One of these, please.'),
      w('ください', '', 'please give me', 3, 'メニュー、ください。', 'The menu, please.'),
    ],
    note: { mark: 'これ', title: 'Three ways to point', jp: 'それはなんですか。', hit: 'それ', en: 'What’s that, by you?', ru: 'Что это?',
      text: ['これ is near you. それ is near the person you’re talking to. あれ is away from both of you.', 'Russian это and то don’t split it up this way, so picture where the thing is, not how to translate it.'] },
    build: [b('What’s that, by you?', 'それ は なん です か', 'これ'), b('One of these, please.', 'これ ひとつ ください', 'それ'), b('That over there is bread.', 'あれ は パン です', 'これ')],
    scene: [s('Staff', 'いらっしゃいませ。', 'Welcome.'), s('You', 'すみません、それはなんですか。', 'Excuse me, what’s that?'), s('Staff', 'これはメロンパンです。', 'This is melon bread.'), s('You', 'じゃあ、それ、ひとつください。', 'Then one of those, please.'), s('Staff', 'はい、どうぞ。', 'Here you are.')],
  },
  {
    title: 'At the station', can: 'You can ask where anything is.', key: 'トイレはどこですか。', jpTitle: 'えきで',
    words: [
      w('どこ', '', 'where', 1, 'トイレはどこですか。', 'Where is the toilet?'),
      w('えき', '駅', 'station', 1, 'えきはどこですか。', 'Where is the station?'),
      w('あそこ', '', 'over there', 0, 'えきはあそこです。', 'The station is over there.'),
      w('みぎ', '右', 'right', 0, 'みぎです。', 'It’s on the right.'),
      w('ひだり', '左', 'left', 0, 'ひだりです。', 'It’s on the left.'),
    ],
    ear: [['とり', 'bird', 'とおり', 'street'], ['ここ', 'here', 'こうこう', 'high school'], ['おと', 'sound', 'おっと', 'husband']],
    note: { mark: 'どこ', title: 'Asks where', jp: 'トイレはどこですか。', hit: 'どこ', en: 'Where is the toilet?', ru: 'Где туалет?',
      text: ['Name the thing first, then ask. This works for a shop, a platform or a friend.', 'The answer keeps the same shape. Swap どこ for the place and drop か: トイレはあそこです。'] },
    build: [b('Where is the station?', 'えき は どこ です か', 'あそこ'), b('The toilet is over there.', 'トイレ は あそこ です', 'どこ'), b('No, it’s on the left.', 'いいえ ひだり です', 'みぎ')],
    scene: [s('You', 'すみません、トイレはどこですか。', 'Excuse me, where is the toilet?'), s('Staff', 'トイレですか。あそこです。', 'The toilet? It’s over there.'), s('You', 'みぎですか。', 'On the right?'), s('Staff', 'いいえ、ひだりです。', 'No, on the left.'), s('You', 'ありがとうございます。', 'Thank you.')],
  },
  {
    title: 'At the convenience store', can: 'You can say what you’re going to do.', key: 'おにぎりをかいます。', jpTitle: 'コンビニで',
    words: [
      w('かいます', '買います', 'to buy', 3, 'パンをかいます。', 'I’ll buy bread.'),
      w('たべます', '食べます', 'to eat', 3, 'ケーキをたべます。', 'I’ll eat cake.'),
      w('のみます', '飲みます', 'to drink', 3, 'みずをのみます。', 'I’ll drink water.'),
      w('みず', '水', 'water', 0, 'みず、おねがいします。', 'Water, please.'),
      w('おにぎり', '', 'rice ball', 2, 'おにぎり、ひとつください。', 'One rice ball, please.'),
    ],
    note: { mark: 'を', title: 'Marks what you do it to', jp: 'みずをのみます。', hit: 'を', en: 'I drink water.', ru: 'Я пью воду.',
      text: ['Russian changes the ending, вода to воду. Japanese leaves the word alone and adds を after it. Say it “o.”', 'The verb goes last. It never changes for I, you or they, and ます covers both “I drink” and “I’ll drink.”'] },
    build: [b('I drink water.', 'みず を のみます', 'たべます'), b('What will you buy?', 'なに を かいます か', 'です'), b('I’ll eat a rice ball.', 'おにぎり を たべます', 'のみます')],
    scene: [s('Mika', 'なにをかいますか。', 'What are you going to buy?'), s('You', 'おにぎりをかいます。', 'I’ll buy a rice ball.'), s('Mika', 'わたしはパンをかいます。', 'I’ll buy bread.'), s('You', 'コーヒーものみますか。', 'Will you have coffee too?'), s('Mika', 'はい、のみます！', 'Yes, I will!')],
  },
  {
    title: 'Turning down a bag', can: 'You can politely say no.', key: 'いりません。', jpTitle: 'レジで',
    words: [
      w('いります', '要ります', 'to need', 3, 'おはしはいりますか。', 'Do you need chopsticks?'),
      w('ふくろ', '袋', 'bag', 3, 'ふくろ、おねがいします。', 'A bag, please.'),
      w('おはし', 'お箸', 'chopsticks', 2, 'おはし、ください。', 'Chopsticks, please.', 'The お is a polite touch. On its own the word is はし.'),
      w('レシート', '', 'receipt', 2, 'レシート、ください。', 'The receipt, please.'),
      w('だいじょうぶ', '大丈夫', 'all right, I’m fine', 3, 'だいじょうぶです。', 'I’m fine, thanks.', 'Also a soft way to say no thank you.'),
    ],
    ear: [chopsticks, rain, salmon],
    note: { mark: 'ません', title: 'Turns ます into no', jp: 'ふくろはいりません。', hit: 'ません', en: 'I don’t need a bag.', ru: 'Пакет не нужен.',
      text: ['Swap ます for ません: のみます, のみません. It works for every verb.', 'Russian tells you не before the verb. Japanese saves it for the very end, so listen to the last beat.'] },
    build: [b('I don’t need a bag.', 'ふくろ は いりません', 'いります'), b('Do you need a receipt?', 'レシート は いります か', 'いりません'), b('I don’t drink coffee.', 'コーヒー は のみません', 'のみます')],
    scene: [s('Staff', 'ふくろはいりますか。', 'Do you need a bag?'), s('You', 'いいえ、いりません。', 'No, I don’t.'), s('Staff', 'おはしはいりますか。', 'Do you need chopsticks?'), s('You', 'はい、おねがいします。', 'Yes, please.'), s('Staff', 'レシートはいりますか。', 'Do you need the receipt?'), s('You', 'だいじょうぶです。', 'I’m fine, thanks.')],
  },
  {
    title: 'Buying a ticket', can: 'You can say where you’re going.', key: 'きょうとにいきます。', jpTitle: 'きっぷ',
    words: [
      w('いきます', '行きます', 'to go', 3, 'どこにいきますか。', 'Where are you going?'),
      w('きょうと', '京都', 'Kyoto', 1, 'きょうとにいきます。', 'I’m going to Kyoto.'),
      w('とうきょう', '東京', 'Tokyo', 0, 'とうきょうにいきます。', 'I’m going to Tokyo.'),
      w('きっぷ', '切符', 'ticket', 0, 'きっぷ、おねがいします。', 'A ticket, please.'),
      w('あした', '明日', 'tomorrow', 3, 'あした、いきます。', 'I’m going tomorrow.'),
    ],
    note: { mark: 'に', title: 'Points to where you’re headed', jp: 'きょうとにいきます。', hit: 'に', en: 'I’m going to Kyoto.', ru: 'Я еду в Киото.',
      text: ['に comes after the place, where Russian puts в or на before it.', 'This is куда, not где. For где, you’ll meet a different one tomorrow.'] },
    build: [b('I’m going to Kyoto.', 'きょうと に いきます', 'を'), b('Where are you going?', 'どこ に いきます か', 'です'), b('I’m not going to Tokyo.', 'とうきょう に いきません', 'いきます')],
    scene: [s('Mika', 'あした、どこにいきますか。', 'Where are you going tomorrow?'), s('You', 'きょうとにいきます。', 'I’m going to Kyoto.'), s('Mika', 'わたしもきょうとにいきます！', 'I’m going to Kyoto too!'), s('You', 'きっぷはどこでかいますか。', 'Where do you buy tickets?'), s('Mika', 'あそこです。いきましょう！', 'Over there. Let’s go!')],
  },
  {
    title: 'Taking the train', can: 'You can say how you’ll get there.', key: 'でんしゃでいきます。', jpTitle: 'でんしゃで',
    words: [
      w('でんしゃ', '電車', 'train', 0, 'でんしゃでいきます。', 'I’ll go by train.'),
      w('バス', '', 'bus', 1, 'バスでいきます。', 'I’ll go by bus.'),
      w('します', '', 'to do', 2, 'なにをしますか。', 'What are you going to do?'),
      w('よみます', '読みます', 'to read', 3, 'ほんをよみます。', 'I’ll read a book.'),
      w('まんが', '漫画', 'manga, comics', 0, 'まんがをよみます。', 'I’ll read manga.'),
    ],
    ear: [salmon, chopsticks, rain],
    note: { mark: 'で', title: 'Says how you do it, or where', jp: 'バスでいきます。', hit: 'で', en: 'I’ll go by bus.', ru: 'Я поеду автобусом.',
      text: ['For how, it’s the Russian instrumental: автобусом, バスで.', 'It also marks where something happens: でんしゃでよみます, читаю в поезде. So に is куда, and で is где you do something.'] },
    build: [b('I’ll go by bus.', 'バス で いきます', 'に'), b('What will you do?', 'なに を します か', 'で'), b('I’ll read manga on the train.', 'でんしゃ で まんが を よみます', 'に', 'まんが を でんしゃ で よみます')],
    scene: [s('Mika', 'バスでいきますか。', 'Are you going by bus?'), s('You', 'いいえ、でんしゃでいきます。', 'No, I’m going by train.'), s('Mika', 'でんしゃでなにをしますか。', 'What will you do on the train?'), s('You', 'まんがをよみます。', 'I’ll read manga.'), s('Mika', 'わたしはおにぎりをたべます！', 'I’ll eat rice balls!')],
  },
  {
    title: 'On the way to Kyoto', can: 'You can handle a whole conversation.', key: 'きょうとにいきます。', jpTitle: 'きょうとへ',
    words: [],
    note: { mark: 'をにで', title: 'Three small words, three jobs', jp: 'でんしゃできょうとにいきます。', hit: 'に', en: 'I’m going to Kyoto by train.', ru: 'Я еду в Киото поездом.',
      text: ['を is what you do it to. に is where you’re headed. で is how, or where it happens.', 'They stick to the word before them, so the pieces can move around. Only the verb has to stay last.'] },
    build: [b('Excuse me, where is the station?', 'すみません えき は どこ です か', 'あそこ'), b('I’m going to Kyoto by train.', 'でんしゃ で きょうと に いきます', 'を', 'きょうと に でんしゃ で いきます'), b('I’ll drink tea in Kyoto.', 'きょうと で おちゃ を のみます', 'に', 'おちゃ を きょうと で のみます'), b('Where will you buy manga?', 'どこ で まんが を かいます か', 'に', 'まんが を どこ で かいます か'), b('I don’t need a receipt.', 'レシート は いりません', 'です')],
    scene: [s('You', 'すみません、えきはどこですか。', 'Excuse me, where is the station?'), s('Woman', 'あそこです。ひだりです。', 'Over there, on the left.'), s('You', 'ありがとうございます。', 'Thank you.'), s('Woman', 'どこにいきますか。', 'Where are you going?'), s('You', 'きょうとにいきます。', 'I’m going to Kyoto.'), s('Woman', 'いいですね！きょうとでなにをしますか。', 'How nice! What will you do in Kyoto?'), s('You', 'おちゃをのみます。まんがもかいます。', 'I’ll drink tea. I’ll buy manga too.'), s('Woman', 'まんが？', 'Manga?'), s('You', 'はい！でんしゃでよみます。', 'Yes! I’ll read it on the train.'), s('Woman', 'あっ、でんしゃ！', 'Oh, the train!'), s('You', 'あっ！ありがとうございます！', 'Oh! Thank you!')],
  },
];

// Two voices per scene. The main voice plays Mika and other women, and your lines go to whichever voice they don't have.
export const second = 'puck';
export const sceneVoice = (lesson, who) => {
  const women = ['Mika', 'Woman'], main = women.includes(who) || (who === 'You' && !lesson.scene.some((l) => women.includes(l.who)));
  return main ? null : second;
};

export const extras = [
  w('ねこ', '猫', 'cat', 1, 'ねこです。', 'It’s a cat.'),
  w('みせ', '店', 'shop', 2, 'みせはどこですか。', 'Where is the shop?'),
  w('いぬ', '犬', 'dog', 2, 'いぬです。', 'It’s a dog.'),
  w('ホテル', '', 'hotel', 1, 'ホテルはどこですか。', 'Where is the hotel?'),
  w('パン', '', 'bread', 1, 'パンです。', 'It’s bread.'),
  w('きょう', '今日', 'today', 1, 'きょうです。', 'It’s today.'),
  w('あめ', '雨', 'rain', 1, 'きょうはあめです。', 'It’s raining today.'),
  w('かさ', '傘', 'umbrella', 1, 'かさ、どうぞ。', 'Here, take an umbrella.'),
  w('ほん', '本', 'book', 1, 'にほんごのほんです。', 'It’s a Japanese book.'),
  w('さかな', '魚', 'fish', 0, 'さかなです。', 'It’s fish.'),
  w('でんわ', '電話', 'phone', 0, 'でんわです。', 'There’s a phone call.'),
  w('やま', '山', 'mountain', 2, 'やまです。', 'It’s a mountain.'),
  w('うみ', '海', 'sea', 1, 'うみです。', 'It’s the sea.'),
  w('ごはん', 'ご飯', 'rice, a meal', 1, 'ごはんをたべます。', 'I’ll have a meal.'),
  w('ラーメン', '', 'ramen', 1, 'ラーメン、ひとつください。', 'One ramen, please.'),
  w('すし', '寿司', 'sushi', 2, 'すしをたべます。', 'I’ll eat sushi.'),
  w('にく', '肉', 'meat', 2, 'にくはたべません。', 'I don’t eat meat.'),
  w('あさ', '朝', 'morning', 1, 'あさ、コーヒーをのみます。', 'I drink coffee in the morning.'),
  w('よる', '夜', 'night, evening', 1, 'よる、ほんをよみます。', 'I read at night.'),
  w('くるま', '車', 'car', 0, 'くるまでいきます。', 'I’ll go by car.'),
  w('いえ', '家', 'house', 2, 'いえはあそこです。', 'The house is over there.'),
  w('はな', '花', 'flower', 2, 'はなをかいます。', 'I’ll buy flowers.'),
  w('えいが', '映画', 'movie', 1, 'にほんのえいがです。', 'It’s a Japanese movie.'),
  w('おんがく', '音楽', 'music', 1, 'にほんのおんがくです。', 'It’s Japanese music.'),
];
