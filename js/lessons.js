// Week 1. Pitch numbers come from the Kanjium data, except こんにちは, いいえ and これ, which use the usual flat or NHK-style reading.
const w = (kana, kanji, en, accent, ex, exEn, note) => ({ id: kana + '|' + kanji, kana, kanji, en, accent, ex, exEn, note });
const s = (who, jp, en) => ({ who, jp, en });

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
];

// Two voices per scene. The main voice plays Mika and other women, and your lines go to whichever voice they don't have.
export const second = 'puck';
export const sceneVoice = (lesson, who) => {
  const women = ['Mika', 'Woman'], main = women.includes(who) || (who === 'You' && !lesson.scene.some((l) => women.includes(l.who)));
  return main ? null : second;
};

export const extras = [
  w('みず', '水', 'water', 0, 'みず、おねがいします。', 'Water, please.'),
  w('えき', '駅', 'station', 1, 'えきはどこですか。', 'Where is the station?'),
  w('ねこ', '猫', 'cat', 1, 'ねこです。', 'It’s a cat.'),
  w('まんが', '漫画', 'manga, comics', 0, 'にほんのまんがです。', 'It’s a Japanese manga.'),
  w('でんしゃ', '電車', 'train', 0, 'でんしゃです。', 'It’s a train.'),
  w('きっぷ', '切符', 'ticket', 0, 'きっぷ、おねがいします。', 'A ticket, please.'),
  w('みせ', '店', 'shop', 2, 'みせはどこですか。', 'Where is the shop?'),
  w('いぬ', '犬', 'dog', 2, 'いぬです。', 'It’s a dog.'),
  w('ホテル', '', 'hotel', 1, 'ホテルはどこですか。', 'Where is the hotel?'),
  w('バス', '', 'bus', 1, 'バスはどこですか。', 'Where is the bus?'),
  w('パン', '', 'bread', 1, 'パンです。', 'It’s bread.'),
  w('きょう', '今日', 'today', 1, 'きょうです。', 'It’s today.'),
  w('あした', '明日', 'tomorrow', 3, 'あしたです。', 'It’s tomorrow.'),
  w('あめ', '雨', 'rain', 1, 'きょうはあめです。', 'It’s raining today.'),
  w('かさ', '傘', 'umbrella', 1, 'かさ、どうぞ。', 'Here, take an umbrella.'),
  w('ほん', '本', 'book', 1, 'にほんごのほんです。', 'It’s a Japanese book.'),
  w('さかな', '魚', 'fish', 0, 'さかなです。', 'It’s fish.'),
  w('でんわ', '電話', 'phone', 0, 'でんわです。', 'There’s a phone call.'),
  w('やま', '山', 'mountain', 2, 'やまです。', 'It’s a mountain.'),
  w('うみ', '海', 'sea', 1, 'うみです。', 'It’s the sea.'),
];
