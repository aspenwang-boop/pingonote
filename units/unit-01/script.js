'use strict';

/*
 * 文法資料區：未來修改說明、例句或變化，請從 GRAMMAR 開始。
 * 主時間軸的人稱變化由獨立的 VERBS 管理；額外四種形式保留原示範。
 * irregulars 使用 [動詞, 特殊形式]；examples 使用 [法文, 英文]。
 * 不使用 fetch 或外部套件，雙擊 index.html 即可離線使用。
 */
const SUBJECTS = ['je', 'tu', 'il / elle / on', 'nous', 'vous', 'ils / elles'];
const FUTURE_STEMS = [
  ['être', 'ser-'], ['avoir', 'aur-'], ['aller', 'ir-'], ['faire', 'fer-'],
  ['venir', 'viendr-'], ['prendre', 'prendr-'], ['pouvoir', 'pourr-'],
  ['vouloir', 'voudr-'], ['devoir', 'devr-'], ['savoir', 'saur-']
];
const PAST_PARTICIPLES = [
  ['être', 'avoir · été'], ['avoir', 'avoir · eu'], ['aller', 'être · allé'],
  ['faire', 'avoir · fait'], ['venir', 'être · venu'], ['prendre', 'avoir · pris'],
  ['pouvoir', 'avoir · pu'], ['vouloir', 'avoir · voulu'], ['devoir', 'avoir · dû'], ['savoir', 'avoir · su']
];
const AGREEMENT = '多數動詞用 avoir；aller、venir 等非及物用法與代名動詞用 être。一般 être 動詞與主詞配合：elle est allée、ils sont venus、elles sont venues（陰性 +e、複數 +s）。avoir 與前置直接受詞配合：les lettres que j’ai écrites。代名動詞須判斷受詞：elles se sont lavées，但 elles se sont lavé les mains、elles se sont parlé。';
const GRAMMAR = {
  'plus-que-parfait': {
    title: 'Plus-que-parfait', zh: '愈過去式', tone: 'past', tag: '先於過去參照點', category: 'INDICATIF · PASSÉ',
    usage: '表示在另一個過去事件或參照點之前，已經發生的事。重點是相對先後，而非距離現在有多遠。',
    formula: 'avoir / être (imparfait)\n+ participe passé',
    formationNote: '助動詞用未完成過去式：avais、avais、avait、avions、aviez、avaient；或 étais、étais、était、étions、étiez、étaient。',
    examples: [['Quand tu es arrivé, j’avais déjà parlé à Marie.', 'When you arrived, I had already spoken to Marie.']],
    irregulars: PAST_PARTICIPLES, irregularNote: '上列為助動詞與過去分詞。配合規則與 passé composé 相同；例：elles étaient venues。' + AGREEMENT
  },
  imparfait: {
    title: 'Imparfait', zh: '未完成過去式', tone: 'past', tag: '習慣 · 背景 · 持續狀態', category: 'INDICATIF · PASSÉ',
    usage: '描述過去的習慣、持續狀態或故事背景，從事件內部呈現，不強調起點與終點。名稱不表示事情一定尚未完成。',
    formula: 'nous 現在式去掉 -ons\n+ -ais, -ais, -ait, -ions, -iez, -aient',
    formationNote: 'parlons → parl-\n-ger 在 a 前保留 e：je mangeais，但 nous mangions\n-cer 在 a 前用 ç：je commençais，但 nous commencions\nétudier → nous étudiions。',
    examples: [['Je travaillais tous les jours.', 'I used to work every day.'], ['Je parlais à Marie quand tu es arrivé.', 'I was talking to Marie when you arrived.']],
    irregulars: [['être', 'ét- → j’étais'], ['avoir', 'av- → j’avais'], ['aller', 'all- → j’allais'], ['faire', 'fais- → je faisais']],
    irregularNote: '只有 être 的字根不依 nous 現在式形成。avoir、aller、faire 雖然現在式不規則，這裡仍按 nous 字根規則變化。'
  },
  'passe-compose': {
    title: 'Passé composé', zh: '複合過去式', tone: 'past', tag: '整體事件 · 敘事推進', category: 'INDICATIF · PASSÉ',
    usage: '把過去事件當成一個完整整體來敘述，常用來推進故事或交代發生過的事。不必然表示對現在有影響。',
    formula: 'avoir / être (présent)\n+ participe passé',
    formationNote: 'parler → parlé；finir → fini；vendre → vendu。這些是常見規則類型，不可套用到所有 -ir 或 -re 動詞。',
    examples: [['Hier, j’ai parlé à Marie.', 'Yesterday, I spoke to Marie.']],
    irregulars: PAST_PARTICIPLES, irregularNote: '上列為助動詞與過去分詞。' + AGREEMENT
  },
  present: {
    title: 'Présent', zh: '現在式', tone: 'present', tag: '此刻 · 習慣 · 一般事實', category: 'INDICATIF · PRÉSENT',
    usage: '描述現在的狀態、正在發生的事、習慣或一般事實。配合時間詞，也能表達已安排的未來。',
    formula: '規則 -er：去掉 -er\n+ -e, -es, -e, -ons, -ez, -ent',
    formationNote: 'parler → parl-。此公式適用於規則 -er 動詞，aller 是例外。拼字注意：nous mangeons、nous commençons；acheter → j’achète / nous achetons。',
    examples: [['Je parle français tous les jours.', 'I speak French every day.']],
    irregulars: [
      ['être', 'suis, es, est, sommes, êtes, sont'], ['avoir', 'ai, as, a, avons, avez, ont'],
      ['aller', 'vais, vas, va, allons, allez, vont'], ['faire', 'fais, fais, fait, faisons, faites, font'],
      ['venir', 'viens, viens, vient, venons, venez, viennent'], ['prendre', 'prends, prends, prend, prenons, prenez, prennent'],
      ['pouvoir', 'peux, peux, peut, pouvons, pouvez, peuvent'], ['vouloir', 'veux, veux, veut, voulons, voulez, veulent'],
      ['devoir', 'dois, dois, doit, devons, devez, doivent'], ['savoir', 'sais, sais, sait, savons, savez, savent']
    ], longIrregulars: true, irregularNote: '各列依 je、tu、il/elle/on、nous、vous、ils/elles 排列。'
  },
  'futur-proche': {
    title: 'Futur proche', zh: '近未來式', tone: 'future', tag: '計畫 · 當下可預見的未來', category: 'INDICATIF · PÉRIPHRASE',
    usage: '以 aller + 不定詞表達計畫、意圖或從當下可預見的未來。雖稱「近未來」，並不只限於即將發生的事。',
    formula: 'aller (présent) + infinitif',
    formationNote: '只變化 aller，後面的動詞維持不定詞；即使是不規則動詞也一樣：je vais être、nous allons faire。',
    examples: [['Je vais parler à Marie demain.', 'I’m going to speak to Marie tomorrow.']],
    irregulars: [['aller · je / tu / il', 'vais / vas / va'], ['aller · nous / vous / ils', 'allons / allez / vont']], longIrregulars: true,
    irregularNote: '記住 aller 的現在式即可，不需要另外背後方動詞的未來式字根。'
  },
  'futur-simple': {
    title: 'Futur simple', zh: '簡單未來式', tone: 'future', tag: '預測 · 承諾 · 未來事件', category: 'INDICATIF · FUTUR',
    usage: '用於預測、承諾或陳述未來事件。與 futur proche 的差異不只是時間遠近，也涉及說話者如何看待未來。',
    formula: '未來式字根\n+ -ai, -as, -a, -ons, -ez, -ont',
    formationNote: '規則 -er / -ir 通常保留不定詞；-re 去掉最後的 e：prendre → prendr-。拼字注意：acheter → achèter-；appeler → appeller-。',
    examples: [['Je te parlerai demain.', 'I will speak to you tomorrow.']],
    irregulars: FUTURE_STEMS, irregularNote: 'prendre → prendr- 符合 -re 去 e 的規則；其餘列出常見特殊字根。'
  },
  'futur-anterieur': {
    title: 'Futur antérieur', zh: '先未來式', tone: 'future', tag: '在未來參照點之前完成', category: 'INDICATIF · FUTUR',
    usage: '表示在某個未來參照點之前，已經完成的事件。常與 quand、lorsque 或 dès que 搭配。',
    formula: 'avoir / être (futur simple)\n+ participe passé',
    formationNote: 'avoir → aurai、auras、aura、aurons、aurez、auront；être → serai、seras、sera、serons、serez、seront。',
    examples: [['Quand j’aurai parlé à Marie, je t’appellerai.', 'When I have spoken to Marie, I will call you.']],
    irregulars: PAST_PARTICIPLES, irregularNote: '上列為助動詞與過去分詞。配合規則與 passé composé 相同；例：elles seront venues。' + AGREEMENT
  },
  'passe-simple': {
    title: 'Passé simple', zh: '簡單過去式', tone: 'past', tag: '文學與書面敘事', category: 'INDICATIF · LITTÉRAIRE',
    usage: '主要出現在文學、歷史與正式書面敘事，把過去事件當成整體呈現。它不代表比 passé composé 更久遠的過去。',
    formula: '規則 -er：去掉 -er\n+ -ai, -as, -a, -âmes, -âtes, -èrent',
    formationNote: '這是 -er 類型；其他動詞還有 -i、-u、-in 等變化類型，不能一律套用。',
    examples: [['Elle ouvrit la porte et parla doucement.', 'She opened the door and spoke softly.']],
    irregulars: [['être / avoir', 'il fut / il eut'], ['aller / faire', 'il alla / il fit'], ['venir / prendre', 'il vint / il prit'], ['pouvoir / vouloir', 'il put / il voulut'], ['devoir / savoir', 'il dut / il sut']],
    irregularNote: '這裡只列第三人稱單數，方便閱讀時辨認。aller 的 passé simple 按 -er 類型變化。'
  },
  conditionnel: {
    title: 'Conditionnel présent', zh: '現在條件式', tone: 'present', tag: '禮貌 · 願望 · 假設', category: 'CONDITIONNEL',
    usage: '表達禮貌請求、願望或假設的結果。不是一般未來式；也可從過去的視角表達「未來」。',
    formula: 'futur simple 字根\n+ -ais, -ais, -ait, -ions, -iez, -aient',
    formationNote: '假設句常用 si + imparfait，結果用 conditionnel présent：Si j’avais le temps, je voyagerais。此假設結構的 si 子句不用條件式。',
    conjugations: ['parlerais', 'parlerais', 'parlerait', 'parlerions', 'parleriez', 'parleraient'],
    examples: [['Je voudrais un café.', 'I would like a coffee.'], ['Si j’avais le temps, je voyagerais.', 'If I had time, I would travel.']],
    irregulars: FUTURE_STEMS,
    irregularNote: '與 futur simple 共用字根：je serais、j’aurais、je voudrais。prendre → prendr- 為規則的 -re 去 e。條件式與直陳式的分類在不同文法體系中有所差異，此處獨立呈現以便查閱。'
  },
  imperatif: {
    title: 'Impératif', zh: '命令式', tone: 'present', tag: '命令 · 建議 · 指示', category: 'MODE · IMPÉRATIF',
    usage: '表達命令、建議、邀請或指示。只有 tu、nous、vous 三種形式，句中通常不寫出主詞代名詞。',
    formula: '以現在式的 tu / nous / vous 為主\n省略主詞；-er 的 tu 形式通常去掉 -s',
    formationNote: 'aller → va。肯定命令式中，遇到直接接在後方的 y / en，通常補上 -s：Vas-y !、Parles-en !、Manges-en !。若 y / en 屬於後面的不定詞，不補 s：Va en chercher !。否定時代名詞回到動詞前：N’y va pas !。',
    subjects: ['tu（省略）', 'nous（省略）', 'vous（省略）'], conjugations: ['Parle !', 'Parlons !', 'Parlez !'],
    examples: [['Parle plus lentement, s’il te plaît.', 'Speak more slowly, please.']],
    irregulars: [['être', 'sois, soyons, soyez'], ['avoir', 'aie, ayons, ayez'], ['aller', 'va, allons, allez'], ['savoir', 'sache, sachons, sachez'], ['vouloir', 'veuillez（常見禮貌用法）']], longIrregulars: true,
    irregularNote: '前三種形式依 tu、nous、vous 排列。pouvoir 沒有通用的命令式。'
  },
  subjonctif: {
    title: 'Subjonctif présent', zh: '現在虛擬式', tone: 'present', tag: '願望 · 必要性 · 情緒', category: 'MODE · SUBJONCTIF',
    usage: '常在 que 引導的子句中，表達願望、必要性、情緒或某些疑慮。是否使用取決於句型與說話者態度，不能只理解成「不確定」。',
    formula: '通常：ils / elles 現在式去掉 -ent\n+ -e, -es, -e, -ions, -iez, -ent',
    formationNote: '雙字根動詞的 nous / vous 改用 nous 現在式去 -ons 的字根：ils viennent → que je vienne；nous venons → que nous venions。parler 無字根差異：que nous parlions。',
    subjects: ['que je', 'que tu', 'qu’il / elle / on', 'que nous', 'que vous', 'qu’ils / elles'],
    conjugations: ['parle', 'parles', 'parle', 'parlions', 'parliez', 'parlent'],
    examples: [['Il faut que tu viennes.', 'You need to come.'], ['Je veux que tu sois heureux.', 'I want you to be happy.']],
    irregulars: [
      ['être', 'sois, sois, soit, soyons, soyez, soient'], ['avoir', 'aie, aies, ait, ayons, ayez, aient'],
      ['aller', 'aille, ailles, aille, allions, alliez, aillent'], ['faire', 'fasse, fasses, fasse, fassions, fassiez, fassent'],
      ['pouvoir', 'puisse, puisses, puisse, puissions, puissiez, puissent'], ['savoir', 'sache, saches, sache, sachions, sachiez, sachent'],
      ['venir', 'vienn- / ven-'], ['prendre', 'prenn- / pren-'], ['vouloir', 'veuill- / voul-'], ['devoir', 'doiv- / dev-']
    ], longIrregulars: true,
    irregularNote: '完整變化依 je、tu、il/elle/on、nous、vous、ils/elles 排列。斜線前為 je、tu、il/elle/on、ils/elles 字根；斜線後為 nous / vous 字根。heureux 是陽性單數；陰性單數用 heureuse。'
  },
  gerondif: {
    title: 'Gérondif', zh: '副動詞', tone: 'present', tag: '同時 · 方式 · 條件', category: 'FORME NON PERSONNELLE',
    usage: '表示與主要動作同時發生的事、方式或條件；通常與主要子句共用同一個主詞。本身不依人稱、性別或數量變化。',
    formula: 'en + participe présent\nnous 現在式去掉 -ons + -ant',
    formationNote: 'parlons → en parlant。保留必要的拼字：mangeons → en mangeant；commençons → en commençant。',
    invariable: 'en parlant', conjugations: [],
    examples: [['Je marche en écoutant de la musique.', 'I walk while listening to music.'], ['J’apprends le français en regardant des films.', 'I learn French by watching films.']],
    irregulars: [['être', 'en étant'], ['avoir', 'en ayant'], ['savoir', 'en sachant']],
    irregularNote: '只有這三個現在分詞字根例外。Gérondif 不是時態，也不需要六個人稱變化。'
  }
};

/*
 * 動詞資料獨立於 GRAMMAR。每列明確保存六人稱，不由字根推測不規則變化。
 * 順序：je、tu、il/elle/on、nous、vous、ils/elles。
 * participe 是六人稱示範所用的過去分詞；être 助動詞的複數已明確配合。
 */
const VERBS = {
  parler: {
    auxiliary: 'avoir', participe: ['parlé', 'parlé', 'parlé', 'parlé', 'parlé', 'parlé'],
    forms: {
      present: ['parle', 'parles', 'parle', 'parlons', 'parlez', 'parlent'],
      imparfait: ['parlais', 'parlais', 'parlait', 'parlions', 'parliez', 'parlaient'],
      'futur-simple': ['parlerai', 'parleras', 'parlera', 'parlerons', 'parlerez', 'parleront'],
      'passe-simple': ['parlai', 'parlas', 'parla', 'parlâmes', 'parlâtes', 'parlèrent']
    }
  },
  finir: {
    auxiliary: 'avoir', participe: ['fini', 'fini', 'fini', 'fini', 'fini', 'fini'],
    forms: {
      present: ['finis', 'finis', 'finit', 'finissons', 'finissez', 'finissent'],
      imparfait: ['finissais', 'finissais', 'finissait', 'finissions', 'finissiez', 'finissaient'],
      'futur-simple': ['finirai', 'finiras', 'finira', 'finirons', 'finirez', 'finiront'],
      'passe-simple': ['finis', 'finis', 'finit', 'finîmes', 'finîtes', 'finirent']
    }
  },
  être: {
    auxiliary: 'avoir', participe: ['été', 'été', 'été', 'été', 'été', 'été'],
    forms: {
      present: ['suis', 'es', 'est', 'sommes', 'êtes', 'sont'],
      imparfait: ['étais', 'étais', 'était', 'étions', 'étiez', 'étaient'],
      'futur-simple': ['serai', 'seras', 'sera', 'serons', 'serez', 'seront'],
      'passe-simple': ['fus', 'fus', 'fut', 'fûmes', 'fûtes', 'furent']
    }
  },
  avoir: {
    auxiliary: 'avoir', participe: ['eu', 'eu', 'eu', 'eu', 'eu', 'eu'],
    forms: {
      present: ['ai', 'as', 'a', 'avons', 'avez', 'ont'],
      imparfait: ['avais', 'avais', 'avait', 'avions', 'aviez', 'avaient'],
      'futur-simple': ['aurai', 'auras', 'aura', 'aurons', 'aurez', 'auront'],
      'passe-simple': ['eus', 'eus', 'eut', 'eûmes', 'eûtes', 'eurent']
    }
  },
  aller: {
    auxiliary: 'être', participe: ['allé', 'allé', 'allé', 'allés', 'allés', 'allés'],
    forms: {
      present: ['vais', 'vas', 'va', 'allons', 'allez', 'vont'],
      imparfait: ['allais', 'allais', 'allait', 'allions', 'alliez', 'allaient'],
      'futur-simple': ['irai', 'iras', 'ira', 'irons', 'irez', 'iront'],
      'passe-simple': ['allai', 'allas', 'alla', 'allâmes', 'allâtes', 'allèrent']
    }
  },
  faire: {
    auxiliary: 'avoir', participe: ['fait', 'fait', 'fait', 'fait', 'fait', 'fait'],
    forms: {
      present: ['fais', 'fais', 'fait', 'faisons', 'faites', 'font'],
      imparfait: ['faisais', 'faisais', 'faisait', 'faisions', 'faisiez', 'faisaient'],
      'futur-simple': ['ferai', 'feras', 'fera', 'ferons', 'ferez', 'feront'],
      'passe-simple': ['fis', 'fis', 'fit', 'fîmes', 'fîtes', 'firent']
    }
  },
  venir: {
    auxiliary: 'être', participe: ['venu', 'venu', 'venu', 'venus', 'venus', 'venus'],
    forms: {
      present: ['viens', 'viens', 'vient', 'venons', 'venez', 'viennent'],
      imparfait: ['venais', 'venais', 'venait', 'venions', 'veniez', 'venaient'],
      'futur-simple': ['viendrai', 'viendras', 'viendra', 'viendrons', 'viendrez', 'viendront'],
      'passe-simple': ['vins', 'vins', 'vint', 'vînmes', 'vîntes', 'vinrent']
    }
  },
  prendre: {
    auxiliary: 'avoir', participe: ['pris', 'pris', 'pris', 'pris', 'pris', 'pris'],
    forms: {
      present: ['prends', 'prends', 'prend', 'prenons', 'prenez', 'prennent'],
      imparfait: ['prenais', 'prenais', 'prenait', 'prenions', 'preniez', 'prenaient'],
      'futur-simple': ['prendrai', 'prendras', 'prendra', 'prendrons', 'prendrez', 'prendront'],
      'passe-simple': ['pris', 'pris', 'prit', 'prîmes', 'prîtes', 'prirent']
    }
  },
  pouvoir: {
    auxiliary: 'avoir', participe: ['pu', 'pu', 'pu', 'pu', 'pu', 'pu'],
    forms: {
      present: ['peux', 'peux', 'peut', 'pouvons', 'pouvez', 'peuvent'],
      imparfait: ['pouvais', 'pouvais', 'pouvait', 'pouvions', 'pouviez', 'pouvaient'],
      'futur-simple': ['pourrai', 'pourras', 'pourra', 'pourrons', 'pourrez', 'pourront'],
      'passe-simple': ['pus', 'pus', 'put', 'pûmes', 'pûtes', 'purent']
    }
  },
  vouloir: {
    auxiliary: 'avoir', participe: ['voulu', 'voulu', 'voulu', 'voulu', 'voulu', 'voulu'],
    forms: {
      present: ['veux', 'veux', 'veut', 'voulons', 'voulez', 'veulent'],
      imparfait: ['voulais', 'voulais', 'voulait', 'voulions', 'vouliez', 'voulaient'],
      'futur-simple': ['voudrai', 'voudras', 'voudra', 'voudrons', 'voudrez', 'voudront'],
      'passe-simple': ['voulus', 'voulus', 'voulut', 'voulûmes', 'voulûtes', 'voulurent']
    }
  },
  devoir: {
    auxiliary: 'avoir', participe: ['dû', 'dû', 'dû', 'dû', 'dû', 'dû'],
    forms: {
      present: ['dois', 'dois', 'doit', 'devons', 'devez', 'doivent'],
      imparfait: ['devais', 'devais', 'devait', 'devions', 'deviez', 'devaient'],
      'futur-simple': ['devrai', 'devras', 'devra', 'devrons', 'devrez', 'devront'],
      'passe-simple': ['dus', 'dus', 'dut', 'dûmes', 'dûtes', 'durent']
    }
  },
  savoir: {
    auxiliary: 'avoir', participe: ['su', 'su', 'su', 'su', 'su', 'su'],
    forms: {
      present: ['sais', 'sais', 'sait', 'savons', 'savez', 'savent'],
      imparfait: ['savais', 'savais', 'savait', 'savions', 'saviez', 'savaient'],
      'futur-simple': ['saurai', 'sauras', 'saura', 'saurons', 'saurez', 'sauront'],
      'passe-simple': ['sus', 'sus', 'sut', 'sûmes', 'sûtes', 'surent']
    }
  }
};
const COMPOUND_TENSES = {
  'passe-compose': 'present',
  'plus-que-parfait': 'imparfait',
  'futur-anterieur': 'futur-simple'
};

function getVerbConjugations(verb, tense) {
  const entry = VERBS[verb];
  if (entry.forms[tense]) return entry.forms[tense];
  if (tense === 'futur-proche') return VERBS.aller.forms.present.map(form => `${form} ${verb}`);
  const auxiliaryTense = COMPOUND_TENSES[tense];
  if (auxiliaryTense) {
    // 文法上確定的助動詞＋已記錄的分詞；不推測任何不規則字根。
    return VERBS[entry.auxiliary].forms[auxiliaryTense].map((form, index) => `${form} ${entry.participe[index]}`);
  }
  throw new Error(`Missing conjugation: ${verb} / ${tense}`);
}

function verbSubjects(verb, tense) {
  const isEtreCompound = COMPOUND_TENSES[tense] && VERBS[verb].auxiliary === 'être';
  const subjects = isEtreCompound ? ['je', 'tu', 'il', 'nous', 'vous', 'ils'] : [...SUBJECTS];
  // 未來新增啞音 h 動詞時，於 VERBS 該筆資料加上 muteH: true。
  const firstForm = getVerbConjugations(verb, tense)[0];
  const vowel = /^[aeiouyàâäéèêëîïôöùûüœæ]/i.test(firstForm);
  const muteH = VERBS[verb].muteH === true && /^h/i.test(firstForm);
  if (vowel || muteH) subjects[0] = 'j’';
  return subjects;
}

// Passé composé：將對照例句、配對和其他動詞分開維護。
const PASSE_COMPOSE_SPECIAL_CASES = [
  { verb: 'Sortir', etre: { fr: 'Je suis sorti(e).', en: 'I went out.' },
    avoir: { before: 'J’ai sorti ', cod: 'les poubelles', after: '.', en: 'I took out the trash.' } },
  { verb: 'Monter', etre: { fr: 'Je suis monté(e).', en: 'I went upstairs.' },
    avoir: { before: 'J’ai monté ', cod: 'les valises', after: '.', en: 'I carried the suitcases upstairs.' } },
  { verb: 'Descendre', etre: { fr: 'Je suis descendu(e).', en: 'I went downstairs.' },
    avoir: { before: 'J’ai descendu ', cod: 'les escaliers', after: '.', en: 'I walked down the stairs.' } },
  { verb: 'Passer', etre: { fr: 'Je suis passé(e) chez toi.', en: 'I stopped by your place.' },
    avoir: { before: 'J’ai passé ', cod: 'trois jours', after: ' à Paris.', en: 'I spent three days in Paris.' } },
  { verb: 'Retourner', etre: { fr: 'Je suis retourné(e) à Paris.', en: 'I went back to Paris.' },
    avoir: { before: 'J’ai retourné ', cod: 'la feuille', after: '.', en: 'I turned the sheet over.' } }
];
const ETRE_VERB_PAIRS = [
  { verbA: 'entrer', verbB: 'sortir', meaningA: '進入', meaningB: '出去', pastParticipleA: 'entré', pastParticipleB: 'sorti' },
  { verbA: 'arriver', verbB: 'partir', meaningA: '抵達', meaningB: '離開', pastParticipleA: 'arrivé', pastParticipleB: 'parti' },
  { verbA: 'monter', verbB: 'descendre', meaningA: '上去', meaningB: '下去', pastParticipleA: 'monté', pastParticipleB: 'descendu' },
  { verbA: 'aller', verbB: 'venir', meaningA: '去', meaningB: '來', pastParticipleA: 'allé', pastParticipleB: 'venu' },
  { verbA: 'naître', verbB: 'mourir', meaningA: '出生', meaningB: '死亡', pastParticipleA: 'né', pastParticipleB: 'mort' }
];
const OTHER_ETRE_VERBS = [
  { verb: 'rester', pastParticiple: 'resté' },
  { verb: 'passer', pastParticiple: 'passé' },
  { verb: 'tomber', pastParticiple: 'tombé' },
  { verb: 'retourner', pastParticiple: 'retourné' },
  { verb: 'devenir', pastParticiple: 'devenu' },
  { verb: 'revenir', pastParticiple: 'revenu' }
];

/* Focus 僅保留真正相關的例外；完整說明仍在 GRAMMAR。 */
const FOCUS_RULES = {
  imparfait: { irregulars: [['être', 'ét- → j’étais']] },
  present: {
    formula: '-er：-e, -es, -e, -ons, -ez, -ent\nfinir：-is, -is, -it, -issons, -issez, -issent',
    irregulars: [
      ['être', 'suis · sommes · sont'], ['avoir', 'ai · avons · ont'], ['aller', 'vais · allons · vont'],
      ['faire', 'fais · faisons · faites · font'], ['venir', 'viens · venons · viennent'],
      ['prendre', 'prends · prenons · prennent'], ['pouvoir', 'peux · pouvons · peuvent'],
      ['vouloir', 'veux · voulons · veulent'], ['devoir', 'dois · devons · doivent'], ['savoir', 'sais · savons · savent']
    ]
  },
  'futur-proche': {
    irregulars: [['je / tu / il', 'vais / vas / va'], ['nous / vous / ils', 'allons / allez / vont']]
  },
  'futur-simple': { irregulars: FUTURE_STEMS },
  'passe-compose': { irregulars: PAST_PARTICIPLES, etrePairs: ETRE_VERB_PAIRS, otherEtreVerbs: OTHER_ETRE_VERBS },
  'plus-que-parfait': { irregulars: PAST_PARTICIPLES },
  'futur-anterieur': { irregulars: PAST_PARTICIPLES },
  'passe-simple': { irregulars: GRAMMAR['passe-simple'].irregulars }
};

// 顯示順序僅作導覽，並非過去事件的發生順序。
const TIMELINE_IDS = ['plus-que-parfait', 'imparfait', 'passe-compose', 'present', 'futur-proche', 'futur-simple', 'futur-anterieur'];
const FORM_IDS = ['conditionnel', 'imperatif', 'subjonctif', 'gerondif'];

const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[character]));
const nodeContainer = document.querySelector('#timeline-nodes');
const tenseCard = document.querySelector('#tense-card');
const formCard = document.querySelector('#form-card');
const literaryButton = document.querySelector('#literary-node');
const timelineSection = document.querySelector('.timeline-section');
const timelineScroll = document.querySelector('.timeline-scroll');
const otherSection = document.querySelector('.other-section');
const status = document.querySelector('#selection-status');
let mode = 'focus';
let selectedVerb = 'parler';
let pinnedTense = 'present';
let displayedTense = '';
let selectedForm = 'conditionnel';
let activeTrigger = null;
let closeTimer;
let positionFrame;

function sectionHeading(title, translation = '', suffix = '') {
  return `<h3 class="block-label"><span>${title}${suffix}</span>${translation ? `<span class="translation">${translation}</span>` : ''}</h3>`;
}

function agreementNote(verb, tense) {
  if (!COMPOUND_TENSES[tense]) return '';
  if (VERBS[verb].auxiliary === 'être') {
    return '助動詞 être。單數以陽性示範；nous、ils 用陽性複數，vous 預設為複數。陰性加 e（elle est allée / venue），陰性複數加 es（elles sont allées / venues）；vous 指一位男性時用 allé / venu。';
  }
  return '助動詞 avoir。此處沒有前置直接受詞，過去分詞不配合主詞；直接受詞前置時須配合，如 les lettres que j’ai écrites。être 本身也用 avoir：j’ai été。';
}

function conjugationHTML(id, useSelector) {
  const data = GRAMMAR[id];
  if (data.invariable) return `<div class="invariable" lang="fr">${escapeHTML(data.invariable)}</div><p class="grammar-note">單一固定形式，適用於所有人稱。</p>`;
  const forms = useSelector ? getVerbConjugations(selectedVerb, id) : data.conjugations;
  const subjects = useSelector ? verbSubjects(selectedVerb, id) : (data.subjects || SUBJECTS);
  return `<div class="conjugation-grid">${forms.map((verb, index) => `<div class="conjugation" lang="fr"><span class="pronoun">${escapeHTML(subjects[index])}</span><span class="verb">${escapeHTML(verb)}</span></div>`).join('')}</div>${useSelector && COMPOUND_TENSES[id] ? `<p class="grammar-note agreement-note">${escapeHTML(agreementNote(selectedVerb, id))}</p>` : ''}`;
}

function selectedFormation(id) {
  const data = GRAMMAR[id];
  if (selectedVerb === 'parler' || !['present', 'passe-simple'].includes(id)) return [data.formula, data.formationNote];
  if (id === 'present' && selectedVerb === 'finir') {
    return ['finir：fin- + -is, -is, -it, -issons, -issez, -issent', 'finir 屬於第二組規則 -ir 動詞；此規則不適用於 venir 等第三組動詞。'];
  }
  if (id === 'passe-simple' && selectedVerb === 'finir') {
    return ['fin- + -is, -is, -it, -îmes, -îtes, -irent', '第二組 -ir 動詞的簡單過去式。'];
  }
  if (id === 'passe-simple' && selectedVerb === 'aller') return [data.formula, 'aller 的簡單過去式按 -er 類型變化：allai、allas、alla、allâmes、allâtes、allèrent。'];
  return [`${selectedVerb} · ${data.title}\n${getVerbConjugations(selectedVerb, id).join(' · ')}`, '此動詞的變化需個別記憶，不套用規則 -er 字尾。'];
}

function passeComposeSpecialCasesHTML() {
  const examples = PASSE_COMPOSE_SPECIAL_CASES.map(({ verb, etre, avoir }) => `
    <section class="pc-case">
      <h4 lang="fr">${escapeHTML(verb)}</h4>
      <div class="pc-comparison">
        <div class="pc-example pc-example-etre">
          <span class="pc-aux-label" lang="fr">Être</span>
          <p lang="fr">${escapeHTML(etre.fr)}</p><p class="pc-example-en" lang="en">${escapeHTML(etre.en)}</p>
        </div>
        <div class="pc-example pc-example-avoir">
          <span class="pc-aux-label" lang="fr">Avoir</span>
          <p lang="fr">${escapeHTML(avoir.before)}<strong class="pc-cod">${escapeHTML(avoir.cod)}</strong>${escapeHTML(avoir.after)}</p>
          <p class="pc-example-en" lang="en">${escapeHTML(avoir.en)}</p>
        </div>
      </div>
    </section>`).join('');
  return `<details class="pc-special-cases">
    <summary lang="en">Être or Avoir? — Special Cases</summary>
    <div class="pc-special-content">
      <p>下列部分移動動詞在不及物用法時用 <span lang="fr">être</span>；動詞直接接受詞（COD）時則用 <span lang="fr">avoir</span>。這個規則不適用於所有 <span lang="fr">être</span> 組動詞。</p>
      <p class="pc-example-en" lang="en">Some verbs use être when intransitive, but avoir when used with a direct object.</p>
      <p class="pc-cod-key"><strong>粗體</strong>為直接受詞（COD）。</p>
      <div class="pc-cases">${examples}</div>
      <div class="pc-pronominal-note">
        <p>所有代名動詞在複合過去式中也使用 <span lang="fr">être</span>，但過去分詞的性數配合須依句子結構判斷。</p>
        <div class="example"><p lang="fr">Je me suis levée.</p><p class="english" lang="en">I got up.</p></div>
      </div>
    </div>
  </details>`;
}

function renderCard(target, id) {
  const data = GRAMMAR[id];
  const useSelector = target === tenseCard;
  const [formula, formationNote] = useSelector ? selectedFormation(id) : [data.formula, data.formationNote];
  const examples = data.examples.map(([fr, en]) => `<div class="example"><p lang="fr">${escapeHTML(fr)}</p><p class="english" lang="en">${escapeHTML(en)}</p></div>`).join('');
  const irregulars = data.irregulars.map(([verb, form]) => `<div class="irregular"><dt lang="fr">${escapeHTML(verb)}</dt><dd lang="fr"><span aria-hidden="true">→ </span>${escapeHTML(form)}</dd></div>`).join('');
  const selector = useSelector
    ? `<select id="verb-select" class="verb-select" aria-label="Verbe" lang="fr">${Object.keys(VERBS).map(verb => `<option value="${escapeHTML(verb)}"${verb === selectedVerb ? ' selected' : ''}>${escapeHTML(verb)}</option>`).join('')}</select>`
    : '<span class="verb-label" lang="fr">parler</span>';
  target.innerHTML = `
    <header class="card-header"><div><p class="card-kicker" lang="fr">${escapeHTML(data.category)}</p><h2 class="card-title" lang="fr">${escapeHTML(data.title)}</h2><p class="card-subtitle">${escapeHTML(data.zh)} · ${escapeHTML(data.tag)}</p></div></header>
    <div class="card-body">
      <section class="card-section">${sectionHeading('Formation')}<div class="formula">${escapeHTML(formula)}</div><p class="grammar-note formation-note">${escapeHTML(formationNote)}</p></section>
      <section class="card-section">${sectionHeading('Usage')}<p class="usage-text">${escapeHTML(data.usage)}</p>${examples}</section>
      <section class="card-section">${sectionHeading('Conjugaison', data.invariable ? '不依人稱變化' : '', selector)}<div class="conjugation-content">${conjugationHTML(id, useSelector)}</div></section>
      <section class="card-section">${sectionHeading('Irregular Verbs', '例外與特殊形式')}<dl class="irregular-grid${data.longIrregulars ? ' long' : ''}">${irregulars}</dl><p class="grammar-note">${escapeHTML(data.irregularNote)}</p></section>
    </div>${useSelector && id === 'passe-compose' ? passeComposeSpecialCasesHTML() : ''}`;
}

tenseCard.addEventListener('change', event => {
  if (event.target.id !== 'verb-select' || !VERBS[event.target.value]) return;
  selectedVerb = event.target.value;
  // 僅更新內容，保留 Select 的鍵盤焦點。
  tenseCard.querySelector('.conjugation-content').innerHTML = conjugationHTML(displayedTense, true);
  const [formula, note] = selectedFormation(displayedTense);
  tenseCard.querySelector('.formula').textContent = formula;
  tenseCard.querySelector('.formation-note').textContent = note;
  status.textContent = `${selectedVerb} · ${GRAMMAR[displayedTense].title}`;
});

function showTense(id, preview = false) {
  if (displayedTense !== id) {
    renderCard(tenseCard, id);
    displayedTense = id;
  }
  document.querySelectorAll('[data-tense]').forEach(button => {
    button.setAttribute('aria-pressed', String(mode === 'explore' && button.dataset.tense === pinnedTense));
    button.classList.toggle('is-preview', mode === 'explore' && preview && button.dataset.tense === id);
  });
}

/*
 * Focus 提示卡是時間軸區塊內的 absolute 元素。
 * 以目前節點的實際座標定位，放在捲動容器外避免 overflow 裁切；不是固定資訊面板。
 */
const popover = document.createElement('aside');
popover.id = 'focus-popover';
popover.className = 'focus-popover';
popover.hidden = true;
popover.setAttribute('role', 'region');
popover.setAttribute('aria-labelledby', 'focus-title');
popover.innerHTML = '<div class="focus-content" tabindex="0"></div>';
const exceptions = document.createElement('aside');
exceptions.id = 'focus-exceptions';
exceptions.className = 'focus-exceptions';
exceptions.hidden = true;
exceptions.setAttribute('role', 'region');
exceptions.setAttribute('aria-labelledby', 'focus-irregular-title');
exceptions.innerHTML = '<div class="focus-exceptions-content" tabindex="0"></div>';
timelineSection.append(popover, exceptions);

function positionPopover() {
  if (!activeTrigger || popover.hidden) return;
  const anchor = activeTrigger.getBoundingClientRect();
  const region = timelineSection.getBoundingClientRect();
  const scroll = timelineScroll.getBoundingClientRect();
  const isLiterary = activeTrigger === literaryButton;
  if (anchor.right <= Math.max(scroll.left, 0) || anchor.left >= Math.min(scroll.right, window.innerWidth) || anchor.bottom < 0 || anchor.top > window.innerHeight) {
    closePopover();
    return;
  }
  if (!isLiterary && (anchor.right <= scroll.left || anchor.left >= scroll.right)) {
    closePopover();
    return;
  }
  const margin = 12;
  const gap = 14;
  const safeTop = Math.max(margin, document.querySelector('.mode-header').getBoundingClientRect().bottom + margin);
  const availableAbove = Math.max(0, anchor.top - gap - safeTop);
  const availableBelow = Math.max(0, window.innerHeight - anchor.bottom - gap - margin);
  // Formation 固定在節點上方；例外固定在下方，兩區各自限制閱讀高度。
  popover.dataset.side = 'above';
  const panelWidth = Math.min(338, window.innerWidth - margin * 2);
  popover.style.width = `${panelWidth}px`;
  const hasEtrePairs = Boolean(FOCUS_RULES[activeTrigger.dataset.tense].etrePairs);
  const exceptionsWidth = hasEtrePairs ? Math.min(510, window.innerWidth - margin * 2) : panelWidth;
  exceptions.style.width = `${exceptionsWidth}px`;
  popover.querySelector('.focus-content').style.maxHeight = `${Math.max(64, availableAbove)}px`;
  exceptions.querySelector('.focus-exceptions-content').style.maxHeight = `${Math.max(64, availableBelow)}px`;
  const width = popover.offsetWidth;
  const height = popover.offsetHeight;
  const center = anchor.left + anchor.width / 2;
  const left = Math.max(margin, Math.min(center - width / 2, window.innerWidth - width - margin));
  popover.style.left = `${left - region.left}px`;
  popover.style.top = `${anchor.top - gap - height - region.top}px`;
  // Center the lower section on the active node and keep it within the viewport.
  const exceptionsLeft = Math.max(margin, Math.min(center - exceptionsWidth / 2, window.innerWidth - exceptionsWidth - margin));
  exceptions.style.left = `${exceptionsLeft - region.left}px`;
  exceptions.style.top = `${anchor.bottom + gap - region.top}px`;
  popover.style.setProperty('--arrow-left', `${Math.max(18, Math.min(width - 18, center - left))}px`);
}

function cancelClose() {
  clearTimeout(closeTimer);
}

function closePopover() {
  cancelClose();
  if (activeTrigger) {
    activeTrigger.classList.remove('is-preview');
    activeTrigger.setAttribute('aria-expanded', 'false');
  }
  activeTrigger = null;
  popover.hidden = true;
  exceptions.hidden = true;
}

function scheduleClose(event) {
  const next = event.relatedTarget;
  if (next && (popover.contains(next) || exceptions.contains(next) || activeTrigger?.contains(next))) return;
  cancelClose();
  closeTimer = setTimeout(closePopover, 180);
}

function focusExceptionsHTML(compact) {
  if (!compact.etrePairs) {
    return `<h4 id="focus-irregular-title">IRREGULAR VERBS</h4><dl class="focus-irregulars">${compact.irregulars.map(([verb, form]) => `<div><dt lang="fr">${escapeHTML(verb)}</dt><dd lang="fr">${escapeHTML(form)}</dd></div>`).join('')}</dl>`;
  }

  const pairs = compact.etrePairs.map(pair => `
    <li class="focus-etre-pair" lang="fr">
      <span title="${escapeHTML(pair.meaningA)}">${escapeHTML(pair.verbA)}</span><span class="focus-pair-arrow" aria-hidden="true">↔</span><span title="${escapeHTML(pair.meaningB)}">${escapeHTML(pair.verbB)}</span>
      <span class="focus-pair-participle">${escapeHTML(pair.pastParticipleA)}</span><span aria-hidden="true"></span><span class="focus-pair-participle">${escapeHTML(pair.pastParticipleB)}</span>
    </li>`).join('');
  const entry = (verb, participle) => `<li>${escapeHTML(verb)} <span aria-hidden="true">→</span> <span class="focus-pair-participle">${escapeHTML(participle)}</span></li>`;
  const otherEtre = compact.otherEtreVerbs.map(({ verb, pastParticiple }) => entry(verb, pastParticiple)).join('');
  const avoir = compact.irregulars.filter(([verb]) => VERBS[verb].auxiliary === 'avoir')
    .map(([verb]) => entry(verb, VERBS[verb].participe[0])).join('');
  return `<div class="focus-compound-verbs">
    <h4 id="focus-irregular-title">ÊTRE VERB PAIRS</h4>
    <ul class="focus-etre-pairs">${pairs}</ul>
    <h4>OTHER ÊTRE VERBS</h4>
    <ul class="focus-compound-list" lang="fr">${otherEtre}</ul>
    <p class="focus-pair-agreement"><span lang="fr">être + participe passé</span> → 性數配合 <span lang="fr">allé · allée · allés · allées</span></p>
    <h4 lang="fr">AVOIR</h4>
    <ul class="focus-compound-list" lang="fr">${avoir}</ul>
  </div>`;
}

function openPopover(button) {
  if (mode !== 'focus') return;
  cancelClose();
  if (activeTrigger === button && !popover.hidden) {
    positionPopover();
    return;
  }
  closePopover();
  activeTrigger = button;
  button.classList.add('is-preview');
  button.setAttribute('aria-expanded', 'true');
  const data = GRAMMAR[button.dataset.tense];
  const compact = FOCUS_RULES[button.dataset.tense];
  popover.querySelector('.focus-content').innerHTML = `
    <h3 id="focus-title" lang="fr">${escapeHTML(data.title)}</h3><p class="focus-zh">${escapeHTML(data.zh)}</p>
    <section><h4>FORMATION</h4><p class="focus-formula">${escapeHTML(compact.formula || data.formula)}</p></section>`;
  exceptions.querySelector('.focus-exceptions-content').innerHTML = focusExceptionsHTML(compact);
  popover.hidden = false;
  exceptions.hidden = false;
  positionPopover();
}

function queuePosition() {
  cancelAnimationFrame(positionFrame);
  positionFrame = requestAnimationFrame(positionPopover);
}

popover.addEventListener('pointerenter', cancelClose);
popover.addEventListener('pointerleave', scheduleClose);
popover.addEventListener('focusin', cancelClose);
popover.addEventListener('focusout', scheduleClose);
exceptions.addEventListener('pointerenter', cancelClose);
exceptions.addEventListener('pointerleave', scheduleClose);
exceptions.addEventListener('focusin', cancelClose);
exceptions.addEventListener('focusout', scheduleClose);
timelineScroll.addEventListener('scroll', queuePosition, {passive: true});
window.addEventListener('resize', queuePosition, {passive: true});
window.addEventListener('scroll', queuePosition, {passive: true});
document.addEventListener('pointerdown', event => {
  if (!popover.contains(event.target) && !exceptions.contains(event.target) && !event.target.closest('[data-tense]')) closePopover();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && activeTrigger) {
    const previous = activeTrigger;
    closePopover();
    if (popover.contains(document.activeElement) || exceptions.contains(document.activeElement)) previous.focus({preventScroll: true});
    closePopover();
  }
});

function wireTenseButton(button) {
  button.addEventListener('pointerenter', event => {
    if (event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover)').matches) return;
    if (mode === 'focus') openPopover(button);
    else showTense(button.dataset.tense, button.dataset.tense !== pinnedTense);
  });
  button.addEventListener('pointerleave', event => {
    if (mode === 'focus') scheduleClose(event);
  });
  button.addEventListener('focus', () => {
    if (mode === 'focus') openPopover(button);
    else showTense(pinnedTense);
  });
  button.addEventListener('blur', event => {
    if (mode === 'focus') scheduleClose(event);
  });
  button.addEventListener('click', () => {
    if (mode === 'focus') openPopover(button);
    else {
      pinnedTense = button.dataset.tense;
      showTense(pinnedTense);
      status.textContent = `${GRAMMAR[pinnedTense].title} · ${GRAMMAR[pinnedTense].zh}`;
    }
  });
}

TIMELINE_IDS.forEach(id => {
  const data = GRAMMAR[id];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'tense-node';
  button.dataset.tense = id;
  button.dataset.tone = data.tone;
  button.innerHTML = `<span class="node-dot" aria-hidden="true"></span><span class="node-name" lang="fr">${escapeHTML(data.title)}</span><span class="node-zh">${escapeHTML(data.zh)}</span>`;
  wireTenseButton(button);
  nodeContainer.append(button);
});
literaryButton.dataset.tense = 'passe-simple';
wireTenseButton(literaryButton);
nodeContainer.addEventListener('pointerleave', () => {
  if (mode === 'explore') showTense(pinnedTense);
});
document.querySelector('#show-literary').addEventListener('change', event => {
  literaryButton.hidden = !event.target.checked;
  closePopover();
  if (!event.target.checked && pinnedTense === 'passe-simple') {
    pinnedTense = 'present';
    showTense(pinnedTense);
  }
});

function setMode(next) {
  closePopover();
  status.textContent = '';
  mode = next;
  document.body.dataset.mode = mode;
  document.querySelectorAll('[data-mode-choice]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.modeChoice === mode)));
  tenseCard.hidden = mode === 'focus';
  otherSection.hidden = mode === 'focus';
  document.querySelector('.skip-link').href = mode === 'focus' ? '#timeline-nodes' : '#tense-card';
  document.querySelectorAll('[data-tense]').forEach(button => {
    button.classList.remove('is-preview');
    button.setAttribute('aria-controls', mode === 'focus' ? 'focus-popover focus-exceptions' : 'tense-card');
    if (mode === 'focus') button.setAttribute('aria-expanded', 'false');
    else button.removeAttribute('aria-expanded');
  });
  showTense(pinnedTense);
}

document.querySelectorAll('[data-mode-choice]').forEach(button => button.addEventListener('click', () => setMode(button.dataset.modeChoice)));

FORM_IDS.forEach(id => {
  const data = GRAMMAR[id];
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'form-button';
  button.dataset.form = id;
  button.setAttribute('aria-controls', 'form-card');
  button.setAttribute('aria-pressed', String(id === selectedForm));
  button.innerHTML = `<span class="form-arrow" aria-hidden="true">↗</span><span class="form-name" lang="fr">${escapeHTML(data.title)}</span><span class="form-desc">${escapeHTML(data.tag)}</span>`;
  button.addEventListener('click', () => {
    selectedForm = id;
    renderCard(formCard, id);
    document.querySelectorAll('[data-form]').forEach(item => item.setAttribute('aria-pressed', String(item.dataset.form === id)));
    status.textContent = `${data.title} · ${data.zh}`;
  });
  document.querySelector('#form-buttons').append(button);
});
renderCard(formCard, selectedForm);
setMode('focus');
