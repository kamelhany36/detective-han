# محتوى المحقق هان

القصة مش مكتوبة في الكود. المحتوى بيتقرا من هنا أو من لوحة المالك (/owner).

- لو الملف `cases.json` موجود، اللعبة بتقرا منه.
- لو المالك حفظ تعديلات من /owner، التعديلات دي بتغلب الملف.
- لو مفيش الاتنين، اللعبة بتشتغل على القضايا التجريبية المدمجة (محتوى مؤقت).

## شكل الملف

```json
{
  "rules": {
    "cluePoints": 10,
    "actionsPerScene": 0,
    "accuseMinClues": 6,
    "unlockRule": "previous",
    "timerMinutes": 0,
    "toolUses": 1
  },
  "stages": [
    {
      "id": "last-night",
      "title": "قضية الليل الأخير",
      "subtitle": "سطر تحت العنوان",
      "villain": "وصف المجرم",
      "victim": "الضحية",
      "opening": "الافتتاحية",
      "explanation": "شرح نهاية الحل الصح",
      "wrong": "شرح نهاية الاتهام الغلط",
      "hint": "إرشاد يظهر لو اللاعب حب يستعين",
      "hero": "/img/hero.png",
      "rewardPoints": 50,
      "rewardGold": 0,
      "needToAccuse": 6,
      "actionBudget": 0,
      "timerMinutes": 0,
      "tools": [{ "id": "lens", "name": "عدسة مكبرة", "note": "ملاحظة", "uses": 1 }],
      "suspects": [{ "id": "salma", "name": "سلمى" }],
      "culprit": "salma",
      "rooms": [
        {
          "id": "study",
          "name": "المكتب",
          "line": "وصف الأوضة",
          "image": "/img/rooms/study.png",
          "exits": ["balcony"],
          "objects": [
            { "id": "glass", "name": "الكأس", "clue": { "id": "glass", "title": "الكأس", "text": "وصف الدليل" } },
            { "id": "clock", "name": "الساعة", "text": "ملاحظة من غير دليل" }
          ],
          "people": [
            {
              "id": "salma",
              "name": "سلمى",
              "role": "مديرة أعماله",
              "intro": "قاعدة جنب المكتب",
              "choices": [
                { "id": "s1", "ask": "كنتي فين؟", "reply": "«...»", "clue": { "id": "memoirs", "title": "المذكرات", "text": "..." } }
              ]
            }
          ]
        }
      ]
    }
  ]
}
```

## القواعد كما هي مبنية

- كل فحص أو كلام أو انتقال بياخد حركة واحدة. الحركة المتكررة على حاجة اتفحصت قبل كده مجانية.
- `actionBudget` في المرحلة (أو `actionsPerScene` في القواعد): عدد الحركات. 0 = مفتوح.
- كل دليل جديد بيضيف `cluePoints` للنقاط.
- الاتهام بيفتح عند `needToAccuse` دليل.
- الاتهام الصح بيضيف `rewardPoints` للنقاط (و`rewardGold` لو محتاج).
- الأداة بتكشف حاجة في الأوضة من غير ما تاخد حركة، بعدد استخدامات محدود في القضية.
- `timerMinutes` أكبر من صفر بيقفل الحركات بعد الوقت ده، والاتهام بيفضل متاح.
- `unlockRule`: `previous` = المرحلة بتتفتح بعد حل اللي قبلها، `open` = الكل مفتوح.
