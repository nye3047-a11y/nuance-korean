/*
 * trending.js — the SAMPLE list for the Trending Question page.
 *
 * Since 2026-11-26 the page shows the Google Sheet's real counts instead
 * (js/sheet.js → google/Code.gs doGet "trending"):
 *   1. checks from the last 90 days (3 months),
 *   2. grouped by the same-sentence key (spaces / end punctuation ignored, same situation chip),
 *   3. only sentences checked at least 2 times,
 *   4. sorted by count, top 5, shown as #1–#5 with "Checked N times".
 * This file is used when the sheet has no data yet, and fills empty places
 * (marked "Sample list"). Only the first 5 are shown.
 *
 * Korean text is never translated. The explanation comes from the checker
 * itself (js/analyzer.js), or from the teacher's answer in the sheet.
 * preset (optional) = the situation chip to apply in Check.
 */
(function (root) {
  "use strict";
  root.JE = root.JE || {};
  root.JE.TRENDING = {
    source: "sample",
    windowDays: 90,
    minUsers: 5,
    updatedAt: null,
    /* the example buttons 1–6 of Sentence Check (same as SAMPLES in js/app.js): never listed as trending */
    exclude: ["어제 친구를 만나는데 너무 재미있었어요.", "저는 책를 읽어요.", "학교에 공부해요.", "피곤해서 쉬세요.", "어제 영화 봤어.", "그 식당 음식이 정말 맛있었어.",
      /* typed by the operator to test the checker (2026-12-22) */
      "어제 친구는 만나서 밥은 먹고 영화을 봤은 후에 집애 가서 요리을 해 먹엇다"],
    items: [
      { text: "강아지은 산책을 해요.", count: null },
      { text: "저는 커피을 좋아해요.", count: null },
      { text: "저가 할게요.", count: null },
      { text: "도서관에 공부해요.", count: null },
      { text: "날씨가 좋는데 산책할까요?", count: null },
      { text: "어제 친구를 만나는데 재미있었어요.", count: null },
      { text: "시간이 없어서 내일 만나자.", count: null },
      { text: "어제 영화 봤어.", preset: "work", count: null }
    ]
  };
})(this);
