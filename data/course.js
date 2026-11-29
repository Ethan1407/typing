// 新手 14 天學習路線：每天的目標和任務（任務按鈕會直接打開對應的練習）
// go 的欄位：tab 分頁、set 單字練習題庫、custom 自訂字、scheme 輸入法（cj／sc）、view 拆字畫面、mode 拆字作答方式、sset 拆字題庫、min 測驗分鐘、src 測驗文章
window.COURSE = [
  { day: 1, title: '認識倉頡：哲理類字根', goal: '記住 A～G 七個字根：日月金木水火土。', tasks: [
    ['看字根表的哲理類', { tab: 'split', view: 'table' }],
    ['練習 日月金木水火土', { tab: 'drill', set: 'custom', custom: '日月金木水火土', scheme: 'cj' }] ] },
  { day: 2, title: '筆畫類字根', goal: '記住 H～N：竹戈十大中一弓，它們代表斜、點、交、叉、縱、橫、鈎。', tasks: [
    ['練習 竹戈十大中一弓', { tab: 'drill', set: 'custom', custom: '竹戈十大中一弓', scheme: 'cj' }],
    ['複習前兩天的字根', { tab: 'drill', set: 'custom', custom: '日月金木水火土竹戈十大中一弓', scheme: 'cj' }] ] },
  { day: 3, title: '人身類字根', goal: '記住 O～R：人心手口。', tasks: [
    ['練習 人心手口', { tab: 'drill', set: 'custom', custom: '人心手口', scheme: 'cj' }] ] },
  { day: 4, title: '字形類字根', goal: '記住 S～Y：尸廿山女田卜，以及特別鍵 X（難）、Z（重）。', tasks: [
    ['練習 尸廿山女田卜', { tab: 'drill', set: 'custom', custom: '尸廿山女田卜', scheme: 'cj' }],
    ['看特別鍵難、重的說明', { tab: 'split', view: 'table' }] ] },
  { day: 5, title: '複習全部字根', goal: '不看提示也能打出 24 個字根的位置。', tasks: [
    ['字根練習（全部）', { tab: 'drill', set: 'radical', scheme: 'cj' }] ] },
  { day: 6, title: '輔助字形', goal: '知道每個字根還代表哪些相似的形狀（看圖裡橘色的筆畫）。', tasks: [
    ['看字根表的輔助字形', { tab: 'split', view: 'table' }],
    ['讀拆字規則 1～4', { tab: 'split', view: 'rules' }] ] },
  { day: 7, title: '速成入門', goal: '速成只要打倉頡碼的第一碼和最後一碼，先用速成打出常用字。', tasks: [
    ['用速成練習常用 300 字', { tab: 'drill', set: 'common300', scheme: 'sc' }] ] },
  { day: 8, title: '速成文章', goal: '用速成完成一次 1 分鐘文章測驗。', tasks: [
    ['速成練習常用 300 字', { tab: 'drill', set: 'common300', scheme: 'sc' }],
    ['1 分鐘文章測驗（速成）', { tab: 'test', min: 1, src: 'passage', scheme: 'sc' }] ] },
  { day: 9, title: '字首＋字身', goal: '了解字首取首尾、字身取首次尾的規則。', tasks: [
    ['讀拆字規則 2、3', { tab: 'split', view: 'rules' }],
    ['拆字練習（選擇題）', { tab: 'split', view: 'quiz', mode: 'choice', sset: 'common300' }] ] },
  { day: 10, title: '完整倉頡碼', goal: '從速成進階到完整倉頡，開著字碼提示練習。', tasks: [
    ['完整倉頡練習常用 300 字', { tab: 'drill', set: 'common300', scheme: 'cj' }] ] },
  { day: 11, title: '特殊拆法', goal: '認識字根取大、複合字、難字碼等特殊情況。', tasks: [
    ['讀拆字規則 5～9', { tab: 'split', view: 'rules' }],
    ['拆字練習：難拆字', { tab: 'split', view: 'quiz', mode: 'choice', sset: 'hard' }] ] },
  { day: 12, title: '常用 850 字', goal: '擴大練習範圍到 850 個常用字。', tasks: [
    ['練習常用 850 字', { tab: 'drill', set: 'common', scheme: 'cj' }] ] },
  { day: 13, title: '自己拆字', goal: '不靠選項，自己打出字根；拆錯的字會進拆字筆記本。', tasks: [
    ['拆字練習（自己輸入）', { tab: 'split', view: 'quiz', mode: 'type', sset: 'common300' }],
    ['複習拆字筆記本', { tab: 'split', view: 'book' }] ] },
  { day: 14, title: '畢業測驗', goal: '完成一次 3 分鐘文章測驗，產生分享圖紀念一下！', tasks: [
    ['3 分鐘文章測驗', { tab: 'test', min: 3, src: 'passage', scheme: 'cj' }] ] },
];
