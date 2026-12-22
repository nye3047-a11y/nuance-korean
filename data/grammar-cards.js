/*
 * grammar-cards.js — grammar card content. All 14 cards native-reviewed by Adelin (2026-11-30).
 *
 * Kept as a .js file (not .json) so index.html still works when opened
 * straight from the folder (browsers block fetch() of local files).
 *
 * Field rule (CLAUDE.md §4, §5): Korean fields (title, ko, wrong, right) are
 * never translated. Explanation fields are objects keyed by language.
 * Set reviewed: true only after a native teacher has checked the card.
 */
(function (root) {
  "use strict";
  var CARDS = [
    {
      id: "eun-neun", type: "particle", title: "은 / 는", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["제 이름___ 마리아예요.", "은", "는"], ["저___ 학생이에요.", "는", "은"]],
      summary: {
        en: "Marks the topic of the sentence, or sets one thing against another.",
        ja: "文の話題（主題）を示したり、ほかのものと対比したりします。",
        zh: "表示句子的话题，或把一件事和另一件事作对比。"
      },
      form_rules: [
        { label: { en: "After a consonant (받침)", ja: "パッチムあり", zh: "有收音（받침）" }, ko: "은 · 책은" },
        { label: { en: "After a vowel", ja: "パッチムなし", zh: "无收音" }, ko: "는 · 친구는" }
      ],
      common_mistake: {
        wrong: "친구은 친절해요", right: "친구는 친절해요",
        why: { en: "친구 ends in a vowel, so use 는.", ja: "친구は母音で終わるので는を使います。", zh: "친구 以元音结尾，所以用 는。" }
      },
      examples: [
        { ko: "저는 학생이에요.", tr: { en: "I am a student.", ja: "私は学生です。", zh: "我是学生。" } },
        { ko: "커피는 좋아하는데 차는 안 좋아해요.", tr: { en: "I like coffee, but not tea.", ja: "コーヒーは好きですが、お茶は好きではありません。", zh: "我喜欢咖啡，但不喜欢茶。" } }
      ]
    },
    {
      id: "i-ga", type: "particle", title: "이 / 가", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["날씨___ 좋아요.", "가", "이"], ["누가 왔어요? — 동생___ 왔어요.", "이", "은"]],
      summary: {
        en: "Marks the subject, especially new information or the answer to “who / what”.",
        ja: "主語を示します。特に新しい情報や「誰が・何が」の答えに使います。",
        zh: "表示主语，特别是新信息或回答“谁 / 什么”的时候。"
      },
      form_rules: [
        { label: { en: "After a consonant (받침)", ja: "パッチムあり", zh: "有收音（받침）" }, ko: "이 · 책이" },
        { label: { en: "After a vowel", ja: "パッチムなし", zh: "无收音" }, ko: "가 · 친구가" }
      ],
      common_mistake: {
        wrong: "누가 왔어요? — 민수는 왔어요.", right: "누가 왔어요? — 민수가 왔어요.",
        why: {
          en: "When the answer to “who?” is the new information, use 이/가.",
          ja: "「誰が？」の答えが新しい情報なので、이/가を使います。",
          zh: "回答“谁？”时，答案是新信息，所以用 이/가。"
        }
      },
      examples: [
        { ko: "비가 와요.", tr: { en: "It is raining.", ja: "雨が降っています。", zh: "下雨了。" } },
        { ko: "누가 왔어요?", tr: { en: "Who came?", ja: "誰が来ましたか。", zh: "谁来了？" } }
      ]
    },
    {
      id: "eul-reul", type: "particle", title: "을 / 를", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["커피___ 마셔요.", "를", "을"], ["음악___ 들어요.", "을", "를"]],
      summary: { en: "Marks the object of the verb.", ja: "動詞の目的語を示します。", zh: "表示动词的宾语。" },
      form_rules: [
        { label: { en: "After a consonant (받침)", ja: "パッチムあり", zh: "有收音（받침）" }, ko: "을 · 책을" },
        { label: { en: "After a vowel", ja: "パッチムなし", zh: "无收音" }, ko: "를 · 친구를" }
      ],
      common_mistake: {
        wrong: "책를 읽어요", right: "책을 읽어요",
        why: { en: "책 ends in a consonant, so use 을.", ja: "책はパッチムで終わるので을を使います。", zh: "책 以收音结尾，所以用 을。" }
      },
      examples: [
        { ko: "친구를 만나요.", tr: { en: "I meet a friend.", ja: "友達に会います。", zh: "我见朋友。" } },
        { ko: "책을 읽어요.", tr: { en: "I read a book.", ja: "本を読みます。", zh: "我读书。" } }
      ]
    },
    {
      id: "e-eseo", type: "particle", title: "에 / 에서", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["도서관___ 공부해요.", "에서", "에"], ["책이 책상 위___ 있어요.", "에", "에서"]],
      summary: {
        en: "에 marks a destination, a time, or where something exists. 에서 marks where an action happens.",
        ja: "에は行き先・時間・存在する場所を、에서は動作が行われる場所を示します。",
        zh: "에 表示目的地、时间或存在的地点；에서 表示动作发生的地点。"
      },
      form_rules: [
        { label: { en: "Destination · time · existence", ja: "行き先・時間・存在", zh: "目的地 · 时间 · 存在" }, ko: "에 · 학교에 가요 · 세 시에 · 집에 있어요" },
        { label: { en: "Where an action happens", ja: "動作の場所", zh: "动作发生的地点" }, ko: "에서 · 학교에서 공부해요" }
      ],
      common_mistake: {
        wrong: "학교에 공부해요", right: "학교에서 공부해요",
        why: { en: "Studying is an action, so the place takes 에서.", ja: "勉強は動作なので、場所には에서を使います。", zh: "学习是动作，所以地点用 에서。" }
      },
      examples: [
        { ko: "학교에 가요.", tr: { en: "I go to school.", ja: "学校に行きます。", zh: "我去学校。" } },
        { ko: "학교에서 공부해요.", tr: { en: "I study at school.", ja: "学校で勉強します。", zh: "我在学校学习。" } }
      ]
    },
    {
      id: "neunde", type: "ending", title: "-는데", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["날씨가 ___ 산책할까요?", "좋은데", "좋는데"], ["저는 김치를 잘 ___ 동생은 못 먹어요.", "먹는데", "먹은데"]],
      summary: {
        en: "Sets up a present background or a contrast, then continues.",
        ja: "今の背景や対比を示して、後ろの内容につなげます。",
        zh: "交代现在的背景或对比，然后接后面的内容。"
      },
      form_rules: [
        { label: { en: "Verbs", ja: "動詞", zh: "动词" }, ko: "-는데 · 가는데, 먹는데" },
        { label: { en: "Adjectives", ja: "形容詞", zh: "形容词" }, ko: "-(으)ㄴ데 · 좋은데, 큰데" },
        { label: { en: "있다 / 없다", ja: "있다 / 없다", zh: "있다 / 없다" }, ko: "-는데 · 있는데" }
      ],
      common_mistake: {
        wrong: "날씨가 좋는데 산책해요", right: "날씨가 좋은데 산책해요",
        why: { en: "Adjectives take -(으)ㄴ데, not -는데.", ja: "形容詞には -는데 ではなく -(으)ㄴ데 を付けます。", zh: "形容词用 -(으)ㄴ데，不用 -는데。" }
      },
      examples: [
        { ko: "비가 오는데 우산이 없어요.", tr: { en: "It is raining, and I have no umbrella.", ja: "雨が降っているのに、傘がありません。", zh: "在下雨，可是我没有伞。" } },
        { ko: "이 식당은 맛있는데 비싸요.", tr: { en: "This restaurant is tasty, but expensive.", ja: "この食堂はおいしいけれど高いです。", zh: "这家餐厅好吃，但是很贵。" } }
      ]
    },
    {
      id: "past-neunde", type: "ending", title: "-았/었는데", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["어제 영화를 ___ 재미있었어요.", "봤는데", "보는데"], ["지난주에 김치찌개를 ___ 너무 매웠어요.", "먹었는데", "먹는데"]],
      summary: {
        en: "The past version of -는데: the background situation is already over.",
        ja: "-는데の過去形です。背景になる出来事がすでに終わっているときに使います。",
        zh: "-는데 的过去形式：作为背景的事情已经结束了。"
      },
      form_rules: [
        { label: { en: "Stem ends in ㅏ / ㅗ", ja: "語幹が ㅏ / ㅗ", zh: "词干是 ㅏ / ㅗ" }, ko: "-았는데 · 갔는데, 좋았는데" },
        { label: { en: "Other vowels", ja: "それ以外の母音", zh: "其他元音" }, ko: "-었는데 · 먹었는데" },
        { label: { en: "하다 verbs", ja: "하다 動詞", zh: "하다 动词" }, ko: "했는데" }
      ],
      common_mistake: {
        wrong: "어제 친구를 만나는데 재미있었어요", right: "어제 친구를 만났는데 재미있었어요",
        why: { en: "The meeting is already over, so use the past form.", ja: "会ったのはもう終わったことなので、過去形を使います。", zh: "见面已经结束了，所以用过去式。" }
      },
      examples: [
        { ko: "어제 친구를 만났는데 재미있었어요.", tr: { en: "I met a friend yesterday, and it was fun.", ja: "昨日友達に会ったのですが、楽しかったです。", zh: "昨天见了朋友，很开心。" } },
        { ko: "한국에 갔는데 날씨가 추웠어요.", tr: { en: "I went to Korea, and the weather was cold.", ja: "韓国に行ったら、寒かったです。", zh: "我去了韩国，天气很冷。" } }
      ]
    },
    {
      id: "aseo-nikka", type: "ending", title: "-아/어서 vs -(으)니까", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["비가 ___ 우산을 가져가세요.", "오니까", "와서"], ["___ 미안해요.", "늦어서", "늦으니까"]],
      summary: {
        en: "Both give a reason, but only -(으)니까 can be followed by a request or a suggestion (a “don’t …” -지 마세요 request can follow -아/어서 too).",
        ja: "どちらも理由を表しますが、後ろに依頼・提案が来られるのは -(으)니까 だけです（「〜しないでください」の -지 마세요 は -아/어서 の後でもOK）。",
        zh: "两者都表示原因，但只有 -(으)니까 后面可以接请求或建议（“不要……”的 -지 마세요 也可以接在 -아/어서 后面）。"
      },
      form_rules: [
        { label: { en: "-아/어서 (reason → fact)", ja: "-아/어서（理由 → 事実）", zh: "-아/어서（原因 → 事实）" }, ko: "비가 와서 늦었어요" },
        { label: { en: "-(으)니까 (reason → request)", ja: "-(으)니까（理由 → 依頼）", zh: "-(으)니까（原因 → 请求）" }, ko: "비가 오니까 우산을 가져가세요" },
        { label: { en: "-아/어서 + -지 마세요 is fine", ja: "-아/어서 + -지 마세요 はOK", zh: "-아/어서 + -지 마세요 可以" }, ko: "목이 아파서 말을 많이 하지 마세요" }
      ],
      common_mistake: {
        wrong: "피곤해서 쉬세요", right: "피곤하니까 쉬세요",
        why: { en: "Requests and suggestions need -(으)니까.", ja: "依頼や提案の前には -(으)니까 を使います。", zh: "请求和建议前面要用 -(으)니까。" }
      },
      examples: [
        { ko: "비가 와서 늦었어요.", tr: { en: "I was late because it rained.", ja: "雨が降ったので遅れました。", zh: "因为下雨，我迟到了。" } },
        { ko: "비가 오니까 우산을 가져가세요.", tr: { en: "It is raining, so take an umbrella.", ja: "雨が降っているので、傘を持って行ってください。", zh: "在下雨，带上伞吧。" } }
      ]
    },
    /* ---------- 2026-11-30: 7 more cards (draft, from the user's list, edited) ---------- */
    {
      id: "euro", type: "particle", title: "(으)로", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["저는 버스___ 가요.", "로", "으로"], ["젓가락___ 먹어요.", "으로", "로"]],
      summary: {
        en: "Shows a direction (toward), a means or tool (by, with), or a choice (as).",
        ja: "方向（〜へ）、手段・道具（〜で）、選択（〜に・〜で）を表します。",
        zh: "表示方向（往……）、手段或工具（用、坐……）、选择（要……）。"
      },
      form_rules: [
        { label: { en: "After a vowel or ㄹ", ja: "パッチムなし・ㄹパッチム", zh: "无收音或收音 ㄹ" }, ko: "로 · 학교로, 버스로, 지하철로" },
        { label: { en: "After another consonant (받침)", ja: "ㄹ以外のパッチム", zh: "ㄹ以外的收音" }, ko: "으로 · 집으로, 손으로" },
        { label: { en: "Direction · means · choice", ja: "方向・手段・選択", zh: "方向 · 手段 · 选择" }, ko: "왼쪽으로 가세요 · 버스로 와요 · 커피로 주세요" }
      ],
      common_mistake: {
        wrong: "지하철으로 가요", right: "지하철로 가요",
        why: { en: "철 ends in ㄹ, and ㄹ takes 로, not 으로.", ja: "철はㄹパッチムなので、으로ではなく로を使います。", zh: "철 的收音是 ㄹ，ㄹ 后面用 로，不用 으로。" }
      },
      examples: [
        { ko: "버스로 학교에 가요.", tr: { en: "I go to school by bus.", ja: "バスで学校に行きます。", zh: "我坐公交车去学校。" } },
        { ko: "오른쪽으로 가세요.", tr: { en: "Go to the right.", ja: "右へ行ってください。", zh: "请往右走。" } }
      ]
    },
    {
      id: "hago-rang", type: "particle", title: "하고 / (이)랑 / 와(과)", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["친구___ 영화를 봤어요.", "랑", "이랑"], ["가족___ 여행을 갔어요.", "이랑", "랑"]],
      summary: {
        en: "All three mean “and / with” between nouns. 하고 and (이)랑 are for everyday speech; 와/과 sounds written or formal.",
        ja: "どれも名詞をつなぐ「と」です。하고・(이)랑は日常会話で、와/과は書き言葉や改まった場で使います。",
        zh: "三个都表示名词之间的“和 / 跟”。하고、(이)랑 用于日常口语；와/과 用于书面语或正式场合。"
      },
      form_rules: [
        { label: { en: "하고 (any noun, speech)", ja: "하고（どの名詞でも・会話）", zh: "하고（任何名词 · 口语）" }, ko: "빵하고 우유 · 친구하고" },
        { label: { en: "(이)랑 (casual speech)", ja: "(이)랑（くだけた会話）", zh: "(이)랑（随意的口语）" }, ko: "랑 · 친구랑 / 이랑 · 동생이랑" },
        { label: { en: "와/과 (writing, news, formal)", ja: "와/과（書き言葉・ニュース・改まった場）", zh: "와/과（书面语 · 新闻 · 正式场合）" }, ko: "와 · 친구와 / 과 · 동생과" }
      ],
      common_mistake: {
        wrong: "동생랑 영화를 봤어요", right: "동생이랑 영화를 봤어요",
        why: { en: "생 ends in a consonant, so use 이랑.", ja: "생はパッチムがあるので이랑を使います。", zh: "생 有收音，所以用 이랑。" }
      },
      examples: [
        { ko: "친구랑 밥을 먹었어요.", tr: { en: "I ate with a friend.", ja: "友達とご飯を食べました。", zh: "我和朋友一起吃了饭。" } },
        { ko: "빵하고 우유를 샀어요.", tr: { en: "I bought bread and milk.", ja: "パンと牛乳を買いました。", zh: "我买了面包和牛奶。" } }
      ]
    },
    {
      id: "geodeunyo", type: "ending", title: "-거든요", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["안녕하세요. 저는 ___.", "학생이에요", "학생이거든요"], ["이거 사세요. 정말 ___.", "좋거든요", "좋아거든요"]],
      summary: {
        en: "Gives a reason or background the listener doesn’t know yet, softly, like “you see”.",
        ja: "相手がまだ知らない理由や背景を「〜なんですよ」とやわらかく伝えます。",
        zh: "用“是因为……嘛”的语气，温和地说明对方还不知道的理由或背景。"
      },
      form_rules: [
        { label: { en: "Verb / adjective stem", ja: "動詞・形容詞の語幹", zh: "动词 / 形容词词干" }, ko: "-거든요 · 바쁘거든요, 있거든요" },
        { label: { en: "Past", ja: "過去", zh: "过去" }, ko: "-았/었거든요 · 갔거든요, 먹었거든요" },
        { label: { en: "Noun + 이다", ja: "名詞 + 이다", zh: "名词 + 이다" }, ko: "(이)거든요 · 학생이거든요, 친구거든요" },
        { label: { en: "Casual (반말)", ja: "パンマル", zh: "非敬语（반말）" }, ko: "-거든 · 바쁘거든" }
      ],
      common_mistake: {
        wrong: "제 이름은 마리아거든요.", right: "제 이름은 마리아예요.",
        why: {
          en: "-거든요 adds “that’s why / you see”. A plain self-introduction just uses -예요.",
          ja: "-거든요は「だから〜なんです」という理由の感じが付きます。ただの自己紹介は -예요 で言います。",
          zh: "-거든요 带有“是因为……”的感觉。单纯的自我介绍用 -예요 就好。"
        }
      },
      examples: [
        { ko: "오늘은 못 가요. 일이 있거든요.", tr: { en: "I can’t go today. I have work, you see.", ja: "今日は行けません。仕事があるんですよ。", zh: "今天去不了。因为我有工作。" } },
        { ko: "어제 늦게 잤거든요. 그래서 피곤해요.", tr: { en: "I went to bed late yesterday, you see. That’s why I’m tired.", ja: "昨日遅く寝たんです。それで疲れています。", zh: "我昨天睡得很晚，所以很累。" } }
      ]
    },
    {
      id: "janayo", type: "ending", title: "-잖아요", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["오늘은 월요일___.", "이잖아요", "잖아요"], ["좋은 소식이 있어요! 저 시험에 ___.", "합격했어요", "합격했잖아요"]],
      summary: {
        en: "Reminds the listener of something they already know or should know (“you know”, “as you know”).",
        ja: "相手もすでに知っている（知っているはずの）ことを「〜じゃないですか」と思い出させます。",
        zh: "提醒对方本来就知道（或应该知道）的事，像“你也知道嘛”。"
      },
      form_rules: [
        { label: { en: "Verb / adjective stem", ja: "動詞・形容詞の語幹", zh: "动词 / 形容词词干" }, ko: "-잖아요 · 좋잖아요, 하잖아요" },
        { label: { en: "Past", ja: "過去", zh: "过去" }, ko: "-았/었잖아요 · 했잖아요, 봤잖아요" },
        { label: { en: "Noun + 이다", ja: "名詞 + 이다", zh: "名词 + 이다" }, ko: "(이)잖아요 · 주말이잖아요, 친구잖아요" },
        { label: { en: "Casual (반말)", ja: "パンマル", zh: "非敬语（반말）" }, ko: "-잖아 · 좋잖아" }
      ],
      common_mistake: {
        wrong: "어제 친구를 만났잖아요. 정말 재미있었어요.", right: "어제 친구를 만났어요. 정말 재미있었어요.",
        why: {
          en: "-잖아요 means the listener already knows it. When you tell news they don’t know, use -었어요.",
          ja: "-잖아요は相手がもう知っていることに使います。相手が知らない出来事を伝えるときは -었어요 です。",
          zh: "-잖아요 表示对方已经知道。告诉对方不知道的新鲜事时，用 -었어요。"
        }
      },
      examples: [
        { ko: "주말이잖아요. 좀 쉬세요.", tr: { en: "It’s the weekend, you know. Get some rest.", ja: "週末じゃないですか。少し休んでください。", zh: "今天是周末嘛，休息一下吧。" } },
        { ko: "제가 어제 말했잖아요.", tr: { en: "I told you yesterday, didn’t I?", ja: "昨日言ったじゃないですか。", zh: "我昨天不是说过了嘛。" } }
      ]
    },
    {
      id: "neyo", type: "ending", title: "-네요", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["집이 정말 ___!", "머네요", "멀네요"], ["처음 뵙겠습니다. 저는 ___.", "학생이에요", "학생이네요"]],
      summary: {
        en: "A light reaction to something you just saw, heard or realized (“Oh, …!”).",
        ja: "今見たり聞いたり気づいたりしたことへの軽い反応・感嘆です（「〜ですね！」）。",
        zh: "对刚看到、听到或意识到的事情的轻微感叹（“哦，……啊！”）。"
      },
      form_rules: [
        { label: { en: "Verb / adjective stem", ja: "動詞・形容詞の語幹", zh: "动词 / 形容词词干" }, ko: "-네요 · 맛있네요, 비가 오네요" },
        { label: { en: "ㄹ stems drop ㄹ", ja: "ㄹ語幹はㄹが落ちる", zh: "ㄹ 词干去掉 ㄹ" }, ko: "멀다 → 머네요 · 살다 → 사네요" },
        { label: { en: "Past", ja: "過去", zh: "过去" }, ko: "-았/었네요 · 많이 컸네요" },
        { label: { en: "Casual · formal", ja: "パンマル・改まった場", zh: "非敬语 · 正式" }, ko: "-네 · 맛있네 / -군요 · 맛있군요" }
      ],
      common_mistake: {
        wrong: "저는 학생이네요.", right: "저는 학생이에요.",
        why: {
          en: "-네요 is for something you just noticed. You don’t suddenly discover facts about yourself, so use -이에요.",
          ja: "-네요は今気づいたことに使います。自分のことを急に発見することはないので、-이에요 を使います。",
          zh: "-네요 用于刚刚注意到的事。关于自己的事不会是突然发现的，所以用 -이에요。"
        }
      },
      examples: [
        { ko: "와, 음식이 정말 맛있네요!", tr: { en: "Wow, the food is really good!", ja: "わあ、料理が本当においしいですね！", zh: "哇，菜真好吃！" } },
        { ko: "밖에 비가 오네요.", tr: { en: "Oh, it’s raining outside.", ja: "外は雨が降っていますね。", zh: "外面下雨了啊。" } }
      ]
    },
    {
      id: "ji-jyo", type: "ending", title: "-지 / -죠", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["오늘 날씨가 ___?", "좋죠", "좋죠요"], ["한국어가 ___?", "재미있죠", "재미있어죠"]],
      summary: {
        en: "Softly checks or asks for agreement (“…, right?”), or says something you both take for granted. -죠 is short for -지요.",
        ja: "「〜でしょう？」と確認したり同意を求めたり、お互いに当然のことを言ったりします。-죠は -지요 の縮約形です。",
        zh: "温和地确认或征求同意（“……吧？”），或说双方都认为理所当然的事。-죠 是 -지요 的缩略形式。"
      },
      form_rules: [
        { label: { en: "Casual (반말)", ja: "パンマル", zh: "非敬语（반말）" }, ko: "-지 · 맛있지?, 알지?" },
        { label: { en: "Polite (해요체)", ja: "ヘヨ体", zh: "해요체" }, ko: "-죠 (-지요) · 맛있죠?, 그렇죠" },
        { label: { en: "Past", ja: "過去", zh: "过去" }, ko: "-았/었죠 · 봤죠?, 재미있었죠?" },
        { label: { en: "Formal", ja: "改まった場", zh: "正式" }, ko: "-지요 · 그렇지요" }
      ],
      common_mistake: {
        wrong: "날씨가 좋죠요?", right: "날씨가 좋죠?",
        why: {
          en: "-죠 already contains 요 (-지요), so don’t add another 요.",
          ja: "-죠にはすでに요が入っている（-지요）ので、요をもう一度付けません。",
          zh: "-죠 里已经有 요（-지요），不要再加一个 요。"
        }
      },
      examples: [
        { ko: "날씨 정말 좋죠?", tr: { en: "The weather is really nice, isn’t it?", ja: "天気、本当にいいでしょう？", zh: "天气真好，对吧？" } },
        { ko: "이 노래 알지?", tr: { en: "You know this song, right?", ja: "この歌、知ってるでしょ？", zh: "你知道这首歌吧？" } }
      ]
    },
    {
      id: "deoragoyo", type: "ending", title: "-더라고요", version: 1, reviewed: true, reviewedAt: "2026-11-30",
      quiz: [["그 영화가 정말 ___.", "재미있더라고요", "재미있어더라고요"], ["저는 어제 집에서 ___.", "쉬었어요", "쉬었더라고요"]],
      summary: {
        en: "Reports what you yourself saw, heard or felt in the past, like telling someone about your own experience.",
        ja: "自分が過去に直接見たり聞いたり感じたりしたことを、相手に伝えるときに使います。",
        zh: "转述自己过去亲眼看到、听到或感受到的事情，像在跟别人分享自己的经历。"
      },
      form_rules: [
        { label: { en: "Verb / adjective stem", ja: "動詞・形容詞の語幹", zh: "动词 / 形容词词干" }, ko: "-더라고요 · 맛있더라고요, 사람이 많더라고요" },
        { label: { en: "Noun + 이다", ja: "名詞 + 이다", zh: "名词 + 이다" }, ko: "(이)더라고요 · 학생이더라고요" },
        { label: { en: "Casual · formal", ja: "パンマル・改まった場", zh: "非敬语 · 正式" }, ko: "-더라 · 맛있더라 / -더군요 · 맛있더군요" },
        { label: { en: "Your own past action", ja: "自分の過去の行動", zh: "自己过去的行为" }, ko: "-었었어요 · 봤었어요 (내가 봤더라고요 ✕)" }
      ],
      common_mistake: {
        wrong: "제가 어제 그 영화를 봤더라고요.", right: "어제 그 영화를 봤는데 정말 재미있더라고요.",
        why: {
          en: "-더라고요 reports what you noticed or felt, not your own action. Say what you did with -었는데, then your impression with -더라고요.",
          ja: "-더라고요は自分が気づいたこと・感じたことを伝える形で、自分の行動には使いません。したことは -었는데、感想は -더라고요 で言います。",
          zh: "-더라고요 用来转述自己注意到或感受到的，不用于自己的行为。做了什么用 -었는데，感受用 -더라고요。"
        }
      },
      examples: [
        { ko: "그 식당 음식이 정말 맛있더라고요.", tr: { en: "The food at that restaurant was really good (I found).", ja: "あの食堂の料理、本当においしかったんですよ。", zh: "那家餐厅的菜真的很好吃（我吃过）。" } },
        { ko: "서울은 생각보다 춥더라고요.", tr: { en: "Seoul was colder than I expected.", ja: "ソウルは思ったより寒かったです。", zh: "首尔比我想的还冷。" } }
      ]
    }
  ];
  root.JE = root.JE || {};
  root.JE.CARDS = CARDS;
})(this);
