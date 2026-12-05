"use strict";

// A word is [French, Traditional Chinese, English, example, noun gender].
const NOTES = {
  body: [
    ["cerveau","le cerveau","大腦","brain","Le cerveau travaille même quand on dort.","m",380,65,55,"left", "ellipse", 19,15],
    ["tete","la tête","頭","head","J’ai mal à la tête.","f",401,90,88,"right","ellipse",26,32],
    ["cou","le cou","脖子","neck","Je tourne doucement le cou.","m",375,116,116,"left","ellipse",13,9],
    ["epaule","l’épaule","肩膀","shoulder","J’ai mal à l’épaule gauche.","f",423,140,135,"right","ellipse",15,10],
    ["bras","le bras","手臂","arm","Je lève le bras droit.","m",310,187,182,"left","ellipse",9,26],
    ["dos","le dos","背部","back","J’ai mal au dos.","m",405,180,181,"right","ellipse",14,24,true],
    ["colonne","la colonne vertébrale","脊椎","spine","La colonne vertébrale soutient le dos.","f",373,191,232,"left","ellipse",5,32,true],
    ["ventre","le ventre","肚子","belly","J’ai mal au ventre.","m",394,240,244,"right","ellipse",18,13],
    ["cuisse","la cuisse","大腿","thigh","Je masse ma cuisse après le sport.","f",409,304,300,"right","ellipse",13,28],
    ["genou","le genou","膝蓋","knee","Je plie le genou.","m",351,353,337,"left","ellipse",13,10],
    ["jambe","la jambe","腿","leg","Elle tend la jambe.","f",411,387,380,"right","ellipse",11,22],
    ["cheville","la cheville","腳踝","ankle","Je tourne doucement la cheville.","f",349,413,405,"left","ellipse",10,8],
    ["pied","le pied","腳","foot","Je pose le pied par terre.","m",410,441,440,"right","ellipse",13,7]
  ],
  pain: [
    ["avoir mal","疼痛","to hurt"],
    ["la courbature","肌肉痠痛","muscle soreness","","f"],
    ["souffrir","受苦、疼痛","to suffer"],
    ["soulager","緩解","to relieve"],
    ["la tension","緊繃","tension","","f"]
  ],
  painBank: ["courbatures","soulager","avoir mal","souffrir","tensions"],
  painQuestions: [
    ["Ce matelas est vieux, elle va "," au dos.","avoir mal","avoir mal au dos：背痛；va 後接動詞原形。","Avoir mal au dos means to have a backache. Va takes an infinitive."],
    ["Vous êtes stressé, vous allez avoir des "," musculaires.","tensions","tensions musculaires：肌肉緊繃；des 後用複數。","Tensions musculaires means muscle tension. Des takes a plural noun."],
    ["J’ai fait trop de sport, j’ai des "," dans tout le corps.","courbatures","courbatures：運動後的肌肉痠痛；這裡用複數。","Courbatures are sore muscles after exercise. Use the plural here."],
    ["Ces tisanes permettent de "," mes douleurs.","soulager","soulager mes douleurs：緩解我的疼痛。","Soulager mes douleurs means to relieve my pain."],
    ["Mes jambes me font beaucoup ",".","souffrir","faire souffrir：使人感到痛苦；font 後接 souffrir。","Faire souffrir means to cause pain. Font is followed here by souffrir."]
  ],
  well: [
    ["adopter de bonnes habitudes","養成好習慣","to adopt good habits","J’essaie d’adopter de bonnes habitudes."],
    ["apaisé(e)","平靜的","calm, soothed","Après la promenade, je me sens apaisé(e)."],
    ["être en pleine forme","狀態非常好","to be in great shape","Aujourd’hui, je suis en pleine forme."],
    ["masser","按摩","to massage","Je masse mes jambes après le sport."],
    ["récupérer","恢復體力","to recover","Je me repose pour récupérer."],
    ["relâcher ses muscles","放鬆肌肉","to relax one’s muscles","Je respire lentement pour relâcher mes muscles."],
    ["relaxé(e)","放鬆的","relaxed","Après le yoga, je me sens relaxé(e)."],
    ["reposé(e)","休息充足的","well rested","Après la sieste, je me sens reposé(e)."],
    ["se sentir léger / légère","覺得輕盈","to feel light","Après la marche, je me sens léger / légère."],
    ["la sérénité","平靜、安寧","serenity","La marche m’aide à retrouver la sérénité.","f"]
  ],
  antonyms: [
    ["Tendu(e)","Relaxé(e)","緊繃 ↔ 放鬆","tense ↔ relaxed"],
    ["Inquiétude","La sérénité","擔憂 ↔ 平靜","worry ↔ serenity"],
    ["Excité(e)","Apaisé(e)","興奮 ↔ 平靜","excited ↔ calm"],
    ["Fatigué(e)","Reposé(e)","疲累 ↔ 休息充足","tired ↔ well rested"],
    ["Être malade","Être en pleine forme","生病 ↔ 狀態非常好","to be ill ↔ to be in great shape"]
  ],
  antonymOrder: [2,4,0,3,1],
  sleep: [
    ["le bâillement","打哈欠","yawn","","m"],
    ["la fatigue (physique)","（身體）疲勞","(physical) tiredness","","f"],
    ["manquer de sommeil","睡眠不足","to be short on sleep"],
    ["le repos","休息","rest","","m"],
    ["la respiration","呼吸","breathing","","f"],
    ["le rêve","夢","dream","","m"],
    ["le réveil","醒來","waking up","","m"],
    ["le rythme cardiaque","心率","heart rate","","m"],
    ["s’endormir","入睡","to fall asleep"],
    ["se réveiller","醒來","to wake up"],
    ["la sieste","小睡、午睡","nap","","f"]
  ],
  definitions: [
    ["Fin d’une nuit de sommeil.","一夜睡眠的結束。","The end of a night’s sleep.","le réveil"],
    ["Signe qu’on a envie de dormir.","想睡覺的徵兆。","A sign that you feel like sleeping.","le bâillement"],
    ["Images du cerveau pendant la nuit.","夜裡大腦產生的影像。","Images produced by the brain at night.","le rêve"],
    ["Petit moment de repos au cours de la journée.","白天短暫休息的時段。","A short rest during the day.","la sieste"],
    ["Avoir besoin de dormir.","需要睡覺。","Needing to sleep.","la fatigue"]
  ],
  definitionOptions: ["la fatigue","le rêve","le réveil","la sieste","le bâillement"],
  grammar: {
    body: [
      ["à + le","au","J’ai mal au dos.","我背痛。","My back hurts."],
      ["à + la","à la","J’ai mal à la tête.","我頭痛。","I have a headache."],
      ["à + l’","à l’","J’ai mal à l’épaule.","我肩膀痛。","My shoulder hurts."],
      ["à + les","aux","J’ai mal aux jambes.","我腿痛。","My legs hurt."]
    ],
    sleep: [
      ["Se réveiller","醒來","to wake up","Je me réveille à 7 heures.","我七點醒來。","I wake up at seven."],
      ["Se lever","起床","to get up","Je me lève à 7 h 30.","我七點半起床。","I get up at 7:30."]
    ]
  },
  poses: [
    ["allongé(e)","躺著的","lying down","Je suis allongé(e) sur le canapé.","M28 61h112m-91-11 34 1 18 1 23 4m-42-5 18-8 23 2m-72 5 15 7 18 1","38 49"],
    ["assis(e)","坐著的","sitting","Je suis assis(e) près de la fenêtre.","M62 31l-3 27h30l3 22h9M63 36l12 12 13 1M50 37v23h33m-31 0v20m27-20v20","63 21"],
    ["debout","站著","standing","Je suis debout devant la porte.","M84 32v25l-9 25h-6m15-25 9 25h6M84 34 73 46l-3 10m14-22 11 12 3 10","84 22"],
    ["s’étirer","伸展","to stretch","Je m’étire le matin.","M85 36v21l-10 25h-6m16-25 9 25h6m-15-45L71 27l-6-15m20 25 13-10 7-15","85 27"],
    ["se lever","起身、起床","to get up","Je me lève à 7 h 30.","M83 32 70 52l22 6-3 22h9m-18-42 14 4 9 10M52 39v19h24m-22 0v22m19-22v22m46-11V38m-6 6 6-6 6 6","90 24"]
  ],
  oralIntro: ["Dites pourquoi les habitudes suivantes sont de bonnes ou mauvaises habitudes pour la santé.","說明下列習慣為何對健康有益或有害。","Explain why the following habits are good or bad for your health."],
  oral: [
    ["Avoir une activité physique régulière.","定期運動。","Get regular physical activity.","C’est une bonne habitude : le sport aide à rester en forme."],
    ["Rester assis(e) toute la journée.","整天坐著。","Sit all day.","Ce n’est pas bon pour le dos. Il faut se lever de temps en temps."],
    ["Dormir peu.","睡得少。","Get little sleep.","C’est une mauvaise habitude : on est fatigué le lendemain."],
    ["Manger gras.","吃油膩的食物。","Eat fatty foods.","Si on mange trop gras tous les jours, ce n’est pas bon pour la santé."],
    ["S’étirer au réveil.","醒來時伸展。","Stretch when you wake up.","C’est une bonne habitude : ça aide à détendre les muscles."]
  ],
  writing: [
    "Vous avez mal dormi et vous ne pourrez pas participer à une compétition sportive. Vous écrivez à votre coach pour lui expliquer ce qui vous arrive.",
    "你昨晚沒睡好，無法參加一場運動比賽。請寫訊息給教練，說明你的情況。",
    "You slept badly and won’t be able to take part in a sports competition. Write to your coach and explain what’s happening.",
    "Bonjour coach,\n\nJ’ai très mal dormi cette nuit. Je manque de sommeil et j’ai mal à la tête. Je ne pourrai pas participer à la compétition aujourd’hui. Je vais me reposer pour récupérer.\n\nMerci de votre compréhension. À bientôt !"
  ],
  ui: {
    labelHint: ["Survolez ou choisissez un mot.","將游標移到單字上，或點選單字。","Hover over or choose a word."],
    recallHint: ["Choisissez un repère pour révéler le mot.","點選標記來揭曉單字。","Choose a marker to reveal the word."],
    backHint: ["Situé à l’arrière du corps.","位於身體背面。","Located at the back of the body."],
    painHint: ["Choisissez un mot après avoir sélectionné un espace, ou écrivez votre réponse.","選取空格後，點選單字填入，也可以自行輸入。","Select a blank, then choose a word, or type your answer."],
    matchHint: ["Choisissez un mot à gauche, puis son contraire à droite.","先選左邊的單字，再選右邊的反義詞。","Choose a word on the left, then its opposite on the right."],
    sleepHint: ["Associez chaque définition au bon mot.","為每個定義選出對應單字。","Match each definition to its word."]
  }
};
