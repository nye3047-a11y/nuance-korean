/*
 * i18n.js — UI text for each language.
 * Rule from CLAUDE.md §5: translate the explanations and the UI, never the Korean
 * being learned. Korean examples inside messages are passed in as arguments.
 * ja / zh are AI drafts and have not been checked by a native speaker yet.
 */
(function (root) {
  "use strict";
  var q = function (w, r) { return "“" + w + "” → “" + r + "”: "; };
  var qj = function (w, r) { return "「" + w + "」→「" + r + "」："; };

  var I18N = {
    en: {
      langName: "English",
      menu: "Menu",
      close: "Close",
      heroEyebrow: "For learners of Korean",
      seeAll: "See all cards",
      readCard: "Read card →",
      ctaTitle: "Explanations you can trust, not just answers.",
      ctaBody: "Every grammar card shows whether a native teacher has checked it, so you always know what you’re learning from.",
      ctaBtn: "Check a sentence",
      footTagline: "A checker for the particles and endings that make Korean sound natural.",
      footProduct: "Product",
      footAbout: "How it works",
      footReview: "Grammar cards marked ✅ are reviewed by a native Korean tutor",
      footVoice: "Voices are always labelled: native recording or text-to-speech",
      planCta: ["Start free", "Choose Learner", "Contact us"],
      featured: "Most popular",
      navCheck: "Check", navCards: "Grammar cards", navPricing: "Pricing", navHistory: "History",
      login: "Log in", signup: "Sign up", logout: "Log out", cancel: "Cancel",
      email: "Email", password: "Password",
      createAccount: "Create an account", haveAccount: "I already have an account",
      authNote: "Draft only: no real authentication.",
      welcome: "Welcome!", loggedOut: "Logged out",
      footer: "Draft site. Login is simulated and nothing leaves your browser. Korean stays Korean; explanations follow your language.",

      heroTitle: "Small words. Big nuance.",
      heroLead: "Type a sentence. See what to fix and why.",
      yourSentence: "Your sentence",
      tryExample: "Try an example",
      situation: "Situation (optional)",
      situationPh: "e.g. Telling a close friend about what happened yesterday",
      check: "Check",
      typeToBegin: "Type a sentence to begin.",
      checked: "Checked sentence",
      particle: "조사 · Particle", ending: "어미 · Ending",
      issues: function (n) { return n === 1 ? "1 issue to fix" : n + " issues to fix"; },
      noIssue: "No issues found by these rules.",
      tryThis: "Try this",
      why: "Why",
      needsReview: "Not sure · needs review",
      listen: "Listen", browserVoice: "AI voice (browser)",
      openCard: "Open grammar card", report: "Report a problem",
      toastReport: "Thanks! In the full app this goes to the review queue.",
      noVoice: "No Korean voice found on this device.",
      popularCards: "Popular grammar cards",
      rulesNote: "This checker runs on a few hand-written rules, not AI. It can miss mistakes, and items marked “needs review” may be wrong.",

      sitUsed: "Situation used",
      sitNotUsed: "Situation noted, but these rules couldn’t use it",
      noSit: "No situation given: judged from the sentence alone",
      assumedPast: "Assumed: already happened (past)",
      assumedPastSit: "From your situation: already happened (past)",
      assumedFormal: "From your situation: someone to speak politely to",
      assumedCasual: "From your situation: someone close",
      adviceTooCasual: "Your situation suggests someone you should be polite to, but the sentence ends in casual speech (반말). Consider -아요/어요 or -습니다.",
      adviceTooStiff: "With someone close, -습니다 can sound stiff. -아요/어요 or casual speech (반말) is more natural.",

      msg: {
        tense: function (w, r, sit) { return q(w, r) + "the situation is already over, so use the past form -았/었는데 instead of -는데." + (sit ? " (Based on your situation note.)" : ""); },
        adj: function (w, r) { return q(w, r) + "this is an adjective (a describing word). Adjectives take -(으)ㄴ데, not -는데."; },
        obj: function (w, r) { return q(w, r) + "use 를 after a vowel and 을 after a final consonant (받침)."; },
        topic: function (w, r) { return q(w, r) + "use 는 after a vowel and 은 after a final consonant (받침)."; },
        subj: function (w, r) { return q(w, r) + "use 가 after a vowel and 이 after a final consonant (받침)."; },
        place: function (w, r) { return q(w, r) + "the verb is an action, so the place where it happens takes 에서. 에 is for destinations, times and where something exists."; },
        reason: function (w, r) { return q(w, r) + "the sentence ends with a request or suggestion, and -아/어서 can’t be followed by one. Use -(으)니까."; }
      },

      cardsTitle: "Grammar cards",
      cardsLead: "Short, concrete explanations of the particles and endings learners mix up most.",
      all: "All", particles: "Particles", endings: "Endings",
      backToCards: "← All grammar cards",
      draftBadge: "Draft · not yet native-reviewed",
      howToAttach: "How to attach",
      commonMistake: "Common mistake",
      examples: "Examples",

      pricingTitle: "Pricing",
      pricingLead: "Draft plans for discussion. Prices are placeholders, not final.",
      plans: [
        ["Free", "$0", "", ["A few checks a day", "All grammar cards"]],
        ["Learner", "$7", "/ month", ["Unlimited checks", "Saved history", "Native voice on popular sentences"]],
        ["Teacher", "TBD", "", ["For classes", "Team seats"]]
      ],

      historyTitle: "History",
      historyLogin: "Log in to keep your past checks.",
      historyEmpty: "No checks yet. Run one from the Check page.",
      toFix: function (n) { return n + " to fix"; },
      noIssues: "No issues"
    },

    ja: {
      langName: "日本語",
      menu: "メニュー",
      close: "閉じる",
      heroEyebrow: "韓国語学習者のために",
      seeAll: "すべてのカードを見る",
      readCard: "カードを読む →",
      ctaTitle: "答えだけでなく、信頼できる説明を。",
      ctaBody: "文法カードには、ネイティブ講師が確認したかどうかが必ず表示されます。何をもとに学んでいるのか、いつでも分かります。",
      ctaBtn: "文をチェックする",
      footTagline: "韓国語を自然にする助詞と語尾をチェックするサービスです。",
      footProduct: "サービス",
      footAbout: "しくみ",
      footReview: "✅ の文法カードは韓国語ネイティブの講師が確認済みです",
      footVoice: "音声はネイティブ録音か自動読み上げかを必ず表示します",
      planCta: ["無料で始める", "学習者プランを選ぶ", "お問い合わせ"],
      featured: "人気",
      navCheck: "チェック", navCards: "文法カード", navPricing: "料金", navHistory: "履歴",
      login: "ログイン", signup: "新規登録", logout: "ログアウト", cancel: "キャンセル",
      email: "メールアドレス", password: "パスワード",
      createAccount: "アカウントを作成", haveAccount: "アカウントをお持ちの方",
      authNote: "試作版のため、実際の認証は行いません。",
      welcome: "ようこそ！", loggedOut: "ログアウトしました",
      footer: "試作版サイトです。ログインは模擬で、データはブラウザの外に送られません。韓国語は韓国語のまま、説明はあなたの言語で表示されます。",

      heroTitle: "小さな言葉、大きなニュアンス。",
      heroLead: "文を入力すると、直すところと理由がわかります。",
      yourSentence: "あなたの文",
      tryExample: "例を試す",
      situation: "状況（任意）",
      situationPh: "例：親しい友達に昨日の出来事を話している",
      check: "チェックする",
      typeToBegin: "文を入力してください。",
      checked: "チェックした文",
      particle: "조사 · 助詞", ending: "어미 · 語尾",
      issues: function (n) { return "修正が必要：" + n + "件"; },
      noIssue: "このルールでは問題は見つかりませんでした。",
      tryThis: "こう直してみましょう",
      why: "理由",
      needsReview: "確信なし · 確認待ち",
      listen: "聞く", browserVoice: "AI音声（ブラウザ）",
      openCard: "文法カードを開く", report: "問題を報告",
      toastReport: "ありがとうございます。正式版ではレビュー待ちに送られます。",
      noVoice: "この端末に韓国語の音声がありません。",
      popularCards: "よく見られる文法カード",
      rulesNote: "このチェックはAIではなく、手書きのいくつかのルールで動いています。見落としがあり、「確認待ち」の項目は間違っている可能性があります。",

      sitUsed: "状況を反映",
      sitNotUsed: "状況は受け取りましたが、このルールでは使えませんでした",
      noSit: "状況の入力なし：文だけで判断しました",
      assumedPast: "推定：すでに終わったこと（過去）",
      assumedPastSit: "状況より：すでに終わったこと（過去）",
      assumedFormal: "状況より：丁寧に話すべき相手",
      assumedCasual: "状況より：親しい相手",
      adviceTooCasual: "状況から丁寧に話すべき相手のようですが、文がタメ口（반말）で終わっています。-아요/어요 か -습니다 を検討してください。",
      adviceTooStiff: "親しい相手には -습니다 は堅く聞こえることがあります。-아요/어요 かタメ口（반말）のほうが自然です。",

      msg: {
        tense: function (w, r, sit) { return qj(w, r) + "もう終わった出来事なので、-는데ではなく過去形の-았/었는데を使います。" + (sit ? "（入力された状況に基づく判断）" : ""); },
        adj: function (w, r) { return qj(w, r) + "これは形容詞です。形容詞には -는데 ではなく -(으)ㄴ데 を付けます。"; },
        obj: function (w, r) { return qj(w, r) + "母音で終わる語には를、パッチム（받침）のある語には을を付けます。"; },
        topic: function (w, r) { return qj(w, r) + "母音で終わる語には는、パッチム（받침）のある語には은を付けます。"; },
        subj: function (w, r) { return qj(w, r) + "母音で終わる語には가、パッチム（받침）のある語には이を付けます。"; },
        place: function (w, r) { return qj(w, r) + "動作を表す動詞なので、その動作をする場所には에서を使います。에は行き先・時間・存在する場所に使います。"; },
        reason: function (w, r) { return qj(w, r) + "文が依頼や提案で終わっています。-아/어서の後ろに依頼・提案は来られないので、-(으)니까を使います。"; }
      },

      cardsTitle: "文法カード",
      cardsLead: "学習者が混同しやすい助詞と語尾を、短く具体的に説明します。",
      all: "すべて", particles: "助詞", endings: "語尾",
      backToCards: "← 文法カード一覧",
      draftBadge: "下書き · ネイティブ未確認",
      howToAttach: "付け方",
      commonMistake: "よくある間違い",
      examples: "例文",

      pricingTitle: "料金",
      pricingLead: "検討用の料金案です。価格は仮のもので、確定ではありません。",
      plans: [
        ["無料", "$0", "", ["1日数回のチェック", "すべての文法カード"]],
        ["学習者", "$7", "/ 月", ["チェック無制限", "履歴の保存", "人気の文にネイティブ音声"]],
        ["講師", "未定", "", ["クラス向け", "チーム利用"]]
      ],

      historyTitle: "履歴",
      historyLogin: "ログインすると、過去のチェックを保存できます。",
      historyEmpty: "まだチェックがありません。チェックページから始めましょう。",
      toFix: function (n) { return "修正 " + n + "件"; },
      noIssues: "問題なし"
    },

    zh: {
      langName: "中文",
      menu: "菜单",
      close: "关闭",
      heroEyebrow: "为韩语学习者打造",
      seeAll: "查看全部语法卡",
      readCard: "阅读语法卡 →",
      ctaTitle: "不只是答案，更是可信的讲解。",
      ctaBody: "每张语法卡都会标明是否经过母语教师审核，让你清楚自己在学什么。",
      ctaBtn: "检查句子",
      footTagline: "检查让韩语更自然的助词和词尾。",
      footProduct: "产品",
      footAbout: "工作方式",
      footReview: "标有 ✅ 的语法卡已由韩语母语老师审核",
      footVoice: "语音会标明是母语者录音还是语音合成",
      planCta: ["免费开始", "选择学习者方案", "联系我们"],
      featured: "最受欢迎",
      navCheck: "检查", navCards: "语法卡", navPricing: "价格", navHistory: "记录",
      login: "登录", signup: "注册", logout: "退出", cancel: "取消",
      email: "邮箱", password: "密码",
      createAccount: "创建账号", haveAccount: "我已有账号",
      authNote: "仅为草稿，没有真正的登录验证。",
      welcome: "欢迎！", loggedOut: "已退出",
      footer: "这是草稿网站。登录是模拟的，数据不会离开你的浏览器。韩语保持韩语原样，说明使用你的语言。",

      heroTitle: "小词语，大语感。",
      heroLead: "输入句子，看看哪里要改、为什么。",
      yourSentence: "你的句子",
      tryExample: "试试示例",
      situation: "情境（可选）",
      situationPh: "例如：正在向好朋友讲昨天发生的事",
      check: "检查",
      typeToBegin: "请输入一个句子。",
      checked: "检查的句子",
      particle: "조사 · 助词", ending: "어미 · 词尾",
      issues: function (n) { return "需要修改：" + n + "处"; },
      noIssue: "按这些规则，没有发现问题。",
      tryThis: "试试这样改",
      why: "原因",
      needsReview: "不确定 · 待审核",
      listen: "朗读", browserVoice: "AI语音（浏览器）",
      openCard: "打开语法卡", report: "反馈问题",
      toastReport: "谢谢！完整版中这会进入审核队列。",
      noVoice: "此设备上没有韩语语音。",
      popularCards: "热门语法卡",
      rulesNote: "这个检查器用的是几条手写规则，不是AI。它可能漏掉错误，标有“待审核”的内容也可能不对。",

      sitUsed: "已参考情境",
      sitNotUsed: "已记录情境，但这些规则无法使用它",
      noSit: "没有填写情境：只根据句子判断",
      assumedPast: "推测：已经发生的事（过去）",
      assumedPastSit: "根据情境：已经发生的事（过去）",
      assumedFormal: "根据情境：需要说敬语的对象",
      assumedCasual: "根据情境：关系亲近的对象",
      adviceTooCasual: "从情境看，对方是需要礼貌说话的人，但句子用的是非敬语（반말）结尾。可以考虑用 -아요/어요 或 -습니다。",
      adviceTooStiff: "对亲近的人用 -습니다 可能显得生硬。用 -아요/어요 或非敬语（반말）更自然。",

      msg: {
        tense: function (w, r, sit) { return qj(w, r) + "这件事已经结束了，所以要用过去式 -았/었는데，而不是 -는데。" + (sit ? "（根据你填写的情境判断）" : ""); },
        adj: function (w, r) { return qj(w, r) + "这是形容词。形容词后面用 -(으)ㄴ데，不用 -는데。"; },
        obj: function (w, r) { return qj(w, r) + "词尾是元音时用 를，有收音（받침）时用 을。"; },
        topic: function (w, r) { return qj(w, r) + "词尾是元音时用 는，有收音（받침）时用 은。"; },
        subj: function (w, r) { return qj(w, r) + "词尾是元音时用 가，有收音（받침）时用 이。"; },
        place: function (w, r) { return qj(w, r) + "这个动词表示动作，所以做这个动作的地点要用 에서。에 用于目的地、时间和存在的地点。"; },
        reason: function (w, r) { return qj(w, r) + "句子以请求或建议结尾，而 -아/어서 后面不能接请求或建议，要用 -(으)니까。"; }
      },

      cardsTitle: "语法卡",
      cardsLead: "简短、具体地讲解学习者最容易混淆的助词和词尾。",
      all: "全部", particles: "助词", endings: "词尾",
      backToCards: "← 全部语法卡",
      draftBadge: "草稿 · 尚未经母语者审核",
      howToAttach: "接法",
      commonMistake: "常见错误",
      examples: "例句",

      pricingTitle: "价格",
      pricingLead: "供讨论的价格草案。价格只是暂定，并非最终价格。",
      plans: [
        ["免费", "$0", "", ["每天几次检查", "全部语法卡"]],
        ["学习者", "$7", "/ 月", ["无限次检查", "保存记录", "热门句子提供母语者录音"]],
        ["教师", "待定", "", ["用于课堂", "团队账号"]]
      ],

      historyTitle: "记录",
      historyLogin: "登录后可以保存检查记录。",
      historyEmpty: "还没有检查记录。去检查页面试试吧。",
      toFix: function (n) { return n + " 处要改"; },
      noIssues: "没有问题"
    }
  };

  /* ---------- Nuance Korean additions (situation presets, nuance, lessons, my page) ---------- */
  /* 2026-12-02 user decision: $10 / $20 / $40 packs (bigger packs get bonus credits) */
  var PACKS = [{ credits: 100, price: 10 }, { credits: 220, price: 20 }, { credits: 480, price: 40 }];
  function extend(t, o) { for (var k in o) t[k] = o[k]; }

  extend(I18N.en, {
    navLessons: "Lessons", navMy: "My page",
    sitLabel: "Who is this for?", sitOptional: "optional",
    presets: { friend: "Close friend", work: "Coworker / Boss", family: "Family / Parents", polite: "Polite / Stranger", diary: "Diary / Note", custom: "Custom" },
    customLabel: "Extra context (optional)",
    customPh: "e.g. Talking about last weekend",
    assumedPreset: function (name) { return "Situation: " + name; },
    nuanceTitle: "Nuance note",
    nuance: {
      tense: "-는데 makes it sound like it is happening right now as you speak. -았/었는데 puts it in the past, as finished background for what comes next.",
      adj: "With an adjective, -(으)ㄴ데 sets a description up as background (“it’s nice, so…”). It feels softer than stating it outright.",
      obj: "Only the sound changes here: 을 and 를 mean exactly the same thing. Getting it right just makes you sound fluent.",
      topic: "은/는 makes this the topic, and often adds a hint of contrast: “as for me… (others may differ)”.",
      subj: "이/가 points at who or what (often new information). 은/는 here would turn it into a topic or a contrast instead.",
      place: "With 에 the place sounds like a destination. With 에서 it becomes the stage where the action happens.",
      reason: "-(으)니까 sounds like “since…, please…”: a reason the listener should act on. -아/어서 just states a natural cause."
    },
    level: {
      formal: "Ends in -습니다: formal. Right for work, presentations and strangers, but stiff with friends.",
      polite: "Ends in -아요/어요: polite and warm. Safe with almost anyone you don’t know well.",
      casual: "Casual speech (반말): close and relaxed. Use it with close friends, younger people or family.",
      plain: "Plain -다 style: written Korean, like a diary, notes or an essay. It sounds blunt when spoken."
    },
    adviceDiaryStyle: "Diaries and notes usually use the plain -다 style (예: 재미있었다), not -요 or -습니다.",
    saveNote: "Save to notes", savedNote: "Saved",
    savedToast: "Saved to My page → History → Saved",
    loginToSave: "Log in to save notes.",
    outOfCredits: "You’re out of credits. Top up to keep checking.",
    topUpNow: "Top up",
    creditsLeft: function (n) { return n === 1 ? "1 credit left" : n + " credits left"; },

    lessonsEyebrow: "Lessons",
    lessonsTitle: "Learn with a native Korean teacher.",
    lessonsLead: "One-to-one lessons for the parts an app can’t fully teach: tone, nuance, and how Koreans actually talk to friends, family and coworkers. Practice speaking, bring your own writing, and fix the particles and endings you keep mixing up.",
    lessonFeatures: [
      ["Conversation coaching", "Practice real situations, from chatting with friends to talking to your boss, and get corrected on the spot."],
      ["Writing feedback", "Send diaries, messages or emails. Get line-by-line corrections with the reason for each change."],
      ["Particle & ending clinic", "Focused sessions on 은/는 vs 이/가, 에 vs 에서, -는데 and the endings you keep mixing up."]
    ],
    sampleTitle: "Sample feedback",
    sampleLead: "This is the kind of note you get after a writing lesson.",
    sampleStudent: "You wrote", sampleTeacher: "Teacher’s note",
    sampleNote: "Two small fixes make this sound natural. The meeting is already over, so -았/었는데 fits better. And 너무 is fine with friends, but in a message to your teacher, 정말 sounds more polite.",
    bookTitle: "Book a lesson",
    bookBody: "Lessons are booked through an external tutoring site. Pick a time that works for you.",
    bookBtn: "Book on italki",
    bookNote: "Opens an external site. This is a placeholder link until the real teacher profile is added.",

    myTitle: "My page",
    myLogin: "Log in to see your saved notes, credits and settings.",
    tabNotes: "Saved notes", tabCredits: "Credits & billing", tabSettings: "Settings",
    notesLead: "Sentences you checked, with what changed and why. Mistakes are saved automatically; press “Save to notes” to bookmark any result.",
    filterAll: "All", filterSaved: "Bookmarked",
    noteTags: { topicSubj: "은/는 vs 이/가", obj: "을/를", place: "에 vs 에서", past: "Past & background endings", reason: "-아서 vs -니까", style: "Speech level" },
    notesEmpty: "No saved notes yet. Check a sentence and it will show up here.",
    notesEmptyFilter: "No notes with this tag yet.",
    remove: "Remove", bookmarkedLbl: "Bookmarked", autoLbl: "Auto-saved", noMistakes: "No mistakes",
    balanceLbl: "Credit balance",
    creditsUnit: function (n) { return n === 1 ? "credit" : "credits"; },
    perCheck: "1 check = 1 credit. Grammar cards are always free.",
    topUpTitle: "Top up",
    packs: PACKS,
    packLabel: function (p) { return p.credits + " credits"; },
    buyDemo: "Buy (demo)",
    boughtToast: function (n) { return "Demo purchase: +" + n + " credits"; },
    usageTitle: "Usage history", purchasesTitle: "Payments & purchases",
    purchaseWelcome: "Welcome credits", purchaseTopup: "Top-up", free: "Free",
    nothingYet: "Nothing yet.", seePlans: "See plans",
    billingNote: "Demo only: no real payment is taken.",
    setLangTitle: "Explanation language", setLangHelp: "Korean sentences and examples always stay in Korean.",
    setAccountTitle: "Account", setEmail: "Email",
    setDefaultPreset: "Default situation", setNone: "None",
    setAutoSave: "Auto-save sentences with mistakes to Saved notes",
    setReset: "Reset demo data", resetDone: "Demo data cleared",
    dateFmt: "en-US"
  });

  extend(I18N.ja, {
    navLessons: "レッスン", navMy: "マイページ",
    sitLabel: "誰に向けた文ですか？", sitOptional: "任意",
    presets: { friend: "親しい友達", work: "同僚・上司", family: "家族・両親", polite: "丁寧に・初対面", diary: "日記・メモ", custom: "自由入力" },
    customLabel: "補足（任意）",
    customPh: "例：先週末の話をしている",
    assumedPreset: function (name) { return "状況：" + name; },
    nuanceTitle: "ニュアンスメモ",
    nuance: {
      tense: "-는데 だと、話している今まさに起きているように聞こえます。-았/었는데 にすると、後ろにつながる「もう終わった背景」になります。",
      adj: "形容詞に -(으)ㄴ데 を付けると、その様子を背景として示します（「いい天気だから…」）。言い切るよりやわらかい印象です。",
      obj: "ここは音だけの違いです。을と를の意味はまったく同じですが、正しく使うと自然に聞こえます。",
      topic: "은/는 はそれを話題にし、「私は（ほかの人は違うかも）」のような対比のニュアンスも加わります。",
      subj: "이/가 は「誰が・何が」を指し示します（新しい情報）。ここで은/는を使うと、話題や対比の意味になります。",
      place: "에 だと場所が「行き先」に聞こえます。에서 にすると、動作が行われる「舞台」になります。",
      reason: "-(으)니까 は「…だから、…してね」と、相手に行動を促す理由になります。-아/어서 は自然な原因を述べるだけです。"
    },
    level: {
      formal: "-습니다 で終わる、かしこまった言い方です。仕事・発表・初対面向けで、友達には硬く聞こえます。",
      polite: "-아요/어요 で終わる、丁寧でやわらかい言い方です。あまり親しくない相手にも安心して使えます。",
      casual: "タメ口（반말）です。親しい友達、年下、家族に使います。",
      plain: "-다 体の書き言葉です。日記・メモ・作文向けで、話すとぶっきらぼうに聞こえます。"
    },
    adviceDiaryStyle: "日記やメモでは、-요 や -습니다 ではなく -다 体（例：재미있었다）を使うのが一般的です。",
    saveNote: "ノートに保存", savedNote: "保存済み",
    savedToast: "My page → 履歴 → 保存済み に保存しました",
    loginToSave: "ノートを保存するにはログインしてください。",
    outOfCredits: "クレジットがありません。チャージして続けましょう。",
    topUpNow: "チャージ",
    creditsLeft: function (n) { return "残り " + n + " クレジット"; },

    lessonsEyebrow: "レッスン",
    lessonsTitle: "ネイティブ講師と学ぶ韓国語。",
    lessonsLead: "アプリだけでは身につきにくい、トーンやニュアンス、友達・家族・同僚との実際の話し方を1対1で学べます。会話の練習をしたり、自分で書いた文を持ってきたり、よく間違える助詞・語尾を直したりできます。",
    lessonFeatures: [
      ["会話コーチング", "友達とのおしゃべりから上司との会話まで、実際の場面を練習し、その場で直してもらえます。"],
      ["作文フィードバック", "日記・メッセージ・メールを送ると、直した理由つきで1行ずつ添削します。"],
      ["助詞・語尾クリニック", "은/는 と 이/가、에 と 에서、-는데 など、混同しやすい部分に集中するレッスンです。"]
    ],
    sampleTitle: "フィードバックの例",
    sampleLead: "作文レッスンの後には、このようなメモが届きます。",
    sampleStudent: "あなたの文", sampleTeacher: "講師のメモ",
    sampleNote: "2か所直すと自然になります。会ったのはもう終わったことなので -았/었는데 がぴったりです。また 너무 は友達には問題ありませんが、先生へのメッセージなら 정말 のほうが丁寧です。",
    bookTitle: "レッスンを予約",
    bookBody: "レッスンは外部の講師予約サイトで予約します。都合のよい時間を選んでください。",
    bookBtn: "italki で予約",
    bookNote: "外部サイトが開きます。講師プロフィールが決まるまでの仮リンクです。",

    myTitle: "マイページ",
    myLogin: "保存したノート、クレジット、設定を見るにはログインしてください。",
    tabNotes: "保存したノート", tabCredits: "クレジットと支払い", tabSettings: "設定",
    notesLead: "チェックした文と、直したところ・その理由です。間違いは自動で保存され、「ノートに保存」でどの結果もブックマークできます。",
    filterAll: "すべて", filterSaved: "ブックマーク",
    noteTags: { topicSubj: "은/는 と 이/가", obj: "을/를", place: "에 と 에서", past: "過去・背景の語尾", reason: "-아서 と -니까", style: "話し方のレベル" },
    notesEmpty: "保存したノートはまだありません。文をチェックするとここに表示されます。",
    notesEmptyFilter: "このタグのノートはまだありません。",
    remove: "削除", bookmarkedLbl: "ブックマーク", autoLbl: "自動保存", noMistakes: "間違いなし",
    balanceLbl: "クレジット残高",
    creditsUnit: function () { return "クレジット"; },
    perCheck: "1回のチェック = 1クレジット。文法カードはいつでも無料です。",
    topUpTitle: "チャージ",
    packs: PACKS,
    packLabel: function (p) { return p.credits + " クレジット"; },
    buyDemo: "購入（デモ）",
    boughtToast: function (n) { return "デモ購入：+" + n + " クレジット"; },
    usageTitle: "利用履歴", purchasesTitle: "支払い・購入履歴",
    purchaseWelcome: "ウェルカムクレジット", purchaseTopup: "チャージ", free: "無料",
    nothingYet: "まだありません。", seePlans: "プランを見る",
    billingNote: "デモのため、実際の支払いは発生しません。",
    setLangTitle: "説明の言語", setLangHelp: "韓国語の文と例文は、いつも韓国語のまま表示されます。",
    setAccountTitle: "アカウント", setEmail: "メールアドレス",
    setDefaultPreset: "いつもの状況", setNone: "なし",
    setAutoSave: "間違いのある文を「保存したノート」に自動保存する",
    setReset: "デモデータをリセット", resetDone: "デモデータを消去しました",
    dateFmt: "ja-JP"
  });

  extend(I18N.zh, {
    navLessons: "课程", navMy: "我的",
    sitLabel: "这句话是对谁说的？", sitOptional: "可选",
    presets: { friend: "好朋友", work: "同事 / 上司", family: "家人 / 父母", polite: "礼貌 / 陌生人", diary: "日记 / 笔记", custom: "自定义" },
    customLabel: "补充说明（可选）",
    customPh: "例如：在讲上周末的事",
    assumedPreset: function (name) { return "情境：" + name; },
    nuanceTitle: "语感提示",
    nuance: {
      tense: "-는데 听起来像是说话的此刻正在发生；-았/었는데 则把它放到过去，作为后面内容的已结束背景。",
      adj: "形容词加 -(으)ㄴ데，是把这个状态当作背景（“天气很好，所以……”），比直接说出来更柔和。",
      obj: "这里只是发音的区别：을 和 를 意思完全一样，用对了听起来更地道。",
      topic: "은/는 把它变成话题，常常还带有对比的意味：“至于我……（别人可能不一样）”。",
      subj: "이/가 指出“是谁 / 是什么”（常是新信息）；这里用 은/는 就会变成话题或对比。",
      place: "用 에，地点听起来像目的地；用 에서，它就成了动作发生的舞台。",
      reason: "-(으)니까 听起来像“既然……，请……”，是希望对方采取行动的理由；-아/어서 只是陈述自然的原因。"
    },
    level: {
      formal: "以 -습니다 结尾：正式。适合工作、发表和陌生人，对朋友说会显得生硬。",
      polite: "以 -아요/어요 结尾：礼貌又亲切，对不太熟的人也可以放心使用。",
      casual: "非敬语（반말）：亲近随意，用于好朋友、比自己年纪小的人或家人。",
      plain: "-다 体：书面语，适合日记、笔记或作文，说出来会显得生硬。"
    },
    adviceDiaryStyle: "日记和笔记一般用 -다 体（例：재미있었다），而不是 -요 或 -습니다。",
    saveNote: "保存到笔记", savedNote: "已保存",
    savedToast: "已保存到 My page → 记录 → 已保存",
    loginToSave: "登录后才能保存笔记。",
    outOfCredits: "点数用完了，充值后可以继续检查。",
    topUpNow: "充值",
    creditsLeft: function (n) { return "剩余 " + n + " 点"; },

    lessonsEyebrow: "课程",
    lessonsTitle: "跟韩语母语老师一起学。",
    lessonsLead: "一对一课程，学习应用难以完全教会的部分：语气、语感，以及韩国人和朋友、家人、同事之间真正的说话方式。可以练习口语、带上自己写的文字，并改正总是混淆的助词和词尾。",
    lessonFeatures: [
      ["会话辅导", "练习真实场景，从和朋友聊天到跟上司说话，当场纠正。"],
      ["写作反馈", "发来日记、消息或邮件，逐句修改并说明每处修改的原因。"],
      ["助词与词尾专项", "集中练习 은/는 和 이/가、에 和 에서、-는데 等你总是混淆的部分。"]
    ],
    sampleTitle: "反馈示例",
    sampleLead: "写作课后，你会收到这样的笔记。",
    sampleStudent: "你写的", sampleTeacher: "老师的笔记",
    sampleNote: "改两处就自然了。见面已经结束了，所以用 -았/었는데 更合适。另外 너무 对朋友说没问题，但发给老师的消息里用 정말 更礼貌。",
    bookTitle: "预约课程",
    bookBody: "课程通过外部的家教预约网站预约，选择适合你的时间即可。",
    bookBtn: "在 italki 预约",
    bookNote: "将打开外部网站。在添加真正的老师资料前，这是一个临时链接。",

    myTitle: "我的",
    myLogin: "登录后可以查看已保存笔记、点数和设置。",
    tabNotes: "已保存笔记", tabCredits: "点数与付款", tabSettings: "设置",
    notesLead: "你检查过的句子，以及改了哪里、为什么。错误会自动保存；按“保存到笔记”可以收藏任何结果。",
    filterAll: "全部", filterSaved: "已收藏",
    noteTags: { topicSubj: "은/는 和 이/가", obj: "을/를", place: "에 和 에서", past: "过去与背景词尾", reason: "-아서 和 -니까", style: "说话层级" },
    notesEmpty: "还没有保存的笔记。检查一个句子后就会显示在这里。",
    notesEmptyFilter: "这个标签下还没有笔记。",
    remove: "删除", bookmarkedLbl: "已收藏", autoLbl: "自动保存", noMistakes: "没有错误",
    balanceLbl: "点数余额",
    creditsUnit: function () { return "点"; },
    perCheck: "检查 1 次 = 1 点。语法卡永远免费。",
    topUpTitle: "充值",
    packs: PACKS,
    packLabel: function (p) { return p.credits + " 点"; },
    buyDemo: "购买（演示）",
    boughtToast: function (n) { return "演示购买：+" + n + " 点"; },
    usageTitle: "使用记录", purchasesTitle: "付款与购买记录",
    purchaseWelcome: "欢迎点数", purchaseTopup: "充值", free: "免费",
    nothingYet: "还没有记录。", seePlans: "查看方案",
    billingNote: "仅为演示，不会真的扣款。",
    setLangTitle: "说明语言", setLangHelp: "韩语句子和例句始终保持韩语原样。",
    setAccountTitle: "账号", setEmail: "邮箱",
    setDefaultPreset: "默认情境", setNone: "无",
    setAutoSave: "把有错误的句子自动保存到“已保存笔记”",
    setReset: "重置演示数据", resetDone: "演示数据已清除",
    dateFmt: "zh-CN"
  });

  /* ---------- Step 1 (2026-11-25): English top menu, level rewrite, new placeholder pages ---------- */
  var NAV_EN = { navReport: "Report", navCheck: "Sentence Check", navVoice: "Voice Feedback", navTrending: "Trending Question", navLessons: "Lessons", navCards: "Grammar cards", navPricing: "Pricing", navMy: "My page", navMore: "More" };
  ["en", "ja", "zh"].forEach(function (l) { extend(I18N[l], NAV_EN); });

  extend(I18N.en, {
    footMenu: "Menu", footMore: "More",
    levelName: { casual: "반말 · casual", polite: "해요체 · polite", formal: "합니다체 · formal / business", plain: "-다 style · diary" },
    appliedTag: function (sit, lvl) { return "Applied: " + sit + (lvl ? " → " + lvl : ""); },
    msgLevel: function (w, r, to) {
      var why = { casual: "with someone close, casual speech (반말) sounds natural; -요 or -습니다 feels distant.",
        polite: "this listener expects polite speech, so add -요 (해요체).",
        formal: "for a boss or business setting, the formal -습니다/-ㅂ니다 ending (합니다체) is the safest choice.",
        plain: "diaries and notes use the plain -다 style, not spoken -요 or -습니다." };
      return "“" + w + "” → “" + r + "”: " + why[to];
    },
    msgPronoun: function (w, r, to) {
      return "“" + w + "” → “" + r + "”: " + (to === "polite" || to === "formal"
        ? "use the humble 저/제 when you speak politely." : "저 is the humble “I”; with 반말 or the -다 style (diaries, essays), 나/내 matches the ending.");
    },
    levelShift: {
      casual: "Dropping 요 makes the sentence warm and close. The same words to a boss would sound rude.",
      polite: "Adding 요 keeps it friendly but respectful: right for people you aren’t close to.",
      formal: "-습니다 sounds crisp and professional, like a report or a meeting. To a friend it would sound cold.",
      plain: "The -다 style is how Koreans write to themselves: neutral, no listener to be polite to."
    },
    voiceEyebrow: "Coming soon", voiceTitle: "Voice Feedback",
    voiceLead: "Read a Korean sentence out loud and get feedback on pronunciation, rhythm and how your particles and endings sound in speech.",
    voicePoints: ["Record a sentence from your checks or saved notes", "Compare with a native or AI voice, clearly labelled", "Get notes on linking sounds, like 먹어요 [머거요]"],
    trendingEyebrow: "What learners ask", trendingTitle: "Trending Question",
    trendingLead: "The particle and ending questions learners ask most, each answered with a grammar card.",
    trendingQs: [
      ["eun-neun", "저는 or 제가? When do I use 은/는 and when 이/가?"],
      ["e-eseo", "학교에 or 학교에서? Why does the place particle change?"],
      ["past-neunde", "Why is 만나는데 wrong when I talk about yesterday?"],
      ["aseo-nikka", "Why can’t I say 피곤해서 쉬세요?"],
      ["neunde", "좋는데 or 좋은데? How does -는데 work with adjectives?"]
    ],
    readAnswer: "Read the answer →", tryInCheck: "Try a sentence in Check"
  });

  extend(I18N.ja, {
    footMenu: "メニュー", footMore: "その他",
    levelName: { casual: "반말 · タメ口", polite: "해요체 · 丁寧", formal: "합니다체 · かしこまった / ビジネス", plain: "-다 体 · 日記" },
    appliedTag: function (sit, lvl) { return "反映：" + sit + (lvl ? " → " + lvl : ""); },
    msgLevel: function (w, r, to) {
      var why = { casual: "親しい相手にはタメ口（반말）が自然です。-요 や -습니다 は距離を感じさせます。",
        polite: "この相手には丁寧な言い方が合うので、-요（해요体）を付けます。",
        formal: "上司やビジネスの場では、-습니다/-ㅂ니다（합니다体）がいちばん無難です。",
        plain: "日記やメモでは、話し言葉の -요 や -습니다 ではなく -다 体を使います。" };
      return "「" + w + "」→「" + r + "」：" + why[to];
    },
    msgPronoun: function (w, r, to) {
      return "「" + w + "」→「" + r + "」：" + (to === "polite" || to === "formal"
        ? "丁寧に話すときは、へりくだった 저/제 を使います。" : "저 はへりくだった「私」です。タメ口や -다 体（日記・作文）では 나/내 が語尾に合います。");
    },
    levelShift: {
      casual: "요 を取ると、温かく親しい感じになります。同じ言い方を上司にすると失礼に聞こえます。",
      polite: "요 を付けると、親しみやすさを残しつつ丁寧になります。あまり親しくない相手にぴったりです。",
      formal: "-습니다 は報告や会議のように、きちんとした印象です。友達に使うと冷たく聞こえます。",
      plain: "-다 体は自分のために書く文体です。気をつかう相手がいない、中立的な言い方です。"
    },
    voiceEyebrow: "近日公開", voiceTitle: "Voice Feedback",
    voiceLead: "韓国語の文を声に出して読むと、発音やリズム、助詞・語尾が話し言葉でどう聞こえるかのフィードバックがもらえます。",
    voicePoints: ["チェックした文や保存したノートから文を録音", "ネイティブ音声かAI音声かを明示して聞き比べ", "먹어요 [머거요] のような音のつながりのメモ"],
    trendingEyebrow: "学習者のよくある質問", trendingTitle: "Trending Question",
    trendingLead: "学習者がよく聞く助詞・語尾の質問を、文法カードで答えます。",
    trendingQs: [
      ["eun-neun", "저는 と 제가、은/는 と 이/가 はどう使い分けますか？"],
      ["e-eseo", "학교에 と 학교에서、場所の助詞はなぜ変わるのですか？"],
      ["past-neunde", "昨日の話で 만나는데 が間違いなのはなぜですか？"],
      ["aseo-nikka", "피곤해서 쉬세요 と言えないのはなぜですか？"],
      ["neunde", "좋는데 と 좋은데、形容詞の -는데 はどうなりますか？"]
    ],
    readAnswer: "答えを読む →", tryInCheck: "Check で文を試す"
  });

  extend(I18N.zh, {
    footMenu: "菜单", footMore: "更多",
    levelName: { casual: "반말 · 非敬语", polite: "해요체 · 礼貌", formal: "합니다체 · 正式 / 商务", plain: "-다 体 · 日记" },
    appliedTag: function (sit, lvl) { return "已套用：" + sit + (lvl ? " → " + lvl : ""); },
    msgLevel: function (w, r, to) {
      var why = { casual: "对亲近的人用非敬语（반말）更自然，-요 或 -습니다 会显得有距离感。",
        polite: "对这个对象应该礼貌地说话，所以加上 -요（해요体）。",
        formal: "对上司或在商务场合，用 -습니다/-ㅂ니다（합니다体）最稳妥。",
        plain: "日记和笔记用 -다 体，不用口语的 -요 或 -습니다。" };
      return "「" + w + "」→「" + r + "」：" + why[to];
    },
    msgPronoun: function (w, r, to) {
      return "「" + w + "」→「" + r + "」：" + (to === "polite" || to === "formal"
        ? "礼貌说话时，用谦称 저/제。" : "저 是谦称的“我”；用非敬语或 -다 体（日记、作文）时，用 나/내 才和词尾一致。");
    },
    levelShift: {
      casual: "去掉 요，句子听起来亲切、随意。同样的话对上司说会显得没礼貌。",
      polite: "加上 요，既友好又有礼貌，适合不太熟的人。",
      formal: "-습니다 听起来干脆、专业，像汇报或开会。对朋友说会显得冷淡。",
      plain: "-다 体是写给自己看的文体，没有需要客气的对象，语气中性。"
    },
    voiceEyebrow: "即将推出", voiceTitle: "Voice Feedback",
    voiceLead: "把韩语句子读出来，获得关于发音、节奏，以及助词和词尾在口语中听起来如何的反馈。",
    voicePoints: ["从检查过的句子或已保存笔记中选句录音", "和母语者语音或AI语音对比（会明确标示）", "获得连音提示，例如 먹어요 [머거요]"],
    trendingEyebrow: "学习者常问", trendingTitle: "Trending Question",
    trendingLead: "学习者最常问的助词和词尾问题，每个都用语法卡来回答。",
    trendingQs: [
      ["eun-neun", "저는 还是 제가？什么时候用 은/는，什么时候用 이/가？"],
      ["e-eseo", "학교에 还是 학교에서？为什么地点助词会变？"],
      ["past-neunde", "讲昨天的事时，为什么 만나는데 是错的？"],
      ["aseo-nikka", "为什么不能说 피곤해서 쉬세요？"],
      ["neunde", "좋는데 还是 좋은데？形容词怎么接 -는데？"]
    ],
    readAnswer: "查看答案 →", tryInCheck: "去 Check 试一句"
  });


  /* ---------- Step 2 (2026-11-25): Trending, Voice Feedback, Lessons, My page ---------- */
  extend(I18N.en, {
    trendingLead: "The particle and ending questions learners ask most. Read the short nuance note, then load the example into Check and see it fixed.",
    trending: [
      { q: "저은 or 저는? Why does 은/는 change?", p: "은 follows a final consonant (책은), 는 follows a vowel (저는). The meaning is the same; only the sound changes." },
      { q: "카페에 or 카페에서 when I meet a friend there?", p: "에 marks where you go or where something is. When an action happens at the place, use 에서." },
      { q: "Why is 만나는데 wrong when I talk about yesterday?", p: "-는데 sounds like it’s happening now. For finished background, use -았/었는데: 만났는데." },
      { q: "Why can’t I say 피곤해서 쉬세요?", p: "-아/어서 can’t lead into a request. Use -(으)니까 when the reason asks the listener to act: 피곤하니까 쉬세요." },
      { q: "좋는데 or 좋은데?", p: "Adjectives take -(으)ㄴ데, not -는데. 좋은데 sets up “it’s nice, so…” as soft background." },
      { q: "Why does 봤어 sound rude to my boss?", p: "봤어 is 반말 (casual). To a boss, the formal 봤습니다 or polite 봤어요 shows respect." }
    ],
    nuanceLbl: "Nuance", tryInCheckBtn: "Try in Check", loadedToast: "Loaded into Check",

    voiceResultTitle: "AI voice feedback", youSaid: "You said",
    voiceEmpty: "Record or upload your voice, write what you said, and press the button. The AI answer appears here right away, with a spoken version.",
    aiAnswerLbl: "AI voice answer", pronTitle: "Pronunciation (demo)",
    tutorUsesVoice: "Uses the voice and sentence from the box above.",
    runAiFree: "Check my voice (free)",
    voiceEyebrow: "Speak it out loud", voiceTitle: "Voice Feedback",
    voiceLead: "Hear how a sentence should sound, then check your own voice. Start with a quick AI check, or ask a native tutor for a personal voice comment.",
    practiceLbl: "What did you say? Write the sentence you spoke",
    practicePh: "e.g. 어제 친구를 만났는데 재미있었어요.",
    voiceInLbl: "Your voice", uploadBtn: "Upload audio file", orLbl: "or",
    audioFromFile: function (n) { return "File: " + n; }, audioFromRec: "Your recording",
    needSentence: "Write the sentence you spoke first.",
    aiFreeBadge: "Free", aiFreeSub: "5 checks",
    aiFreeLeft: function (n) { return n + " of 5 free checks left"; },
    aiFreeDone: "You’ve used all 5 free AI checks. Try Native Korean Voice Feedback for more.",
    aiVoiceTitle: "AI Voice Check",
    aiVoiceBody: "Record or upload your voice and get a quick check on whether your particles and endings sound natural. The first 5 checks are free.",
    aiSteps: ["Record or upload your voice", "Write the sentence you spoke", "Get an instant AI answer, spoken aloud"],
    listenModel: "Listen", recordBtn: "Record", stopBtn: "Stop", recording: "Recording…", recorded: "Recording ready", playMine: "Play mine",
    runAiBtn: function (n) { return "Run AI check · " + n + " credits"; },
    aiDemoResult: "Demo result: particles and endings were clear, and the sentence ending rose and fell naturally. Real speech scoring isn’t connected yet.",
    aiNeedRecord: "Record or upload your voice first.",
    tutorVoiceTitle: "Native Korean Voice Feedback",
    tutorVoiceBody: "Send your recording to a native Korean speaker: a Korean citizen who has lived in Korea for over 30 years. They record a personal voice comment on your pronunciation, particles, endings and tone, and send it back to you.",
    tutorTurnaround: "Reply within 12 hours (weekdays). You’ll find it in My page.",
    tutorAskLbl: "What should the tutor listen for? (optional)",
    tutorAskPh: "e.g. Does my pronunciation sound natural?",
    runTutorBtn: function (n) { return "Request tutor feedback · " + n + " credits"; },
    tutorSent: "Request sent. A tutor will reply within 12 hours (demo).",
    costLbl: function (n) { return n === 1 ? "1 credit" : n + " credits"; },
    perUse: "per use", demoTag: "Demo",
    loginToUse: "Log in to use credits.",
    notEnough: function (n) { return "This needs " + n + " credits. Top up to continue."; },
    requestsTitle: "Your tutor requests", reqWaiting: "Waiting for tutor",
    usageAi: "AI Voice Check", usageTutor: "Native Korean Voice Feedback",
    micBlocked: "Microphone not available here, so this is a simulated recording.",

    tutorTitle: "About Tutor",
    tutorName: "Korean teacher & web developer",
    tutorBio: ["Hi! I’m a native Korean teacher, and I’m also the web developer who designed and built Nuance Korean.",
      "I made this site because learners kept asking me the same questions about particles and endings. In lessons, I help you hear the nuance behind them: why one small word changes how a sentence feels."],
    tutorPlaceholder: "Draft: name, photo and your own words to be added.",
    tutorFacts: ["Native Korean speaker and Korean teacher", "Web developer behind Nuance Korean", "Focus: particles, endings and speech levels"],
    approachTitle: "How lessons work",
    approachSteps: [["Write", "Send a few sentences or a diary entry before class."], ["Fix", "We go through each particle and ending, and why it changes."], ["Speak", "You say the corrected sentences out loud until they feel natural."]],
    sample2Student: "사장님, 내일 시간 있어?", sample2Fixed: "사장님, 내일 시간 있으세요?",
    sample2Note: "The grammar is fine, but 있어 is 반말. To a boss, add the honorific -(으)세요: 있으세요?",

    filterParticle: "조사 · Particle", filterEnding: "어미 · Ending",
    costsTitle: "What credits buy",
    costRows: [["Sentence check", 1], ["AI Voice Check", "Free · 5 checks"], ["Native Korean Voice Feedback", 5]],
    sampleRowsNote: "Sample rows: your real payments will appear here.",
    samplePayments: [["Starter pack · 50 credits", "$5.00"], ["Value pack · 120 credits", "$10.00"]],
    setPassword: "Change password", setPasswordDemo: "Not available in the demo.",
    setDelete: "Delete account", setDeleteNote: "In the demo this clears everything stored in this browser."
  });

  extend(I18N.ja, {
    trendingLead: "学習者がよく聞く助詞・語尾の質問です。短いニュアンスを読んでから、例文を Check に読み込んで直し方を確認できます。",
    trending: [
      { q: "저은 と 저는、なぜ 은/는 が変わるの？", p: "パッチムがあれば 은（책은）、母音なら 는（저는）。意味は同じで、音だけが変わります。" },
      { q: "カフェで友達に会うとき、카페에 と 카페에서 どっち？", p: "에 は行き先や存在する場所。場所で動作をするなら 에서 を使います。" },
      { q: "昨日の話で 만나는데 が間違いなのはなぜ？", p: "-는데 は今起きている感じになります。終わった背景には -았/었는데（만났는데）を使います。" },
      { q: "피곤해서 쉬세요 と言えないのはなぜ？", p: "-아/어서 の後にお願いは続けられません。相手に行動を求める理由には -(으)니까 を使います：피곤하니까 쉬세요。" },
      { q: "좋는데 と 좋은데、どっち？", p: "形容詞には -는데 ではなく -(으)ㄴ데 が付きます。좋은데 は「いいから…」というやわらかい前置きです。" },
      { q: "上司に 봤어 と言うと失礼なのはなぜ？", p: "봤어 はタメ口（반말）です。上司にはかしこまった 봤습니다 か丁寧な 봤어요 を使います。" }
    ],
    nuanceLbl: "ニュアンス", tryInCheckBtn: "Check で試す", loadedToast: "Check に読み込みました",

    voiceResultTitle: "AI 音声フィードバック", youSaid: "あなたの文",
    voiceEmpty: "声を録音またはアップロードし、話した文を書いてボタンを押してください。AI の答えと音声がすぐにここに表示されます。",
    aiAnswerLbl: "AI 音声の答え", pronTitle: "発音（デモ）",
    tutorUsesVoice: "上の欄の音声と文を使います。",
    runAiFree: "声をチェック（無料）",
    voiceEyebrow: "声に出して練習", voiceTitle: "Voice Feedback",
    voiceLead: "文がどう聞こえるべきかを聞いて、自分の声をチェックします。まずは AI チェック、またはネイティブ講師に音声コメントを頼めます。",
    practiceLbl: "何と言いましたか？話した文を書いてください",
    practicePh: "例：어제 친구를 만났는데 재미있었어요.",
    voiceInLbl: "あなたの音声", uploadBtn: "音声ファイルをアップロード", orLbl: "または",
    audioFromFile: function (n) { return "ファイル：" + n; }, audioFromRec: "あなたの録音",
    needSentence: "先に話した文を書いてください。",
    aiFreeBadge: "無料", aiFreeSub: "5回まで",
    aiFreeLeft: function (n) { return "無料チェック残り " + n + " / 5 回"; },
    aiFreeDone: "無料の AI チェック5回を使い切りました。さらに練習するなら Native Korean Voice Feedback をどうぞ。",
    aiVoiceTitle: "AI Voice Check",
    aiVoiceBody: "自分の声を録音またはアップロードすると、助詞や語尾が自然に聞こえるかをすぐにチェックします。最初の5回は無料です。",
    aiSteps: ["声を録音またはアップロードする", "話した文を書く", "AI の答えを音声ですぐに聞く"],
    listenModel: "聞く", recordBtn: "録音", stopBtn: "停止", recording: "録音中…", recorded: "録音できました", playMine: "自分の録音を聞く",
    runAiBtn: function (n) { return "AI チェック · " + n + " クレジット"; },
    aiDemoResult: "デモ結果：助詞と語尾ははっきり聞こえ、文末のイントネーションも自然でした。実際の音声採点はまだ接続されていません。",
    aiNeedRecord: "先に録音するか、音声ファイルをアップロードしてください。",
    tutorVoiceTitle: "Native Korean Voice Feedback",
    tutorVoiceBody: "録音を、韓国籍で韓国に30年以上住んでいるネイティブスピーカーに送ります。発音・助詞・語尾・トーンについて、本人が直接録音した音声コメントをお届けします。",
    tutorTurnaround: "12時間以内（平日）に返信します。My page で確認できます。",
    tutorAskLbl: "講師に聞いてほしいポイント（任意）",
    tutorAskPh: "例：発音は自然に聞こえますか？",
    runTutorBtn: function (n) { return "講師にフィードバックを依頼 · " + n + " クレジット"; },
    tutorSent: "依頼を送りました。12時間以内に講師から返信が届きます（デモ）。",
    costLbl: function (n) { return n + " クレジット"; },
    perUse: "1回あたり", demoTag: "デモ",
    loginToUse: "クレジットを使うにはログインしてください。",
    notEnough: function (n) { return n + " クレジット必要です。チャージしてください。"; },
    requestsTitle: "講師への依頼", reqWaiting: "講師の返信待ち",
    usageAi: "AI Voice Check", usageTutor: "Native Korean Voice Feedback",
    micBlocked: "ここではマイクが使えないため、録音はシミュレーションです。",

    tutorTitle: "About Tutor",
    tutorName: "韓国語講師 & Web開発者",
    tutorBio: ["こんにちは！韓国語ネイティブの講師で、Nuance Korean を設計・開発した Web 開発者でもあります。",
      "学習者から助詞や語尾について同じ質問をたくさん受けたことが、このサイトを作ったきっかけです。レッスンでは、小さな一語で文の印象がどう変わるのか、そのニュアンスを一緒に聞き取っていきます。"],
    tutorPlaceholder: "下書きです。名前・写真・ご本人の言葉を追加予定です。",
    tutorFacts: ["韓国語ネイティブの韓国語講師", "Nuance Korean の Web 開発者", "得意分野：助詞・語尾・話し方のレベル"],
    approachTitle: "レッスンの流れ",
    approachSteps: [["書く", "授業の前に、いくつかの文や日記を送ります。"], ["直す", "助詞と語尾を一つずつ、なぜ変わるのかと一緒に確認します。"], ["話す", "直した文を自然に言えるまで声に出して練習します。"]],
    sample2Student: "사장님, 내일 시간 있어?", sample2Fixed: "사장님, 내일 시간 있으세요?",
    sample2Note: "文法は合っていますが、있어 はタメ口です。上司には尊敬の -(으)세요 を付けて 있으세요? と言います。",

    filterParticle: "조사 · 助詞", filterEnding: "어미 · 語尾",
    costsTitle: "クレジットの使い道",
    costRows: [["文のチェック", 1], ["AI Voice Check", "無料 · 5回まで"], ["Native Korean Voice Feedback", 5]],
    sampleRowsNote: "サンプル表示です。実際のお支払いはここに表示されます。",
    samplePayments: [["スターターパック · 50 クレジット", "$5.00"], ["お得パック · 120 クレジット", "$10.00"]],
    setPassword: "パスワード変更", setPasswordDemo: "デモでは使えません。",
    setDelete: "アカウント削除", setDeleteNote: "デモでは、このブラウザに保存されたデータをすべて消します。"
  });

  extend(I18N.zh, {
    trendingLead: "学习者最常问的助词和词尾问题。先读简短的语感说明，再把例句载入 Check 看看怎么改。",
    trending: [
      { q: "저은 还是 저는？为什么 은/는 会变？", p: "有收音用 은（책은），元音结尾用 는（저는）。意思一样，只是发音不同。" },
      { q: "在咖啡馆见朋友，用 카페에 还是 카페에서？", p: "에 表示去的地方或存在的地点。在某处做动作时用 에서。" },
      { q: "讲昨天的事时，为什么 만나는데 是错的？", p: "-는데 听起来像正在发生。已经结束的背景用 -았/었는데：만났는데。" },
      { q: "为什么不能说 피곤해서 쉬세요？", p: "-아/어서 后面不能接请求。理由是要对方去做某事时，用 -(으)니까：피곤하니까 쉬세요。" },
      { q: "좋는데 还是 좋은데？", p: "形容词接 -(으)ㄴ데，不接 -는데。좋은데 是“挺好的，所以…”这样柔和的铺垫。" },
      { q: "为什么对上司说 봤어 不礼貌？", p: "봤어 是非敬语（반말）。对上司要用正式的 봤습니다 或礼貌的 봤어요。" }
    ],
    nuanceLbl: "语感", tryInCheckBtn: "在 Check 中试试", loadedToast: "已载入 Check",

    voiceResultTitle: "AI 语音反馈", youSaid: "你说的",
    voiceEmpty: "录音或上传你的声音，写下你说的句子，然后点按钮。AI 的回答和语音会马上显示在这里。",
    aiAnswerLbl: "AI 语音回答", pronTitle: "发音（演示）",
    tutorUsesVoice: "使用上方填写的语音和句子。",
    runAiFree: "检查我的发音（免费）",
    voiceEyebrow: "大声说出来", voiceTitle: "Voice Feedback",
    voiceLead: "先听句子应该怎么说，再检查自己的发音。可以先用 AI 快速检查，也可以请母语老师给你语音点评。",
    practiceLbl: "你说了什么？请写下你说的句子",
    practicePh: "例如：어제 친구를 만났는데 재미있었어요.",
    voiceInLbl: "你的语音", uploadBtn: "上传音频文件", orLbl: "或",
    audioFromFile: function (n) { return "文件：" + n; }, audioFromRec: "你的录音",
    needSentence: "请先写下你说的句子。",
    aiFreeBadge: "免费", aiFreeSub: "5 次",
    aiFreeLeft: function (n) { return "免费检查还剩 " + n + " / 5 次"; },
    aiFreeDone: "5 次免费 AI 检查已用完。想继续练习可以试试 Native Korean Voice Feedback。",
    aiVoiceTitle: "AI Voice Check",
    aiVoiceBody: "录音或上传你的声音，快速检查助词和词尾听起来是否自然。前 5 次免费。",
    aiSteps: ["录音或上传你的声音", "写下你说的句子", "马上听到 AI 的语音回答"],
    listenModel: "听", recordBtn: "录音", stopBtn: "停止", recording: "录音中…", recorded: "录音完成", playMine: "听我的录音",
    runAiBtn: function (n) { return "运行 AI 检查 · " + n + " 点"; },
    aiDemoResult: "演示结果：助词和词尾清楚，句尾语调自然。真正的语音评分尚未接入。",
    aiNeedRecord: "请先录音或上传音频文件。",
    tutorVoiceTitle: "Native Korean Voice Feedback",
    tutorVoiceBody: "把录音发给拥有韩国国籍、在韩国生活 30 年以上的韩语母语者。对方会就你的发音、助词、词尾和语气亲自录制语音点评并发送给你。",
    tutorTurnaround: "12 小时内（工作日）回复，可在 My page 查看。",
    tutorAskLbl: "希望老师重点听什么？（选填）",
    tutorAskPh: "例如：我的发音听起来自然吗？",
    runTutorBtn: function (n) { return "请老师点评 · " + n + " 点"; },
    tutorSent: "已发送请求。老师会在 12 小时内回复（演示）。",
    costLbl: function (n) { return n + " 点"; },
    perUse: "每次", demoTag: "演示",
    loginToUse: "登录后才能使用点数。",
    notEnough: function (n) { return "需要 " + n + " 点，请先充值。"; },
    requestsTitle: "你的老师点评请求", reqWaiting: "等待老师回复",
    usageAi: "AI Voice Check", usageTutor: "Native Korean Voice Feedback",
    micBlocked: "这里无法使用麦克风，所以是模拟录音。",

    tutorTitle: "About Tutor",
    tutorName: "韩语老师 & 网页开发者",
    tutorBio: ["你好！我是韩语母语老师，也是设计并开发 Nuance Korean 的网页开发者。",
      "学习者总是问我关于助词和词尾的相同问题，所以我做了这个网站。在课上，我会帮你听出其中的语感：一个小小的词怎样改变整句话的感觉。"],
    tutorPlaceholder: "草稿：之后会加上姓名、照片和本人的介绍。",
    tutorFacts: ["韩语母语者、韩语老师", "Nuance Korean 的网页开发者", "专长：助词、词尾和说话层级"],
    approachTitle: "课程怎么上",
    approachSteps: [["写", "课前发几句话或一篇日记。"], ["改", "逐个讲解助词和词尾，以及为什么要改。"], ["说", "把改好的句子大声说出来，直到自然为止。"]],
    sample2Student: "사장님, 내일 시간 있어?", sample2Fixed: "사장님, 내일 시간 있으세요?",
    sample2Note: "语法没错，但 있어 是非敬语。对上司要加尊敬的 -(으)세요：있으세요?",

    filterParticle: "조사 · 助词", filterEnding: "어미 · 词尾",
    costsTitle: "点数用途",
    costRows: [["句子检查", 1], ["AI Voice Check", "免费 · 5 次"], ["Native Korean Voice Feedback", 5]],
    sampleRowsNote: "示例数据：你的真实付款会显示在这里。",
    samplePayments: [["入门包 · 50 点", "$5.00"], ["超值包 · 120 点", "$10.00"]],
    setPassword: "修改密码", setPasswordDemo: "演示版暂不可用。",
    setDelete: "删除账号", setDeleteNote: "演示版中会清除这个浏览器里保存的所有数据。"
  });


  /* ---------- Trending from real learner sentences (2026-11-25) ---------- */
  extend(I18N.en, {
    trendingEyebrow: "What learners type",
    trendingLead: "Sentences learners check most, with the particle or ending that trips them up. Load one into Check to see the fix.",
    trendSampleTag: "Sample list",
    trendSampleNote: "For now these are common learner mistakes we picked. Once the site has real visitors, this list will show the sentences checked most in the last 3 months.",
    trendLiveTag: function (d) { return "Most checked · last " + Math.round(d / 30) + " months"; },
    trendLiveNote: function (u) { return "Counted from real checks in the last 3 months" + (u ? " · updated " + u : "") + ". A sentence shows once it has been checked at least twice; empty places are filled with sample sentences."; },
    trendCount: function (n) { return "Checked " + n + " times"; },
    trendWhy: "Why"
  });
  extend(I18N.ja, {
    trendingEyebrow: "学習者がよく書く文",
    trendingLead: "学習者がよくチェックする文と、つまずきやすい助詞・語尾です。Check に読み込むと直し方が見られます。",
    trendSampleTag: "サンプル",
    trendSampleNote: "今は学習者によくある間違いを選んで載せています。サイトの利用者が増えたら、最近3か月で最もチェックされた文を表示します。",
    trendLiveTag: function (d) { return "よくチェックされた文・直近" + Math.round(d / 30) + "か月"; },
    trendLiveNote: function (u) { return "直近3か月の実際のチェック数から集計" + (u ? "・更新 " + u : "") + "。2回以上チェックされた文を表示し、足りない分はサンプルの文で埋めています。"; },
    trendCount: function (n) { return n + "回チェック"; },
    trendWhy: "理由"
  });
  extend(I18N.zh, {
    trendingEyebrow: "学习者常写的句子",
    trendingLead: "学习者最常检查的句子，以及容易出错的助词和词尾。载入 Check 就能看到怎么改。",
    trendSampleTag: "示例",
    trendSampleNote: "目前这些是我们挑选的学习者常见错误。网站有了真实访客后，这里会显示最近 3 个月被检查最多的句子。",
    trendLiveTag: function (d) { return "最常检查 · 最近 " + Math.round(d / 30) + " 个月"; },
    trendLiveNote: function (u) { return "根据最近 3 个月的真实检查次数统计" + (u ? " · 更新于 " + u : "") + "。被检查 2 次以上的句子才会显示，空位用示例句补上。"; },
    trendCount: function (n) { return "检查了 " + n + " 次"; },
    trendWhy: "原因"
  });
  /* Free AI checks used up → top-up popup that leads to Pricing (2026-11-25) */
  extend(I18N.en, {
    aiFreeDone: "You’ve used all 5 free AI checks. Top up credits to keep practicing.",
    runAiOut: "Get more checks",
    upTitle: "Your 5 free checks are used up",
    upBody: "Nice practice! To keep checking your voice, top up credits. See the plans and credit packs on the Pricing page.",
    upPricing: "See pricing", upLater: "Not now"
  });
  extend(I18N.ja, {
    aiFreeDone: "無料の AI チェック5回を使い切りました。続けるにはクレジットをチャージしてください。",
    runAiOut: "チェックを追加する",
    upTitle: "無料チェック5回を使い切りました",
    upBody: "よく練習しましたね。声のチェックを続けるにはクレジットのチャージが必要です。料金プランとクレジットは Pricing ページで確認できます。",
    upPricing: "料金を見る", upLater: "あとで"
  });
  extend(I18N.zh, {
    aiFreeDone: "5 次免费 AI 检查已用完。充值点数即可继续练习。",
    runAiOut: "获取更多检查次数",
    upTitle: "5 次免费检查已用完",
    upBody: "练得不错！想继续检查发音，需要充值点数。可以在 Pricing 页面查看点数包和点数包。",
    upPricing: "查看价格", upLater: "以后再说"
  });
  /* 저/나/너 + 가 → 제가/내가/네가: the word itself changes, so explain that instead. */
  var PRON_GA_MSG = {
    en: "저, 나 and 너 change shape before 가: 제가, 내가, 네가.",
    ja: "저・나・너 は 가 の前で形が変わります：제가、내가、네가。",
    zh: "저、나、너 在 가 前面会变形：제가、내가、네가。"
  };
  ["en", "ja", "zh"].forEach(function (l) {
    var base = I18N[l].msg.subj;
    I18N[l].msg.subj = function (w, r, sit) {
      if (/^(제가|내가|네가)$/.test(r)) return (l === "en" ? q : qj)(w, r) + PRON_GA_MSG[l];
      return base(w, r, sit);
    };
  });


  /* ---------- Native Confirmed badge (2026-11-25) ---------- */
  ["en", "ja", "zh"].forEach(function (l) { I18N[l].nativeOkLabel = "Native Confirmed"; });
  extend(I18N.en, { nativeOkBody: "A native Korean speaker has checked this sentence by hand." });
  extend(I18N.ja, { nativeOkBody: "韓国語ネイティブが直接確認した文です。" });
  extend(I18N.zh, { nativeOkBody: "这句话已由韩语母语者亲自核对。" });


  /* ---------- Answer only after pressing Check (2026-11-25) ---------- */
  extend(I18N.en, { pressCheck: "Type a sentence, choose the context, then press Check." });
  extend(I18N.ja, { pressCheck: "文を入力し、場面を選んでから「チェックする」を押してください。" });
  extend(I18N.zh, { pressCheck: "输入句子，选择情境，然后按“检查”。" });


  /* ---------- AI answer + native cross-check note on Check (2026-11-25) ---------- */
  extend(I18N.en, { crossCheck: "AI answers first, then a native Korean speaker cross-checks the answer, so you get help that is both fast and accurate. Sentences already checked show ✅ Native Confirmed." });
  extend(I18N.ja, { crossCheck: "まず AI が答え、その答えを韓国語ネイティブがもう一度クロスチェックするので、速くて正確な答えが得られます。確認済みの文には ✅ Native Confirmed が付きます。" });
  extend(I18N.en, { noticeTitle: "Notice", noticeBody: "We check particles (조사), endings (어미) and spelling. The checker can make mistakes, so if an answer looks wrong, ask a native speaker." });
  extend(I18N.ja, { noticeTitle: "ご注意", noticeBody: "助詞（조사）・語尾（어미）とつづりをチェックします。チェッカーは間違えることがあります。答えがおかしいと思ったら、ネイティブに質問してください。" });
  extend(I18N.en, { noticeOk: "✅ = checked by a native speaker." });
  extend(I18N.ja, { noticeOk: "✅ = ネイティブが確認した答えです。" });
  extend(I18N.zh, { noticeOk: "✅ = 已由母语者确认的答案。" });
  extend(I18N.zh, { noticeTitle: "提示", noticeBody: "这里检查助词（조사）、词尾（어미）和拼写。检查结果也可能出错，如果觉得答案不对，请向母语者提问。" });
  extend(I18N.zh, { crossCheck: "先由 AI 回答，再由韩语母语者交叉核对，让你得到又快又准确的答案。已核对的句子会显示 ✅ Native Confirmed。" });


  /* ---------- My page History (2026-11-25) ---------- */
  extend(I18N.en, {
    tabHistory: "History",
    historyLead: "Every sentence you checked while logged in, newest first. Check and Voice Feedback are kept apart.",
    histAll: "All", histCheck: "Check", histVoice: "Voice Feedback",
    histAi: "AI voice check", histTutor: "Native Korean feedback",
    histEmpty: "Nothing yet. Sentences you check in Check or Voice Feedback will show up here.",
    histEmptyFilter: "Nothing in this category yet.",
    histAsk: "Your note:", histCards: "Grammar cards:", histNoCard: "No grammar card for this yet"
  });
  extend(I18N.ja, {
    tabHistory: "履歴",
    historyLead: "ログイン中にチェックした文をすべて新しい順に表示します。Check と Voice Feedback は分けて見られます。",
    histAll: "すべて", histCheck: "Check", histVoice: "Voice Feedback",
    histAi: "AI 音声チェック", histTutor: "ネイティブのフィードバック",
    histEmpty: "まだありません。Check や Voice Feedback でチェックした文がここに表示されます。",
    histEmptyFilter: "このカテゴリにはまだありません。",
    histAsk: "メモ：", histCards: "文法カード：", histNoCard: "この項目の文法カードはまだありません"
  });
  extend(I18N.zh, {
    tabHistory: "记录",
    historyLead: "登录后检查过的所有句子，按时间从新到旧排列。Check 和 Voice Feedback 分开显示。",
    histAll: "全部", histCheck: "Check", histVoice: "Voice Feedback",
    histAi: "AI 语音检查", histTutor: "母语者点评",
    histEmpty: "还没有记录。在 Check 或 Voice Feedback 中检查的句子会显示在这里。",
    histEmptyFilter: "这个分类还没有记录。",
    histAsk: "备注：", histCards: "语法卡：", histNoCard: "此项暂无语法卡"
  });


  /* ---------- Misspelled past forms: 와써 → 왔어 (2026-11-25) ---------- */
  I18N.en.msg.spell = function (w, r) { return q(w, r) + "past forms are written as one syllable: 오+았 → 왔, 가+았 → 갔. After ㅆ the ending is 어, not 써 (했어, 왔어)."; };
  I18N.ja.msg.spell = function (w, r) { return qj(w, r) + "過去形は1文字にまとめて書きます：오+았 → 왔、가+았 → 갔。ㅆ の後は 써 ではなく 어 です（했어、왔어）。"; };
  I18N.zh.msg.spell = function (w, r) { return qj(w, r) + "过去式要合成一个字来写：오+았 → 왔，가+았 → 갔。ㅆ 后面接 어，不是 써（했어、왔어）。"; };
  I18N.en.nuance.spell = "This is a spelling slip, not a meaning change. 왔어 and 갔어 sound like “wass-eo”, which is why 왔써 is a common typo.";
  I18N.ja.nuance.spell = "意味の違いではなく、つづりの間違いです。왔어 は「ワッソ」と聞こえるので 왔써 と書きやすいのです。";
  I18N.zh.nuance.spell = "这是拼写错误，意思没有变化。왔어 读起来像“wass-eo”，所以很多人会误写成 왔써。";
  /* ---------- -ㅂ니다 written as it sounds: 함니다 → 합니다 (2026-12-04) ---------- */
  I18N.en.msg.spellNida = function (w, r) { return q(w, r) + "the formal ending is written -ㅂ니다 / -습니다. It sounds like “-mnida”, but the letter is ㅂ, not ㅁ (합니다, 갑니다, 했습니다)."; };
  I18N.ja.msg.spellNida = function (w, r) { return qj(w, r) + "かしこまった語尾は -ㅂ니다 / -습니다 と書きます。「ムニダ」と聞こえますが、文字は ㅁ ではなく ㅂ です（합니다、갑니다、했습니다）。"; };
  I18N.zh.msg.spellNida = function (w, r) { return qj(w, r) + "正式的词尾写作 -ㅂ니다 / -습니다。读起来像“-mnida”，但写的是 ㅂ，不是 ㅁ（합니다、갑니다、했습니다）。"; };
  I18N.en.nuance.spellNida = "This is a spelling slip, not a meaning change. ㅂ before 니 is pronounced like ㅁ, which is why 함니다 is a common typo for 합니다.";
  I18N.ja.nuance.spellNida = "意味の違いではなく、つづりの間違いです。니 の前の ㅂ は ㅁ のように発音されるので、합니다 を 함니다 と書きやすいのです。";
  I18N.zh.nuance.spellNida = "这是拼写错误，意思没有变化。니 前面的 ㅂ 读起来像 ㅁ，所以很多人会把 합니다 误写成 함니다。";


  /* ---------- Saved notes: Sentences / Voice Feedback (2026-11-25) ---------- */
  extend(I18N.en, {
    notesLead: "Your mistakes, with what changed and why. Check notes come from the Check page, Voice Feedback notes from AI voice checks. Mistakes are saved automatically.",
    notesSentences: "Check", notesVoice: "Voice Feedback",
    notesEmptyVoice: "No voice notes yet. Mistakes from AI voice checks will show up here."
  });
  extend(I18N.ja, {
    notesLead: "間違えたところと、その直し方・理由です。Check は Check ページから、Voice Feedback は AI 音声チェックから保存されます。間違いは自動で保存されます。",
    notesSentences: "Check", notesVoice: "Voice Feedback",
    notesEmptyVoice: "音声のノートはまだありません。AI 音声チェックの間違いがここに表示されます。"
  });
  extend(I18N.zh, {
    notesLead: "你的错误，以及改了什么、为什么。Check 来自 Check 页面，Voice Feedback 来自 AI 语音检查。错误会自动保存。",
    notesSentences: "Check", notesVoice: "Voice Feedback",
    notesEmptyVoice: "还没有语音笔记。AI 语音检查中的错误会显示在这里。"
  });

  /* Check result: hover tips on particles / endings / fixes */
  extend(I18N.en, {
    tipBad: "Needs a fix", tipOk: "Corrected",
    tipPart: "A particle attaches to a noun and shows its role in the sentence (topic, subject, object, place…).",
    tipEnd: "An ending attaches to a verb or adjective stem and carries tense, linking and politeness."
  });
  extend(I18N.ja, {
    tipBad: "直す必要あり", tipOk: "修正後",
    tipPart: "助詞は名詞に付いて、文の中での役割（主題・主語・目的語・場所など）を示します。",
    tipEnd: "語尾は動詞・形容詞の語幹に付いて、時制・つなぎ・丁寧さを表します。"
  });
  extend(I18N.zh, {
    tipBad: "需要修改", tipOk: "修改后",
    tipPart: "助词接在名词后面，表示它在句中的作用（话题、主语、宾语、地点等）。",
    tipEnd: "词尾接在动词或形容词词干后面，表示时态、连接和礼貌程度。"
  });

  /* Check result status tag */
  extend(I18N.en, { statusCorrect: "✓ Correct", statusIncorrect: function (n) { return "✕ Incorrect · " + n; } });
  extend(I18N.ja, { statusCorrect: "✓ 正しい", statusIncorrect: function (n) { return "✕ 間違い · " + n; } });
  extend(I18N.zh, { statusCorrect: "✓ 正确", statusIncorrect: function (n) { return "✕ 错误 · " + n; } });

  /* Daily free uses (2026-11-26): Check 5 a day, AI Voice Check 3 a day, back at midnight in the
     learner's own time zone. Overrides the older "5 free AI checks" wording above. */
  extend(I18N.en, {
    checkFreeLeft: function (n, max) { return n + " of " + max + " free checks left today · back at midnight Korea time (KST)"; },
    checkFreeDone: function (max) { return "You’ve used today’s " + max + " free checks. They come back at midnight Korea time (KST). Sign up to keep checking with credits."; },
    checkFreeDoneUser: function (max) { return "Today’s " + max + " free checks are used. Each check now uses 1 credit until midnight Korea time (KST)."; },
    aiFreeSub: "3 checks a day",
    aiFreeLeft: function (n) { return n + " of 3 free checks left today · back at midnight Korea time (KST)"; },
    aiFreeDone: "You’ve used today’s 3 free AI checks. They come back at midnight Korea time (KST), or top up credits to keep practicing.",
    aiVoiceBody: "Record or upload your voice and get a quick check on whether your particles and endings sound natural. 3 checks a day are free.",
    upTitle: "Today’s 3 free checks are used up",
    upBody: "Nice practice! Your free checks come back at midnight Korea time (KST). To keep checking now, top up credits. See the plans and credit packs on the Pricing page.",
    costRows: [["Sentence check", "Free · 5 a day, then 1 credit"], ["AI Voice Check", "Free · 3 a day"], ["Native Korean Voice Feedback", 5]]
  });
  extend(I18N.ja, {
    checkFreeLeft: function (n, max) { return "今日の無料チェック残り " + n + " / " + max + " 回 · 韓国時間の0時に戻ります"; },
    checkFreeDone: function (max) { return "今日の無料チェック" + max + "回を使い切りました。韓国時間の0時にまた使えます。登録するとクレジットで続けられます。"; },
    checkFreeDoneUser: function (max) { return "今日の無料チェック" + max + "回を使い切りました。韓国時間の0時までは1回1クレジットです。"; },
    aiFreeSub: "1日3回まで",
    aiFreeLeft: function (n) { return "今日の無料チェック残り " + n + " / 3 回 · 韓国時間の0時に戻ります"; },
    aiFreeDone: "今日の無料 AI チェック3回を使い切りました。韓国時間の0時にまた使えます。今すぐ続けるならクレジットをチャージしてください。",
    aiVoiceBody: "声を録音またはアップロードすると、助詞や語尾が自然に聞こえるかをすぐにチェックします。1日3回まで無料です。",
    upTitle: "今日の無料チェック3回を使い切りました",
    upBody: "よく練習しましたね。無料チェックは韓国時間の0時に戻ります。今すぐ続けるにはクレジットのチャージが必要です。料金プランとクレジットは Pricing ページで確認できます。",
    costRows: [["文のチェック", "無料 · 1日5回、その後1クレジット"], ["AI Voice Check", "無料 · 1日3回"], ["Native Korean Voice Feedback", 5]]
  });
  extend(I18N.zh, {
    checkFreeLeft: function (n, max) { return "今天的免费检查还剩 " + n + " / " + max + " 次 · 韩国时间午夜恢复"; },
    checkFreeDone: function (max) { return "今天的 " + max + " 次免费检查已用完，韩国时间午夜会恢复。注册后可以用点数继续检查。"; },
    checkFreeDoneUser: function (max) { return "今天的 " + max + " 次免费检查已用完。到韩国时间午夜前，每次检查使用 1 点。"; },
    aiFreeSub: "每天 3 次",
    aiFreeLeft: function (n) { return "今天的免费检查还剩 " + n + " / 3 次 · 韩国时间午夜恢复"; },
    aiFreeDone: "今天的 3 次免费 AI 检查已用完，韩国时间午夜会恢复。想现在继续，可以充值点数。",
    aiVoiceBody: "录音或上传你的声音，快速检查助词和词尾听起来是否自然。每天前 3 次免费。",
    upTitle: "今天的 3 次免费检查已用完",
    upBody: "练得不错！免费检查会在韩国时间午夜恢复。想现在继续，需要充值点数。可以在 Pricing 页面查看点数包和点数包。",
    costRows: [["句子检查", "免费 · 每天 5 次，之后 1 点"], ["AI Voice Check", "免费 · 每天 3 次"], ["Native Korean Voice Feedback", 5]]
  });

  /* Native Korean Voice Feedback request uses the recording on the left (2026-11-27) */
  extend(I18N.en, {
    tutorUseThis: function (n) { return "Ask a native speaker about this recording · " + n + " credits"; },
    tutorUsesLeft: "Uses the recording and sentence you entered on this page.",
    tutorNeedLeft: "Record or upload your voice first."
  });
  extend(I18N.ja, {
    tutorUseThis: function (n) { return "この録音をネイティブに聞いてもらう · " + n + " クレジット"; },
    tutorUsesLeft: "このページで入力した録音と文を使います。",
    tutorNeedLeft: "まず声を録音するか、ファイルをアップロードしてください。"
  });
  extend(I18N.zh, {
    tutorUseThis: function (n) { return "请母语者听这段录音 · " + n + " 点"; },
    tutorUsesLeft: "会使用你在本页录的音和写的句子。",
    tutorNeedLeft: "请先录音或上传音频。"
  });

  /* Native feedback prompt after the AI answer + popup (2026-11-27) */
  extend(I18N.en, {
    nativePromptTitle: "Want more feedback from a native speaker?",
    nativePromptBody: "A native Korean speaker listens to this recording and sends you a personal voice comment.",
    nativePromptBtn: function (n) { return "Ask a native speaker · " + n + " credits"; },
    tutorSendingLbl: "You’ll send"
  });
  extend(I18N.ja, {
    nativePromptTitle: "ネイティブにもっと詳しく聞いてみませんか？",
    nativePromptBody: "韓国語ネイティブがこの録音を聞いて、音声でコメントを返します。",
    nativePromptBtn: function (n) { return "ネイティブに聞く · " + n + " クレジット"; },
    tutorSendingLbl: "送る内容"
  });
  extend(I18N.zh, {
    nativePromptTitle: "想听听母语者的更多反馈吗？",
    nativePromptBody: "韩语母语者会听这段录音，并用语音给你点评。",
    nativePromptBtn: function (n) { return "请母语者听 · " + n + " 点"; },
    tutorSendingLbl: "将要发送"
  });

  /* Used-up popup also offers native feedback (2026-11-27) */
  extend(I18N.en, {
    nativeUpBody: "Your AI checks are back at midnight Korea time (KST). Want feedback now? A native Korean speaker can listen to your recording.",
    tutorNeedSentence: "Write the sentence you spoke first.",
    upBody: "Nice practice! Your free checks come back at midnight Korea time (KST)."
  });
  extend(I18N.ja, {
    nativeUpBody: "AI チェックは韓国時間の0時に戻ります。今すぐフィードバックが欲しいなら、韓国語ネイティブが録音を聞いてくれます。",
    tutorNeedSentence: "まず話した文を書いてください。",
    upBody: "よく練習しましたね。無料チェックは韓国時間の0時に戻ります。"
  });
  extend(I18N.zh, {
    nativeUpBody: "AI 检查会在韩国时间午夜恢复。想现在就得到反馈？韩语母语者可以听你的录音。",
    tutorNeedSentence: "请先写下你说的句子。",
    upBody: "练得不错！免费检查会在韩国时间午夜恢复。"
  });

  /* Native request: recording is really sent and stored (2026-11-27) */
  extend(I18N.en, {
    tutorConsent: "By sending, you agree that your recording, sentence, note and email are stored for the tutor to give feedback. They are not shared with anyone else.",
    tutorSent: "Request sent. A native speaker will reply within 12 hours (weekdays)."
  });
  extend(I18N.ja, {
    tutorConsent: "送信すると、録音・文・メモ・メールアドレスが講師のフィードバックのために保存されることに同意したことになります。ほかの人には共有されません。",
    tutorSent: "依頼を送りました。12時間以内（平日）にネイティブから返信が届きます。"
  });
  extend(I18N.zh, {
    tutorConsent: "发送即表示你同意保存你的录音、句子、备注和邮箱，供老师给出反馈。这些内容不会分享给其他人。",
    tutorSent: "请求已发送。母语者会在 12 小时内（工作日）回复。"
  });

  /* My page → Native feedback tab (2026-11-27) */
  extend(I18N.en, {
    tabNative: "Native feedback", nativeNoteLbl: "Your note",
    nativeLead: "Your requests to a native Korean speaker and their voice replies. Replies usually arrive within 12 hours (weekdays).",
    nativeEmpty: "No native feedback requests yet. After an AI voice check, you can ask a native speaker about your recording.",
    nativeGoVoice: "Go to Voice Feedback",
    nativeDone: "Replied", nativeNew: "New",
    nativeYouSent: "You sent", nativeReplyTitle: "Native speaker’s reply",
    nativeVoiceBadge: "Native recording",
    nativeWaitingNote: "A native speaker will listen and reply here.",
    nativeChecking: "Checking for new replies…",
    nativeGotNew: function (n) { return n === 1 ? "1 new reply!" : n + " new replies!"; }
  });
  extend(I18N.ja, {
    tabNative: "ネイティブのフィードバック", nativeNoteLbl: "メモ",
    nativeLead: "韓国語ネイティブへの依頼と、音声での返信です。返信はふつう12時間以内（平日）に届きます。",
    nativeEmpty: "まだ依頼はありません。AI 音声チェックのあと、録音についてネイティブに聞くことができます。",
    nativeGoVoice: "Voice Feedback へ",
    nativeDone: "返信あり", nativeNew: "新着",
    nativeYouSent: "送った内容", nativeReplyTitle: "ネイティブからの返信",
    nativeVoiceBadge: "ネイティブ録音",
    nativeWaitingNote: "ネイティブが聞いて、ここに返信します。",
    nativeChecking: "新しい返信を確認しています…",
    nativeGotNew: function (n) { return "新しい返信が " + n + " 件あります！"; }
  });
  extend(I18N.zh, {
    tabNative: "母语者反馈", nativeNoteLbl: "你的备注",
    nativeLead: "你发给韩语母语者的请求和语音回复。回复通常在 12 小时内（工作日）送达。",
    nativeEmpty: "还没有母语者反馈请求。做完 AI 语音检查后，可以请母语者听你的录音。",
    nativeGoVoice: "前往 Voice Feedback",
    nativeDone: "已回复", nativeNew: "新",
    nativeYouSent: "你发送的内容", nativeReplyTitle: "母语者的回复",
    nativeVoiceBadge: "母语者录音",
    nativeWaitingNote: "母语者会听完后在这里回复。",
    nativeChecking: "正在查看新回复…",
    nativeGotNew: function (n) { return "有 " + n + " 条新回复！"; }
  });

  /* Play buttons in History / Native feedback (2026-11-27) */
  extend(I18N.en, { playMine: "My recording", playAi: "AI answer", playNative: "Native reply", replyAudioGone: "Couldn’t load the reply audio. Please try again in a moment.", noRecordingSaved: "No recording saved for this one.", recordingGone: "This recording isn’t saved in this browser." });
  extend(I18N.ja, { playMine: "自分の録音", playAi: "AI の答え", playNative: "ネイティブの返信", replyAudioGone: "返信の音声を読み込めませんでした。少ししてからもう一度お試しください。", noRecordingSaved: "この項目の録音は保存されていません。", recordingGone: "この録音はこのブラウザに保存されていません。" });
  extend(I18N.zh, { playMine: "我的录音", playAi: "AI 回答", playNative: "母语者回复", replyAudioGone: "无法加载回复音频，请稍后再试。", noRecordingSaved: "这一条没有保存录音。", recordingGone: "这个浏览器里没有保存这段录音。" });

  /* Teacher review via Google Sheet (js/sheet.js) */
  extend(I18N.en, {
    sheetNote: "Checked sentences are saved (without your name or email) so a native Korean teacher can review them. Please don't type personal information.",
    teacherFixed: "A native Korean teacher reviewed this sentence and wrote this correction.",
    teacherSaysCorrect: "A native Korean teacher reviewed this sentence: it's correct as written.",
    teacherNote: "Teacher's note"
  });
  extend(I18N.ja, {
    sheetNote: "チェックした文は（名前やメールアドレスなしで）保存され、韓国語ネイティブの講師が確認します。個人情報は入力しないでください。",
    teacherFixed: "韓国語ネイティブの講師がこの文を確認し、この修正を書きました。",
    teacherSaysCorrect: "韓国語ネイティブの講師がこの文を確認しました。このままで正しいです。",
    teacherNote: "講師のメモ"
  });
  extend(I18N.zh, {
    sheetNote: "检查过的句子会被保存（不含你的姓名或邮箱），由韩语母语老师审核。请不要输入个人信息。",
    teacherFixed: "韩语母语老师审核了这个句子，并写下了这个修改。",
    teacherSaysCorrect: "韩语母语老师审核了这个句子：原句就是正确的。",
    teacherNote: "老师的备注"
  });

  /* 2026-11-30: statement -었지 → -었어 (jiNews rule) */
  extend(I18N.en, {
    msgJi: function (w, r, to) {
      var end = { casual: "-어/아", polite: "-어요/아요 (해요체)", plain: "the plain -다 style", formal: "-습니다" };
      return "“" + w + "” → “" + r + "”: -지 sounds as if the listener already knows it (a shared memory, or “right?”). To tell someone what happened, end with " + (end[to] || end.casual) + ".";
    }
  });
  extend(I18N.ja, {
    msgJi: function (w, r, to) {
      var end = { casual: "-어/아（タメ口）", polite: "-어요/아요（ヘヨ体）", plain: "-다（日記体）", formal: "-습니다" };
      return "「" + w + "」→「" + r + "」：-지は相手もすでに知っている感じ（一緒の思い出や「〜でしょ」）になります。起きたことを伝えるときは" + (end[to] || end.casual) + "で終えます。";
    }
  });
  extend(I18N.zh, {
    msgJi: function (w, r, to) {
      var end = { casual: "-어/아（반말）", polite: "-어요/아요（해요体）", plain: "-다（日记体）", formal: "-습니다" };
      return "“" + w + "” → “" + r + "”：-지 听起来像对方已经知道（共同的回忆，或“对吧”）。要告诉别人发生了什么，用 " + (end[to] || end.casual) + " 结尾。";
    }
  });
  I18N.en.nuance.jiNews = "-었지 is for things you both remember (“That was fun, wasn’t it?”). -었어 simply tells what happened.";
  I18N.ja.nuance.jiNews = "-었지は二人とも覚えていること（「楽しかったよね」）に使います。-었어は起きたことをそのまま伝えます。";
  I18N.zh.nuance.jiNews = "-었지 用于双方都记得的事（“那时候很开心吧”）。-었어 只是直接讲发生了什么。";

  /* 2026-11-30: two-row situation picker (speech level + ending nuance) */
  function nuanceMsg(names, why, fp, q1, q2) {
    return function (w, r, nu, to, formalPlain) {
      var reason = formalPlain ? fp : typeof why[nu] === "function" ? why[nu](r) : why[nu];
      return q1 + w + q2 + " → " + q1 + r + q2 + names.sep + names[nu] + names.end + (names.gap !== undefined ? names.gap : " ") + reason;
    };
  }
  extend(I18N.en, {
    sitLabel: "Situation",
    sitLevelTitle: "Tone & relationship",
    sitNuanceTitle: "Ending nuance",
    levelChips: { casual: ["Casual (Friend / Family)", "반말"], polite: ["Polite", "해요체"], formal: ["Formal / Work", "하십시오체"] },
    nuanceChips: { soft: ["Agree / React", "공감·감탄 · -죠·-네요·-잖아요"], explain: ["Explain / Reason", "이유·설명 · -는데요·-거든요"], ask: ["Ask / Request", "질문·부탁·제안 · -주세요·-을까요"], recall: ["Past memory", "경험·회상 · -더라고요·-었었죠"], custom: ["Custom", ""] },
    sitNoneHint: "No nuance context selected: judged from the sentence alone.",
    msgNuance: nuanceMsg({ sep: ": you chose ", end: ".", soft: "Agree / React", explain: "Explain / Reason", ask: "Ask / Request", recall: "Past memory" }, {
      soft: function (r) { return /잖아요?$/.test(r) ? "-잖아(요) reminds the listener of something you both know." : /(네요?|군요)$/.test(r) ? "-네(요) shares how it feels or looks right now and invites the listener to feel it too." : "-지/-죠 gently invites the listener to agree or share the feeling."; },
      explain: "-거든(요) adds the background or reason, like saying “you see”.",
      ask: function (r) { return /게 어때$/.test(r) ? "-는 게 어때? gently suggests it (“how about…?”) instead of giving an order." : /(래요?|겠습니까)$/.test(r) ? "-(으)ㄹ래(요)? / -(으)시겠습니까? turns the order into an offer the listener can accept or decline." : /시지요$/.test(r) ? "-(으)시지요 politely suggests doing it together." : /까요?$/.test(r) ? "-(으)ㄹ까(요) turns it into a suggestion to do it together." : "-아/어 주세요 turns it into a request."; },
      recall: function (r) { return /었(지|죠)$/.test(r) ? "-었었지(죠) looks back at something that happened back then." : /나요?$/.test(r) ? "-었나(요)? is what you say while trying to remember." : /더군요$/.test(r) ? "-더군요 is the formal way to report what you noticed yourself." : /더라(고요)?$/.test(r) ? "-더라고요 reports what you saw or felt yourself at the time." : "-었죠 brings up a past event you are recalling."; }
    }, "합니다체 has no ending with this nuance, so the plain -습니다 form is used.", "“", "”"),
    nuanceCompare: {
      soft: "Agree / React: Try this picks the ending by sentence type: -네요 (좋네요) for how something feels or looks now; -잖아요 (봤잖아요) for a past event or a fact the listener knows too; -죠? (재미있죠?) when asking them to agree. Plain -어요 only reports the fact.",
      explain: "Explain / Reason: -거든요 (재미있었거든요) gives the reason or background, often before you say more; -는데요 leaves the sentence open and soft, waiting for a reply. Plain -어요 states it without that “you see” feeling.",
      ask: "Ask / Request: -아/어 주세요 (열어 주세요) asks someone to do something for you; -는 게 어때? (쉬는 게 어때?) and -(으)ㄹ래요? (쉬실래요?) offer it as a suggestion instead of an order; -(으)ㄹ까요? (같이 먹을까요?) suggests doing it together or asks their opinion. A plain -세요 / -어 sounds like an instruction.",
      recall: "Past memory: -더라고요 (재미있더라고요) passes on what you yourself saw or felt back then; -었었죠 (봤었죠) looks back at something you did then; -었나요? (봤나요?) is said while trying to remember. Plain -었어요 simply says it happened. (-더라 is not used for your own actions: 내가 봤더라 ✕.)"
    },
    nuanceFits: function (name) { return "Your ending already fits “" + name + "”."; },
    nuanceFormalPlain: "Formal / Work (하십시오체) has no ending with this nuance, so Try this uses the plain -습니다 form. In formal speech, show the nuance with words instead (e.g. 사실, 그래서).",
    nuanceAdvice: {
      nuanceAskVerb: "Ask / Request needs an action verb (e.g. 먹다, 열다). This sentence describes a state or a past event, so the ending was not changed.",
      nuanceRecallPast: "Past memory is for something that already happened or a feeling you had. Write the action in the past (e.g. 봤어) and check again.",
      nuanceRecallSelf: "Past memory (-더라) tells what you saw or noticed in someone or something else. About yourself (저는 학생이에요) it sounds odd, so the ending was left as it is.",
      nuanceSoftNews: "You are telling news about your own day. -잖아 / -지 (재미있었잖아) would mean the listener already knows it, as if they were there, so the plain past (재미있었어요) was kept. If they were with you, -잖아 is right. To sound warm, add a word like 정말 or 너무 instead.",
      nuanceStatementOnly: "This sentence is a request or suggestion (쉬세요, 갈까요). Agree / React, Explain / Reason and Past memory endings only go on statements, so just the speech level was adjusted. To soften a request, choose Ask / Request (쉬는 게 어때? / 쉬실래요?).",
      nuanceNoPredicate: "Couldn’t find the final verb or adjective, so the ending nuance was not applied."
    }
  });
  extend(I18N.ja, {
    sitLabel: "場面",
    sitLevelTitle: "相手と丁寧さ",
    sitNuanceTitle: "語尾のニュアンス",
    levelChips: { casual: ["カジュアル（友達・家族）", "반말"], polite: ["丁寧語", "해요체"], formal: ["改まった場・仕事", "하십시오체"] },
    nuanceChips: { soft: ["同意・反応", "공감·감탄 · -죠·-네요·-잖아요"], explain: ["説明・理由", "이유·설명 · -는데요·-거든요"], ask: ["質問・お願い・提案", "질문·부탁·제안 · -주세요·-을까요"], recall: ["過去の記憶", "경험·회상 · -더라고요·-었었죠"], custom: ["自由入力", ""] },
    sitNoneHint: "ニュアンスの場面が選ばれていません：文だけで判断します。",
    msgNuance: nuanceMsg({ sep: "：「", end: "」を選びました。", gap: "", soft: "同意・反応", explain: "説明・理由", ask: "質問・お願い・提案", recall: "過去の記憶" }, {
      soft: function (r) { return /잖아요?$/.test(r) ? "-잖아(요)は二人とも知っていることを相手に思い出させます。" : /(네요?|군요)$/.test(r) ? "-네(요)は今そう感じる・そう見えることを伝え、相手にも共感を誘います。" : "-지/-죠は相手にやさしく同意や共感を求めます。"; },
      explain: "-거든(요)は「〜なんですよ」のように背景や理由を添えます。",
      ask: function (r) { return /게 어때$/.test(r) ? "-는 게 어때?は命令ではなく「〜したらどう？」とやさしく勧めます。" : /(래요?|겠습니까)$/.test(r) ? "-(으)ㄹ래(요)? / -(으)시겠습니까?で命令が「〜しますか？」という申し出になり、相手が選べます。" : /시지요$/.test(r) ? "-(으)시지요で「一緒に〜しましょう」と丁寧に提案します。" : /까요?$/.test(r) ? "-(으)ㄹ까(요)で「一緒に〜しましょうか」という提案になります。" : "-아/어 주세요で「〜してください」というお願いになります。"; },
      recall: function (r) { return /었(지|죠)$/.test(r) ? "-었었지(죠)はその時にあったことを振り返ります。" : /나요?$/.test(r) ? "-었나(요)?は思い出そうとしながら言う形です。" : /더군요$/.test(r) ? "-더군요は自分が気づいたことを改まった形で伝えます。" : /더라(고요)?$/.test(r) ? "-더라고요は自分がその時に見たり感じたりしたことを伝えます。" : "-었죠は思い出している過去の出来事を持ち出します。"; }
    }, "합니다체にはこのニュアンスの語尾がないので、普通の -습니다 形にしました。", "「", "」"),
    nuanceCompare: {
      soft: "同意・反応：「Try this」は文の種類で語尾を選びます。今の感じや様子は -네요（좋네요）、過去の出来事や相手も知っている事実は -잖아요（봤잖아요）、同意を求める質問は -죠?（재미있죠?）。普通の -어요 は事実を伝えるだけです。",
      explain: "説明・理由：-거든요（재미있었거든요）は理由や背景を伝え、話を続ける前置きになります。-는데요 は文を言い切らずにやわらかくし、相手の返事を待ちます。普通の -어요 にはこの「〜なんです」の感じがありません。",
      ask: "質問・お願い・提案：-아/어 주세요（열어 주세요）は相手に何かを頼み、-는 게 어때?（쉬는 게 어때?）や -(으)ㄹ래요?（쉬실래요?）は命令ではなく提案や選べる申し出にし、-(으)ㄹ까요?（같이 먹을까요?）は一緒にしようと提案したり意見を聞いたりします。普通の -세요 / -어 は指示のように聞こえます。",
      recall: "過去の記憶：-더라고요（재미있더라고요）は自分がその時に見たり感じたりしたことを伝え、-었었죠（봤었죠）はその時にしたことを振り返り、-었나요?（봤나요?）は思い出そうとしながら言います。普通の -었어요 は起きたことを言うだけです。（自分の行動には -더라 を使いません：내가 봤더라 ✕）"
    },
    nuanceFits: function (name) { return "語尾はすでに「" + name + "」に合っています。"; },
    nuanceFormalPlain: "改まった場・仕事（하십시오체）にはこのニュアンスの語尾がないため、「Try this」は普通の -습니다 形です。改まった話し方では、ニュアンスを言葉で表します（例：사실、그래서）。",
    nuanceAdvice: {
      nuanceAskVerb: "質問・お願い・提案には動作の動詞（例：먹다、열다）が必要です。この文は状態や過去の出来事なので、語尾は変えていません。",
      nuanceRecallPast: "過去の記憶はすでに起きたことや感じたことに使います。動作を過去形（例：봤어）にしてもう一度チェックしてください。",
      nuanceRecallSelf: "過去の記憶（-더라）は、他の人や物について自分が見て気づいたことを伝えます。自分のこと（저는 학생이에요）に使うと不自然なので、語尾はそのままにしました。",
      nuanceSoftNews: "自分の出来事を新しく伝える文です。-잖아 / -지（재미있었잖아）だと相手もすでに知っている（その場にいた）ように聞こえるので、普通の過去形（재미있었어요）のままにしました。相手も一緒にいたなら -잖아 で正しいです。温かく言いたいときは 정말、너무 などの言葉を足しましょう。",
      nuanceStatementOnly: "この文はお願いや提案です（쉬세요、갈까요）。同意・反応、説明・理由、過去の記憶の語尾は平叙文にしか付かないので、丁寧さだけを合わせました。お願いをやわらかくするには、「質問・お願い・提案」（쉬는 게 어때? / 쉬실래요?）を選んでください。",
      nuanceNoPredicate: "文末の動詞・形容詞が見つからなかったので、語尾のニュアンスは反映していません。"
    }
  });
  extend(I18N.zh, {
    sitLabel: "情境",
    sitLevelTitle: "对象与礼貌程度",
    sitNuanceTitle: "词尾语气",
    levelChips: { casual: ["随意（朋友 / 家人）", "반말"], polite: ["敬语", "해요체"], formal: ["正式 / 工作", "하십시오체"] },
    nuanceChips: { soft: ["认同 / 反应", "공감·감탄 · -죠·-네요·-잖아요"], explain: ["说明 / 理由", "이유·설명 · -는데요·-거든요"], ask: ["提问 / 请求 / 提议", "질문·부탁·제안 · -주세요·-을까요"], recall: ["过去的记忆", "경험·회상 · -더라고요·-었었죠"], custom: ["自定义", ""] },
    sitNoneHint: "没有选择语气情境：只根据句子本身判断。",
    msgNuance: nuanceMsg({ sep: "：你选择了“", end: "”。", gap: "", soft: "认同 / 反应", explain: "说明 / 理由", ask: "提问 / 请求 / 提议", recall: "过去的记忆" }, {
      soft: function (r) { return /잖아요?$/.test(r) ? "-잖아(요) 提醒对方你们都知道的事。" : /(네요?|군요)$/.test(r) ? "-네(요) 表达现在的感受或看到的样子，邀请对方一起感受。" : "-지/-죠 温和地请对方同意或产生共鸣。"; },
      explain: "-거든(요) 补充背景或理由，像是在说“是因为……嘛”。",
      ask: function (r) { return /게 어때$/.test(r) ? "-는 게 어때? 不是命令，而是温和地建议“……怎么样？”。" : /(래요?|겠습니까)$/.test(r) ? "-(으)ㄹ래(요)? / -(으)시겠습니까? 把命令变成“要不要……？”的提议，让对方自己选择。" : /시지요$/.test(r) ? "-(으)시지요 礼貌地提议一起做。" : /까요?$/.test(r) ? "-(으)ㄹ까(요) 变成“一起……吧？”的提议。" : "-아/어 주세요 变成“请……”的请求。"; },
      recall: function (r) { return /었(지|죠)$/.test(r) ? "-었었지(죠) 回顾当时发生的事。" : /나요?$/.test(r) ? "-었나(요)? 是一边回想一边说的形式。" : /더군요$/.test(r) ? "-더군요 用正式的方式转述自己注意到的事。" : /더라(고요)?$/.test(r) ? "-더라고요 转述自己当时看到或感受到的事。" : "-었죠 提起正在回想的过去的事。"; }
    }, "합니다체 没有表达这种语气的词尾，所以用了普通的 -습니다 形式。", "“", "”"),
    nuanceCompare: {
      soft: "认同 / 反应：“Try this”按句子类型选择词尾：现在的感受或样子用 -네요（좋네요）；过去的事或对方也知道的事实用 -잖아요（봤잖아요）；请对方同意的问句用 -죠?（재미있죠?）。普通的 -어요 只是陈述事实。",
      explain: "说明 / 理由：-거든요（재미있었거든요）说明理由或背景，常在继续说下去之前用；-는데요 让句子不说死、语气柔和，等对方回应。普通的 -어요 没有这种“是因为……”的感觉。",
      ask: "提问 / 请求 / 提议：-아/어 주세요（열어 주세요）请别人为你做某事；-는 게 어때?（쉬는 게 어때?）和 -(으)ㄹ래요?（쉬실래요?）不是命令，而是建议或让对方选择的提议；-(으)ㄹ까요?（같이 먹을까요?）提议一起做或征求意见。普通的 -세요 / -어 听起来像指示。",
      recall: "过去的记忆：-더라고요（재미있더라고요）转述自己当时看到或感受到的；-었었죠（봤었죠）回顾当时做过的事；-었나요?（봤나요?）是一边回想一边说。普通的 -었어요 只是说发生了。（自己的行为不用 -더라：내가 봤더라 ✕）"
    },
    nuanceFits: function (name) { return "你的词尾已经符合“" + name + "”。"; },
    nuanceFormalPlain: "正式 / 工作（하십시오체）没有表达这种语气的词尾，所以“Try this”用普通的 -습니다 形式。正式场合可以用词语表达语气（例如 사실、그래서）。",
    nuanceAdvice: {
      nuanceAskVerb: "提问 / 请求 / 提议需要动作动词（如 먹다、열다）。这个句子描述的是状态或过去的事，所以没有改词尾。",
      nuanceRecallPast: "“过去的记忆”用于已经发生的事或当时的感受。请把动作改成过去式（如 봤어）后再检查。",
      nuanceRecallSelf: "“过去的记忆”（-더라）用来说自己看到、注意到的别人或别的事物。用在自己身上（저는 학생이에요）会不自然，所以词尾保持原样。",
      nuanceSoftNews: "这是在告诉对方你自己经历的新鲜事。用 -잖아 / -지（재미있었잖아）听起来像对方已经知道（当时也在场），所以保留了普通过去式（재미있었어요）。如果对方当时也在，用 -잖아 是对的。想说得更亲切，可以加 정말、너무 等词。",
      nuanceStatementOnly: "这个句子是请求或提议（쉬세요、갈까요）。认同 / 反应、说明 / 理由和过去的记忆的词尾只能用在陈述句上，所以只调整了礼貌程度。想让请求更委婉，请选择“提问 / 请求 / 提议”（쉬는 게 어때? / 쉬실래요?）。",
      nuanceNoPredicate: "找不到句末的动词或形容词，所以没有应用词尾语气。"
    }
  });

  /* 2026-11-30 (100-sentence test): WHY texts for the new rules */
  (function () {
    function q1(w, r) { return "“" + w + "” → “" + r + "”: "; }
    function q2(w, r) { return "「" + w + "」→「" + r + "」："; }
    function q3(w, r) { return "“" + w + "” → “" + r + "”："; }
    var M = {
      en: { adjSubj: function (w, r) { return q1(w, r) + "the predicate is an adjective (맛있다, 작다, 귀엽다) or 되다, so the thing described takes 이/가, not 을/를."; },
            eatObj: function (w, r) { return q1(w, r) + "먹다 / 마시다 take an object: the food or drink takes 을/를."; },
            likeObj: function (w, r) { return q1(w, r) + "좋아하다 / 싫어하다 take an object: what you like takes 을/를 (or say 사과가 좋아요)."; },
            placeTo: function (w, r) { return q1(w, r) + "with 가다, the destination takes 에. 에서 would mean “from” or where an action happens."; },
            seq: function (w, r) { return q1(w, r) + "riding something to get somewhere uses -고 (버스를 타고 가요). -아/어서 here sounds like a reason."; },
            future: function (w, r) { return q1(w, r) + "the sentence talks about the future (내일 …), so use -(으)ㄹ 거예요, not the past tense."; } },
      ja: { adjSubj: function (w, r) { return q2(w, r) + "述語が形容詞（맛있다、작다、귀엽다）や 되다 なので、説明される名詞には 을/를 ではなく 이/가 を付けます。"; },
            eatObj: function (w, r) { return q2(w, r) + "먹다 / 마시다 は目的語をとるので、食べ物・飲み物には 을/를 を付けます。"; },
            likeObj: function (w, r) { return q2(w, r) + "좋아하다 / 싫어하다 は目的語をとるので、好きなものには 을/를 を付けます（または 사과가 좋아요）。"; },
            placeTo: function (w, r) { return q2(w, r) + "가다 の行き先には 에 を使います。에서 は「〜から」や動作の場所の意味になります。"; },
            seq: function (w, r) { return q2(w, r) + "乗り物に乗って行くときは -고 を使います（버스를 타고 가요）。-아/어서 だと理由のように聞こえます。"; },
            future: function (w, r) { return q2(w, r) + "未来（내일 …）の話なので、過去形ではなく -(으)ㄹ 거예요 を使います。"; } },
      zh: { adjSubj: function (w, r) { return q3(w, r) + "谓语是形容词（맛있다、작다、귀엽다）或 되다，被描述的名词用 이/가，不用 을/를。"; },
            eatObj: function (w, r) { return q3(w, r) + "먹다 / 마시다 需要宾语：食物和饮料用 을/를。"; },
            likeObj: function (w, r) { return q3(w, r) + "좋아하다 / 싫어하다 需要宾语：喜欢的东西用 을/를（或说 사과가 좋아요）。"; },
            placeTo: function (w, r) { return q3(w, r) + "和 가다 一起时，目的地用 에。에서 表示“从……”或动作发生的地点。"; },
            seq: function (w, r) { return q3(w, r) + "坐交通工具去某地用 -고（버스를 타고 가요）。用 -아/어서 听起来像原因。"; },
            future: function (w, r) { return q3(w, r) + "句子说的是将来（내일 …），所以用 -(으)ㄹ 거예요，不用过去式。"; } }
    };
    ["en", "ja", "zh"].forEach(function (l) { Object.keys(M[l]).forEach(function (k) { I18N[l].msg[k] = M[l][k]; }); });
  })();

  /* 2026-11-30: Check page shows the grammar cards for the checked sentence (not "Popular") */
  extend(I18N.en, { relatedCards: "Grammar cards for your sentence", relatedHint: "Press Check to see the grammar cards for the particles and endings in your sentence.", relatedNone: "No grammar card matches this sentence yet." });
  extend(I18N.ja, { relatedCards: "この文の文法カード", relatedHint: "チェックを押すと、文の中の助詞・語尾の文法カードがここに出ます。", relatedNone: "この文に合う文法カードはまだありません。" });
  extend(I18N.zh, { relatedCards: "你的句子相关的语法卡", relatedHint: "按下 Check，这里会显示句子中助词和词尾的语法卡。", relatedNone: "暂时没有和这个句子相关的语法卡。" });

  /* 2026-11-30: cards a native teacher has checked (reviewed: true) */
  extend(I18N.en, { reviewedBadge: "✅ Native reviewed" });
  extend(I18N.ja, { reviewedBadge: "✅ ネイティブ確認済み" });
  extend(I18N.zh, { reviewedBadge: "✅ 已经母语者审核" });

  /* 2026-11-30: Try this can show two options (simple tone-only answer + the chosen nuance) */
  extend(I18N.en, { optSimple: "Simple", optNote: function (nu) { return "Both are natural. 1 simply says it in the tone you chose; 2 adds the “" + nu + "” nuance."; } });
  extend(I18N.ja, { optSimple: "シンプル", optNote: function (nu) { return "どちらも自然です。1 は選んだ丁寧さでそのまま言う形、2 は「" + nu + "」のニュアンスを加えた形です。"; } });
  extend(I18N.zh, { optSimple: "简单", optNote: function (nu) { return "两种都自然。1 用你选的礼貌程度直接说；2 加上了“" + nu + "”的语气。"; } });

  /* 2026-12-01: More › Report popup (site problems and questions) */
  var SR_AREAS_EN = { check: "Sentence Check", voice: "Voice Feedback", trending: "Trending Question", cards: "Grammar cards", lessons: "Lessons", pricing: "Pricing", my: "My page", login: "Log in / sign up", other: "Other" };
  extend(I18N.en, {
    srTitle: "Report details", srPh: "Describe the problem in detail", srPasteHint: "You can also paste an image here to add it as a screenshot.",
    srAreaLbl: "Area", srAreas: SR_AREAS_EN, srAttach: "Attachments", srCapture: "Capture screen", srUpload: "Upload a screenshot or video",
    srRemove: "Remove", srSend: "Send report", srSending: "Sending…", srNeedText: "Please describe the problem first.",
    srSent: "Thanks! Your report was sent to the Nuance Korean team.", srCaptureNo: "Screen capture isn’t available here. Upload a screenshot instead.",
    srOnlyMedia: "Only images and videos can be attached.", srTooBig: "That file is too large (up to 10 MB each, 15 MB in total).",
    srTooMany: function (n) { return "You can attach up to " + n + " files."; },
    srPrivacy: "We send your message, the files you attach, the page, your browser type and your account email, so we can email you our answer."
  });
  extend(I18N.ja, {
    srTitle: "報告の詳細", srPh: "問題をくわしく書いてください", srPasteHint: "画像をここに貼り付けると、スクリーンショットとして追加できます。",
    srAreaLbl: "場所", srAreas: SR_AREAS_EN, srAttach: "添付ファイル", srCapture: "画面をキャプチャ", srUpload: "スクリーンショットまたは動画をアップロード",
    srRemove: "削除", srSend: "報告を送る", srSending: "送信中…", srNeedText: "先に問題を書いてください。",
    srSent: "ありがとうございます！報告を Nuance Korean チームに送りました。", srCaptureNo: "ここでは画面キャプチャが使えません。スクリーンショットをアップロードしてください。",
    srOnlyMedia: "添付できるのは画像と動画だけです。", srTooBig: "ファイルが大きすぎます（1つ10MBまで、合計15MBまで）。",
    srTooMany: function (n) { return "添付は" + n + "個までです。"; },
    srPrivacy: "メッセージ、添付ファイル、ページ、ブラウザの種類と、返信をメールで送るためにアカウントのメールアドレスを送ります。"
  });
  extend(I18N.zh, {
    srTitle: "反馈详情", srPh: "请详细描述问题", srPasteHint: "也可以把图片直接粘贴到这里，作为截图添加。",
    srAreaLbl: "位置", srAreas: SR_AREAS_EN, srAttach: "附件", srCapture: "截取屏幕", srUpload: "上传截图或视频",
    srRemove: "删除", srSend: "提交反馈", srSending: "正在发送…", srNeedText: "请先描述问题。",
    srSent: "谢谢！你的反馈已发送给 Nuance Korean 团队。", srCaptureNo: "这里无法截取屏幕，请上传截图。",
    srOnlyMedia: "只能添加图片和视频。", srTooBig: "文件太大（每个最多 10 MB，总共最多 15 MB）。",
    srTooMany: function (n) { return "最多可以添加 " + n + " 个文件。"; },
    srPrivacy: "我们会发送你的说明、附件、所在页面、浏览器类型和账号邮箱，以便用邮件回复你。"
  });

  /* 2026-11-30: Report a problem → the teacher's sheet ("Reports" tab) */
  extend(I18N.en, {
    reportTitle: "Report a problem",
    reportBody: "Tell us what looks wrong. A native Korean teacher reads every report and fixes the rule or the explanation.",
    reportSentenceLbl: "Your sentence", reportAnswerLbl: "Our answer",
    reportKindLbl: "What’s wrong?",
    reportKinds: { wrongFix: "The correction is wrong or unnatural", missed: "It missed a mistake (or said Correct wrongly)", explain: "The explanation is wrong or confusing", other: "Something else" },
    reportCommentLbl: "Details (optional)", reportCommentPh: "e.g. I think 봤어요 is more natural here.",
    reportNeedComment: "Please write a few words about the problem.",
    reportSend: "Send report", reportDone: "Reported",
    reportPrivacy: "We send your sentence, our answer, your note and your account email, so we can email you our answer. Please don’t include other personal information.",
    toastReport: "Thanks! A native Korean teacher will check your report."
  });
  extend(I18N.ja, {
    reportTitle: "問題を報告",
    reportBody: "おかしいと思った点を教えてください。韓国語ネイティブの講師がすべての報告を読み、ルールや説明を直します。",
    reportSentenceLbl: "あなたの文", reportAnswerLbl: "サイトの答え",
    reportKindLbl: "どこがおかしいですか？",
    reportKinds: { wrongFix: "直した文が間違い・不自然", missed: "間違いを見逃した（Correct が誤り）", explain: "説明が間違い・わかりにくい", other: "その他" },
    reportCommentLbl: "詳しく（任意）", reportCommentPh: "例：ここは 봤어요 のほうが自然だと思います。",
    reportNeedComment: "問題について少し書いてください。",
    reportSend: "報告を送る", reportDone: "報告済み",
    reportPrivacy: "文・サイトの答え・メモと、返信をメールで送るためにアカウントのメールアドレスを送ります。それ以外の個人情報は書かないでください。",
    toastReport: "ありがとうございます！韓国語ネイティブの講師が報告を確認します。"
  });
  extend(I18N.zh, {
    reportTitle: "反馈问题",
    reportBody: "告诉我们哪里不对。韩语母语老师会阅读每一条反馈，并修改规则或说明。",
    reportSentenceLbl: "你的句子", reportAnswerLbl: "网站的答案",
    reportKindLbl: "哪里有问题？",
    reportKinds: { wrongFix: "修改后的句子不对或不自然", missed: "漏掉了错误（误判为 Correct）", explain: "说明有误或看不懂", other: "其他" },
    reportCommentLbl: "详细说明（选填）", reportCommentPh: "例：我觉得这里用 봤어요 更自然。",
    reportNeedComment: "请简单写一下问题。",
    reportSend: "发送反馈", reportDone: "已反馈",
    reportPrivacy: "我们会发送你的句子、网站的答案、你的说明和账号邮箱，以便用邮件回复你。请不要填写其他个人信息。",
    toastReport: "谢谢！韩语母语老师会查看你的反馈。"
  });

  /* 2026-11-30: Custom on Check = written question to a native Korean teacher (15 credits) */
  extend(I18N.en, {
    customAskTitle: "Ask a native speaker",
    customAskBody: "Describe your situation or what you want to know about this sentence. A native Korean teacher (Korean national, 30+ years in Korea) reads it and writes back, with a corrected sentence if needed.",
    customAskNeedSentence: "Type your sentence first, then ask again.",
    customAskQLbl: "Your situation or question",
    customAskQPh: "e.g. I'm telling my boss about my weekend. Does this sound too casual?",
    customAskBtn: function (n) { return "Ask · " + n + " credits"; },
    customAskNeedQ: "Write your situation or question first.",
    customAskSent: "Sent! The answer will appear in My page → Native feedback.",
    customAskWhere: "You’ll find the answer in My page → Native feedback.",
    customAskConsent: "By sending, you agree that your sentence, question and email are stored for the teacher to answer. Please don’t include personal information.",
    usageCustom: "Native answer (custom question)",
    customAnswered: "Answered", customTag: "Custom question", voiceTag: "Voice feedback",
    customYourQ: "Your question", customFixedLbl: "Teacher’s corrected sentence",
    customWaitingNote: "A native Korean teacher will read your question and answer here.",
    nativeLead: "Your voice recordings and custom questions for a native Korean speaker, with their replies. Replies usually arrive within 12 hours (weekdays).",
    nativeEmpty: "No native feedback yet. Ask about a recording in Voice Feedback, or press Custom on Check to ask a question.",
    costRows: [["Sentence check", "Free · 5 a day, then 1 credit"], ["AI Voice Check", "Free · 3 a day"], ["Native Korean Voice Feedback", 5], ["Custom question (native answer)", 3]]
  });
  extend(I18N.ja, {
    customAskTitle: "ネイティブに質問する",
    customAskBody: "場面や、この文について知りたいことを書いてください。韓国語ネイティブの講師（韓国籍・韓国在住30年以上）が読んで、必要なら直した文と一緒に答えます。",
    customAskNeedSentence: "先に文を入力してから、もう一度質問してください。",
    customAskQLbl: "場面・質問",
    customAskQPh: "例：上司に週末の話をしています。くだけすぎていませんか？",
    customAskBtn: function (n) { return "質問する · " + n + " クレジット"; },
    customAskNeedQ: "場面か質問を書いてください。",
    customAskSent: "送信しました。答えは My page → ネイティブの回答 に届きます。",
    customAskWhere: "答えは My page → ネイティブの回答 で確認できます。",
    customAskConsent: "送信すると、文・質問・メールアドレスが講師の回答のために保存されることに同意したことになります。個人情報は書かないでください。",
    usageCustom: "ネイティブの回答（自由質問）",
    customAnswered: "回答あり", customTag: "自由質問", voiceTag: "音声フィードバック",
    customYourQ: "あなたの質問", customFixedLbl: "講師が直した文",
    customWaitingNote: "韓国語ネイティブの講師が質問を読んで、ここに答えます。",
    nativeLead: "韓国語ネイティブへの録音・自由質問と、その返信です。返信はふつう12時間以内（平日）に届きます。",
    nativeEmpty: "まだネイティブのフィードバックはありません。Voice Feedback で録音について聞くか、Check の Custom で質問できます。",
    costRows: [["文のチェック", "無料 · 1日5回、その後1クレジット"], ["AI Voice Check", "無料 · 1日3回"], ["Native Korean Voice Feedback", 5], ["自由質問（ネイティブの回答）", 3]]
  });
  extend(I18N.zh, {
    customAskTitle: "向母语者提问",
    customAskBody: "写下你的情境，或你想了解这个句子的哪一点。韩语母语老师（韩国国籍，在韩国生活 30 年以上）会阅读并回复，必要时附上修改后的句子。",
    customAskNeedSentence: "请先输入句子，再提问。",
    customAskQLbl: "你的情境或问题",
    customAskQPh: "例如：我在跟上司聊周末的事。这样说会不会太随便？",
    customAskBtn: function (n) { return "提问 · " + n + " 点"; },
    customAskNeedQ: "请先写下情境或问题。",
    customAskSent: "已发送！回答会出现在 My page → 母语者反馈。",
    customAskWhere: "可以在 My page → 母语者反馈 查看回答。",
    customAskConsent: "发送即表示你同意保存你的句子、问题和邮箱，供老师回答。请不要写个人信息。",
    usageCustom: "母语者回答（自定义问题）",
    customAnswered: "已回答", customTag: "自定义问题", voiceTag: "语音反馈",
    customYourQ: "你的问题", customFixedLbl: "老师修改后的句子",
    customWaitingNote: "韩语母语老师会阅读你的问题，并在这里回答。",
    nativeLead: "你发给韩语母语者的录音和自定义问题，以及他们的回复。回复通常在 12 小时内（工作日）送达。",
    nativeEmpty: "还没有母语者反馈。可以在 Voice Feedback 里请人听录音，或在 Check 点 Custom 提问。",
    costRows: [["句子检查", "免费 · 每天 5 次，之后 1 点"], ["AI Voice Check", "免费 · 每天 3 次"], ["Native Korean Voice Feedback", 5], ["自定义问题（母语者回答）", 3]]
  });
  I18N.en.nuanceChips.custom = ["Custom · Ask a native", ""];
  I18N.ja.nuanceChips.custom = ["Custom · ネイティブに質問", ""];
  I18N.zh.nuanceChips.custom = ["Custom · 向母语者提问", ""];

  /* Privacy page #privacy (2026-12-01). Draft written for the site owner to check; not legal advice. */
  extend(I18N.en, {
    footPrivacy: "Privacy",
    privacyLink: "Privacy policy",
    footer: "Nuance Korean is a small site run by one Korean tutor. Login and credits are a demo. Korean stays Korean; explanations follow your language.",
    privacy: {
      eyebrow: "Privacy",
      title: "What we keep, and why",
      lead: "Nuance Korean is run by one Korean tutor and operated by 나메요가, a sole proprietorship in the Republic of Korea. We keep only what we need to check your Korean and answer you. We don't show ads, sell data or use tracking cookies.",
      updated: "Last updated: December 24, 2026",
      sections: [
        { h: "1. Sentence Check", p: ["When you press Check, we save the sentence, the tone and nuance you chose, our answer, your explanation language and the time. We don't save your name or email."],
          li: ["Why: a native Korean teacher reviews the answers and fixes the checker.", "Sentences that many people check may appear in Trending Question, without who wrote them.", "Please don't type names, phone numbers, addresses or other personal information into a sentence."] },
        { h: "2. Reports", p: ["You need to log in to send a report. “Report a problem” on a Check result sends the sentence, our answer, your comment and your account email.", "More › Report sends your message, the page you were on, your device type (system, browser, screen width), any screenshots or videos you attach and your account email.", "When we answer a report, a question for a native speaker or a refund, we email the answer to your account email from support@nuancekorean.com. These emails are only about what you sent us.", "“Notify me” on the Pricing page sends the email you type and the pack you chose. We use it only to email you once when buying credits opens."] },
        { h: "3. Questions for a native speaker", p: ["When you ask a native speaker (voice feedback or a custom question), we save your recording or question, the sentence, your note, the tone you chose, your language and your email. The tutor uses them only to answer you."] },
        { h: "4. Your account", p: ["If you log in (with Google or an email code), we keep your email address, your credits and their history, today's free uses, and your native-speaker requests on our account server (Supabase). If you log in with Google, Google also sends your basic profile (name and profile picture), and it is stored with your account; we don't show it or use it. We never receive your Google password or contacts.", "Your history and saved notes are kept on the same account server, so you can see them on any device where you log in. Your settings, notifications and your own recordings stay only in this browser on this device. Clearing your browser's site data deletes them."] },
        { h: "5. Where it is stored and who sees it", p: ["Sentences, reports and recordings we receive are stored in the site owner's Google account (Google Sheets and Google Drive). Account data is stored in Supabase (server in Seoul). Only the site owner can open them. We don't share them with anyone else.", "Payments for credits are handled by PayPal. PayPal collects your name, email, billing details and card or bank details under its own privacy statement. As the seller we can see your name, PayPal email, country, the amount and an order number in PayPal; on our server we save only the country, the pack, the amount, the fee and the order number with your account. We use the country to check whether we can sell there. We never see your card number."],
          li: ["The site is hosted on GitHub Pages, and fonts come from Google Fonts. Like any website, these services may see your IP address when your browser loads the page.", "There are no ads, no analytics and no tracking cookies. Your browser keeps a random number for this site that is used only to stop spam (too many sends in a short time); it is not saved with your sentences."] },
        { h: "6. How long we keep it", p: ["We keep checked sentences, reports and requests while the service runs, to improve the checker. You can ask us to delete them at any time.", "Purchase and refund records are kept for up to 7 years, because tax law requires it, even if you delete your account."] },
        { h: "7. Your choices", li: ["Ask us to see or delete what you sent: email support@nuancekorean.com (or use More › Report) and tell us the sentence or request and the email you used.", "Delete your account: My page › Account › Settings › Delete account. Delete what is kept in your browser: clear this site's data.", "If you are under 14, please use the site with a parent or guardian."] },
        { h: "8. Changes", p: ["If we change how we use your information, we will update this page and the date above."] }
      ]
    }
  });
  extend(I18N.ja, {
    footPrivacy: "プライバシー",
    privacyLink: "プライバシーポリシー",
    footer: "Nuance Korean は韓国語講師1人が運営する小さなサイトです。ログインとクレジットはデモです。韓国語は韓国語のまま、説明はあなたの言語で表示されます。",
    privacy: {
      eyebrow: "プライバシー",
      title: "保存する情報とその理由",
      lead: "Nuance Korean は韓国語講師1人が運営しています（運営者：大韓民国の個人事業者「나메요가」）。韓国語のチェックと返信に必要なものだけを保存します。広告、データの販売、追跡クッキーはありません。",
      updated: "最終更新：2026年12月24日",
      sections: [
        { h: "1. 文のチェック", p: ["「チェックする」を押すと、文、選んだ口調とニュアンス、サイトの答え、説明の言語、時刻を保存します。名前やメールアドレスは保存しません。"],
          li: ["理由：韓国語ネイティブの講師が答えを確認し、判定を改善するためです。", "多くの人がチェックした文は、書いた人がわからない形で Trending Question に表示されることがあります。", "文の中に名前、電話番号、住所などの個人情報を書かないでください。"] },
        { h: "2. 報告", p: ["報告を送るにはログインが必要です。Check 結果の「Report a problem」は、文、サイトの答え、あなたのコメント、アカウントのメールアドレスを送ります。", "More › Report は、メッセージ、開いていたページ、端末の種類（OS・ブラウザ・画面幅）、添付したスクリーンショットや動画、アカウントのメールアドレスを送ります。", "報告、ネイティブへの質問、返金に答えたときは、support@nuancekorean.com からアカウントのメールアドレスに答えをお送りします。送ってくださった内容についてのメールだけです。", "Pricing ページの「Notify me」は、入力したメールアドレスと選んだパックを送ります。クレジットの購入が始まったときに一度お知らせするためだけに使います。"] },
        { h: "3. ネイティブへの質問", p: ["ネイティブに質問すると（音声フィードバック・自由質問）、録音または質問、文、メモ、選んだ口調、言語、メールアドレスを保存します。講師はあなたへの返信にだけ使います。"] },
        { h: "4. アカウント", p: ["ログインすると（Google またはメールのコード）、メールアドレス、クレジットとその履歴、今日の無料回数、ネイティブへの依頼をアカウント用サーバー（Supabase）に保存します。Google でログインした場合は、基本プロフィール（名前とプロフィール写真）も Google から送られ、アカウントと一緒に保存されますが、表示や利用はしません。Google のパスワードや連絡先は受け取りません。", "履歴と保存したノートも同じアカウント用サーバーに保存されるので、ログインすればどの端末でも見られます。設定、通知、自分の録音はこの端末のブラウザにだけ保存され、ブラウザのサイトデータを消すと削除されます。"] },
        { h: "5. 保存場所と見られる人", p: ["受け取った文、報告、録音はサイト運営者の Google アカウント（Google スプレッドシート・Google ドライブ）に、アカウント情報は Supabase（ソウルのサーバー）に保存されます。開けるのはサイト運営者だけで、ほかの人とは共有しません。", "クレジットのお支払いは PayPal が処理します。名前・メール・請求先・カードや銀行の情報は、PayPal が自社のプライバシーステートメントにもとづいて収集します。販売者として、私たちは PayPal の画面で名前・PayPal のメール・国・金額・注文番号を見ることができます。私たちのサーバーに保存するのは、アカウントに紐づく国・パック・金額・手数料・注文番号だけです。国は、その国で販売できるかを確認するために使います。カード番号を見ることはありません。"],
          li: ["サイトは GitHub Pages で公開し、フォントは Google Fonts から読み込みます。一般的なウェブサイトと同じく、ページを読み込むときにこれらのサービスが IP アドレスを見ることがあります。", "広告、アクセス解析、追跡クッキーはありません。スパム（短時間に大量の送信）を防ぐためだけに、ブラウザにこのサイト用のランダムな番号を保存します。この番号は文と一緒には保存しません。"] },
        { h: "6. 保存期間", p: ["チェックした文、報告、依頼は、判定を改善するためにサービスの運営中は保存します。いつでも削除を依頼できます。", "購入と返金の記録は、税法上必要なため、アカウントを削除しても最長7年間保存します。"] },
        { h: "7. あなたができること", li: ["送った内容の確認・削除：support@nuancekorean.com にメールするか More › Report から、文や依頼の内容と使ったメールアドレスを書いて送ってください。", "アカウントの削除：My page › アカウント › 設定 › アカウント削除。ブラウザに保存された内容の削除：このサイトのデータを消去。", "14歳未満の方は、保護者と一緒に利用してください。"] },
        { h: "8. 変更", p: ["情報の使い方を変えるときは、このページと上の日付を更新します。"] }
      ]
    }
  });
  extend(I18N.zh, {
    footPrivacy: "隐私",
    privacyLink: "隐私政策",
    footer: "Nuance Korean 是由一位韩语老师运营的小型网站。登录和点数是演示功能。韩语保持韩语原样，说明使用你的语言。",
    privacy: {
      eyebrow: "隐私",
      title: "我们保存什么，以及原因",
      lead: "Nuance Korean 由一位韩语老师运营（运营者：大韩民国个体经营者“나메요가”）。我们只保存检查你的韩语和回复你所需要的内容。没有广告，不出售数据，也不使用追踪 Cookie。",
      updated: "最后更新：2026年12月24日",
      sections: [
        { h: "1. 句子检查", p: ["按下“检查”时，我们会保存句子、你选择的语气和语感、网站的答案、说明语言和时间。不保存你的姓名或邮箱。"],
          li: ["原因：韩语母语老师会审核答案并改进检查规则。", "很多人检查过的句子可能会出现在 Trending Question 中，但不会显示是谁写的。", "请不要在句子里写姓名、电话、地址等个人信息。"] },
        { h: "2. 反馈问题", p: ["发送反馈需要先登录。检查结果中的“Report a problem”会发送句子、网站的答案、你的说明和账号邮箱。", "More › Report 会发送你的说明、当时所在的页面、设备类型（系统、浏览器、屏幕宽度）、你附上的截图或视频以及账号邮箱。", "我们回复你的反馈、母语者问题或退款时，会从 support@nuancekorean.com 把回复发送到你的账号邮箱。这些邮件只和你发给我们的内容有关。", "Pricing 页面的“Notify me”会发送你填写的邮箱和选择的点数包，只用于在开放购买时通知你一次。"] },
        { h: "3. 向母语者提问", p: ["向母语者提问（语音反馈或自定义问题）时，我们会保存你的录音或问题、句子、备注、所选语气、语言和邮箱。老师只用它们来回复你。"] },
        { h: "4. 你的账号", p: ["登录后（Google 或邮箱登录码），我们会在账号服务器（Supabase）上保存你的邮箱、点数及其记录、当天的免费次数和向母语者的请求。使用 Google 登录时，Google 还会发送你的基本资料（姓名和头像），并与账号一起保存，但我们不会显示或使用。我们不会获取你的 Google 密码或联系人。", "记录和保存的笔记也保存在同一个账号服务器上，登录后在任何设备上都能看到。设置、通知和你自己的录音只保存在这台设备的浏览器中，清除浏览器的网站数据就会删除。"] },
        { h: "5. 保存位置和可查看的人", p: ["收到的句子、反馈和录音保存在网站运营者的 Google 账户（Google 表格和 Google 云端硬盘）中，账号信息保存在 Supabase（首尔的服务器）。只有网站运营者可以打开，不会分享给其他人。", "点数付款由 PayPal 处理。你的姓名、邮箱、账单信息以及银行卡或银行账户信息由 PayPal 按其隐私声明收集。作为卖家，我们可以在 PayPal 中看到你的姓名、PayPal 邮箱、国家或地区、金额和订单号；我们的服务器只随你的账号保存国家或地区、点数包、金额、手续费和订单号。国家或地区用于确认我们能否在当地销售。我们看不到你的卡号。"],
          li: ["网站托管在 GitHub Pages，字体来自 Google Fonts。和所有网站一样，浏览器加载页面时，这些服务可能会看到你的 IP 地址。", "没有广告、没有访问统计，也没有追踪 Cookie。浏览器会为本网站保存一个随机编号，只用于防止垃圾请求（短时间内大量发送），不会和你的句子一起保存。"] },
        { h: "6. 保存多久", p: ["为了改进检查规则，检查过的句子、反馈和请求会在服务运营期间保存。你可以随时要求删除。", "购买和退款记录因税法要求最多保存 7 年，即使你删除账号也是如此。"] },
        { h: "7. 你可以做的事", li: ["查看或删除你发送的内容：发邮件到 support@nuancekorean.com（或使用 More › Report），告诉我们句子或请求内容以及使用的邮箱。", "删除账号：My page › 账号 › 设置 › 删除账号。删除浏览器里保存的内容：清除本网站的数据。", "未满 14 岁的用户请在家长或监护人陪同下使用。"] },
        { h: "8. 变更", p: ["如果我们改变信息的使用方式，会更新本页面和上面的日期。"] }
      ]
    }
  });

  /* Real accounts (Supabase, 2026-12-01): Google or an email login link. */
  extend(I18N.en, {
    authLoginTitle: "Log in", authSignupTitle: "Create your account",
    authLead: "Use Google, or get a one-time login link by email. No password needed.",
    authGoogle: "Continue with Google", authOr: "or with your email", authEmailBtn: "Email me a login link",
    authNoteReal: "New here? Your account is made the first time you log in, with 20 free credits. We never see your Google password.",
    authUnavailable: "Login isn't available right now. Please reload the page and try again.",
    authGoing: "Opening Google…", authFailed: "Login didn't work. Please try again.",
    authTooMany: "Too many login emails were sent just now. Please wait a few minutes, or use Google.",
    authLinkSent: function (e) { return "Check your inbox: we sent a login link to " + e + ". Open it on this device and browser."; },
    chargeFailed: "Something went wrong with your credits. We reloaded your balance; please try again.",
    buySoon: "Coming soon", purchaseAdmin: "Added by Nuance Korean",
    setDeleteNoteReal: "This permanently deletes your account, credits and requests on our server. It can't be undone.",
    deleteConfirm: "Delete your account permanently? Your credits and requests will be gone. This can't be undone.",
    deletedReal: "Your account was deleted."
  });
  extend(I18N.ja, {
    authLoginTitle: "ログイン", authSignupTitle: "アカウント作成",
    authLead: "Google で続けるか、メールで1回限りのログインリンクを受け取ってください。パスワードは不要です。",
    authGoogle: "Google で続ける", authOr: "またはメールで", authEmailBtn: "ログインリンクをメールで受け取る",
    authNoteReal: "初めての方は、最初のログイン時にアカウントが作られ、無料クレジット20がもらえます。Google のパスワードがこちらに伝わることはありません。",
    authUnavailable: "今はログインできません。ページを再読み込みしてもう一度お試しください。",
    authGoing: "Google を開いています…", authFailed: "ログインできませんでした。もう一度お試しください。",
    authTooMany: "ログインメールの送信が多すぎます。数分待つか、Google をお使いください。",
    authLinkSent: function (e) { return "メールを確認してください：" + e + " にログインリンクを送りました。この端末・このブラウザで開いてください。"; },
    chargeFailed: "クレジットの処理で問題が起きました。残高を読み込み直しました。もう一度お試しください。",
    buySoon: "準備中", purchaseAdmin: "Nuance Korean からの付与",
    setDeleteNoteReal: "サーバー上のアカウント、クレジット、依頼が完全に削除されます。元に戻せません。",
    deleteConfirm: "アカウントを完全に削除しますか？クレジットと依頼も消え、元に戻せません。",
    deletedReal: "アカウントを削除しました。"
  });
  extend(I18N.zh, {
    authLoginTitle: "登录", authSignupTitle: "创建账号",
    authLead: "使用 Google，或通过邮箱获取一次性登录链接。不需要密码。",
    authGoogle: "使用 Google 继续", authOr: "或使用邮箱", authEmailBtn: "把登录链接发到我的邮箱",
    authNoteReal: "第一次登录时会自动创建账号，并赠送 20 点免费点数。我们不会获取你的 Google 密码。",
    authUnavailable: "现在无法登录。请刷新页面后再试。",
    authGoing: "正在打开 Google…", authFailed: "登录失败，请再试一次。",
    authTooMany: "刚才发送的登录邮件太多。请等几分钟，或使用 Google 登录。",
    authLinkSent: function (e) { return "请查看邮箱：登录链接已发送到 " + e + "。请在这台设备的这个浏览器中打开。"; },
    chargeFailed: "点数处理出现问题。已重新读取余额，请再试一次。",
    buySoon: "即将推出", purchaseAdmin: "Nuance Korean 赠送",
    setDeleteNoteReal: "这会永久删除服务器上的账号、点数和请求，无法恢复。",
    deleteConfirm: "确定永久删除账号吗？点数和请求都会消失，无法恢复。",
    deletedReal: "账号已删除。"
  });

  /* Checking needs an account (2026-12-01). */
  extend(I18N.en, {
    loginToCheck: "Please log in to check. It's free: 5 sentence checks and 3 voice checks every day.",
    checkLoginFirst: function (max) { return "Log in to check · " + max + " free checks every day"; },
    aiLoginFirst: "Log in to use 3 free voice checks a day. (Logging in reloads the page, so record after you log in.)"
  });
  extend(I18N.ja, {
    loginToCheck: "チェックするにはログインしてください。無料で、毎日 文のチェック5回・音声チェック3回が使えます。",
    checkLoginFirst: function (max) { return "ログインするとチェックできます · 毎日 " + max + " 回無料"; },
    aiLoginFirst: "ログインすると毎日3回まで無料で音声チェックできます。（ログインでページが再読み込みされるので、録音はログイン後にしてください）"
  });
  extend(I18N.zh, {
    loginToCheck: "请先登录再检查。免费：每天可检查句子 5 次、语音 3 次。",
    checkLoginFirst: function (max) { return "登录后即可检查 · 每天免费 " + max + " 次"; },
    aiLoginFirst: "登录后每天可免费检查语音 3 次。（登录会刷新页面，请登录后再录音）"
  });

  /* Terms of service #terms and Refund policy #refund (2026-12-02). Drafts for the site owner to check; not legal advice.
     Owner's choices: refund unused credits within 14 days, credits never expire, contact = More › Report only,
     operator = "Nuance Korean (individual operator)". The 72-hour "no native answer" refund window is a draft choice. */
  extend(I18N.en, {
    footTerms: "Terms of service",
    footRefund: "Refund policy",
    termsLink: "Terms of service",
    refundLink: "Refund policy",
    footer: "Nuance Korean is a small site run by one Korean tutor. Korean stays Korean; explanations follow your language.",
    terms: {
      eyebrow: "Terms",
      title: "Terms of service",
      lead: "These terms explain how Nuance Korean works and what we both agree to when you use it. We tried to keep them short and plain.",
      updated: "Last updated: January 1, 2027",
      sections: [
        { h: "1. Who runs this site", p: ["Nuance Korean (nuancekorean.com) is operated by 나메요가, a sole proprietorship in the Republic of Korea run by one Korean tutor (“we”). By using the site you agree to these terms and to our Privacy policy."] },
        { h: "2. What the service is", p: ["Nuance Korean checks Korean particles (조사), endings (어미) and common spelling mistakes, explains the nuance, and lets you ask a native Korean speaker for feedback."],
          li: ["The sentence checker is rule-based. It can be wrong or miss mistakes, so please use it as a study aid, not as a final answer.", "Answers marked ✅ Native Confirmed or ✅ Native reviewed were checked by a native speaker. Other answers were not.", "Native answers are written by a person. We aim to answer within 12 hours on weekdays, but this is a goal, not a promise."] },
        { h: "3. Your account", p: ["You can log in with Google or with a one-time code we email you (the same email also has a login link). Keep access to your email account safe; anyone who can open your email can log in. You can delete your account at any time in My page › Account › Settings."] },
        { h: "4. Free uses and credits", li: ["Every day you get 5 free sentence checks and 3 free Speak out loud practices. They reset at midnight Korea time (KST).", "New accounts get 20 welcome credits.", "After the free checks, a sentence check costs 1 credit. After the 3 free Speak out loud practices, each one costs 1 credit. A native voice feedback request costs 30 credits, and a custom question to a native speaker costs 15 credits.", "Credits do not expire.", "Credits have no cash value. They can't be exchanged for money (except as described in the Refund policy), sold or moved to another account."] },
        { h: "5. Buying credits", p: ["Credit packs are sold by us, Nuance Korean, and paid through PayPal. PayPal handles the payment under its own terms. We never see your card number."], li: ["Prices are in US dollars, and we don't add anything at checkout. PayPal or your bank may charge its own currency conversion fee.", "We can sell credits only in some countries. The list is shown when you buy, and we go by the country of your PayPal account. If we can't sell there, the payment is not taken. The list can change, but credits you already bought stay yours.", "You must be an adult where you live to buy credits. If you are younger, a parent or guardian must buy them for you.", "Each pack is a one-time purchase. There are no subscriptions, and nothing renews.", "Credits are added to your account right after payment."] },
        { h: "6. Fair use", p: ["Please don't:"], li: ["send other people's personal information, or anything illegal, hateful or harmful,", "flood the site with automatic or repeated requests, or try to get around the daily limits,", "copy the grammar cards or the site's content in bulk, or try to break or attack the site."] },
        { h: "", p: ["We may limit, pause or close an account that breaks these rules. If we close an account for no fault of yours, we will refund unused paid credits."] },
        { h: "7. What you send us", p: ["You keep the rights to your sentences and recordings. You allow us to store and use them to answer you and to run the service. Sentences may also be used, without your name or email, to improve the checker and to show common mistakes in Trending Question. Please don't put personal details in the sentences you check."] },
        { h: "8. Our content", p: ["The grammar cards, explanations and site design belong to Nuance Korean. You may use them for your own study and quote small parts with a link."] },
        { h: "9. Limits of responsibility", p: ["We work hard to keep the site correct and running, but it is provided “as is”, and it may sometimes be down or make mistakes. As far as the law allows, we are not responsible for losses caused by relying on an answer. Nothing in these terms takes away rights you have under consumer law where you live."] },
        { h: "10. Changes and law", p: ["We may update these terms. If a change matters, we will show a notice on the site before it takes effect. These terms are governed by the laws of the Republic of Korea, without taking away the consumer protections of the country where you live."] },
        { h: "11. Contact", p: ["Questions about these terms or the service: email support@nuancekorean.com. We reply within 3 business days. You can also use More › Report on the site."] }
      ]
    },
    refund: {
      eyebrow: "Refunds",
      title: "Refund policy",
      lead: "Nuance Korean sells credit packs only. There are no subscriptions, so nothing renews or charges you again.",
      updated: "Last updated: December 24, 2026",
      sections: [
        { h: "1. Unused credits within 14 days", p: ["Within 14 days of buying a credit pack, you can get a refund for the paid credits from that pack you haven't used. Each unused paid credit is refunded at the price you paid for it (for example, $0.10 each for 100 credits at $10).", "Bonus credits that come with a bigger pack are not refunded. Inside a pack, the bonus is counted as used last, and when you refund a pack its leftover bonus credits are removed too.", "Welcome credits and free daily checks are used first, so they don't reduce your refund."] },
        { h: "2. After 14 days", p: ["After 14 days, bought credits are not refunded, except in the cases in section 3. Credits never expire, so you can keep using them."] },
        { h: "3. When we always fix it", li: ["You were charged twice, or charged but didn't get the credits: we refund the extra payment or add the credits.", "Credits were taken because of a site error: we return the credits.", "A native speaker didn't answer your voice request or custom question within 72 hours: the credits for that request come back to your balance automatically, and we tell you on the site and by email."] },
        { h: "4. Not refundable", li: ["Bonus credits that came with a pack.", "Welcome credits and free daily checks (they were free).", "Credits already used for checks or for native answers that were delivered."] },
        { h: "5. How to ask", p: ["Go to My page › Account › Credits. The Refund box shows how much you can get back now. Press Request refund and confirm; you don't need to write anything. Those credits leave your balance right away. The money goes back through PayPal to the way you paid, usually right away, also for a partly used pack. If the automatic refund doesn't go through, we send it by hand within about 3 business days. You'll get a notification when it's sent; the time it takes to appear depends on PayPal and your bank.", "If you get a refund some other way (for example after emailing us), the credits from that pack that are still in your balance are removed.", "For anything else (for example a double charge), email support@nuancekorean.com or use More › Report.", "Please ask us before opening a dispute with PayPal or your bank. If you open a dispute or chargeback, the credits from that pack are removed, and buying and refunds are paused on your account until it is closed."] },
        { h: "6. Deleting your account", p: ["Deleting your account also deletes your remaining credits. If you want a refund, please ask for it before you delete the account."] },
        { h: "7. Your rights", p: ["This policy doesn't take away any refund rights you have under the consumer law of the country where you live."] }
      ]
    }
  });
  extend(I18N.ja, {
    footTerms: "利用規約",
    footRefund: "返金ポリシー",
    termsLink: "利用規約",
    refundLink: "返金ポリシー",
    footer: "Nuance Korean は韓国語講師1人が運営する小さなサイトです。韓国語は韓国語のまま、説明はあなたの言語で表示されます。",
    terms: {
      eyebrow: "規約",
      title: "利用規約",
      lead: "Nuance Korean の仕組みと、ご利用にあたってお互いに約束することをまとめました。できるだけ短く、わかりやすく書いています。",
      note: "この日本語版は参考訳です。内容に違いがある場合は英語版が優先されます。",
      updated: "最終更新：2027年1月1日",
      sections: [
        { h: "1. 運営者", p: ["Nuance Korean（nuancekorean.com）は、韓国語講師1人が運営する大韓民国の個人事業者「나메요가」が運営しています（以下「私たち」）。サイトを利用すると、この規約とプライバシーポリシーに同意したことになります。"] },
        { h: "2. サービス内容", p: ["Nuance Korean は韓国語の助詞（조사）、語尾（어미）、よくあるつづりの間違いをチェックし、ニュアンスを説明し、韓国語ネイティブにフィードバックを頼めるサービスです。"],
          li: ["文のチェックはルールにもとづく判定です。間違えたり、ミスを見落としたりすることがあるので、最終的な答えではなく学習の手助けとして使ってください。", "✅ Native Confirmed・✅ Native reviewed の表示がある答えはネイティブが確認したものです。それ以外は確認されていません。", "ネイティブの回答は人が書きます。平日は12時間以内の回答を目指していますが、目標であり保証ではありません。"] },
        { h: "3. アカウント", p: ["Google、またはメールで届く1回限りのコード（同じメールのリンクも使えます）でログインできます。メールアカウントは安全に管理してください。メールを開ける人は誰でもログインできます。アカウントはMy page › アカウント › 設定からいつでも削除できます。"] },
        { h: "4. 無料回数とクレジット", li: ["毎日、文のチェック5回と Speak out loud（音読練習）3回が無料です。韓国時間（KST）の0時にリセットされます。", "新しいアカウントにはウェルカムクレジットが20付きます。", "無料回数のあとは、文のチェック1回 = 1クレジット、Speak out loud は無料3回のあと1回 = 1クレジット。ネイティブ音声フィードバックは30クレジット、ネイティブへの自由質問は15クレジットです。", "クレジットに有効期限はありません。", "クレジットに現金価値はありません。お金への交換（返金ポリシーに書いた場合を除く）、販売、他のアカウントへの移動はできません。"] },
        { h: "5. クレジットの購入", p: ["クレジットパックは私たち Nuance Korean が販売し、お支払いは PayPal で行います。決済には PayPal の規約が適用されます。私たちがカード番号を見ることはありません。"], li: ["価格は米ドルで、決済時に私たちが追加で請求するものはありません。PayPal や銀行の通貨換算手数料がかかることがあります。", "クレジットを販売できるのは一部の国だけです。対象の国は購入時に表示され、PayPal アカウントの国で判断します。販売できない国の場合、代金は請求されません。対象の国は変わることがありますが、すでに購入したクレジットはそのまま使えます。", "クレジットを購入できるのは、お住まいの国で成年の方です。未成年の方は保護者が購入してください。", "各パックは1回限りの購入です。サブスクリプションはなく、自動更新もありません。", "クレジットは支払い後すぐにアカウントに追加されます。"] },
        { h: "6. 公正な利用", p: ["次のことはしないでください："], li: ["他人の個人情報、違法・差別的・有害な内容を送ること", "自動・繰り返しのリクエストでサイトに負荷をかけること、1日の上限を回避しようとすること", "文法カードやサイトの内容を大量にコピーすること、サイトを壊したり攻撃したりすること"] },
        { h: "", p: ["ルールに反するアカウントは制限・一時停止・閉鎖することがあります。あなたに落ち度がないのにアカウントを閉じる場合は、未使用の有料クレジットを返金します。"] },
        { h: "7. 送っていただく内容", p: ["あなたの文や録音の権利はあなたのものです。回答とサービス運営のために保存・利用することを許可していただきます。文は名前やメールなしで、チェッカーの改善や Trending Question のよくある間違いの表示に使うことがあります。チェックする文に個人情報を入れないでください。"] },
        { h: "8. 私たちのコンテンツ", p: ["文法カード、説明、サイトのデザインは Nuance Korean のものです。自分の学習に使うこと、リンク付きで一部を引用することは自由です。"] },
        { h: "9. 責任の範囲", p: ["正確で安定したサイトを目指していますが、サイトは「現状のまま」提供され、止まったり間違えたりすることがあります。法律で認められる範囲で、答えを信頼したことによる損失について責任を負いません。この規約は、お住まいの国の消費者法上の権利を奪うものではありません。"] },
        { h: "10. 変更と準拠法", p: ["この規約は更新することがあります。重要な変更は、効力が生じる前にサイトでお知らせします。この規約は大韓民国の法律に準拠しますが、お住まいの国の消費者保護を奪うものではありません。"] },
        { h: "11. お問い合わせ", p: ["規約やサービスについての質問は support@nuancekorean.com までメールしてください。3営業日以内に返信します。サイトの More › Report からも送れます。"] }
      ]
    },
    refund: {
      eyebrow: "返金",
      title: "返金ポリシー",
      lead: "Nuance Korean が販売するのはクレジットパックだけです。サブスクリプションはないので、自動更新や再請求はありません。",
      note: "この日本語版は参考訳です。内容に違いがある場合は英語版が優先されます。",
      updated: "最終更新：2026年12月24日",
      sections: [
        { h: "1. 14日以内の未使用クレジット", p: ["クレジットパックの購入から14日以内なら、そのパックのうち使っていない有料クレジットを返金できます。未使用の有料クレジットは、購入時の単価で返金します（例：100クレジットを$10で購入した場合、1つにつき$0.10）。", "大きいパックに付くボーナスクレジットは返金されません。パックの中ではボーナスが最後に使われるものとして計算し、パックを返金すると残っているボーナスも消えます。", "ウェルカムクレジットと毎日の無料回数が先に使われるので、返金額は減りません。"] },
        { h: "2. 14日を過ぎたら", p: ["14日を過ぎた購入クレジットは、第3条の場合を除き返金されません。クレジットに有効期限はないので、そのまま使い続けられます。"] },
        { h: "3. 必ず対応する場合", li: ["二重に請求された、または支払ったのにクレジットが届かない：余分な支払いを返金するか、クレジットを追加します。", "サイトのエラーでクレジットが引かれた：クレジットを戻します。", "音声リクエストや自由質問に72時間以内にネイティブが答えなかった：そのクレジットは自動で残高に戻り、サイトの通知とメールでお知らせします。"] },
        { h: "4. 返金できないもの", li: ["パックに付いたボーナスクレジット", "ウェルカムクレジットと毎日の無料回数（無料のため）", "チェックや、回答が届いたネイティブ回答にすでに使ったクレジット"] },
        { h: "5. 申し込み方法", p: ["My page › アカウント › クレジットと支払い の「返金」ボックスに、今返金できる金額が表示されます。「返金を申し込む」を押して確認するだけで、何も書く必要はありません。そのクレジットはすぐに残高から差し引かれます。返金は PayPal を通して元の支払い方法に、通常はすぐに送られます。一部使ったパックも同じです。自動で返金できなかった場合は、約3営業日以内に手作業で返金します。送金したら通知でお知らせします。反映までの時間は PayPal や銀行によって異なります。", "ほかの方法で返金を受けた場合（例：メールでご連絡いただいた場合）、そのパックのクレジットのうち残高に残っている分は差し引かれます。", "それ以外（二重請求など）は support@nuancekorean.com へのメールか More › Report でお知らせください。", "PayPal やカード会社に異議を申し立てる前に、まず私たちにご相談ください。異議申し立て（チャージバック）をした場合、そのパックのクレジットは差し引かれ、解決するまでアカウントでの購入と返金を停止します。"] },
        { h: "6. アカウント削除", p: ["アカウントを削除すると、残りのクレジットも消えます。返金を希望する場合は、削除する前に申し込んでください。"] },
        { h: "7. あなたの権利", p: ["このポリシーは、お住まいの国の消費者法による返金の権利を奪うものではありません。"] }
      ]
    }
  });
  extend(I18N.zh, {
    footTerms: "服务条款",
    footRefund: "退款政策",
    termsLink: "服务条款",
    refundLink: "退款政策",
    footer: "Nuance Korean 是由一位韩语老师运营的小型网站。韩语保持韩语原样，说明使用你的语言。",
    terms: {
      eyebrow: "条款",
      title: "服务条款",
      lead: "这些条款说明 Nuance Korean 如何运作，以及你使用时我们双方的约定。我们尽量写得简短易懂。",
      note: "本中文版仅供参考。如内容有出入，以英文版为准。",
      updated: "最后更新：2027年1月1日",
      sections: [
        { h: "1. 运营者", p: ["Nuance Korean（nuancekorean.com）由大韩民国个体经营者“나메요가”运营，经营者是一位韩语老师（以下称“我们”）。使用本网站即表示你同意本条款和隐私政策。"] },
        { h: "2. 服务内容", p: ["Nuance Korean 检查韩语助词（조사）、词尾（어미）和常见拼写错误，说明语气差别，并让你向韩语母语者请求反馈。"],
          li: ["句子检查基于规则，可能出错或漏掉错误。请把它当作学习辅助，而不是最终答案。", "标有 ✅ Native Confirmed 或 ✅ Native reviewed 的答案经过母语者确认，其他答案没有。", "母语者的回答由人撰写。我们争取在工作日 12 小时内回答，但这是目标而不是保证。"] },
        { h: "3. 账号", p: ["你可以用 Google 或邮件中的一次性登录码登录（也可以使用同一封邮件中的链接）。请保管好你的邮箱，能打开你邮箱的人都能登录。你可以随时在 My page › 账号 › 设置 中删除账号。"] },
        { h: "4. 免费次数和点数", li: ["每天可免费检查句子 5 次、Speak out loud（朗读练习）3 次，在韩国时间（KST）午夜重置。", "新账号赠送 20 点欢迎点数。", "免费次数用完后，句子检查每次 1 点，Speak out loud 免费 3 次之后每次 1 点。母语者语音反馈 30 点，向母语者提自定义问题 15 点。", "点数没有有效期。", "点数没有现金价值，不能兑换成钱（退款政策所述情况除外）、出售或转到其他账号。"] },
        { h: "5. 购买点数", p: ["点数包由我们 Nuance Korean 销售，通过 PayPal 付款。付款适用 PayPal 的条款。我们看不到你的卡号。"], li: ["价格以美元计，结账时我们不会另外加收费用。PayPal 或你的银行可能会收取货币兑换费。", "我们只能在部分国家和地区销售点数。购买时会显示可购买的国家和地区，并以你的 PayPal 账户所在国家或地区为准。如果当地不能销售，我们不会收取款项。名单可能会变化，但已购买的点数仍归你使用。", "购买点数须在你所在国家已成年。未成年人请由父母或监护人购买。", "每个点数包都是一次性购买，没有订阅，不会自动续费。", "付款后点数会立即加入你的账号。"] },
        { h: "6. 合理使用", p: ["请不要："], li: ["发送他人的个人信息，或违法、仇恨、有害的内容；", "用自动或重复请求冲击网站，或试图绕过每日限制；", "大量复制语法卡片或网站内容，或试图破坏、攻击网站。"] },
        { h: "", p: ["违反这些规则的账号可能被限制、暂停或关闭。如果在你没有过错的情况下关闭账号，我们会退还未使用的付费点数。"] },
        { h: "7. 你发送的内容", p: ["你的句子和录音的权利归你所有。你允许我们为了回答你和运营服务而保存、使用它们。句子也可能在不带姓名和邮箱的情况下，用于改进检查器和在 Trending Question 中展示常见错误。请不要在检查的句子中写入个人信息。"] },
        { h: "8. 我们的内容", p: ["语法卡片、说明和网站设计归 Nuance Korean 所有。你可以用于自己的学习，并附上链接引用一小部分。"] },
        { h: "9. 责任范围", p: ["我们努力让网站准确、稳定，但网站按“现状”提供，有时可能无法访问或出错。在法律允许的范围内，我们不对因依赖答案造成的损失负责。本条款不会剥夺你所在国家消费者法赋予你的权利。"] },
        { h: "10. 变更与适用法律", p: ["我们可能更新本条款。重要变更会在生效前在网站上通知。本条款适用大韩民国法律，但不剥夺你所在国家的消费者保护。"] },
        { h: "11. 联系", p: ["关于本条款或服务的问题，请发邮件到 support@nuancekorean.com，我们会在 3 个工作日内回复。也可以使用网站的 More › Report。"] }
      ]
    },
    refund: {
      eyebrow: "退款",
      title: "退款政策",
      lead: "Nuance Korean 只销售点数包。没有订阅，所以不会自动续费或再次扣款。",
      note: "本中文版仅供参考。如内容有出入，以英文版为准。",
      updated: "最后更新：2026年12月24日",
      sections: [
        { h: "1. 14 天内未使用的点数", p: ["购买点数包后 14 天内，该点数包中未使用的付费点数可以退款。未使用的付费点数按购买时的单价退款（例如 100 点 $10，每点退 $0.10）。", "较大点数包附带的赠送点数不予退款。在一个点数包内，赠送点数视为最后使用；退款时该点数包剩余的赠送点数也会一并扣除。", "欢迎点数和每日免费次数会先被使用，所以不会减少你的退款。"] },
        { h: "2. 14 天之后", p: ["超过 14 天后，购买的点数不予退款，第 3 节的情况除外。点数没有有效期，可以继续使用。"] },
        { h: "3. 我们一定会处理的情况", li: ["重复扣款，或付款后没有收到点数：退还多付的款项或补上点数。", "因网站错误扣除了点数：退还点数。", "母语者没有在 72 小时内回答你的语音请求或自定义问题：该请求的点数会自动退回余额，并通过网站通知和邮件告诉你。"] },
        { h: "4. 不予退款", li: ["点数包附带的赠送点数。", "欢迎点数和每日免费次数（本来就是免费的）。", "已用于检查或已收到回答的母语者服务的点数。"] },
        { h: "5. 如何申请", p: ["打开 My page › 账号 › 点数与付款，退款框会显示你现在可以退回的金额。点击“申请退款”并确认即可，不需要填写任何内容。这些点数会立即从余额中扣除。退款通过 PayPal 退回原付款方式，通常会立即退还，用过一部分的点数包也一样。如果自动退款没有成功，我们会在约 3 个工作日内手动退款。退款完成后会通知你，到账时间取决于 PayPal 和你的银行。", "如果你通过其他方式获得退款（例如发邮件联系我们），该点数包仍在余额中的点数会被扣除。", "其他情况（例如重复扣款）请发邮件到 support@nuancekorean.com 或使用 More › Report。", "向 PayPal 或银行提出争议之前，请先联系我们。如果你发起争议（拒付），该点数包的点数会被扣除，并且在争议结束前暂停此账号的购买和退款。"] },
        { h: "6. 删除账号", p: ["删除账号也会删除剩余点数。如需退款，请在删除账号前申请。"] },
        { h: "7. 你的权利", p: ["本政策不会剥夺你所在国家消费者法赋予你的退款权利。"] }
      ]
    }
  });

  /* 2026-12-02 new prices (user decision): AI Voice Check 2 credits after the 3 free ones,
     native voice feedback 30 (2026-12-02 second change), custom question 15 (8 until 2026-12-30), packs $10 / $20 / $40 (PACKS above). */
  extend(I18N.en, {
    aiFreeDone: "You’ve used today’s 3 free AI checks. Each extra check is 2 credits, or wait until midnight Korea time (KST).",
    aiVoiceBody: "Record or upload your voice and get a quick check on whether your particles and endings sound natural. 3 checks a day are free, then 2 credits each.",
    aiFreeSub: "3 a day, then 2 credits",
    checkFreeSub: "5 a day, then 1 credit",
    upTitle: "Not enough credits for another check",
    upBody: "Nice practice! Your free checks come back at midnight Korea time (KST). To keep checking now (2 credits each), top up credits on the Pricing page.",
    costRows: [["Sentence check", "Free · 5 a day, then 1 credit"], ["AI Voice Check", "Free · 3 a day, then 2"], ["Native Korean Voice Feedback", 30], ["Custom question (native answer)", 15]],
    samplePayments: [["Starter pack · 100 credits", "$10.00"], ["Value pack · 220 credits", "$20.00"]]
  });
  extend(I18N.ja, {
    aiFreeDone: "今日の無料 AI チェック3回を使い切りました。追加は1回2クレジット、または韓国時間の0時までお待ちください。",
    aiVoiceBody: "声を録音またはアップロードすると、助詞や語尾が自然に聞こえるかをすぐにチェックします。1日3回まで無料、その後は1回2クレジットです。",
    aiFreeSub: "1日3回、その後2クレジット",
    checkFreeSub: "1日5回、その後1クレジット",
    upTitle: "チェックに必要なクレジットが足りません",
    upBody: "よく練習しましたね。無料チェックは韓国時間の0時に戻ります。今すぐ続ける（1回2クレジット）には Pricing ページでクレジットをチャージしてください。",
    costRows: [["文のチェック", "無料 · 1日5回、その後1クレジット"], ["AI Voice Check", "無料 · 1日3回、その後2"], ["Native Korean Voice Feedback", 30], ["自由質問（ネイティブの回答）", 15]],
    samplePayments: [["スターターパック · 100 クレジット", "$10.00"], ["お得パック · 220 クレジット", "$20.00"]]
  });
  extend(I18N.zh, {
    aiFreeDone: "今天的 3 次免费 AI 检查已用完。之后每次 2 点，或等到韩国时间午夜恢复。",
    aiVoiceBody: "录音或上传你的声音，快速检查助词和词尾听起来是否自然。每天前 3 次免费，之后每次 2 点。",
    aiFreeSub: "每天 3 次，之后 2 点",
    checkFreeSub: "每天 5 次，之后 1 点",
    upTitle: "点数不足，无法继续检查",
    upBody: "练得不错！免费检查会在韩国时间午夜恢复。想现在继续（每次 2 点），请在 Pricing 页面充值点数。",
    costRows: [["句子检查", "免费 · 每天 5 次，之后 1 点"], ["AI Voice Check", "免费 · 每天 3 次，之后 2"], ["Native Korean Voice Feedback", 30], ["自定义问题（母语者回答）", 15]],
    samplePayments: [["入门包 · 100 点", "$10.00"], ["超值包 · 220 点", "$20.00"]]
  });

  /* 2026-12-02 Pricing page = credit packs, no subscription (user chose "A") */
  extend(I18N.en, {
    pricingEyebrow: "Pricing",
    pricingTitle: "Pay as you go",
    pricingLead: "No subscription. Practice free every day, and buy credits only when you need more.",
    priceBadges: ["No subscription", "Credits never expire", "Unused paid credits refundable within 14 days"],
    freeTitle: "Free every day",
    freeItems: function (c, a) { return [c + " sentence checks", a + " AI voice checks", "All grammar cards", "20 welcome credits when you sign up"]; },
    freeNote: "Free checks come back at midnight Korea time (KST) and are always used before your credits.",
    freeCta: "Sign up free",
    packNames: ["Starter", "Value", "Pro"],
    packBonus: function (n) { return "+" + n + "% bonus"; },
    perCredit: function (x) { return x + " per credit"; },
    packUsesLbl: "Enough for any one of:",
    packUses: function (n) { return [n.check + " sentence checks", n.ai + " AI voice checks", n.voice + " native voice feedbacks", n.custom + " native answers to your questions"]; },
    buySoonNote: "Buying credits opens soon. Payments will be handled by PayPal; we never see your card number.",
    perCheck: "Free checks are used first. Grammar cards are always free.",
    faqTitle: "Questions",
    faq: [
      ["Is this a subscription?", "No. You pay once for a pack. Nothing renews and you are never charged again automatically."],
      ["Do credits expire?", "No. Credits stay in your account until you use them."],
      ["Which is used first, free checks or credits?", "Free checks. Credits are only used after today's free checks run out."],
      ["Can I get a refund?", "Yes. Within 14 days of buying, unused paid credits are refunded with one button in My page › Account › Credits. Bonus credits are not refunded. If a native speaker doesn't answer within 72 hours, those credits come back automatically. See the Refund policy."]
    ],
    classLine: "Teaching a class, or want 1:1 lessons?",
    classLessons: "See Lessons", classContact: "Contact us"
  });
  extend(I18N.ja, {
    pricingEyebrow: "料金",
    pricingTitle: "使った分だけ",
    pricingLead: "サブスクリプションはありません。毎日無料で練習し、もっと必要なときだけクレジットを買えます。",
    priceBadges: ["サブスクなし", "クレジットに有効期限なし", "未使用の有料クレジットは14日以内なら返金可"],
    freeTitle: "毎日無料",
    freeItems: function (c, a) { return ["文のチェック " + c + " 回", "AI 音声チェック " + a + " 回", "文法カードすべて", "登録するとウェルカムクレジット 20"]; },
    freeNote: "無料回数は韓国時間（KST）の0時に戻り、いつもクレジットより先に使われます。",
    freeCta: "無料で登録",
    packNames: ["スターター", "お得", "プロ"],
    packBonus: function (n) { return "+" + n + "% ボーナス"; },
    perCredit: function (x) { return "1クレジットあたり " + x; },
    packUsesLbl: "たとえば次のどれか1つに使えます：",
    packUses: function (n) { return ["文のチェック " + n.check + " 回", "AI 音声チェック " + n.ai + " 回", "ネイティブ音声フィードバック " + n.voice + " 回", "ネイティブへの質問 " + n.custom + " 回"]; },
    buySoonNote: "クレジットの購入はまもなく始まります。支払いは決済会社が扱い、私たちがカード番号を見ることはありません。",
    perCheck: "無料回数が先に使われます。文法カードはいつでも無料です。",
    faqTitle: "よくある質問",
    faq: [
      ["サブスクリプションですか？", "いいえ。パックごとに1回払うだけです。自動更新や自動の再請求はありません。"],
      ["クレジットに有効期限はありますか？", "ありません。使うまでアカウントに残ります。"],
      ["無料回数とクレジット、どちらが先に使われますか？", "無料回数です。その日の無料回数がなくなってからクレジットが使われます。"],
      ["返金できますか？", "はい。購入から14日以内なら、未使用の有料クレジットをMy page › アカウント › クレジットと支払い のボタン1つで返金できます。ボーナスクレジットは返金されません。ネイティブが72時間以内に答えなかった場合は、そのクレジットは自動で戻ります。返金ポリシーをご覧ください。"]
    ],
    classLine: "クラスで使いたい、または1対1レッスンを受けたいですか？",
    classLessons: "Lessons を見る", classContact: "お問い合わせ"
  });
  extend(I18N.zh, {
    pricingEyebrow: "价格",
    pricingTitle: "用多少付多少",
    pricingLead: "没有订阅。每天免费练习，需要更多时再购买点数。",
    priceBadges: ["没有订阅", "点数永不过期", "未使用的付费点数 14 天内可退款"],
    freeTitle: "每天免费",
    freeItems: function (c, a) { return ["句子检查 " + c + " 次", "AI 语音检查 " + a + " 次", "全部语法卡", "注册即送 20 点欢迎点数"]; },
    freeNote: "免费次数在韩国时间（KST）午夜恢复，并且总是先于点数使用。",
    freeCta: "免费注册",
    packNames: ["入门", "超值", "专业"],
    packBonus: function (n) { return "+" + n + "% 赠送"; },
    perCredit: function (x) { return "每点 " + x; },
    packUsesLbl: "足够用于以下任意一项：",
    packUses: function (n) { return ["句子检查 " + n.check + " 次", "AI 语音检查 " + n.ai + " 次", "母语者语音反馈 " + n.voice + " 次", "向母语者提问 " + n.custom + " 次"]; },
    buySoonNote: "点数购买即将开放。付款由支付服务商处理，我们看不到你的卡号。",
    perCheck: "先使用免费次数。语法卡永远免费。",
    faqTitle: "常见问题",
    faq: [
      ["这是订阅吗？", "不是。每个点数包只付一次，不会自动续费，也不会自动再次扣款。"],
      ["点数会过期吗？", "不会。点数会一直留在账号里，直到你使用。"],
      ["免费次数和点数，哪个先用？", "先用免费次数。当天的免费次数用完后才会使用点数。"],
      ["可以退款吗？", "可以。购买后 14 天内，未使用的付费点数可在 My page › 账号 › 点数与付款 一键退款。赠送点数不予退款。母语者 72 小时内没有回答时，该请求的点数会自动退回。详见退款政策。"]
    ],
    classLine: "想在课堂上使用，或者想上一对一课程？",
    classLessons: "查看 Lessons", classContact: "联系我们"
  });

  /* 2026-12-02 Notify me (waitlist) while buying credits is not open */
  extend(I18N.en, {
    notifyBtn: "Notify me when it opens", notifyDone: "We’ll email you",
    notifyTitle: "Get notified when credits go on sale",
    notifyBody: "Buying credits isn’t open yet. Leave your email and we’ll send you one message when it opens.",
    notifyPackLbl: "Pack you’re interested in", notifySend: "Notify me",
    notifyBadEmail: "Please enter a valid email address.",
    notifyThanks: "Thanks! We’ll email you when buying credits opens.",
    notifyPrivacy: "We use this email only for that one message. No newsletter.",
    buySoonNote: "Buying credits opens soon. Press “Notify me” and we’ll email you once when it does. Payments will be handled by PayPal; we never see your card number."
  });
  extend(I18N.ja, {
    notifyBtn: "開始したら知らせて", notifyDone: "お知らせします",
    notifyTitle: "クレジット販売開始のお知らせ",
    notifyBody: "クレジットの購入はまだ始まっていません。メールアドレスを残していただければ、開始したときに一度だけお知らせします。",
    notifyPackLbl: "気になるパック", notifySend: "知らせてほしい",
    notifyBadEmail: "正しいメールアドレスを入力してください。",
    notifyThanks: "ありがとうございます！購入が始まったらメールでお知らせします。",
    notifyPrivacy: "このメールアドレスはそのお知らせ1通だけに使います。ニュースレターは送りません。",
    buySoonNote: "クレジットの購入はまもなく始まります。「知らせて」を押すと、開始時に一度メールでお知らせします。支払いは決済会社が扱い、私たちがカード番号を見ることはありません。"
  });
  extend(I18N.zh, {
    notifyBtn: "开放时通知我", notifyDone: "我们会发邮件通知你",
    notifyTitle: "点数开售时通知我",
    notifyBody: "点数购买还没有开放。留下邮箱，开放时我们会发一封邮件通知你。",
    notifyPackLbl: "感兴趣的点数包", notifySend: "通知我",
    notifyBadEmail: "请输入有效的邮箱地址。",
    notifyThanks: "谢谢！开放购买时我们会发邮件通知你。",
    notifyPrivacy: "这个邮箱只用于这一封通知，不会发送推广邮件。",
    buySoonNote: "点数购买即将开放。点击“通知我”，开放时我们会发一封邮件通知你。付款由支付服务商处理，我们看不到你的卡号。"
  });

  /* 2026-12-02 (Reddit 40-sentence test): WHY texts for the new rules */
  (function () {
    function q1(w, r) { return "“" + w + "” → “" + r + "”: "; }
    function q2(w, r) { return "「" + w + "」→「" + r + "」："; }
    function q3(w, r) { return "“" + w + "” → “" + r + "”："; }
    var M = {
      en: { countObj: function (w, r) { return q1(w, r) + "with a number and a counter (세 개를), 을/를 goes on the counter only. Say 사과 세 개를, not 사과를 세 개를."; },
            pastSeo: function (w, r) { return q1(w, r) + "-아/어서 never takes the past tense. The last verb shows the tense (피곤해서 잤어요, not 피곤했어서)."; },
            honThing: function (w, r) { return q1(w, r) + "-(으)시- honours a person, not a thing. Here a thing (the coffee, the order) is the subject, so use the plain form even when you speak politely."; } },
      ja: { countObj: function (w, r) { return q2(w, r) + "数と助数詞（세 개를）があるときは、을/를 は助数詞にだけ付けます。사과를 세 개를 ではなく 사과 세 개를 です。"; },
            pastSeo: function (w, r) { return q2(w, r) + "-아/어서 は過去形になりません。時制は最後の動詞で表します（피곤했어서 ではなく 피곤해서 잤어요）。"; },
            honThing: function (w, r) { return q2(w, r) + "-(으)시- は人を高める表現で、物には使いません。主語はコーヒーや注文などの物なので、丁寧に話すときも普通の形を使います。"; } },
      zh: { countObj: function (w, r) { return q3(w, r) + "有数字和量词（세 개를）时，을/를 只加在量词后面。说 사과 세 개를，不说 사과를 세 개를。"; },
            pastSeo: function (w, r) { return q3(w, r) + "-아/어서 不能用过去式。时态由最后的动词表示（说 피곤해서 잤어요，不说 피곤했어서）。"; },
            honThing: function (w, r) { return q3(w, r) + "-(으)시- 用来尊敬人，不用于事物。这里的主语是咖啡、订单等事物，所以即使说话礼貌也用普通形式。"; } }
    };
    ["en", "ja", "zh"].forEach(function (l) { Object.keys(M[l]).forEach(function (k) { I18N[l].msg[k] = M[l][k]; }); });
  })();

  /* 2026-12-02: 60-second recordings, upload limits, 200-character custom questions */
  extend(I18N.en, { recTimer: function (t) { return "Recording… " + t + " / 1:00"; }, recMaxHit: "Recordings stop at 60 seconds.",
    upTooBig: "That file is too large. Audio files can be up to 10 MB.", upTooLong: "That recording is longer than 60 seconds. Please upload 60 seconds or less.",
    upOnlyAudio: "Please upload an audio file.", voiceLimits: "Up to 60 seconds · files up to 10 MB" });
  extend(I18N.ja, { recTimer: function (t) { return "録音中… " + t + " / 1:00"; }, recMaxHit: "録音は60秒で止まります。",
    upTooBig: "ファイルが大きすぎます。音声ファイルは10 MBまでです。", upTooLong: "60秒より長い録音です。60秒以内のファイルをアップロードしてください。",
    upOnlyAudio: "音声ファイルをアップロードしてください。", voiceLimits: "60秒まで · ファイルは10 MBまで" });
  extend(I18N.zh, { recTimer: function (t) { return "录音中… " + t + " / 1:00"; }, recMaxHit: "录音到 60 秒会自动停止。",
    upTooBig: "文件太大。音频文件最多 10 MB。", upTooLong: "录音超过 60 秒。请上传 60 秒以内的文件。",
    upOnlyAudio: "请上传音频文件。", voiceLimits: "最长 60 秒 · 文件最多 10 MB" });

  /* 2026-12-02: Ask a Native box on Voice Feedback (no need to use the free AI checks first) */
  extend(I18N.en, { askNativeTitle: "Ask a Native", askNativeBody: "Want a person, not the AI? A native Korean speaker listens to your recording and replies with a voice comment within 12 hours. You can do this any time, even before using your free AI checks." });
  extend(I18N.ja, { askNativeTitle: "ネイティブに聞く", askNativeBody: "AIではなく人に聞きたいときは、韓国語ネイティブが録音を聞いて12時間以内に音声でコメントを返します。無料のAIチェックを使う前でもいつでも申し込めます。" });
  extend(I18N.zh, { askNativeTitle: "问母语者", askNativeBody: "想听真人而不是 AI 的意见？韩语母语者会听你的录音，并在 12 小时内用语音回复。随时都可以申请，不用先用完免费 AI 检查。" });

  /* 2026-12-02: out-of-credits popup (Sentence Check, AI Voice Check, native requests) */
  extend(I18N.en, {
    topTitle: { check: "You’re out of credits for Sentence Check", ai: "You’re out of credits for AI Voice Check", voice: "Not enough credits for native voice feedback", custom: "Not enough credits for a native answer" },
    topLead: function (free, need, bal) { return (free ? "You’ve used today’s " + free + " free checks. " : "") + "This needs " + need + " credit" + (need === 1 ? "" : "s") + ", and you have " + bal + ". Top up to keep going."; },
    topReset: function (h, m) { return "Or wait: your free checks come back in " + (h ? h + "h " : "") + m + "m (midnight Korea time)."; },
    topUses: { check: function (n) { return "= " + n + " more checks"; }, ai: function (n) { return "= " + n + " more voice checks"; }, voice: function (n) { return "= " + n + " native voice feedbacks"; }, custom: function (n) { return "= " + n + " native answers"; } }
  });
  extend(I18N.ja, {
    topTitle: { check: "文のチェックに使うクレジットがありません", ai: "AI Voice Check に使うクレジットがありません", voice: "ネイティブ音声フィードバックのクレジットが足りません", custom: "ネイティブ回答のクレジットが足りません" },
    topLead: function (free, need, bal) { return (free ? "今日の無料チェック" + free + "回を使い切りました。" : "") + need + "クレジット必要ですが、残りは" + bal + "クレジットです。チャージして続けましょう。"; },
    topReset: function (h, m) { return "または、無料チェックは" + (h ? h + "時間" : "") + m + "分後（韓国時間の0時）に戻ります。"; },
    topUses: { check: function (n) { return "= チェック" + n + "回分"; }, ai: function (n) { return "= 音声チェック" + n + "回分"; }, voice: function (n) { return "= ネイティブ音声" + n + "回分"; }, custom: function (n) { return "= ネイティブ回答" + n + "回分"; } }
  });
  extend(I18N.zh, {
    topTitle: { check: "句子检查的点数用完了", ai: "AI Voice Check 的点数用完了", voice: "点数不足，无法申请母语者语音反馈", custom: "点数不足，无法向母语者提问" },
    topLead: function (free, need, bal) { return (free ? "今天的 " + free + " 次免费检查已用完。" : "") + "需要 " + need + " 点，你现在有 " + bal + " 点。充值后可以继续。"; },
    topReset: function (h, m) { return "或者等待：免费次数将在 " + (h ? h + " 小时 " : "") + m + " 分钟后（韩国时间午夜）恢复。"; },
    topUses: { check: function (n) { return "= 再检查 " + n + " 次"; }, ai: function (n) { return "= 再做 " + n + " 次语音检查"; }, voice: function (n) { return "= 母语者语音反馈 " + n + " 次"; }, custom: function (n) { return "= 母语者回答 " + n + " 次"; } }
  });

  /* "Same sentence, different feel" (2026-12-04 trial): ending nuance as variants under the result. */
  extend(I18N.en, {
    variantTitle: "Same sentence, different feel",
    variantLead: "Other natural endings for this sentence, in the tone you chose. Each one changes how it feels.",
    variantIntents: {
      known: ["They already know it", "-잖아(요) reminds the listener of something they already know or can see. Don't use it for news they haven't heard."],
      noticed: ["You just noticed it", "-네(요) shows you have just noticed or felt something, often with a little surprise."],
      check: ["Checking they agree", "-지? / -죠? asks the listener to confirm something you think is true."],
      agree: ["Inviting agreement", "-지요 / -죠 says it softly, as something the listener will agree with."],
      reason: ["Giving the background", "-거든(요) gives the reason or background behind what you said or are about to say."],
      saw: ["What you saw or felt", "-더라(고요) tells what you personally saw or felt back then, as a memory."],
      lookback: ["Looking back", "-았/었었- looks back on something that happened before and is over now."],
      suggest: ["Suggesting together", "-(으)ㄹ까(요)? suggests doing it together."],
      gentle: ["Asking more gently", "This asks what the listener wants instead of telling them what to do, so it sounds softer."],
      request: ["Asking for it", "-아/어 주세요 asks the listener to do something for you."]
    },
    askMoreTitle: "Still not sure? Ask a native speaker",
    askMoreBody: "Ask a native Korean speaker about this sentence. You’ll get a reply in My page within 12 hours (weekdays).",
    askMoreBtn: "Ask a native"
  });
  extend(I18N.ja, {
    variantTitle: "同じ文、ちがう感じ",
    variantLead: "選んだ丁寧さのまま使える、ほかの自然な語尾です。語尾によって伝わる感じが変わります。",
    variantIntents: {
      known: ["相手も知っていること", "-잖아(요) は相手もすでに知っている・見てわかることを思い出させます。相手がまだ知らない新しい話には使いません。"],
      noticed: ["いま気づいたこと", "-네(요) は、いま気づいたり感じたりしたことを、少しの驚きとともに表します。"],
      check: ["相手に確認する", "-지? / -죠? は、自分がそうだと思うことを相手に確かめます。"],
      agree: ["同意を誘う", "-지요 / -죠 は、相手も同意するだろうこととして、やわらかく言います。"],
      reason: ["背景を伝える", "-거든(요) は、言ったこと・これから言うことの理由や背景を伝えます。"],
      saw: ["見たこと・感じたこと", "-더라(고요) は、その時に自分が見たり感じたりしたことを思い出として伝えます。"],
      lookback: ["振り返る", "-았/었었- は、前にあって今は終わったことを振り返ります。"],
      suggest: ["一緒にしようと誘う", "-(으)ㄹ까(요)? は、一緒にしようと提案します。"],
      gentle: ["やわらかく頼む", "相手に指示するのではなく相手の気持ちを聞く形なので、やわらかく聞こえます。"],
      request: ["お願いする", "-아/어 주세요 は、相手に何かをしてくれるよう頼みます。"]
    },
    askMoreTitle: "まだ迷っていますか？ネイティブに質問",
    askMoreBody: "この文について韓国語ネイティブに質問できます。12時間以内（平日）にマイページに返信が届きます。",
    askMoreBtn: "ネイティブに質問"
  });
  extend(I18N.zh, {
    variantTitle: "同一句话，不同感觉",
    variantLead: "保持你选的礼貌程度，这句话还可以用这些自然的词尾。词尾不同，听起来的感觉也不同。",
    variantIntents: {
      known: ["对方已经知道的事", "-잖아(요) 提醒对方他已经知道或看得到的事。对方还没听说的新消息不要用。"],
      noticed: ["刚刚发现", "-네(요) 表示刚刚注意到或感受到某事，常带一点惊讶。"],
      check: ["向对方确认", "-지? / -죠? 请对方确认你认为是对的事。"],
      agree: ["引起共鸣", "-지요 / -죠 把话说得柔和，当作对方也会同意的事。"],
      reason: ["说明背景", "-거든(요) 说明你说过或要说的话的理由或背景。"],
      saw: ["当时看到、感受到的", "-더라(고요) 把自己当时看到或感受到的事当作回忆来讲。"],
      lookback: ["回顾过去", "-았/었었- 回顾以前发生、现在已经结束的事。"],
      suggest: ["提议一起做", "-(으)ㄹ까(요)? 提议一起做某事。"],
      gentle: ["更委婉地请求", "不是命令对方，而是询问对方的意愿，所以听起来更柔和。"],
      request: ["请求对方", "-아/어 주세요 请对方为你做某事。"]
    },
    askMoreTitle: "还是不确定？问问母语者",
    askMoreBody: "可以就这句话向韩语母语者提问。12小时内（工作日）回复会发到 My page。",
    askMoreBtn: "问母语者"
  });

  /* 2026-12-08 (native review of 1,342 sentences): WHY texts for the new rules */
  (function () {
    function q1(w, r) { return "“" + w + "” → “" + r + "”: "; }
    function q2(w, r) { return "「" + w + "」→「" + r + "」："; }
    function q3(w, r) { return "“" + w + "” → “" + r + "”："; }
    var M = {
      en: { irreg: function (w, r) { return q1(w, r) + "this verb or adjective is irregular: its stem changes before -아/어 and -으-. ㅂ → 우/워 (맵다 → 매워요), ㄷ → ㄹ (듣다 → 들어요), ㅅ drops (낫다 → 나았어요), ㅎ drops (파랗다 → 파래요), 르 → ㄹㄹ (모르다 → 몰라요)."; },
            vowelJoin: function (w, r) { return q1(w, r) + "when the stem ends in the same vowel as -아/어, the two join into one: 만나 + 아서 → 만나서, 서 + 어요 → 서요, 쓰 + 어요 → 써요."; },
            nativeNum: function (w, r) { return q1(w, r) + "counters like 개, 명, 살, 마리, 시 use the native Korean numbers (하나, 둘, 셋 → 한, 두, 세 …): 사과 세 개, 열다섯 명, 스물다섯 살. Months use 시월 and 유월."; },
            motAdj: function (w, r) { return q1(w, r) + "못 means “can’t (do)”, so it goes with actions. To say something is not so (cold, good …), use 안: 안 추워요, 안 좋아요."; },
            qTopic: function (w, r) { return q1(w, r) + "question words (누구, 뭐, 어디) are new information, so they take the subject marker 이/가, not the topic marker 은/는: 누가 왔어요? 뭐가 제일 좋아요?"; },
            quote: function (w, r) { return q1(w, r) + "reported speech uses -다고 / -냐고 / -자고 / -(이)라고 with no extra 라: 있다고, 가냐고, 먹자고, 의사라고. Verbs take -ㄴ/는다고 (온다고)."; },
            nikkaFeel: function (w, r) { return q1(w, r) + "greetings, thanks and apologies (반갑습니다, 죄송합니다, 감사합니다) give their reason with -아/어서, not -(으)니까: 만나서 반갑습니다, 늦어서 죄송합니다."; },
            giveMe: function (w, r) { return q1(w, r) + "드리다 is “give” to someone you respect. When someone gives to you, use 주다 (주셨어요 for a respected giver): 엄마가 나한테 선물을 주셨어요."; },
            placeAt: function (w, r) { return q1(w, r) + "where something is, sits or hangs takes 에, not 에서: 집에 있어요, 의자에 앉으세요, 벽에 걸려 있어요. 에서 is for where an action happens."; },
            reoRyeogo: function (w, r) { return q1(w, r) + "-(으)러 (“in order to”) only goes with 가다 / 오다 / 다니다. With other verbs, use -(으)려고: 일어나려고 알람을 맞췄어요, 살을 빼려고 운동해요."; },
            nde: function (w, r) { return q1(w, r) + "있다 / 없다 and action verbs take -는데, not -은데: 있는데, 먹는데. -(으)ㄴ데 is for adjectives (좋은데, 큰데)."; },
            callTo: function (w, r) { return q1(w, r) + "전화하다 takes the person with 에게 / 한테 (or 와 = talk with), not 을/를: 친구에게 전화해요."; },
            timeTake: function (w, r) { return q1(w, r) + "걸리다 (“to take time”) has the time as its subject, so it takes 이/가: 삼십 분이 걸려요, 두 시간이 걸렸어요."; },
            carryObj: function (w, r) { return q1(w, r) + "가지다 / 가지고 가다 need an object: the thing you carry takes 을/를: 우산을 가지고 나갔어요."; },
            byMeans: function (w, r) { return q1(w, r) + "how you travel takes (으)로: 지하철로 가요, 버스로 와요. 에서 would mean an action inside the subway."; },
            withPerson: function (w, r) { return q1(w, r) + "the person you do something with takes 와/과 (or 하고, (이)랑) before 같이: 친구와 같이 영화를 봤어요."; },
            transObj: function (w, r) { return q1(w, r) + "this verb needs an object, so the thing or person takes 을/를, not 이/가: 한국어를 공부하고 싶어요, 친구를 만났어요."; },
            pastWord: function (w, r) { return q1(w, r) + "the sentence says when it happened (어제, 어렸을 때), so the ending is past: 운동을 했어요, 놀고 있었어요. Check it if you meant something still true now."; },
            likeAdj: function (w, r) { return q1(w, r) + "with no one named as the person who likes it, 것이 goes with 좋다 (it is good), not 좋아하다: 혼자 사는 것이 좋지만. Use 저는 … 것을 좋아해요 to say you like doing it."; },
            borrowOnce: function (w, r) { return q1(w, r) + "빌리다 already means “to borrow” (you receive it), so 받다 is not added: 친구에게 돈을 빌렸어요. The other direction is 빌려주다 (to lend)."; },
            beAdj: function (w, r) { return q1(w, r) + "재미있다 / 맛있다 is already a full adjective, so it takes the ending itself: 영화가 재미있었어요. -게 있다 is not used to describe a thing."; },
            asSoonAs: function (w, r) { return q1(w, r) + "“as soon as / right after” is -자마자: 일어나자마자 샤워했어요. 일어나서 바로 is also natural."; },
            pastBecause: function (w, r) { return q1(w, r) + "the reason is already over too, so -기 때문에 in the present does not fit. -아/어서 is the natural choice (비가 와서); 비가 왔기 때문에 is also right but sounds more formal."; },
            jiTime: function (w, r) { return q1(w, r) + "with -(으)ㄴ 지 (“since”), the length of time is the subject and takes 이/가, without 동안: 공부한 지 일 년이 됐어요. 동안 is for “for a year”: 일 년 동안 공부했어요."; },
            timeAt: function (w, r) { return q1(w, r) + "getting up, arriving and leaving happen at one moment, so the time takes 에: 일곱 시에 일어나요. 부터 (“from”) is for something that continues: 일곱 시부터 공부해요."; },
            interestIn: function (w, r) { return q1(w, r) + (/게$/.test(r) ? "a person you are interested in takes 에게: 친구에게 관심이 있어요. 관심이 is already the subject." : "what you are interested in takes 에: 한국어에 관심이 있어요. 관심이 is already the subject."); },
            adnNoun: function (w, r) { return q1(w, r) + "the adjective describes the noun after it, so it takes -는 / -(으)ㄴ, not -게: 맛있는 냄새, 좋은 냄새. -게 describes a verb: 맛있게 먹었어요."; },
            giveTo: function (w, r) { return q1(w, r) + "에게서 means “from” someone, but 주다 means “give to” someone, so they do not go together. If you gave it: 친구에게 빌려줬어요 / 가르쳐 줬어요. If you received it: 친구에게서 빌렸어요 / 배웠어요. Check which one you mean."; },
            untilPart: function (w, r) { return q1(w, r) + "까지 already means “until / as far as”, so 에 is not added: 저녁까지 일했어요, 집까지 버스를 탔어요."; },
            askTo: function (w, r) { return q1(w, r) + "질문하다 (to ask a question) takes the person with 에게, or 께 for someone you respect: 선생님께 질문했어요, 친구에게 질문했어요."; },
            thanCmp: function (w, r) { return q1(w, r) + "comparing two people takes 보다 (“than”) after the person you compare with: 동생은 저보다 키가 커요."; },
            sendTo: function (w, r) { return q1(w, r) + "the person who receives the letter takes 에게: 저는 친구에게 편지를 썼어요. If your friend wrote it, say 친구가 저에게 편지를 썼어요."; },
            giveToN: function (w, r) { return q1(w, r) + "에게서 means “from” someone, but 주다 means “give to” someone. If you gave it: 친구에게 선물을 줬어요. If you received it: 친구에게서 선물을 받았어요. Check which one you mean."; },
            wordsOf: function (w, r) { return q1(w, r) + "you listen to the teacher’s words, so 선생님 goes straight before 말씀 with no 이/가: 선생님 말씀을 잘 들으세요. With 이/가, the teacher would be the one listening."; },
            teachLearn: function (w, r) { return q1(w, r) + "배우다 is to learn and 가르치다 is to teach. Someone teaches you: 친구가 저에게 한국어를 가르쳐 줬어요. You learn from someone: 친구에게 한국어를 배웠어요."; },
            pastBut: function (w, r) { return q1(w, r) + "it happened in the past (어제), so the verb before -지만 is past too: 어제 비가 왔지만 밖에 나갔어요."; },
            futureIf: function (w, r) { return q1(w, r) + "a plain condition about the future is -(으)면, without the past -았/었-: 내일 시간이 있으면 같이 갈 거예요. -았/었으면 is for wishes: 시간이 있었으면 좋겠어요."; },
            thanksBecause: function (w, r) { return q1(w, r) + "thanks and apologies (고맙다, 감사하다, 미안하다, 죄송하다) give their reason with -아/어서, not -기 때문에: 도와줘서 고마웠어요, 늦어서 죄송합니다."; },
            adjHada: function (w, r) { return q1(w, r) + "친절하다, 피곤하다, 조용하다 are single adjectives, so 을 does not go inside them: 그 사람은 저에게 친절해요."; },
            goSeo: function (w, r) { return q1(w, r) + "when you go or come somewhere and then do something there, use -아/어서: 집에 와서 같이 저녁을 먹었어요. -고 only lists two actions."; },
            sickState: function (w, r) { return q1(w, r) + "being ill is a state that continues after you catch it, so it is -아/어 있다: 감기에 걸려 있어요. In everyday speech, 감기에 걸렸어요 is the most common."; },
            aboutE: function (w, r) { return q1(w, r) + "“about” is N에 대해(서), with 에: 이 문제에 대해서 잘 몰라요."; },
            giveTake: function (w, r) { return q1(w, r) + "주고받다 is to give and receive with each other, so the other person takes 와/과: 친구와 선물을 주고받았어요."; },
            answerTo: function (w, r) { return q1(w, r) + "대답하다 (to answer) takes 에, and you say whose question it is with 제 / 내: 친구가 제 질문에 대답했어요."; },
            toPerson: function (w, r) { return q1(w, r) + "에게서 means “from” someone. The person you call or speak to takes 에게: 친구가 저에게 전화를 했어요. 에게서 goes with 받다: 친구에게서 전화를 받았어요."; },
            ifFuture: function (w, r) { return q1(w, r) + "with 오늘 and -(으)면, it has not happened yet, so the result is -(으)ㄹ 거예요: 오늘은 날씨가 좋으면 산책할 거예요. If you already did it, say 날씨가 좋아서 산책했어요."; },
            angryAt: function (w, r) { return q1(w, r) + "화 goes with 내다 or 나다: 화를 내다 is to get angry at someone, 화가 나다 is to feel angry. 저에게 화를 냈어요."; },
            likeMind: function (w, r) { return q1(w, r) + "“I like it” is N이/가 마음에 들다: the person or thing takes 이/가, and 마음 takes 에: 그 사람이 마음에 들었어요."; },
            jiSince: function (w, r) { return q1(w, r) + "“it has been … since” is -(으)ㄴ 지, not -고: 배우기 시작한 지 1년이 됐어요."; },
            futureBecause: function (w, r) { return q1(w, r) + "it has not happened yet (내일), so the reason is not past: 비가 올 것이기 때문에. In everyday speech, 비가 올 거니까 is more natural."; },
            notPastPlan: function (w, r) { return q1(w, r) + "a plan for today or tomorrow is -(으)ㄹ 거예요: 나가지 않을 거예요. -(으)ㄹ 거였어요 means you were going to, but it changed."; },
            haveSubj: function (w, r) { return q1(w, r) + "with 있다 / 없다 (“to have”), what you have takes 이/가, not 을/를: 습관이 있어요, 시간이 없어요."; },
            usedTo: function (w, r) { return q1(w, r) + "익숙하다 / 익숙해지다 (to be / get used to) takes 에: 한국 생활에 익숙해졌어요."; },
            agreeTo: function (w, r) { return q1(w, r) + "동의하다 (to agree) takes 에, and the person whose opinion it is takes 의: 친구의 의견에 동의했어요."; },
            sendWith: function (w, r) { return q1(w, r) + "the person who receives it takes 에게: 친구에게 이메일을 보냈어요. If the two of you sent it together, say 친구와 같이 이메일을 보냈어요."; },
            meetObj: function (w, r) { return q1(w, r) + "만나다 (to meet) takes 을/를 (or 와/과), not 에게: 친구를 만나러 갔어요."; },
            helpSo: function (w, r) { return q1(w, r) + "the person who does the action before -도록 takes 이/가: 제가 한국어를 배우도록 도와줬어요. You can also say 저를 도와줬어요."; },
            mistakeIn: function (w, r) { return q1(w, r) + "the area where the mistake happens takes 에서: 문법에서 실수를 많이 해요."; },
            promiseWith: function (w, r) { return q1(w, r) + "a promise is made with someone, so it is N와/과의 약속: 저와의 약속을 지키지 않았어요."; },
            honTo: function (w, r) { return q1(w, r) + "에게 / 한테 is not wrong, but for someone you respect, 께 fits better, especially with 드리다: 부모님께 선물을 드렸어요."; },
            promiseDo: function (w, r) { return q1(w, r) + "약속 (a plan or promise) goes with 하다: 친구와 약속을 했어요. 만나다 is for people: 친구를 만났어요."; },
            lookUp: function (w, r) { return q1(w, r) + "what you look up takes 을/를, and the dictionary, the place where you look, takes 에서: 모르는 단어를 사전에서 찾아봐요."; },
            futureBut: function (w, r) { return q1(w, r) + "내일 has not come yet, so 왔지만 (it came, but) does not fit. For “even if it rains”, use -더라도 or -아/어도: 비가 오더라도, 비가 와도."; },
            rainSeo: function (w, r) { return q1(w, r) + "for a simple reason in the past, -아/어서 is the natural choice: 비가 와서 집에 있었어요. With -(으)니까, the past form fits better: 비가 왔으니까."; },
            photoFor: function (w, r) { return q1(w, r) + "when someone does something for another person, use -아/어 주다: 친구가 저에게 사진을 찍어 줬어요. If you are the one in the photo, you can also say 제 사진을 찍었어요."; },
            meetSeo: function (w, r) { return q1(w, r) + "you met, and then did the next thing together, so the two actions are linked: use -아/어서: 친구를 만나서 같이 밥을 먹었어요. -고 only lists separate actions."; },
            skillObj: function (w, r) { return q1(w, r) + "잘하다 / 못하다 (to be good / bad at) take 을/를: 한국어를 잘 못해요."; },
            funSubj: function (w, r) { return q1(w, r) + "with 재미있다, 어렵다, 쉽다, the thing that is fun or hard takes 이/가: 한국어를 배우는 것이 재미있어요."; },
            toGive: function (w, r) { return q1(w, r) + "에게서 means “from” someone, but 보내다 (send) and 가르치다 (teach) go “to” someone: 친구에게 편지를 보냈어요. If you were the one who received, say 친구에게서 편지를 받았어요 / 한국어를 배웠어요."; },
            doPart: function (w, r) { return q1(w, r) + "도 (also) takes the place of 은/는, 이/가 and 을/를, so they are not used together: 나도, 친구도."; },
            forExample: function (w, r) { return q1(w, r) + "“for example” is a fixed phrase: 예를 들어 or 예를 들면. It is not changed to the past."; },
            anSpell: function (w, r) { return q1(w, r) + "안 and 않 sound the same. 안 goes before a verb (안 돼요, 안 가요), and 않 comes after -지 (가지 않아요)."; },
            iraseo: function (w, r) { return q1(w, r) + "after a vowel, “because it is” is -라서: 7시라서, 친구라서. After a final consonant it is -이라서: 학생이라서."; },
            pastOnce: function (w, r) { return q1(w, r) + "the past is made with -았/었- once, straight on the stem: 먹 + 었어요 → 먹었어요."; },
            loseObj: function (w, r) { return q1(w, r) + "잃다 (to lose), 잊다 (to forget) and 놓치다 (to miss) take an object: what you lose or forget takes 을/를: 지갑을 잃어버렸어요, 기회를 놓쳤어요."; },
            giBecause: function (w, r) { return q1(w, r) + "before 때문에, a verb or adjective takes -기: 좋기 때문에, 오기 때문에; past: 좋았기 때문에. Only nouns go directly before it: 날씨 때문에."; },
            midEnd: function (w, r) { return q1(w, r) + "-었어 ends a sentence. To give a reason and go on, use -아/어서: 못 가서 아쉬웠다. If you meant two sentences, put a period after the first one."; },
            adnShape: function (w, r) { return q1(w, r) + "before a noun, an adjective takes -(으)ㄴ (예쁜 꽃, 매운 음식), and words with 있다 / 없다 take -는 (맛있는 빵, 재미있는 영화)."; },
            wantGo: function (w, r) { return q1(w, r) + "“want to” is always -고 싶다: 가고 싶어요, 먹고 싶어요. -(으)려고 means “in order to” and is followed by another action."; },
            whenShape: function (w, r) { return q1(w, r) + "each time word asks for its own verb form: 갈 때 (when), 본 후에 (after), 먹기 전에 (before)."; },
            jiNot: function (w, r) { return q1(w, r) + "the long negative needs -지 before 않다: 맛있지 않아요, 가지 않아요."; },
            malda: function (w, r) { return q1(w, r) + "to ask someone not to do something, use -지 마세요 or -지 말아 주세요. -지 않다 only says that something does not happen."; },
            notNoun: function (w, r) { return q1(w, r) + "“is not” with a noun is 이/가 아니에요: 학생이 아니에요. 안 goes before verbs and adjectives, not nouns."; },
            anPlace: function (w, r) { return q1(w, r) + "with noun + 하다 verbs, 안 goes right before 하다: 공부 안 해요, 운동 안 했어요."; },
            sinoUnit: function (w, r) { return q1(w, r) + "년 (years), 월 (months) and 분 (minutes) use the Sino-Korean numbers 일, 이, 삼 …: 일 년, 오월, 십 분."; },
            counterFor: function (w, r) { return q1(w, r) + "each kind of thing has its own counter: animals 마리 (고양이 두 마리), books 권 (책 네 권), things 개."; },
            timeNoE: function (w, r) { return q1(w, r) + "어제, 오늘, 내일, 매일 and 지금 are used without 에. Other time words take it: 월요일에, 주말에, 아침에."; },
            honVerb: function (w, r) { return q1(w, r) + "for someone older or respected, Koreans usually choose respectful words: 할머니가 주무세요, 선생님이 드세요, 선생님께 드렸어요, 성함이 어떻게 되세요?"; },
            honSelf: function (w, r) { return q1(w, r) + "-(으)시- and words like 드시다 raise another person, so they are not used for yourself: 저는 커피를 마셔요, 제가 가겠어요."; },
            useTool: function (w, r) { return q1(w, r) + "the tool you use takes (으)로: 젓가락으로 먹어요, 펜으로 써요. 을/를 would mean you eat the chopsticks."; },
            whoForm: function (w, r) { return q1(w, r) + "누구 changes before 가: 누가 왔어요? “Whose” is just 누구: 누구 거예요?"; },
            partShape: function (w, r) { return q1(w, r) + "the shape of the particle depends on the last letter of the noun: after a vowel 친구와, 우유랑, 버스로; after a consonant 선생님과, 동생이랑, 집으로. After ㄹ it is 로 (지하철로). Use one particle, not two."; },
            myForm: function (w, r) { return q1(w, r) + "“my” is 제 (polite) or 내 (casual): 제 이름, 내 친구. 저 and 나 mean “I”."; },
            wantSay: function (w, r) { return q1(w, r) + "when you talk about what someone else wants, use -고 싶어 하다: 동생은 의사가 되고 싶어 해요."; },
            suShape: function (w, r) { return q1(w, r) + "before 수 있다 / 없다, the verb takes -(으)ㄹ: 말할 수 있어요, 읽을 수 없어요."; },
            juda: function (w, r) { return q1(w, r) + "when you do something for someone, 주다 follows -아/어 directly, without 서: 도와줬어요, 알려 주세요."; },
            advForm: function (w, r) { return q1(w, r) + "a word that describes the action takes -게 (예쁘게 썼어요, 맛있게 먹었어요), or a special form such as 많이, 빨리, 조용히. Before a noun it is 예쁜, 많은."; },
            haeNoun: function (w, r) { return q1(w, r) + "필요, 중요 and 유명 become adjectives with 하다, not 이다: 필요해요, 중요해요, 유명해요."; },
            negPair: function (w, r) { return q1(w, r) + "밖에, 아무도, 아무것도, 별로, 전혀 and 한 번도 go with a negative ending: 아무도 없어요, 별로 안 좋아해요. With 아직, something not done yet is negative too: 아직 안 먹었어요."; },
            mustHae: function (w, r) { return q1(w, r) + "“have to” is -아/어야 하다 or -아/어야 되다: 숙제를 해야 해요, 일찍 일어나야 돼요."; },
            julAlda: function (w, r) { return q1(w, r) + "knowing how to do something is -(으)ㄹ 줄 알다 / 모르다: 수영할 줄 알아요, 운전할 줄 몰라요. 있다 / 없다 go with -(으)ㄹ 수."; },
            beNoun: function (w, r) { return q1(w, r) + "to say what someone is or how old they are, use 이에요 / 예요: 미국 사람이에요, 열 살이에요. 있어요 means “there is” or “have”."; },
            keonyeong: function (w, r) { return q1(w, r) + "커녕 (“let alone, far from”) is a particle, so it is attached to the noun, usually as 은/는커녕: 밥은커녕 물도 못 마셨어요."; },
            nightTime: function (w, r) { return q1(w, r) + "밤, 낮, 새벽, 오전 and 오후 are already times, so add 에, not 때: 밤에, 낮에. (저녁때 and 점심때 are fixed words.)"; },
            likeHow: function (w, r) { return q1(w, r) + "처럼 (“like, as”) goes right after a noun: 친구처럼. After a verb, use -는 것처럼: 이야기하는 것처럼."; },
            through: function (w, r) { return q1(w, r) + "통해서 (“through, by way of”) needs 을/를 before it: 친구를 통해서, 인터넷을 통해서."; },
            thingE: function (w, r) { return q1(w, r) + "에게 is for people and animals. A place, organization or thing takes 에: 학교에, 회사에, 건강에."; },
            geBoda: function (w, r) { return q1(w, r) + "게 is short for 것이, so it cannot be followed by 보다. To compare, use -는 것보다: 가르치는 것보다."; },
            geMaryeon: function (w, r) { return q1(w, r) + "“is bound to, naturally happens” is -게 마련이다 (or -기 마련이다), not -는 게 마련이다: 쌓이게 마련이에요."; },
            kkayo: function (w, r) { return q1(w, r) + "to suggest doing something together, ask with -(으)ㄹ까요?: 같이 갈까요? -(으)ㄹ게요 tells your own plan and is not a question."; },
            verbPair: function (w, r) { return q1(w, r) + "Korean uses a different verb for each thing: 신발을 신다, 모자를 쓰다, 옷을 입다, 피아노를 치다, 축구를 하다, 시험을 보다, 버스를 타다."; },
            jamaja: function (w, r) { return q1(w, r) + "-자마자 (as soon as) goes straight on the stem: 먹자마자, 끝나자마자."; },
            lDropDa: function (w, r) { return q1(w, r) + "when the stem ends in ㄹ, the ㄹ drops before -ㄴ다: 들다 → 든다, 만들다 → 만든다, 살다 → 산다."; },
            noObj: function (w, r) { return q1(w, r) + "this verb takes no object. What ends, comes, appears or is needed is the subject, so it takes 이/가: 수업이 끝나요, 전화가 왔어요, 여행이 기대돼요."; },
            thingObj: function (w, r) { return q1(w, r) + "the thing that is given, held or had is the object, so it takes 을/를: 엄마가 시계를 줬어요, 인형을 껴안았어요, 꿈을 가지고 있어요."; },
            honSi: function (w, r) { return q1(w, r) + "께서 shows respect for the person, so the verb takes -(으)시- too: 할머니께서 선물을 주셨어요. Without that respect, use 이/가 and the plain verb: 엄마가 줬어요."; },
            adnPres: function (w, r) { return q1(w, r) + "a habit or a feeling is something ongoing, so the verb before it takes -는: 밥을 먹는 습관, 걱정하는 마음. -(으)ㄴ would mean one finished action."; },
            mustBe: function (w, r) { return q1(w, r) + "“it must be / will surely be” is -(으)ㄹ 게 틀림없다: 나빠질 게 틀림없다, 비가 올 게 틀림없다."; },
            giBefore: function (w, r) { return q1(w, r) + "“before doing” is -기 전에: 먹기 전에, 자기 전에. The verb takes -기, not -(으)ㄴ or -는."; },
            futAdn: function (w, r) { return q1(w, r) + "it has not happened yet (내일), so the verb before the noun takes -(으)ㄹ: 내일 먹을 음식."; },
            adnNow: function (w, r) { return q1(w, r) + "you are still doing it (지금), so use -는: 지금 읽는 책. 읽은 책 is a book you have finished."; },
            langRo: function (w, r) { return q1(w, r) + "the language you speak or write in takes (으)로: 한국어로 말해 주세요."; },
            geDoe: function (w, r) { return q1(w, r) + "with an action, “came to do / can now do” is -게 되다: 매운 음식을 잘 먹게 됐어요. -아/어지다 is for adjectives: 좋아졌어요."; },
            becomeJi: function (w, r) { return q1(w, r) + "“to become …” with an adjective is -아/어지다, in one word: 추워졌어요, 좋아졌어요, 친해졌어요."; },
            doorPass: function (w, r) { return q1(w, r) + "the door does not do the action, so use 닫히다 / 열리다: 문이 닫혔어요. When a person does it: 문을 닫았어요."; },
            catchAct: function (w, r) { return q1(w, r) + "잡히다, 닫히다, 열리다 and 들리다 take no object. With 을/를, use 잡다, 닫다, 열다, 듣다: 도둑을 잡았어요, 문을 닫았어요."; },
            hearPass: function (w, r) { return q1(w, r) + "a sound is heard, so use 들리다: 소리가 잘 안 들려요. With 듣다, the sound is the object: 소리를 들어요."; },
            stemMix: function (w, r) { return q1(w, r) + "the ending is attached to the wrong form of the verb or adjective. Start from the dictionary form without -다, then add the ending: 쉬다 → 쉬고, 쉬었어요, 쉴까요?"; },
            frObj: function (w, r) { return q1(w, r) + "what this verb acts on is the object, so it takes 을/를: 책을 읽어요, 숙제를 했어요."; },
            frMeet: function (w, r) { return q1(w, r) + "the person you meet, wait for or love is the object of the verb, so it takes 을/를, not 에게: 친구를 만나요, 친구를 기다려요."; },
            dictPart: function (w, r) { return q1(w, r) + (/[을를]$/.test(r) ? "this verb usually needs an object, and the object takes 을/를." : /에게$/.test(r) ? "with this verb, the person usually takes 에게, not 을/를." : /에$/.test(r) ? "this verb usually goes with 에, not 을/를." : /[와과]$/.test(r) ? "with this verb, the other person usually takes 와/과, not 을/를." : "this verb usually has no object (을/를). What changes, happens or is a certain way takes 이/가."); },
            frSubj: function (w, r) { return q1(w, r) + "this is the subject of the sentence (what is a certain way, or who does it), so it takes 이/가, not 을/를 or 에: 가방이 비싸요, 문이 열려요, 동생이 자요."; },
            frTo: function (w, r) { return q1(w, r) + "the person you speak, write or give something to takes 에게 / 한테 (께 for someone you respect): 친구에게 말해요, 선생님께 연락해요."; },
            frWith: function (w, r) { return q1(w, r) + "this verb needs two people, so the other person takes 와/과 (or 하고, (이)랑): 친구와 싸웠어요, 동생과 함께 가요."; },
            frAt: function (w, r) { return q1(w, r) + "this verb goes with 에: 공항에 도착해요, 회의에 참석해요, 의자에 앉아요."; },
            frPlace: function (w, r) { return q1(w, r) + "the place where you do something takes 에서: 도서관에서 공부해요, 학교에서 배워요."; },
            frWhen: function (w, r) { return q1(w, r) + "the time when something happens takes 에: 토요일에 만나요, 밥을 먹은 후에, 자기 전에."; },
            frBy: function (w, r) { return q1(w, r) + "what you travel by takes (으)로: 버스로 가요, 지하철로 왔어요. You can also say 버스를 타고 가요."; },
            frFrom: function (w, r) { return q1(w, r) + "the person you receive or learn something from takes 에게서 / 한테서 (or 에게 / 한테): 친구에게서 선물을 받았어요."; },
            sitState: function (w, r) { return q1(w, r) + "for a position or state that continues after the action, use -아/어 있다: 의자에 앉아 있어요, 문이 열려 있어요. -고 있다 is for an action in progress."; },
            sleepObj: function (w, r) { return q1(w, r) + "잠 goes with 자다, not 하다: 잠을 자요, 잠을 자고 싶어요."; },
            dblObj: function (w, r) { return q1(w, r) + "one verb takes one 을/를. Say 한국어 공부를 해요 or 한국어를 공부해요."; },
            feelSelf: function (w, r) { return q1(w, r) + "for your own feeling, use the adjective: 정말 기뻤어요. 기뻐하다 describes how another person shows it: 친구가 기뻐했어요."; },
            challengeE: function (w, r) { return q1(w, r) + "도전하다 takes 에, not 을/를: 새로운 것에 도전해요. For a person, use 에게."; },
            hardMeet: function (w, r) { return q1(w, r) + "a hardship is something you go through, so use 겪다: 어려움을 겪었어요. 만나다 is mostly for people."; },
            pastAdn: function (w, r) { return q1(w, r) + "the action is already finished, so the word before the noun takes -(으)ㄴ: 어제 만난 친구, 어제 먹은 빵. -는 is for now or for habits: 자주 만나는 친구."; },
            expAdn: function (w, r) { return q1(w, r) + "\"I have / have never done it\" is -(으)ㄴ 적이 있다 / 없다, with the past form: 일한 적이 있어요, 먹은 적이 없어요."; },
            adjAdn: function (w, r) { return q1(w, r) + "an adjective in -하다 takes -한 before a noun (조용한 곳), and -하게 before a verb (행복하게 살고 싶어요). -하는 is for verbs."; },
            lDrop: function (w, r) { return q1(w, r) + "a verb stem ending in ㄹ drops 으: 놀 + -(으)ㄹ지 → 놀지, 만들 + -(으)ㄹ 거예요 → 만들 거예요."; },
            ryeomyeon: function (w, r) { return q1(w, r) + "\"you must not\" is -(으)면 안 되다: 먹으면 안 돼요. -(으)려면 means \"if you want to\"."; },
            endPart: function (w, r) { return q1(w, r) + "the sentence already ends here. A particle goes after a noun, not after an ending like -요 or -니다."; },
            selfSsi: function (w, r) { return q1(w, r) + "you don’t add 씨 or 님 to your own name. They show respect to other people."; },
            thingSi: function (w, r) { return q1(w, r) + "계시다 is for a person who is somewhere (선생님이 계세요). For a thing that a person has, such as time or a question, use 있으시다."; },
            jiPast: function (w, r) { return q1(w, r) + "“it has been … since” is -(으)ㄴ 지: 한국에 온 지 일 년이 됐어요."; },
            butJoin: function (w, r) { return q1(w, r) + "하지만 starts a new sentence. Inside one sentence, “but” is -지만 on the verb or adjective: 맵지만 맛있어요."; },
            timeE: function (w, r) { return q1(w, r) + "the time when something happens takes 에: 열 시에 자요, 일곱 시에 일어나요."; },
            whenNoun: function (w, r) { return q1(w, r) + "a noun goes straight before 때, with no 을/를: 방학 때, 생일 때."; },
            becauseN: function (w, r) { return q1(w, r) + "a noun goes straight before 때문: 해물 때문이에요, with no 을/를."; },
            yeotda: function (w, r) { return q1(w, r) + "after a noun ending in a vowel, 이었 is shortened to 였: 콘서트였다, 의사였어요."; },
            missPerson: function (w, r) { return q1(w, r) + "\"I miss someone\" is usually N이/가 보고 싶다: 친구가 보고 싶어요. 친구를 보고 싶어요 is also heard, so check it."; },
            futureGet: function (w, r) { return q1(w, r) + "with “I” and a future time (내일 …), -겠어요 sounds like a stiff announcement. To tell your plan, use -(으)ㄹ 거예요 (볼 거예요). The formal promise -겠습니다 is fine."; },
            goGet: function (w, r) { return q1(w, r) + "-아/어지다 means “become / get done”, so 가졌어요 does not mean “go”. For a plan to go somewhere, use 가요 (or 갈 거예요)."; },
            beoryeoSeo: function (w, r) { return q1(w, r) + "-아/어 버리다 adds “done for good” or regret. It does not fit a suggestion or a request, so just use -아/어서: 열어서 환기 좀 시키자."; },
            learned: function (w, r) { return q1(w, r) + "a native Korean teacher corrected this word in the same way in learners’ sentences."; },
            spellWord: function (w, r) { return q1(w, r) + "a common spelling mistake. The sound is close, but this is how the word is written."; },
            letsSelf: function (w, r) { return q1(w, r) + "-(으)ㅂ시다 means “let's” and asks the listener to join. When you are telling what you (저는) do, use the statement -ㅂ니다 / -습니다."; },
            dblPart: function (w, r) { return q1(w, r) + "two particles in a row. Use just one: 은/는 for the topic, 이/가 for the subject."; },
            helpObj: function (w, r) { return q1(w, r) + "도와주다 (help) and 초대하다 (invite) take an object, so the person takes 을/를, not 에게."; },
            feelGood: function (w, r) { return q1(w, r) + "a mood, a taste or the weather “is good”: use 좋다 (기분이 좋아요). 좋아하다 means “to like something”, and 좋아지다 means “to get better”."; },
            formFix: function (w, r) { return q1(w, r) + "this ending is attached a different way. Adjectives take the ending straight on the stem (좋습니다, 좋으면, 싶다), and verbs in the -다 style use -ㄴ다 / -는다 (한다, 먹는다); past forms just add -다 (샀다)."; },
            dictVerb: function (w, r) { return q1(w, r) + "this verb is left in its dictionary form (먹다). In the -다 style (diaries, essays), verbs take -ㄴ다 / -는다: 먹는다, 마신다, 산다. Adjectives stay as they are (행복하다), and a past event takes -았/었다 (줬다)."; },
            pastAfter: function (w, r) { return q1(w, r) + "-(으)ㄴ 후에 / 다음에 / 지 never takes the past tense, even for something that already happened: 본 후에 (after watching), 먹은 다음에, 읽은 지."; },
            thingTopic: function (w, r) { return q1(w, r) + "“the thing / doing it” is what the sentence is about, so it takes the topic marker 은/는 (스키 타는 것은 재미있어요). 을/를 needs a verb that acts on it."; } },
      ja: { irreg: function (w, r) { return q2(w, r) + "この動詞・形容詞は不規則活用で、-아/어 や -으- の前で語幹が変わります。ㅂ → 우/워（맵다 → 매워요）、ㄷ → ㄹ（듣다 → 들어요）、ㅅ 脱落（낫다 → 나았어요）、ㅎ 脱落（파랗다 → 파래요）、르 → ㄹㄹ（모르다 → 몰라요）。"; },
            vowelJoin: function (w, r) { return q2(w, r) + "語幹が -아/어 と同じ母音で終わるときは一つにまとめます：만나 + 아서 → 만나서、서 + 어요 → 서요、쓰 + 어요 → 써요。"; },
            nativeNum: function (w, r) { return q2(w, r) + "개・명・살・마리・시 などの助数詞には固有語の数（한、두、세 …）を使います：사과 세 개、열다섯 명、스물다섯 살。月は 시월・유월 です。"; },
            motAdj: function (w, r) { return q2(w, r) + "못 は「〜できない」で、動作に使います。「寒くない・よくない」のような状態の否定は 안 を使います：안 추워요、안 좋아요。"; },
            qTopic: function (w, r) { return q2(w, r) + "疑問詞（누구・뭐・어디）は新しい情報なので、話題の 은/는 ではなく主語の 이/가 を付けます：누가 왔어요? 뭐가 제일 좋아요?"; },
            quote: function (w, r) { return q2(w, r) + "間接話法は -다고 / -냐고 / -자고 / -(이)라고 で、余分な 라 は付けません：있다고、가냐고、먹자고、의사라고。動詞は -ㄴ/는다고（온다고）。"; },
            nikkaFeel: function (w, r) { return q2(w, r) + "あいさつ・お礼・おわび（반갑습니다・죄송합니다・감사합니다）の理由は -(으)니까 ではなく -아/어서 で言います：만나서 반갑습니다、늦어서 죄송합니다。"; },
            giveMe: function (w, r) { return q2(w, r) + "드리다 は目上の人に「差し上げる」です。誰かが自分にくれるときは 주다（目上なら 주셨어요）：엄마가 나한테 선물을 주셨어요。"; },
            placeAt: function (w, r) { return q2(w, r) + "ある・座る・掛かっている場所は 에서 ではなく 에 です：집에 있어요、의자에 앉으세요、벽에 걸려 있어요。에서 は動作をする場所です。"; },
            reoRyeogo: function (w, r) { return q2(w, r) + "-(으)러（〜しに）は 가다・오다・다니다 とだけ使います。それ以外の動詞には -(으)려고 を使います：일어나려고 알람을 맞췄어요、살을 빼려고 운동해요。"; },
            nde: function (w, r) { return q2(w, r) + "있다・없다 と動作動詞は -은데 ではなく -는데 です：있는데、먹는데。-(으)ㄴ데 は形容詞用です（좋은데、큰데）。"; },
            callTo: function (w, r) { return q2(w, r) + "전화하다 は相手に 에게 / 한테（または「〜と話す」の 와）を付けます。을/를 は使いません：친구에게 전화해요。"; },
            timeTake: function (w, r) { return q2(w, r) + "걸리다（時間がかかる）は時間が主語なので 이/가 を付けます：삼십 분이 걸려요。"; },
            carryObj: function (w, r) { return q2(w, r) + "가지다 / 가지고 가다 は目的語をとるので、持つ物には 을/를 を付けます：우산을 가지고 나갔어요。"; },
            byMeans: function (w, r) { return q2(w, r) + "交通手段は (으)로 で表します：지하철로 가요、버스로 와요。에서 だと「地下鉄の中で」の意味になります。"; },
            withPerson: function (w, r) { return q2(w, r) + "一緒にする相手は 같이 の前で 와/과（하고、(이)랑）を付けます：친구와 같이 영화를 봤어요。"; },
            transObj: function (w, r) { return q2(w, r) + "この動詞は目的語をとるので、이/가 ではなく 을/를 を付けます：한국어를 공부하고 싶어요、친구를 만났어요。"; },
            pastWord: function (w, r) { return q2(w, r) + "文に時（어제、어렸을 때）があるので、語尾は過去形です：운동을 했어요、놀고 있었어요。今も続くことなら確認してください。"; },
            likeAdj: function (w, r) { return q2(w, r) + "好きな人が書かれていないときは、것이 には 좋아하다 ではなく 좋다 を使います：혼자 사는 것이 좋지만。「〜するのが好き」なら 저는 … 것을 좋아해요。"; },
            borrowOnce: function (w, r) { return q2(w, r) + "빌리다 だけで「借りる」という意味なので、받다 は付けません：친구에게 돈을 빌렸어요。「貸す」は 빌려주다 です。"; },
            beAdj: function (w, r) { return q2(w, r) + "재미있다・맛있다 はそれだけで述語になるので、語尾を直接付けます：영화가 재미있었어요。物の説明に -게 있다 は使いません。"; },
            asSoonAs: function (w, r) { return q2(w, r) + "「〜するとすぐ」は -자마자 です：일어나자마자 샤워했어요。일어나서 바로 も自然です。"; },
            pastBecause: function (w, r) { return q2(w, r) + "理由ももう終わったことなので、現在形の -기 때문에 は合いません。-아/어서 が自然です（비가 와서）。비가 왔기 때문에 も正しいですが、かたい言い方です。"; },
            jiTime: function (w, r) { return q2(w, r) + "-(으)ㄴ 지（〜してから）では、期間が主語なので 이/가 を付け、동안 は使いません：공부한 지 일 년이 됐어요。「一年間」は 일 년 동안 공부했어요 です。"; },
            timeAt: function (w, r) { return q2(w, r) + "起きる・着く・出発するは一瞬のことなので、時刻には 에 を付けます：일곱 시에 일어나요。부터（〜から）は続くことに使います：일곱 시부터 공부해요。"; },
            interestIn: function (w, r) { return q2(w, r) + (/게$/.test(r) ? "関心の対象が人のときは 에게 を付けます：친구에게 관심이 있어요。主語は 관심이 です。" : "関心の対象には 에 を付けます：한국어에 관심이 있어요。主語は 관심이 です。"); },
            adnNoun: function (w, r) { return q2(w, r) + "後ろの名詞を説明するので、-게 ではなく -는 / -(으)ㄴ を使います：맛있는 냄새、좋은 냄새。-게 は動詞を説明します：맛있게 먹었어요。"; },
            giveTo: function (w, r) { return q2(w, r) + "에게서 は「〜から」、주다 は「〜にあげる」なので、一緒に使えません。自分がしてあげたなら 친구에게 빌려줬어요 / 가르쳐 줬어요、受けた側なら 친구에게서 빌렸어요 / 배웠어요 です。どちらの意味か確認してください。"; },
            untilPart: function (w, r) { return q2(w, r) + "까지 だけで「〜まで」という意味なので、에 は付けません：저녁까지 일했어요、집까지 버스를 탔어요。"; },
            askTo: function (w, r) { return q2(w, r) + "질문하다（質問する）の相手には 에게、目上の人には 께 を付けます：선생님께 질문했어요、친구에게 질문했어요。"; },
            thanCmp: function (w, r) { return q2(w, r) + "比べる相手には 보다（〜より）を付けます：동생은 저보다 키가 커요。"; },
            sendTo: function (w, r) { return q2(w, r) + "手紙を受け取る人には 에게 を付けます：저는 친구에게 편지를 썼어요。友だちが書いたなら 친구가 저에게 편지를 썼어요 です。"; },
            giveToN: function (w, r) { return q2(w, r) + "에게서 は「〜から」、주다 は「〜にあげる」です。あげたなら 친구에게 선물을 줬어요、もらったなら 친구에게서 선물을 받았어요 です。どちらの意味か確認してください。"; },
            wordsOf: function (w, r) { return q2(w, r) + "先生の言葉を聞くという意味なので、이/가 を付けずに 선생님 말씀을 と言います：선생님 말씀을 잘 들으세요。이/가 を付けると、先生が聞く側になります。"; },
            teachLearn: function (w, r) { return q2(w, r) + "배우다 は「習う」、가르치다 は「教える」です。教えてくれた：친구가 저에게 한국어를 가르쳐 줬어요。習った：친구에게 한국어를 배웠어요。"; },
            pastBut: function (w, r) { return q2(w, r) + "過去のこと（어제）なので、-지만 の前も過去形にします：어제 비가 왔지만 밖에 나갔어요。"; },
            futureIf: function (w, r) { return q2(w, r) + "これからのことの条件は、過去の -았/었- を付けずに -(으)면 を使います：내일 시간이 있으면 같이 갈 거예요。-았/었으면 は願いに使います：시간이 있었으면 좋겠어요。"; },
            thanksBecause: function (w, r) { return q2(w, r) + "お礼やおわび（고맙다、감사하다、미안하다、죄송하다）の理由は、-기 때문에 ではなく -아/어서 で言います：도와줘서 고마웠어요、늦어서 죄송합니다。"; },
            adjHada: function (w, r) { return q2(w, r) + "친절하다、피곤하다、조용하다 は一つの形容詞なので、間に 을 を入れません：그 사람은 저에게 친절해요。"; },
            goSeo: function (w, r) { return q2(w, r) + "行って・来て、そこで何かをするときは -아/어서 を使います：집에 와서 같이 저녁을 먹었어요。-고 は二つのことを並べるだけです。"; },
            sickState: function (w, r) { return q2(w, r) + "病気にかかった状態が続いているので、-아/어 있다 を使います：감기에 걸려 있어요。普段は 감기에 걸렸어요 が一番よく使われます。"; },
            aboutE: function (w, r) { return q2(w, r) + "「〜について」は N에 대해(서) で、에 を使います：이 문제에 대해서 잘 몰라요。"; },
            giveTake: function (w, r) { return q2(w, r) + "주고받다 は「やり取りする」という意味なので、相手には 와/과 を付けます：친구와 선물을 주고받았어요。"; },
            answerTo: function (w, r) { return q2(w, r) + "대답하다（答える）には 에 を使い、だれの質問かは 제 / 내 で表します：친구가 제 질문에 대답했어요。"; },
            toPerson: function (w, r) { return q2(w, r) + "에게서 は「〜から」です。電話や話の相手には 에게 を付けます：친구가 저에게 전화를 했어요。에게서 は 받다 と使います：친구에게서 전화를 받았어요。"; },
            ifFuture: function (w, r) { return q2(w, r) + "오늘 と -(으)면 なら、まだ起きていないことなので、結果は -(으)ㄹ 거예요 です：오늘은 날씨가 좋으면 산책할 거예요。もうしたことなら 날씨가 좋아서 산책했어요 と言います。"; },
            angryAt: function (w, r) { return q2(w, r) + "화 は 내다 か 나다 と使います。화를 내다 は「（人に）怒る」、화가 나다 は「腹が立つ」です：저에게 화를 냈어요。"; },
            likeMind: function (w, r) { return q2(w, r) + "「気に入る」は N이/가 마음에 들다 です。人や物に 이/가、마음 に 에 を付けます：그 사람이 마음에 들었어요。"; },
            jiSince: function (w, r) { return q2(w, r) + "「〜してから（…になる）」は -고 ではなく -(으)ㄴ 지 です：배우기 시작한 지 1년이 됐어요。"; },
            futureBecause: function (w, r) { return q2(w, r) + "まだ起きていないこと（내일）なので、理由も過去形にしません：비가 올 것이기 때문에。会話では 비가 올 거니까 がより自然です。"; },
            notPastPlan: function (w, r) { return q2(w, r) + "今日や明日の予定は -(으)ㄹ 거예요 です：나가지 않을 거예요。-(으)ㄹ 거였어요 は「〜するつもりだった（が変わった）」という意味です。"; },
            haveSubj: function (w, r) { return q2(w, r) + "있다 / 없다（ある・ない）では、持っているものに 을/를 ではなく 이/가 を付けます：습관이 있어요、시간이 없어요。"; },
            usedTo: function (w, r) { return q2(w, r) + "익숙하다 / 익숙해지다（慣れている・慣れる）には 에 を使います：한국 생활에 익숙해졌어요。"; },
            agreeTo: function (w, r) { return q2(w, r) + "동의하다（同意する）には 에 を使い、だれの意見かは 의 で表します：친구의 의견에 동의했어요。"; },
            sendWith: function (w, r) { return q2(w, r) + "受け取る人には 에게 を付けます：친구에게 이메일을 보냈어요。二人で一緒に送ったなら 친구와 같이 이메일을 보냈어요 と言います。"; },
            meetObj: function (w, r) { return q2(w, r) + "만나다（会う）には 에게 ではなく 을/를（または 와/과）を使います：친구를 만나러 갔어요。"; },
            helpSo: function (w, r) { return q2(w, r) + "-도록 の前の動作をする人には 이/가 を付けます：제가 한국어를 배우도록 도와줬어요。저를 도와줬어요 とも言えます。"; },
            mistakeIn: function (w, r) { return q2(w, r) + "間違いが起きる分野には 에서 を使います：문법에서 실수를 많이 해요。"; },
            promiseWith: function (w, r) { return q2(w, r) + "約束は「〜との約束」なので N와/과의 약속 と言います：저와의 약속을 지키지 않았어요。"; },
            honTo: function (w, r) { return q2(w, r) + "에게 / 한테 も間違いではありませんが、目上の人には 께 がより合います。드리다 と使うときは特にそうです：부모님께 선물을 드렸어요。"; },
            promiseDo: function (w, r) { return q2(w, r) + "약속（約束）には 하다 を使います：친구와 약속을 했어요。만나다 は人に会うときの言葉です：친구를 만났어요。"; },
            lookUp: function (w, r) { return q2(w, r) + "調べるものには 을/를、調べる場所である辞書には 에서 を付けます：모르는 단어를 사전에서 찾아봐요。"; },
            futureBut: function (w, r) { return q2(w, r) + "내일 はまだ来ていないので、왔지만（来たけれど）は合いません。「雨が降っても」は -더라도 や -아/어도 で言います：비가 오더라도、비가 와도。"; },
            rainSeo: function (w, r) { return q2(w, r) + "過去のことの理由をそのまま言うときは -아/어서 が自然です：비가 와서 집에 있었어요。-(으)니까 を使うなら過去形が合います：비가 왔으니까。"; },
            photoFor: function (w, r) { return q2(w, r) + "だれかのために何かをするときは -아/어 주다 を使います：친구가 저에게 사진을 찍어 줬어요。写真に写っているのが自分なら 제 사진을 찍었어요 とも言えます。"; },
            meetSeo: function (w, r) { return q2(w, r) + "会って、そのまま一緒に次のことをしたので、二つの動作はつながっています。-아/어서 を使います：친구를 만나서 같이 밥을 먹었어요。-고 は別々の動作を並べるだけです。"; },
            skillObj: function (w, r) { return q2(w, r) + "잘하다 / 못하다（上手だ・下手だ）には 이/가 ではなく 을/를 を使います：한국어를 잘 못해요。"; },
            funSubj: function (w, r) { return q2(w, r) + "재미있다・어렵다・쉽다 では、面白いものや難しいものに 이/가 を付けます：한국어를 배우는 것이 재미있어요。"; },
            toGive: function (w, r) { return q2(w, r) + "에게서 は「〜から」ですが、보내다（送る）や 가르치다（教える）は「〜に」です：친구에게 편지를 보냈어요。受け取った側なら 친구에게서 편지를 받았어요 / 한국어를 배웠어요 と言います。"; },
            doPart: function (w, r) { return q2(w, r) + "도（〜も）は 은/는・이/가・을/를 の代わりに使うので、一緒には付けません：나도、친구도。"; },
            forExample: function (w, r) { return q2(w, r) + "「例えば」は決まった言い方で、예를 들어 または 예를 들면 です。過去形にはしません。"; },
            anSpell: function (w, r) { return q2(w, r) + "안 と 않 は発音が同じです。안 は動詞の前（안 돼요、안 가요）、않 は -지 の後（가지 않아요）に使います。"; },
            iraseo: function (w, r) { return q2(w, r) + "母音で終わる名詞には -라서 を付けます：7시라서、친구라서。パッチムがあれば -이라서 です：학생이라서。"; },
            pastOnce: function (w, r) { return q2(w, r) + "過去形は語幹に -았/었- を一度だけ付けます：먹 + 었어요 → 먹었어요。"; },
            loseObj: function (w, r) { return q2(w, r) + "잃다（失う）・잊다（忘れる）・놓치다（逃す）は目的語をとるので、失うものや忘れるものに 을/를 を付けます：지갑을 잃어버렸어요、기회를 놓쳤어요。"; },
            giBecause: function (w, r) { return q2(w, r) + "때문에 の前では、動詞や形容詞に -기 を付けます：좋기 때문에、오기 때문에。過去は 좋았기 때문에。直接付けられるのは名詞だけです：날씨 때문에。"; },
            midEnd: function (w, r) { return q2(w, r) + "-었어 は文を終える形です。理由を言って続けるなら -아/어서 を使います：못 가서 아쉬웠다。二つの文のつもりなら、最初の文の後に句点を付けます。"; },
            adnShape: function (w, r) { return q2(w, r) + "名詞の前では、形容詞は -(으)ㄴ（예쁜 꽃、매운 음식）、있다 / 없다 の付く語は -는（맛있는 빵、재미있는 영화）になります。"; },
            wantGo: function (w, r) { return q2(w, r) + "「〜したい」はいつも -고 싶다 です：가고 싶어요、먹고 싶어요。-(으)려고 は「〜しようと」の意味で、後に別の動作が続きます。"; },
            whenShape: function (w, r) { return q2(w, r) + "時を表す語によって動詞の形が決まっています：갈 때（〜とき）、본 후에（〜した後）、먹기 전에（〜する前）。"; },
            jiNot: function (w, r) { return q2(w, r) + "長い否定形では 않다 の前に -지 が必要です：맛있지 않아요、가지 않아요。"; },
            malda: function (w, r) { return q2(w, r) + "「〜しないでください」は -지 마세요 か -지 말아 주세요 です。-지 않다 は「〜しない」と述べるだけです。"; },
            notNoun: function (w, r) { return q2(w, r) + "名詞の否定は 이/가 아니에요 です：학생이 아니에요。안 は名詞ではなく、動詞や形容詞の前に使います。"; },
            anPlace: function (w, r) { return q2(w, r) + "「名詞 + 하다」の動詞では、안 は 하다 のすぐ前に入ります：공부 안 해요、운동 안 했어요。"; },
            sinoUnit: function (w, r) { return q2(w, r) + "년（年）、월（月）、분（分）には漢数詞 일、이、삼 … を使います：일 년、오월、십 분。"; },
            counterFor: function (w, r) { return q2(w, r) + "数えるものによって助数詞が変わります：動物は 마리（고양이 두 마리）、本は 권（책 네 권）、物は 개。"; },
            timeNoE: function (w, r) { return q2(w, r) + "어제、오늘、내일、매일、지금 には 에 を付けません。ほかの時の言葉には付けます：월요일에、주말에、아침에。"; },
            honVerb: function (w, r) { return q2(w, r) + "目上の人については、ふつう敬語を使います：할머니가 주무세요、선생님이 드세요、선생님께 드렸어요、성함이 어떻게 되세요?"; },
            honSelf: function (w, r) { return q2(w, r) + "-(으)시- や 드시다 は相手を高める言葉なので、自分のことには使いません：저는 커피를 마셔요、제가 가겠어요。"; },
            useTool: function (w, r) { return q2(w, r) + "使う道具には (으)로 を付けます：젓가락으로 먹어요、펜으로 써요。을/를 だと「箸を食べる」という意味になります。"; },
            whoForm: function (w, r) { return q2(w, r) + "누구 は 가 の前で形が変わります：누가 왔어요? 「だれの」は 누구 だけです：누구 거예요?"; },
            partShape: function (w, r) { return q2(w, r) + "助詞の形は名詞の最後の文字で決まります：母音の後は 친구와、우유랑、버스로、パッチムの後は 선생님과、동생이랑、집으로。ㄹ の後は 로（지하철로）です。同じ働きの助詞は重ねません。"; },
            myForm: function (w, r) { return q2(w, r) + "「私の」は 제（丁寧）、내（くだけた言い方）です：제 이름、내 친구。저 と 나 は「私」です。"; },
            wantSay: function (w, r) { return q2(w, r) + "ほかの人がしたいことを言うときは -고 싶어 하다 を使います：동생은 의사가 되고 싶어 해요。"; },
            suShape: function (w, r) { return q2(w, r) + "수 있다 / 없다 の前では、動詞は -(으)ㄹ になります：말할 수 있어요、읽을 수 없어요。"; },
            juda: function (w, r) { return q2(w, r) + "だれかのために何かをするとき、주다 は 서 を入れずに -아/어 に続けます：도와줬어요、알려 주세요。"; },
            advForm: function (w, r) { return q2(w, r) + "動作を説明する語は -게 になります（예쁘게 썼어요、맛있게 먹었어요）。많이、빨리、조용히 のような形もあります。名詞の前では 예쁜、많은 です。"; },
            haeNoun: function (w, r) { return q2(w, r) + "필요、중요、유명 には 이다 ではなく 하다 を付けます：필요해요、중요해요、유명해요。"; },
            negPair: function (w, r) { return q2(w, r) + "밖에、아무도、아무것도、별로、전혀、한 번도 は否定の形と一緒に使います：아무도 없어요、별로 안 좋아해요。아직 も、まだしていないことは否定で言います：아직 안 먹었어요。"; },
            mustHae: function (w, r) { return q2(w, r) + "「〜しなければならない」は -아/어야 하다 か -아/어야 되다 です：숙제를 해야 해요、일찍 일어나야 돼요。"; },
            julAlda: function (w, r) { return q2(w, r) + "やり方を知っていることは -(으)ㄹ 줄 알다 / 모르다 です：수영할 줄 알아요、운전할 줄 몰라요。있다 / 없다 は -(으)ㄹ 수 と使います。"; },
            beNoun: function (w, r) { return q2(w, r) + "国籍や年齢を言うときは 이에요 / 예요 を使います：미국 사람이에요、열 살이에요。있어요 は「ある・いる」という意味です。"; },
            keonyeong: function (w, r) { return q2(w, r) + "커녕（〜どころか）は助詞なので名詞に付けて書きます。ふつうは 은/는커녕 の形です：밥은커녕 물도 못 마셨어요。"; },
            nightTime: function (w, r) { return q2(w, r) + "밤、낮、새벽、오전、오후 はそれ自体が時を表すので、때 ではなく 에 を付けます：밤에、낮에。（저녁때 と 점심때 は決まった言葉です。）"; },
            likeHow: function (w, r) { return q2(w, r) + "처럼（〜のように）は名詞に直接付けます：친구처럼。動詞の後では -는 것처럼 を使います：이야기하는 것처럼。"; },
            through: function (w, r) { return q2(w, r) + "통해서（〜を通じて）の前には 을/를 が必要です：친구를 통해서、인터넷을 통해서。"; },
            thingE: function (w, r) { return q2(w, r) + "에게 は人や動物に使います。場所・組織・物には 에 を使います：학교에、회사에、건강에。"; },
            geBoda: function (w, r) { return q2(w, r) + "게 は 것이 の縮約なので、後に 보다 は付きません。比べるときは -는 것보다 を使います：가르치는 것보다。"; },
            geMaryeon: function (w, r) { return q2(w, r) + "「〜するものだ、当然〜になる」は -게 마련이다（または -기 마련이다）です。-는 게 마련이다 とは言いません：쌓이게 마련이에요。"; },
            kkayo: function (w, r) { return q2(w, r) + "一緒にしようと誘うときは -(으)ㄹ까요? を使います：같이 갈까요? -(으)ㄹ게요 は自分の意志を伝える形で、質問には使いません。"; },
            verbPair: function (w, r) { return q2(w, r) + "韓国語では、物によって使う動詞が違います：신발을 신다、모자를 쓰다、옷을 입다、피아노를 치다、축구를 하다、시험을 보다、버스를 타다。"; },
            jamaja: function (w, r) { return q2(w, r) + "-자마자（〜するとすぐ）は語幹に直接付けます：먹자마자、끝나자마자。"; },
            lDropDa: function (w, r) { return q2(w, r) + "語幹が ㄹ で終わるとき、-ㄴ다 の前で ㄹ が落ちます：들다 → 든다、만들다 → 만든다、살다 → 산다。"; },
            noObj: function (w, r) { return q2(w, r) + "この動詞は目的語をとりません。終わるもの、来るもの、生じるもの、必要なものは主語なので 이/가 を付けます：수업이 끝나요、전화가 왔어요、여행이 기대돼요。"; },
            thingObj: function (w, r) { return q2(w, r) + "あげるもの、抱くもの、持っているものは目的語なので 을/를 を付けます：엄마가 시계를 줬어요、인형을 껴안았어요、꿈을 가지고 있어요。"; },
            honSi: function (w, r) { return q2(w, r) + "께서 は相手を高める助詞なので、動詞にも -(으)시- を付けます：할머니께서 선물을 주셨어요。高めないなら 이/가 と普通の動詞を使います：엄마가 줬어요。"; },
            adnPres: function (w, r) { return q2(w, r) + "習慣や気持ちは続いているものなので、前の動詞には -는 を付けます：밥을 먹는 습관、걱정하는 마음。-(으)ㄴ は一度終わった動作を表します。"; },
            mustBe: function (w, r) { return q2(w, r) + "「〜に違いない」は -(으)ㄹ 게 틀림없다 と言います：나빠질 게 틀림없다、비가 올 게 틀림없다。"; },
            giBefore: function (w, r) { return q2(w, r) + "「〜する前に」は -기 전에 です：먹기 전에、자기 전에。動詞には -(으)ㄴ や -는 ではなく -기 を付けます。"; },
            futAdn: function (w, r) { return q2(w, r) + "まだ起きていないこと（내일）なので、名詞の前の動詞には -(으)ㄹ を付けます：내일 먹을 음식。"; },
            adnNow: function (w, r) { return q2(w, r) + "今していること（지금）なので -는 を使います：지금 읽는 책。읽은 책 は読み終わった本です。"; },
            langRo: function (w, r) { return q2(w, r) + "話したり書いたりする言語には (으)로 を付けます：한국어로 말해 주세요。"; },
            geDoe: function (w, r) { return q2(w, r) + "動作が「〜するようになった」は -게 되다 です：매운 음식을 잘 먹게 됐어요。-아/어지다 は形容詞に使います：좋아졌어요。"; },
            becomeJi: function (w, r) { return q2(w, r) + "形容詞で「〜くなる」は -아/어지다 で、一語で書きます：추워졌어요、좋아졌어요、친해졌어요。"; },
            doorPass: function (w, r) { return q2(w, r) + "ドアが自分で動作をするわけではないので 닫히다 / 열리다 を使います：문이 닫혔어요。人がするときは 문을 닫았어요 です。"; },
            catchAct: function (w, r) { return q2(w, r) + "잡히다・닫히다・열리다・들리다 は目的語をとりません。을/를 があるときは 잡다・닫다・열다・듣다 を使います：도둑을 잡았어요、문을 닫았어요。"; },
            hearPass: function (w, r) { return q2(w, r) + "音は「聞こえる」ものなので 들리다 を使います：소리가 잘 안 들려요。듣다 では音が目的語です：소리를 들어요。"; },
            stemMix: function (w, r) { return q2(w, r) + "語尾が動詞・形容詞の違う形に付いています。辞書形から -다 を取った形に語尾を付けます：쉬다 → 쉬고、쉬었어요、쉴까요?"; },
            frObj: function (w, r) { return q2(w, r) + "この動詞の対象になるものは目的語なので、을/를 を付けます：책을 읽어요、숙제를 했어요。"; },
            frMeet: function (w, r) { return q2(w, r) + "会う・待つ・愛する相手は動詞の目的語なので、에게 ではなく 을/를 を付けます：친구를 만나요、친구를 기다려요。"; },
            dictPart: function (w, r) { return q2(w, r) + (/[을를]$/.test(r) ? "この動詞は普通、目的語が必要です。目的語には 을/를 を付けます。" : /에게$/.test(r) ? "この動詞では、相手に普通 을/를 ではなく 에게 を付けます。" : /에$/.test(r) ? "この動詞は普通、을/를 ではなく 에 と一緒に使います。" : /[와과]$/.test(r) ? "この動詞では、相手に普通 을/를 ではなく 와/과 を付けます。" : "この動詞は普通、目的語（을/를）を取りません。変わるもの、起こることには 이/가 を付けます。"); },
            frSubj: function (w, r) { return q2(w, r) + "これは文の主語（どんな状態か、だれがするか）なので、을/를 や 에 ではなく 이/가 を付けます：가방이 비싸요、문이 열려요、동생이 자요。"; },
            frTo: function (w, r) { return q2(w, r) + "話す・書く・あげる相手には 에게 / 한테 を付けます（目上の人には 께）：친구에게 말해요、선생님께 연락해요。"; },
            frWith: function (w, r) { return q2(w, r) + "この動詞は二人で行うことなので、相手に 와/과（または 하고、(이)랑）を付けます：친구와 싸웠어요、동생과 함께 가요。"; },
            frAt: function (w, r) { return q2(w, r) + "この動詞は 에 と一緒に使います：공항에 도착해요、회의에 참석해요、의자에 앉아요。"; },
            frPlace: function (w, r) { return q2(w, r) + "何かをする場所には 에서 を付けます：도서관에서 공부해요、학교에서 배워요。"; },
            frWhen: function (w, r) { return q2(w, r) + "何かをする時には 에 を付けます：토요일에 만나요、밥을 먹은 후에、자기 전에。"; },
            frBy: function (w, r) { return q2(w, r) + "乗り物などの移動手段には (으)로 を付けます：버스로 가요、지하철로 왔어요。버스를 타고 가요 とも言えます。"; },
            frFrom: function (w, r) { return q2(w, r) + "もらう・習う相手には 에게서 / 한테서（または 에게 / 한테）を付けます：친구에게서 선물을 받았어요。"; },
            sitState: function (w, r) { return q2(w, r) + "動作の後に続いている姿勢や状態には -아/어 있다 を使います：의자에 앉아 있어요、문이 열려 있어요。-고 있다 は動作の最中を表します。"; },
            sleepObj: function (w, r) { return q2(w, r) + "잠 には 하다 ではなく 자다 を使います：잠을 자요、잠을 자고 싶어요。"; },
            dblObj: function (w, r) { return q2(w, r) + "一つの動詞に 을/를 は一つだけです。한국어 공부를 해요 または 한국어를 공부해요 と言います。"; },
            feelSelf: function (w, r) { return q2(w, r) + "自分の気持ちには形容詞を使います：정말 기뻤어요。기뻐하다 は他の人の様子を表します：친구가 기뻐했어요。"; },
            challengeE: function (w, r) { return q2(w, r) + "도전하다 には 을/를 ではなく 에 を使います：새로운 것에 도전해요。相手が人なら 에게 です。"; },
            hardMeet: function (w, r) { return q2(w, r) + "苦労は「経験する」ものなので 겪다 を使います：어려움을 겪었어요。만나다 は主に人に使います。"; },
            pastAdn: function (w, r) { return q2(w, r) + "もう終わったことなので、名詞の前は -(으)ㄴ です：어제 만난 친구、어제 먹은 빵。-는 は今のことや習慣に使います：자주 만나는 친구。"; },
            expAdn: function (w, r) { return q2(w, r) + "経験は過去連体形の -(으)ㄴ 적이 있다/없다 です：일한 적이 있어요、먹은 적이 없어요。"; },
            adjAdn: function (w, r) { return q2(w, r) + "-하다 形容詞は名詞の前で -한（조용한 곳）、動詞の前で -하게（행복하게 살고 싶어요）。-하는 は動詞の形です。"; },
            lDrop: function (w, r) { return q2(w, r) + "ㄹ語幹の動詞は 으 が付きません：놀지、만들 거예요。"; },
            ryeomyeon: function (w, r) { return q2(w, r) + "「〜してはいけない」は -(으)면 안 되다 です：먹으면 안 돼요。-(으)려면 は「〜しようとするなら」。"; },
            endPart: function (w, r) { return q2(w, r) + "文はここで終わっています。助詞は名詞の後に付け、-요 や -니다 などの語尾の後には付けません。"; },
            selfSsi: function (w, r) { return q2(w, r) + "自分の名前には 씨 や 님 を付けません。相手を高める言葉です。"; },
            thingSi: function (w, r) { return q2(w, r) + "계시다 は「人がいる」ときの言葉です（선생님이 계세요）。時間や質問など、人が持っているものには 있으시다 を使います。"; },
            jiPast: function (w, r) { return q2(w, r) + "「〜してから…になる」は -(으)ㄴ 지 です：한국에 온 지 일 년이 됐어요。"; },
            butJoin: function (w, r) { return q2(w, r) + "하지만 は新しい文の始めに使います。一つの文の中の「〜が、〜けど」は動詞・形容詞に -지만 を付けます：맵지만 맛있어요。"; },
            timeE: function (w, r) { return q2(w, r) + "何かをする時刻には 에 を付けます：열 시에 자요、일곱 시에 일어나요。"; },
            whenNoun: function (w, r) { return q2(w, r) + "名詞は 을/를 を付けずに 때 の前に置きます：방학 때、생일 때。"; },
            becauseN: function (w, r) { return q2(w, r) + "名詞は 을/를 を付けずに 때문 の前に置きます：해물 때문이에요。"; },
            yeotda: function (w, r) { return q2(w, r) + "母音で終わる名詞の後では 이었 は 였 に縮めます：콘서트였다、의사였어요。"; },
            missPerson: function (w, r) { return q2(w, r) + "「会いたい」は普通 N이/가 보고 싶다 です：친구가 보고 싶어요。친구를 보고 싶어요 も聞くので確認してください。"; },
            futureGet: function (w, r) { return q2(w, r) + "「私」が主語で未来（내일 …）のとき、-겠어요 は堅い宣言のように聞こえます。予定を言うときは -(으)ㄹ 거예요（볼 거예요）を使います。改まった約束の -겠습니다 は問題ありません。"; },
            goGet: function (w, r) { return q2(w, r) + "-아/어지다 は「〜になる・〜される」なので、가졌어요 は「行く」の意味になりません。どこかへ行く予定は 가요（または 갈 거예요）を使います。"; },
            beoryeoSeo: function (w, r) { return q2(w, r) + "-아/어 버리다 は「〜してしまう」（完全に終わる・残念な気持ち）を加えます。誘いやお願いには合わないので、-아/어서 だけにします：열어서 환기 좀 시키자。"; },
            learned: function (w, r) { return q2(w, r) + "韓国語ネイティブの先生が、学習者の文でこの語を同じように直しています。"; },
            spellWord: function (w, r) { return q2(w, r) + "よくあるつづりの間違いです。音は近いですが、この単語はこう書きます。"; },
            letsSelf: function (w, r) { return q2(w, r) + "-(으)ㅂ시다 は「〜しましょう」と相手を誘う形です。自分（저는）がすることを伝えるときは -ㅂ니다 / -습니다 を使います。"; },
            dblPart: function (w, r) { return q2(w, r) + "助詞が二つ続いています。一つだけにします（話題は 은/는、主語は 이/가）。"; },
            helpObj: function (w, r) { return q2(w, r) + "도와주다（手伝う）と 초대하다（招待する）は目的語をとるので、人には 에게 ではなく 을/를 を付けます。"; },
            feelGood: function (w, r) { return q2(w, r) + "気分・味・天気が「よい」は 좋다 を使います（기분이 좋아요）。좋아하다 は「〜が好きだ」、좋아지다 は「よくなる」です。"; },
            formFix: function (w, r) { return q2(w, r) + "語尾の付け方が違います。形容詞は語幹に直接付けます（좋습니다、좋으면、싶다）。動詞の -다 体は -ㄴ다 / -는다（한다、먹는다）、過去形は -다 を付けるだけです（샀다）。"; },
            dictVerb: function (w, r) { return q2(w, r) + "動詞が辞書形（먹다）のままです。-다 体（日記・作文）では動詞に -ㄴ다 / -는다 を付けます：먹는다、마신다、산다。形容詞はそのまま（행복하다）、過去のことは -았/었다（줬다）です。"; },
            pastAfter: function (w, r) { return q2(w, r) + "-(으)ㄴ 후에 / 다음에 / 지 は、すでに起きたことでも過去形にしません：본 후에（見た後で）、먹은 다음에、읽은 지。"; },
            thingTopic: function (w, r) { return q2(w, r) + "「〜すること」が文の話題なので、話題の 은/는 を付けます（스키 타는 것은 재미있어요）。을/를 はそれに働きかける動詞が必要です。"; } },
      zh: { irreg: function (w, r) { return q3(w, r) + "这个动词或形容词是不规则的，在 -아/어 和 -으- 前词干会变化。ㅂ → 우/워（맵다 → 매워요），ㄷ → ㄹ（듣다 → 들어요），ㅅ 脱落（낫다 → 나았어요），ㅎ 脱落（파랗다 → 파래요），르 → ㄹㄹ（모르다 → 몰라요）。"; },
            vowelJoin: function (w, r) { return q3(w, r) + "词干的最后一个元音和 -아/어 相同时要合在一起：만나 + 아서 → 만나서，서 + 어요 → 서요，쓰 + 어요 → 써요。"; },
            nativeNum: function (w, r) { return q3(w, r) + "개、명、살、마리、시 等量词要用固有词数字（한、두、세 …）：사과 세 개、열다섯 명、스물다섯 살。月份说 시월、유월。"; },
            motAdj: function (w, r) { return q3(w, r) + "못 是“不能（做）”，用于动作。说“不冷、不好”这种状态的否定用 안：안 추워요、안 좋아요。"; },
            qTopic: function (w, r) { return q3(w, r) + "疑问词（누구、뭐、어디）是新信息，所以用主语助词 이/가，不用话题助词 은/는：누가 왔어요? 뭐가 제일 좋아요?"; },
            quote: function (w, r) { return q3(w, r) + "间接引语用 -다고 / -냐고 / -자고 / -(이)라고，不再加 라：있다고、가냐고、먹자고、의사라고。动词用 -ㄴ/는다고（온다고）。"; },
            nikkaFeel: function (w, r) { return q3(w, r) + "问候、感谢、道歉（반갑습니다、죄송합니다、감사합니다）的原因用 -아/어서，不用 -(으)니까：만나서 반갑습니다、늦어서 죄송합니다。"; },
            giveMe: function (w, r) { return q3(w, r) + "드리다 是“给（尊敬的人）”。别人给自己东西时用 주다（对方是长辈就用 주셨어요）：엄마가 나한테 선물을 주셨어요。"; },
            placeAt: function (w, r) { return q3(w, r) + "表示在哪里存在、坐着、挂着时用 에，不用 에서：집에 있어요、의자에 앉으세요、벽에 걸려 있어요。에서 用于做动作的地点。"; },
            reoRyeogo: function (w, r) { return q3(w, r) + "-(으)러（去做……）只和 가다、오다、다니다 一起用。其他动词用 -(으)려고：일어나려고 알람을 맞췄어요、살을 빼려고 운동해요。"; },
            nde: function (w, r) { return q3(w, r) + "있다、없다 和动作动词用 -는데，不用 -은데：있는데、먹는데。-(으)ㄴ데 用于形容词（좋은데、큰데）。"; },
            callTo: function (w, r) { return q3(w, r) + "전화하다 的对象用 에게 / 한테（或表示“和…通话”的 와），不用 을/를：친구에게 전화해요。"; },
            timeTake: function (w, r) { return q3(w, r) + "걸리다（花时间）以时间为主语，所以用 이/가：삼십 분이 걸려요。"; },
            carryObj: function (w, r) { return q3(w, r) + "가지다 / 가지고 가다 需要宾语，所带的东西用 을/를：우산을 가지고 나갔어요。"; },
            byMeans: function (w, r) { return q3(w, r) + "交通方式用 (으)로：지하철로 가요、버스로 와요。用 에서 会变成“在地铁里”。"; },
            withPerson: function (w, r) { return q3(w, r) + "一起做事的人在 같이 前用 와/과（或 하고、(이)랑）：친구와 같이 영화를 봤어요。"; },
            transObj: function (w, r) { return q3(w, r) + "这个动词需要宾语，所以用 을/를，不用 이/가：한국어를 공부하고 싶어요、친구를 만났어요。"; },
            pastWord: function (w, r) { return q3(w, r) + "句子里有时间（어제、어렸을 때），所以词尾要用过去式：운동을 했어요、놀고 있었어요。如果说的是现在仍然如此的事，请再确认。"; },
            likeAdj: function (w, r) { return q3(w, r) + "没有写出“谁喜欢”时，것이 后面用 좋다（好），不用 좋아하다：혼자 사는 것이 좋지만。要说“我喜欢做……”用 저는 … 것을 좋아해요。"; },
            borrowOnce: function (w, r) { return q3(w, r) + "빌리다 本身就是“借入”，不需要再加 받다：친구에게 돈을 빌렸어요。“借出”是 빌려주다。"; },
            beAdj: function (w, r) { return q3(w, r) + "재미있다、맛있다 本身就能作谓语，直接加词尾：영화가 재미있었어요。描述事物时不用 -게 있다。"; },
            asSoonAs: function (w, r) { return q3(w, r) + "“一……就……”用 -자마자：일어나자마자 샤워했어요。说 일어나서 바로 也很自然。"; },
            pastBecause: function (w, r) { return q3(w, r) + "原因也已经过去，所以不能用现在时的 -기 때문에。自然的说法是 -아/어서（비가 와서）；비가 왔기 때문에 也对，但比较正式。"; },
            jiTime: function (w, r) { return q3(w, r) + "用 -(으)ㄴ 지（从……以来）时，时间长度是主语，用 이/가，不加 동안：공부한 지 일 년이 됐어요。“学了一年”是 일 년 동안 공부했어요。"; },
            timeAt: function (w, r) { return q3(w, r) + "起床、到达、出发是一瞬间的事，所以时间用 에：일곱 시에 일어나요。부터（从……开始）用于持续的动作：일곱 시부터 공부해요。"; },
            interestIn: function (w, r) { return q3(w, r) + (/게$/.test(r) ? "感兴趣的对象是人时用 에게：친구에게 관심이 있어요。句子的主语已经是 관심이。" : "感兴趣的对象用 에：한국어에 관심이 있어요。句子的主语已经是 관심이。"); },
            adnNoun: function (w, r) { return q3(w, r) + "形容词修饰后面的名词，所以用 -는 / -(으)ㄴ，不用 -게：맛있는 냄새、좋은 냄새。-게 修饰动词：맛있게 먹었어요。"; },
            giveTo: function (w, r) { return q3(w, r) + "에게서 是“从某人那里”，주다 是“给某人”，不能一起用。如果是你给对方：친구에게 빌려줬어요 / 가르쳐 줬어요；如果是你得到：친구에게서 빌렸어요 / 배웠어요。请确认你想说哪一种。"; },
            untilPart: function (w, r) { return q3(w, r) + "까지 本身就是“到……为止”，后面不加 에：저녁까지 일했어요、집까지 버스를 탔어요。"; },
            askTo: function (w, r) { return q3(w, r) + "질문하다（提问）的对象用 에게，对尊敬的人用 께：선생님께 질문했어요、친구에게 질문했어요。"; },
            thanCmp: function (w, r) { return q3(w, r) + "比较时，被比较的人后面用 보다（比）：동생은 저보다 키가 커요。"; },
            sendTo: function (w, r) { return q3(w, r) + "收信的人后面用 에게：저는 친구에게 편지를 썼어요。如果是朋友写的，就说 친구가 저에게 편지를 썼어요。"; },
            giveToN: function (w, r) { return q3(w, r) + "에게서 是“从某人那里”，주다 是“给某人”。如果是你给的：친구에게 선물을 줬어요；如果是你收到的：친구에게서 선물을 받았어요。请确认你想说哪一种。"; },
            wordsOf: function (w, r) { return q3(w, r) + "意思是听老师的话，所以直接说 선생님 말씀을，不加 이/가：선생님 말씀을 잘 들으세요。加了 이/가 就变成老师在听。"; },
            teachLearn: function (w, r) { return q3(w, r) + "배우다 是“学”，가르치다 是“教”。别人教你：친구가 저에게 한국어를 가르쳐 줬어요；你向别人学：친구에게 한국어를 배웠어요。"; },
            pastBut: function (w, r) { return q3(w, r) + "这是过去的事（어제），所以 -지만 前面的动词也用过去时：어제 비가 왔지만 밖에 나갔어요。"; },
            futureIf: function (w, r) { return q3(w, r) + "说将来的条件时用 -(으)면，不加过去的 -았/었-：내일 시간이 있으면 같이 갈 거예요。-았/었으면 用于愿望：시간이 있었으면 좋겠어요。"; },
            thanksBecause: function (w, r) { return q3(w, r) + "道谢和道歉（고맙다、감사하다、미안하다、죄송하다）的原因用 -아/어서，不用 -기 때문에：도와줘서 고마웠어요、늦어서 죄송합니다。"; },
            adjHada: function (w, r) { return q3(w, r) + "친절하다、피곤하다、조용하다 是一个完整的形容词，中间不能加 을：그 사람은 저에게 친절해요。"; },
            goSeo: function (w, r) { return q3(w, r) + "去或来到某处，然后在那里做某事时，用 -아/어서：집에 와서 같이 저녁을 먹었어요。-고 只是并列两个动作。"; },
            sickState: function (w, r) { return q3(w, r) + "生病是得病之后持续的状态，所以用 -아/어 있다：감기에 걸려 있어요。平时最常说的是 감기에 걸렸어요。"; },
            aboutE: function (w, r) { return q3(w, r) + "“关于……”是 N에 대해(서)，用 에：이 문제에 대해서 잘 몰라요。"; },
            giveTake: function (w, r) { return q3(w, r) + "주고받다 是互相给和收，所以对方用 와/과：친구와 선물을 주고받았어요。"; },
            answerTo: function (w, r) { return q3(w, r) + "대답하다（回答）用 에，谁的问题用 제 / 내 表示：친구가 제 질문에 대답했어요。"; },
            toPerson: function (w, r) { return q3(w, r) + "에게서 是“从某人那里”。打电话或说话的对象用 에게：친구가 저에게 전화를 했어요。에게서 和 받다 一起用：친구에게서 전화를 받았어요。"; },
            ifFuture: function (w, r) { return q3(w, r) + "오늘 加 -(으)면 表示还没发生，所以结果用 -(으)ㄹ 거예요：오늘은 날씨가 좋으면 산책할 거예요。如果已经做了，就说 날씨가 좋아서 산책했어요。"; },
            angryAt: function (w, r) { return q3(w, r) + "화 和 내다 或 나다 搭配：화를 내다 是对人发火，화가 나다 是心里生气：저에게 화를 냈어요。"; },
            likeMind: function (w, r) { return q3(w, r) + "“中意、喜欢”是 N이/가 마음에 들다：人或事物用 이/가，마음 用 에：그 사람이 마음에 들었어요。"; },
            jiSince: function (w, r) { return q3(w, r) + "“从……到现在（多久了）”用 -(으)ㄴ 지，不用 -고：배우기 시작한 지 1년이 됐어요。"; },
            futureBecause: function (w, r) { return q3(w, r) + "事情还没发生（내일），所以原因不用过去时：비가 올 것이기 때문에。口语里说 비가 올 거니까 更自然。"; },
            notPastPlan: function (w, r) { return q3(w, r) + "今天或明天的打算用 -(으)ㄹ 거예요：나가지 않을 거예요。-(으)ㄹ 거였어요 表示“本来打算……，但后来变了”。"; },
            haveSubj: function (w, r) { return q3(w, r) + "있다 / 없다（有、没有）前面，所拥有的东西用 이/가，不用 을/를：습관이 있어요、시간이 없어요。"; },
            usedTo: function (w, r) { return q3(w, r) + "익숙하다 / 익숙해지다（习惯）用 에：한국 생활에 익숙해졌어요。"; },
            agreeTo: function (w, r) { return q3(w, r) + "동의하다（同意）用 에，谁的意见用 의 表示：친구의 의견에 동의했어요。"; },
            sendWith: function (w, r) { return q3(w, r) + "收件人用 에게：친구에게 이메일을 보냈어요。如果是两个人一起发的，就说 친구와 같이 이메일을 보냈어요。"; },
            meetObj: function (w, r) { return q3(w, r) + "만나다（见面）用 을/를（或 와/과），不用 에게：친구를 만나러 갔어요。"; },
            helpSo: function (w, r) { return q3(w, r) + "-도록 前面动作的主语用 이/가：제가 한국어를 배우도록 도와줬어요。也可以说 저를 도와줬어요。"; },
            mistakeIn: function (w, r) { return q3(w, r) + "出错的方面用 에서：문법에서 실수를 많이 해요。"; },
            promiseWith: function (w, r) { return q3(w, r) + "约定是“和某人的约定”，所以说 N와/과의 약속：저와의 약속을 지키지 않았어요。"; },
            honTo: function (w, r) { return q3(w, r) + "에게 / 한테 不算错，但对尊敬的人用 께 更合适，尤其和 드리다 一起用时：부모님께 선물을 드렸어요。"; },
            promiseDo: function (w, r) { return q3(w, r) + "약속（约定）和 하다 搭配：친구와 약속을 했어요。만나다 用于见人：친구를 만났어요。"; },
            lookUp: function (w, r) { return q3(w, r) + "要查的东西用 을/를，查的地方（词典）用 에서：모르는 단어를 사전에서 찾아봐요。"; },
            futureBut: function (w, r) { return q3(w, r) + "내일（明天）还没到，所以不能用 왔지만（虽然下了）。“即使下雨”用 -더라도 或 -아/어도：비가 오더라도、비가 와도。"; },
            rainSeo: function (w, r) { return q3(w, r) + "单纯说明过去的原因，用 -아/어서 更自然：비가 와서 집에 있었어요。如果用 -(으)니까，过去时更合适：비가 왔으니까。"; },
            photoFor: function (w, r) { return q3(w, r) + "为别人做某事用 -아/어 주다：친구가 저에게 사진을 찍어 줬어요。如果照片里的人是自己，也可以说 제 사진을 찍었어요。"; },
            meetSeo: function (w, r) { return q3(w, r) + "见面之后接着一起做了下一件事，两个动作是连着的，所以用 -아/어서：친구를 만나서 같이 밥을 먹었어요。-고 只是罗列不同的动作。"; },
            skillObj: function (w, r) { return q3(w, r) + "잘하다 / 못하다（擅长、不擅长）用 을/를：한국어를 잘 못해요。"; },
            funSubj: function (w, r) { return q3(w, r) + "用 재미있다、어렵다、쉽다 时，有趣或难的事情用 이/가：한국어를 배우는 것이 재미있어요。"; },
            toGive: function (w, r) { return q3(w, r) + "에게서 是“从某人那里”，而 보내다（寄、发）和 가르치다（教）是“给某人”：친구에게 편지를 보냈어요。如果你是接受的一方，就说 친구에게서 편지를 받았어요 / 한국어를 배웠어요。"; },
            doPart: function (w, r) { return q3(w, r) + "도（也）代替 은/는、이/가、을/를，不能一起用：나도、친구도。"; },
            forExample: function (w, r) { return q3(w, r) + "“例如”是固定说法：예를 들어 或 예를 들면，不改成过去时。"; },
            anSpell: function (w, r) { return q3(w, r) + "안 和 않 发音相同。안 放在动词前（안 돼요、안 가요），않 放在 -지 后面（가지 않아요）。"; },
            iraseo: function (w, r) { return q3(w, r) + "以元音结尾的名词后用 -라서：7시라서、친구라서。有收音时用 -이라서：학생이라서。"; },
            pastOnce: function (w, r) { return q3(w, r) + "过去时在词干后只加一次 -았/었-：먹 + 었어요 → 먹었어요。"; },
            loseObj: function (w, r) { return q3(w, r) + "잃다（失去、丢）、잊다（忘记）和 놓치다（错过）需要宾语，丢掉或忘记的东西用 을/를：지갑을 잃어버렸어요、기회를 놓쳤어요。"; },
            giBecause: function (w, r) { return q3(w, r) + "때문에 前面的动词或形容词要加 -기：좋기 때문에、오기 때문에；过去时：좋았기 때문에。只有名词可以直接用：날씨 때문에。"; },
            midEnd: function (w, r) { return q3(w, r) + "-었어 是结束句子的形式。要说明原因并继续说，用 -아/어서：못 가서 아쉬웠다。如果是两个句子，请在第一句后加句号。"; },
            adnShape: function (w, r) { return q3(w, r) + "在名词前，形容词用 -(으)ㄴ（예쁜 꽃、매운 음식），带 있다 / 없다 的词用 -는（맛있는 빵、재미있는 영화）。"; },
            wantGo: function (w, r) { return q3(w, r) + "“想做……”总是用 -고 싶다：가고 싶어요、먹고 싶어요。-(으)려고 表示“为了……”，后面接另一个动作。"; },
            whenShape: function (w, r) { return q3(w, r) + "不同的时间词要求不同的动词形式：갈 때（……的时候）、본 후에（……之后）、먹기 전에（……之前）。"; },
            jiNot: function (w, r) { return q3(w, r) + "长否定形式中，않다 前面要有 -지：맛있지 않아요、가지 않아요。"; },
            malda: function (w, r) { return q3(w, r) + "请别人不要做某事时，用 -지 마세요 或 -지 말아 주세요。-지 않다 只是陈述“不……”。"; },
            notNoun: function (w, r) { return q3(w, r) + "名词的否定用 이/가 아니에요：학생이 아니에요。안 用在动词和形容词前，不用在名词前。"; },
            anPlace: function (w, r) { return q3(w, r) + "“名词 + 하다”类动词中，안 放在 하다 前面：공부 안 해요、운동 안 했어요。"; },
            sinoUnit: function (w, r) { return q3(w, r) + "년（年）、월（月）、분（分钟）用汉字数词 일、이、삼……：일 년、오월、십 분。"; },
            counterFor: function (w, r) { return q3(w, r) + "不同的事物用不同的量词：动物用 마리（고양이 두 마리），书用 권（책 네 권），东西用 개。"; },
            timeNoE: function (w, r) { return q3(w, r) + "어제、오늘、내일、매일、지금 后面不加 에。其他时间词要加：월요일에、주말에、아침에。"; },
            honVerb: function (w, r) { return q3(w, r) + "谈到长辈或尊敬的人时，韩国人通常用敬语：할머니가 주무세요、선생님이 드세요、선생님께 드렸어요、성함이 어떻게 되세요?"; },
            honSelf: function (w, r) { return q3(w, r) + "-(으)시- 和 드시다 等是用来尊敬别人的，不用在自己身上：저는 커피를 마셔요、제가 가겠어요。"; },
            useTool: function (w, r) { return q3(w, r) + "使用的工具后面用 (으)로：젓가락으로 먹어요、펜으로 써요。用 을/를 就变成“吃筷子”了。"; },
            whoForm: function (w, r) { return q3(w, r) + "누구 在 가 前要变形：누가 왔어요? “谁的”只用 누구：누구 거예요?"; },
            partShape: function (w, r) { return q3(w, r) + "助词的形式取决于名词的最后一个字：元音后用 친구와、우유랑、버스로，收音后用 선생님과、동생이랑、집으로。ㄹ 后用 로（지하철로）。不要重复使用助词。"; },
            myForm: function (w, r) { return q3(w, r) + "“我的”是 제（礼貌）或 내（随便）：제 이름、내 친구。저 和 나 是“我”。"; },
            wantSay: function (w, r) { return q3(w, r) + "说别人想做什么时，用 -고 싶어 하다：동생은 의사가 되고 싶어 해요。"; },
            suShape: function (w, r) { return q3(w, r) + "在 수 있다 / 없다 前，动词用 -(으)ㄹ：말할 수 있어요、읽을 수 없어요。"; },
            juda: function (w, r) { return q3(w, r) + "为别人做某事时，주다 直接接在 -아/어 后，不加 서：도와줬어요、알려 주세요。"; },
            advForm: function (w, r) { return q3(w, r) + "说明动作的词用 -게（예쁘게 썼어요、맛있게 먹었어요），也有 많이、빨리、조용히 这样的形式。在名词前用 예쁜、많은。"; },
            haeNoun: function (w, r) { return q3(w, r) + "필요、중요、유명 后面接 하다，不接 이다：필요해요、중요해요、유명해요。"; },
            negPair: function (w, r) { return q3(w, r) + "밖에、아무도、아무것도、별로、전혀、한 번도 要和否定形式一起用：아무도 없어요、별로 안 좋아해요。用 아직 说还没做的事时也用否定：아직 안 먹었어요。"; },
            mustHae: function (w, r) { return q3(w, r) + "“必须”是 -아/어야 하다 或 -아/어야 되다：숙제를 해야 해요、일찍 일어나야 돼요。"; },
            julAlda: function (w, r) { return q3(w, r) + "会不会做某事用 -(으)ㄹ 줄 알다 / 모르다：수영할 줄 알아요、운전할 줄 몰라요。있다 / 없다 要和 -(으)ㄹ 수 一起用。"; },
            beNoun: function (w, r) { return q3(w, r) + "说某人是什么人或多大年纪时，用 이에요 / 예요：미국 사람이에요、열 살이에요。있어요 的意思是“有”。"; },
            keonyeong: function (w, r) { return q3(w, r) + "커녕（别说……）是助词，要和名词连写，通常用 은/는커녕：밥은커녕 물도 못 마셨어요。"; },
            nightTime: function (w, r) { return q3(w, r) + "밤、낮、새벽、오전、오후 本身就表示时间，所以用 에，不用 때：밤에、낮에。（저녁때 和 점심때 是固定的词。）"; },
            likeHow: function (w, r) { return q3(w, r) + "처럼（像……一样）直接接在名词后：친구처럼。动词后面要用 -는 것처럼：이야기하는 것처럼。"; },
            through: function (w, r) { return q3(w, r) + "통해서（通过）前面需要 을/를：친구를 통해서、인터넷을 통해서。"; },
            thingE: function (w, r) { return q3(w, r) + "에게 用于人和动物。地点、机构或事物用 에：학교에、회사에、건강에。"; },
            geBoda: function (w, r) { return q3(w, r) + "게 是 것이 的缩写，后面不能接 보다。比较时用 -는 것보다：가르치는 것보다。"; },
            geMaryeon: function (w, r) { return q3(w, r) + "表示“总会、必然会”时用 -게 마련이다（或 -기 마련이다），不说 -는 게 마련이다：쌓이게 마련이에요。"; },
            kkayo: function (w, r) { return q3(w, r) + "提议一起做某事时用 -(으)ㄹ까요?：같이 갈까요? -(으)ㄹ게요 说的是自己的打算，不用来提问。"; },
            verbPair: function (w, r) { return q3(w, r) + "韩语中不同的东西要用不同的动词：신발을 신다、모자를 쓰다、옷을 입다、피아노를 치다、축구를 하다、시험을 보다、버스를 타다。"; },
            jamaja: function (w, r) { return q3(w, r) + "-자마자（一……就……）直接接在词干后：먹자마자、끝나자마자。"; },
            lDropDa: function (w, r) { return q3(w, r) + "词干以 ㄹ 结尾时，在 -ㄴ다 前 ㄹ 脱落：들다 → 든다、만들다 → 만든다、살다 → 산다。"; },
            noObj: function (w, r) { return q3(w, r) + "这个动词不带宾语。结束的、来的、出现的或需要的东西是主语，用 이/가：수업이 끝나요、전화가 왔어요、여행이 기대돼요。"; },
            thingObj: function (w, r) { return q3(w, r) + "给的、抱的或拥有的东西是宾语，用 을/를：엄마가 시계를 줬어요、인형을 껴안았어요、꿈을 가지고 있어요。"; },
            honSi: function (w, r) { return q3(w, r) + "께서 表示对对方的尊敬，所以动词也要加 -(으)시-：할머니께서 선물을 주셨어요。不用敬语时，用 이/가 和普通动词：엄마가 줬어요。"; },
            adnPres: function (w, r) { return q3(w, r) + "习惯或心情是持续的，所以前面的动词用 -는：밥을 먹는 습관、걱정하는 마음。-(으)ㄴ 表示已经完成的一次动作。"; },
            mustBe: function (w, r) { return q3(w, r) + "“一定会……”说 -(으)ㄹ 게 틀림없다：나빠질 게 틀림없다、비가 올 게 틀림없다。"; },
            giBefore: function (w, r) { return q3(w, r) + "“做……之前”是 -기 전에：먹기 전에、자기 전에。动词后加 -기，不加 -(으)ㄴ 或 -는。"; },
            futAdn: function (w, r) { return q3(w, r) + "事情还没发生（내일），所以名词前的动词用 -(으)ㄹ：내일 먹을 음식。"; },
            adnNow: function (w, r) { return q3(w, r) + "现在正在做（지금），所以用 -는：지금 읽는 책。읽은 책 是已经读完的书。"; },
            langRo: function (w, r) { return q3(w, r) + "用哪种语言说或写，用 (으)로：한국어로 말해 주세요。"; },
            geDoe: function (w, r) { return q3(w, r) + "动作“变得会……”用 -게 되다：매운 음식을 잘 먹게 됐어요。-아/어지다 用于形容词：좋아졌어요。"; },
            becomeJi: function (w, r) { return q3(w, r) + "形容词表示“变得……”用 -아/어지다，写成一个词：추워졌어요、좋아졌어요、친해졌어요。"; },
            doorPass: function (w, r) { return q3(w, r) + "门自己不做动作，所以用 닫히다 / 열리다：문이 닫혔어요。人来做时说 문을 닫았어요。"; },
            catchAct: function (w, r) { return q3(w, r) + "잡히다、닫히다、열리다、들리다 不带宾语。有 을/를 时用 잡다、닫다、열다、듣다：도둑을 잡았어요、문을 닫았어요。"; },
            hearPass: function (w, r) { return q3(w, r) + "声音是“被听见”的，所以用 들리다：소리가 잘 안 들려요。用 듣다 时声音是宾语：소리를 들어요。"; },
            stemMix: function (w, r) { return q3(w, r) + "词尾接在了动词或形容词的错误形式上。请从去掉 -다 的原形开始接词尾：쉬다 → 쉬고、쉬었어요、쉴까요?"; },
            frObj: function (w, r) { return q3(w, r) + "这个动词的对象是宾语，所以用 을/를：책을 읽어요、숙제를 했어요。"; },
            frMeet: function (w, r) { return q3(w, r) + "见面、等待、爱的对象是动词的宾语，所以用 을/를，不用 에게：친구를 만나요、친구를 기다려요。"; },
            dictPart: function (w, r) { return q3(w, r) + (/[을를]$/.test(r) ? "这个动词通常需要宾语，宾语后面用 을/를。" : /에게$/.test(r) ? "用这个动词时，对方后面通常用 에게，不用 을/를。" : /에$/.test(r) ? "这个动词通常和 에 一起用，不用 을/를。" : /[와과]$/.test(r) ? "用这个动词时，对方后面通常用 와/과，不用 을/를。" : "这个动词通常不带宾语（을/를）。发生变化的事物后面用 이/가。"); },
            frSubj: function (w, r) { return q3(w, r) + "这是句子的主语（什么怎么样，或者谁做），所以用 이/가，不用 을/를 或 에：가방이 비싸요、문이 열려요、동생이 자요。"; },
            frTo: function (w, r) { return q3(w, r) + "说话、写信或给东西的对象用 에게 / 한테（对尊敬的人用 께）：친구에게 말해요、선생님께 연락해요。"; },
            frWith: function (w, r) { return q3(w, r) + "这个动词需要两个人一起完成，所以对方用 와/과（或 하고、(이)랑）：친구와 싸웠어요、동생과 함께 가요。"; },
            frAt: function (w, r) { return q3(w, r) + "这个动词和 에 一起用：공항에 도착해요、회의에 참석해요、의자에 앉아요。"; },
            frPlace: function (w, r) { return q3(w, r) + "做某事的地点用 에서：도서관에서 공부해요、학교에서 배워요。"; },
            frWhen: function (w, r) { return q3(w, r) + "做某事的时间用 에：토요일에 만나요、밥을 먹은 후에、자기 전에。"; },
            frBy: function (w, r) { return q3(w, r) + "乘坐的交通工具用 (으)로：버스로 가요、지하철로 왔어요。也可以说 버스를 타고 가요。"; },
            frFrom: function (w, r) { return q3(w, r) + "从某人那里得到或学到东西时，用 에게서 / 한테서（或 에게 / 한테）：친구에게서 선물을 받았어요。"; },
            sitState: function (w, r) { return q3(w, r) + "动作之后持续的姿势或状态用 -아/어 있다：의자에 앉아 있어요、문이 열려 있어요。-고 있다 表示动作正在进行。"; },
            sleepObj: function (w, r) { return q3(w, r) + "잠 和 자다 搭配，不用 하다：잠을 자요、잠을 자고 싶어요。"; },
            dblObj: function (w, r) { return q3(w, r) + "一个动词只用一个 을/를。说 한국어 공부를 해요 或 한국어를 공부해요。"; },
            feelSelf: function (w, r) { return q3(w, r) + "说自己的心情用形容词：정말 기뻤어요。기뻐하다 用来描述别人的样子：친구가 기뻐했어요。"; },
            challengeE: function (w, r) { return q3(w, r) + "도전하다 前面用 에，不用 을/를：새로운 것에 도전해요。对象是人时用 에게。"; },
            hardMeet: function (w, r) { return q3(w, r) + "困难是“经历”的，所以用 겪다：어려움을 겪었어요。만나다 主要用于人。"; },
            pastAdn: function (w, r) { return q3(w, r) + "动作已经结束，所以名词前用 -(으)ㄴ：어제 만난 친구、어제 먹은 빵。-는 用于现在或习惯：자주 만나는 친구。"; },
            expAdn: function (w, r) { return q3(w, r) + "“做过 / 没做过”用过去的 -(으)ㄴ 적이 있다/없다：일한 적이 있어요、먹은 적이 없어요。"; },
            adjAdn: function (w, r) { return q3(w, r) + "-하다 形容词在名词前用 -한（조용한 곳），在动词前用 -하게（행복하게 살고 싶어요）。-하는 是动词的形式。"; },
            lDrop: function (w, r) { return q3(w, r) + "词干以 ㄹ 结尾的动词不加 으：놀지、만들 거예요。"; },
            ryeomyeon: function (w, r) { return q3(w, r) + "“不可以……”用 -(으)면 안 되다：먹으면 안 돼요。-(으)려면 是“如果想要……”。"; },
            endPart: function (w, r) { return q3(w, r) + "句子到这里已经结束。助词接在名词后面，不接在 -요、-니다 这类词尾后面。"; },
            selfSsi: function (w, r) { return q3(w, r) + "自己的名字后面不加 씨 或 님，它们用来尊敬别人。"; },
            thingSi: function (w, r) { return q3(w, r) + "계시다 用于“人在某处”（선생님이 계세요）。时间、问题等人所拥有的事物用 있으시다。"; },
            jiPast: function (w, r) { return q3(w, r) + "“从……到现在已经（多久）”用 -(으)ㄴ 지：한국에 온 지 일 년이 됐어요。"; },
            butJoin: function (w, r) { return q3(w, r) + "하지만 用在新句子的开头。在一个句子里，“但是”用 -지만 接在动词或形容词后面：맵지만 맛있어요。"; },
            timeE: function (w, r) { return q3(w, r) + "做某事的时间后面要加 에：열 시에 자요、일곱 시에 일어나요。"; },
            whenNoun: function (w, r) { return q3(w, r) + "名词直接放在 때 前面，不加 을/를：방학 때、생일 때。"; },
            becauseN: function (w, r) { return q3(w, r) + "名词直接放在 때문 前面，不加 을/를：해물 때문이에요。"; },
            yeotda: function (w, r) { return q3(w, r) + "以元音结尾的名词后面，이었 缩成 였：콘서트였다、의사였어요。"; },
            missPerson: function (w, r) { return q3(w, r) + "“想念某人”一般说 N이/가 보고 싶다：친구가 보고 싶어요。也有人说 친구를 보고 싶어요，请再确认。"; },
            futureGet: function (w, r) { return q3(w, r) + "主语是“我”、说将来（내일 …）时，-겠어요 听起来像生硬的宣告。说自己的计划用 -(으)ㄹ 거예요（볼 거예요）。正式的承诺 -겠습니다 没有问题。"; },
            goGet: function (w, r) { return q3(w, r) + "-아/어지다 表示“变得 / 被……”，所以 가졌어요 不是“去”的意思。说去某地的计划用 가요（或 갈 거예요）。"; },
            beoryeoSeo: function (w, r) { return q3(w, r) + "-아/어 버리다 带有“彻底做完、遗憾”的意思，不适合用在提议或请求里，只用 -아/어서 即可：열어서 환기 좀 시키자。"; },
            learned: function (w, r) { return q3(w, r) + "韩语母语老师在学习者的句子里也是这样改这个词的。"; },
            spellWord: function (w, r) { return q3(w, r) + "常见的拼写错误。发音相近，但这个词要这样写。"; },
            letsSelf: function (w, r) { return q3(w, r) + "-(으)ㅂ시다 是“一起……吧”，用来邀请对方。说自己（저는）做什么时，用陈述形 -ㅂ니다 / -습니다。"; },
            dblPart: function (w, r) { return q3(w, r) + "连用了两个助词，只用一个即可（话题用 은/는，主语用 이/가）。"; },
            helpObj: function (w, r) { return q3(w, r) + "도와주다（帮助）和 초대하다（邀请）需要宾语，所以人后面用 을/를，不用 에게。"; },
            feelGood: function (w, r) { return q3(w, r) + "心情、味道、天气“好”用 좋다（기분이 좋아요）。좋아하다 是“喜欢”，좋아지다 是“变好”。"; },
            formFix: function (w, r) { return q3(w, r) + "词尾的接法不对。形容词直接接在词干后（좋습니다、좋으면、싶다）；动词的 -다 体用 -ㄴ다 / -는다（한다、먹는다）；过去式只加 -다（샀다）。"; },
            dictVerb: function (w, r) { return q3(w, r) + "动词停留在词典形（먹다）。-다 体（日记、作文）里动词要用 -ㄴ다 / -는다：먹는다、마신다、산다。形容词保持原形（행복하다），过去的事用 -았/었다（줬다）。"; },
            pastAfter: function (w, r) { return q3(w, r) + "-(으)ㄴ 후에 / 다음에 / 지 即使说的是已经发生的事，也不用过去式：본 후에（看完以后）、먹은 다음에、읽은 지。"; },
            thingTopic: function (w, r) { return q3(w, r) + "“做……这件事”是句子的话题，所以用话题助词 은/는（스키 타는 것은 재미있어요）。을/를 需要一个作用于它的动词。"; } }
    };
    ["en", "ja", "zh"].forEach(function (l) { Object.keys(M[l]).forEach(function (k) { I18N[l].msg[k] = M[l][k]; }); });
  })();

  /* 2026-12-08: Ask a native box text when the rules found nothing in a long sentence */
  extend(I18N.en, { askMoreTitleUnsure: "Particles and endings look fine. Want a full check?", askMoreBodyUnsure: "This checker only looks at particles (조사), endings (어미) and common spelling. Word choice and word order may still need a fix: a native Korean speaker can check the whole sentence. Reply in My page within 12 hours (weekdays)." });
  extend(I18N.ja, { askMoreTitleUnsure: "助詞・語尾は問題なさそうです。文全体も確認しますか？", askMoreBodyUnsure: "このチェッカーが見るのは助詞（조사）・語尾（어미）とよくあるつづりだけです。言葉の選び方や語順に直すところがあるかもしれません。韓国語ネイティブが文全体を確認します。12時間以内（平日）にマイページに返信が届きます。" });
  extend(I18N.zh, { askMoreTitleUnsure: "助词和词尾看起来没问题。要检查整句话吗？", askMoreBodyUnsure: "这个检查器只看助词（조사）、词尾（어미）和常见拼写。用词或语序可能还需要修改，韩语母语者可以帮你检查整句话。12小时内（工作日）回复会发到 My page。" });

  /* 2026-12-10: bell notifications (native corrections, replies, reports) */
  extend(I18N.en, { bellLabel: "Notifications", bellTitle: "Notifications", bellEmpty: "No notifications yet. When a native speaker answers your question, or we answer your report, it shows up here.",
    bellAllRead: "Mark all as read", bellUnread: function (n) { return n + " unread"; },
    ntFix: "A native speaker corrected a sentence you checked", ntCustom: "A native speaker answered your question", ntVoice: "A native speaker replied to your recording",
    ntReport: "Your report was handled", ntSiteReport: "Your report about the site was handled", ntReportDone: "Checked and closed. Thank you!",
    ntNow: "just now" });
  extend(I18N.ja, { bellLabel: "お知らせ", bellTitle: "お知らせ", bellEmpty: "お知らせはまだありません。ネイティブが質問に答えたとき、報告に返事があったときにここに表示されます。",
    bellAllRead: "すべて既読にする", bellUnread: function (n) { return "未読 " + n + " 件"; },
    ntFix: "チェックした文をネイティブが直しました", ntCustom: "ネイティブが質問に答えました", ntVoice: "ネイティブが録音に返信しました",
    ntReport: "報告を確認しました", ntSiteReport: "サイトについての報告を確認しました", ntReportDone: "確認して対応しました。ありがとうございます！",
    ntNow: "たった今" });
  extend(I18N.zh, { bellLabel: "通知", bellTitle: "通知", bellEmpty: "还没有通知。母语者回答你的问题，或我们回复你的反馈时，会显示在这里。",
    bellAllRead: "全部标为已读", bellUnread: function (n) { return n + " 条未读"; },
    ntFix: "母语者修改了你检查过的句子", ntCustom: "母语者回答了你的问题", ntVoice: "母语者回复了你的录音",
    ntReport: "你的反馈已处理", ntSiteReport: "你关于网站的反馈已处理", ntReportDone: "已确认并处理，谢谢！",
    ntNow: "刚刚" });

  /* 2026-12-10: refunds by the remaining balance (My page › Account › Credits) + credits back for unanswered native requests (Native feedback) */
  extend(I18N.en, {
    rfTitle: "Refund", rfNow: "You can get back now", rfCredits: function (n) { return n === 1 ? "1 unused credit" : n + " unused credits"; },
    rfShort: "Unused paid credits from packs bought in the last 14 days, at the price you paid for them. Bonus, welcome and free credits are not refunded.",
    rfBonus: function (b) { return "includes " + b + " leftover bonus credits, which are removed but not refunded"; },
    rfBtn: "Request refund", rfFull: "Refund policy", rfDlgTitle: "Request a refund",
    rfPoints: ["These credits (and that pack's leftover bonus) are taken off your balance right away.", "The money goes back to your original payment method. We send it within about 3 business days.", "You'll get a notification when it's sent."],
    rfConfirm: "Yes, refund it", rfSent: "Refund requested. The credits were taken off your balance.", rfChecking: "Working…",
    rfGetBack: function (n) { return "Get " + n + " credits back"; }, rfAuto: function (n) { return "No answer within 72 hours? Your " + n + " credits come back automatically."; },
    rfReturned: function (n) { return n + " credits returned"; },
    rfDoneToast: function (n) { return n + " credits are back in your balance."; }, rfDoneNote: function (n) { return n + " credits were returned to your balance."; },
    rfPaidNote: "The money was sent to your original payment method.",
    rfErr: { answered: "A native speaker has already answered this one.", already: "These credits were already returned.", nothing: "There's nothing to refund right now.",
      too_early: "It hasn't been 72 hours yet.", limited: "Too many tries. Please wait a few minutes.", offline: "Couldn't reach the server. Please try again.", failed: "Something went wrong. Please try again, or use Report." },
    purchaseRefund: "Credits back · no native answer", ntRefund: "Credits returned", ntRefundPaid: "Your refund was sent"
  });
  extend(I18N.ja, {
    rfTitle: "返金", rfNow: "今返金できる金額", rfCredits: function (n) { return "未使用 " + n + " クレジット"; },
    rfShort: "直近14日以内に購入したパックの未使用の有料クレジットを、支払った単価で返金します。ボーナス・ウェルカム・無料クレジットは返金されません。",
    rfBonus: function (b) { return "残りのボーナス " + b + " クレジットを含みます（消えますが返金されません）"; },
    rfBtn: "返金を申し込む", rfFull: "返金ポリシー", rfDlgTitle: "返金の申し込み",
    rfPoints: ["このクレジット（そのパックの残りのボーナスも）はすぐに残高から差し引かれます。", "お金は元の支払い方法に戻ります。約3営業日以内に送ります。", "送金したら通知でお知らせします。"],
    rfConfirm: "返金する", rfSent: "返金を受け付けました。クレジットを残高から差し引きました。", rfChecking: "処理中…",
    rfGetBack: function (n) { return n + " クレジットを戻す"; }, rfAuto: function (n) { return "72時間以内に回答がない場合、" + n + " クレジットは自動で戻ります。"; },
    rfReturned: function (n) { return n + " クレジット返却済み"; },
    rfDoneToast: function (n) { return n + " クレジットが残高に戻りました。"; }, rfDoneNote: function (n) { return n + " クレジットを残高に戻しました。"; },
    rfPaidNote: "元の支払い方法に返金しました。",
    rfErr: { answered: "このリクエストにはネイティブがすでに回答しています。", already: "このクレジットはすでに戻っています。", nothing: "今、返金できるものはありません。",
      too_early: "まだ72時間たっていません。", limited: "試行回数が多すぎます。数分待ってください。", offline: "サーバーにつながりませんでした。もう一度試してください。", failed: "問題が起きました。もう一度試すか、Report で知らせてください。" },
    purchaseRefund: "クレジット返却 · ネイティブ未回答", ntRefund: "クレジットが戻りました", ntRefundPaid: "返金しました"
  });
  extend(I18N.zh, {
    rfTitle: "退款", rfNow: "现在可退金额", rfCredits: function (n) { return "未使用 " + n + " 点"; },
    rfShort: "最近14天内购买的点数包中未使用的付费点数，按你支付的单价退款。赠送、欢迎和免费点数不予退款。",
    rfBonus: function (b) { return "包含剩余的 " + b + " 点赠送点数（会扣除但不退款）"; },
    rfBtn: "申请退款", rfFull: "退款政策", rfDlgTitle: "申请退款",
    rfPoints: ["这些点数（以及该点数包剩余的赠送点数）会立即从余额中扣除。", "款项退回原付款方式，我们会在约3个工作日内退款。", "退款完成后会通知你。"],
    rfConfirm: "确认退款", rfSent: "已收到退款申请，点数已从余额扣除。", rfChecking: "处理中…",
    rfGetBack: function (n) { return "退回 " + n + " 点"; }, rfAuto: function (n) { return "如果 72 小时内没有回答，" + n + " 点会自动退回。"; },
    rfReturned: function (n) { return "已退回 " + n + " 点"; },
    rfDoneToast: function (n) { return n + " 点已退回余额。"; }, rfDoneNote: function (n) { return n + " 点已退回你的余额。"; },
    rfPaidNote: "款项已退回原付款方式。",
    rfErr: { answered: "母语者已经回答了这个请求。", already: "这些点数已经退回过了。", nothing: "目前没有可退款的项目。",
      too_early: "还没到72小时。", limited: "尝试次数太多，请等几分钟。", offline: "无法连接服务器，请重试。", failed: "出了点问题，请重试，或通过 Report 告诉我们。" },
    purchaseRefund: "点数退回 · 母语者未回答", ntRefund: "点数已退回", ntRefundPaid: "退款已完成"
  });

  /* 2026-12-11: shorter texts (site-wide trim) */
  extend(I18N.en, {
    sitNoneHint: "No tone selected: judged from the sentence alone.",
    nativeEmpty: "No native feedback yet. Ask about a recording in Voice Feedback, or press “Ask a native” under a Check result.",
    sheetNote: "Don't type personal information. A native teacher may review your sentence.",
    voiceLead: "Record a sentence and get feedback from AI or a native speaker.",
    askNativeBody: "Want a person, not the AI? A native Korean speaker listens to your recording and replies with a voice comment within 12 hours.",
    voiceEmpty: "Record your voice and write what you said. The AI answer appears here.",
    trendLiveNote: function (u) { return u ? "Updated " + u : ""; },
    trendSampleNote: "Sample sentences for now.",
    packUsesLbl: "For example:",
    packUses: function (n) { return [n.check + " sentence checks", "or " + n.voice + " native voice feedbacks"]; },
    buySoonNote: "Buying credits opens soon. Press “Notify me” and we’ll email you once.",
    historyLead: "Every sentence you checked while logged in, newest first.",
    notesLead: "Your mistakes, with what changed and why. Saved automatically."
  });
  extend(I18N.ja, {
    sitNoneHint: "話し方が選ばれていません：文だけで判断します。",
    nativeEmpty: "まだネイティブのフィードバックはありません。Voice Feedback で録音について聞くか、Check の結果の下にある「Ask a native」を押してください。",
    sheetNote: "個人情報は入力しないでください。ネイティブ講師が文を確認することがあります。",
    voiceLead: "文を録音して、AI またはネイティブからフィードバックをもらいましょう。",
    askNativeBody: "AIではなく人に聞きたいときは、韓国語ネイティブが録音を聞いて12時間以内に音声でコメントを返します。",
    voiceEmpty: "声を録音して、話した文を書いてください。AI の答えがここに表示されます。",
    trendLiveNote: function (u) { return u ? "更新 " + u : ""; },
    trendSampleNote: "今はサンプルの文です。",
    packUsesLbl: "たとえば：",
    packUses: function (n) { return ["文のチェック " + n.check + " 回", "またはネイティブ音声フィードバック " + n.voice + " 回"]; },
    buySoonNote: "クレジットの購入はまもなく始まります。「知らせて」を押すと、開始時に一度メールでお知らせします。",
    historyLead: "ログイン中にチェックした文を新しい順に表示します。",
    notesLead: "間違えたところと、その直し方・理由です。自動で保存されます。"
  });
  extend(I18N.zh, {
    sitNoneHint: "没有选择语气：只根据句子本身判断。",
    nativeEmpty: "还没有母语者反馈。可以在 Voice Feedback 里请人听录音，或在 Check 结果下方点“Ask a native”。",
    sheetNote: "请不要输入个人信息。母语老师可能会查看你的句子。",
    voiceLead: "录下一句话，获得 AI 或母语者的反馈。",
    askNativeBody: "想听真人而不是 AI 的意见？韩语母语者会听你的录音，并在 12 小时内用语音回复。",
    voiceEmpty: "录下你的声音，写下你说的句子。AI 的回答会显示在这里。",
    trendLiveNote: function (u) { return u ? "更新于 " + u : ""; },
    trendSampleNote: "目前是示例句子。",
    packUsesLbl: "例如：",
    packUses: function (n) { return ["句子检查 " + n.check + " 次", "或母语者语音反馈 " + n.voice + " 次"]; },
    buySoonNote: "点数购买即将开放。点击“通知我”，开放时我们会发一封邮件通知你。",
    historyLead: "登录后检查过的所有句子，按时间从新到旧排列。",
    notesLead: "你的错误，以及改了什么、为什么。会自动保存。"
  });

  /* 2026-12-11 support email (visible, branded support address on the site and in My page). */
  extend(I18N.en, {
    footContact: "Contact",
    bookBody: "Email us to book a lesson. We reply within 3 business days with times that work.",
    bookBtn: "Email to book a lesson",
    mySupportPre: "Questions about your account, credits or refunds? Email ",
    mySupportPost: ". We reply within 3 business days."
  });
  extend(I18N.ja, {
    footContact: "お問い合わせ",
    bookBody: "レッスンの予約はメールでお願いします。3営業日以内に、空いている時間をお返事します。",
    bookBtn: "メールで予約する",
    mySupportPre: "アカウント・クレジット・返金についての質問は ",
    mySupportPost: " までメールしてください。3営業日以内に返信します。"
  });
  extend(I18N.zh, {
    footContact: "联系我们",
    bookBody: "预约课程请发邮件给我们。我们会在 3 个工作日内回复可上课的时间。",
    bookBtn: "发邮件预约课程",
    mySupportPre: "关于账号、点数或退款的问题，请发邮件到 ",
    mySupportPost: "。我们会在 3 个工作日内回复。"
  });

  /* 2026-12-11 "AI Voice Check" → "Speak out loud" (user chose plan A). It never analysed the recording:
     it checks the typed sentence with the same rules, plays an example voice (browser text-to-speech)
     and lets the learner replay their own recording to compare. Free only, 3 a day, no credits. */
  extend(I18N.en, {
    aiVoiceTitle: "Speak out loud", usageAi: "Speak out loud", histAi: "Speak out loud",
    voiceLead: "Say a sentence out loud, check it, and compare your voice with an example. For a real listening check, ask a native speaker.",
    voiceResultTitle: "Speak out loud",
    voiceEmpty: "Record your voice and write what you said. We check the sentence and play an example voice so you can compare.",
    aiFreeSub: "3 a day",
    aiFreeLeft: function (n) { return n + " of 3 free practices left today · back at midnight Korea time (KST)"; },
    aiFreeDone: "You’ve used today’s 3 free practices. They come back at midnight Korea time (KST). Want feedback now? Ask a native speaker.",
    aiVoiceBody: "Record your voice, check the sentence you said, and compare it with an example voice. 3 a day, free.",
    runAiFree: "Check and listen (free)", runAiOut: "Back at midnight (KST)",
    aiLoginFirst: "Log in to practice 3 times a day for free. (Logging in reloads the page, so record after you log in.)",
    nativeUpBody: "Your free practices are back at midnight Korea time (KST). Want feedback now? A native Korean speaker can listen to your recording.",
    askNativeBody: "We don’t analyze your pronunciation automatically. A native Korean speaker listens to your recording and replies with a voice comment within 12 hours.",
    notesEmptyVoice: "No voice notes yet. Mistakes from Speak out loud will show up here.",
    playAi: "Example voice",
    sayListenLbl: "Listen and compare",
    playModel: "Example voice (text-to-speech)",
    playMineNow: "My recording",
    sayTip: "Play the example, then your recording. Listen for the particles and the sentence ending. This doesn’t score your pronunciation.",
    freeItems: function (c, a) { return [c + " sentence checks", a + " Speak out loud practices", "All grammar cards", "20 welcome credits when you sign up"]; },
    costRows: [["Sentence check", "Free · 5 a day, then 1 credit"], ["Speak out loud", "Free · 3 a day"], ["Native Korean Voice Feedback", 30], ["Custom question (native answer)", 15]]
  });
  extend(I18N.ja, {
    aiVoiceTitle: "Speak out loud", usageAi: "Speak out loud", histAi: "Speak out loud",
    voiceLead: "文を声に出して言い、チェックして、お手本の音声と聞き比べましょう。きちんと聞いてほしいときはネイティブに聞いてください。",
    voiceResultTitle: "Speak out loud",
    voiceEmpty: "声を録音して、話した文を書いてください。文をチェックし、聞き比べ用のお手本の音声を流します。",
    aiFreeSub: "1日3回",
    aiFreeLeft: function (n) { return "今日の無料練習 残り " + n + " / 3 回 · 韓国時間の0時に戻ります"; },
    aiFreeDone: "今日の無料練習3回を使い切りました。韓国時間（KST）の0時に戻ります。今すぐフィードバックが欲しいならネイティブに聞いてください。",
    aiVoiceBody: "声を録音し、話した文をチェックして、お手本の音声と聞き比べます。1日3回、無料です。",
    runAiFree: "チェックして聞く（無料）", runAiOut: "韓国時間の0時に戻ります",
    aiLoginFirst: "ログインすると毎日3回まで無料で練習できます。（ログインでページが再読み込みされるので、録音はログイン後にしてください）",
    nativeUpBody: "無料練習は韓国時間の0時に戻ります。今すぐフィードバックが欲しいなら、韓国語ネイティブが録音を聞いてくれます。",
    askNativeBody: "発音の自動分析はしていません。韓国語ネイティブが録音を聞いて、12時間以内に音声でコメントを返します。",
    notesEmptyVoice: "音声のノートはまだありません。Speak out loud の間違いがここに表示されます。",
    playAi: "お手本の音声",
    sayListenLbl: "聞き比べる",
    playModel: "お手本の音声（読み上げ）",
    playMineNow: "自分の録音",
    sayTip: "お手本を聞いてから自分の録音を聞き、助詞と文の終わりに注意してみましょう。発音の採点はしません。",
    freeItems: function (c, a) { return ["文のチェック " + c + " 回", "Speak out loud " + a + " 回", "文法カードすべて", "登録するとウェルカムクレジット 20"]; },
    costRows: [["文のチェック", "無料 · 1日5回、その後1クレジット"], ["Speak out loud", "無料 · 1日3回"], ["Native Korean Voice Feedback", 30], ["自由質問（ネイティブの回答）", 15]]
  });
  extend(I18N.zh, {
    aiVoiceTitle: "Speak out loud", usageAi: "Speak out loud", histAi: "Speak out loud",
    voiceLead: "把句子大声说出来，检查一下，再和示范语音对比。想让人认真听，请问母语者。",
    voiceResultTitle: "Speak out loud",
    voiceEmpty: "录下你的声音，写下你说的句子。我们会检查句子，并播放示范语音供你对比。",
    aiFreeSub: "每天 3 次",
    aiFreeLeft: function (n) { return "今天的免费练习还剩 " + n + " / 3 次 · 韩国时间午夜恢复"; },
    aiFreeDone: "今天的 3 次免费练习已用完，韩国时间（KST）午夜恢复。想现在得到反馈，可以问母语者。",
    aiVoiceBody: "录下你的声音，检查你说的句子，并和示范语音对比。每天 3 次，免费。",
    runAiFree: "检查并收听（免费）", runAiOut: "韩国时间午夜恢复",
    aiLoginFirst: "登录后每天可免费练习 3 次。（登录会刷新页面，请登录后再录音）",
    nativeUpBody: "免费练习会在韩国时间午夜恢复。想现在就得到反馈？韩语母语者可以听你的录音。",
    askNativeBody: "我们不会自动分析你的发音。韩语母语者会听你的录音，并在 12 小时内用语音回复。",
    notesEmptyVoice: "还没有语音笔记。Speak out loud 中的错误会显示在这里。",
    playAi: "示范语音",
    sayListenLbl: "听一听，比一比",
    playModel: "示范语音（语音合成）",
    playMineNow: "我的录音",
    sayTip: "先听示范，再听自己的录音，注意助词和句尾。这里不会给发音打分。",
    freeItems: function (c, a) { return ["句子检查 " + c + " 次", "Speak out loud " + a + " 次", "全部语法卡", "注册即送 20 点欢迎点数"]; },
    costRows: [["句子检查", "免费 · 每天 5 次，之后 1 点"], ["Speak out loud", "免费 · 每天 3 次"], ["Native Korean Voice Feedback", 30], ["自定义问题（母语者回答）", 15]]
  });

  /* 2026-12-11 menu and page renamed "Voice Feedback" → "Speak out loud" (user decision). "Voice feedback"
     now names only the paid Native Korean Voice Feedback. The page address stays #voice. */
  ["en", "ja", "zh"].forEach(function (l) {
    var L = I18N[l];
    L.navVoice = "Speak out loud"; L.voiceTitle = "Speak out loud";
    L.histVoice = "Speak out loud"; L.notesVoice = "Speak out loud";
    var a = {}; for (var k in L.srAreas) a[k] = L.srAreas[k]; a.voice = "Speak out loud"; L.srAreas = a;
  });
  extend(I18N.en, {
    histEmpty: "Nothing yet. Sentences you check in Sentence Check or Speak out loud will show up here.",
    nativeEmpty: "No native feedback yet. Ask about a recording in Speak out loud, or press “Ask a native” under a Check result.",
    nativeGoVoice: "Go to Speak out loud"
  });
  extend(I18N.ja, {
    histEmpty: "まだありません。Sentence Check や Speak out loud でチェックした文がここに表示されます。",
    nativeEmpty: "まだネイティブのフィードバックはありません。Speak out loud で録音について聞くか、Check の結果の下にある「Ask a native」を押してください。",
    nativeGoVoice: "Speak out loud へ"
  });
  extend(I18N.zh, {
    histEmpty: "还没有记录。在 Sentence Check 或 Speak out loud 中检查的句子会显示在这里。",
    nativeEmpty: "还没有母语者反馈。可以在 Speak out loud 里请人听录音，或在 Check 结果下方点“Ask a native”。",
    nativeGoVoice: "前往 Speak out loud"
  });

  /* 2026-12-11 Speak out loud: after the 3 free practices, 1 credit each (user decision). */
  extend(I18N.en, {
    aiFreeSub: "3 a day, then 1 credit",
    aiFreeDone: "You’ve used today’s 3 free practices. Each extra one is 1 credit, or wait until midnight Korea time (KST).",
    aiVoiceBody: "Record your voice, check the sentence you said, and compare it with an example voice. 3 a day free, then 1 credit each.",
    runAiBtn: function (n) { return "Check and listen · " + n + " credit" + (n === 1 ? "" : "s"); },
    runAiOut: "Get more credits",
    costRows: [["Sentence check", "Free · 5 a day, then 1 credit"], ["Speak out loud", "Free · 3 a day, then 1 credit"], ["Native Korean Voice Feedback", 30], ["Custom question (native answer)", 15]]
  });
  extend(I18N.ja, {
    aiFreeSub: "1日3回、その後1クレジット",
    aiFreeDone: "今日の無料練習3回を使い切りました。追加は1回1クレジット、または韓国時間（KST）の0時までお待ちください。",
    aiVoiceBody: "声を録音し、話した文をチェックして、お手本の音声と聞き比べます。1日3回まで無料、その後は1回1クレジットです。",
    runAiBtn: function (n) { return "チェックして聞く · " + n + " クレジット"; },
    runAiOut: "クレジットを追加する",
    costRows: [["文のチェック", "無料 · 1日5回、その後1クレジット"], ["Speak out loud", "無料 · 1日3回、その後1クレジット"], ["Native Korean Voice Feedback", 30], ["自由質問（ネイティブの回答）", 15]]
  });
  extend(I18N.zh, {
    aiFreeSub: "每天 3 次，之后 1 点",
    aiFreeDone: "今天的 3 次免费练习已用完。之后每次 1 点，或等到韩国时间（KST）午夜恢复。",
    aiVoiceBody: "录下你的声音，检查你说的句子，并和示范语音对比。每天前 3 次免费，之后每次 1 点。",
    runAiBtn: function (n) { return "检查并收听 · " + n + " 点"; },
    runAiOut: "获取更多点数",
    costRows: [["句子检查", "免费 · 每天 5 次，之后 1 点"], ["Speak out loud", "免费 · 每天 3 次，之后 1 点"], ["Native Korean Voice Feedback", 30], ["自定义问题（母语者回答）", 15]]
  });
  ["en", "ja", "zh"].forEach(function (l) {
    var t = {}; for (var k in I18N[l].topTitle) t[k] = I18N[l].topTitle[k];
    t.ai = { en: "You’re out of credits for Speak out loud", ja: "Speak out loud に使うクレジットがありません", zh: "Speak out loud 的点数用完了" }[l];
    I18N[l].topTitle = t;
  });

  /* 2026-12-23 PayPal wording (preview, not live until credit sales open): Pricing price line */
  extend(I18N.en, { sampleTitle: "Example feedback" }); /* 2026-12-12: make clear these are examples, not reviews */
  extend(I18N.en, { priceTaxNote: "Prices in US dollars. Payments are handled by PayPal. Credits can be bought in some countries only; you'll see yours before you pay." });
  extend(I18N.ja, { priceTaxNote: "価格は米ドルです。お支払いは PayPal が処理します。購入できるのは一部の国だけで、お支払いの前に確認できます。" });
  extend(I18N.zh, { priceTaxNote: "价格以美元计，付款由 PayPal 处理。目前仅部分国家和地区可以购买，付款前可以查看。" });

  /* 2026-12-12 login code: the login email has a link AND a one-time code */
  extend(I18N.en, {
    authLead: "Use Google, or get a one-time login code by email. No password needed.",
    authEmailBtn: "Email me a login code",
    authCodeSent: function (e) { return "We sent a 6-digit code to " + e + ". Type it below. (The link in the email also works if you open it in this browser.)"; },
    authCodeLbl: "6-digit code from the email", authCodeBtn: "Log in", authCodeBack: "Use another email",
    authCodeBad: "That code didn't work. Check the newest email, or go back and send a new code."
  });
  extend(I18N.ja, {
    authLead: "Google で続けるか、メールで1回限りのログインコードを受け取ってください。パスワードは不要です。",
    authEmailBtn: "ログインコードをメールで受け取る",
    authCodeSent: function (e) { return e + " に6桁のコードを送りました。下に入力してください。（このブラウザで開けば、メールのリンクでもログインできます）"; },
    authCodeLbl: "メールに届いた6桁のコード", authCodeBtn: "ログイン", authCodeBack: "別のメールを使う",
    authCodeBad: "コードが正しくありません。いちばん新しいメールを確認するか、戻って新しいコードを送ってください。"
  });
  extend(I18N.zh, {
    authLead: "使用 Google，或通过邮箱获取一次性登录码。不需要密码。",
    authEmailBtn: "把登录码发到我的邮箱",
    authCodeSent: function (e) { return "6 位验证码已发送到 " + e + "，请在下面输入。（在这个浏览器中打开邮件里的链接也可以登录）"; },
    authCodeLbl: "邮件中的 6 位验证码", authCodeBtn: "登录", authCodeBack: "使用其他邮箱",
    authCodeBad: "验证码不正确。请查看最新的邮件，或返回重新发送验证码。"
  });

  extend(I18N.en, { loginToCheck: "Please log in to check. It's free: 5 sentence checks and 3 Speak out loud practices every day.",
    aiLoginFirst: "Log in to practice 3 times a day for free. (Logging in with Google reloads the page, so record after you log in.)" });
  extend(I18N.ja, { loginToCheck: "チェックするにはログインしてください。無料で、毎日 文のチェック5回・Speak out loud 3回が使えます。",
    aiLoginFirst: "ログインすると毎日3回まで無料で練習できます。（Google でログインするとページが再読み込みされるので、録音はログイン後にしてください）" });
  extend(I18N.zh, { loginToCheck: "请先登录再检查。免费：每天可检查句子 5 次、Speak out loud 3 次。",
    aiLoginFirst: "登录后每天可免费练习 3 次。（用 Google 登录会刷新页面，请登录后再录音）" });

  /* 2026-12-23 buying with PayPal (works in previews / sandbox; the real site keeps Notify me until BUY_LIVE) */
  extend(I18N.en, {
    buyBtn: function (price) { return "Buy · $" + price; },
    buyTitle: "Buy credits", buyPackLbl: "Your pack", buyTest: "Test mode · no real money",
    buyPaypal: "You'll pay on PayPal's own page. We never see your card or bank details.",
    buyCountry: "Country of your PayPal account", buyPick: "Choose a country",
    buyClosed: function (c) { return "We can't sell credits in this country yet: " + c + ". You can keep using everything that's free, and we can email you once when it opens."; },
    buyPoints: ["One-time purchase. No subscription.", "The price is in US dollars. PayPal may add a currency conversion fee.", "Credits are added right after payment and never expire."],
    buyGo: "Continue to PayPal", buyWorking: "Opening PayPal…",
    buyLoginFirst: "Please log in first, so the credits go to your account.",
    payCancel: "Payment cancelled. You weren't charged.",
    paidWait: "Finishing your payment…",
    paidDone: function (n) { return n + " credits added. Thank you!"; },
    payCountry: "We can't sell credits in your PayPal account's country yet. You weren't charged.",
    payErr: { network: "We couldn't reach PayPal. Please try again in a moment.", not_open: "Buying isn't open yet.", login: "Please log in first, so the credits go to your account.",
      declined: "PayPal declined this payment. You weren't charged. Please try another card or payment method.",
      not_approved: "The payment wasn't approved on PayPal. You weren't charged.",
      pending: "PayPal is still processing your payment. The credits will be added when it clears.",
      unsure: "We couldn't confirm your payment. We'll try again when you reload this page. If your credits don't appear, email support@nuancekorean.com.",
      blocked: "Buying is paused on this account because of a payment dispute. Please email support@nuancekorean.com." }
  });
  extend(I18N.ja, {
    buyBtn: function (price) { return "購入 · $" + price; },
    buyTitle: "クレジットを購入", buyPackLbl: "購入するパック", buyTest: "テストモード · 実際の請求なし",
    buyPaypal: "お支払いは PayPal のページで行います。カードや口座の情報を当サイトが見ることはありません。",
    buyCountry: "PayPal アカウントの国", buyPick: "国を選んでください",
    buyClosed: function (c) { return "この国ではまだクレジットを販売していません：" + c + "。無料の機能はそのまま使えます。販売を始めるときに1回だけメールでお知らせできます。"; },
    buyPoints: ["1回だけの購入です。定期購読ではありません。", "価格は米ドルです。PayPal の通貨換算手数料がかかることがあります。", "クレジットはお支払い後すぐに追加され、期限はありません。"],
    buyGo: "PayPal へ進む", buyWorking: "PayPal を開いています…",
    buyLoginFirst: "クレジットをアカウントに追加するため、先にログインしてください。",
    payCancel: "お支払いをキャンセルしました。請求はありません。",
    paidWait: "お支払いを完了しています…",
    paidDone: function (n) { return n + "クレジットを追加しました。ありがとうございます！"; },
    payCountry: "お使いの PayPal アカウントの国では、まだクレジットを販売していません。請求はありません。",
    payErr: { network: "PayPal に接続できませんでした。少し待ってからもう一度お試しください。", not_open: "購入はまだ始まっていません。", login: "クレジットをアカウントに追加するため、先にログインしてください。",
      declined: "PayPal でお支払いが承認されませんでした。請求はありません。別のカードや支払い方法をお試しください。",
      not_approved: "PayPal でお支払いが承認されていません。請求はありません。",
      pending: "PayPal がお支払いを処理しています。完了したらクレジットを追加します。",
      unsure: "お支払いを確認できませんでした。このページを再読み込みすると、もう一度確認します。クレジットが増えない場合は support@nuancekorean.com までご連絡ください。",
      blocked: "お支払いに関する異議申し立てがあったため、このアカウントでの購入を停止しています。support@nuancekorean.com までご連絡ください。" }
  });
  extend(I18N.zh, {
    buyBtn: function (price) { return "购买 · $" + price; },
    buyTitle: "购买点数", buyPackLbl: "你选择的点数包", buyTest: "测试模式 · 不会真实扣款",
    buyPaypal: "你将在 PayPal 的页面付款。我们看不到你的银行卡或账户信息。",
    buyCountry: "你的 PayPal 账户所在国家或地区", buyPick: "请选择",
    buyClosed: function (c) { return "我们暂时不能在这里销售点数：" + c + "。免费功能可以照常使用，开放时我们可以发一封邮件通知你。"; },
    buyPoints: ["一次性购买，不是订阅。", "价格以美元计。PayPal 可能会收取货币兑换费。", "付款后点数会立即添加，永不过期。"],
    buyGo: "前往 PayPal", buyWorking: "正在打开 PayPal…",
    buyLoginFirst: "请先登录，这样点数才会加到你的账号。",
    payCancel: "付款已取消，没有扣款。",
    paidWait: "正在完成付款…",
    paidDone: function (n) { return "已添加 " + n + " 点。谢谢！"; },
    payCountry: "你的 PayPal 账户所在国家或地区暂时不能购买点数。没有扣款。",
    payErr: { network: "无法连接 PayPal。请稍后再试。", not_open: "购买功能尚未开放。", login: "请先登录，这样点数才会加到你的账号。",
      declined: "PayPal 拒绝了这笔付款，没有扣款。请换一张卡或其他付款方式。",
      not_approved: "这笔付款没有在 PayPal 上确认，没有扣款。",
      pending: "PayPal 仍在处理你的付款，完成后会添加点数。",
      unsure: "我们无法确认你的付款。重新加载此页面时会再次确认。如果点数没有增加，请发邮件至 support@nuancekorean.com。",
      blocked: "由于付款争议，此账号已暂停购买。请发邮件至 support@nuancekorean.com。" }
  });

  /* 2026-12-23 refunds through PayPal: the unused share goes back at once */
  extend(I18N.en, {
    rfPoints: ["These credits (and that pack's leftover bonus) are taken off your balance right away.",
      "PayPal sends the money for your unused paid credits right away.",
      "It goes back to the way you paid. A card refund can take 5–10 days to show."],
    rfSentAuto: "Refund sent through PayPal. The credits were taken off your balance.",
    rfTax: "",
    loginToReport: "Please log in to send a report, so we can email you our answer.",
    buyBlocked: "Buying is paused on this account because of a card dispute. Please email support@nuancekorean.com.",
    rfBlocked: "Refunds are paused on this account because of a card dispute. Please email support@nuancekorean.com."
  });
  extend(I18N.ja, {
    rfPoints: ["このクレジット（そのパックの残りのボーナスも）はすぐに残高から差し引かれます。",
      "使っていない有料クレジットの分を、PayPal ですぐに返金します。",
      "お金は元の支払い方法に戻ります。カードへの返金は反映に5〜10日かかることがあります。"],
    rfSentAuto: "PayPal で返金しました。クレジットを残高から差し引きました。",
    rfTax: "",
    loginToReport: "報告を送るにはログインしてください。答えをメールでお送りします。",
    buyBlocked: "カードの異議申し立て（チャージバック）があったため、このアカウントでの購入を停止しています。support@nuancekorean.com までメールでご連絡ください。",
    rfBlocked: "カードの異議申し立て（チャージバック）があったため、このアカウントの返金を停止しています。support@nuancekorean.com までメールでご連絡ください。"
  });
  extend(I18N.zh, {
    rfPoints: ["这些点数（以及该点数包剩余的赠送点数）会立即从余额中扣除。",
      "未使用的付费点数会立即通过 PayPal 退款。",
      "款项退回原付款方式，退到银行卡可能需要5–10天才会显示。"],
    rfSentAuto: "已通过 PayPal 退款，点数已从余额扣除。",
    rfTax: "",
    loginToReport: "请先登录再发送反馈，我们会用邮件回复你。",
    buyBlocked: "由于银行卡争议（拒付），此账号已暂停购买。请发邮件至 support@nuancekorean.com。",
    rfBlocked: "由于银行卡争议（拒付），此账号已暂停退款。请发邮件至 support@nuancekorean.com。"
  });

  /* ---- 2026-12-14: 1:1 lessons booked and paid on this site (Cal.com + PayPal + Google Meet) ---- */
  extend(I18N.en, {
    lpSeeBtn: "See prices and times",
    lpTitle: "Lessons, prices and times",
    lpLead: "Pick a length, choose a time in your own time zone and pay with PayPal when you book. Lessons are on Google Meet; the link comes with your booking email.",
    lpMin: function (m) { return m + "-minute lesson"; },
    lpFor: { 30: "A first lesson, or a quick check of your writing and speaking.", 50: "A full lesson: conversation practice plus corrections and explanations." },
    lpBook: function (m, p) { return "Book " + m + " min · $" + p; },
    lpEmail: function (m) { return "Email to book " + m + " min"; },
    lpHoursTitle: "When lessons are open",
    lpKst: "Korea time (KST)", lpYours: "Your time",
    lpHoursNote: "No lessons on Thursdays or weekends. The booking page shows only the times still free.",
    lpRulesTitle: "Cancelling and changing",
    lpRules: function (hrs) { return [
      "Cancel or move a lesson at least " + hrs + " hours before it starts: full refund, or a new time.",
      "Less than " + hrs + " hours before, or if you don't come: no refund.",
      "If the teacher has to cancel, you always get a full refund or a new time, your choice.",
      "Prices are in US dollars. Lessons are paid through PayPal, not with site credits."
    ]; },
    bookBody: "Pick a lesson length below, choose a time that suits you, and pay with PayPal when you book."
  });
  extend(I18N.ja, {
    lpSeeBtn: "料金と時間を見る",
    lpTitle: "レッスン・料金・時間",
    lpLead: "長さを選び、自分のタイムゾーンで時間を選んで、予約のときに PayPal で支払います。レッスンは Google Meet で、リンクは予約メールに届きます。",
    lpMin: function (m) { return m + "分レッスン"; },
    lpFor: { 30: "はじめてのレッスンや、作文・会話の短いチェックに。", 50: "会話練習と、添削・説明までしっかり行うレッスン。" },
    lpBook: function (m, p) { return m + "分を予約 · $" + p; },
    lpEmail: function (m) { return m + "分をメールで予約"; },
    lpHoursTitle: "レッスンできる時間",
    lpKst: "韓国時間（KST）", lpYours: "あなたの時間",
    lpHoursNote: "木曜日と週末はレッスンがありません。予約ページには空いている時間だけが表示されます。",
    lpRulesTitle: "キャンセル・変更",
    lpRules: function (hrs) { return [
      "開始の" + hrs + "時間前までのキャンセル・変更：全額返金、または別の時間に変更。",
      hrs + "時間を切ってからのキャンセルや無断欠席：返金なし。",
      "講師の都合でキャンセルする場合は、いつでも全額返金か別の時間（お好きな方）。",
      "料金は米ドルです。レッスンはサイトのクレジットではなく PayPal で支払います。"
    ]; },
    bookBody: "下でレッスンの長さを選び、都合のよい時間を選んで、予約のときに PayPal で支払ってください。"
  });
  extend(I18N.zh, {
    lpSeeBtn: "查看价格和时间",
    lpTitle: "课程、价格和时间",
    lpLead: "选择课程时长，按你所在时区选时间，预约时用 PayPal 付款。课程在 Google Meet 上进行，链接会随预约邮件发给你。",
    lpMin: function (m) { return m + " 分钟课程"; },
    lpFor: { 30: "适合第一次上课，或快速检查写作和口语。", 50: "完整课程：对话练习，加上修改和讲解。" },
    lpBook: function (m, p) { return "预约 " + m + " 分钟 · $" + p; },
    lpEmail: function (m) { return "发邮件预约 " + m + " 分钟"; },
    lpHoursTitle: "可上课时间",
    lpKst: "韩国时间（KST）", lpYours: "你的时间",
    lpHoursNote: "周四和周末不上课。预约页面只显示还空着的时间。",
    lpRulesTitle: "取消和改期",
    lpRules: function (hrs) { return [
      "开课前 " + hrs + " 小时以上取消或改期：全额退款，或改到其他时间。",
      "不足 " + hrs + " 小时取消，或没有来上课：不退款。",
      "如果老师取消课程，你都可以选择全额退款或改到其他时间。",
      "价格以美元计。课程通过 PayPal 付款，不能用网站点数。"
    ]; },
    bookBody: "在下面选择课程时长，选一个方便的时间，预约时用 PayPal 付款。"
  });
  /* Lesson rules inside the legal pages: inserted before the last section, which moves down one number. */
  function addSection(doc, sec) {
    if (!doc || !doc.sections || !doc.sections.length) return;
    var arr = doc.sections, last = arr[arr.length - 1], n = parseInt(last.h, 10);
    if (!n) { arr.push(sec); return; }
    sec.h = n + ". " + sec.h;
    last.h = (n + 1) + last.h.slice(String(n).length);
    arr.splice(arr.length - 1, 0, sec);
  }
  I18N.en.refund.lead = "Nuance Korean sells credit packs and 1:1 lessons. There are no subscriptions, so nothing renews or charges you again.";
  I18N.ja.refund.lead = "Nuance Korean が販売するのはクレジットパックと1対1レッスンです。サブスクリプションはないので、自動で更新されたり再び請求されたりすることはありません。";
  I18N.zh.refund.lead = "Nuance Korean 销售点数包和一对一课程。没有订阅，所以不会自动续费或再次扣款。";
  addSection(I18N.en.refund, { h: "1:1 lessons", li: [
    "Lessons are paid through PayPal when you book, not with credits, so sections 1–6 don't apply to them.",
    "Cancel or move a lesson at least 12 hours before it starts: full refund to your PayPal, or a new time.",
    "Less than 12 hours before, or if you don't come: no refund.",
    "If the teacher cancels, or the lesson can't happen because of a problem on our side: full refund or a new time, your choice.",
    "To cancel or move a lesson, use the link in your booking email, or email support@nuancekorean.com."] });
  addSection(I18N.ja.refund, { h: "1対1レッスン", li: [
    "レッスンは予約のときに PayPal で支払い、クレジットは使いません。そのため第1〜6条はレッスンには適用されません。",
    "開始の12時間前までのキャンセル・変更：PayPal に全額返金、または別の時間に変更。",
    "12時間を切ってからのキャンセルや無断欠席：返金なし。",
    "講師がキャンセルした場合や、こちらの問題でレッスンができなかった場合：全額返金か別の時間（お好きな方）。",
    "キャンセル・変更は予約メールのリンクから、または support@nuancekorean.com へメールで。"] });
  addSection(I18N.zh.refund, { h: "一对一课程", li: [
    "课程在预约时通过 PayPal 付款，不使用点数，因此第 1–6 节不适用于课程。",
    "开课前 12 小时以上取消或改期：全额退回你的 PayPal，或改到其他时间。",
    "不足 12 小时取消，或没有来上课：不退款。",
    "如果老师取消，或因我们这边的问题无法上课：全额退款或改期，由你选择。",
    "取消或改期请使用预约邮件中的链接，或发邮件到 support@nuancekorean.com。"] });
  addSection(I18N.en.terms, { h: "1:1 lessons", p: ["One-to-one lessons are booked through our booking page (Cal.com), paid through PayPal and held on Google Meet. Prices, open times and the cancellation rules are on the Lessons page and in the refund policy. Please be on time; the lesson still ends at the booked time if you join late."] });
  addSection(I18N.ja.terms, { h: "1対1レッスン", p: ["1対1レッスンは予約ページ（Cal.com）で予約し、PayPal で支払い、Google Meet で行います。料金・時間・キャンセル規定は Lessons ページと返金ポリシーにあります。時間どおりに参加してください。遅れて参加しても、レッスンは予約した時間に終わります。"] });
  addSection(I18N.zh.terms, { h: "一对一课程", p: ["一对一课程通过预约页面（Cal.com）预约，用 PayPal 付款，在 Google Meet 上进行。价格、上课时间和取消规则见 Lessons 页面和退款政策。请准时上课；如果迟到，课程仍按预约的时间结束。"] });
  addSection(I18N.en.privacy, { h: "1:1 lessons", p: ["When you book a lesson, Cal.com (booking), PayPal (payment) and Google (Meet and calendar) receive the name, email and time you give them, under their own privacy policies. We see your name, email, booking time and payment status, and use them only to give and manage the lesson."] });
  addSection(I18N.ja.privacy, { h: "1対1レッスン", p: ["レッスンを予約すると、Cal.com（予約）・PayPal（支払い）・Google（Meet とカレンダー）が、入力された名前・メールアドレス・時間を各社のプライバシーポリシーに従って受け取ります。私たちが見るのは名前・メールアドレス・予約時間・支払い状況で、レッスンの提供と管理にだけ使います。"] });
  addSection(I18N.zh.privacy, { h: "一对一课程", p: ["预约课程时，Cal.com（预约）、PayPal（付款）和 Google（Meet 和日历）会按各自的隐私政策收到你提供的姓名、邮箱和时间。我们能看到你的姓名、邮箱、预约时间和付款状态，只用于提供和管理课程。"] });

  /* ---- 2026-12-15: booking calendar on Lessons + My page › Lessons ---- */
  extend(I18N.en, {
    bkTitle: "Book a lesson",
    bkLead: "Pick a length, then a free time. You pay with PayPal at the end.",
    bkLen: function (m, p) { return m + " min · $" + p; },
    bkSameEmail: "The booking uses your login email, so the lesson shows up in My page › Lessons.",
    bkLoginFirst: "Log in to book a lesson. Your booking is linked to your account, so you can see, change or cancel it in My page › Lessons.",
    bkMine: "My lessons",
    bkLoading: "Loading the calendar…",
    bkFailed: "The calendar didn't load. You can book on the booking page instead:",
    bkOpenPage: "Open booking page",
    bkDone: "Booked! Your Google Meet link is in the confirmation email.",
    tabLessons: "Lessons",
    mlLead: "Your 1:1 lessons. Times are shown in your time and in Korea time.",
    mlBook: "Book a lesson",
    mlUpcoming: "Upcoming", mlPast: "Past", mlCancelled: "Cancelled or moved",
    mlEmpty: "No lessons yet.",
    mlEmptyHint: "Booked with a different email? Only bookings made with your login email show here.",
    mlLoading: "Loading your lessons…",
    mlError: "Couldn't load your lessons. Please try again later.",
    mlMin: function (m) { return m + "-min lesson"; },
    mlKst: function (t) { return "Korea time: " + t; },
    mlStatus: { booked: "Booked", awaiting_payment: "Waiting for payment", cancelled: "Cancelled", rescheduled: "Moved to a new time", done: "Finished" },
    mlJoin: "Join Google Meet",
    mlJoinSoon: "The Meet link is in your booking email.",
    mlReschedule: "Change time",
    mlCancel: "Cancel lesson",
    mlCancelRule: function (h) { return "You can cancel or change the time up to " + h + " hours before the lesson; the refund goes back to your PayPal automatically."; },
    mlTooLate: function (h) { return "Less than " + h + " hours left, so this lesson can't be changed or refunded. Problem on our side? Email us."; },
    mlPayHint: "Payment wasn't finished. Open the booking page to pay, or the time will be released.",
    mlOpenBooking: "Open booking",
    bkKorea: "Paying with a PayPal account or card from Korea? PayPal doesn't allow payments between Korean accounts. Email {email} and we'll arrange a bank transfer instead.",
    mlRefund: { bankDone: "Refunded in full to your bank account.", bank: "We'll send your refund to your bank account within 3 business days.", refunded: "Refunded in full to your PayPal.", late: "Cancelled less than 12 hours before the lesson, so it isn't refunded.", pending: "Your refund is being processed. We'll send it to your PayPal within 3 business days." }
  });
  extend(I18N.ja, {
    bkTitle: "レッスンを予約",
    bkLead: "長さを選んでから、空いている時間を選んでください。最後に PayPal で支払います。",
    bkLen: function (m, p) { return m + "分 · $" + p; },
    bkSameEmail: "予約にはログインのメールアドレスを使うので、レッスンは My page › レッスン に表示されます。",
    bkLoginFirst: "レッスンを予約するにはログインしてください。予約はアカウントにつながるので、My page › レッスン で確認・変更・キャンセルができます。",
    bkMine: "マイレッスン",
    bkLoading: "カレンダーを読み込んでいます…",
    bkFailed: "カレンダーを読み込めませんでした。予約ページから予約できます：",
    bkOpenPage: "予約ページを開く",
    bkDone: "予約しました！Google Meet のリンクは確認メールにあります。",
    tabLessons: "レッスン",
    mlLead: "あなたの1対1レッスンです。時間はあなたの時間と韓国時間で表示します。",
    mlBook: "レッスンを予約",
    mlUpcoming: "これから", mlPast: "終わったレッスン", mlCancelled: "キャンセル・変更済み",
    mlEmpty: "まだレッスンはありません。",
    mlEmptyHint: "別のメールアドレスで予約しましたか？ここにはログインのメールアドレスで予約したレッスンだけが表示されます。",
    mlLoading: "レッスンを読み込んでいます…",
    mlError: "レッスンを読み込めませんでした。あとでもう一度お試しください。",
    mlMin: function (m) { return m + "分レッスン"; },
    mlKst: function (t) { return "韓国時間：" + t; },
    mlStatus: { booked: "予約済み", awaiting_payment: "支払い待ち", cancelled: "キャンセル", rescheduled: "別の時間に変更", done: "終了" },
    mlJoin: "Google Meet に参加",
    mlJoinSoon: "Meet のリンクは予約メールにあります。",
    mlReschedule: "時間を変更",
    mlCancel: "キャンセル",
    mlCancelRule: function (h) { return "レッスンの" + h + "時間前までならキャンセル・時間変更ができ、キャンセルすると PayPal に自動で全額返金されます。"; },
    mlTooLate: function (h) { return "開始まで" + h + "時間を切ったため、変更・返金はできません。こちらの問題の場合はメールでご連絡ください。"; },
    mlPayHint: "支払いが完了していません。予約ページで支払わないと、この時間は取り消されます。",
    mlOpenBooking: "予約を開く",
    bkKorea: "韓国の PayPal アカウントやカードで支払いますか？ PayPal では韓国のアカウント同士の支払いができません。{email} までメールをいただければ、銀行振込でご案内します。",
    mlRefund: { bankDone: "銀行口座に全額返金しました。", bank: "3営業日以内に銀行口座へ返金します。", refunded: "PayPal に全額返金しました。", late: "レッスンの12時間前を過ぎてのキャンセルのため、返金はありません。", pending: "返金を処理しています。3営業日以内に PayPal へ返金します。" }
  });
  extend(I18N.zh, {
    bkTitle: "预约课程",
    bkLead: "先选课程时长，再选空闲时间，最后用 PayPal 付款。",
    bkLen: function (m, p) { return m + " 分钟 · $" + p; },
    bkSameEmail: "预约使用你的登录邮箱，课程会显示在 My page › 课程。",
    bkLoginFirst: "请先登录再预约课程。预约会关联到你的账号，你可以在 My page › 课程 查看、改期或取消。",
    bkMine: "我的课程",
    bkLoading: "正在加载日历…",
    bkFailed: "日历没有加载出来。你也可以在预约页面预约：",
    bkOpenPage: "打开预约页面",
    bkDone: "预约成功！Google Meet 链接在确认邮件里。",
    tabLessons: "课程",
    mlLead: "你的一对一课程。时间按你的时间和韩国时间显示。",
    mlBook: "预约课程",
    mlUpcoming: "即将上课", mlPast: "已上过", mlCancelled: "已取消或改期",
    mlEmpty: "还没有课程。",
    mlEmptyHint: "用别的邮箱预约了？这里只显示用登录邮箱预约的课程。",
    mlLoading: "正在加载你的课程…",
    mlError: "无法加载课程，请稍后再试。",
    mlMin: function (m) { return m + " 分钟课程"; },
    mlKst: function (t) { return "韩国时间：" + t; },
    mlStatus: { booked: "已预约", awaiting_payment: "等待付款", cancelled: "已取消", rescheduled: "已改到其他时间", done: "已结束" },
    mlJoin: "进入 Google Meet",
    mlJoinSoon: "Meet 链接在预约邮件里。",
    mlReschedule: "改时间",
    mlCancel: "取消课程",
    mlCancelRule: function (h) { return "开课前 " + h + " 小时以上可以取消或改时间，取消后会自动全额退回你的 PayPal。"; },
    mlTooLate: function (h) { return "距离上课不足 " + h + " 小时，不能改期或退款。如果是我们这边的问题，请发邮件联系。"; },
    mlPayHint: "付款还没完成。请在预约页面付款，否则这个时间会被释放。",
    mlOpenBooking: "打开预约",
    bkKorea: "使用韩国的 PayPal 账户或银行卡付款吗？PayPal 不允许韩国账户之间付款。请发邮件到 {email}，我们会改用银行转账为你安排。",
    mlRefund: { bankDone: "已全额退回你的银行账户。", bank: "我们会在 3 个工作日内退款到你的银行账户。", refunded: "已全额退回你的 PayPal。", late: "在上课前不足 12 小时取消，因此不退款。", pending: "退款正在处理，3 个工作日内退回你的 PayPal。" }
  });
  /* the booking calendar is loaded from Cal.com on our Lessons page */
  [["en", " The booking calendar on the Lessons page is loaded from Cal.com. We keep your bookings (time, length, status, Meet link) to show them in My page › Lessons."],
   ["ja", " Lessons ページの予約カレンダーは Cal.com から読み込まれます。予約（時間・長さ・状態・Meet リンク）は My page › レッスン に表示するために保存します。"],
   ["zh", " Lessons 页面上的预约日历从 Cal.com 加载。我们会保存你的预约（时间、时长、状态、Meet 链接），以便在 My page › 课程 中显示。"]].forEach(function (x) {
    var secs = I18N[x[0]].privacy && I18N[x[0]].privacy.sections; if (!secs) return;
    for (var i = 0; i < secs.length; i++) if (/1:1|1対1|一对一/.test(secs[i].h) && secs[i].p) { secs[i].p[0] += x[1]; break; }
  });


  /* 2026-12-15 batch 3: notes are saved only with the button */
  extend(I18N.en, { notesLead: "Sentences you saved with “Save to notes”, with what changed and why.", recheckFree: "You checked this today with the same tone, so this one is free.",
    tabReports: "Reports", rpLead: "Problems you reported and refund requests, with our answer.", rpEmpty: "No reports yet. Use “Report a problem” under a Check result or More › Report.",
    rpWaiting: "Waiting", rpDone: "Answered", rpReply: "Our answer", rpKind: { check: "Sentence check", site: "Site", refund: "Refund" } });
  extend(I18N.ja, { notesLead: "「ノートに保存」で保存した文と、直したところ・その理由です。", recheckFree: "今日同じ話し方でチェックした文なので、今回は無料です。",
    tabReports: "報告", rpLead: "送った報告と返金申請、そして私たちの返事です。", rpEmpty: "まだ報告はありません。Check の結果の下の「Report a problem」か More › Report から送れます。",
    rpWaiting: "確認待ち", rpDone: "返事あり", rpReply: "私たちの返事", rpKind: { check: "文のチェック", site: "サイト", refund: "返金" } });
  extend(I18N.zh, { notesLead: "你用“保存到笔记”保存的句子，以及改了哪里、为什么。", recheckFree: "今天已用相同语气检查过这个句子，这次免费。",
    tabReports: "反馈", rpLead: "你提交的问题反馈和退款申请，以及我们的回复。", rpEmpty: "还没有反馈。可以在 Check 结果下方的“Report a problem”或 More › Report 提交。",
    rpWaiting: "等待处理", rpDone: "已回复", rpReply: "我们的回复", rpKind: { check: "句子检查", site: "网站", refund: "退款" } });

  /* 2026-12-22: "No issues found" instead of "✓ Correct" unless a native speaker confirmed the sentence */
  extend(I18N.en, { statusNoIssues: "No issues found", noIssuesNote: "We found nothing to fix, but the checker can miss mistakes. ✓ Correct appears only when a native speaker has confirmed the sentence." });
  extend(I18N.ja, { statusNoIssues: "問題は見つかりませんでした", noIssuesNote: "直すところは見つかりませんでしたが、見落としの可能性もあります。「✓ 正しい」は、ネイティブが確認した文にだけ表示されます。" });
  extend(I18N.zh, { statusNoIssues: "未发现问题", noIssuesNote: "没有发现需要修改的地方，但检查器可能会漏掉错误。只有母语者确认过的句子才会显示“✓ 正确”。" });

  /* 2026-12-22: sign-up source (ad links with ?from=name) in the privacy policy */
  function sourceNote(L, updated, account, tracking) {
    var P = I18N[L].privacy;
    P.updated = updated; P.sections[3].p.push(account); P.sections[4].li[1] = tracking;
  }
  sourceNote("en", "Last updated: December 24, 2026",
    "If you open the site from one of our ads or posts, the link has a short name such as “ph-insta”. When you create an account, we save that name with it, so we can count how many people each link brought, used the checker, came back or bought credits. The name waits in your browser for up to 30 days. We don't send it to any ad company.",
    "The site shows no ads and has no tracking cookies or outside analytics tools. Your browser keeps a random number for this site that is used only to stop spam (too many sends in a short time); it is not saved with your sentences.");
  sourceNote("ja", "最終更新：2026年12月24日",
    "当サイトの広告や投稿のリンクには「ph-insta」のような短い名前が付いています。そのリンクから来てアカウントを作ると、その名前をアカウントと一緒に保存し、リンクごとに登録した人、チェックを使った人、また来た人、クレジットを買った人の数を数えます。名前はブラウザに最長30日間残ります。広告会社には送りません。",
    "サイトに広告は表示せず、追跡クッキーや外部のアクセス解析ツールも使いません。スパム（短時間に大量の送信）を防ぐためだけに、ブラウザにこのサイト用のランダムな番号を保存します。この番号は文と一緒には保存しません。");
  sourceNote("zh", "最后更新：2026年12月24日",
    "我们的广告或帖子里的链接带有简短的名称，例如“ph-insta”。如果你通过这种链接来到网站并创建账号，我们会把该名称和账号一起保存，用来统计每个链接带来的注册人数，以及使用过检查、再次访问和购买点数的人数。该名称最多在你的浏览器中保留 30 天。我们不会把它发送给广告公司。",
    "本网站不显示广告，也不使用追踪 Cookie 或外部统计工具。浏览器会为本网站保存一个随机编号，只用于防止垃圾请求（短时间内大量发送），不会和你的句子一起保存。");

  /* 2026-12-22: tone / nuance changes are not shown as "Incorrect"; the same answer in the other tones */
  extend(I18N.en, { statusTone: function (n) { return "Tone / nuance · " + n; }, tipTone: "Tone / nuance", tonesTitle: "In other tones",
    toneTipTitle: "Not a grammar mistake", toneTipBody: "The yellow word is real Korean, but its tone or feeling may not fit this situation. See “Try this” for a better match." });
  extend(I18N.ja, { statusTone: function (n) { return "口調・ニュアンス · " + n; }, tipTone: "口調・ニュアンス", tonesTitle: "ほかの口調では",
    toneTipTitle: "文法の間違いではありません", toneTipBody: "黄色の言葉は実際に使う韓国語ですが、口調やニュアンスがこの場面に合わないかもしれません。より合う言い方は「こう直してみましょう」にあります。" });
  extend(I18N.zh, { statusTone: function (n) { return "语气 / 语感 · " + n; }, tipTone: "语气 / 语感", tonesTitle: "换成其他语气",
    toneTipTitle: "这不是语法错误", toneTipBody: "黄色的词是正确的韩语，但语气或语感可能不适合这个场合。更合适的说法请看“试试这样改”。" });

  /* 2026-12-22: My page, the two most repeated mistakes */
  extend(I18N.en, { mkTitle: "Your top 2 mistakes", mkTitleOne: "Your most repeated mistake",
    mkFrom: function (n) { return "Found in the " + n + " sentences you checked. Tone changes are not counted."; },
    mkEmpty: "Keep checking your sentences. When the same kind of mistake shows up in 2 sentences, you will see it here.",
    mkNext: "Your second mistake will appear here when it shows up in 2 sentences.", mkGoCheck: "Check a sentence",
    mkCount: function (n) { return "in " + n + " of your sentences"; }, mkQuiz: "Fix your own sentence", mkRight: "✓ Right!", mkWrong: "Not this time. The green one is right.", mkYouWrote: "You wrote:", mkMore: "Next sentence",
    mkPatterns: {
      batchim: "Look at the last letter of the noun. With a final consonant: 은, 이, 을. Without one: 는, 가, 를.",
      place: "Doing something at a place? 에서. Going there, or just being there? 에.",
      objSubj: "좋아하다, 먹다 and 배우다 take 을/를. 좋다, 되다 and 크다 take 이/가.",
      person: "Each verb picks its own particle: 친구에게 전화하다, 친구를 도와주다, 친구와 같이.",
      like: "이/가 좋다 means something is good. 을/를 좋아하다 means you like it.",
      time: "Match the verb to the time word: 어제 goes with 했어요, 내일 goes with 할 거예요.",
      because: "Before a request or a suggestion, use -(으)니까, also before -지 마세요. With 반갑다, 고맙다 and 미안하다, use -아/어서.",
      change: "Some verbs change shape before an ending: 듣다 becomes 들어요, 춥다 becomes 추워요.",
      finish: "A verb can't end a sentence in its dictionary form. 먹다 becomes 먹는다, 먹어요 or 먹습니다. Adjectives like 좋다 can.",
      nde: "Action verbs, 있다 and 없다 take -는데. Descriptive words take -(으)ㄴ데.",
      quote: "Adjectives take -다고 (좋다고), verbs take -ㄴ/는다고 (간다고, 먹는다고) and nouns take -(이)라고.",
      number: "Count things, people and hours with 한, 두, 세. Use 일, 이, 삼 for minutes, dates and money.",
      motAn: "못 means you can't do it, so it goes with actions. With words like 춥다, use 안.",
      dwae: "돼 is short for 되어. If 되어 fits, write 돼: 돼요, 됐어요." } });
  extend(I18N.ja, { mkTitle: "あなたの間違い トップ2", mkTitleOne: "いちばん多い間違い",
    mkFrom: function (n) { return "チェックした" + n + "文から見つけました。口調の変更は数えていません。"; },
    mkEmpty: "文のチェックを続けてください。同じ種類の間違いが2つの文で見つかると、ここに表示されます。",
    mkNext: "2つ目の間違いは、2つの文で見つかるとここに表示されます。", mkGoCheck: "文をチェックする",
    mkCount: function (n) { return n + "つの文で"; }, mkQuiz: "自分の文を直してみましょう", mkRight: "✓ 正解！", mkWrong: "残念。緑のほうが正解です。", mkYouWrote: "あなたの文：", mkMore: "次の文",
    mkPatterns: {
      batchim: "名詞の最後にパッチムがあれば 은・이・을、なければ 는・가・를 です。",
      place: "その場所で何かをするなら 에서。そこへ行く、そこにいる・あるなら 에。",
      objSubj: "좋아하다・먹다・배우다 には 을/를、좋다・되다・크다 には 이/가 を使います。",
      person: "助詞は動詞で決まります：친구에게 전화하다、친구를 도와주다、친구와 같이。",
      like: "이/가 좋다 は「〜が良い」、을/를 좋아하다 は「〜が好きだ」です。",
      time: "時の言葉に動詞を合わせます：어제 なら 했어요、내일 なら 할 거예요。",
      because: "お願いや誘いの前は -(으)니까。-지 마세요 の前も同じです。반갑다・고맙다・미안하다 の前は -아/어서。",
      change: "語尾の前で形が変わる動詞があります：듣다 → 들어요、춥다 → 추워요。",
      finish: "動詞は辞書の形のままでは文を終えられません。먹다 → 먹는다・먹어요・먹습니다。좋다 などの形容詞は、そのままでも終えられます。",
      nde: "動作の動詞と 있다・없다 は -는데、様子を表す言葉は -(으)ㄴ데。",
      quote: "形容詞は -다고（좋다고）、動詞は -ㄴ/는다고（간다고・먹는다고）、名詞は -(이)라고。",
      number: "物・人・時刻の「時」は 한・두・세。分・日付・お金は 일・이・삼。",
      motAn: "못 は「できない」なので動作に使います。춥다 のような言葉には 안。",
      dwae: "돼 は 되어 の短い形です。되어 に置き換えられれば 돼：돼요、됐어요。" } });
  extend(I18N.zh, { mkTitle: "你最常犯的 2 个错误", mkTitleOne: "你重复最多的错误",
    mkFrom: function (n) { return "来自你检查过的 " + n + " 个句子。语气的修改不计算在内。"; },
    mkEmpty: "请继续检查句子。同一类错误在 2 个句子中出现后，就会显示在这里。",
    mkNext: "第二个错误在 2 个句子中出现后，会显示在这里。", mkGoCheck: "检查句子",
    mkCount: function (n) { return "出现在你的 " + n + " 个句子中"; }, mkQuiz: "改一改自己的句子", mkRight: "✓ 答对了！", mkWrong: "没答对。绿色的才是正确答案。", mkYouWrote: "你写的是：", mkMore: "下一句",
    mkPatterns: {
      batchim: "看名词最后有没有收音。有收音：은、이、을；没有收音：는、가、를。",
      place: "在某个地方做事用 에서；去某个地方，或只是在那里，用 에。",
      objSubj: "좋아하다、먹다、배우다 用 을/를；좋다、되다、크다 用 이/가。",
      person: "助词由动词决定：친구에게 전화하다、친구를 도와주다、친구와 같이。",
      like: "이/가 좋다 表示“某物很好”，을/를 좋아하다 表示“喜欢某物”。",
      time: "动词要和时间词一致：어제 配 했어요，내일 配 할 거예요。",
      because: "请求或提议前用 -(으)니까，-지 마세요 前也一样；和 반갑다、고맙다、미안하다 一起用 -아/어서。",
      change: "有些动词在词尾前会变形：듣다 → 들어요，춥다 → 추워요。",
      finish: "动词的词典形不能直接结束句子。먹다 → 먹는다、먹어요、먹습니다。좋다 这类形容词可以。",
      nde: "动作动词和 있다、없다 用 -는데；描述性的词用 -(으)ㄴ데。",
      quote: "形容词用 -다고（좋다고），动词用 -ㄴ/는다고（간다고、먹는다고），名词用 -(이)라고。",
      number: "数东西、人和“几点”用 한、두、세；分钟、日期和钱用 일、이、삼。",
      motAn: "못 表示“不能做”，用于动作；춥다 这类词用 안。",
      dwae: "돼 是 되어 的缩写。能换成 되어 就写 돼：돼요、됐어요。" } });

  /* 2026-12-22: my sentence → site → native speaker, side by side */
  extend(I18N.en, { cmpYou: "Your sentence", cmpSite: "Site’s answer", cmpNative: "Native speaker", cmpRight: "✓ Your sentence was right", cmpSame: "✓ Agrees with the site", cmpDiff: "Different from the site" });
  extend(I18N.ja, { cmpYou: "あなたの文", cmpSite: "サイトの答え", cmpNative: "ネイティブの答え", cmpRight: "✓ あなたの文で正解", cmpSame: "✓ サイトと同じ答え", cmpDiff: "サイトと違う答え" });
  extend(I18N.zh, { cmpYou: "你的句子", cmpSite: "网站的答案", cmpNative: "母语者的答案", cmpRight: "✓ 你的句子是对的", cmpSame: "✓ 与网站答案一致", cmpDiff: "与网站答案不同" });

  /* 2026-12-22: Native feedback in two lists */
  extend(I18N.en, { nativeLead: "Your sentence questions and voice recordings, with replies from a native Korean speaker. Replies usually arrive within 12 hours (weekdays).", nativeTabText: "Sentence questions", nativeTabVoice: "Voice feedback", nativeGoCheck: "Go to Sentence Check",
    nativeEmptyText: "No questions yet. Check a sentence, then press “Ask a native” under the result.", nativeEmptyVoice: "No voice feedback yet. Record yourself in Speak out loud, then press “Ask a native”." });
  extend(I18N.ja, { nativeLead: "文の質問と録音への、韓国語ネイティブからの返信です。返信はふつう12時間以内（平日）に届きます。", nativeTabText: "文の質問", nativeTabVoice: "音声フィードバック", nativeGoCheck: "Sentence Check へ",
    nativeEmptyText: "まだ質問はありません。文をチェックして、結果の下の「ネイティブに質問」を押してください。", nativeEmptyVoice: "まだ音声フィードバックはありません。Speak out loud で録音して「ネイティブに質問」を押してください。" });
  extend(I18N.zh, { nativeLead: "你的句子提问和录音，以及韩语母语者的回复。回复通常在 12 小时内（工作日）送达。", nativeTabText: "句子提问", nativeTabVoice: "语音反馈", nativeGoCheck: "前往 Sentence Check",
    nativeEmptyText: "还没有提问。先检查句子，再点结果下方的“问母语者”。", nativeEmptyVoice: "还没有语音反馈。先在 Speak out loud 录音，再点“问母语者”。" });

  /* 2026-12-22 My page: four menus */
  extend(I18N.en, { tabAccount: "Account", histSaved: "Saved", notesEmptySaved: "No saved sentences yet. Press “Save to notes” under a result to keep it here." });
  extend(I18N.ja, { tabNative: "ネイティブの回答", tabAccount: "アカウント", histSaved: "保存済み", notesEmptySaved: "保存した文はまだありません。結果の下の「ノートに保存」を押すと、ここに残ります。" });
  extend(I18N.zh, { tabAccount: "账号", histSaved: "已保存", notesEmptySaved: "还没有保存的句子。点结果下方的“保存到笔记”，就会保留在这里。" });

  /* 2026-12-22: eight fixes from trying the site as a learner */
  extend(I18N.en, { needKorean: "Please write a sentence in Korean. Nothing was used.", clearSentence: "Clear the sentence",
    checkLoginFirst: function (max) { return "Examples 1–6 are free without logging in. Log in to check your own sentences · " + max + " free every day"; },
    pressCheckSample: "Press Check to see the answer. Examples are free.", pressCheckFree: "Press Check again to see this tone. You checked this sentence today, so it’s free.",
    recheckFree: "You already checked this sentence today, so this one is free.",
    guestTryTitle: "Now try your own sentence", guestTryBody: function (max) { return "Log in for free: " + max + " checks every day and 20 welcome credits. No password needed."; }, guestTryBtn: "Check my own sentence",
    cardQuizTitle: "Try it: which one fits?", mkMore: "Next sentence", cardNavLbl: "Other grammar cards", cardPrev: "← Previous card", cardNext: "Next card →", cardTry: "Check your own sentence",
    askNativeBody: "We don’t analyze your pronunciation automatically. A native Korean speaker listens to your recording and replies with a voice comment within 12 hours (weekdays)." });
  extend(I18N.ja, { needKorean: "韓国語の文を入力してください。回数は減っていません。", clearSentence: "文を消す",
    checkLoginFirst: function (max) { return "例文1〜6はログインなしで無料です。自分の文はログインしてチェック · 毎日 " + max + " 回無料"; },
    pressCheckSample: "「チェックする」を押すと答えが出ます。例文は無料です。", pressCheckFree: "もう一度「チェックする」を押すと、この話し方の答えが出ます。今日チェックした文なので無料です。",
    recheckFree: "今日すでにチェックした文なので、今回は無料です。",
    guestTryTitle: "次は自分の文を試してみましょう", guestTryBody: function (max) { return "無料でログイン：毎日 " + max + " 回のチェックと20クレジット。パスワードは不要です。"; }, guestTryBtn: "自分の文をチェック",
    cardQuizTitle: "やってみよう：どちらが合う？", cardNavLbl: "ほかの文法カード", cardPrev: "← 前のカード", cardNext: "次のカード →", cardTry: "自分の文をチェックする",
    askNativeBody: "発音の自動分析はしていません。韓国語ネイティブが録音を聞いて、12時間以内（平日）に音声でコメントを返します。" });
  extend(I18N.zh, { needKorean: "请输入韩语句子。没有扣除次数。", clearSentence: "清空句子",
    checkLoginFirst: function (max) { return "例句 1–6 无需登录即可免费查看。登录后可检查自己的句子 · 每天免费 " + max + " 次"; },
    pressCheckSample: "按“检查”查看答案。例句免费。", pressCheckFree: "再按一次“检查”即可查看这种语气。这个句子今天已检查过，所以免费。",
    recheckFree: "这个句子今天已经检查过，这次免费。",
    guestTryTitle: "现在试试你自己的句子", guestTryBody: function (max) { return "免费登录：每天 " + max + " 次检查，另送 20 点。无需密码。"; }, guestTryBtn: "检查我的句子",
    cardQuizTitle: "试一试：哪个合适？", cardNavLbl: "其他语法卡片", cardPrev: "← 上一张", cardNext: "下一张 →", cardTry: "检查自己的句子",
    askNativeBody: "我们不会自动分析你的发音。韩语母语者会听你的录音，并在 12 小时内（工作日）用语音回复。" });

  /* 2026-12-22: tidier footer */
  extend(I18N.en, { footPolicy: "Policies" });
  extend(I18N.ja, { footPolicy: "規約とポリシー", tutorTitle: "講師について",
    /* "|" = a good place to break the line (app.js phrased) */
    guestTryTitle: "次は自分の文を|試してみましょう", lessonsTitle: "ネイティブ講師と|学ぶ韓国語。" });
  extend(I18N.zh, { footPolicy: "条款与政策", tutorTitle: "关于老师",
    lessonsTitle: "跟韩语母语老师|一起学。" });

  /* 2026-12-23: microphone help, voice feedback "opening soon", login inside other apps, tab names */
  extend(I18N.en, { homeTitle: "Korean particle and ending checker", micAsk: "Allow the microphone to start…",
    micBlocked: "The microphone is blocked, so nothing was recorded. Allow it for nuancekorean.com in your browser or phone settings and press Record again, or upload an audio file.",
    micNone: "We couldn’t find a microphone, so nothing was recorded. Try another browser or device, or upload an audio file.",
    voiceSoonTag: "Opening soon", voiceSoonNotify: "Email me when it opens", voiceWriteBtn: "Ask in writing",
    voiceSoonBody: "Voice feedback from a native speaker opens when credits go on sale. Until then, ask about your sentence in writing: a native speaker answers within 12 hours (weekdays).",
    authInApp: "Get a one-time login code by email. No password needed. Google login doesn’t work inside this app; to use it, open nuancekorean.com in Safari or Chrome." });
  extend(I18N.ja, { homeTitle: "韓国語の助詞・語尾チェック", micAsk: "マイクの使用を許可してください…",
    micBlocked: "マイクがブロックされているため、録音されていません。ブラウザまたは端末の設定で nuancekorean.com のマイクを許可して、もう一度「録音」を押すか、音声ファイルをアップロードしてください。",
    micNone: "マイクが見つからないため、録音されていません。別のブラウザや端末を使うか、音声ファイルをアップロードしてください。",
    voiceSoonTag: "近日開始", voiceSoonNotify: "開始をメールで受け取る", voiceWriteBtn: "文章で質問する",
    voiceSoonBody: "ネイティブの音声フィードバックは、クレジットの販売開始後に利用できます。それまでは文章で質問できます。ネイティブが12時間以内（平日）に答えます。",
    authInApp: "メールで1回限りのログインコードを受け取ってください。パスワードは不要です。このアプリの中では Google ログインが使えません。使う場合は Safari や Chrome で nuancekorean.com を開いてください。" });
  extend(I18N.zh, { homeTitle: "韩语助词和词尾检查", micAsk: "请允许使用麦克风…",
    micBlocked: "麦克风被阻止，没有录到声音。请在浏览器或手机设置中允许 nuancekorean.com 使用麦克风，再按一次“录音”，或上传音频文件。",
    micNone: "找不到麦克风，没有录到声音。请换一个浏览器或设备，或上传音频文件。",
    voiceSoonTag: "即将开放", voiceSoonNotify: "开放时发邮件通知我", voiceWriteBtn: "用文字提问",
    voiceSoonBody: "母语者语音反馈将在点数开始销售后开放。在此之前，你可以用文字提问，母语者会在 12 小时内（工作日）回答。",
    authInApp: "通过邮箱获取一次性登录码，不需要密码。在这个应用里无法使用 Google 登录；如需使用，请在 Safari 或 Chrome 中打开 nuancekorean.com。" });
  /* 2026-12-23: shorter choices, the long ones were cut off in the phone's select box */
  extend(I18N.en, { reportKinds: { wrongFix: "Wrong or unnatural fix", missed: "It missed a mistake", explain: "Unclear or wrong reason", other: "Something else" } });
  extend(I18N.ja, { reportKinds: { wrongFix: "直した文が不自然・間違い", missed: "間違いを見逃した", explain: "説明が間違い・不明確", other: "その他" } });
  extend(I18N.zh, { reportKinds: { wrongFix: "修改后的句子不对或不自然", missed: "漏掉了错误", explain: "说明有误或看不懂", other: "其他" } });

  /* 2026-12-23 (second site check): saved for later, History pages + remove, current names, privacy: Resend and jsDelivr */
  extend(I18N.en, { sendLater: "We couldn’t send it: no connection. It’s saved here, and we’ll send it when you’re back online.",
    showMore: function (n) { return "Show " + n + " more"; }, histRemoved: "Removed from your history.", histRemoveFail: "We couldn’t remove it. Check your connection and try again.",
    histRemoveAsk: "Remove this from your history? This can’t be undone. (To also delete the sentence we saved for review, email support@nuancekorean.com.)",
    packUses: function (n) { return [n.check + " sentence checks", "or " + n.voice + " voice replies from a native speaker"]; } });
  I18N.en.topUses.ai = function (n) { return "= " + n + " more Speak out loud practices"; };
  I18N.en.topUses.voice = function (n) { return "= " + n + (n === 1 ? " voice reply" : " voice replies") + " from a native speaker"; };
  extend(I18N.ja, { sendLater: "接続がないため送信できませんでした。ここに保存したので、オンラインに戻ったら送信します。",
    showMore: function (n) { return "あと " + n + " 件を表示"; }, histRemoved: "履歴から削除しました。", histRemoveFail: "削除できませんでした。接続を確認して、もう一度お試しください。",
    histRemoveAsk: "この記録を履歴から削除しますか？元に戻せません。（確認用に保存された文も削除したい場合は support@nuancekorean.com へご連絡ください。）" });
  I18N.ja.topUses.ai = function (n) { return "= Speak out loud " + n + "回分"; };
  extend(I18N.zh, { sendLater: "没有网络，未能发送。内容已保存在这里，恢复联网后会自动发送。",
    showMore: function (n) { return "再显示 " + n + " 条"; }, histRemoved: "已从记录中删除。", histRemoveFail: "删除失败。请检查网络后重试。",
    histRemoveAsk: "要从记录中删除这一条吗？删除后无法恢复。（如果还想删除我们为审核保存的句子，请发邮件至 support@nuancekorean.com。）" });
  I18N.zh.topUses.ai = function (n) { return "= Speak out loud " + n + " 次"; };
  I18N.en.privacy.sections[4].li.push("Emails from the site (login codes) are sent through Resend, which receives your email address to deliver them. The login program is loaded from jsDelivr, which may see your IP address. If you are offline when you send something, it waits in this browser until it is sent.");
  I18N.ja.privacy.sections[4].li.push("サイトからのメール（ログインコード）は Resend を通じて送信され、配信のためにメールアドレスが Resend に渡ります。ログイン用のプログラムは jsDelivr から読み込むため、jsDelivr に IP アドレスが見えることがあります。オフラインのときに送信した内容は、送信されるまでこのブラウザに保存されます。");
  I18N.zh.privacy.sections[4].li.push("网站发出的邮件（登录码）通过 Resend 发送，Resend 会收到你的邮箱地址用于投递。登录程序从 jsDelivr 加载，jsDelivr 可能会看到你的 IP 地址。如果你在离线时发送内容，内容会保存在此浏览器中，直到发送完成。");

  /* 2026-12-23: 300-character limit on the sentence boxes */
  extend(I18N.en, { textFull: "That’s the limit. Check longer texts in parts." });
  extend(I18N.ja, { textFull: "上限です。長い文章は分けてチェックしてください。" });
  extend(I18N.zh, { textFull: "已达上限。较长的内容请分段检查。" });

  /* 2026-12-28 (payment screens check): sales are open, so no "demo" words; lessons closed for the EU and the UK */
  extend(I18N.en, { billingNote: "You pay with PayPal, in US dollars. Credits can be bought in some countries only.", seePlans: "See credit packs",
    notifyTitleC: "Get notified when it opens in your country", notifyBodyC: "We can’t sell credits in your country yet. Leave your email and we’ll send you one message when that changes.",
    notifyThanksC: "Thanks! We’ll email you when it opens in your country.",
    buyListFail: "We couldn’t load the list of countries.", buyRetry: "Try again",
    bkHome: "Country you live in", bkClosed: "Lessons aren’t open to people living in the EU or the UK yet. You can still use everything else that’s free here.",
    lpNoEu: "Lessons aren’t open to people living in the EU or the UK yet." });
  extend(I18N.ja, { billingNote: "お支払いは PayPal（米ドル）です。購入できるのは一部の国だけです。", seePlans: "クレジットパックを見る",
    notifyBtn: "販売開始の通知を受け取る", notifySend: "通知を受け取る",
    notifyTitleC: "お住まいの国で始まったらお知らせ", notifyBodyC: "お住まいの国ではまだクレジットを販売していません。メールアドレスを残していただければ、始まったときに一度だけお知らせします。",
    notifyThanksC: "ありがとうございます！お住まいの国で始まったらメールでお知らせします。",
    buyListFail: "国のリストを読み込めませんでした。", buyRetry: "もう一度試す",
    bkHome: "お住まいの国", bkClosed: "EU とイギリスにお住まいの方は、まだレッスンを予約できません。無料の機能はそのまま使えます。",
    lpNoEu: "EU とイギリスにお住まいの方は、まだレッスンを予約できません。" });
  extend(I18N.zh, { billingNote: "通过 PayPal 以美元付款。目前仅部分国家和地区可以购买点数。", seePlans: "查看点数包",
    notifyTitleC: "当地开放时通知我", notifyBodyC: "你所在的国家或地区暂时不能购买点数。留下邮箱，开放时我们会发一封邮件通知你。",
    notifyThanksC: "谢谢！在你的国家或地区开放时，我们会发邮件通知你。",
    buyListFail: "无法加载国家和地区列表。", buyRetry: "重试",
    bkHome: "你居住的国家或地区", bkClosed: "目前欧盟和英国的居民还不能预约课程。其他免费功能可以照常使用。",
    lpNoEu: "目前欧盟和英国的居民还不能预约课程。" });
  (function () {
    var add = {
      en: ["Lessons aren’t open to people living in the EU or the UK yet.", "“Notify me” sends the email you type, the pack you chose and your country. We use it only to email you once when you can buy credits there.", "Last updated: December 28, 2026",
        " Before the calendar opens we ask which country you live in; the answer stays in this browser."],
      ja: ["EU とイギリスにお住まいの方は、まだレッスンを予約できません。", "「通知を受け取る」では、入力したメールアドレス・選んだパック・国が送られます。その国で購入できるようになったときに一度だけお知らせするために使います。", "最終更新：2026年12月28日",
        "カレンダーを開く前にお住まいの国をお聞きしますが、その答えはこのブラウザにだけ残ります。"],
      zh: ["目前欧盟和英国的居民还不能预约课程。", "“开放时通知我”会发送你填写的邮箱、选择的点数包和国家或地区。我们只用它在当地可以购买时发一封邮件通知你。", "最后更新：2026年12月28日",
        "打开日历前，我们会询问你居住的国家或地区，答案只保存在此浏览器中。"]
    };
    Object.keys(add).forEach(function (l) {
      var T = I18N[l].terms, P = I18N[l].privacy, a = add[l];
      T.sections[T.sections.length - 2].p.push(a[0]); P.updated = a[2]; /* the terms carry their own date (2026-12-30 price change) */
      P.sections[1].p[P.sections[1].p.length - 1] = a[1];
      var L = P.sections[P.sections.length - 2].p; L[0] += a[3];
    });
  })();

  /* 2026-12-28 word check: a word that is not in the dictionary (js/spell.js). Not a mistake for sure, so careful wording. */
  extend(I18N.en, { spTag: function (n) { return n === 1 ? "1 word to check" : n + " words to check"; },
    spNote: function (n) { return "We don’t recognize " + (n === 1 ? "this word" : "these words") + ", so please check the spelling and the ending. If it’s a name or a foreign word, it may be fine."; },
    spTipTitle: "Not in our dictionary", spTip: "Check the spelling. Names and foreign words may be fine." });
  extend(I18N.ja, { spTag: function (n) { return "確認したい単語 " + n; },
    spNote: function () { return "この単語は辞書に見つかりませんでした。つづりと語尾を確認してください。名前や外来語なら、そのままで大丈夫なこともあります。"; },
    spTipTitle: "辞書にない単語", spTip: "つづりを確認してください。名前や外来語なら大丈夫なこともあります。" });
  extend(I18N.zh, { spTag: function (n) { return n + " 个词需要确认"; },
    spNote: function () { return "词典里没有找到这个词，请检查拼写和词尾。如果是人名或外来语，可能没有问题。"; },
    spTipTitle: "词典里没有的词", spTip: "请检查拼写。人名和外来语可能没有问题。" });
  /* 2026-12-29 (owner): why a dotted word has no answer */
  extend(I18N.en, { spNoFix: function (n) { return "There’s no corrected sentence because we couldn’t work out the right spelling of " + (n === 1 ? "this word" : "these words") + "."; },
    spLeft: function (n) { return "We couldn’t work out the right spelling of " + (n === 1 ? "this word, so it stays" : "these words, so they stay") + " as you wrote " + (n === 1 ? "it" : "them") + " in the corrected sentence."; },
    spNote: function (n) { return "Please check the spelling and the ending. If it’s a name or a foreign word, it may be fine."; } });
  extend(I18N.ja, { spNoFix: function () { return "この単語の正しいつづりがわからなかったため、直した文を出していません。"; },
    spLeft: function () { return "この単語の正しいつづりがわからなかったため、直した文でも書いたままにしてあります。"; },
    spNote: function () { return "つづりと語尾を確認してください。名前や外来語なら、そのままで大丈夫なこともあります。"; } });
  extend(I18N.zh, { spNoFix: function () { return "我们没能判断这个词的正确写法，所以没有给出修改后的句子。"; },
    spLeft: function () { return "我们没能判断这个词的正确写法，所以修改后的句子里保留了你写的样子。"; },
    spNote: function () { return "请检查拼写和词尾。如果是人名或外来语，可能没有问题。"; } });
  /* The dictionary's license asks for a credit: Terms, section 2 */
  I18N.en.terms.sections[1].p.push("The word check uses the open Korean dictionary hunspell-dict-ko (GPL 3.0). Its license and source are listed at nuancekorean.com/dict/README.txt.");
  I18N.ja.terms.sections[1].p.push("単語の確認には、公開されている韓国語辞書 hunspell-dict-ko（GPL 3.0）を使っています。ライセンスと入手先は nuancekorean.com/dict/README.txt にあります。");
  I18N.zh.terms.sections[1].p.push("单词检查使用公开的韩语词典 hunspell-dict-ko（GPL 3.0）。许可证和来源见 nuancekorean.com/dict/README.txt。");

  /* 2026-12-29 signup window: why it opened, how many fixes, help when the code email does not arrive */
  extend(I18N.en, { peekTitle: "See your result, free", peekBtn: "See my result, free",
    peekLead: "Log in to see the full result. You get 5 free sentence checks every day.",
    peekFound: function (b, t) { var x = b === 1 ? "1 thing to fix" : b + " things to fix", y = t === 1 ? "1 tone suggestion" : t + " tone suggestions";
      return "We found " + (b && t ? x + " and " + y : b ? x : y) + "."; },
    peekWords: function (n) { return n === 1 ? "We found 1 word to check." : "We found " + n + " words to check."; },
    peekNone: "We didn’t find anything to fix.", peekDone: "We checked your sentence.",
    authCodeTitle: "Check your email",
    authCodeSent: function (e) { return "We sent a 6-digit code to " + e + ". Type it below."; },
    authCodeHelp: "No email after a minute? Look in your spam folder, or send the code again.",
    authCodeAgain: "Send the code again", authCodeAgainOk: "We sent a new code. Please use the newest email.",
    authCodeNotSent: "We couldn’t send the email. Please try again in a minute." });
  extend(I18N.ja, { peekTitle: "無料で|結果を見る", peekBtn: "無料で結果を見る",
    peekLead: "ログインすると、結果をすべて見られます。文のチェックは毎日5回まで無料です。",
    peekFound: function (b, t) { return b && t ? "直すところが " + b + " か所、言葉づかいの提案が " + t + " 件あります。" : b ? "直すところが " + b + " か所あります。" : "言葉づかいの提案が " + t + " 件あります。"; },
    peekWords: function (n) { return "確認したい単語が " + n + " 個あります。"; },
    peekNone: "直すところは見つかりませんでした。", peekDone: "文をチェックしました。",
    authCodeTitle: "メールを|確認してください",
    authCodeSent: function (e) { return e + " に6桁のコードを送りました。下に入力してください。"; },
    authCodeHelp: "1分たっても届かないときは、迷惑メールフォルダを確認するか、もう一度送信してください。",
    authCodeAgain: "コードをもう一度送る", authCodeAgainOk: "新しいコードを送りました。いちばん新しいメールのコードを使ってください。",
    authCodeNotSent: "メールを送れませんでした。1分ほど待って、もう一度お試しください。" });
  extend(I18N.zh, { peekTitle: "免费查看结果", peekBtn: "免费查看结果",
    peekLead: "登录后可以查看完整结果。每天可以免费检查 5 个句子。",
    peekFound: function (b, t) { return b && t ? "发现 " + b + " 处需要修改，还有 " + t + " 条语气建议。" : b ? "发现 " + b + " 处需要修改。" : "有 " + t + " 条语气建议。"; },
    peekWords: function (n) { return "有 " + n + " 个词需要确认。"; },
    peekNone: "没有发现需要修改的地方。", peekDone: "句子已经检查完了。",
    authCodeTitle: "请查看邮箱",
    authCodeSent: function (e) { return "6 位验证码已发送到 " + e + "，请在下面输入。"; },
    authCodeHelp: "一分钟后还没收到？请查看垃圾邮件文件夹，或重新发送验证码。",
    authCodeAgain: "重新发送验证码", authCodeAgainOk: "新的验证码已发送，请使用最新邮件中的验证码。",
    authCodeNotSent: "邮件发送失败，请一分钟后再试。" });

  /* 2026-12-29: another rule may still change the ending of the dotted word, so don't say it stays as written */
  extend(I18N.en, { spLeft: function (n) { return "We couldn’t work out the right spelling of " + (n === 1 ? "this word, so it" : "these words, so they") + " may still be wrong in the corrected sentence."; } });
  extend(I18N.ja, { spLeft: function () { return "この単語の正しいつづりがわからなかったため、直した文でもまだ間違っているかもしれません。"; } });
  extend(I18N.zh, { spLeft: function () { return "我们没能判断这个词的正确写法，所以修改后的句子里这个词可能还是错的。"; } });

  /* 2026-12-29 (owner): "mistakes may remain" right under the answer, and the long-sentence box no longer says that
     particles and endings are fine (the rules miss some of those too) */
  extend(I18N.en, { missFixed: "We fixed only what we found. There may be other mistakes.", missClean: "We found nothing to fix, but we may have missed something.",
    missMore: "There may be other mistakes, too.", missAsk: "Ask a native to check it all", missQuestion: "Please check the whole sentence and tell me what to fix.",
    askMoreTitleUnsure: "Want a full check?", askMoreBodyUnsure: "This checker looks at particles (조사), endings (어미) and common spelling, and it can miss mistakes. It does not check word choice or word order. A native Korean speaker can check the whole sentence. Reply in My page within 12 hours (weekdays)." });
  extend(I18N.ja, { missFixed: "見つかったところだけを直しました。ほかにも間違いが残っているかもしれません。", missClean: "直すところは見つかりませんでしたが、見落としがあるかもしれません。",
    missMore: "ほかにも間違いがあるかもしれません。", missAsk: "ネイティブに文全体を見てもらう", missQuestion: "文全体を見て、直すところを教えてください。",
    askMoreTitleUnsure: "文全体を|確認しますか？", askMoreBodyUnsure: "このチェッカーが見るのは助詞（조사）・語尾（어미）とよくあるつづりで、見落とすこともあります。言葉の選び方や語順は確認しません。韓国語ネイティブが文全体を確認します。12時間以内（平日）にマイページに返信が届きます。" });
  extend(I18N.zh, { missFixed: "我们只修改了发现的地方，可能还有其他错误。", missClean: "没有发现需要修改的地方，但可能有遗漏。",
    missMore: "可能还有其他错误。", missAsk: "请母语者检查整句话", missQuestion: "请检查整句话，告诉我需要修改的地方。",
    askMoreTitleUnsure: "要检查整句话吗？", askMoreBodyUnsure: "这个检查器只看助词（조사）、词尾（어미）和常见拼写，也可能会漏掉错误。用词和语序不在检查范围内。韩语母语者可以帮你检查整句话。12小时内（工作日）回复会发到 My page。" });

  /* 2026-12-29 (owner): My page › Native feedback › Native corrected (free reviews of checked sentences) */
  extend(I18N.en, { nativeTabFixed: "Native corrected", nativeLeadFixed: "A native speaker sometimes reviews sentences people check, for free. If their answer is different from ours, you’ll see it here.",
    nativeEmptyFixed: "Nothing here yet. When a native speaker corrects a sentence you checked, it will appear here.", nativeFixedTag: "Free review", nativeCheckedOn: function (d) { return "Checked " + d; },
    ntFixed: function (n) { return n === 1 ? "A native speaker corrected a sentence you checked" : "A native speaker corrected " + n + " sentences you checked"; },
    bellEmpty: "No notifications yet. You’ll see one here when a native speaker answers your question or corrects a sentence you checked, or when a report gets a reply." });
  extend(I18N.ja, { nativeTabFixed: "ネイティブの修正", nativeLeadFixed: "チェックされた文を、韓国語ネイティブが無料で見直すことがあります。サイトの答えと違うときは、ここに表示されます。",
    nativeEmptyFixed: "まだありません。チェックした文をネイティブが直すと、ここに表示されます。", nativeFixedTag: "無料の見直し", nativeCheckedOn: function (d) { return "チェック日 " + d; },
    ntFixed: function (n) { return n === 1 ? "チェックした文をネイティブが直しました" : "チェックした文のうち" + n + "文をネイティブが直しました"; },
    bellEmpty: "お知らせはまだありません。ネイティブが質問に答えたり、チェックした文を直したとき、報告に返事があったときにここに表示されます。" });
  extend(I18N.zh, { nativeTabFixed: "母语者修改", nativeLeadFixed: "韩语母语者有时会免费查看大家检查过的句子。如果母语者的答案与网站不同，就会显示在这里。",
    nativeEmptyFixed: "还没有内容。母语者修改你检查过的句子后，会显示在这里。", nativeFixedTag: "免费查看", nativeCheckedOn: function (d) { return "检查日期 " + d; },
    ntFixed: function (n) { return n === 1 ? "母语者修改了你检查过的句子" : "母语者修改了你检查过的 " + n + " 个句子"; },
    bellEmpty: "还没有通知。母语者回答你的问题或修改你检查过的句子，或者你的反馈有了回复时，会显示在这里。" });
  /* 2026-12-30 (owner): a note on a sentence that was already right is shown there too. */
  extend(I18N.en, { nativeLeadFixed: "A native speaker sometimes reviews sentences people check, for free. If they correct your sentence or leave a note on it, you’ll see it here.",
    nativeEmptyFixed: "Nothing here yet. When a native speaker corrects a sentence you checked or leaves a note on it, it will appear here.",
    ntNoted: function (n) { return n === 1 ? "A native speaker left a note on a sentence you checked" : "A native speaker left notes on " + n + " sentences you checked"; },
    ntReviewed: function (n) { return "A native speaker reviewed " + n + " sentences you checked"; } });
  extend(I18N.ja, { nativeLeadFixed: "チェックされた文を、韓国語ネイティブが無料で見直すことがあります。文を直したり、メモを付けたりしたときは、ここに表示されます。",
    nativeEmptyFixed: "まだありません。チェックした文をネイティブが直したり、メモを付けたりすると、ここに表示されます。",
    ntNoted: function (n) { return n === 1 ? "チェックした文にネイティブがメモを付けました" : "チェックした文のうち" + n + "文にネイティブがメモを付けました"; },
    ntReviewed: function (n) { return "チェックした文のうち" + n + "文をネイティブが見直しました"; } });
  extend(I18N.zh, { nativeLeadFixed: "韩语母语者有时会免费查看大家检查过的句子。如果母语者修改了你的句子或留下备注，就会显示在这里。",
    nativeEmptyFixed: "还没有内容。母语者修改你检查过的句子或留下备注后，会显示在这里。",
    ntNoted: function (n) { return n === 1 ? "母语者给你检查过的句子留了备注" : "母语者给你检查过的 " + n + " 个句子留了备注"; },
    ntReviewed: function (n) { return "母语者查看了你检查过的 " + n + " 个句子"; } });

  /* 2027-01-01 (owner): Grammar cards → the three English guide pages (same order as vCards in js/app.js) */
  extend(I18N.en, { guidesTitle: "Guides", guidesNote: "", guides: [["Particles", "All the main particles in one chart"], ["Verb conjugation", "Tenses, politeness and irregular verbs"], ["Honorifics", "씨, 님, 오빠, 언니 and respectful words"], ["Sentence structure", "Word order, from short to long sentences"]] });
  extend(I18N.ja, { guidesTitle: "ガイド", guidesNote: "英語のページです", guides: [["助詞", "主な助詞を一つの表で"], ["動詞の活用", "時制、丁寧さ、不規則動詞"], ["敬語", "씨、님、오빠、언니 と敬語の言葉"], ["文の組み立て", "語順、短い文から長い文まで"]] });
  extend(I18N.zh, { guidesTitle: "指南", guidesNote: "英文页面", guides: [["助词", "一张表看懂主要助词"], ["动词变化", "时态、礼貌程度和不规则动词"], ["敬语", "씨、님、오빠、언니 和敬语词"], ["句子结构", "语序，从短句到长句"]] });

  /* 2026-12-31 (owner): "What did you mean?" — four fixes that depend on the meaning. opts(who): the learner's choices,
     tip(wrong, when): what to change after choice 2, why(wrong, right, rule): the reason after a choice. */
  function mw(w, r) { return w + " → " + r + ": "; }
  extend(I18N.en, {
    meanTitle: "What did you mean?", meanLead: "The right answer depends on your meaning. No extra credit.", meanUnsure: "I’m not sure",
    meanSaid: "You meant:", meanLeft: "We left this part as you wrote it. A native speaker can tell you which one fits.", meanChange: "Change my choice",
    meanTag: "1 question", meanTagFix: "1 thing to change", peekAsk: "We have a question about your sentence.",
    meanWho: { "친구": "my friend", "엄마": "my mom", "어머니": "my mother", "아빠": "my dad", "아버지": "my father", "부모님": "my parents", "선생님": "my teacher" }, meanWhoElse: "this person",
    mean: {
      met: { opts: function (p) { return ["I met " + p + ".", p.charAt(0).toUpperCase() + p.slice(1) + " met someone else."]; },
        tip: function (w) { return "Then say who they met, before 만나서: " + w + " ○○를 만나서 …"; },
        why: function (w, r) { return mw(w, r) + "the person you met takes 을/를: 친구를 만나서."; } },
      lend: { opts: function (p) { return ["I lent it to " + p + ".", "I borrowed it from " + p + "."]; },
        why: function (w, r, rule) { return mw(w, r) + (rule === "lendBorrow" ? "빌려주다 means “to lend”. When you receive it, use 빌리다 (to borrow): 친구에게서 책을 빌렸어요." : "에게 / 한테 means “to” someone, and 에게서 / 한테서 means “from”. You gave it, so use 에게 / 한테."); } },
      when: { opts: function () { return ["It already happened.", "It will happen later."]; },
        tip: function (w, d) { return "“" + d + "” is in the past, so it does not go with " + w + ". Change it to a future word, such as 내일 (tomorrow)."; },
        why: function (w, r) { return mw(w, r) + "it already happened, so the ending is past (-았/었-)."; } },
      miss: { opts: function (p) { return ["I miss " + p + ".", "I want to see " + p + " in person."]; },
        tip: function () { return "Then your sentence is fine as it is."; },
        why: function (w, r) { return mw(w, r) + "when you miss someone, the usual form is N이/가 보고 싶다."; } } } });
  extend(I18N.en.msg, { lendBorrow: function (w, r) { return I18N.en.mean.lend.why(w, r, "lendBorrow"); } });
  extend(I18N.ja, {
    meanTitle: "どういう意味ですか？", meanLead: "意味によって正しい答えが変わります。追加のクレジットはかかりません。", meanUnsure: "よくわからない",
    meanSaid: "選んだ意味：", meanLeft: "ここは書いたままにしました。どちらが合うかは、ネイティブに聞くことができます。", meanChange: "選び直す",
    meanTag: "質問 1件", meanTagFix: "変えるところ 1か所", peekAsk: "この文について質問があります。",
    meanWho: { "친구": "友達", "엄마": "母", "어머니": "母", "아빠": "父", "아버지": "父", "부모님": "両親", "선생님": "先生" }, meanWhoElse: "この人",
    mean: {
      met: { opts: function (p) { return ["私が" + p + "に会った。", p + "がほかの人に会った。"]; },
        tip: function (w) { return "だれに会ったのかを 만나서 の前に書いてください：" + w + " ○○를 만나서 …"; },
        why: function (w, r) { return mw(w, r) + "会った相手には 을/를 を付けます：친구를 만나서。"; } },
      lend: { opts: function (p) { return ["私が" + p + "に貸した。", "私が" + p + "から借りた。"]; },
        why: function (w, r, rule) { return mw(w, r) + (rule === "lendBorrow" ? "빌려주다 は「貸す」です。借りた側なら 빌리다 を使います：친구에게서 책을 빌렸어요。" : "에게・한테 は「〜に」、에게서・한테서 は「〜から」です。貸した側なので 에게・한테 を使います。"); } },
      when: { opts: function () { return ["もう終わったこと。", "これからすること。"]; },
        tip: function (w, d) { return "「" + d + "」は過去のことなので、" + w + " とは合いません。내일（明日）のような未来の言葉に変えてください。"; },
        why: function (w, r) { return mw(w, r) + "もう終わったことなので、語尾は過去形（-았/었-）です。"; } },
      miss: { opts: function (p) { return [p + "が恋しい。", p + "に直接会いたい。"]; },
        tip: function () { return "それなら、このままで大丈夫です。"; },
        why: function (w, r) { return mw(w, r) + "恋しいという意味では、普通 N이/가 보고 싶다 と言います。"; } } } });
  extend(I18N.ja.msg, { lendBorrow: function (w, r) { return I18N.ja.mean.lend.why(w, r, "lendBorrow"); } });
  extend(I18N.zh, {
    meanTitle: "你想说的是哪个意思？", meanLead: "意思不同，正确答案也不同。不会额外扣点数。", meanUnsure: "我不确定",
    meanSaid: "你选择的意思：", meanLeft: "这个地方保留了你原来的写法。你可以问母语者哪一种合适。", meanChange: "重新选择",
    meanTag: "1 个问题", meanTagFix: "1 处需要修改", peekAsk: "关于这个句子，我们有一个问题。",
    meanWho: { "친구": "朋友", "엄마": "妈妈", "어머니": "妈妈", "아빠": "爸爸", "아버지": "爸爸", "부모님": "父母", "선생님": "老师" }, meanWhoElse: "这个人",
    mean: {
      met: { opts: function (p) { return ["我见了" + p + "。", p + "见了别人。"]; },
        tip: function (w) { return "那么请在 만나서 前面写出见了谁：" + w + " ○○를 만나서 …"; },
        why: function (w, r) { return mw(w, r) + "你见的人后面用 을/를：친구를 만나서。"; } },
      lend: { opts: function (p) { return ["我借给了" + p + "。", "我从" + p + "那里借来了。"]; },
        why: function (w, r, rule) { return mw(w, r) + (rule === "lendBorrow" ? "빌려주다 是“借出”。如果是你借来的，要用 빌리다：친구에게서 책을 빌렸어요。" : "에게、한테 表示“给某人”，에게서、한테서 表示“从某人那里”。是你借给对方，所以用 에게、한테。"); } },
      when: { opts: function () { return ["已经发生了。", "以后才会发生。"]; },
        tip: function (w, d) { return "“" + d + "”是过去的时间，不能和 " + w + " 一起用。请换成 내일（明天）这样表示将来的词。"; },
        why: function (w, r) { return mw(w, r) + "事情已经发生了，所以词尾用过去式（-았/었-）。"; } },
      miss: { opts: function (p) { return ["我想念" + p + "。", "我想亲自见" + p + "。"]; },
        tip: function () { return "那么这个句子不用改。"; },
        why: function (w, r) { return mw(w, r) + "表示想念某人时，一般说 N이/가 보고 싶다。"; } } } });
  extend(I18N.zh.msg, { lendBorrow: function (w, r) { return I18N.zh.mean.lend.why(w, r, "lendBorrow"); } });

  /* 2026-12-31 (owner): every "needs review" answer is asked; "When does this happen?" buttons under the answer */
  extend(I18N.en, { meanFixTitle: "Did you mean this?", meanFixLead: "We’re not sure about this one, so please choose.",
    meanFixed: function (w, r) { return "You chose " + r + " instead of " + w + "."; }, meanKept: function (w) { return "We kept " + w + " as you wrote it, but it may still need a fix."; },
    when: { title: "When does this happen?", past: "It already happened", now: "Now, or usually", later: "Later",
      fits: function (w) { return "Your ending fits: " + w + "."; },
      toPast: function (w, r) { return w + " → " + r + ": it already happened, so use the past ending (-았/었-)."; },
      toNow: function (w, r) { return w + " → " + r + ": for now or a habit, use the present ending."; },
      toLater: function (w, r) { return w + " → " + r + ": for a plan, use -(으)ㄹ 거예요."; },
      laterBoth: function (w, r) { return w + " also works for a plan when the time is clear, such as 내일 (tomorrow). " + r + " makes it clear without a time word."; },
      laterState: function (w) { return w + " describes a state, so we can’t change it to the future for you."; },
      laterAsk: "This sentence is about the past. We can’t change it to the future for you.",
      clashLater: function (d) { return "“" + d + "” is in the future. If it already happened, change that word too."; },
      clashPastNow: function (d) { return "“" + d + "” is in the past. If you mean now, change that word too."; },
      clashPast: function (d) { return "“" + d + "” is in the past. If it happens later, change it to a word such as 내일 (tomorrow)."; } } });
  extend(I18N.en.mean, {
    fix: { opts: function (p, q) { return ["Yes, I meant " + q.right, "No, keep " + q.wrong]; } },
    past: { opts: function () { return ["It already happened.", "It is still true, or it happens regularly."]; }, why: function (w, r) { return mw(w, r) + "it already happened, so use the past form (-았/었-)."; } },
    later: { opts: function () { return ["It will happen later.", "It already happened."]; }, tip: function (w, d) { return "“" + d + "” is in the future, so it does not go with " + w + ". Change it to a past word, such as 어제 (yesterday)."; }, why: function (w, r) { return mw(w, r) + "it has not happened yet, so use -(으)ㄹ 거예요."; } },
    to: { opts: function (p) { return ["I went to " + p + ".", "I left from " + p + "."]; }, tip: function (w) { return "To say you left, use 나오다 or 출발하다: " + w + " 나왔어요 / 출발했어요."; }, why: function (w, r) { return mw(w, r) + "the place you go to takes 에."; } },
    with: { opts: function (p) { return ["I do it together with " + p + ".", p.charAt(0).toUpperCase() + p.slice(1) + " and others do it, not me."]; }, why: function (w, r) { return mw(w, r) + "the person you do it with takes 와/과 before 같이."; } } });
  extend(I18N.ja, { meanFixTitle: "こういう意味ですか？", meanFixLead: "ここは確かではないので、選んでください。",
    meanFixed: function (w, r) { return w + " の代わりに " + r + " を選びました。"; }, meanKept: function (w) { return w + " は書いたままにしましたが、まだ間違っているかもしれません。"; },
    when: { title: "いつのことですか？", past: "もう終わったこと", now: "今・ふだんのこと", later: "これからのこと",
      fits: function (w) { return "語尾は合っています：" + w; },
      toPast: function (w, r) { return w + " → " + r + "：もう終わったことなので、過去形（-았/었-）を使います。"; },
      toNow: function (w, r) { return w + " → " + r + "：今のことやふだんのことには、現在形を使います。"; },
      toLater: function (w, r) { return w + " → " + r + "：予定には -(으)ㄹ 거예요 を使います。"; },
      laterBoth: function (w, r) { return "내일（明日）のように時がはっきりしていれば、" + w + " も予定に使えます。" + r + " なら、時の言葉がなくても予定だとわかります。"; },
      laterState: function (w) { return w + " は状態を表すので、未来の形には直せません。"; },
      laterAsk: "この文は過去のことを表しています。未来の形には直せません。",
      clashLater: function (d) { return "「" + d + "」は未来を表します。もう終わったことなら、この言葉も変えてください。"; },
      clashPastNow: function (d) { return "「" + d + "」は過去を表します。今のことなら、この言葉も変えてください。"; },
      clashPast: function (d) { return "「" + d + "」は過去を表します。これからのことなら、내일（明日）のような言葉に変えてください。"; } } });
  extend(I18N.ja.mean, {
    fix: { opts: function (p, q) { return ["はい、" + q.right + " です", "いいえ、" + q.wrong + " のままにする"]; } },
    past: { opts: function () { return ["もう終わったこと。", "今も続くこと、またはいつものこと。"]; }, why: function (w, r) { return mw(w, r) + "もう終わったことなので、過去形（-았/었-）を使います。"; } },
    later: { opts: function () { return ["これからすること。", "もう終わったこと。"]; }, tip: function (w, d) { return "「" + d + "」は未来を表すので、" + w + " とは合いません。어제（昨日）のような過去の言葉に変えてください。"; }, why: function (w, r) { return mw(w, r) + "まだ起きていないことなので、-(으)ㄹ 거예요 を使います。"; } },
    to: { opts: function (p) { return [p + " へ行った。", p + " から出た。"]; }, tip: function (w) { return "出たことを言うときは、나오다 や 출발하다 を使います：" + w + " 나왔어요 / 출발했어요。"; }, why: function (w, r) { return mw(w, r) + "行き先には 에 を付けます。"; } },
    with: { opts: function (p) { return ["私が" + p + "と一緒にする。", "私ではなく、" + p + "がほかの人とする。"]; }, why: function (w, r) { return mw(w, r) + "一緒にする相手には、같이 の前で 와/과 を付けます。"; } } });
  extend(I18N.zh, { meanFixTitle: "你想说的是这个吗？", meanFixLead: "这个地方我们不太确定，请你来选择。",
    meanFixed: function (w, r) { return "你选择了 " + r + "，而不是 " + w + "。"; }, meanKept: function (w) { return w + " 保留了你原来的写法，但可能仍然需要修改。"; },
    when: { title: "这是什么时候的事？", past: "已经发生了", now: "现在或平时", later: "以后",
      fits: function (w) { return "词尾是合适的：" + w; },
      toPast: function (w, r) { return w + " → " + r + "：事情已经发生了，所以用过去式（-았/었-）。"; },
      toNow: function (w, r) { return w + " → " + r + "：说现在或平时的事，用现在式。"; },
      toLater: function (w, r) { return w + " → " + r + "：说计划时用 -(으)ㄹ 거예요。"; },
      laterBoth: function (w, r) { return "如果有 내일（明天）这样明确的时间，" + w + " 也可以表示计划。用 " + r + "，没有时间词也很清楚。"; },
      laterState: function (w) { return w + " 表示状态，我们无法帮你改成将来的说法。"; },
      laterAsk: "这个句子说的是过去的事，我们无法帮你改成将来的说法。",
      clashLater: function (d) { return "“" + d + "”表示将来。如果事情已经发生了，这个词也要改。"; },
      clashPastNow: function (d) { return "“" + d + "”表示过去。如果说的是现在，这个词也要改。"; },
      clashPast: function (d) { return "“" + d + "”表示过去。如果是以后的事，请换成 내일（明天）这样的词。"; } } });
  extend(I18N.zh.mean, {
    fix: { opts: function (p, q) { return ["是的，我想说 " + q.right, "不是，保留 " + q.wrong]; } },
    past: { opts: function () { return ["已经发生了。", "现在仍然如此，或者经常这样。"]; }, why: function (w, r) { return mw(w, r) + "事情已经发生了，所以用过去式（-았/었-）。"; } },
    later: { opts: function () { return ["以后才会发生。", "已经发生了。"]; }, tip: function (w, d) { return "“" + d + "”表示将来，不能和 " + w + " 一起用。请换成 어제（昨天）这样表示过去的词。"; }, why: function (w, r) { return mw(w, r) + "事情还没有发生，所以用 -(으)ㄹ 거예요。"; } },
    to: { opts: function (p) { return ["我去了 " + p + "。", "我从 " + p + " 离开了。"]; }, tip: function (w) { return "想说离开时，用 나오다 或 출발하다：" + w + " 나왔어요 / 출발했어요。"; }, why: function (w, r) { return mw(w, r) + "要去的地方后面用 에。"; } },
    with: { opts: function (p) { return ["我和" + p + "一起做。", "不是我，是" + p + "和别人一起做。"]; }, why: function (w, r) { return mw(w, r) + "一起做的人后面，在 같이 前用 와/과。"; } } });

  /* 2027-01-01: which word did you mean? (words the dictionary does not know) */
  extend(I18N.en, { pickTitle: "Which word did you mean?", pickLead: "We can’t find this word in the dictionary. Choose the word you meant and we’ll check the sentence again, free.",
    pickKeep: "It’s right as I wrote it (a name, for example)", pickSkip: "None of these / I’m not sure", pickSaid: "You chose:",
    pickSource: "Meanings: Korean Basic Dictionary, National Institute of Korean Language" });
  extend(I18N.ja, { pickTitle: "どの単語のつもりでしたか？", pickLead: "この単語は辞書に見つかりませんでした。書きたかった単語を選ぶと、もう一度無料で確認します。",
    pickKeep: "書いたままで正しい（名前など）", pickSkip: "この中にない・よくわからない", pickSaid: "選んだ単語：",
    pickSource: "意味の出典：国立国語院「韓国語基礎辞典」" });
  extend(I18N.zh, { pickTitle: "你想写的是哪个词？", pickLead: "词典里没有找到这个词。选择你想写的词，我们会免费再检查一次。",
    pickKeep: "我写的没错（比如人名）", pickSkip: "这里没有 / 我不确定", pickSaid: "你选择的词：",
    pickSource: "释义来源：韩国国立国语院《韩国语基础词典》" });
  I18N.en.terms.sections[1].p.push("Word meanings, and which particles some verbs take, come from the Korean Basic Dictionary of the National Institute of Korean Language (CC BY-SA 2.0 KR), shortened by us. See nuancekorean.com/krdict/README.txt.");
  I18N.ja.terms.sections[1].p.push("単語の意味と、一部の動詞がどの助詞を取るかという情報は、国立国語院「韓国語基礎辞典」（CC BY-SA 2.0 KR）の内容を短くしたものです。詳しくは nuancekorean.com/krdict/README.txt をご覧ください。");
  I18N.zh.terms.sections[1].p.push("单词释义，以及部分动词搭配哪个助词的信息，来自韩国国立国语院《韩国语基础词典》（CC BY-SA 2.0 KR），由我们缩短。详见 nuancekorean.com/krdict/README.txt。");

  /* 2027-01-01: compare particles. partKinds: [what it is for, translation of the example in js/app.js PART_EX] */
  extend(I18N.en, { partHint: "Not sure about a particle? Press a blue one to compare.", partTitle: "What do you want to say?", partYou: "You wrote", partNo: "Our checker would change this",
    partFree: "Choose one and we’ll check the sentence again, free.", partKeep: "Keep what I wrote",
    partKinds: { topic: ["the topic (“as for …”), or a contrast", "I’m a student."], subj: ["the subject: who or what does it, or is like that", "It’s raining."], obj: ["the object: what the action is done to", "I read a book."],
      e: ["where you go, where something is, or when", "I go to school."], eseo: ["where an action happens, or “from”", "I study at school."], ro: ["“toward”, or “by / with” (transport, a tool)", "I go by bus."],
      ege: ["“to” a person", "I give a friend a present."], wa: ["“with” or “and”", "I hang out with a friend."], "do": ["“too, also”", "I’m going, too."] } });
  extend(I18N.ja, { partHint: "助詞に迷ったら、青い助詞を押して比べてみましょう。", partTitle: "何を言いたいですか？", partYou: "書いた形", partNo: "チェッカーはこれを直します",
    partFree: "一つ選ぶと、もう一度無料で確認します。", partKeep: "書いたままにする",
    partKinds: { topic: ["話題（「〜は」）や対比", "私は学生です。"], subj: ["主語：だれが・何がするか、そうであるか", "雨が降っています。"], obj: ["目的語：動作の対象（「〜を」）", "本を読みます。"],
      e: ["行き先、ある場所、時（「〜に」）", "学校に行きます。"], eseo: ["動作をする場所（「〜で」）、出発点（「〜から」）", "学校で勉強します。"], ro: ["方向（「〜へ」）、手段や道具（「〜で」）", "バスで行きます。"],
      ege: ["相手の人（「〜に」）", "友達にプレゼントをあげます。"], wa: ["「〜と」", "友達と遊びます。"], "do": ["「〜も」", "私も行きます。"] } });
  extend(I18N.zh, { partHint: "不确定用哪个助词？点一下蓝色的助词，比较一下。", partTitle: "你想说什么？", partYou: "你写的", partNo: "我们的检查会改掉这个",
    partFree: "选一个，我们会免费再检查一次。", partKeep: "保留我写的",
    partKinds: { topic: ["话题（“至于……”）或对比", "我是学生。"], subj: ["主语：谁或什么做、是什么样", "下雨了。"], obj: ["宾语：动作的对象", "我读书。"],
      e: ["去的地方、所在的地方或时间", "我去学校。"], eseo: ["动作发生的地方，或“从……”", "我在学校学习。"], ro: ["方向，或交通工具、手段", "我坐公交车去。"],
      ege: ["动作所向的人（“给、对”）", "我送朋友礼物。"], wa: ["“和、跟”", "我和朋友一起玩。"], "do": ["“也”", "我也去。"] } });

  /* 2027-01-01 (owner): under the sentence box when one sentence is long (js/app.js LONG_ONE) */
  extend(I18N.en, { longTip: "Long sentence? Split it into shorter ones. Short sentences are easier to check." });
  extend(I18N.ja, { longTip: "長い文は、短い文に分けて書いてみてください。短い文のほうがチェックしやすくなります。" });
  extend(I18N.zh, { longTip: "句子太长时，请分成几个短句。短句更容易检查。" });

  /* 2027-01-02 (owner): word order. Korean content reviewed by a native teacher */
  (function () {
    function q(w, r, c) { return "“" + w + "” → “" + r + "”" + c; }
    extend(I18N.en.msg, {
      negOrder: function (w, r) { return q(w, r, ": ") + "안 and 못 go right before the verb (저는 안 가요). With noun + 하다 verbs, they go right before 하다 (수영 못 해요)."; },
      countOrder: function (w, r) { return q(w, r, ": ") + "in Korean the thing comes first, then the number and the counting word: 사과 세 개, 친구 두 명."; },
      verbEnd: function (w, r) { return q(w, r, ": ") + "the verb usually comes at the end of a Korean sentence. People do say it your way when they add something while speaking, but in writing the verb goes last."; } });
    extend(I18N.ja.msg, {
      negOrder: function (w, r) { return q(w, r, "：") + "안 と 못 は動詞のすぐ前に置きます（저는 안 가요）。「名詞 + 하다」の動詞では 하다 のすぐ前です（수영 못 해요）。"; },
      countOrder: function (w, r) { return q(w, r, "：") + "韓国語では、物や人が先で、そのあとに数と助数詞が来ます：사과 세 개、친구 두 명。"; },
      verbEnd: function (w, r) { return q(w, r, "：") + "韓国語の文では、動詞はふつう最後に来ます。話しながら付け足すときはこの順番でも言いますが、書くときは動詞を最後に置きます。"; } });
    extend(I18N.zh.msg, {
      negOrder: function (w, r) { return q(w, r, "：") + "안 和 못 要放在动词前面（저는 안 가요）。“名词 + 하다”类动词放在 하다 前面（수영 못 해요）。"; },
      countOrder: function (w, r) { return q(w, r, "：") + "韩语里先说东西或人，再说数字和量词：사과 세 개、친구 두 명。"; },
      verbEnd: function (w, r) { return q(w, r, "：") + "韩语句子里，动词通常放在最后。说话时临时补充，也会这样说；写的时候请把动词放在最后。"; } });
  })();

  /* 2027-01-02 (owner): the yellow badge for word order; the guest line says "suggestion" because it can be tone or word order */
  extend(I18N.en, { statusOrder: function (n) { return "Word order · " + n; }, tipOrder: "Word order",
    orderTipBody: "People say it this way when they add something while speaking. In writing, the verb usually goes at the end. See “Try this” for the usual order.",
    peekFound: function (b, t) { var x = b === 1 ? "1 thing to fix" : b + " things to fix", y = t === 1 ? "1 suggestion" : t + " suggestions"; return "We found " + (b && t ? x + " and " + y : b ? x : y) + "."; } });
  extend(I18N.ja, { statusOrder: function (n) { return "語順 · " + n; }, tipOrder: "語順",
    orderTipBody: "話しながら付け足すときは、この順番でも言います。書くときは、動詞をふつう最後に置きます。よくある順番は「こう直してみましょう」にあります。",
    peekFound: function (b, t) { return b && t ? "直すところが " + b + " か所、提案が " + t + " 件あります。" : b ? "直すところが " + b + " か所あります。" : "提案が " + t + " 件あります。"; } });
  extend(I18N.zh, { statusOrder: function (n) { return "语序 · " + n; }, tipOrder: "语序",
    orderTipBody: "说话时临时补充，也会用这个顺序。写的时候，动词通常放在最后。常用的顺序请看“试试这样改”。",
    peekFound: function (b, t) { return b && t ? "发现 " + b + " 处需要修改，还有 " + t + " 条建议。" : b ? "发现 " + b + " 处需要修改。" : "有 " + t + " 条建议。"; } });

  /* 2027-01-02 (owner): 많이 / 잘 before the object, a yellow suggestion */
  extend(I18N.en, { orderTipAdv: "많이 and 잘 usually go right before the verb: 책을 많이 읽어요." });
  extend(I18N.ja, { orderTipAdv: "많이 と 잘 は、ふつう動詞のすぐ前に置きます：책을 많이 읽어요。" });
  extend(I18N.zh, { orderTipAdv: "많이 和 잘 通常放在动词前面：책을 많이 읽어요。" });
  extend(I18N.en.msg, { advOrder: function (w, r) { return "“" + w + "” → “" + r + "”: 많이 and 잘 usually go right before the verb, after the object (책을 많이 읽어요, 한국어를 잘 해요). Your order is understood, but it sounds less natural."; } });
  extend(I18N.ja.msg, { advOrder: function (w, r) { return "“" + w + "” → “" + r + "”：많이 と 잘 は、ふつう目的語のあと、動詞のすぐ前に置きます（책을 많이 읽어요、한국어를 잘 해요）。この順番でも通じますが、少し不自然に聞こえます。"; } });
  extend(I18N.zh.msg, { advOrder: function (w, r) { return "“" + w + "” → “" + r + "”：많이 和 잘 通常放在宾语后面、动词前面（책을 많이 읽어요、한국어를 잘 해요）。你的语序能听懂，但不太自然。"; } });

  /* 2027-01-02 (owner): rules for what the old tests still missed */
  extend(I18N.en.msg, {
    passVerb: function (w, r) { return "“" + w + "” → “" + r + "”: nobody is named who does it, so use the passive verb: 길이 막혔어요, 전화가 끊겼어요, 산이 보여요, 생각이 바뀌었어요."; },
    poseSeo: function (w, r) { return "“" + w + "” → “" + r + "”: when you stay in that position, or do it that way, use -아/어서: 의자에 앉아서 기다렸어요, 걸어서 가요. -고 only lists two actions."; },
    goIng: function (w, r) { return "“" + w + "” → “" + r + "”: an action in progress is -고 있다: 책을 읽고 있어요, 밥을 먹고 있어요. -아/어 있다 is for a state that stays (앉아 있어요)."; },
    adnPlan: function (w, r) { return "“" + w + "” → “" + r + "”: it has not happened yet, so the verb before the noun takes -(으)ㄹ: 배울 기회, 해야 할 일."; },
    gradu: function (w, r) { return "“" + w + "” → “" + r + "”: 졸업하다 (graduate) takes 을/를: 대학교를 졸업했어요."; },
    goTo: function (w, r) { return "“" + w + "” → “" + r + "”: to say you go somewhere in order to study, use -(으)러 가다: 공부하러 가요, 공부를 하러 가요."; } });
  extend(I18N.ja.msg, {
    passVerb: function (w, r) { return "“" + w + "” → “" + r + "”：誰がしたかを言わないので、受け身の形の動詞を使います：길이 막혔어요、전화가 끊겼어요、산이 보여요、생각이 바뀌었어요。"; },
    poseSeo: function (w, r) { return "“" + w + "” → “" + r + "”：その姿勢や方法のまま次のことをするときは -아/어서 を使います：의자에 앉아서 기다렸어요、걸어서 가요。-고 は二つの動作を並べるだけです。"; },
    goIng: function (w, r) { return "“" + w + "” → “" + r + "”：進行中の動作は -고 있다 です：책을 읽고 있어요、밥을 먹고 있어요。-아/어 있다 は続いている状態に使います（앉아 있어요）。"; },
    adnPlan: function (w, r) { return "“" + w + "” → “" + r + "”：まだしていないことなので、名詞の前の動詞は -(으)ㄹ になります：배울 기회、해야 할 일。"; },
    gradu: function (w, r) { return "“" + w + "” → “" + r + "”：졸업하다（卒業する）には 을/를 を使います：대학교를 졸업했어요。"; },
    goTo: function (w, r) { return "“" + w + "” → “" + r + "”：勉強をしに行くと言うときは -(으)러 가다 を使います：공부하러 가요、공부를 하러 가요。"; } });
  extend(I18N.zh.msg, {
    passVerb: function (w, r) { return "“" + w + "” → “" + r + "”：这里没有说是谁做的，所以用被动形式的动词：길이 막혔어요、전화가 끊겼어요、산이 보여요、생각이 바뀌었어요。"; },
    poseSeo: function (w, r) { return "“" + w + "” → “" + r + "”：保持那个姿势或用那种方式做下一件事时，用 -아/어서：의자에 앉아서 기다렸어요、걸어서 가요。-고 只是并列两个动作。"; },
    goIng: function (w, r) { return "“" + w + "” → “" + r + "”：正在进行的动作用 -고 있다：책을 읽고 있어요、밥을 먹고 있어요。-아/어 있다 表示持续的状态（앉아 있어요）。"; },
    adnPlan: function (w, r) { return "“" + w + "” → “" + r + "”：事情还没有发生，所以名词前的动词用 -(으)ㄹ：배울 기회、해야 할 일。"; },
    gradu: function (w, r) { return "“" + w + "” → “" + r + "”：졸업하다（毕业）前面用 을/를：대학교를 졸업했어요。"; },
    goTo: function (w, r) { return "“" + w + "” → “" + r + "”：表示去学习，用 -(으)러 가다：공부하러 가요、공부를 하러 가요。"; } });

  /* 2027-01-02 (owner): 안 or 못? asked, never fixed by itself */
  extend(I18N.en.mean, { cant: { opts: function () { return ["It wasn’t possible: wanted to or had to, but couldn’t.", "It was a choice: decided not to, or didn’t want to."]; }, tip: function () { return "Then your sentence is right. 안 means it was a choice."; }, why: function (w, r) { return mw(w, r) + "안 means “didn’t” (a choice), and 못 means “couldn’t”. Something got in the way here, so use 못: 아파서 못 갔어요, 가지 못했어요."; } } });
  extend(I18N.en.msg, { cantDo: function (w, r) { return I18N.en.mean.cant.why(w, r); } });
  extend(I18N.ja.mean, { cant: { opts: function () { return ["できなかった（したかった、またはする必要があった）。", "自分で決めて、しなかった。"]; }, tip: function () { return "それなら、そのままで正しい文です。안 は自分で決めてしなかったという意味です。"; }, why: function (w, r) { return mw(w, r) + "안 は「しなかった」（自分の選択）、못 は「できなかった」という意味です。ここでは事情があってできなかったので、못 を使います：아파서 못 갔어요、가지 못했어요。"; } } });
  extend(I18N.ja.msg, { cantDo: function (w, r) { return I18N.ja.mean.cant.why(w, r); } });
  extend(I18N.zh.mean, { cant: { opts: function () { return ["想做或者需要做，但是没能做到。", "自己决定不做，或者不想做。"]; }, tip: function () { return "那么你的句子是对的。안 表示自己选择不做。"; }, why: function (w, r) { return mw(w, r) + "안 表示“没做”（自己的选择），못 表示“没能做”。这里是因为有情况而没能做到，所以用 못：아파서 못 갔어요、가지 못했어요。"; } } });
  extend(I18N.zh.msg, { cantDo: function (w, r) { return I18N.zh.mean.cant.why(w, r); } });

  /* 2027-01-02 (owner): the line that leads to the 1:1 lessons (lessonNote in app.js) */
  extend(I18N.en, { lnNative: "Want to talk it through? Book a 1:1 lesson with the teacher who answered you.", lnMistakes: "Keep making the same mistakes? Practice them 1:1 with a native Korean teacher.", lnSub: function (p) { return "From $" + p + " · Google Meet"; }, lnBtn: "See lessons" });
  extend(I18N.ja, { lnNative: "もっと詳しく話したいときは、回答した先生の1対1レッスンをどうぞ。", lnMistakes: "同じ間違いを繰り返していませんか？韓国語ネイティブの先生と1対1で練習できます。", lnSub: function (p) { return "$" + p + "から · Google Meet"; }, lnBtn: "レッスンを見る" });
  extend(I18N.zh, { lnNative: "想进一步交流？可以预约回答你的老师的一对一课程。", lnMistakes: "总是犯同样的错误？可以和韩语母语老师一对一练习。", lnSub: function (p) { return "$" + p + " 起 · Google Meet"; }, lnBtn: "查看课程" });

  /* 2027-01-02 (owner): a particle that was left out, yellow suggestion (rule noPart) */
  extend(I18N.en, { statusPart: function (n) { return "Particle left out · " + n; }, tipPartOut: "Particle left out", partTipBody: "People often leave particles out when they speak. In writing, it is clearer to keep them." });
  extend(I18N.en.msg, { noPart: function (w, r) { return "“" + w + "” → “" + r + "”: people often leave this particle out when they speak. In writing (essays, reports, messages to your teacher), keep it: 시험이 있기 때문에, 책을 읽는다, 학교에 간다."; } });
  extend(I18N.ja, { statusPart: function (n) { return "助詞の省略 · " + n; }, tipPartOut: "助詞の省略", partTipBody: "話すときは助詞をよく省きます。書くときは、付けたほうがわかりやすくなります。" });
  extend(I18N.ja.msg, { noPart: function (w, r) { return "“" + w + "” → “" + r + "”：話すときは、この助詞をよく省きます。作文やレポート、先生へのメッセージなど、書くときは付けましょう：시험이 있기 때문에、책을 읽는다、학교에 간다。"; } });
  extend(I18N.zh, { statusPart: function (n) { return "省略了助词 · " + n; }, tipPartOut: "省略了助词", partTipBody: "说话时常常省略助词。写的时候，保留助词会更清楚。" });
  extend(I18N.zh.msg, { noPart: function (w, r) { return "“" + w + "” → “" + r + "”：说话时常常省略这个助词。写作文、报告或者给老师发信息时，请保留：시험이 있기 때문에、책을 읽는다、학교에 간다。"; } });

  root.JE = root.JE || {};
  root.JE.I18N = I18N;
})(this);
