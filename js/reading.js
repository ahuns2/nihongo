// Simple words to sound out, on top of the lesson words. Each is: kana, kanji (or -), pitch, meaning.
import { lessons, extras } from './lessons.js';
import { beats } from './kana.js';
const notes = { イクラ: 'From Russian икра.', ノルマ: 'From Russian норма.', アルバイト: 'From German Arbeit, “work.”' };
export const readingWords = `
  とり 鳥 0 bird; うし 牛 0 cow; うま 馬 2 horse; ぶた 豚 0 pig; くま 熊 2 bear; さる 猿 1 monkey; かめ 亀 1 turtle; へび 蛇 1 snake; うさぎ 兎 0 rabbit; きつね 狐 0 fox; たぬき 狸 1 raccoon dog; かえる 蛙 0 frog; むし 虫 0 bug; かに 蟹 0 crab; えび 海老 0 shrimp; いか 烏賊 0 squid; たこ 蛸 1 octopus; くじら 鯨 0 whale;
  りんご 林檎 0 apple; みかん 蜜柑 1 mandarin orange; いちご 苺 0 strawberry; ぶどう 葡萄 0 grapes; もも 桃 0 peach; すいか 西瓜 0 watermelon; たまご 卵 2 egg; こめ 米 2 rice (uncooked); しお 塩 2 salt; さとう 砂糖 2 sugar; しょうゆ 醤油 0 soy sauce; みそ 味噌 1 miso; やさい 野菜 0 vegetables; そば 蕎麦 1 soba noodles; うどん 饂飩 0 udon noodles; さら 皿 0 plate; とうふ 豆腐 0 tofu;
  めがね 眼鏡 1 glasses; ぼうし 帽子 0 hat; かぎ 鍵 2 key; とけい 時計 0 clock, watch; いす 椅子 0 chair; つくえ 机 0 desk; まど 窓 1 window; かべ 壁 0 wall; ゆか 床 0 floor; にわ 庭 0 garden; かみ 紙 2 paper; はさみ 鋏 3 scissors; かがみ 鏡 3 mirror; ふとん 布団 0 futon; まくら 枕 1 pillow; おふろ お風呂 2 bath; はこ 箱 0 box; てがみ 手紙 0 letter; にもつ 荷物 1 luggage; きもの 着物 0 kimono; ゆびわ 指輪 0 ring;
  そら 空 1 sky; くも 雲 1 cloud; ほし 星 0 star; つき 月 2 moon; かぜ 風 0 wind; かわ 川 2 river; もり 森 0 forest; くさ 草 2 grass; いし 石 2 stone; いけ 池 2 pond; しま 島 2 island; みなと 港 0 harbor; はる 春 1 spring; あき 秋 1 autumn; さくら 桜 0 cherry blossom; ひかり 光 3 light; かげ 影 1 shadow; ふね 船 1 ship; むら 村 2 village; ちず 地図 1 map;
  あか 赤 1 red; あお 青 1 blue; しろ 白 1 white; きいろ 黄色 0 yellow; みどり 緑 1 green; ちゃいろ 茶色 0 brown;
  あたま 頭 3 head; かお 顔 0 face; みみ 耳 2 ear; くち 口 0 mouth; かた 肩 1 shoulder; うで 腕 2 arm; ゆび 指 2 finger; あし 足 2 foot, leg; せなか 背中 0 back; ちち 父 1 my father; はは 母 1 my mother; あね 姉 0 my older sister; あに 兄 1 my older brother; こども 子供 0 child; おとな 大人 0 adult; おとこ 男 3 man; おんな 女 3 woman;
  うた 歌 2 song; おどり 踊り 0 dance; ゆめ 夢 2 dream; うそ 嘘 1 lie; まえ 前 1 front, before; うしろ 後ろ 0 behind; うえ 上 0 above; した 下 0 below; よこ 横 0 side; むかし 昔 0 long ago; こたえ 答え 2 answer; でぐち 出口 1 exit; りょかん 旅館 0 Japanese inn; りょこう 旅行 0 trip;
  おに 鬼 2 demon, ogre; にんじゃ 忍者 1 ninja; まつり 祭り 0 festival; はなび 花火 1 fireworks; じんじゃ 神社 1 shrine; おてら お寺 0 temple; おばけ お化け 2 ghost; ひみつ 秘密 0 secret; ちから 力 3 power; こころ 心 3 heart, mind; せかい 世界 1 world; まほう 魔法 0 magic; たから 宝 3 treasure; なみだ 涙 1 tears; えがお 笑顔 1 smile; ほのお 炎 1 flame; かたな 刀 3 sword; いのち 命 1 life; なかま 仲間 3 companion, crew; みらい 未来 1 future; うちゅう 宇宙 1 space; ちきゅう 地球 0 the Earth;
  さむらい 侍 0 samurai; たべもの 食べ物 3 food; のみもの 飲み物 3 drink; くだもの 果物 2 fruit; どうぶつ 動物 0 animal; にわとり 鶏 0 chicken; こうえん 公園 0 park; だいがく 大学 0 university; としょかん 図書館 2 library; ゆうびんきょく 郵便局 3 post office; ぎんこう 銀行 0 bank; くうこう 空港 0 airport; ひこうき 飛行機 2 airplane; じてんしゃ 自転車 2 bicycle; しんかんせん 新幹線 3 bullet train; ちかてつ 地下鉄 0 subway; こうさてん 交差点 0 intersection; いりぐち 入口 0 entrance; おんせん 温泉 0 hot spring;
  たいよう 太陽 1 sun; むらさき 紫 2 purple; いもうと 妹 4 little sister; おとうと 弟 4 little brother; おかあさん お母さん 2 mother; おとうさん お父さん 2 father; おにいさん お兄さん 2 older brother; おねえさん お姉さん 2 older sister; たんじょうび 誕生日 3 birthday; びじゅつかん 美術館 3 art museum; どうぶつえん 動物園 4 zoo; すいぞくかん 水族館 4 aquarium; きょうしつ 教室 0 classroom; しゅくだい 宿題 0 homework; しつもん 質問 0 question; えんぴつ 鉛筆 0 pencil; れいぞうこ 冷蔵庫 3 fridge; てぶくろ 手袋 2 gloves; くつした 靴下 2 socks; おりがみ 折り紙 0 origami; かみなり 雷 3 thunder; ゆうがた 夕方 0 evening;
  にちようび 日曜日 3 Sunday; げつようび 月曜日 3 Monday; きんようび 金曜日 3 Friday; まいにち 毎日 1 every day; あさごはん 朝ご飯 3 breakfast; ひるごはん 昼ご飯 3 lunch; みそしる 味噌汁 3 miso soup; やきとり 焼き鳥 0 grilled chicken skewers; おこのみやき お好み焼き 0 savory pancake; たこやき たこ焼き 0 octopus balls; ぎゅうにゅう 牛乳 0 milk; ぼうけん 冒険 0 adventure; かいじゅう 怪獣 0 giant monster; ようかい 妖怪 0 spirit, monster; しゅじんこう 主人公 2 main character; ゆうれい 幽霊 1 ghost; まんげつ 満月 1 full moon; にんぎょう 人形 0 doll; ものがたり 物語 3 story; きょうりゅう 恐竜 0 dinosaur;
  テレビ - 1 TV; カメラ - 1 camera; ラジオ - 1 radio; バナナ - 1 banana; トマト - 1 tomato; レモン - 1 lemon; メロン - 1 melon; サラダ - 1 salad; ピザ - 1 pizza; パスタ - 1 pasta; ハム - 1 ham; チーズ - 1 cheese; バター - 1 butter; ミルク - 1 milk; ビール - 1 beer; ワイン - 1 wine; アイス - 1 ice cream; カレー - 0 curry; スープ - 1 soup; ポテト - 1 potato, fries; キウイ - 1 kiwi; イクラ - 0 salmon roe;
  ドア - 1 door; ベッド - 1 bed; テスト - 1 test; クラス - 1 class; ペン - 1 pen; ノート - 1 notebook; ゲーム - 1 game; ボール - 0 ball; ゴルフ - 1 golf; テニス - 1 tennis; ダンス - 1 dance; ピアノ - 0 piano; ギター - 1 guitar; シャツ - 1 shirt; ズボン - 2 pants; コート - 1 coat; ボタン - 0 button; タオル - 1 towel; シャワー - 1 shower; ソファ - 1 sofa; ナイフ - 1 knife; コップ - 0 cup, glass; カップ - 1 cup, mug; パンダ - 1 panda; ゴリラ - 1 gorilla; コアラ - 1 koala; ガラス - 0 glass (the material); プール - 1 pool; ビル - 1 building;
  ガム - 1 gum; ガイド - 1 guide; サイズ - 1 size; カード - 1 card; レジ - 1 cash register; ニュース - 1 news; ドラマ - 1 TV drama; マスク - 1 mask; ペット - 1 pet; デート - 1 date; クイズ - 1 quiz; ピンク - 1 pink; サウナ - 1 sauna; アプリ - 0 app; メール - 1 email; バイク - 1 motorcycle; スマホ - 0 smartphone; ロシア - 1 Russia; カナダ - 1 Canada; ドイツ - 1 Germany; ノルマ - 1 quota;
  スカート - 2 skirt; ネクタイ - 1 necktie; ポケット - 2 pocket; フォーク - 1 fork; スプーン - 2 spoon; ライオン - 0 lion; ペンギン - 0 penguin; ヒーロー - 1 hero; ロボット - 1 robot; パーティー - 1 party; オレンジ - 2 orange; マフラー - 1 scarf; ケチャップ - 2 ketchup; マヨネーズ - 3 mayonnaise; パスワード - 3 password; タクシー - 1 taxi; トラック - 2 truck; スーツケース - 4 suitcase; パスポート - 3 passport; エレベーター - 3 elevator; エスカレーター - 4 escalator; スーパー - 1 supermarket; デパート - 2 department store; アパート - 2 apartment; ハンバーガー - 3 hamburger; サンドイッチ - 4 sandwich; アイスクリーム - 5 ice cream;
  パソコン - 0 computer; インターネット - 5 internet; キーボード - 3 keyboard; プレゼント - 2 present; クリスマス - 3 Christmas; サッカー - 1 soccer; スポーツ - 2 sports; ピクニック - 1 picnic; キャンプ - 1 camping; カラオケ - 0 karaoke; チケット - 2 ticket; ポップコーン - 4 popcorn; ヘリコプター - 3 helicopter; ロケット - 2 rocket; アルバイト - 3 part-time job; ストーブ - 2 heater; ドライヤー - 0 hair dryer; シャンプー - 1 shampoo; ティッシュ - 1 tissue; ヨーロッパ - 3 Europe; アメリカ - 0 America; フランス - 0 France; イタリア - 0 Italy; スペイン - 2 Spain; ロンドン - 1 London; ニューヨーク - 3 New York
`.trim().split(/;\s*/).map((x) => {
  const [, kana, kanji, accent, en] = x.match(/^(\S+) (\S+) (\d) (.+)$/);
  return { id: kana + '|' + (kanji === '-' ? '' : kanji), kana, kanji: kanji === '-' ? '' : kanji, accent: +accent, en, ...(notes[kana] && { note: notes[kana] }) };
});
// こんにちは isn’t said the way it’s spelled, and うん and ううん are more noise than word.
const skip = ['こんにちは', 'うん', 'ううん'];
export const readable = [...lessons.flatMap((l) => l.words), ...extras, ...readingWords].filter((w) => !skip.includes(w.kana));
const isKatakana = (w) => /[ァ-ヶ]/.test(w.kana);
export const pool = ({ kind = 'both', long = false }) => readable.filter((w) => (kind === 'both' || isKatakana(w) === (kind === 'katakana')) && beats(w.kana).length > 3 === long);

// A shuffled pile. Words with characters you miss tend to come sooner, and words you just read go last.
export function pile(state, options, random = Math.random) {
  const rank = (w) => random() - (beats(w.kana).some((b) => state.weak[b]) ? 0.4 : 0) + (state.read.includes(w.id) ? 2 : 0);
  return pool(options).map((w) => [rank(w), w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
}

// What to learn after the lesson words. The most useful come first, and the rest are mixed so lookalike topics don't arrive together.
const useful = 'まえ パスポート たまご まいにち くち チケット うえ やさい タクシー こども にちようび テレビ あたま くうこう しお ちず たべもの おとこ カード あし スーパー おかあさん でぐち ゲーム はこ のみもの なかま ビール した にもつ みみ しつもん サイズ おんな まど いりぐち アイス きんようび カメラ おとうさん こうえん かぎ うしろ ニュース て てがみ りょこう スマホ さとう いのち おんせん シャワー ゆめ かお ぎんこう レジ うそ とけい せかい カレー おねえさん ちかてつ ひみつ シャツ くだもの かぜ しんかんせん ちから ドア りょかん こころ あさごはん アプリ にわ たんじょうび'.split(' ');
export const learnNext = [...useful.map((k) => readingWords.find((w) => w.kana === k)).filter(Boolean), ...readingWords.map((w, i) => [(i * 37) % readingWords.length, w]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).filter((w) => !useful.includes(w.kana))];
