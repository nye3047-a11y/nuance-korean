/*
 * native-confirmed.js — sentences a native Korean speaker has checked by hand.
 *
 * The ✅ [Native Confirmed] badge in Check shows ONLY for sentences listed here
 * (CLAUDE.md §3.2: the "native-reviewed" badge goes on reviewed items only).
 *
 * How to add one: write the sentence exactly as a learner types it, plus the
 * situation key if the check depends on it: "casual" | "polite" | "formal",
 * optionally + ending nuance: "polite+soft", "+recall" (js/analyzer.js splitPreset). Spaces at the ends are ignored; inner spacing must match.
 *   { text: "어제 친구를 만나는데 너무 재미있었어요.", preset: null, by: "Adelin", at: "2026-11-25" }
 * Optional answer (2026-11-30): the teacher's sentence, shown instead of the rules' answer
 * (like a judged row in the Google Sheet), and note: a short teacher comment.
 *
 * Later this list moves to the `reviews` table (verdict approved) in the DB.
 */
(function (root) {
  "use strict";
  root.JE = root.JE || {};
  root.JE.NATIVE_CONFIRMED = [
    /* The 6 example sentences on Check, confirmed by Adelin (native Korean teacher) on 2026-11-25. */
    { text: "어제 친구를 만나는데 너무 재미있었어요.", preset: null, by: "Adelin", at: "2026-11-25" },
    { text: "저는 책를 읽어요.", preset: null, by: "Adelin", at: "2026-11-25" },
    { text: "학교에 공부해요.", preset: null, by: "Adelin", at: "2026-11-25" },
    { text: "피곤해서 쉬세요.", preset: null, by: "Adelin", at: "2026-11-25" },
    /* Was "work" (old Coworker / Boss chip, answer 봤습니다). The new Formal / Work chip gives the same answer. */
    { text: "어제 영화 봤어.", preset: "formal", by: "Adelin", at: "2026-11-25" },
    /* Old Diary chip (no longer on Check; kept for the record, never matches the new picker). */
    { text: "오늘 요가를 했어요.", preset: "diary", by: "Adelin", at: "2026-11-25" },
    /* 2026-11-30: 테스트용 문장 100선 → Test review tab, judged by Adelin. answer = the teacher's sentence (shown with ✅ when this exact sentence is checked with no situation). */
    { text: "어제 산 책이 아주 재미있는데 다 읽었어요.", preset: null, answer: "어제 산 책이 아주 재미있어서 다 읽었어요.", by: "Adelin", at: "2026-11-30", src: "test100 #7" },
    { text: "동생은 방에서 자고 있는데 깨우지 마세요.", preset: null, answer: "동생이 방에서 자고 있어서 깨우지 마세요.", by: "Adelin", at: "2026-11-30", src: "test100 #8" },
    /* The teacher's own sentence for #8: the reason rule would change 있어서 + 마세요 to 있으니까. */
    { text: "동생이 방에서 자고 있어서 깨우지 마세요.", preset: null, answer: "동생이 방에서 자고 있어서 깨우지 마세요.", by: "Adelin", at: "2026-11-30", src: "test100 #8 answer" },
    { text: "친구한테 선물을 받았어요, 그래서 기분이 좋았는데.", preset: null, answer: "친구한테 선물을 받았어요, 그래서 기분이 좋았는데.", by: "Adelin", at: "2026-11-30", src: "test100 #13" },
    { text: "어제 밤에 늦게 자서 오늘 아침에 일찍 일어나세요.", preset: null, answer: "어제 밤에 늦게 잤지만 오늘 아침은 일찍 일어나세요.", by: "Adelin", at: "2026-11-30", src: "test100 #16" },
    { text: "한국어 공부가 재미있는데 매일 공부해요.", preset: null, answer: "한국어 공부가 재미있어서 매일 공부해요.", by: "Adelin", at: "2026-11-30", src: "test100 #17" },
    { text: "어제 친구랑 전화하는데 2시간 동안 했어요.", preset: null, answer: "어제 친구랑 전화했는데 2시간 동안 했어요.", by: "Adelin", at: "2026-11-30", src: "test100 #23" },
    { text: "서울에 도착하니까 친구한테 연락하세요.", preset: null, answer: "서울에 도착하면 친구한테 연락하세요.", by: "Adelin", at: "2026-11-30", src: "test100 #24" },
    { text: "저는 한국어를 배우고 싶어서 한국에 왔는데.", preset: null, answer: "저는 한국어를 배우고 싶어서 한국에 왔는데.", by: "Adelin", at: "2026-11-30", src: "test100 #25" },
    { text: "비가 오니까 길가 미끄러웠어요.", preset: null, answer: "비가 오니까 길이 미끄러웠어요.", by: "Adelin", at: "2026-11-30", src: "test100 #26" },
    { text: "친구가 나를 선물 줬어요.", preset: null, answer: "친구가 나에게 선물을 줬어요.", by: "Adelin", at: "2026-11-30", src: "test100 #29" },
    { text: "내일 비가 와서 소풍을 취소할 거예요.", preset: null, answer: "내일 비가 와서 소풍을 취소할 거예요.", by: "Adelin", at: "2026-11-30", src: "test100 #30" },
    { text: "어제 카페에서 커피를 마시는데 친구가 왔어요.", preset: null, answer: "어제 카페에서 커피를 마시고 있는데 친구가 왔어요.", by: "Adelin", at: "2026-11-30", src: "test100 #31" },
    { text: "집이 좁아서 큰 집으로 이사 가고 싶었는데.", preset: null, answer: "집이 좁아서 큰 집으로 이사 가고 싶었는데.", by: "Adelin", at: "2026-11-30", src: "test100 #33" },
    { text: "어제 친구를 만나는데 같이 밥을 먹었어요.", preset: null, answer: "어제 친구를 만났는데 같이 밥을 먹었어요.", by: "Adelin", at: "2026-11-30", src: "test100 #38" },
    { text: "한국에 살면서 한국 문화가 이해해요.", preset: null, answer: "한국에 살면서 한국 문화를 이해해요.", by: "Adelin", at: "2026-11-30", src: "test100 #40" },
    { text: "오늘 기분이 좋아서 노래를 부르세요.", preset: null, answer: "오늘 기분이 좋으니까 노래를 불러요.", by: "Adelin", at: "2026-11-30", src: "test100 #43" },
    { text: "물은 마시고 싶어서 카페에 들어갔어요.", preset: null, answer: "물을 마시고 싶어서 카페에 들어갔어요.", by: "Adelin", at: "2026-11-30", src: "test100 #45" },
    { text: "어제 밤에 비가 많이 오는데 잠을 못 잤어요.", preset: null, answer: "어제 밤에 비가 많이 와서 잠을 못 잤어요.", by: "Adelin", at: "2026-11-30", src: "test100 #47" },
    { text: "친구가 나 보고 같이 가자고 했어요.", preset: null, answer: "친구가 나 보고 같이 가자고 했어요.", by: "Adelin", at: "2026-11-30", src: "test100 #49" },
    { text: "나는 주말마다 등산을 가는데 건강해졌어요.", preset: null, answer: "나는 주말마다 등산을 가서 건강해졌어요.", by: "Adelin", at: "2026-11-30", src: "test100 #53" },
    { text: "어제 친구 집에서 놀는데 너무 늦게 집에 왔어요.", preset: null, answer: "어제 친구 집에서 놀았는데 너무 늦게 집에 왔어요.", by: "Adelin", at: "2026-11-30", src: "test100 #55" },
    { text: "한국 드라마를 좋아해서 매일 보는데 한국어가 늘었어요.", preset: null, answer: "한국 드라마를 좋아해서 매일 보는데 한국어가 늘었어요.", by: "Adelin", at: "2026-11-30", src: "test100 #56" },
    { text: "그 사람은 친절해서 모두 좋아해요.", preset: null, answer: "그 사람은 친절해서 모두가 좋아해요.", note: "모두가 = 다른 사람들 모두가 그 사람을 좋아한다는 뜻", by: "Adelin", at: "2026-11-30", src: "test100 #59" },
    { text: "창문을 열어서 바람이 좀 쐬세요.", preset: null, answer: "창문을 열어서 바람을 좀 쐬세요.", by: "Adelin", at: "2026-11-30", src: "test100 #60" },
    { text: "한국어 발음이 어려워서 매일 연습하는데 아직 힘들어요.", preset: null, answer: "한국어 발음이 어려워서 매일 연습하는데 아직 힘들어요.", by: "Adelin", at: "2026-11-30", src: "test100 #66" },
    { text: "친구가 나한테 비밀을 말해서 아무한테도 말하지 마세요.", preset: null, answer: "친구가 나한테 비밀을 말했으니까 아무한테도 말하지 마세요.", note: "“친구가 나한테 비밀을 말한 거니까 아무한테도 말하지 마세요.”도 가능해요.", by: "Adelin", at: "2026-11-30", src: "test100 #69" },
    { text: "커피를 너무 많이 마셔서 잠이 안 오세요?", preset: null, answer: "커피를 너무 많이 마셔서 잠이 안 오세요?", by: "Adelin", at: "2026-11-30", src: "test100 #73" },
    { text: "나는 어제 회사에서 늦게 퇴근했어요, 피곤한데.", preset: null, answer: "나는 어제 회사에서 늦게 퇴근했어요, 피곤한데.", by: "Adelin", at: "2026-11-30", src: "test100 #74" },
    { text: "나는 어제 친구를 만났는데 선물을 주었어요, 고마워서.", preset: null, answer: "나는 어제 친구를 만났는데 선물을 주었어요, 고마워서.", by: "Adelin", at: "2026-11-30", src: "test100 #96" },
    { text: "날씨가 어두워져서 집에 일찍 들어가세요.", preset: null, answer: "날씨가 어두워졌으니까 집에 일찍 들어가세요.", by: "Adelin", at: "2026-11-30", src: "test100 #99" },
    { text: "숙제가 많아서 오늘 밤새워야 하세요?", preset: null, answer: "숙제가 많아서 오늘 밤새워야 해요?", by: "Adelin", at: "2026-11-30", src: "test100 #100" }
  ];
})(this);
