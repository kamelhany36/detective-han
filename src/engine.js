'use strict';

/**
 * «قضية الليل الأخير»: a single-player detective story inside Vow. The player
 * moves the two detectives between rooms, examines what is there, talks to the
 * people, collects the case file, and makes one accusation at the end.
 *
 * All the content lives here. A second case is another object in CASES.
 */

const CASE1 = {
  stage: 1,
  id: 'last-night',
  poster: '/img/detective-rami.png',
  hero: '/img/case-one.png',
  villain: 'فؤاد — ابن أخوه',
  rewardPoints: 50,
  rewardGold: 0,
  tools: [
    { id: 'lens', name: 'عدسة مكبرة', note: 'بتقرا التفاصيل الصغيرة من غير ما تلمسها', uses: 1 },
    { id: 'torch', name: 'كشاف', note: 'نور قوي على الزوايا الضلمة', uses: 1 },
  ],
  title: 'قضية الليل الأخير',
  subtitle: 'عازف العود مات في مكتبه، والباب كان مقفول من جوه.',
  cast: [
    { id: 'a', name: 'المحقق رامي', note: 'بيدقّ في التفاصيل', photo: '/img/detective-rami.png' },
    { id: 'b', name: 'المحققة ليلى', note: 'بتقرا الناس قبل الورق', photo: '/img/detective-layla.png' },
  ],
  opening:
    'وسط البلد، ١١:٥٨ مساءً. شقة قديمة بحوائط عالية ونجفة نحاس. كامل عبد الحميد، عازف العود المشهور، '
    + 'كان بيحتفل بأربعين سنة على أول حفلة ليه. بعد نص الليل سمعوا صوت كمان مفاجئ، وبعدها سكتت الشقة كلها. '
    + 'لما دخلوا عليه في المكتب لاقوه ممدد جنب مكتبه، والكأس على الأرض، والباب مقفول من جوه، والشباك الوحيد مفتوح على الشرفة. '
    + 'انت المحققين الاتنين على القضية، وكل حاجة في الشقة لسه زي ما هي.',
  victim: 'كامل عبد الحميد — ٦٣ سنة، عازف عود، صاحب الشقة',
  clueScore: 10,
  needToAccuse: 6,
  rooms: [
    {
      id: 'entrance',
      name: 'المدخل',
      line: 'باب الشقة مفتوح على الصالة، ومعطف كامل معلق على الشماعة ولسه فيه ريحة هوا الليل.',
      exits: ['study', 'salon', 'kitchen'],
      objects: [
        { id: 'coat', name: 'معطف كامل', clue: { id: 'ticket', title: 'تذكرة في الجيب', text: 'في جيب المعطف تذكرة حفلة الأسبوع الجاي، مكتوب عليها بخط إيد: «هكمّل لوحدي». يعني كان ناوي يقول حاجة للناس.' } },
        { id: 'rug', name: 'السجادة', text: 'سجادة قديمة فيها أثر خطوة واحدة اتجاه الشباك. مفيش حاجة تتحسب.' },
      ],
      people: [],
    },
    {
      id: 'study',
      name: 'مكتب كامل',
      line: 'مكتب خشب كبير، ورق مبعزق، وكأس لسه فيه شوية سوائل. الشباك مفتوح على الشرفة.',
      exits: ['entrance', 'balcony'],
      objects: [
        { id: 'glass', name: 'الكأس', clue: { id: 'glass', title: 'الكأس', text: 'في قاع الكأس راسب أبيض مش سكر. الكأس عليه بصمة إيد واحدة بس، ومش بصمة كامل.' } },
        { id: 'drawer', name: 'درج المكتب', clue: { id: 'letter', title: 'رسالة التهديد', text: 'رسالة بخط اليد: «لو نشرت المذكرات، هتندم». الورق من نفس الدفتر اللي على المكتب، والخط مائل.' } },
        { id: 'deskClock', name: 'ساعة المكتب', text: 'ساعة مكتب صغيرة، واقفة على ١٢:٠٧. بطاريتها سليمة.' },
      ],
      people: [
        {
          id: 'salma',
          name: 'سلمى — مديرة أعماله',
          role: 'كانت في الشقة وقت الحادثة',
          intro: 'قاعدة على كرسي جنب المكتب، بتلف منديل في إيديها.',
          choices: [
            { id: 's1', ask: 'كنتي فين وقت الحادثة؟', reply: '«في الصالة، بتكلم ابني في التليفون من ١١ ونص لحد ١٢. كامل كان قافل على نفسه في المكتب زي كل ليلة.»' },
            { id: 's2', ask: 'إيه آخر حاجة شوفتيها؟', reply: '«شوفته بيقفل الباب وهو متضايق. قالي: اللي هيحاول يفتح الباب ده، مش هيلاقي غير الورق.»' },
            { id: 's3', ask: 'كان حد بيضايقه؟', reply: '«كان فيه كلام على مذكرات بينشرها. أنا نصحت إنه يقراها تاني قبل ما يعمل حاجة، بس... كان مصمم.»', clue: { id: 'memoirs', title: 'المذكرات', text: 'كامل كان بيجهّز مذكرات فيها أسماء. سلمى نصحت إنه يقراها قبل النشر — يعني كان فيه حد خايف من الأسماء دي.' } },
          ],
        },
      ],
    },
    {
      id: 'balcony',
      name: 'الشرفة',
      line: 'شرفة صغيرة على شارع فاضي. الهوا ساقع، وفي حاجة لامعة على الأرض.',
      exits: ['study'],
      objects: [
        { id: 'cigar', name: 'عقب السيجار', clue: { id: 'cigar', title: 'السيجار', text: 'عقب سيجار لسه دافي، من ماركة غريبة مش موجودة في علبة كامل. الماركة دي بيدخنها فؤاد وبس.' } },
        { id: 'rail', name: 'الدرابزين', text: 'على الدرابزين خدش جديد، زي حد اتعلق ونزل على السلّم الخارجي.' },
      ],
      people: [],
    },
    {
      id: 'salon',
      name: 'الصالون',
      line: 'صالة الضيوف: ساعة حائط كبيرة، بيانو مقفول، وفؤاد واقف جنب الشرفة بيدخن.',
      exits: ['entrance', 'kitchen'],
      objects: [
        { id: 'wallClock', name: 'ساعة الحائط', clue: { id: 'clock', title: 'الساعة المتأخرة', text: 'ساعة الحائط متأخرة ١٢ دقيقة، ومحدش ظبطها. يعني اللي قال «كنت هنا الساعة ١٢» كان بيقول الحقيقة على ساعة غلط.' } },
        { id: 'piano', name: 'البيانو', text: 'البيانو مقفول ومفتاحه في جيبه. حاجة واحدة: الغبار مرفوع على الجنب، زي حد قعد عليه.' },
      ],
      people: [
        {
          id: 'fouad',
          name: 'فؤاد — ابن أخوه',
          role: 'وريث الشقة',
          intro: 'واقف بعيد عن الباب، بيشرب سيجار ورا إيده.',
          choices: [
            { id: 'f1', ask: 'كنت فين وقت الحادثة؟', reply: '«دخلت المطبخ أجيب ماية، وبعدها قعدت هنا. عمي كان بيزعق في التليفون قبل ما أدخل، ومش عارف مع مين.»' },
            { id: 'f2', ask: 'انت بتدخن إيه؟', reply: '«ماركة قديمة، مش بتتباع هنا. بجيبها من واحد في الإسكندرية.»', clue: { id: 'brand', title: 'الماركة', text: 'فؤاد بيدخن نفس ماركة العقب اللي على شرفة المكتب، ومش حد تاني في الشقة بيدخنها.' } },
            { id: 'f3', ask: 'تعرف حاجة عن المذكرات؟', reply: '«أنا مش عارف حاجة. بس لو نشرها، كان هيوقع ناس كتير، وأنا أولهم.»' },
          ],
        },
      ],
    },
    {
      id: 'kitchen',
      name: 'المطبخ',
      line: 'مطبخ قديم، طقم سكاكين على الحيطة، وكوباية شاي نصها فاضي.',
      exits: ['salon', 'entrance', 'service'],
      objects: [
        { id: 'knives', name: 'طقم السكاكين', clue: { id: 'knife', title: 'السكين الناقص', text: 'الطقم ناقص سكين واحد، والفتحة لسه فاضية. السكين مش في أي درج في المطبخ.' } },
        { id: 'tea', name: 'كوباية الشاي', clue: { id: 'tea', title: 'كوباية الشاي', text: 'كوباية شاي لسه دافية، وعليها ريحة عطر نسائي. حد قعد هنا بعد ما قال إنه مشي.' } },
      ],
      people: [],
    },
    {
      id: 'service',
      name: 'سلّم الخدمة',
      line: 'باب صغير ورا المطبخ بيوصل على سلّم خارجي، والسلّم مبلول من مطر بدري.',
      exits: ['kitchen', 'garden'],
      objects: [
        { id: 'steps', name: 'أثر الأقدام', clue: { id: 'steps', title: 'الأثر المبلول', text: 'أثر أقدام مبلولة على السلّم، مقاس ٤٣، نازلة. يعني حد نزل من هنا قبل ما حد يدخل على كامل بدقيقتين.' } },
        { id: 'door', name: 'الباب الصغير', text: 'الباب مقفول من بره بمفتاح، والمفتاح مش في الشقة.' },
      ],
      people: [],
    },
    {
      id: 'garden',
      name: 'الحديقة',
      line: 'حديقة صغيرة ورا الشقة، شجر ليمون، وتراب مبلول. نادية واقفة تحت الشباك.',
      exits: ['service'],
      objects: [
        { id: 'napkin', name: 'المنديل', clue: { id: 'napkin', title: 'المنديل', text: 'منديل واقع تحت الشباك، عليه نفس عطر كوباية الشاي. يعني اللي كان في المطبخ وقف هنا كمان.' } },
        { id: 'window', name: 'شباك المطبخ', text: 'شباك المطبخ مفتوح، وسهل حد يطلع منه على السلّم الخارجي.' },
      ],
      people: [
        {
          id: 'nadia',
          name: 'نادية — صديقة قديمة',
          role: 'قالت إنها مشيت بدري',
          intro: 'واقفة بعيد، شايلة شنطة صغيرة، وبتنضف إيديها بمنديل.',
          choices: [
            { id: 'n1', ask: 'امتى مشيتي؟', reply: '«بعد العشا على طول، حوالي ١١ وربع. مبقتش في الشقة لما حصل اللي حصل.»' },
            { id: 'n2', ask: 'شوفتي حد نازل السلّم؟', reply: '«شوفت حد نازل بسرعة، بس مش هقول اسم. مش عايزة مشاكل.»' },
            { id: 'n3', ask: 'بتستخدمي عطر إيه؟', reply: '«عطر فرنسي قديم، مش موجود هنا.» وبتداري المنديل في إيدها.', clue: { id: 'perfume', title: 'العطر', text: 'نادية بتستخدم نفس العطر اللي على المنديل وكوباية الشاي. يعني هي اللي كانت في المطبخ بعد ما قالت إنها مشيت.' } },
          ],
        },
      ],
    },
  ],
  suspects: [
    { id: 'salma', name: 'سلمى — مديرة أعماله' },
    { id: 'fouad', name: 'فؤاد — ابن أخوه' },
    { id: 'nadia', name: 'نادية — صديقة قديمة' },
  ],
  culprit: 'fouad',
  explanation:
    'القاتل فؤاد. الرسالة بخطه، والورق من دفتر المكتب. السيجار على شرفة المكتب من ماركته هو. '
    + 'والأثر المبلول على سلّم الخدمة مقاسه، ونزل منه قبل ما حد يدخل على كامل بدقيقتين. '
    + 'أخّر ساعة الصالون ١٢ دقيقة عشان يبان إنه كان في الصالة وقت الحادثة، وده نفسه اللي فضحه: سلمى كانت بتتكلم في التليفون على نفس الساعة، فوقتها الحقيقي هو اللي يتحسب. '
    + 'كامل كان قافل على نفسه الباب عشان يعرف مين اللي جاي — بس اللي دخل دخل من الشرفة.',
};

const CASE2 = {
  stage: 2,
  id: 'the-port',
  villain: 'الكابتن سعيد — صاحب المخزن',
  rewardPoints: 100,
  rewardGold: 200,
  tools: [
    { id: 'lens', name: 'عدسة مكبرة', note: 'بتقرا التفاصيل الصغيرة من غير ما تلمسها', uses: 1 },
    { id: 'torch', name: 'كشاف', note: 'نور قوي على الزوايا الضلمة', uses: 1 },
  ],
  title: 'قضية الميناء',
  subtitle: 'حاوية مقفولة وصلت فاضية، والحارس اختفى في نفس الليلة.',
  cast: [
    { id: 'a', name: 'المحقق رامي', note: 'بيدقّ في التفاصيل', photo: '/img/detective-rami.png' },
    { id: 'b', name: 'المحققة ليلى', note: 'بتقرا الناس قبل الورق', photo: '/img/detective-layla.png' },
  ],
  opening:
    'ميناء الإسكندرية، ٤ الفجر. حاوية وصلت من بيروت ومكتوب عليها «قطع غيار»، لكن اللي فتحها لاقاها فاضية تمامًا. '
    + 'الحارس عبد الستار اختفى في نفس الليلة، ومحدش شافه بعد الساعة ١. المشرف على المخزن بيقول إن كل الأوراق سليمة، '
    + 'والكابتن سعيد صاحب المخزن مش بيرد على التليفون. الشارع كله ساكت، والرصيف مبلول من مطر الليل.',
  victim: 'عبد الستار — ٥٢ سنة، حارس المخزن (مفقود)',
  clueScore: 10,
  needToAccuse: 8,
  rooms: [
    { id: 'gate', name: 'بوابة الميناء', line: 'بوابة حديد، مكتب أمن صغير، ودفتر تسجيل مفتوح على الريح.', exits: ['yard', 'office'], objects: [
      { id: 'book', name: 'دفتر التسجيل', clue: { id: 'p-book', title: 'التسجيل الناقص', text: 'صفحة ليلة الحادثة مقطوعة من الدفتر. الورقة اللي قبلها مكتوب فيها اسم شاحنة واحدة بس، دخلت ١١:٤٠.' } },
      { id: 'guard', name: 'كرسي الحارس', text: 'الكرسي مقلوب، وفيه كوباية شاي لسه فيها سكر. الحارس كان قاعد هنا قبل ما يقوم بسرعة.' },
    ], people: [] },
    { id: 'yard', name: 'ساحة الحاويات', line: 'صفوف حاويات عالية، وفي النص حاوية واحدة مفتوحة على الآخر.', exits: ['gate', 'crane', 'container'], objects: [
      { id: 'puddle', name: 'البركة', clue: { id: 'p-puddle', title: 'أثر الزيت', text: 'بركة مية فيها أثر زيت مش زيت شاحنات. ده زيت معدات رفع، من الونش.' } },
      { id: 'marks', name: 'علامات الأرض', text: 'خطوط عجل عربية نقل صغيرة، مش شاحنة. حد نقل الحمولة بعربية تانية.' },
    ], people: [] },
    { id: 'container', name: 'الحاوية', line: 'حاوية فاضية، بس الأرضية فيها بقايا تكسير خشب.', exits: ['yard'], objects: [
      { id: 'boards', name: 'ألواح الخشب', clue: { id: 'p-boards', title: 'الخشب المكسور', text: 'ألواح خشب مكسورة عليها ختم شركة نقل صغيرة، مش شركة الكابتن سعيد. الحمولة اتغيرت قبل ما توصل.' } },
      { id: 'tag', name: 'اللافتة', text: 'لافتة الحاوية مكتوب عليها «قطع غيار»، بس الخط مش خط الميناء.' },
    ], people: [] },
    { id: 'crane', name: 'الونش', line: 'ونش قديم، الكابينة مفتوحة، والمفتاح لسه في الكونتاكت.', exits: ['yard'], objects: [
      { id: 'log', name: 'سجل الونش', clue: { id: 'p-crane', title: 'الونش اشتغل', text: 'سجل الونش مكتوب فيه عملية رفع الساعة ١٢:٢٠ بالليل، ومكتوب جنبها اسم المشغل: سعيد.' } },
      { id: 'seat', name: 'كرسي الكابينة', text: 'على الكرسي سيجار مطفّي، ونفس ريحة سيجار المكتب الإداري.' },
    ], people: [] },
    { id: 'office', name: 'المكتب الإداري', line: 'مكتب صغير بحوائط خشب، تلاجة، وملفات متراكمة.', exits: ['gate', 'hall'], objects: [
      { id: 'files', name: 'الملفات', clue: { id: 'p-files', title: 'ملف مزدوج', text: 'نفس رقم الحاوية مكتوب في ملفين: واحد بيقول «قطع غيار» والتاني بيقول «أجهزة». حد بدّل الأوراق.' } },
      { id: 'phone', name: 'التليفون', clue: { id: 'p-phone', title: 'آخر مكالمة', text: 'آخر مكالمة من المكتب كانت ١٢:٥٥، لرقم مسجل باسم «سعيد». مكالمة ٤٠ ثانية.' } },
    ], people: [
      { id: 'supervisor', name: 'محمود — مشرف المخزن', role: 'شاهد في المكان', intro: 'واقف جنب التلاجة، بيمسح إيده في فانلته.', choices: [
        { id: 'p-s1', ask: 'مين كان موجود بعد نص الليل؟', reply: '«أنا كنت هنا، والحارس، والكابتن سعيد جه بعد ١٢ ونص وقال إنه جاي يراجع الورق.»' },
        { id: 'p-s2', ask: 'ليه صفحة الدفتر مقطوعة؟', reply: '«مش عارف. أنا سبت الدفتر زي ما هو على المكتب.»', clue: { id: 'p-super', title: 'المشرف يخاف', text: 'المشرف بيقول إن الكابتن كان هنا بعد نص الليل، وبعدها بيقول مش عارف. حد خوّفه.' } },
        { id: 'p-s3', ask: 'الحارس كان بيشتكي من حاجة؟', reply: '«كان بيقول إن فيه شحنة مش طالعة في الورق. قلت له يبعد عن الحكاية دي.»' },
      ] },
    ] },
    { id: 'hall', name: 'قاعة الأرشيف', line: 'قاعة ضلمة، رفوف ورق، وماكينة تصوير قديمة.', exits: ['office'], objects: [
      { id: 'copier', name: 'ماكينة التصوير', clue: { id: 'p-copy', title: 'نسخة في الماكينة', text: 'في الماكينة ورقة نسخة من بيان الشحنة، مكتوب عليها بخط اليد: «يتبدل مع بيان الأجهزة — س.»' } },
      { id: 'shelf', name: 'الرف الأخير', text: 'الرف الأخير فاضي من ملفات شهر كامل. حد شال الشهر كله.' },
    ], people: [] },
    { id: 'pier', name: 'الرصيف الغربي', line: 'رصيف طويل على المية، وفي الآخر حبل مربوط على عمود.', exits: ['gate'], objects: [
      { id: 'rope', name: 'الحبل', clue: { id: 'p-rope', title: 'الحبل', text: 'حبل غليظ مربوط على العمود، ومقطوع من النص بسكين. حد نزّل حاجة من هنا على قارب.' } },
      { id: 'cig', name: 'أعقاب السجاير', text: 'ثلاث أعقاب سجاير قريبة من الحبل. حد استنى هنا كتير.' },
    ], people: [] },
    { id: 'dock', name: 'المخزن الجاف', line: 'مخزن خرساني، فيه صناديق مفتوحة وريحة بنزين.', exits: ['pier'], objects: [
      { id: 'boxes', name: 'الصناديق', clue: { id: 'p-boxes', title: 'الصناديق', text: 'صناديق فاضية عليها نفس ختم شركة النقل الصغيرة. الحمولة كانت هنا واتنقلت تاني.' } },
      { id: 'watch', name: 'ساعة الحارس', clue: { id: 'p-watch', title: 'ساعة الحارس', text: 'ساعة عبد الستار على الأرض، مكسورة عند ١:١٠. يعني كان هنا في الوقت ده.' } },
    ], people: [
      { id: 'captain', name: 'الكابتن سعيد', role: 'صاحب المخزن', intro: 'جه على آخره، واقف عند الباب مش داخل.', choices: [
        { id: 'p-c1', ask: 'كنت فين بعد نص الليل؟', reply: '«كنت في البيت. المشرف بيغلط، أنا مش جيت الميناء خالص.»' },
        { id: 'p-c2', ask: 'مين سعيد في سجل الونش؟', reply: '«فيه ناس كتير اسمها سعيد هنا. مش لازم أكون أنا.»', clue: { id: 'p-lie', title: 'سعيد بينكر', text: 'سجل الونش والتليفون بيقولوا إن سعيد كان هنا بعد نص الليل، وهو بينكر تمامًا.' } },
        { id: 'p-c3', ask: 'الحارس فين؟', reply: '«أنا مش مسؤول عن الحراس. اسألوا الشركة.»' },
      ] },
    ] },
  ],
  suspects: [
    { id: 'said', name: 'الكابتن سعيد — صاحب المخزن' },
    { id: 'mahmoud', name: 'محمود — مشرف المخزن' },
    { id: 'shipping', name: 'شركة النقل الصغيرة' },
    { id: 'guard', name: 'الحارس عبد الستار' },
  ],
  culprit: 'said',
  explanation:
    'الكابتن سعيد. هو اللي بدّل بيان الشحنة في الملفات، وهو اللي شغّل الونش بنفسه ١٢:٢٠، والمكالمة الأخيرة من المكتب كانت ليه. '
    + 'الحارس شاف الشحنة الحقيقية وحاول يوقفها، فاتخد على القارب من الرصيف الغربي بعد ١:١٠، والساعة المكسورة على أرض المخزن هي اللي حددت الوقت. '
    + 'شركة النقل الصغيرة مجرد غطاء، ومحمود خاف يقول الحقيقة لأنه شاف اللي حصل.',
};

const CASE3 = {
  stage: 3,
  id: 'the-palace',
  villain: 'الكونتيسة نازلي — صاحبة القصر',
  rewardPoints: 150,
  rewardGold: 500,
  tools: [
    { id: 'lens', name: 'عدسة مكبرة', note: 'بتقرا التفاصيل الصغيرة من غير ما تلمسها', uses: 1 },
    { id: 'torch', name: 'كشاف', note: 'نور قوي على الزوايا الضلمة', uses: 1 },
  ],
  title: 'قضية القصر',
  subtitle: 'وصية اتكتبت مرتين، ووريث واحد اختفى في حفلة العيد.',
  cast: [
    { id: 'a', name: 'المحقق رامي', note: 'بيدقّ في التفاصيل', photo: '/img/detective-rami.png' },
    { id: 'b', name: 'المحققة ليلى', note: 'بتقرا الناس قبل الورق', photo: '/img/detective-layla.png' },
  ],
  opening:
    'قصر على أطراف المدينة، ليلة العيد. العائلة كلها مجتمعة، والوصية الجديدة اتقرأت بصوت عالي قبل العشا. '
    + 'بعد الحفلة، الوريث القديم طلع على أوضته ومش نزل تاني، والوصية الجديدة اختفت من الخزنة. '
    + 'الكونتيسة نازلي، صاحبة القصر، بتقول إن كل حاجة زي ما هي، والخدم بيقولوا العكس. البيت كبير، وكل باب فيه حكاية.',
  victim: 'الوريث كريم — ٤٠ سنة، اختفى في القصر',
  clueScore: 10,
  needToAccuse: 10,
  rooms: [
    { id: 'foyer', name: 'البهو', line: 'بهو رخام، نجفة كبيرة، وسلّم بيطلع على دورين.', exits: ['library', 'dining', 'cellar'], objects: [
      { id: 'guestbook', name: 'دفتر الزوار', clue: { id: 'q-guests', title: 'زائر متأخر', text: 'في دفتر الزوار اسم واحد مكتوب بعد الحفلة: «د. شريف — استشارة خاصة». مفيش حد في العيلة اسمه شريف.' } },
      { id: 'umbrella', name: 'شماعة المعاطف', text: 'معطف كريم لسه معلق. هو مدخلش أوضته أصلًا.' },
    ], people: [] },
    { id: 'library', name: 'المكتبة', line: 'رفوف لحد السقف، وسلّم خشب صغير، ومكتب عليه ختم شمع.', exits: ['foyer', 'study'], objects: [
      { id: 'seal', name: 'ختم الشمع', clue: { id: 'q-seal', title: 'الختم', text: 'الختم الشمعي على الوصية الجديدة مش ختم العيلة. حد جاب ختم تاني.' } },
      { id: 'ledger', name: 'دفتر المكتبة', clue: { id: 'q-ledger', title: 'الاستعارة', text: 'دفتر الاستعارة مكتوب فيه إن كتاب «قانون الوصايا» اتاخد ليلة الحفلة، والاسم مش مقروء.' } },
    ], people: [] },
    { id: 'study', name: 'مكتب الكونتيسة', line: 'مكتب فخم، درج مفتوح، وشمعة لسه بتدوب.', exits: ['library', 'bedroom'], objects: [
      { id: 'draft', name: 'مسودة الوصية', clue: { id: 'q-draft', title: 'المسودة', text: 'مسودة الوصية القديمة فيها اسم كريم وارث رئيسي، والتعديل الجديد بيشيل اسمه تمامًا.' } },
      { id: 'candle', name: 'الشمعة', text: 'الشمعة بتدوب من ساعتين تقريبًا. حد كان قاعد هنا وقت الحفلة.' },
    ], people: [
      { id: 'countess', name: 'الكونتيسة نازلي', role: 'صاحبة القصر', intro: 'قاعدة ورا المكتب، هادية أكتر من اللازم.', choices: [
        { id: 'q-n1', ask: 'ليه غيرتي الوصية؟', reply: '«الوصية بتاعت العيلة، وأنا اللي بكتبها. ده حقي.»' },
        { id: 'q-n2', ask: 'مين د. شريف؟', reply: '«دكتور قديم، جه يطمن على صحتي. مش مهم.»', clue: { id: 'q-doctor', title: 'دكتور مش موجود', text: 'مفيش دكتور بالاسم ده في سجلات القصر، والكونتيسة بتصر إنه جه. حد دخل باسم مستعار.' } },
        { id: 'q-n3', ask: 'كريم فين؟', reply: '«مش عارفة. يمكن مشي زعلان، هو دايمًا بيعمل كده.»' },
      ] },
    ] },
    { id: 'bedroom', name: 'أوضة كريم', line: 'أوضة مرتبة جدًا، السرير متغطى، والشنطة لسه على الكرسي.', exits: ['study', 'attic'], objects: [
      { id: 'bag', name: 'شنطة كريم', clue: { id: 'q-bag', title: 'الشنطة', text: 'شنطة كريم فيها تذكرة سفر بكرة الصبح. كان ناوي يمشي، ومش ناوي يرجع.' } },
      { id: 'letter', name: 'ورقة على السرير', clue: { id: 'q-note', title: 'الورقة', text: 'ورقة بخط كريم: «لو حصل لي حاجة، الوصية القديمة هي الصح». حد قراها قبلكم وقطع جزء منها.' } },
    ], people: [] },
    { id: 'attic', name: 'الدور الأخير', line: 'دور مهجور، صناديق قديمة، وشباك صغير على السطوح.', exits: ['bedroom'], objects: [
      { id: 'trunk', name: 'الصندوق', clue: { id: 'q-trunk', title: 'الصندوق', text: 'في الصندوق ختم شمعي تاني مطابق للختم اللي على الوصية الجديدة. حد جهّز الختم هنا.' } },
      { id: 'dust', name: 'التراب', text: 'التراب مرفوع في خط مستقيم ناحية الشباك. حاجة اتسحبت.' },
    ], people: [] },
    { id: 'dining', name: 'قاعة السفرة', line: 'طربيزة طويلة، شمع نص مطفّي، وكبايات لسه على السفرة.', exits: ['foyer', 'kitchen'], objects: [
      { id: 'glass', name: 'الكبايات', clue: { id: 'q-glass', title: 'كوباية الكونتيسة', text: 'كوباية الكونتيسة فيها راسب دوا مهدئ. الكمية كفاية تنيم حد مش تقتله.' } },
      { id: 'chair', name: 'كرسي كريم', text: 'كرسي كريم بعيد عن السفرة، ومتسحوب للورا. حد قام بسرعة.' },
    ], people: [
      { id: 'butler', name: 'سليم — كبير الخدم', role: 'شاهد على الليلة', intro: 'واقف بإيدين مضمومين، عينه على الباب.', choices: [
        { id: 'q-b1', ask: 'شوفت كريم امتى آخر مرة؟', reply: '«بعد العشا، طلع على أوضته الساعة ١١. بعدها سمعت باب الدور الأخير بيتقفل.»' },
        { id: 'q-b2', ask: 'مين طلع الدور الأخير؟', reply: '«أنا مش بتكلم في حاجات العيلة.»', clue: { id: 'q-butler', title: 'الخدم خايفين', text: 'سليم عارف مين طلع الدور الأخير، وخايف يقول. الخوف نفسه دليل إن اللي طلع من العيلة.' } },
        { id: 'q-b3', ask: 'فيه حد غريب دخل القصر؟', reply: '«فيه زائر جه بعد الحفلة، الكونتيسة استقبلته بنفسها في المكتبة.»' },
      ] },
    ] },
    { id: 'kitchen', name: 'المطبخ', line: 'مطبخ كبير، حلة على النار، وباب على الحديقة.', exits: ['dining', 'garden'], objects: [
      { id: 'tray', name: 'الصينية', clue: { id: 'q-tray', title: 'الصينية', text: 'صينية فاضية عليها كوبايتين: واحدة لقمتها الكونتيسة، والتانية مش من طقم القصر.' } },
      { id: 'key', name: 'المفتاح', clue: { id: 'q-key', title: 'مفتاح الخزنة', text: 'مفتاح الخزنة الاحتياطي مدسوس ورا برطمان سكر. اللي خد الوصية كان ليه مفتاح تاني.' } },
    ], people: [] },
    { id: 'garden', name: 'الحديقة', line: 'حديقة واسعة، شجر صنوبر، وباب جانبي على الشارع.', exits: ['kitchen', 'cellar'], objects: [
      { id: 'gate', name: 'الباب الجانبي', clue: { id: 'q-gate', title: 'الباب الجانبي', text: 'الباب الجانبي مفتوح، وعلى التراب أثر عجل عربية دخلت جوه الحديقة.' } },
      { id: 'bench', name: 'الكنبة الخشب', text: 'على الكنبة سيجارة مش مطفية، وريحة عطر قوية.' },
    ], people: [] },
    { id: 'cellar', name: 'القبو', line: 'قبو رطب، براميل نبيت قديمة، ونور ضعيف.', exits: ['foyer', 'garden'], objects: [
      { id: 'door', name: 'الباب الحديد', clue: { id: 'q-cellar', title: 'باب القبو', text: 'باب القبو مقفول من بره بمفتاح، وجواه صوت حركة. كريم كان محبوس هنا.' } },
      { id: 'rope', name: 'الحبل', text: 'حبل ملفوف على عمود، مقطوع من طرفه.' },
    ], people: [] },
  ],
  suspects: [
    { id: 'countess', name: 'الكونتيسة نازلي' },
    { id: 'butler', name: 'سليم — كبير الخدم' },
    { id: 'doctor', name: 'د. شريف — الزائر' },
    { id: 'cousin', name: 'ابن العم فادي' },
    { id: 'kreem', name: 'كريم نفسه' },
  ],
  culprit: 'countess',
  explanation:
    'الكونتيسة نازلي. هي اللي كتبت الوصية التانية بختم جديد، وجهّزت الختم في الدور الأخير. '
    + 'الزائر «د. شريف» دخل باسم مستعار بعد الحفلة، والدوا المهدئ في كوبايتها كان عشان كريم يهدى وهي تنقله. '
    + 'كريم كان محبوس في القبو، ومفتاح الخزنة الاحتياطي ورا برطمة السكر هو اللي فضحها. '
    + 'ابن العم فادي كان عايز الوصية تتغير، بس اللي نفّذت هي الكونتيسة — وده الفرق اللي بيحل القضية.',
};

const CASES = [CASE1, CASE2, CASE3];
const CASE = CASE1;

/**
 * The rules the owner controls from the control panel. A stage can override
 * any number of them; whatever it leaves out comes from here.
 */
const DEFAULT_RULES = {
  cluePoints: 10,        // points a new clue adds to the score
  actionsPerScene: 0,    // actions a case allows (move, examine, talk); 0 = no limit
  accuseMinClues: 6,     // clues needed before the accusation opens
  unlockRule: 'previous',// 'previous' = solve the one before | 'open' = all stages open
  timerMinutes: 0,       // minutes on the case clock; 0 = no clock
  toolUses: 1,           // uses of one tool inside one case
  rewardOnSolve: 1,      // 1 = a right accusation pays the stage reward
};

const DEFAULT_CAST = [
  { id: 'a', name: 'المحقق رامي', note: 'بيدقّ في التفاصيل', photo: '/img/detective-rami.png' },
  { id: 'b', name: 'المحققة ليلى', note: 'بتقرا الناس قبل الورق', photo: '/img/detective-layla.png' },
];

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function num(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback;
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/** The numbers that apply to one stage, with the global rules underneath. */
function ruleSet(item, rules) {
  const base = { ...DEFAULT_RULES, ...(rules || {}) };
  const stage = item || {};
  return {
    cluePoints: num(stage.clueScore, num(base.cluePoints, DEFAULT_RULES.cluePoints)),
    needToAccuse: num(stage.needToAccuse, num(base.accuseMinClues, DEFAULT_RULES.accuseMinClues)),
    actionBudget: num(stage.actionBudget, num(base.actionsPerScene, 0)),
    timerMinutes: num(stage.timerMinutes, num(base.timerMinutes, 0)),
    toolUses: num(stage.toolUses, num(base.toolUses, 1)),
    unlockRule: base.unlockRule === 'open' ? 'open' : 'previous',
    rewardOnSolve: base.rewardOnSolve ? 1 : 0,
  };
}

function caseById(id, cases) {
  const list = Array.isArray(cases) && cases.length ? cases : CASES;
  return list.find((item) => item.id === id) || list[0];
}

function caseFile(cases) {
  return caseById(CASE1.id, cases);
}

function roomMapFor(item) {
  return new Map(item.rooms.map((room) => [room.id, room]));
}

/** The stage list with the lock state for one member. */
function stagesFor(solvedIds, cases, rules) {
  const list = Array.isArray(cases) && cases.length ? cases : CASES;
  const solved = Array.isArray(solvedIds) ? solvedIds : [];
  return list.map((item, index) => {
    const previous = index === 0 ? null : list[index - 1];
    const numbers = ruleSet(item, rules);
    const unlocked = numbers.unlockRule === 'open' || index === 0 || solved.includes(previous.id);
    return {
      id: item.id,
      stage: item.stage || index + 1,
      title: item.title,
      subtitle: item.subtitle,
      villain: item.villain,
      rooms: item.rooms.length,
      suspects: (item.suspects || []).length,
      clues: numbers.needToAccuse,
      rewardPoints: num(item.rewardPoints, 0),
      rewardGold: num(item.rewardGold, 0),
      actionBudget: numbers.actionBudget,
      unlocked,
      solved: solved.includes(item.id),
      previous: previous ? previous.title : null,
      hero: item.hero || null,
    };
  });
}

function freshState(caseId, cases, rules) {
  const item = caseById(caseId, cases);
  return {
    caseId: item.id,
    room: item.rooms[0].id,
    found: [],          // clue ids
    examined: [],       // object ids
    talked: [],         // choice ids
    accused: null,      // suspect id
    result: null,       // 'right' | 'wrong'
    score: 0,
    actions: 0,         // actions spent
    tools: {},          // tool id -> uses spent
    startedAt: new Date().toISOString(),
    rules: ruleSet(item, rules),
  };
}

function roomOf(state, cases) {
  const item = caseById(state.caseId, cases);
  return roomMapFor(item).get(state.room) || item.rooms[0];
}

function timeUp(state, item, rules, now) {
  const numbers = ruleSet(item, rules);
  if (!numbers.timerMinutes) return false;
  const started = Date.parse(state.startedAt || '');
  if (!Number.isFinite(started)) return false;
  return (now || Date.now()) - started > numbers.timerMinutes * 60000;
}

/** Takes one action off the budget. Returns a reason when the budget is gone. */
function spend(state, item, rules, free) {
  if (free) return null;
  const numbers = ruleSet(item, rules);
  if (numbers.actionBudget > 0 && num(state.actions, 0) >= numbers.actionBudget) return 'out_of_actions';
  state.actions = num(state.actions, 0) + 1;
  return null;
}

function addClue(state, clue, item, rules) {
  if (!clue || state.found.includes(clue.id)) return false;
  state.found.push(clue.id);
  state.score += ruleSet(item, rules).cluePoints;
  return true;
}

/** How many actions are left, and the budget itself (0 = unlimited). */
function actionsLeft(state, cases, rules) {
  const item = caseById(state.caseId, cases);
  const numbers = ruleSet(item, rules);
  if (!numbers.actionBudget) return { left: null, budget: 0, spent: num(state.actions, 0) };
  return { left: Math.max(0, numbers.actionBudget - num(state.actions, 0)), budget: numbers.actionBudget, spent: num(state.actions, 0) };
}

/** Moves to a room that is next to the current one. */
function move(state, roomId, cases, rules) {
  const item = caseById(state.caseId, cases);
  if (timeUp(state, item, rules)) return { ok: false, reason: 'time_up' };
  const here = roomOf(state, cases);
  if (!here.exits.includes(roomId)) return { ok: false, reason: 'no_exit' };
  if (!roomMapFor(item).has(roomId)) return { ok: false, reason: 'no_room' };
  const next = clone(state);
  const blocked = spend(next, item, rules, false);
  if (blocked) return { ok: false, reason: blocked };
  next.room = roomId;
  return { ok: true, state: next };
}

/** Examines one thing in the current room. Re-reading what was already read is free. */
function examine(state, objectId, cases, rules) {
  const item = caseById(state.caseId, cases);
  const room = roomOf(state, cases);
  const object = room.objects.find((entry) => entry.id === objectId);
  if (!object) return { ok: false, reason: 'no_object' };
  if (timeUp(state, item, rules)) return { ok: false, reason: 'time_up' };
  const next = clone(state);
  const seen = next.examined.includes(object.id);
  const blocked = spend(next, item, rules, seen);
  if (blocked) return { ok: false, reason: blocked };
  if (!seen) next.examined.push(object.id);
  const fresh = object.clue ? addClue(next, object.clue, item, rules) : false;
  return { ok: true, state: next, object, clue: fresh ? object.clue : null };
}

/** Asks one question of one person in the current room. */
function talk(state, personId, choiceId, cases, rules) {
  const item = caseById(state.caseId, cases);
  const room = roomOf(state, cases);
  const person = room.people.find((entry) => entry.id === personId);
  if (!person) return { ok: false, reason: 'no_person' };
  const choice = person.choices.find((entry) => entry.id === choiceId);
  if (!choice) return { ok: false, reason: 'no_choice' };
  if (timeUp(state, item, rules)) return { ok: false, reason: 'time_up' };
  const next = clone(state);
  const seen = next.talked.includes(choice.id);
  const blocked = spend(next, item, rules, seen);
  if (blocked) return { ok: false, reason: blocked };
  if (!seen) next.talked.push(choice.id);
  const fresh = choice.clue ? addClue(next, choice.clue, item, rules) : false;
  return { ok: true, state: next, person, choice, clue: fresh ? choice.clue : null };
}

function toolsFor(item) {
  return Array.isArray(item.tools) ? item.tools : [];
}

/** How many uses of one tool are left in this run. */
function toolUsesLeft(state, item, tool, rules) {
  const numbers = ruleSet(item, rules);
  const limit = num(tool.uses, numbers.toolUses);
  const used = num((state.tools || {})[tool.id], 0);
  return Math.max(0, limit - used);
}

/** A tool reads one thing in the room without spending an action. */
function useTool(state, toolId, objectId, cases, rules) {
  const item = caseById(state.caseId, cases);
  const tool = toolsFor(item).find((entry) => entry.id === toolId);
  if (!tool) return { ok: false, reason: 'no_tool' };
  const room = roomOf(state, cases);
  const object = room.objects.find((entry) => entry.id === objectId);
  if (!object) return { ok: false, reason: 'no_object' };
  if (timeUp(state, item, rules)) return { ok: false, reason: 'time_up' };
  if (toolUsesLeft(state, item, tool, rules) <= 0) return { ok: false, reason: 'tool_used' };
  const next = clone(state);
  next.tools = { ...(next.tools || {}) };
  next.tools[tool.id] = num(next.tools[tool.id], 0) + 1;
  if (!next.examined.includes(object.id)) next.examined.push(object.id);
  const fresh = object.clue ? addClue(next, object.clue, item, rules) : false;
  return { ok: true, state: next, object, tool, clue: fresh ? object.clue : null };
}

function canAccuse(state, cases, rules) {
  const item = caseById(state.caseId, cases);
  return state.found.length >= ruleSet(item, rules).needToAccuse;
}

/** One accusation closes the case. */
function accuse(state, suspectId, cases, rules) {
  const item = caseById(state.caseId, cases);
  const numbers = ruleSet(item, rules);
  if (timeUp(state, item, rules)) return { ok: false, reason: 'time_up' };
  if (!canAccuse(state, cases, rules)) return { ok: false, reason: 'not_ready' };
  if (!(item.suspects || []).some((entry) => entry.id === suspectId)) return { ok: false, reason: 'no_suspect' };
  const next = clone(state);
  next.accused = suspectId;
  next.result = suspectId === item.culprit ? 'right' : 'wrong';
  if (next.result === 'right' && numbers.rewardOnSolve) next.score += num(item.rewardPoints, 0);
  return { ok: true, state: next, item };
}

function clueById(id, caseId, cases) {
  const item = caseById(caseId, cases);
  for (const room of item.rooms) {
    for (const object of room.objects) if (object.clue && object.clue.id === id) return object.clue;
  }
  for (const room of item.rooms) {
    for (const person of room.people) {
      for (const choice of person.choices) if (choice.clue && choice.clue.id === id) return choice.clue;
    }
  }
  return null;
}

/** How many clues a case carries in total. */
function totalClues(item) {
  let n = 0;
  for (const room of item.rooms) {
    n += room.objects.filter((object) => object.clue).length;
    for (const person of room.people) n += person.choices.filter((choice) => choice.clue).length;
  }
  return n;
}

module.exports = {
  CASES,
  CASE,
  DEFAULT_RULES,
  DEFAULT_CAST,
  ruleSet,
  caseFile,
  caseById,
  stagesFor,
  freshState,
  roomOf,
  move,
  examine,
  talk,
  useTool,
  toolsFor,
  toolUsesLeft,
  actionsLeft,
  timeUp,
  canAccuse,
  accuse,
  clueById,
  totalClues,
};
