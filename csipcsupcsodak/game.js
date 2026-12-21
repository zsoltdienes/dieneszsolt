const GAME_VERSION = '1.0';

const menuScreen = document.querySelector('#menu-screen');
const continueButton = document.querySelector('#continue-button');
const startButton = document.querySelector('#start-button');
const codexScreen = document.querySelector('#codex-screen');
const settingsScreen = document.querySelector('#settings-screen');
const creditsScreen = document.querySelector('#credits-screen');
const extrasScreen = document.querySelector('#extras-screen');
const gameScreen = document.querySelector('#game-screen');
const appShell = document.querySelector('.app-shell');
const rotatePhone = document.querySelector('#rotate-phone');
const phoneControls = document.querySelector('.phone-controls');
const isTablet = /iPad|Tablet|Android(?!.*Mobile)/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints > 1 && /Macintosh/i.test(navigator.userAgent));
const isPhone = !isTablet && (
  navigator.userAgentData?.mobile ||
  /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(navigator.userAgent) ||
  (matchMedia('(pointer: coarse)').matches && Math.min(screen.width, screen.height) < 600)
);
const touchLayout = isPhone || isTablet;
const fullscreenAvailable = document.fullscreenEnabled ?? document.webkitFullscreenEnabled;

function syncPhoneOrientation() {
  const portrait = matchMedia('(orientation: portrait)').matches;
  phoneControls.hidden = portrait;
  if (portrait) {
    stopWalking();
    rotatePhone.showModal();
  } else {
    rotatePhone.close();
  }
}
const world = document.querySelector('#world');
const player = document.querySelector('#player');
const flower = document.querySelector('#collectible-flower');
const worldTrack = document.querySelector('#world-track');
const interactionMessage = document.querySelector('#interaction-message');
const languageSelect = document.querySelector('#language-select');
const graphicsSelect = document.querySelector('#graphics-select');
const soundToggle = document.querySelector('#sound-toggle');
let worldObjectScale = 1;
const referenceWorldHeight = 550;
const outdoorCharacterScale = 1.3;
const codexAssets = {
  en: { src: 'assets/webp/kalankodex_en.webp', alt: 'Character guide to Mrs. Spoon Pepperpot and friends' },
  hu: { src: 'assets/webp/kalankodex_hu.webp', alt: 'KALÁN KODEX — a játék szereplői' },
  ja: { src: 'assets/webp/kalankodex_jp.webp', alt: 'スプーンおばさんの登場人物図鑑' },
};

const text = {
  en: {
    loading: 'Loading', loadFailed: 'Image loading failed.', retry: 'Retry',
    introPrompt: 'Click to continue!\n(Press F to enter full-screen mode!)',
    touchIntro: 'Tap to continue!',
    touchFullscreen: 'Tap the main menu background or the center of the game screen to toggle full screen.',
    touchRecommendation: 'Recommended: desktop view (PC/laptop)',
    graphics: 'GRAPHICS STYLE',
    resume: 'CONTINUE',
    title: 'MRS. PEPPER POT', subtitle: 'The video game', mainMenu: 'Main menu', start: 'START', codex: 'SPOON CODEX', settings: 'SETTINGS', credits: 'CREDITS', soon: 'SOON', version: 'version', creditsTitle: 'CREDITS', creditsIntro: 'This game is based on the animated series (1983-1984) Mrs. Pepper Pot.', creditsStory: 'Story, concept: Zsolt Dienes (zsolt.dienes@gmail.com)', creditsArt: 'Graphics, implementation: Chat GPT (Codex, GPT-6.3 Astra)', creditsMusic: 'Music: Suno AI', creditsSeriesMusic: 'Music for the Hungarian-language version of the animated series: János Novák, Viktória Eszményi, Gábor Heilig', extras: 'EXTRAS', extrasTitle: 'EXTRAS', extrasYoutube: 'Mrs. Pepper Pot on YouTube', extrasComic: 'Mrs. Pepper Pot comic in Hungarian (issue 1)',
    settingsTitle: 'SETTINGS', sound: 'SOUND', language: 'SUBTITLE LANGUAGE', fullscreen: 'FULL SCREEN', off: 'OFF', on: 'ON', backMain: '← BACK TO MAIN MENU',
    exit: '← EXIT GAME', exitHint: 'Exit the game', codexBack: '← BACK TO MAIN PAGE', gameArea: 'Game area. Move with the arrow keys or WASD.', movement: 'OR WASD TO MOVE', interactionBefore: ', ', interactionAfter: ' ENTER TO INTERACT', spaceInstruction: 'SPACE TO CHANGE MRS. PEPPER POT’S SIZE', spaceAria: 'Space key',
    scenes: ['PLACE 1', 'PLACE 2', 'PLACE 3', 'PLACE 4', 'PLACE 5', 'PLACE 6', 'PLACE 7', 'PLACE 8'], flower: 'Pink flower', praise: 'Wow, what a beautiful flower!', mailboxEmpty: 'The mailbox is empty.', mailboxLetter: 'Well, there really is an envelope in the mailbox. Mrs. Pepper Pot puts it away.', miniShrunk: 'Mrs. Pepper Pot has shrunk! She can only talk to the animals now!', miniGrown: 'Mrs. Pepper Pot has grown back to her normal size! She can only talk to people now!', concertBoundary: '(Oh, the village concert is starting soon! I can’t wander around; I have to go back!)', barnLocked: "I can't get in with this blasted padlock.", barnNeedKey: 'I have to get into the barn! Paprika must have the key!', barnOpened: 'Got it! I opened the barn door!', mouseHoleTooLarge: "Darn this mouse hole! Paprika should have boarded it up ages ago.", mouseHoleBeforeCheese: "Oh, a mouse hole! I don't feel like crawling into one!", miniKalanQuiet: "I'd better not draw attention to myself while I'm this tiny...", paprikaBeforePetrezselyem: 'Kalán, what is all this crying about? Would you go and check?', paprikaAfterPetrezselyem: 'Poor child, I hope her pacifier turns up soon.', petrezselyemFirst: 'Mrs. Pepper Pot! My little sister Csopp lost her pacifier! Would you help me find it?', petrezselyemSearching: 'I did not let Csopp wander far, so her pacifier must be somewhere nearby!', petrezselyemHasPacifier: 'Thank you so much, Mrs. Pepper Pot! Please give the pacifier to Csopp; she will be so happy!', petrezselyemAfter: 'Thank you very much, dear Mrs. Pepper Pot!', csoppBeforePacifier: 'Waaaah... (painful child crying)', csoppAfterPacifier: 'Goo-goo (baby babbling)', interactions: { kleo: 'Cat', gomboc: 'Dog', lili: 'Lili', paprika: 'Paprika', bjorn: 'Bjorn Halken', egermama: 'Mouse Mama', petrezselyem: 'Petrezselyem', csopp: 'Csopp' }, player: 'Mrs. Pepper Pot, the player character',
    paprika: 'Paprika', lili: 'Lili', kleo: 'Kleo, the cat', gomboc: 'Gomboc, the dog', petrezselyem: 'Petrezselyem', csopp: 'Csopp', bjorn: 'Bjorn Halken', egermama: 'Mouse Mama',
  },
  hu: {
    loading: 'Betöltés', loadFailed: 'Nem sikerült betölteni a képeket.', retry: 'Újra',
    introPrompt: 'Kattints a játék elindításához!\n(nyomd meg az F gombot a teljes képernyős módhoz!)',
    touchIntro: 'Koppints a játék elindításához!',
    touchFullscreen: 'A teljes képernyő váltásához koppints a főmenü hátterére vagy a játéktér közepére.',
    touchRecommendation: 'ajánlott: asztali nézet (PC/notebook)',
    graphics: 'GRAFIKAI STÍLUS',
    resume: 'FOLYTATÁS',
    title: 'CSIP-CSUP CSODÁK', subtitle: 'A videojáték', mainMenu: 'Főmenü', start: 'START', codex: 'KALÁN KODEX', settings: 'BEÁLLÍTÁSOK', credits: 'KÉSZÍTŐK', soon: 'HAMAROSAN', version: 'verziószám', creditsTitle: 'KÉSZÍTŐK', creditsIntro: 'Ez a játék a Csip-csup csodák című mesesorozat (1983-1984) alapján készült.', creditsStory: 'Sztori, koncepció: Dienes Zsolt (zsolt.dienes@gmail.com)', creditsArt: 'Grafika, implementáció: Chat GPT (Codex, GPT-6.3 Astra)', creditsMusic: 'Zenék: Suno AI', creditsSeriesMusic: 'A rajzfilmsorozat magyar változatának zenéje: Novák János, Eszményi Viktória és Heilig Gábor', extras: 'EXTRÁK', extrasTitle: 'EXTRÁK', extrasYoutube: 'Csip-csup csodák a YouTube-on', extrasComic: 'Csip-csup csodák képregény magyarul (1. szám)',
    settingsTitle: 'BEÁLLÍTÁSOK', sound: 'HANG', language: 'FELIRAT NYELVE', fullscreen: 'TELJES KÉPERNYŐ', off: 'KI', on: 'BE', backMain: '← VISSZA A FŐMENÜBE',
    exit: '← KILÉPÉS A JÁTÉKBÓL', exitHint: 'Kilépés a játékból', codexBack: '← VISSZA A FŐOLDALRA', gameArea: 'Játéktér. Mozgás a nyílbillentyűkkel vagy a WASD gombokkal.', movement: 'VAGY WASD A MOZGÁSHOZ', interactionBefore: ', ', interactionAfter: ' ENTER AZ INTERAKCIÓHOZ', spaceInstruction: 'SZÓKÖZ KALÁN NÉNI MÉRETVÁLTOZÁSÁHOZ', spaceAria: 'Szóköz billentyű',
    scenes: ['HELYSZÍN 1', 'HELYSZÍN 2', 'HELYSZÍN 3', 'HELYSZÍN 4', 'HELYSZÍN 5', 'HELYSZÍN 6', 'HELYSZÍN 7', 'HELYSZÍN 8'], flower: 'Rózsaszín virág', praise: 'Jajj, milyen szép ez a virág!', mailboxEmpty: 'A postaláda üres.', mailboxLetter: 'Nahát, valóban van egy boríték a postaládában, amit Kalán néni el is tesz.', miniShrunk: 'Kanál néni összement! Így csak az állatokkal tud beszélni!', miniGrown: 'Kalán néni ismét megnőtt! Így csak az emberekkel tud beszélni!', concertBoundary: '(Jajj, nemsokára kezdődik a falunapi koncert! Nem érek rá bóklászni, vissza kell mennem!)', barnLocked: 'Nem tudok bemenni ettől a fránya lakattól.', barnNeedKey: 'Be kell jutnom a pajtába! Bizonyára Paprikánál van a kulcs!', barnOpened: 'Megvan! Kinyitottam a pajta ajtaját!', mouseHoleTooLarge: 'A fene egye meg ezt az egérlyukat, Paprikának már rég be kellett volna deszkáznia.', mouseHoleBeforeCheese: 'Jajj, egy egérlyuk! Semmi kedvem bemászni egy egérlyukba!', miniKalanQuiet: 'Jobb lesz, ha inkább nem hívom fel magamra a figyelmet, mikor ilyen picike vagyok...', paprikaBeforePetrezselyem: 'Kalán, mi ez a nagy sírás rívás? Megnéznéd?', paprikaAfterPetrezselyem: 'Szegény gyermek, remélem hamarosan előkerül a cumija.', petrezselyemFirst: 'Kalán néni! A kishúgom, Csöpp elveszítette a cumiját! Nem tetszene segíteni megkeresni?', petrezselyemSearching: 'Nem hagytam Csöppöt messzire elbóklászni, szóval a cuminak is valahol a közelben kell lennie!', petrezselyemHasPacifier: 'Nagyon köszönöm Kalán néni! Tessék csak odaadni a cumit Csöppnek, nagyon fog neki örülni!', petrezselyemAfter: 'Köszönjük szépen, drága Kalán néni!', csoppBeforePacifier: 'Oooo-ááááááááá... (fájdalmas gyereksírás)', csoppAfterPacifier: 'Gügy-gügy (gügyögés)', interactions: { kleo: 'cica', gomboc: 'kutya', lili: 'Lili', paprika: 'Paprika bácsi', bjorn: 'Björn Halken', egermama: 'Egérmama', petrezselyem: 'Petrezselyem', csopp: 'Csöpp' }, player: 'Kalán néni, a játékos karaktere',
    paprika: 'Paprika bácsi', lili: 'Lili', kleo: 'Kleó, a cica', gomboc: 'Gombóc, a kutya', petrezselyem: 'Petrezselyem', csopp: 'Csöpp', bjorn: 'Bjorn Halken', egermama: 'Egérmama',
  },
  ja: {
    loading: '読み込み中', loadFailed: '画像を読み込めませんでした。', retry: '再試行',
    introPrompt: 'クリックして続ける\n（Fキーを押すと全画面表示になります！）',
    touchIntro: 'タップして続ける',
    touchFullscreen: 'メインメニューの背景かゲーム画面の中央をタップすると全画面表示を切り替えられます。',
    touchRecommendation: '推奨：デスクトップ表示（PC／ノートPC）',
    graphics: 'グラフィックスタイル',
    resume: 'つづきから',
    title: 'スプーンおばさん', subtitle: 'ゲーム', mainMenu: 'メインメニュー', start: 'はじめる', codex: 'スプーン図鑑', settings: '設定', credits: 'クレジット', soon: '近日公開', version: 'バージョン', creditsTitle: 'クレジット', creditsIntro: 'このゲームはアニメシリーズ（1983-1984年）「スプーンおばさん」をもとに制作されました。', creditsStory: 'ストーリー・コンセプト：Dienes Zsolt (zsolt.dienes@gmail.com)', creditsArt: 'グラフィック・実装：Chat GPT (Codex, GPT-6.3 Astra)', creditsMusic: '音楽：Suno AI', creditsSeriesMusic: 'アニメシリーズのハンガリー語版の音楽：János Novák、Viktória Eszményi、Gábor Heilig', extras: 'エクストラ', extrasTitle: 'エクストラ', extrasYoutube: 'YouTubeのスプーンおばさん', extrasComic: 'スプーンおばさんのハンガリー語コミック（第1号）',
    settingsTitle: '設定', sound: 'サウンド', language: '字幕の言語', fullscreen: '全画面表示', off: 'オフ', on: 'オン', backMain: '← メインメニューに戻る',
    exit: '← ゲームを終了', exitHint: 'ゲームを終了', codexBack: '← メインページに戻る', gameArea: 'ゲーム画面。矢印キーまたはWASDで移動します。', movement: 'またはWASDで移動', interactionBefore: '、', interactionAfter: ' ENTERキーで調べる', spaceInstruction: 'スペースキーでスプーンおばさんの大きさを変更', spaceAria: 'スペースキー',
    scenes: ['場所 1', '場所 2', '場所 3', '場所 4', '場所 5', '場所 6', '場所 7', '場所 8'], flower: 'ピンクの花', praise: 'わあ、なんてきれいなお花！', mailboxEmpty: '郵便受けは空です。', mailboxLetter: 'あら、本当に郵便受けに封筒がある。スプーンおばさんはそれをしまいます。', miniShrunk: 'スプーンおばさんは小さくなった！これで動物とだけ話せる！', miniGrown: 'スプーンおばさんは元の大きさに戻った！これで人とだけ話せる！', concertBoundary: '（あら、もうすぐ村祭りのコンサートが始まる！寄り道している暇はない、戻らなくちゃ！）', barnLocked: 'この忌々しい南京錠のせいで中に入れない。', barnNeedKey: '納屋に入らなくちゃ！鍵はきっとパプリカが持っているはず！', barnOpened: 'やった！納屋の扉を開けた！', mouseHoleTooLarge: 'この忌々しいネズミ穴め！パプリカはとっくに板で塞いでおくべきだった。', mouseHoleBeforeCheese: 'あっ、ネズミの穴！中に入るなんて嫌だな！', miniKalanQuiet: 'こんなに小さい時は、目立たないようにした方がいいかな…', paprikaBeforePetrezselyem: 'カラン、どうしてそんなに泣いているの？様子を見てきてくれる？', paprikaAfterPetrezselyem: 'かわいそうな子。おしゃぶりが早く見つかるといいね。', petrezselyemFirst: 'スプーンおばさん！妹のチョップがおしゃぶりをなくしたの！一緒に探してくれない？', petrezselyemSearching: 'チョップを遠くまで行かせなかったから、おしゃぶりも近くにあるはず！', petrezselyemHasPacifier: '本当にありがとう、スプーンおばさん！チョップにおしゃぶりを渡してあげて。きっと喜ぶわ！', petrezselyemAfter: '本当にありがとう、優しいスプーンおばさん！', csoppBeforePacifier: 'うわーん…（痛そうな泣き声）', csoppAfterPacifier: 'あーうー（赤ちゃんの喃語）', interactions: { kleo: '猫', gomboc: '犬', lili: 'リリ', paprika: 'パプリカさん', bjorn: 'ビョルン・ハルケン', egermama: 'ネズミのお母さん', petrezselyem: 'パセリ', csopp: 'チョップ' }, player: 'スプーンおばさん（プレイヤー）',
    paprika: 'パプリカ', lili: 'リリ', kleo: 'クレオ（猫）', gomboc: 'ゴンボツ（犬）', petrezselyem: 'パセリ', csopp: 'チョップ', bjorn: 'ビョルン・ハルケン', egermama: 'ネズミのお母さん',
  },
};

const storyText = {
  hu: {
    animalSize: 'Kalán néni csak összetöpörödött méretben érti és beszéli az állatok nyelvét…',
    personSize: 'Jobb lesz, ha nem hívom fel magamra a figyelmet, amíg ilyen picike vagyok.',
    burrowSize: 'Itt talán most nem volna jó ötlet átváltozni…',
    paprikaFirst: 'Kalán, mi ez a nagy sírás-rívás?',
    paprikaAfterPetrezselyem: 'Szegény gyermek, remélem hamarosan meglesz a cumija.',
    paprikaPacifier: 'Add már oda a cumit annak a gyermeknek, szétmegy a fejem a sok sírástól!',
    paprikaKey: 'Tessék Kalán, itt a pajta kulcsa. Bár nem tudom, mit keresne ott egy cumi…',
    paprikaEnd: 'Ez nem zene, Kalán! Ez zaj és üvöltözés! Förtelmes!',
    petrezselyemFirst: 'Jajj Kalán néni, Csöpp elveszítette a cumiját! Tetszene nekünk segíteni megkeresni?',
    petrezselyemTissue: 'Tessék Kalán néni, itt van Csöpp zsebkendője! Ezt tessék odaadni Gombóc kutyusnak!',
    petrezselyemPacifier: 'Jajj de jó, Kalán néni, sikerült megtalálni a cumit? Tessék odaadni Csöppnek, nagyon fog neki örülni!',
    petrezselyemEnd: 'Nagyon köszönjük a segítséget Kalán néni!',
    csoppCry: 'OOOO-ÁÁÁÁÁÁÁÁ…', csoppHappy: 'Gügy gyügy gügy…',
    liliBefore: 'Én nem láttam semmilyen cumit Kalán néni, de ha látok egyet, azonnal szólok!',
    liliPacifier: 'Nahát, Kalán néni! Sikerült megszerezni a Cumit? Tessék odaadni Csöppnek!',
    liliLetter: 'Gratulálok Kalán néni, nagyon ügyes volt! Egyébként mielőtt eljöttem, láttam a postást, hogy valamit bedobott Kalán néni postaládájába…',
    kleoBefore: 'Nyaú, jó napot, Kalán néni! Ha esetleg eltűnt egy hal a hűtőből, az nem én voltam!',
    kleoTip: 'Nyaú, én nem láttam a cumit Kalán néni. De ha adhatok egy tippet, a kutyák egész ügyesek abban, hogy szaglás alapján tárgyakat keressenek.',
    kleoAfterTissue: 'Nyaú, jó napot, Kalán néni! Ha esetleg eltűnt egy hal a hűtőből, az nem én voltam!',
    kleoEnd: 'Nyaú, örülök, hogy jó tippet adtam!',
    gombocBefore: 'Vau-vau! Jó napot, Kalán néni!',
    gombocNeedTissue: 'Vau, szívesen segítek megkeresni a cumit, de kellene valami, amivel szagot foghatnék…',
    gombocThanks: 'Gombóc elviharzott balra, utána kell mennem!',
    gombocFound: 'Itt érzek valamit, Kalán néni, itt bent kell lennie annak a cuminak!',
    gombocOpen: 'Sok sikert a nyomozáshoz, Kalán néni!',
    gombocEnd: 'Vau-vau, ha nyomozni kell, máskor is nekem szóljon Kalán néni!',
    barnNoClue: 'Ide nem tudok most bemenni.',
    barnNeedKey: 'Be van zárva a pajta ajtaja! Bizonyára Paprikánál van a kulcs!',
    barnOpen: 'Végre be tudok menni a pajtába!',
    cheese: 'Nahát, egy darab sajt! Csak nem az egerek ólálkodtak erre? Lehet, hogy a cumiról is tudnak valamit?',
    needMini: 'Ehhez az egérlyukhoz össze kell mennem.',
    needCheeseMini: 'Inkább nem másznék be ebbe az egérlyukba...',
    bjornFirst: 'Jó napot, Kalán néni! Hogy ezt a cumit keresi? Bocsánat, mi ezt a pajtában találtuk, de tessék nyugodtan elvinni!',
    bjornAfter: 'Érezze nálunk otthon magát, Kalán néni! Csak itt bent ne tessék naggyá változni!',
    miceAfterPacifier: 'Örülünk, hogy meglátogatott bennünket Kalán néni! Jöjjön máskor is, mindig szeretettel várjuk!',
    egermamaGreeting: 'Á, Kalán néni! Örülök, hogy látom!',
    pacifierBeforeMice: 'Nahát! Itt az elveszett cumi! Hát ez hogy kerülhetett ide?',
    pacifier: 'Sikerült! Megszerezted Csöpp cumiját!',
    mailboxEmpty: 'Ma reggel már megnéztem a postaládát, nem jött semmi',
    mailboxOpen: 'Kalán néni kinyitja a postaládát.',
    endFestival: 'Nahát, csak nem az Iron Maiden táncdalegyüttes jött el az idei falunapokra?',
    scene9: 'HELYSZÍN 9', cutscenePrompt: 'Enterrel vagy szóközzel tovább', introCaption: 'Egy nap Kalán néni és Paprika bácsi épp az aznapi falunapi rendezvényre készültek, amikor hirtelen keserves sírásra figyeltek fel...', tissueCaption: 'Kalán néni leteszi Gombóc elé Csöpp zsebkendőjét. A kutyus néhány másodpercig szaglássza azt, majd farokcsóválva megindul...', pacifierCaption: 'Kalán néni ujjongva állapítja meg, hogy ez a rejtély is megoldódott! Így már semmi nem árnyékolhatja be a falunapi ünnepség hangulatát!', returnPacifierCaption: 'Tessék Csöpp! A kedves állat barátaink segítségével sikerült megtalálni a cumidat!', comicFoundCaption: 'Kalán néni izgatottan nézi meg, mi lehet a postaládájában: a Csip-csup csodák képregény 2. száma! Nahát! Vajon ki küldhette ezt?', rewardCaption: 'Gratulálok! Végig vitted a játékot! A jutalmad: te is elolvashatod a Kalán néninek küldött képregényt! Ehhez ', rewardLink: 'kattints ide!',
  },
  en: {
    animalSize: 'Mrs. Pepper Pot can understand and speak with animals only when she is tiny…',
    personSize: 'I’d better not draw attention to myself while I’m this tiny.',
    burrowSize: 'This may not be a good place to change back…',
    paprikaFirst: 'Mrs. Pepper Pot, what is all this commotion about?',
    paprikaAfterPetrezselyem: 'Poor child. I hope her pacifier turns up soon.',
    paprikaPacifier: 'Give that child her pacifier already! All that crying is giving me a splitting headache!',
    paprikaKey: 'Here is the barn key, Mrs. Pepper Pot. Though I don’t know what a pacifier would be doing there…',
    paprikaEnd: 'I don’t like this music, Mrs. Pepper Pot. It’s too loud…',
    petrezselyemFirst: 'Oh, Mrs. Pepper Pot, little Csopp lost her pacifier! Would you help us look for it?',
    petrezselyemTissue: 'Here is Csopp’s handkerchief, Mrs. Pepper Pot! Please give it to Gomboc!',
    petrezselyemPacifier: 'Oh, wonderful! Did you find the pacifier, Mrs. Pepper Pot? Please give it to Csopp; she will be so happy!',
    petrezselyemEnd: 'Thank you so much for your help, Mrs. Pepper Pot!',
    csoppCry: 'WAAAAA…', csoppHappy: 'Goo-goo goo…',
    liliBefore: 'I haven’t seen any pacifier, Mrs. Pepper Pot, but I’ll tell you if I do!',
    liliPacifier: 'Wow, Mrs. Pepper Pot! Did you find the pacifier? Please give it to Csopp!',
    liliLetter: 'Congratulations, Mrs. Pepper Pot! You did a great job. Before I left, I saw the postman put something in your mailbox…',
    kleoBefore: 'Meow, good day, Mrs. Pepper Pot! If a fish has gone missing from the fridge, it wasn’t me!',
    kleoTip: 'Meow, I haven’t seen the pacifier. But dogs are very good at tracking things by smell.',
    kleoAfterTissue: 'Meow, good day, Mrs. Pepper Pot! If a fish has gone missing from the fridge, it wasn’t me!',
    kleoEnd: 'Meow, I’m glad my tip helped!',
    gombocBefore: 'Woof-woof! Good day, Mrs. Pepper Pot!',
    gombocNeedTissue: 'I’d be happy to look for the pacifier, but I need something with its scent…',
    gombocThanks: 'Gomboc ran off to the left. I’d better follow him!',
    gombocFound: 'I can smell something here, Mrs. Pepper Pot. The pacifier must be inside!',
    gombocOpen: 'Good luck with the search, Mrs. Pepper Pot!',
    gombocEnd: 'Woof-woof! Call me whenever you need a detective, Mrs. Pepper Pot!',
    barnNoClue: 'I can’t go in here yet.',
    barnNeedKey: 'The barn is locked! Paprika must have the key!',
    barnOpen: 'At last, I can go into the barn!',
    cheese: 'Oh, a piece of cheese! Could mice have been around here? Maybe they know something about the pacifier.',
    needMini: 'I need to shrink to fit through this mouse hole.',
    needCheeseMini: "I’d rather not crawl into this mouse hole...",
    bjornFirst: 'Good day, Mrs. Pepper Pot! You’re looking for this pacifier? We found it in the barn. Please take it!',
    bjornAfter: 'Make yourself at home, Mrs. Pepper Pot! Just please don’t grow while you’re in here.',
    miceAfterPacifier: 'We’re glad you came to visit us, Mrs. Pepper Pot! Come again; you’re always welcome!',
    egermamaGreeting: 'Ah, Mrs. Pepper Pot! It’s lovely to see you!',
    pacifierBeforeMice: 'Oh! The lost pacifier! How did it end up here?',
    pacifier: 'Mrs. Pepper Pot picks up the pacifier.',
    mailboxEmpty: 'I checked the mailbox this morning. Nothing arrived.',
    mailboxOpen: 'Mrs. Pepper Pot opens the mailbox.',
    endFestival: 'Holy Smoke! I had no idea Iron Maiden was playing at the village festival this year!',
    scene9: 'PLACE 9', cutscenePrompt: 'Press Enter or Space to continue', introCaption: 'One day, Mrs. Pepper Pot and Mr. Paprika were getting ready for the village festival when they suddenly heard a child crying bitterly...', tissueCaption: 'Mrs. Pepper Pot places Csopp’s handkerchief in front of Gomboc. The dog sniffs it for a few seconds, then sets off with his tail wagging...', pacifierCaption: 'Mrs. Pepper Pot happily declares the mystery solved! Now nothing can spoil the cheerful mood of the village festival!', returnPacifierCaption: 'Here you go, Csopp! With help from our kind animal friends, we found your pacifier!', comicFoundCaption: 'Mrs. Pepper Pot excitedly checks her mailbox: it’s issue 2 of the Csip-csup csodák comic! Goodness! I wonder who sent it?', rewardCaption: 'Congratulations! You finished the game! Your reward: you can read the comic sent to Mrs. Pepper Pot too! To read it, ', rewardLink: 'click here!',
  },
  ja: {
    animalSize: '動物と話せるのは、小さくなっている時だけです…',
    personSize: 'こんなに小さい時は、目立たない方がよさそう。',
    burrowSize: 'ここで元の大きさに戻るのはやめておこう…',
    paprikaFirst: 'スプーンおばさん、何の騒ぎですか？',
    paprikaAfterPetrezselyem: 'かわいそうに。おしゃぶりが早く見つかるといいね。',
    paprikaPacifier: '早くあの子におしゃぶりを渡してやってくれ！泣き声で頭が割れそうだよ！',
    paprikaKey: '納屋の鍵ですよ。おしゃぶりが納屋にあるとは思えませんが…',
    paprikaEnd: 'この音楽は大きすぎて好きじゃないよ。',
    petrezselyemFirst: 'チョップがおしゃぶりをなくしたの。探すのを手伝ってくれませんか？',
    petrezselyemTissue: 'チョップのハンカチです。ゴンボツに渡してください！',
    petrezselyemPacifier: '見つかったのね！チョップに渡してあげてください。',
    petrezselyemEnd: '助けてくれて本当にありがとう！',
    csoppCry: 'うわーん…', csoppHappy: 'あーうー…',
    liliBefore: 'おしゃぶりは見ていません。見つけたらすぐ知らせます！',
    liliPacifier: 'わあ、スプーンおばさん！おしゃぶりが見つかったんですか？チョップに渡してあげてください！',
    liliLetter: 'おめでとうございます！帰る前に郵便屋さんが郵便受けに何か入れるのを見ました…',
    kleoBefore: 'ニャー、冷蔵庫の魚がなくなっても、私じゃありませんよ！',
    kleoTip: 'おしゃぶりは見ていません。でも犬は匂いを追うのが得意ですよ。',
    kleoAfterTissue: 'ニャー、冷蔵庫の魚がなくなっても、私じゃありませんよ！',
    kleoEnd: 'ニャー、役に立ててよかった！',
    gombocBefore: 'ワンワン！こんにちは！',
    gombocNeedTissue: '探すのを手伝いますが、匂いのついたものが必要です…',
    gombocThanks: 'ゴンボツが左へ走っていった！追いかけなくちゃ！',
    gombocFound: 'ここで匂いがします。おしゃぶりは中にあるはずです！',
    gombocOpen: '捜査がうまくいきますように！',
    gombocEnd: 'ワンワン！また探偵が必要なら呼んでください！',
    barnNoClue: 'まだ中には入れません。',
    barnNeedKey: '納屋に鍵がかかっています。鍵はパプリカが持っているはず！',
    barnOpen: 'やっと納屋に入れます！',
    cheese: 'チーズのかけら！ネズミがいたのかな？おしゃぶりのことを知っているかも。',
    needMini: '小さくならないとネズミ穴を通れません。',
    needCheeseMini: 'このネズミ穴には入らないでおこう…',
    bjornFirst: 'こんにちは。おしゃぶりをお探しですか？納屋で見つけました。どうぞ！',
    bjornAfter: 'どうぞゆっくりしてください。でもここでは大きくならないでくださいね。',
    miceAfterPacifier: 'カランおばさんが来てくれてうれしいです！また来てくださいね。いつでも大歓迎です！',
    egermamaGreeting: 'あら、カランおばさん！お会いできてうれしいです！',
    pacifierBeforeMice: 'あら！なくしたおしゃぶりだわ！どうしてここにあるの？',
    pacifier: 'おしゃぶりを拾いました。',
    mailboxEmpty: '朝、郵便受けを確認しました。何も届いていません。',
    mailboxOpen: '郵便受けを開けました。',
    endFestival: 'なんと！今年の村祭りにアイアン・メイデンが出演するなんて知らなかった！',
    scene9: '場所 9', cutscenePrompt: 'Enterまたはスペースで続ける', introCaption: 'ある日、スプーンおばさんとパプリカさんが村祭りの準備をしていると、突然、悲しげな泣き声が聞こえてきました…', tissueCaption: 'スプーンおばさんがチョップのハンカチをゴンボーツの前に置きます。犬は数秒間匂いを嗅ぎ、しっぽを振りながら歩き出しました…', pacifierCaption: 'スプーンおばさんは謎が解けたと大喜びです！これで村祭りのお祝いを台無しにするものは何もありません！', returnPacifierCaption: 'はい、チョップ！優しい動物のお友達のおかげで、おしゃぶりが見つかったよ！', comicFoundCaption: 'スプーンおばさんは郵便受けをわくわくしながら確認します。入っていたのは漫画『Csip-csup csodák』の第2号！いったい誰が送ってくれたのでしょう？', rewardCaption: 'おめでとうございます！ゲームクリアです！ごほうびに、スプーンおばさんに届いた漫画を読めます。こちらをクリック：', rewardLink: 'クリック！',
  },
};

const cutsceneOverlay = document.querySelector('#cutscene-overlay');
const cutsceneImage = document.querySelector('#cutscene-image');
const cutsceneInstruction = document.querySelector('#cutscene-instruction');
const cutsceneCaption = document.querySelector('#cutscene-caption');

// Set to 1 to start on the festival scene and freely travel between every scene.
const DEBUG = 0;
let currentLanguage = localStorage.getItem('game-language') || 'en';
let graphicsStyle = localStorage.getItem('game-graphics') === 'retro' ? 'retro' : 'cartoon';
let soundEnabled = true;
let playerX = 50;
let playerY = 62;
let sceneNumber = 7;
let miniKalan = false;
let talkedToPetrezselyem = false;
let talkedToKleo = false;
let needTissue = false;
let gotTissue = false;
let gaveTissue = false;
let gombocFoundPacifier = false;
let needKey = false;
let gotKey = false;
let barnIsOpen = false;
let gotCheese = false;
let gotCumi = false;
let gaveCumiToCsopp = false;
let letterHasArrived = false;
let talkedToBjorn = false;
let queuedCutscenes = [];
let cutsceneCompletion = null;
let currentCutsceneFile = null;
const introScreen = document.querySelector('#intro-screen');
const musicTracks = {
  intro: new Audio('music/zene_intro.mp3'),
  short: new Audio('music/zene_short.mp3'),
  background: new Audio('music/zene_background.mp3'),
  maiden: new Audio('music/zene_maiden.mp3'),
  complete: new Audio('music/zene_complete.mp3'),
};
const musicGains = { intro: 0.42, short: 0.5, background: 0.4, maiden: 0.4, complete: 0.48 };
const musicFades = new Map();
let activeMusicKey = null;
let pausedMusicKey = null;
for (const track of Object.values(musicTracks)) {
  track.preload = 'none';
  track.volume = 0;
}

function fadeMusicVolume(track, target, duration, onComplete = null) {
  const previousFade = musicFades.get(track);
  if (previousFade) clearInterval(previousFade);
  const initial = track.volume;
  if (!duration || Math.abs(initial - target) < 0.01) {
    track.volume = target;
    if (onComplete) onComplete();
    return;
  }
  const startTime = performance.now();
  const fade = setInterval(() => {
    const progress = Math.min(1, (performance.now() - startTime) / duration);
    track.volume = initial + (target - initial) * progress;
    if (progress === 1) {
      clearInterval(fade);
      musicFades.delete(track);
      if (onComplete) onComplete();
    }
  }, 24);
  musicFades.set(track, fade);
}

function getMusicGain(key) {
  if (key !== 'maiden') return musicGains[key] || 0;
  if (sceneNumber === 5) return musicGains.maiden;
  if (sceneNumber === 4) return musicGains.maiden / 2;
  if (sceneNumber === 3) return musicGains.maiden / 3;
  return 0;
}

function syncMusicToScene() {
  if (activeMusicKey !== 'maiden' || !soundEnabled) return;
  fadeMusicVolume(musicTracks.maiden, getMusicGain('maiden'), 400);
}

function pauseAllMusic(preservePosition = true) {
  for (const [key, track] of Object.entries(musicTracks)) {
    const fade = musicFades.get(track);
    if (fade) clearInterval(fade);
    musicFades.delete(track);
    track.pause();
    track.volume = 0;
    if (!preservePosition) track.currentTime = 0;
    if (track.ended && activeMusicKey === key) activeMusicKey = null;
  }
}

function startMusic(key, { loop = false, restart = true } = {}) {
  const target = musicTracks[key];
  if (!target) return;
  if (!restart && activeMusicKey === key && !target.ended) return;
  activeMusicKey = key;
  target.loop = loop;
  if (restart) target.currentTime = 0;
  for (const [otherKey, track] of Object.entries(musicTracks)) {
    if (track === target || track.paused) continue;
    fadeMusicVolume(track, 0, 500, () => {
      track.pause();
      track.currentTime = 0;
      if (activeMusicKey !== otherKey) track.volume = 0;
    });
  }
  if (!soundEnabled) {
    pauseAllMusic(true);
    return;
  }
  playMusic(key);
}

function playMusic(key) {
  const track = musicTracks[key];
  // Request audible playback up front so autoplay restrictions apply before the fade.
  track.volume = key === 'intro' ? 0.01 : 0;
  track.play().then(() => {
    if (soundEnabled && activeMusicKey === key) fadeMusicVolume(track, getMusicGain(key), 700);
  }).catch(error => {
    if (error.name === 'NotAllowedError') {
      console.warn(`Music playback blocked (${key})`, error);
    } else if (error.name !== 'AbortError') {
      console.error(`Music playback failed (${key})`, error);
    }
  });
}

function resumeActiveMusic() {
  if (!soundEnabled || !activeMusicKey) return;
  const key = activeMusicKey;
  const track = musicTracks[key];
  if (!track || track.ended) {
    activeMusicKey = null;
    return;
  }
  if (!track.paused) return;
  playMusic(key);
}

for (const [key, track] of Object.entries(musicTracks)) {
  track.addEventListener('ended', () => {
    if (!track.loop && activeMusicKey === key) activeMusicKey = null;
  });
}

introScreen.addEventListener('click', () => {
  introScreen.hidden = true;
  resumeActiveMusic();
  (continueButton.hidden ? startButton : continueButton).focus();
});

function unlockMusicPlayback() {
  if (!rotatePhone.open && introScreen.hidden) resumeActiveMusic();
}
document.addEventListener('keydown', (event) => {
  if (!rotatePhone.open) return;
  event.stopImmediatePropagation();
  event.preventDefault();
}, true);
document.addEventListener('pointerdown', unlockMusicPlayback, true);
document.addEventListener('pointerup', unlockMusicPlayback, true);
document.addEventListener('keydown', unlockMusicPlayback, true);

async function toggleFullscreen() {
  if (!fullscreenAvailable) return;
  try {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      if (document.exitFullscreen) await document.exitFullscreen();
      else document.webkitExitFullscreen();
    } else if (appShell.requestFullscreen) {
      await appShell.requestFullscreen({ navigationUI: touchLayout ? 'hide' : 'auto' });
    } else {
      appShell.webkitRequestFullscreen();
    }
  } catch (error) {
    console.warn('Fullscreen change failed:', error);
  }
}

function syncWorldObjectScale() {
  const height = world.getBoundingClientRect().height;
  if (!height) return;
  worldObjectScale = height / referenceWorldHeight;
  world.style.setProperty('--scene-object-scale', worldObjectScale);
  world.style.setProperty('--outdoor-character-scale', worldObjectScale * outdoorCharacterScale);
  updateDepthOrder();
}

new ResizeObserver(syncWorldObjectScale).observe(world);

document.addEventListener('keydown', (event) => {
  if (event.key.toLowerCase() !== 'f' || event.repeat) return;
  if (event.target instanceof Element && event.target.closest('input, textarea, select, [contenteditable="true"]')) return;
  event.preventDefault();
  toggleFullscreen();
});

const WALK_SPEED = 30; // Percent of the world axis per second.
const movementDirections = new Map([
  ['arrowleft', [-1, 0]], ['a', [-1, 0]],
  ['arrowright', [1, 0]], ['d', [1, 0]],
  ['arrowup', [0, -1]], ['w', [0, -1]],
  ['arrowdown', [0, 1]], ['s', [0, 1]],
]);
let movementFrame = null;
let lastMovementTime = 0;
let sceneSliding = false;
const outdoorSceneMin = 1;
const outdoorSceneMax = 5;
const barnOutsideScene = 2;
const barnInsideScene = 6;
const houseOutsideScene = 3;
const houseInsideScene = 7;
const mouseHomeScene = 8;
const pacifierRoomScene = 9;
const barnDoorXRange = { left: 31, right: 46 };
const houseDoorXRange = { left: 39, right: 48 };
const mouseHoleX = 5.5;
const mouseHomeBlockedArea = { left: 6.6, top: 45.6, right: 54.6, bottom: 63.6 };
const heldMovementKeys = new Set();
const depthActorSelector = '.collectible-flower, .cheese-piece, .rural-mailbox, .pink-pacifier, .kleo-character, .gomboc-character, .gomboc-barn, .lili-character, .paprika-character, .bjorn-character, .egermama-character, .petrezselyem-character, .csopp-character, .festival-csopp, .festival-petrezselyem, .festival-lili, .festival-kleo, .festival-gomboc, .festival-paprika';
const collisionSelector = '.cheese-piece, .rural-mailbox, .pink-pacifier, .barn-padlock, .kleo-character, .gomboc-character, .gomboc-barn, .lili-character, .paprika-character, .bjorn-character, .egermama-character, .petrezselyem-character, .csopp-character, .festival-csopp, .festival-petrezselyem, .festival-lili, .festival-kleo, .festival-gomboc, .festival-paprika';

function story(key) {
  return storyText[currentLanguage]?.[key] || storyText.hu[key];
}

function renderScene() {
  if (!gameScreen.hidden) loadGameImages();
  world.classList.toggle('in-house', sceneNumber === houseInsideScene);
  worldTrack.style.setProperty('--scene-index', sceneNumber - 1);
  syncGameVisuals();
  syncMusicToScene();
}

function syncGameVisuals() {
  const isInterior = [barnInsideScene, houseInsideScene, mouseHomeScene, pacifierRoomScene].includes(sceneNumber);
  player.classList.toggle('is-interior', isInterior);
  player.classList.toggle('is-mini', miniKalan);
  player.classList.toggle('is-mouse-home', sceneNumber === mouseHomeScene);
  gameScreen.classList.toggle('is-mini', miniKalan);
  gameScreen.classList.toggle('has-tissue', gaveTissue);
  gameScreen.classList.toggle('barn-dog-active', gaveTissue);
  gameScreen.classList.toggle('barn-locked', !barnIsOpen);
  gameScreen.classList.toggle('cheese-collected', gotCheese);
  gameScreen.classList.toggle('pacifier-collected', gotCumi);
  gameScreen.classList.toggle('festival-ready', gaveCumiToCsopp);
  const cheese = document.querySelector('.cheese-piece');
  if (cheese) cheese.hidden = gotCheese;
  const pacifier = document.querySelector('.pink-pacifier');
  if (pacifier) pacifier.hidden = gotCumi;
}

function getPlayerScale(scene = sceneNumber) {
  if (scene === mouseHomeScene) return 1.2 * worldObjectScale;
  const isInterior = [barnInsideScene, houseInsideScene, mouseHomeScene, pacifierRoomScene].includes(scene);
  return (miniKalan ? 0.2 : 1) * (isInterior ? 1.5 : outdoorCharacterScale) * worldObjectScale;
}

function renderPlayer() {
  world.style.setProperty('--player-x', playerX / 100);
  player.style.top = `${playerY}%`;
  updateDepthOrder();
}

function updateDepthOrder() {
  const activeScene = worldTrack.children[sceneNumber - 1];
  if (!activeScene) return;
  const playerFoot = player.querySelector('.player-shadow').getBoundingClientRect().bottom;
  player.style.zIndex = '2';
  for (const actor of activeScene.querySelectorAll(depthActorSelector)) {
    if (sceneNumber === mouseHomeScene && actor.matches('.pink-pacifier')) {
      actor.style.zIndex = '1';
      continue;
    }
    const rect = actor.getBoundingClientRect();
    actor.style.zIndex = playerFoot < rect.bottom ? '3' : '1';
  }
}

function collidesAt(x, y, xInset, yInset, movingDown = false, movingHorizontally = false, movingUp = false) {
  const activeScene = worldTrack.children[sceneNumber - 1];
  if (!activeScene) return false;
  const bounds = activeScene.getBoundingClientRect();
  const scale = getPlayerScale();
  const footprintW = (player.offsetWidth * scale * 0.42 / bounds.width) * 100;
  const footX = bounds.left + bounds.width * x / 100;
  const footY = bounds.top + bounds.height * (y + yInset * 0.9) / 100;
  const currentFootY = bounds.top + bounds.height * (playerY + yInset * 0.9) / 100;
  const playerBox = {
    left: footX - footprintW / 2,
    right: footX + footprintW / 2,
    top: footY - 5 * worldObjectScale,
    bottom: footY + 3 * worldObjectScale,
  };
  for (const obstacle of activeScene.querySelectorAll(collisionSelector)) {
    if (sceneNumber === mouseHomeScene && obstacle.matches('.bjorn-character, .egermama-character, .pink-pacifier')) continue;
    if (obstacle.hidden) continue;
    const style = getComputedStyle(obstacle);
    if (style.display === 'none' || style.visibility === 'hidden') continue;
    const rect = obstacle.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    const isCat = obstacle.matches('.kleo-character');
    const isPetrezselyem = obstacle.matches('.petrezselyem-character');
    const isCsopp = obstacle.matches('.csopp-character');
    const isSceneFourDog = sceneNumber === 4 && obstacle.matches('.gomboc-character');
    const isFestivalCharacter = obstacle.matches('.festival-csopp, .festival-petrezselyem, .festival-lili, .festival-kleo, .festival-gomboc, .festival-paprika');
    const isSceneThreeCharacter = isPetrezselyem || isCsopp;
    const deepBehindThreshold = 4 * worldObjectScale;
    const clearance = 14 * worldObjectScale;
    if (isCsopp || isCat) {
      // Use the same foot boundary in every direction. After resizing, allow retreat to the nearer edge.
      const back = rect.bottom - (isCat ? clearance : 8 * worldObjectScale);
      const front = rect.bottom + (footY - playerBox.top);
      if (footY < back || footY >= front) continue;
      const middle = (back + front) / 2;
      if ((movingUp && currentFootY <= middle) || (movingDown && currentFootY > middle)) continue;
    } else {
      // Overlap is intentional while Kalán is behind the actor/object, including side-to-side movement.
      if (movingDown && footY < rect.bottom - (isFestivalCharacter || isSceneFourDog || isPetrezselyem ? clearance : deepBehindThreshold)) continue;
      if (movingHorizontally && footY < rect.bottom - (isFestivalCharacter || isSceneFourDog ? clearance : deepBehindThreshold)) continue;
    }
    const isItem = obstacle.matches('.collectible-flower, .cheese-piece, .rural-mailbox, .pink-pacifier, .barn-padlock');
    const obstacleBox = isItem
      ? { left: rect.left + rect.width * 0.2, right: rect.right - rect.width * 0.2, top: rect.top + rect.height * 0.2, bottom: rect.bottom }
      : isCat
        ? { left: rect.left + rect.width * 0.08, right: rect.right - rect.width * 0.08, top: rect.top + rect.height * 0.25, bottom: rect.bottom }
        : isSceneFourDog
          ? { left: rect.left + rect.width * 0.1, right: rect.right - rect.width * 0.1, top: rect.top + rect.height * 0.28, bottom: rect.bottom }
        : isFestivalCharacter
          ? { left: rect.left + rect.width * 0.1, right: rect.right - rect.width * 0.1, top: rect.top + rect.height * 0.28, bottom: rect.bottom }
        : isSceneThreeCharacter
          ? { left: rect.left + rect.width * 0.12, right: rect.right - rect.width * (isPetrezselyem && movingUp ? 0.45 : 0.12), top: rect.top + rect.height * 0.3, bottom: rect.bottom }
      : { left: rect.left + rect.width * 0.22, right: rect.right - rect.width * 0.22, top: rect.top + rect.height * 0.48, bottom: rect.bottom };
    if (playerBox.left < obstacleBox.right && playerBox.right > obstacleBox.left && playerBox.top < obstacleBox.bottom && playerBox.bottom > obstacleBox.top) return true;
  }
  return false;
}

function renderSceneInstantly() {
  worldTrack.classList.add('no-scene-transition');
  player.classList.add('no-position-transition');
  renderScene();
  worldTrack.offsetWidth;
  requestAnimationFrame(() => {
    worldTrack.classList.remove('no-scene-transition');
    player.classList.remove('no-position-transition');
  });
}

function switchSceneKeepingFeet(nextScene, nextX, nextY = playerY) {
  const foot = player.querySelector('.player-shadow');
  const before = foot.getBoundingClientRect().bottom;
  sceneNumber = nextScene;
  playerX = nextX;
  playerY = nextY;
  renderSceneInstantly();
  const height = world.getBoundingClientRect().height;
  const after = foot.getBoundingClientRect().bottom;
  playerY += ((before - after) / height) * 100;
  const { minY, maxY } = metrics();
  playerY = Math.max(minY, Math.min(maxY, playerY));
  renderPlayer();
}

function showCutscenes(files, onComplete = null) {
  queuedCutscenes = [...files];
  cutsceneCompletion = onComplete;
  interactionMessage.hidden = true;
  if (!queuedCutscenes.length) return finishCutscenes();
  stopWalking();
  displayCutscene(queuedCutscenes.shift());
  cutsceneInstruction.textContent = story('cutscenePrompt');
  cutsceneOverlay.hidden = false;
}

function displayCutscene(file) {
  currentCutsceneFile = file;
  if (/atvezeto_0[1-4]\.webp$/.test(file)) startMusic('short', { loop: false, restart: true });
  else if (file.endsWith('atvezeto_05.webp')) startMusic('complete', { loop: false, restart: true });
  setImageSource(cutsceneImage, file);
  waitForImages([cutsceneImage]);
  if (file.endsWith('atvezeto_01.webp')) {
    for (const image of playerImages) setImageSource(image);
  }
  if (queuedCutscenes.length) setImageSource(nextCutscene, queuedCutscenes[0]);
  if (file.endsWith('atvezeto_04.webp')) prepareScene(5);
  if (file.endsWith('atvezeto_03.webp')) prepareScene(3);
  const captionKey = file.endsWith('atvezeto_01.webp')
    ? 'introCaption'
    : file.endsWith('atvezeto_02.webp')
      ? 'tissueCaption'
      : file.endsWith('atvezeto_03.webp')
        ? 'pacifierCaption'
        : file.endsWith('atvezeto_04.webp')
          ? 'returnPacifierCaption'
          : file.endsWith('atvezeto_05.webp')
          ? 'comicFoundCaption'
          : file.endsWith('atvezeto_06.webp')
            ? 'rewardCaption'
            : null;
  cutsceneOverlay.classList.toggle('has-caption', Boolean(captionKey));
  cutsceneCaption.hidden = !captionKey;
  cutsceneCaption.replaceChildren();
  if (captionKey === 'rewardCaption') {
    cutsceneCaption.append(document.createTextNode(story('rewardCaption')));
    const comicLink = document.createElement('a');
    comicLink.href = 'download/csip_csup_csodak_2.pdf';
    comicLink.target = '_blank';
    comicLink.rel = 'noopener';
    comicLink.textContent = story('rewardLink');
    cutsceneCaption.append(comicLink);
  } else if (captionKey) {
    cutsceneCaption.textContent = story(captionKey);
  }
}

function finishCutscenes() {
  cutsceneOverlay.hidden = true;
  const finishedFile = currentCutsceneFile;
  currentCutsceneFile = null;
  const onComplete = cutsceneCompletion;
  cutsceneCompletion = null;
  if (onComplete) onComplete();
  else if (!gameScreen.hidden) loadGameImages();
  if (/atvezeto_0[1-3]\.webp$/.test(finishedFile || '')) startMusic('background', { loop: true, restart: true });
  else if (finishedFile && finishedFile.endsWith('atvezeto_04.webp')) startMusic('maiden', { loop: true, restart: true });
  else if (finishedFile && finishedFile.endsWith('atvezeto_06.webp')) startMusic('intro', { loop: false, restart: true });
  if (gameScreen.hidden) document.querySelector('#start-button').focus();
  else world.focus();
}

function advanceCutscene() {
  if (queuedCutscenes.length) {
    displayCutscene(queuedCutscenes.shift());
    return;
  }
  finishCutscenes();
}

function resetGameState() {
  playerX = 44;
  playerY = 62;
  sceneNumber = DEBUG === 1 ? 5 : 7;
  miniKalan = false;
  talkedToPetrezselyem = false;
  talkedToKleo = false;
  needTissue = false;
  gotTissue = false;
  gaveTissue = false;
  gombocFoundPacifier = false;
  needKey = false;
  gotKey = false;
  barnIsOpen = false;
  gotCheese = false;
  gotCumi = false;
  gaveCumiToCsopp = DEBUG === 1;
  letterHasArrived = false;
  talkedToBjorn = false;
  queuedCutscenes = [];
  cutsceneCompletion = null;
  interactionMessage.hidden = true;
  renderScene();
  renderPlayer();
}

const loadingScreen = document.querySelector('.loading-screen');
const loadingStatus = loadingScreen.querySelector('[role="status"]');
const loadingProgress = loadingScreen.querySelector('progress');
const retryButton = loadingScreen.querySelector('button');
const loadingBack = loadingScreen.querySelector('#loading-back');
loadingBack.addEventListener('click', () => {
  if (!codexScreen.hidden) document.querySelector('#codex-back').click();
  else returnToMenu();
});
const nextCutscene = new Image();
const backgrounds = [1, 2, 3, 4, 6, 7, 8, 9, 9];
const sceneBackgrounds = backgrounds.map(() => new Image());
const adjacentScenes = [[], [2], [1, 3, 6], [2, 4, 7], [3], [4], [2], [3], [7, 9], [8]];
const playerImages = [...world.querySelectorAll(':scope > img[data-src], .player img[data-src]')];
let loadingBatch = 0;

function setImageSource(image, path = image.dataset.src) {
  const src = graphicsStyle === 'retro' ? path.replace('.webp', '_16bit.webp') : path;
  if (image.getAttribute('src') !== src) image.src = src;
}

function prepareScene(number) {
  const scene = worldTrack.children[number - 1];
  const background = sceneBackgrounds[number - 1];
  setImageSource(background, `assets/webp/hatter-${backgrounds[number - 1]}.webp`);
  scene.style.backgroundImage = `url("${background.src}")`;
  const actors = [...scene.querySelectorAll('img[data-src]')];
  for (const actor of actors) setImageSource(actor);
  return [background, ...actors];
}

function loadGameImages() {
  for (const image of playerImages) setImageSource(image);
  waitForImages([...playerImages, ...prepareScene(sceneNumber)]);
  for (const neighbor of adjacentScenes[sceneNumber]) prepareScene(neighbor);
  if (sceneNumber === 7 && gotCheese) prepareScene(8);
  if (sceneNumber === 4 && gaveCumiToCsopp) prepareScene(5);
}

function hideLoading() {
  loadingBatch++;
  loadingScreen.hidden = true;
}

function waitForImages(images) {
  hideLoading();
  const batch = loadingBatch;
  const pending = new Set(images.filter(image => !image.complete || !image.naturalWidth));
  if (!pending.size) return;
  stopWalking();
  const copy = text[currentLanguage];
  loadingScreen.hidden = false;
  retryButton.hidden = true;
  loadingBack.hidden = true;
  loadingProgress.hidden = false;
  function updateProgress() {
    const percent = Math.round(100 * (1 - pending.size / images.length));
    loadingProgress.value = percent;
    loadingStatus.textContent = `${copy.loading}… ${percent}%`;
  }
  updateProgress();
  for (const image of pending) {
    image.decode().then(() => {
      if (batch !== loadingBatch) return;
      pending.delete(image);
      updateProgress();
      if (!pending.size) hideLoading();
    }, error => {
      if (batch !== loadingBatch) return;
      console.error('Image loading failed:', image.src, error);
      loadingBatch++;
      loadingProgress.hidden = true;
      loadingStatus.textContent = copy.loadFailed;
      retryButton.textContent = copy.retry;
      retryButton.hidden = false;
      loadingBack.textContent = copy.backMain;
      loadingBack.hidden = false;
      retryButton.focus();
      retryButton.onclick = () => {
        for (const failed of pending) {
          if (failed.complete && !failed.naturalWidth) failed.src = failed.src;
        }
        waitForImages(images);
      };
    });
  }
}

function applyGraphics() {
  graphicsSelect.value = graphicsStyle;
  appShell.classList.toggle('retro', graphicsStyle === 'retro');
  prepareScene(houseInsideScene);
  setImageSource(cutsceneImage, 'assets/webp/atvezeto_01.webp');
}

function applyLanguage(language) {
  currentLanguage = text[language] ? language : 'en';
  localStorage.setItem('game-language', currentLanguage);
  languageSelect.value = currentLanguage;
  const copy = text[currentLanguage];
  document.documentElement.lang = currentLanguage;
  document.querySelector('#game-title').textContent = copy.title;
  document.querySelector('#game-subtitle').textContent = copy.subtitle;
  document.querySelector('#main-menu-nav').setAttribute('aria-label', copy.mainMenu);
  continueButton.textContent = copy.resume;
  startButton.textContent = copy.start;
  document.querySelector('#codex-button').textContent = copy.codex;
  document.querySelector('#codex-back').textContent = copy.codexBack;
  document.querySelector('.codex-image').alt = codexAssets[currentLanguage].alt;
  document.querySelector('#settings-button').childNodes[0].textContent = `${copy.settings} `;
  document.querySelector('#credits-button').childNodes[0].textContent = `${copy.credits} `;
  document.querySelector('#extras-button').childNodes[0].textContent = `${copy.extras} `;
  document.querySelector('#version-label').textContent = `${copy.version}: ${GAME_VERSION}`;
  introScreen.querySelector('.intro-title').textContent = copy.title;
  const touchPrompt = fullscreenAvailable ? `${copy.touchIntro}\n${copy.touchFullscreen}` : copy.touchIntro;
  introScreen.querySelector('.intro-prompt').textContent = touchLayout
    ? `${touchPrompt}\n${copy.touchRecommendation}`
    : copy.introPrompt;
  document.querySelector('#settings-title').textContent = copy.settingsTitle;
  document.querySelector('#credits-title').textContent = copy.creditsTitle;
  document.querySelector('#credits-intro').textContent = copy.creditsIntro;
  document.querySelector('#credits-story').textContent = copy.creditsStory;
  document.querySelector('#credits-art').textContent = copy.creditsArt;
  document.querySelector('#credits-music').textContent = copy.creditsMusic;
  document.querySelector('#credits-series-music').textContent = copy.creditsSeriesMusic;
  document.querySelector('#credits-back').textContent = copy.backMain;
  document.querySelector('#extras-title').textContent = copy.extrasTitle;
  document.querySelector('#extras-youtube-label').textContent = copy.extrasYoutube;
  document.querySelector('#extras-comic-label').textContent = copy.extrasComic;
  document.querySelector('#extras-youtube').setAttribute('aria-label', copy.extrasYoutube);
  document.querySelector('#extras-comic').setAttribute('aria-label', copy.extrasComic);
  document.querySelector('#extras-back').textContent = copy.backMain;
  document.querySelector('#sound-label').textContent = copy.sound;
  document.querySelector('#language-label').textContent = copy.language;
  document.querySelector('#graphics-label').textContent = copy.graphics;
  const fullscreenLabel = document.querySelector('#fullscreen-label');
  fullscreenLabel.parentElement.hidden = !fullscreenAvailable;
  fullscreenLabel.previousElementSibling.hidden = touchLayout;
  fullscreenLabel.textContent = touchLayout ? copy.touchFullscreen : copy.fullscreen;
  document.querySelector('#settings-back').textContent = copy.backMain;
  const worldExitButton = document.querySelector('#world-exit-button');
  worldExitButton.setAttribute('aria-label', copy.exitHint);
  worldExitButton.title = `${copy.exitHint} (Esc)`;
  worldExitButton.setAttribute('aria-keyshortcuts', 'Escape Backspace');
  world.setAttribute('aria-label', copy.gameArea);
  document.querySelector('#movement-copy').textContent = copy.movement;
  document.querySelector('#interaction-before').textContent = copy.interactionBefore;
  document.querySelector('#interaction-after').textContent = copy.interactionAfter;
  document.querySelector('#space-instruction').textContent = copy.spaceInstruction;
  document.querySelector('#space-key').setAttribute('aria-label', copy.spaceAria);
  document.querySelector('.paprika-character').alt = copy.paprika;
  document.querySelector('.lili-character').alt = copy.lili;
  document.querySelector('.kleo-frame-1').alt = copy.kleo;
  document.querySelector('.gomboc-frame-1').alt = copy.gomboc;
  document.querySelector('.petrezselyem-character').alt = copy.petrezselyem;
  document.querySelector('.csopp-character').alt = copy.csopp;
  document.querySelector('.bjorn-character').alt = copy.bjorn;
  document.querySelector('.egermama-character').alt = copy.egermama;
  document.querySelector('.festival-paprika').alt = copy.paprika;
  document.querySelector('.festival-lili').alt = copy.lili;
  document.querySelector('.festival-kleo').alt = copy.kleo;
  document.querySelector('.festival-gomboc').alt = copy.gomboc;
  document.querySelector('.festival-petrezselyem').alt = copy.petrezselyem;
  document.querySelector('.festival-csopp').alt = copy.csopp;
  player.setAttribute('aria-label', copy.player);
  soundToggle.textContent = soundEnabled ? copy.on : copy.off;
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  renderScene();
  document.title = `${copy.title.replace('\n', ' ')} — ${copy.subtitle}`;
}

function getNearbyTarget() {
  const activeScene = worldTrack.children[sceneNumber - 1];
  if (!activeScene) return null;
  const playerFeet = player.querySelector('.player-shadow').getBoundingClientRect();
  const playerFootX = (playerFeet.left + playerFeet.right) / 2;
  const playerFootY = (playerFeet.top + playerFeet.bottom) / 2;
  let targets = [];
  if (sceneNumber === 1) targets = [{ key: 'kleo', selector: '.kleo-character' }];
  if (sceneNumber === 2 && gaveTissue) targets = [{ key: 'gombocBarn', selector: '.gomboc-barn' }];
  if (sceneNumber === 3) targets = [
    { key: 'petrezselyem', selector: '.petrezselyem-character' },
    { key: 'csopp', selector: '.csopp-character' },
  ];
  if (sceneNumber === 4) targets = [
    ...(!gaveTissue ? [{ key: 'gomboc', selector: '.gomboc-character' }] : []),
    { key: 'lili', selector: '.lili-character' },
    { key: 'mailbox', selector: '.rural-mailbox' },
  ];
  if (sceneNumber === 5 && gaveCumiToCsopp) targets = [
    { key: 'festivalCsopp', selector: '.festival-csopp' },
    { key: 'festivalPetrezselyem', selector: '.festival-petrezselyem' },
    { key: 'festivalLili', selector: '.festival-lili' },
    { key: 'festivalKleo', selector: '.festival-kleo' },
    { key: 'festivalGomboc', selector: '.festival-gomboc' },
    { key: 'festivalPaprika', selector: '.festival-paprika' },
  ];
  if (sceneNumber === 6 && !gotCheese) targets = [{ key: 'cheese', selector: '.cheese-piece' }];
  if (sceneNumber === 7) targets = [{ key: 'paprika', selector: '.paprika-character' }];
  if (sceneNumber === 8) targets = [
    { key: 'bjorn', selector: '.bjorn-character' },
    { key: 'egermama', selector: '.egermama-character' },
    ...(!gotCumi ? [{ key: 'pacifier', selector: '.pink-pacifier' }] : []),
  ];

  let nearest = null;
  for (const target of targets) {
    const element = activeScene.querySelector(target.selector);
    if (!element || element.hidden) continue;
    const elementStyle = getComputedStyle(element);
    if (elementStyle.display === 'none' || elementStyle.visibility === 'hidden') continue;
    const rect = element.getBoundingClientRect();
    let distance;
    if (target.key === 'bjorn') {
      const horizontalGap = Math.max(0, Math.abs(playerFootX - (rect.left + rect.right) / 2) - rect.width / 2);
      const verticalGap = playerFootY < rect.top
        ? rect.top - playerFootY
        : playerFootY > rect.bottom
          ? playerFootY - rect.bottom
          : 0;
      const dx = horizontalGap / Math.max(125 * worldObjectScale, rect.width * 0.75);
      const dy = verticalGap / Math.max(110 * worldObjectScale, rect.height * 0.55);
      distance = dx * dx + dy * dy;
    } else {
      const horizontalGap = Math.max(0, Math.abs(playerFootX - (rect.left + rect.right) / 2) - rect.width / 2);
      const horizontalDistance = sceneNumber === 8
        ? Math.abs(playerFootX - (rect.left + rect.right) / 2)
        : horizontalGap;
      const dx = horizontalDistance / (100 * worldObjectScale);
      const dy = (playerFootY - rect.bottom) / (55 * worldObjectScale);
      distance = dx * dx + dy * dy;
    }
    if (distance <= 1 && (!nearest || distance < nearest.distance)) nearest = { ...target, distance };
  }
  return nearest;
}

function isAnimal(key) {
  return ['kleo', 'gomboc', 'gombocBarn', 'festivalKleo', 'festivalGomboc'].includes(key);
}

function isPerson(key) {
  return ['paprika', 'petrezselyem', 'csopp', 'lili', 'festivalPaprika', 'festivalPetrezselyem', 'festivalCsopp', 'festivalLili'].includes(key);
}

function showLine(message) {
  interactionMessage.textContent = message;
  interactionMessage.hidden = false;
}

function talkTo(key) {
  if (isAnimal(key) && !miniKalan) return story('animalSize');
  if (isPerson(key) && miniKalan) return story('personSize');

  switch (key) {
    case 'paprika':
    case 'festivalPaprika':
      if (gaveCumiToCsopp) return story('paprikaEnd');
      if (gotCumi) return story('paprikaPacifier');
      if (needKey) {
        const message = story('paprikaKey');
        gotKey = true;
        needKey = false;
        return message;
      }
      return talkedToPetrezselyem ? story('paprikaAfterPetrezselyem') : story('paprikaFirst');

    case 'petrezselyem':
    case 'festivalPetrezselyem':
      if (gaveCumiToCsopp) return story('petrezselyemEnd');
      if (gotCumi && !gaveCumiToCsopp) return story('petrezselyemPacifier');
      if (needTissue && !gotTissue) {
        const message = story('petrezselyemTissue');
        gotTissue = true;
        needTissue = false;
        return message;
      }
      if (!talkedToPetrezselyem && !gotTissue) {
        const message = story('petrezselyemFirst');
        talkedToPetrezselyem = true;
        return message;
      }
      return story('petrezselyemFirst');

    case 'csopp':
    case 'festivalCsopp':
      if (!gotCumi) return story('csoppCry');
      if (!gaveCumiToCsopp) {
        const message = story('csoppHappy');
        gaveCumiToCsopp = true;
        syncGameVisuals();
        showCutscenes(['assets/webp/atvezeto_04.webp'], () => {
          sceneNumber = 5;
          playerX = 50;
          playerY = 65;
          renderSceneInstantly();
          renderPlayer();
          showLine(story('endFestival'));
        });
        return message;
      }
      return story('csoppHappy');

    case 'lili':
    case 'festivalLili':
      if (gotCumi && !gaveCumiToCsopp) return story('liliPacifier');
      if (gaveCumiToCsopp && !letterHasArrived) {
        const message = story('liliLetter');
        letterHasArrived = true;
        return message;
      }
      return letterHasArrived ? story('liliLetter') : story('liliBefore');

    case 'kleo':
    case 'festivalKleo':
      if (gaveCumiToCsopp) return story('kleoEnd');
      if (talkedToPetrezselyem && !gaveTissue) {
        const message = story('kleoTip');
        talkedToKleo = true;
        return message;
      }
      return gaveTissue ? story('kleoAfterTissue') : story('kleoBefore');

    case 'gomboc':
      if (gaveCumiToCsopp) return story('gombocEnd');
      if (!talkedToPetrezselyem || !talkedToKleo) return story('gombocBefore');
      if (gotTissue && !gaveTissue) {
        const message = story('gombocThanks');
        gaveTissue = true;
        syncGameVisuals();
        showCutscenes(['assets/webp/atvezeto_02.webp']);
        return message;
      }
      if (!gotTissue) {
        const message = story('gombocNeedTissue');
        needTissue = true;
        return message;
      }
      return story('gombocBefore');

    case 'gombocBarn':
    case 'festivalGomboc':
      if (gaveCumiToCsopp) return story('gombocEnd');
      if (barnIsOpen) return story('gombocOpen');
      if (gaveTissue && !gombocFoundPacifier) {
        const message = story('gombocFound');
        gombocFoundPacifier = true;
        return message;
      }
      return gaveTissue ? story('gombocFound') : story('gombocBefore');

    case 'bjorn':
      {
        const message = gotCumi ? story('miceAfterPacifier') : story('bjornFirst');
        talkedToBjorn = true;
        syncGameVisuals();
        return message;
      }

    case 'egermama':
      return gotCumi ? story('miceAfterPacifier') : story('egermamaGreeting');

    case 'cheese':
      if (!gotCheese) {
        const message = story('cheese');
        gotCheese = true;
        syncGameVisuals();
        return message;
      }
      return story('cheese');

    case 'pacifier':
      if (!gotCumi && !talkedToBjorn) return story('pacifierBeforeMice');
      if (!gotCumi && talkedToBjorn) {
        gotCumi = true;
        syncGameVisuals();
        const message = story('pacifier');
        showCutscenes(['assets/webp/atvezeto_03.webp'], () => {
          sceneNumber = 3;
          playerX = 30;
          playerY = 66;
          renderSceneInstantly();
          renderPlayer();
        });
        return message;
      }
      return story('pacifier');

    case 'mailbox':
      if (!letterHasArrived) return story('mailboxEmpty');
      const message = story('mailboxOpen');
      showCutscenes(['assets/webp/atvezeto_05.webp', 'assets/webp/atvezeto_06.webp'], () => {
        cutsceneOverlay.hidden = true;
        gameScreen.hidden = true;
        menuScreen.hidden = false;
        document.querySelector('#start-button').focus();
      });
      return message;

    default:
      return '';
  }
}

function openBarnOrSpeak() {
  if (DEBUG === 1) {
    barnIsOpen = true;
    needKey = false;
    syncGameVisuals();
    sceneNumber = barnInsideScene;
    playerX = 50;
    playerY = metrics().maxY;
    renderSceneInstantly();
    return true;
  }
  if (!gombocFoundPacifier) {
    showLine(story('barnNoClue'));
    return false;
  }
  if (!barnIsOpen) {
    if (!gotKey) {
      const message = story('barnNeedKey');
      needKey = true;
      showLine(message);
      return false;
    }
    const message = story('barnOpen');
    barnIsOpen = true;
    needKey = false;
    syncGameVisuals();
    showLine(message);
    return false;
  }
  sceneNumber = barnInsideScene;
  playerX = 50;
  playerY = metrics().maxY;
  renderSceneInstantly();
  return true;
}

function metrics() {
  const bounds = worldTrack.children[sceneNumber - 1].getBoundingClientRect();
  const scale = getPlayerScale();
  let xInset = (player.offsetWidth * scale / 2 / bounds.width) * 100;
  const yInset = (player.offsetHeight * scale / 2 / bounds.height) * 100;
  if (sceneNumber === houseInsideScene && miniKalan) {
    xInset += (30 * worldObjectScale / bounds.width) * 100;
  }
  let minY = Math.max(45.6, yInset + 2);
  if (sceneNumber === houseInsideScene && miniKalan) {
    const normalYInset = (player.offsetHeight * 1.5 * worldObjectScale / 2 / bounds.height) * 100;
    const normalMinY = Math.max(45.6, normalYInset + 2);
    const extraUpwardPercent = (35 * worldObjectScale / bounds.height) * 100;
    minY = Math.max(minY, normalMinY + normalYInset - yInset - extraUpwardPercent);
  } else if (sceneNumber >= 1 && sceneNumber <= 4 && miniKalan) {
    const normalYInset = (player.offsetHeight * outdoorCharacterScale * worldObjectScale / 2 / bounds.height) * 100;
    const normalMinY = Math.max(45.6, normalYInset + 2);
    minY = Math.max(minY, normalMinY + normalYInset - yInset);
  }
  return { bounds, xInset, yInset, minY, maxY: 100 - yInset - 2 };
}

function returnToMenu() {
  hideLoading();
  const canResume = cutsceneOverlay.hidden;
  restoreExitMessage();
  continueButton.hidden = !canResume;
  pausedMusicKey = canResume ? activeMusicKey : null;
  if (canResume) pauseAllMusic();
  cutsceneOverlay.hidden = true;
  stopWalking();
  gameScreen.hidden = true;
  menuScreen.hidden = false;
  startMusic('intro', { loop: false, restart: true });
  (canResume ? continueButton : startButton).focus();
}

document.querySelector('#credits-button').addEventListener('click', () => {
  menuScreen.hidden = true;
  creditsScreen.hidden = false;
  document.querySelector('#credits-back').focus();
});
document.querySelector('#credits-back').addEventListener('click', () => {
  creditsScreen.hidden = true;
  menuScreen.hidden = false;
  document.querySelector('#credits-button').focus();
});
document.querySelector('#extras-button').addEventListener('click', () => {
  menuScreen.hidden = true;
  extrasScreen.hidden = false;
  extrasScreen.querySelector('.extra-link').focus();
});
document.querySelector('#extras-back').addEventListener('click', () => {
  extrasScreen.hidden = true;
  menuScreen.hidden = false;
  document.querySelector('#extras-button').focus();
});
document.querySelectorAll('.extra-link[href="#"]').forEach((link) => {
  link.addEventListener('click', (event) => event.preventDefault());
});
document.querySelector('#settings-button').addEventListener('click', () => {
  menuScreen.hidden = true;
  settingsScreen.hidden = false;
  soundToggle.focus();
});
document.querySelector('#codex-button').addEventListener('click', () => {
  const image = document.querySelector('.codex-image');
  setImageSource(image, codexAssets[currentLanguage].src);
  waitForImages([image]);
  menuScreen.hidden = true;
  codexScreen.hidden = false;
  document.querySelector('#codex-back').focus();
});
document.querySelector('#codex-back').addEventListener('click', () => {
  hideLoading();
  codexScreen.hidden = true;
  menuScreen.hidden = false;
  document.querySelector('#codex-button').focus();
});
document.querySelector('#settings-back').addEventListener('click', () => {
  settingsScreen.hidden = true;
  menuScreen.hidden = false;
  document.querySelector('#settings-button').focus();
});
languageSelect.addEventListener('change', () => applyLanguage(languageSelect.value));
graphicsSelect.addEventListener('change', () => {
  graphicsStyle = graphicsSelect.value;
  localStorage.setItem('game-graphics', graphicsStyle);
  applyGraphics();
});
soundToggle.addEventListener('click', () => {
  soundEnabled = !soundEnabled;
  const copy = text[currentLanguage];
  soundToggle.textContent = soundEnabled ? copy.on : copy.off;
  soundToggle.setAttribute('aria-pressed', String(soundEnabled));
  if (soundEnabled) resumeActiveMusic();
  else pauseAllMusic(true);
});
function showGame() {
  continueButton.hidden = true;
  menuScreen.hidden = true;
  gameScreen.hidden = false;
  syncWorldObjectScale();
  world.focus();
}

continueButton.addEventListener('click', () => {
  if (continueButton.hidden) return;
  pauseAllMusic();
  activeMusicKey = pausedMusicKey;
  pausedMusicKey = null;
  showGame();
  loadGameImages();
  resumeActiveMusic();
});

startButton.addEventListener('click', () => {
  pausedMusicKey = null;
  resetGameState();
  showGame();
  if (DEBUG === 1) {
    cutsceneOverlay.hidden = true;
    loadGameImages();
    startMusic('background', { loop: true, restart: true });
  } else showCutscenes(['assets/webp/atvezeto_01.webp']);
});
const worldExitButton = document.querySelector('#world-exit-button');
let messageBeforeExitHover = null;
worldExitButton.addEventListener('pointerenter', () => {
  messageBeforeExitHover = { text: interactionMessage.textContent, hidden: interactionMessage.hidden };
  showLine(text[currentLanguage].exitHint);
});
function restoreExitMessage() {
  if (interactionMessage.textContent !== text[currentLanguage].exitHint || !messageBeforeExitHover) return;
  interactionMessage.textContent = messageBeforeExitHover.text;
  interactionMessage.hidden = messageBeforeExitHover.hidden;
  messageBeforeExitHover = null;
}
worldExitButton.addEventListener('pointerleave', restoreExitMessage);
worldExitButton.addEventListener('click', returnToMenu);

const menuButtons = [...document.querySelectorAll('#main-menu-nav button')];
const settingsControls = [...settingsScreen.querySelectorAll('button, select')];
const extrasControls = [...extrasScreen.querySelectorAll('a, button')];
document.addEventListener('keydown', (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || !introScreen.hidden) return;
  if (event.key === 'Backspace' || (event.key === 'Escape' && !gameScreen.hidden)) {
    event.preventDefault();
    if (event.repeat || !menuScreen.hidden) return;
    if (!gameScreen.hidden) returnToMenu();
    else document.querySelector('.screen:not([hidden]) .menu-button.primary')?.click();
    return;
  }
  let controls;
  if (!menuScreen.hidden) controls = menuButtons.filter(button => !button.hidden);
  else if (!settingsScreen.hidden) controls = settingsControls;
  else if (!extrasScreen.hidden) controls = extrasControls;
  else return;

  const index = controls.indexOf(document.activeElement);
  if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
    event.preventDefault();
    const step = event.key === 'ArrowDown' ? 1 : -1;
    const current = index < 0 && step < 0 ? 0 : index;
    controls[(current + step + controls.length) % controls.length].focus();
  } else if (event.key === 'Enter' || event.key === ' ') {
    const control = controls[index] ?? controls[0];
    if (event.repeat || index < 0) {
      event.preventDefault();
      if (!event.repeat) control.click();
    } else if (event.key === 'Enter' && control instanceof HTMLSelectElement && control.showPicker) {
      event.preventDefault();
      control.showPicker();
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (gameScreen.hidden || event.defaultPrevented) return;
  if (!loadingScreen.hidden) return;
  if (event.target instanceof Element && event.target.closest('#cutscene-caption a')) return;
  const key = event.code === 'Space' ? 'space' : event.key.toLowerCase();
  if (key !== 'enter' && key !== 'space' && !movementDirections.has(key)) return;
  event.preventDefault();
  if (!event.repeat || (key === 'enter' && cutsceneOverlay.hidden)) pressGameKey(key);
});

function pressGameKey(direction) {
  if (gameScreen.hidden || rotatePhone.open || !loadingScreen.hidden) return;
  if (!cutsceneOverlay.hidden) {
    if (direction === 'enter' || direction === 'space') advanceCutscene();
    return;
  }

  if (direction === 'space') {
    if (sceneNumber === mouseHomeScene || sceneNumber === pacifierRoomScene) {
      showLine(story('burrowSize'));
      return;
    }
    const playerFoot = player.querySelector('.player-shadow');
    const worldHeight = world.getBoundingClientRect().height;
    const footBefore = playerFoot.getBoundingClientRect().bottom;
    miniKalan = !miniKalan;
    syncGameVisuals();
    const footAfter = playerFoot.getBoundingClientRect().bottom;
    playerY += ((footBefore - footAfter) / worldHeight) * 100;
    const { minY, maxY } = metrics();
    playerY = Math.max(minY, Math.min(maxY, playerY));
    showLine(miniKalan ? text[currentLanguage].miniShrunk : text[currentLanguage].miniGrown);
    renderPlayer();
    return;
  }

  if (direction === 'enter') {
    const target = getNearbyTarget();
    if (target) showLine(talkTo(target.key));
    else interactionMessage.hidden = true;
    return;
  }

  if (!movementDirections.has(direction) || heldMovementKeys.has(direction)) return;
  heldMovementKeys.add(direction);
  if (!sceneSliding) player.classList.add('is-walking');
  if (movementFrame === null) {
    lastMovementTime = performance.now();
    movementFrame = requestAnimationFrame(walkFrame);
  }
}

function walkFrame(now) {
  updateWalking(now);
  if (heldMovementKeys.size) movementFrame = requestAnimationFrame(walkFrame);
}

function updateWalking(now) {
  if (gameScreen.hidden || !cutsceneOverlay.hidden) return stopWalking();
  if (sceneSliding || now <= lastMovementTime) return;
  const elapsed = Math.min(now - lastMovementTime, 100);
  lastMovementTime = now;
  const direction = [...heldMovementKeys].pop();
  const [dx, dy] = movementDirections.get(direction);
  const small = miniKalan && sceneNumber !== mouseHomeScene;
  const distance = WALK_SPEED * elapsed / 1000 * (small ? 0.5 : 1);
  // Keep collision checks close together even on slow frames.
  const steps = Math.ceil(distance);
  const movement = [dx * distance / steps, dy * distance / steps];
  for (let i = 0; i < steps && heldMovementKeys.size && !sceneSliding; i++) movePlayer(movement);
}

function pauseDuringSceneSlide() {
  const slide = worldTrack.getAnimations().find(animation => animation.transitionProperty === 'left');
  if (!slide) {
    worldTrack.classList.remove('sliding');
    return;
  }
  sceneSliding = true;
  player.classList.remove('is-walking');
  function finishSlide() {
    worldTrack.classList.remove('sliding');
    sceneSliding = false;
    lastMovementTime = performance.now();
    if (heldMovementKeys.size) player.classList.add('is-walking');
  }
  slide.finished.then(finishSlide, finishSlide);
}

function movePlayer(movement) {
  interactionMessage.hidden = true;

  if (movement[0] < 0) {
    player.classList.add('facing-left');
    player.classList.remove('facing-right', 'facing-front', 'facing-back');
  } else if (movement[0] > 0) {
    player.classList.add('facing-right');
    player.classList.remove('facing-left', 'facing-front', 'facing-back');
  }
  if (movement[1] < 0) {
    player.classList.add('facing-back');
    player.classList.remove('facing-front', 'facing-left', 'facing-right');
  } else if (movement[1] > 0) {
    player.classList.add('facing-front');
    player.classList.remove('facing-back', 'facing-left', 'facing-right');
  }

  const { xInset, yInset, minY, maxY } = metrics();
  let nextX = playerX + movement[0];
  let nextY = playerY + movement[1];
  // On short screens the player's feet cannot reach the usual door threshold.
  const doorEntryY = Math.max(minY, 64 - yInset);
  const atBarnDoor = sceneNumber === barnOutsideScene
    && movement[1] < 0
    && nextY <= doorEntryY
    && playerX >= barnDoorXRange.left
    && playerX <= barnDoorXRange.right;
  if (atBarnDoor) {
    openBarnOrSpeak();
    renderPlayer();
    return;
  }
  const atHouseDoor = sceneNumber === houseOutsideScene
    && movement[1] < 0
    && nextY <= doorEntryY
    && playerX >= houseDoorXRange.left
    && playerX <= houseDoorXRange.right;
  if (atHouseDoor) {
    sceneNumber = houseInsideScene;
    playerX = 44;
    playerY = metrics().maxY;
    renderSceneInstantly();
    renderPlayer();
    return;
  }
  if (sceneNumber === barnInsideScene && movement[1] > 0 && nextY >= maxY) {
    sceneNumber = barnOutsideScene;
    playerX = (barnDoorXRange.left + barnDoorXRange.right) / 2;
    playerY = metrics().minY;
    renderSceneInstantly();
    renderPlayer();
    return;
  }
  if (sceneNumber === houseInsideScene && movement[1] > 0 && nextY >= maxY) {
    sceneNumber = houseOutsideScene;
    playerX = (houseDoorXRange.left + houseDoorXRange.right) / 2;
    playerY = metrics().minY;
    renderSceneInstantly();
    renderPlayer();
    return;
  }
  if (sceneNumber === houseInsideScene && movement[0] < 0 && nextX <= Math.max(mouseHoleX, xInset)) {
    if (DEBUG !== 1 && !gotCheese) {
      if (miniKalan) showLine(story('needCheeseMini'));
    } else if (DEBUG !== 1 && !miniKalan) showLine(story('needMini'));
    else {
      sceneNumber = mouseHomeScene;
      playerX = 93.4;
      playerY = 57.6;
      renderSceneInstantly();
      renderPlayer();
    }
    renderPlayer();
    return;
  }
  if (DEBUG !== 1 && sceneNumber === mouseHomeScene && movement[0] > 0 && nextX >= 100 - xInset) {
    switchSceneKeepingFeet(houseInsideScene, mouseHoleX, playerY);
    return;
  }
  if (sceneNumber === pacifierRoomScene && movement[0] < 0 && nextX <= xInset) {
    sceneNumber = mouseHomeScene;
    playerX = 100 - xInset;
    renderSceneInstantly();
    renderPlayer();
    return;
  }

  if (
    sceneNumber === mouseHomeScene
    && nextX > mouseHomeBlockedArea.left
    && nextX < mouseHomeBlockedArea.right
    && nextY > mouseHomeBlockedArea.top
    && nextY < mouseHomeBlockedArea.bottom
  ) {
    if (movement[0]) nextX = playerX;
    if (movement[1]) nextY = playerY;
  }

  if (movement[0] && collidesAt(nextX, playerY, xInset, yInset, false, true)) nextX = playerX;
  if (movement[1] && collidesAt(playerX, nextY, xInset, yInset, movement[1] > 0, false, movement[1] < 0)) nextY = playerY;

  const previousScene = sceneNumber;
  if (DEBUG === 1) {
    if (movement[0] < 0 && nextX < xInset) {
      if (sceneNumber > 1) {
        sceneNumber -= 1;
        playerX = 100 - xInset;
        renderScene();
      } else playerX = xInset;
    } else if (movement[0] > 0 && nextX > 100 - xInset) {
      if (sceneNumber < 9) {
        sceneNumber += 1;
        playerX = xInset;
        renderScene();
      } else playerX = 100 - xInset;
    } else {
      playerX = Math.max(xInset, Math.min(100 - xInset, nextX));
    }
  } else if (sceneNumber >= outdoorSceneMin && sceneNumber <= outdoorSceneMax) {
    const leftBoundary = sceneNumber === outdoorSceneMin ? Math.max(xInset, 20.5) : xInset;
    if (movement[0] < 0 && nextX < leftBoundary) {
      if (sceneNumber === outdoorSceneMin) playerX = leftBoundary;
      else {
        sceneNumber -= 1;
        playerX = 100 - xInset;
        renderScene();
      }
    } else if (movement[0] > 0 && nextX > 100 - xInset) {
      if (sceneNumber === outdoorSceneMax || (sceneNumber === 4 && !gaveCumiToCsopp)) {
        playerX = 100 - xInset;
        if (sceneNumber === 4) showLine(text[currentLanguage].concertBoundary);
      } else {
        sceneNumber += 1;
        playerX = xInset;
        renderScene();
      }
    } else {
      playerX = Math.max(xInset, Math.min(100 - xInset, nextX));
    }
  } else {
    playerX = Math.max(xInset, Math.min(100 - xInset, nextX));
  }
  playerY = Math.max(minY, Math.min(maxY, nextY));
  if (sceneNumber !== previousScene) worldTrack.classList.add('sliding');
  renderPlayer();
  if (sceneNumber !== previousScene) pauseDuringSceneSlide();
}

document.addEventListener('keyup', (event) => releaseMovement(event.key.toLowerCase()));

function releaseMovement(direction) {
  if (!heldMovementKeys.has(direction)) return;
  updateWalking(performance.now());
  heldMovementKeys.delete(direction);
  if (!heldMovementKeys.size) stopWalking();
}
function stopWalking() {
  if (movementFrame !== null) cancelAnimationFrame(movementFrame);
  movementFrame = null;
  heldMovementKeys.clear();
  player.classList.remove('is-walking');
}
window.addEventListener('blur', stopWalking);

if (touchLayout) {
  if (isTablet) rotatePhone.textContent = 'Kérlek, forgasd vízszintes helyzetbe a tabletedet.';
  appShell.classList.add('phone');
  gameScreen.append(worldExitButton);
  rotatePhone.addEventListener('cancel', event => event.preventDefault());
  matchMedia('(orientation: portrait)').addEventListener('change', syncPhoneOrientation);
  syncPhoneOrientation();

  if (fullscreenAvailable) {
    menuScreen.addEventListener('click', event => {
      if (rotatePhone.open || !introScreen.hidden || event.target.closest('button, a')) return;
      toggleFullscreen();
    });

    gameScreen.addEventListener('click', event => {
      if (rotatePhone.open || !loadingScreen.hidden || event.target.closest('button, a')) return;
      const bounds = gameScreen.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;
      if (x >= 0.3 && x <= 0.7 && y >= 0.25 && y <= 0.75) toggleFullscreen();
    });
  }

  for (const button of phoneControls.querySelectorAll('button')) {
    const key = button.dataset.key;
    if (movementDirections.has(key)) {
      button.addEventListener('pointerdown', event => {
        if (event.button !== 0) return;
        event.preventDefault();
        button.setPointerCapture(event.pointerId);
        pressGameKey(key);
      });
      button.addEventListener('lostpointercapture', () => releaseMovement(key));
    } else {
      button.addEventListener('click', () => pressGameKey(key));
    }
  }
}

applyLanguage(currentLanguage);
applyGraphics();
resetGameState();
introScreen.focus();
startMusic('intro', { loop: false, restart: true });
