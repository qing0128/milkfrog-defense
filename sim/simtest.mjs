// src/game/encore.ts
var enemy = (id, row, count, gap = 2.8, delay = 0) => ({ enemy: id, row, count, gap, delay });
var supply = { "0,2": "ore", "2,1": "ore", "4,2": "ore" };
var cards = ["milkfrog", "shieldDog", "fatDudu", "rooster", "manbo", "tailorCat"];
var bases = { cards, terrain: supply, legend: ["ore"] };
var wave = (at, name, spawns, details = {}) => ({ at, name, spawns, ...details });
var ENCORE_LEVELS = [
  {
    ...bases,
    id: 11,
    name: "\u56DE\u65CB\u7403\u573A",
    subtitle: "\u7B2C\u4E09\u51FB\u628A\u6210\u56E2\u7684\u654C\u4EBA\u6253\u6563",
    startHeat: 770,
    arena: "court",
    tags: ["\u80A5\u561F\u561F", "\u62B1\u56E2\u654C\u4EBA"],
    intro: ["\u628A\u80A5\u561F\u561F\u653E\u5728\u4E2D\u8DEF\u540E\u6392\u3002\u654C\u4EBA\u6392\u6210\u4E00\u4E32\u65F6\uFF0C\u7B2C\u4E09\u4E2A\u7B11\u6CE1\u4F1A\u6253\u5230\u66F4\u591A\u76EE\u6807\u3002"],
    waves: [
      wave(7, "\u4E2D\u8DEF\u8BD5\u6295", [enemy("sticker", 2, 5, 1.5)]),
      wave(32, "\u53CC\u8FB9\u5939\u51FB", [enemy("bananaBug", 1, 3), enemy("sticker", 3, 5, 1.6)]),
      wave(64, "\u62E5\u6324\u7684\u7403\u573A", [enemy("mirrorDog", 2, 2, 5), enemy("sticker", 2, 6, 1.3, 2), enemy("bananaBug", 0, 2), enemy("hissCat", 4, 2)])
    ]
  },
  {
    ...bases,
    id: 12,
    name: "\u725B\u6765\u51B2\u7EBF",
    subtitle: "\u770B\u89C1\u725B\u6765\u534A\u8840\u5C31\u51C6\u5907\u63A5\u51B2\u950B",
    startHeat: 820,
    tags: ["\u725B\u6765", "\u6B8B\u8840\u51B2\u950B"],
    intro: ["\u725B\u6765\u534A\u8840\u4F1A\u52A0\u901F 3 \u79D2\u3002\u8BA9\u8FDC\u7A0B\u5148\u6253\u6389\u4E00\u534A\u751F\u547D\uFF0C\u7528\u524D\u6392\u622A\u4F4F\u51B2\u523A\u3002"],
    waves: [
      wave(8, "\u4E00\u58F0\u5988\u5988", [enemy("niulai", 2, 1), enemy("sticker", 1, 3), enemy("sticker", 3, 3, 2.8, 5)]),
      wave(37, "\u4E24\u8DEF\u51B2\u523A", [enemy("niulai", 1, 1), enemy("niulai", 3, 1, 3, 7), enemy("bananaBug", 2, 3)]),
      wave(68, "\u5916\u7EBF\u51B2\u950B", [enemy("niulai", 0, 1), enemy("niulai", 4, 1), enemy("hissCat", 2, 2, 4), enemy("sticker", 3, 4, 1.7)])
    ]
  },
  {
    ...bases,
    id: 13,
    name: "\u4F01\u9E45\u5165\u573A",
    subtitle: "\u770B\u5230\u7D2B\u8272\u6CE2\u7EB9\uFF0C\u51D1\u4F01\u9E45\u5C31\u8981\u52A0\u901F",
    startHeat: 800,
    tags: ["\u51D1\u4F01\u9E45", "\u8FDB\u573A\u52A0\u901F"],
    intro: ["\u51D1\u4F01\u9E45\u51FA\u573A\u558A\u300C\u5495\u5495\u560E\u560E\u300D\uFF0C\u8D70\u5230\u7B2C\u4E03\u5217\u9644\u8FD1\u624D\u52A0\u901F\u3002\u628A\u963B\u6321\u5E03\u5728\u52A0\u901F\u70B9\u7684\u540E\u65B9\u3002"],
    waves: [
      wave(7, "\u4F01\u9E45\u5148\u5230", [enemy("stinkyPenguin", 2, 3, 5)]),
      wave(30, "\u9E45\u9E23\u63A5\u529B", [enemy("stinkyPenguin", 1, 3), enemy("stinkyPenguin", 3, 3, 3, 4), enemy("sticker", 2, 2)]),
      wave(59, "\u5DE6\u53F3\u6563\u5F00", [enemy("stinkyPenguin", 0, 2), enemy("stinkyPenguin", 4, 2, 3.5, 2), enemy("bananaBug", 2, 3), enemy("hissCat", 3, 2)])
    ]
  },
  {
    ...bases,
    id: 14,
    name: "\u72D7\u5976\u62A4\u9001",
    subtitle: "\u5148\u8BC6\u522B\u65E0\u654C\u5149\u73AF\uFF0C\u518D\u6253\u9996\u9886",
    startHeat: 1e3,
    tags: ["\u91CE\u751F\u72D7\u5976", "\u9996\u9886"],
    intro: ["\u7B2C\u4E00\u6CE2\u4F1A\u6F14\u793A\u91CE\u751F\u72D7\u5976\u3002\u770B\u5230\u7EFF\u5149\uFF0C\u7B49 3 \u79D2\u65E0\u654C\u7ED3\u675F\u518D\u96C6\u4E2D\u8F93\u51FA\u3002\u672B\u6CE2\u7559\u610F\u5DE8\u578B\u5976\u86D9\u7684\u91D1\u8272\u6807\u8BB0\u3002"],
    waves: [
      wave(8, "\u7EFF\u5149\u793A\u8303", [enemy("sticker", 2, 4, 3)], { demoItem: "dogMilk", demoRow: 2 }),
      wave(35, "\u62A4\u76FE\u63A5\u529B", [enemy("stinkyPenguin", 1, 2), enemy("niulai", 3, 1), enemy("sticker", 2, 4)], { battleItems: true }),
      wave(66, "\u5DE8\u578B\u5976\u86D9\u7763\u6218", [enemy("sticker", 0, 3), enemy("bananaBug", 4, 2)], { boss: "bossFrog", bossHp: 0.72, battleItems: true })
    ]
  },
  {
    ...bases,
    id: 15,
    name: "\u6625\u79CB\u5012\u5E26",
    subtitle: "\u56DE\u6EAF\u53EA\u5F71\u54CD\u62FE\u53D6\u9053\u5177\u7684\u654C\u4EBA",
    startHeat: 840,
    tags: ["\u6625\u79CB\u80A0", "\u56DE\u6EAF\u8840\u91CF"],
    intro: ["\u84DD\u5149\u654C\u4EBA\u4F1A\u56DE\u5230\u7EA6 3 \u79D2\u524D\u7684\u4F4D\u7F6E\u548C\u8840\u91CF\u3002\u8BA9\u8FDC\u7A0B\u5728\u540C\u4E00\u884C\u7EED\u4E0A\u8F93\u51FA\u3002"],
    waves: [
      wave(8, "\u7B2C\u4E00\u6B21\u5012\u5E26", [enemy("stinkyPenguin", 2, 3, 4)], { demoItem: "sausage", demoRow: 2 }),
      wave(33, "\u9519\u5F00\u4E24\u7EBF", [enemy("rewindFrog", 1, 2, 4), enemy("sticker", 3, 4, 2.4)], { battleItems: true }),
      wave(63, "\u5012\u5E26\u5939\u51FB", [enemy("rewindFrog", 2, 3, 3.5), enemy("mirrorDog", 3, 2), enemy("stinkyPenguin", 0, 2), enemy("bananaBug", 4, 2)], { battleItems: true })
    ]
  },
  {
    ...bases,
    id: 16,
    name: "\u83CA\u82B1\u8DC3\u8FC1",
    subtitle: "\u5165\u53E3\u9644\u8FD1\u4E5F\u8981\u7559\u9632\u7EBF",
    startHeat: 860,
    tags: ["\u83CA\u82B1\u996E\u6599", "\u4F4D\u79FB"],
    intro: ["\u91D1\u5149\u610F\u5473\u7740\u654C\u4EBA\u4F1A\u671D\u6863\u6848\u9986\u524D\u51B2 1.5 \u683C\u3002\u628A\u7B2C\u4E8C\u9053\u9632\u7EBF\u7559\u5728\u524D\u6392\u8EAB\u540E\u3002"],
    waves: [
      wave(7, "\u91D1\u5149\u793A\u8303", [enemy("sticker", 2, 4)], { demoItem: "chrysanthemum", demoRow: 2 }),
      wave(32, "\u53CC\u8DEF\u7A81\u8FDB", [enemy("niulai", 1, 1), enemy("stinkyPenguin", 3, 3), enemy("sticker", 2, 4)], { battleItems: true }),
      wave(61, "\u8D34\u8FD1\u5165\u53E3", [enemy("bananaBug", 0, 3), enemy("stinkyPenguin", 4, 3), enemy("mirrorDog", 2, 2), enemy("sticker", 2, 4, 2, 4)], { battleItems: true })
    ]
  },
  {
    ...bases,
    id: 17,
    name: "\u7A7A\u5730\u5939\u51FB",
    subtitle: "\u5148\u770B\u9AD8\u7A7A\uFF0C\u518D\u7559\u5976\u86D9\u6280\u80FD\u6253\u65AD\u54C8\u6C14",
    startHeat: 1080,
    tags: ["Meowl", "\u9996\u9886"],
    intro: ["\u5976\u86D9\u548C\u66FC\u6CE2\u90FD\u80FD\u6253\u9AD8\u7A7A\u3002\u9996\u9886\u767B\u573A\u540E\uFF0C\u9884\u8B66\u884C\u91CC\u7684\u5976\u86D9\u53EF\u4EE5\u6253\u65AD\u4E24\u884C\u54C8\u6C14\u3002"],
    waves: [
      wave(8, "\u5148\u7EC3\u9632\u7A7A", [enemy("meowl", 2, 2, 6), enemy("sticker", 1, 3)]),
      wave(33, "\u5730\u9762\u8DDF\u8FDB", [enemy("meowl", 1, 2, 8), enemy("stinkyPenguin", 3, 3), enemy("bananaBug", 4, 2)]),
      wave(66, "\u8004\u800B\u4E0E\u7A7A\u88AD", [enemy("meowl", 2, 2, 8), enemy("sticker", 0, 3)], { boss: "bossCat", bossHp: 0.76, battleItems: true })
    ]
  },
  {
    ...bases,
    id: 18,
    name: "\u6C34\u7BA1\u6362\u7EBF",
    subtitle: "\u7528\u6C34\u6D41\u91CD\u65B0\u5206\u914D\u654C\u4EBA\u7684\u8DEF\u7EBF",
    startHeat: 1e3,
    arena: "pipe",
    tags: ["\u6C34\u7BA1", "\u6362\u7EBF"],
    legend: ["ore", "waterpipe"],
    terrain: { ...supply, "2,4": "waterpipe", "2,5": "waterpipe", "2,6": "waterpipe" },
    intro: ["\u84DD\u8272\u6C34\u7BA1\u5B9A\u671F\u51B2\u6C34\u3002\u654C\u4EBA\u8D70\u5230\u7BA1\u9762\u3001\u51B7\u5374\u5C31\u7EEA\u65F6\uFF0C\u7A7A\u624B\u70B9\u6C34\u7BA1\u53EF\u63D0\u524D\u628A\u5B83\u51B2\u5230\u6709\u706B\u529B\u7684\u90BB\u884C\u3002"],
    waves: [
      wave(8, "\u5165\u7BA1\u7EC3\u4E60", [{ ...enemy("sticker", 2, 5), entryCol: 7 }]),
      wave(34, "\u4E24\u8FB9\u63A5\u5E94", [enemy("stinkyPenguin", 2, 4), enemy("hissCat", 1, 2), enemy("bananaBug", 3, 2)]),
      wave(66, "\u6C34\u6D41\u62A2\u9053", [enemy("niulai", 2, 2, 8), enemy("rewindFrog", 3, 2), enemy("sticker", 0, 4), enemy("sticker", 4, 4, 2, 3)], { battleItems: true })
    ]
  },
  {
    ...bases,
    id: 19,
    name: "\u51B0\u9762\u591C\u73ED",
    subtitle: "\u8D81\u51B0\u9762\u62D6\u6162\u5730\u9762\u602A\uFF0C\u817E\u624B\u5904\u7406\u6807\u8BB0",
    startHeat: 1130,
    tags: ["\u51B0\u9762", "\u9996\u9886"],
    legend: ["ore", "frost"],
    terrain: { ...supply, "0,5": "frost", "1,6": "frost", "2,6": "frost", "3,6": "frost", "4,5": "frost" },
    intro: ["\u51B0\u9762\u8BA9\u5730\u9762\u654C\u4EBA\u51CF\u901F\u3002\u672B\u6CE2\u5DE8\u578B\u5976\u86D9\u4F1A\u9884\u8B66\u6EDA\u6CE1\u4E0E\u7838\u6CE1\uFF0C\u7559\u4E00\u6B21\u79FB\u9632\u7ED9\u88AB\u70B9\u540D\u7684\u5B88\u536B\u3002"],
    waves: [
      wave(8, "\u6ED1\u8FDB\u591C\u73ED", [enemy("niulai", 0, 1), enemy("stinkyPenguin", 2, 3), enemy("niulai", 4, 1)]),
      wave(35, "\u51B0\u7EBF\u6DF7\u6218", [enemy("rewindFrog", 1, 2), enemy("meowl", 3, 2, 7), enemy("mirrorDog", 2, 2)], { battleItems: true }),
      wave(67, "\u51B0\u9762\u5DE8\u86D9", [enemy("sticker", 1, 4), enemy("stinkyPenguin", 4, 2, 4, 5)], { boss: "bossFrog", bossHp: 0.95, battleItems: true })
    ]
  },
  {
    ...bases,
    id: 20,
    name: "\u6863\u6848\u9986\u603B\u653B",
    subtitle: "\u56DB\u6CE2\u6DF7\u7F16\uFF0C\u6700\u540E\u8FCE\u6218\u5706\u5934\u8004\u800B",
    startHeat: 1260,
    tags: ["\u5168\u8DEF\u6DF7\u7F16", "\u9996\u9886"],
    legend: ["ore", "frost", "crate"],
    terrain: { ...supply, "0,6": "crate", "4,6": "crate", "1,5": "frost", "3,5": "frost" },
    intro: ["\u5F00\u573A\u94FA\u4E09\u6761\u4E2D\u8DEF\uFF0C\u518D\u5F80\u5916\u8865\u3002\u654C\u4EBA\u4F1A\u4EA4\u66FF\u4F7F\u7528\u9053\u5177\uFF0C\u6700\u540E\u4E00\u6CE2\u62FF\u5976\u86D9\u6253\u65AD\u8004\u800B\u54C8\u6C14\u3002"],
    waves: [
      wave(8, "\u4E09\u8DEF\u8BD5\u63A2", [enemy("sticker", 1, 4), enemy("stinkyPenguin", 2, 3), enemy("bananaBug", 3, 3)]),
      wave(32, "\u5916\u7EBF\u7A81\u56F4", [enemy("niulai", 0, 1), enemy("niulai", 4, 1), enemy("meowl", 2, 2, 7)], { battleItems: true }),
      wave(59, "\u6545\u969C\u6DF7\u7F16", [enemy("mirrorDog", 1, 2), enemy("rewindFrog", 3, 2), enemy("manboBug", 2, 3), enemy("stinkyPenguin", 4, 2)], { battleItems: true }),
      wave(91, "\u6863\u6848\u9986\u51B3\u6218", [enemy("meowl", 1, 2, 8), enemy("stinkyPenguin", 3, 2), enemy("hissCat", 0, 2, 4, 7)], { boss: "bossCat", bossHp: 1.06, battleItems: true })
    ]
  }
];

// src/game/data.ts
var AIR_DAMAGE = 0.6;
var FROG_AIR_DAMAGE = 0.75;
var FROG_WINDUP = 0.36;
var FROG_FUSION_REFUND = 75;
var DEMON_RIFT_DAMAGE = [24, 48, 150];
var isFrog = (id) => id === "milkfrog" || id === "divineFrog" || id === "demonFrog";
var MEOWL_GROUND_TIME = 3.5;
var MEOWL_WARNING_TIME = 1.4;
var MEOWL_LOW_FLIGHT_TIME = 0.9;
var MEOWL_CLIMB_TIME = 0.55;
var MEOWL_ESCAPE_STEP = 30;
var HISS_CHARGE_TIME = 3;
var RHYTHM_INTERVAL = 7;
var RHYTHM_WARNING = 1.4;
var SPRING_KNOCKBACK = 78;
var PIPE_INTERVAL = 16;
var TOOLBOX_MAX_HP = 440;
var ENSEMBLE_INTERVAL = 6;
var TAILOR_CHANNEL_TIME = 1.2;
var MIRROR_OPEN_TIME = 0.38;
var ITEM_INFO = {
  dogMilk: { name: "\u91CE\u751F\u72D7\u5976", desc: "\u4F7F\u7528\u8005\u514D\u75AB\u4F24\u5BB3 3 \u79D2\u3002", fill: "#b9f7c9", ink: "#2f6b4a" },
  sausage: { name: "\u6625\u79CB\u80A0", desc: "\u4F7F\u7528\u8005\u6062\u590D\u5230\u7EA6 3 \u79D2\u524D\u7684\u4F4D\u7F6E\u548C\u8840\u91CF\u3002", fill: "#b3c7ff", ink: "#3a4a86" },
  chrysanthemum: { name: "\u83CA\u82B1\u996E\u6599", desc: "\u4F7F\u7528\u8005\u671D\u6863\u6848\u9986\u524D\u51B2 1.5 \u683C\uFF0C\u53D7\u5165\u53E3\u8FB9\u754C\u9650\u5236\u3002", fill: "#ffd45e", ink: "#7c4f13" }
};
var ITEM_IDS = Object.keys(ITEM_INFO);
var ITEM_DROP_RULES = {
  campaign: { chance: 0.15, limit: 2 },
  endless: { chance: 0.22, limit: 3 }
};
var UNIT_DEFS = {
  milkfrog: {
    id: "milkfrog",
    name: "\u5976\u86D9",
    cost: 100,
    hp: 500,
    dmg: 36,
    range: 9,
    interval: 1.05,
    cardCd: 5,
    role: "\u70B9\u6740 / \u9632\u7A7A",
    desc: "\u671D\u53F3\u5927\u7B11\uFF0C\u653B\u51FB\u540C\u884C\u524D\u65B9\u5355\u4E2A\u654C\u4EBA\u3002\u5BF9\u7A7A\u4F24\u5BB3\u4E3A 75%\u3002\u4F18\u5148\u63A5\u4F4F\u5361\u76AE\u5DF4\u62C9\u51B2\u6765\u7684\u654C\u4EBA\u3002",
    skill: { name: "\u618B\u7B11\u5931\u8D25", desc: "\u9501\u5B9A\u4E00\u540D\u53F3\u4FA7\u654C\u4EBA\uFF0C\u9020\u6210 70 \u70B9\u4F24\u5BB3\u5E76\u6253\u65AD\u84C4\u529B\u3002\u7559\u4E0B\u4E09\u7C92\u7B11\u6CE1\uFF0C\u666E\u653B\u5F15\u7206\u65F6\u8FFD\u52A0 10 \u70B9\u4F24\u5BB3\u3002", cd: 11 },
    attackType: "ranged",
    accent: "#7fd6a4"
  },
  divineFrog: {
    id: "divineFrog",
    name: "\u795E\u5976\u86D9",
    cost: 0,
    hp: 1560,
    dmg: 99,
    range: 9,
    interval: 0.95,
    cardCd: 0,
    role: "\u5929\u7FBD\u70B9\u6740 / \u90BB\u884C\u62A4\u76FE",
    desc: "\u7531\u4E09\u53EA\u8FDE\u7EED\u6210\u7EBF\u7684\u5976\u86D9\u5408\u6210\u3002\u91D1\u8272\u7FBD\u5203\u5411\u53F3\u6253\u51FB\u5355\u4E2A\u76EE\u6807\uFF0C\u4FDD\u7559\u9632\u7A7A\u3002",
    skill: { name: "\u5929\u7FBD\u88C1\u51B3", desc: "\u843D\u7FBD\u91CD\u51FB\u4E00\u4E2A\u53F3\u4FA7\u76EE\u6807\uFF0C\u6253\u65AD\u84C4\u529B\u3002\u4E0A\u4E0B\u90BB\u884C\u6700\u524D\u6392\u5404\u5F97\u4E00\u9762\u76FE\uFF0C8 \u79D2\u5185\u53EF\u62B5\u6321\u4E00\u6B21\u3001\u6700\u591A 140 \u70B9\u4F24\u5BB3\u3002", cd: 13 },
    attackType: "ranged",
    accent: "#ffe298",
    merged: "divine"
  },
  demonFrog: {
    id: "demonFrog",
    name: "\u9B54\u5976\u86D9",
    cost: 0,
    hp: 1280,
    dmg: 124,
    range: 9,
    interval: 0.9,
    cardCd: 0,
    role: "\u88C2\u5203\u70B9\u6740 / \u9996\u9886\u7206\u53D1",
    desc: "\u7531\u4E09\u53EA\u8FDE\u7EED\u6210\u7EBF\u7684\u5976\u86D9\u5408\u6210\u3002\u7D2B\u7EA2\u88C2\u5203\u5411\u53F3\u6253\u51FB\u5355\u4E2A\u76EE\u6807\uFF0C\u4F18\u5148\u8FFD\u51FB\u81EA\u5DF1\u7684\u88C2\u5370\u76EE\u6807\u3002",
    skill: { name: "\u4E09\u88C2\u7EC8\u7109", desc: "\u5BF9\u4E00\u540D\u53F3\u4FA7\u654C\u4EBA\u6253\u4E0B\u88C2\u5370\uFF0C7 \u79D2\u5185\u63A5\u7EED\u7684\u4E09\u6B21\u666E\u653B\u5206\u522B\u8FFD\u52A0 24\u300148\u3001150 \u70B9\u4F24\u5BB3\uFF0C\u6700\u540E\u4E00\u51FB\u7C89\u788E\u88C2\u5370\u3002", cd: 14 },
    attackType: "ranged",
    accent: "#f792cb",
    merged: "demon"
  },
  shieldDog: {
    id: "shieldDog",
    name: "\u5C0F\u5200\u76FE",
    cost: 75,
    hp: 760,
    dmg: 30,
    range: 0.95,
    interval: 1.05,
    cardCd: 4,
    role: "\u8FD1\u6218 / \u963B\u6321",
    desc: "\u300C\u6211\u7684\u5200\u76FE\u300D\u91CC\u7684\u5C0F\u72D7\u3002\u4E24\u53EA\u540C\u884C\u76F8\u90BB\u7684\u5C0F\u5200\u76FE\u53EF\u4EE5\u5408\u6210\uFF0C\u9009\u62E9\u5CA9\u76FE\uFF08\u5835\u8DEF\uFF09\u6216\u75BE\u98CE\uFF08\u53CD\u6251\uFF09\u3002",
    attackType: "melee",
    accent: "#d99a5b"
  },
  rockShield: {
    id: "rockShield",
    name: "\u5CA9\u76FE\u5200\u76FE",
    cost: 0,
    hp: 1800,
    dmg: 26,
    range: 0.95,
    interval: 1.4,
    cardCd: 0,
    role: "\u91CD\u88C5 / \u5835\u8DEF",
    desc: "\u5408\u6210\u8FDB\u5316\uFF1A\u51CF\u514D 25% \u4F24\u5BB3\u3002\u5E26\u7B11\u6CE1\u7684\u654C\u4EBA\u9996\u6B21\u51FB\u6253\u5CA9\u76FE\u65F6\uFF0C\u5CA9\u76FE\u501F\u4E00\u7C92\u6CE1\u518D\u51CF\u514D 45%\u3002",
    attackType: "melee",
    accent: "#8b8f9a",
    merged: "rock"
  },
  windShield: {
    id: "windShield",
    name: "\u75BE\u98CE\u5200\u76FE",
    cost: 0,
    hp: 900,
    dmg: 36,
    range: 1,
    interval: 0.9,
    cardCd: 0,
    role: "\u7A81\u8FDB / \u53CD\u6251",
    desc: "\u5408\u6210\u8FDB\u5316\uFF1A\u75BE\u98CE\u8DEF\u7EBF\u3002\u6BCF 4 \u79D2\u5411\u672C\u884C\u524D\u65B9\u53CD\u6251\u4E00\u683C\uFF0C\u9020\u6210\u8303\u56F4\u4F24\u5BB3\u540E\u56DE\u4F4D\u3002",
    attackType: "melee",
    accent: "#5fb7c9",
    merged: "wind"
  },
  dragon: {
    id: "dragon",
    name: "\u9AD8\u96C5\u4EBA\u58EB",
    cost: 125,
    hp: 660,
    dmg: 36,
    range: 1.5,
    interval: 0.95,
    cardCd: 7,
    role: "\u8FD1\u6218 / \u8303\u56F4",
    desc: "\u300C\u793C\u5E3D\u70B9\u5230\u300D\u8FD1\u8EAB\u6253\u51FB\u4E00\u540D\u654C\u4EBA\u3002\u6BCF\u7B2C\u4E09\u51FB\u300C\u4F18\u96C5\u8C22\u5E55\u300D\u6ED1\u6B65\u6A2A\u626B\uFF0C\u547D\u4E2D\u843D\u70B9\u9644\u8FD1\u7684\u654C\u4EBA\u3002\u5728\u5F39\u7C27\u57AB\u9644\u8FD1\u8FD8\u80FD\u628A\u666E\u901A\u5730\u9762\u654C\u4EBA\u9001\u5230\u90BB\u884C\u3002",
    attackType: "melee",
    accent: "#a8e3ec"
  },
  bananaCat: {
    id: "bananaCat",
    name: "\u9999\u8549\u732B",
    cost: 75,
    hp: 420,
    dmg: 14,
    range: 2.2,
    interval: 1.4,
    cardCd: 6,
    role: "\u62A4\u76FE / \u8F85\u52A9",
    desc: "\u5957\u7740\u9999\u8549\u58F3\uFF0C\u59D4\u5C48\u6389\u6CEA\u3002\u4E3A\u6328\u6253\u7684\u53CB\u519B\u6302\u6CEA\u6EF4\u6807\u8BB0\uFF1A\u654C\u4EBA\u6253\u7834\u6807\u8BB0\u540E\uFF0C\u5176\u4E0B\u4E00\u6B21\u666E\u653B\u843D\u7A7A\u3002",
    attackType: "ranged",
    accent: "#f5d34b"
  },
  bibiRab: {
    id: "bibiRab",
    name: "\u6BD4\u6BD4\u62C9\u5E03",
    cost: 50,
    hp: 340,
    dmg: 0,
    range: 0,
    interval: 1,
    cardCd: 5,
    role: "\u62FE\u8352 / \u4FEE\u590D",
    desc: "\u6BCF 6 \u79D2\u4FEE\u590D\u672C\u884C\u53D7\u635F\u7684\u5200\u76FE\u5E76\u6361\u53D6\u70ED\u5EA6\u3002\u4E24\u4EF6\u4E8B\u90FD\u505A\u4E0D\u4E86\u65F6\uFF0C\u989D\u5916\u4EA7\u51FA 6 \u70ED\u5EA6\u3002",
    attackType: "none",
    accent: "#f0a8c0"
  },
  manbo: {
    id: "manbo",
    name: "\u66FC\u6CE2",
    cost: 100,
    hp: 450,
    dmg: 29,
    range: 3,
    interval: 1.6,
    cardCd: 6,
    role: "\u9632\u7A7A / \u8282\u62CD",
    desc: "\u4F18\u5148\u9632\u7A7A\uFF0C\u7A7A\u4E2D\u4F24\u5BB3\u4E3A\u516D\u6210\u3002\u6BCF\u7B2C\u4E09\u62CD\u52A0\u901F\u90BB\u8FD1\u8FDC\u7A0B\uFF0C\u8FD8\u80FD\u8BA9\u6B63\u5728\u618B\u7B11\u7684\u5976\u86D9\u63D0\u524D\u51FA\u62DB\u3002",
    attackType: "ranged",
    accent: "#c99be0"
  },
  capybara: {
    id: "capybara",
    name: "\u5361\u76AE\u5DF4\u62C9",
    cost: 100,
    hp: 1400,
    dmg: 0,
    range: 0,
    interval: 1,
    cardCd: 8,
    role: "\u91CD\u88C5 / \u84C4\u6C34",
    desc: "\u53D7\u51FB\u84C4\u6C34\uFF0C\u6BCF\u79D2\u6700\u591A\u4E00\u683C\u3002\u84C4\u6EE1\u4E09\u683C\u4FBF\u81EA\u52A8\u6CFC\u6D6A\uFF0C\u53EF\u6253\u65AD\u3001\u51FB\u9000\u524D\u65B9\u5730\u9762\u602A\u3002\u6709\u90BB\u884C\u5976\u86D9\u80FD\u63A5\u5E94\u65F6\uFF0C\u4F1A\u9001\u8FC7\u53BB\u4E00\u53EA\u3002",
    attackType: "none",
    accent: "#b98a63"
  },
  tailorCat: {
    id: "tailorCat",
    name: "\u732B\u5E08\u5085",
    cost: 85,
    hp: 380,
    dmg: 0,
    range: 0,
    interval: 1,
    cardCd: 7,
    role: "\u6CBB\u7597 / \u8BFB\u6761",
    desc: "\u732B\u54AA\u4F4E\u5934\u8D70\u9488\u3002\u5B9A\u671F\u4FEE\u590D\u9644\u8FD1\u6700\u7F3A\u8840\u7684\u5B88\u536B\uFF0C\u8BFB\u6761 1.2 \u79D2\u53EF\u88AB\u654C\u65B9\u6253\u65AD\u3002",
    attackType: "none",
    accent: "#9aa7b6"
  },
  rooster: {
    id: "rooster",
    name: "\u9E21\u54E5",
    cost: 125,
    hp: 520,
    dmg: 36,
    range: 3.6,
    interval: 1.4,
    cardCd: 8,
    role: "\u8FDC\u7A0B / \u5F39\u8DF3",
    desc: "\u7A7F\u80CC\u5E26\u88E4\u7684\u7BEE\u7403\u624B\u3002\u7BEE\u7403\u6CBF\u672C\u884C\u591A\u6BB5\u5F39\u8DF3\uFF0C\u540E\u7EED\u547D\u4E2D\u4F24\u5BB3\u9012\u51CF\uFF1B\u7BEE\u7403\u9047\u5230\u5DF1\u65B9\u8FDB\u5316\u5200\u76FE\u53EF\u501F\u76FE\u5F39\u5411\u76F8\u90BB\u884C\u4E00\u6B21\u3002",
    attackType: "ranged",
    accent: "#e86f4f"
  },
  fatDudu: {
    id: "fatDudu",
    name: "\u80A5\u561F\u561F",
    cost: 110,
    hp: 520,
    dmg: 38,
    range: 4.8,
    interval: 1.3,
    cardCd: 6,
    role: "\u8FDC\u7A0B / \u56DE\u5F39\u51FB\u9000",
    desc: "\u9EC4\u8272\u888B\u9F20\u3002\u628A\u7B11\u6CE1\u5F53\u56DE\u65CB\u9556\u7529\u5411\u672C\u884C\u524D\u65B9\uFF0C\u547D\u4E2D\u8303\u56F4\u654C\u4EBA\u5E76\u628A\u4ED6\u4EEC\u5F80\u53F3\u9876\u56DE\u53BB\u3002\u6BCF\u7B2C\u4E09\u51FB\u6269\u5927\u8303\u56F4\uFF0C\u9020\u6210 1.5 \u500D\u4F24\u5BB3\uFF0C\u5E76\u4F7F\u5730\u9762\u666E\u901A\u654C\u4EBA\u7729\u6655 0.4 \u79D2\u3002",
    attackType: "ranged",
    accent: "#f4c74f"
  }
};
var ENEMY_DEFS = {
  sticker: {
    id: "sticker",
    name: "\u65CB\u8F6C\u54C8\u57FA\u7C73",
    hp: 130,
    speed: 26,
    dmg: 22,
    interval: 1.2,
    reward: 10,
    size: 76,
    desc: "\u6CBF\u672C\u884C\u65CB\u8F6C\u524D\u8FDB\u3002\u6559\u5B66\u5173\u53EA\u7528\u666E\u653B\uFF0C\u4E4B\u540E\u4F1A\u5708\u51FA\u524D\u65B9\u4E00\u683C\uFF0C\u84C4\u529B\u6EDA\u649E\u3002"
  },
  hissCat: {
    id: "hissCat",
    name: "\u5706\u5934\u8004\u800B",
    hp: 300,
    speed: 30,
    dmg: 18,
    interval: 1.4,
    reward: 18,
    size: 82,
    desc: "\u538B\u8033\u5F20\u5634\u84C4\u529B\uFF0C\u968F\u540E\u5411\u524D\u54C8\u6C14\uFF0C\u8BA9\u5B88\u536B\u6682\u505C\u653B\u51FB\u4E00\u62CD\u3002\u5976\u86D9\u53EF\u4EE5\u6253\u65AD\u3002"
  },
  meowl: {
    id: "meowl",
    name: "Meowl",
    hp: 175,
    speed: 52,
    dmg: 18,
    interval: 1.5,
    reward: 14,
    size: 80,
    flying: true,
    desc: "\u5976\u86D9\u548C\u66FC\u6CE2\u53EF\u4EE5\u5BF9\u7A7A\u3002\u4FEF\u51B2\u524D\u4F1A\u6807\u51FA\u843D\u70B9\u548C\u6362\u884C\u8DEF\u7EBF\u3002\u53FC\u8D70\u70ED\u5EA6\u540E\uFF0C\u8D81\u5B83\u843D\u5730\u6216\u4F4E\u98DE\u65F6\u7528\u8FD1\u6218\u8FFD\u51FB\uFF0C\u51FB\u843D\u5373\u53EF\u593A\u56DE\u70ED\u5EA6\u3002"
  },
  rewindFrog: {
    id: "rewindFrog",
    name: "\u5012\u5E26\u5976\u86D9",
    hp: 340,
    speed: 26,
    dmg: 26,
    interval: 1.3,
    reward: 18,
    size: 82,
    desc: "\u7B2C\u4E00\u6B21\u53D7\u5230\u81F4\u547D\u4F24\u65F6\u9000\u56DE\u4E00\u683C\u5E76\u6062\u590D\u5C11\u91CF\u751F\u547D\uFF0C\u5012\u5E26\u6807\u8BB0\u968F\u5373\u7184\u706D\u3002"
  },
  bananaBug: {
    id: "bananaBug",
    name: "\u6545\u969C\u9999\u8549\u732B",
    hp: 260,
    speed: 28,
    dmg: 20,
    interval: 1.3,
    reward: 18,
    size: 82,
    desc: "\u628A\u9999\u8549\u76AE\u4E22\u5230\u524D\u65B9\u683C\u5B50\uFF0C\u843D\u70B9\u548C\u6ED1\u884C\u65B9\u5411\u4F1A\u63D0\u524D\u4EAE\u8D77\u3002\u8E29\u76AE\u7684\u5C0F\u602A\u4F1A\u6ED1\u5165\u76F8\u90BB\u884C\u3002"
  },
  manboBug: {
    id: "manboBug",
    name: "\u62A2\u62CD\u66FC\u6CE2",
    hp: 280,
    speed: 32,
    dmg: 24,
    interval: 1.2,
    reward: 18,
    size: 82,
    desc: "\u6BCF\u7B2C\u4E09\u62CD\u5FEB\u8D70\u4E00\u683C\uFF0C\u88AB\u6253\u65AD\u65F6\u8DF3\u8FC7\u8FD9\u4E00\u8F6E\u5FEB\u6B65\u3002"
  },
  mirrorDog: {
    id: "mirrorDog",
    name: "\u955C\u50CF\u5200\u76FE\u72D7",
    hp: 400,
    speed: 28,
    dmg: 30,
    interval: 1.4,
    reward: 18,
    size: 84,
    desc: "\u4E3E\u76FE\u65F6\u51CF\u4F24\uFF0C\u8FDE\u7EED\u6328\u6253\u4F1A\u89E6\u53D1\u5355\u683C\u53CD\u51FB\u3002\u6536\u76FE\u548C\u53CD\u51FB\u540E\u4F1A\u9732\u51FA\u7834\u7EFD\uFF0C\u84C4\u529B\u53EF\u88AB\u6253\u65AD\u3002"
  },
  bossFrog: {
    id: "bossFrog",
    name: "\u5DE8\u578B\u5976\u86D9",
    hp: 3500,
    speed: 0,
    dmg: 0,
    interval: 1,
    reward: 120,
    size: 210,
    boss: true,
    desc: "\u9884\u8B66\u4E24\u884C\u7B11\u58F0\u3002\u534A\u8840\u540E\u52A0\u5165\u5B9A\u70B9\u7838\u6CE1\u548C\u5355\u884C\u6EDA\u6CE1\u3002\u91D1\u8272\u6807\u8BB0\u53EF\u53D6\u6D88\u84C4\u529B\u5E76\u6253\u5F00\u5F31\u70B9\u3002"
  },
  bossCat: {
    id: "bossCat",
    name: "\u5706\u5934\u8004\u800B",
    hp: 3350,
    speed: 0,
    dmg: 68,
    interval: 10.5,
    reward: 140,
    size: 200,
    boss: true,
    desc: "\u4E24\u884C\u54C8\u6C14\u53EF\u88AB\u5976\u86D9\u6253\u65AD\u3002\u534A\u8840\u540E\u52A0\u5165\u5355\u884C\u732B\u6251\u548C\u6807\u8BB0\u540E\u6392\u7684\u56DE\u8EAB\u6293\u3002"
  },
  niulai: {
    id: "niulai",
    name: "\u725B\u6765",
    hp: 680,
    speed: 16,
    dmg: 28,
    interval: 1.3,
    reward: 65,
    size: 112,
    desc: "\u9EC4\u8272\u5C0F\u725B\uFF0C\u767B\u573A\u4F1A\u558A\u300C\u5988\u5988\u2014\u2014\u300D\u3002\u751F\u547D\u964D\u81F3\u4E00\u534A\u65F6\u8D34\u5730\u51B2\u950B 3 \u79D2\uFF0C\u79FB\u52A8\u901F\u5EA6\u4E3A\u5E73\u65F6\u7684 1.7 \u500D\u3002"
  },
  stinkyPenguin: {
    id: "stinkyPenguin",
    name: "\u51D1\u4F01\u9E45",
    hp: 265,
    speed: 24,
    dmg: 24,
    interval: 1.25,
    reward: 21,
    size: 88,
    desc: "\u767B\u573A\u543C\u4E00\u58F0\u300C\u5495\u5495\u560E\u560E\u300D\u3002\u8FC8\u5C0F\u788E\u6B65\u8FDB\u5165\u68CB\u76D8\u5185\u4FA7\u540E\uFF0C\u52A0\u5FEB\u811A\u6B65 2 \u79D2\u3002"
  }
};
var TERRAIN_INFO = {
  grass: { name: "\u8349\u5730", desc: "\u6B63\u5E38\u90E8\u7F72\u5B88\u536B", color: "#8ed49b" },
  water: { name: "\u6C34\u9762", desc: "\u65E0\u6CD5\u90E8\u7F72\uFF1B\u654C\u4EBA\u7ECF\u8FC7\u51CF\u901F 35%", color: "#6bc4dc" },
  ore: { name: "\u77FF\u533A", desc: "\u90E8\u7F72\u5176\u4E0A\u7ACB\u5373 +15 \u70ED\u5EA6\uFF0C\u4E4B\u540E\u6BCF 10 \u79D2 +6", color: "#c2a36b" },
  frost: { name: "\u51BB\u571F", desc: "\u654C\u4EBA\u7ECF\u8FC7\u51CF\u901F 30%", color: "#cfe8f2" },
  wire: { name: "\u7535\u7F51", desc: "\u654C\u4EBA\u505C\u7559\u65F6\u6BCF\u79D2\u53D7\u5230 18 \u70B9\u4F24\u5BB3\uFF1B\u65E0\u6CD5\u90E8\u7F72", color: "#f0cf5e" },
  rock: { name: "\u969C\u788D", desc: "\u65E0\u6CD5\u90E8\u7F72\u5B88\u536B", color: "#8c9499" },
  crate: { name: "\u53EF\u7834\u574F\u7269", desc: "\u654C\u4EBA\u4F1A\u653B\u51FB\u5B83\uFF1B\u88AB\u7834\u574F\u540E\u53D8\u6210\u8349\u5730\u5E76\u6389\u843D 20 \u70ED\u5EA6", color: "#b5804f" },
  backboard: { name: "\u7403\u573A\u5F39\u677F", desc: "\u9E21\u54E5\u7684\u7403\u5728\u9644\u8FD1\u547D\u4E2D\u540E\u53EF\u501F\u5F39\u677F\u6253\u5230\u90BB\u884C\u3002\u53EF\u4EE5\u90E8\u7F72\u5B88\u536B", color: "#ef995f" },
  springboard: { name: "\u8E66\u8E66\u57AB", desc: "\u5730\u9762\u654C\u4EBA\u8E29\u5230\u540E\u4F1A\u88AB\u5F39\u56DE\u53BB\u3002\u9AD8\u96C5\u4EBA\u58EB\u7B2C\u4E09\u51FB\u53EF\u628A\u9644\u8FD1\u7684\u654C\u4EBA\u5F39\u5230\u90BB\u884C", color: "#8ee3be" },
  waterpipe: { name: "\u6F0F\u6C34\u7BA1\u9053", desc: "\u6BCF\u9694\u4E00\u9635\u4F1A\u63D0\u524D\u84C4\u6C34\uFF0C\u968F\u540E\u628A\u7BA1\u9053\u9644\u8FD1\u7684\u654C\u4EBA\u51B2\u5230\u90BB\u884C\uFF0C\u9644\u8FD1\u5B88\u536B\u77ED\u6682\u53D8\u6162", color: "#70ccea" },
  toolbox: { name: "\u6EDA\u52A8\u5DE5\u5177\u7BB1", desc: "\u654C\u4EBA\u649E\u4E0A\u4F1A\u63A8\u7740\u5DE5\u5177\u7BB1\u6EDA\u5411\u6863\u6848\u9986\u3002\u732B\u5E08\u5085\u53EF\u4EE5\u4FEE\u590D\u5DE5\u5177\u7BB1", color: "#e2ae61" }
};
var L1_TERRAIN = {};
var L2_TERRAIN = {
  "2,4": "water",
  "2,5": "water",
  "4,1": "ore",
  "0,6": "frost",
  "0,7": "frost",
  "3,3": "rock"
};
var L3_TERRAIN = {
  "0,4": "wire",
  "4,4": "wire",
  "2,5": "crate",
  "1,6": "frost",
  "3,6": "frost",
  "0,2": "rock",
  "4,7": "rock",
  "4,6": "water",
  "0,6": "water",
  "2,2": "ore"
};
var LEVELS = [
  {
    id: 1,
    name: "\u5976\u86D9\u6765\u4E86",
    subtitle: "\u5148\u6446\u51FA\u76FE\u5728\u524D\u3001\u86D9\u5728\u540E\u7684\u9632\u7EBF\uFF0C\u518D\u4EB2\u624B\u6253\u65AD\u4E00\u6B21\u54C8\u6C14",
    startHeat: 325,
    cards: ["milkfrog", "shieldDog"],
    waves: [
      {
        name: "\u7B2C\u4E00\u8BFE \xB7 \u76FE\u5728\u524D\uFF0C\u86D9\u5728\u540E",
        at: 7,
        tip: "\u5148\u5B88\u7B2C 3 \u884C\u3002\u5976\u86D9\u653E\u5728\u5200\u76FE\u5DE6\u8FB9\uFF0C\u5B83\u4F1A\u671D\u53F3\u7B11\u3002",
        spawns: [
          { enemy: "sticker", row: 2, count: 2, gap: 4, entryCol: 6 }
        ]
      },
      {
        name: "\u7B2C\u4E8C\u8BFE \xB7 \u54C8\u5230\u4E00\u534A",
        at: 25,
        tip: "\u76EF\u4F4F\u7B2C 3 \u884C\u3002\u51FA\u73B0\u54C8\u6C14\u9884\u8B66\u65F6\uFF0C\u70B9\u5976\u86D9\u518D\u70B9\u6280\u80FD\uFF0C\u684C\u9762\u4E5F\u53EF\u6309 E\u3002",
        spawns: [
          { enemy: "hissCat", row: 2, count: 1, gap: 1, entryCol: 7 }
        ]
      },
      {
        name: "\u7B2C\u4E09\u8BFE \xB7 \u628A\u76FE\u8865\u4E0A",
        at: 49,
        tip: "\u5148\u8865\u7B2C 1 \u884C\uFF0C\u518D\u8865\u7B2C 4 \u884C\u3002\u4E24\u53EA\u5C0F\u5200\u76FE\u6A2A\u5411\u76F8\u90BB\u65F6\u53EF\u4EE5\u5408\u6210\u3002",
        spawns: [
          { enemy: "sticker", row: 0, count: 2, gap: 4 },
          { enemy: "sticker", row: 3, count: 2, gap: 4, delay: 6 },
          { enemy: "sticker", row: 2, count: 1, gap: 1, delay: 8 }
        ]
      },
      {
        name: "\u7B2C\u56DB\u6CE2 \xB7 \u6700\u540E\u4E00\u6CE2",
        at: 77,
        tip: "\u6700\u540E\u4E00\u6CE2\u5148\u6765\u7B2C 2 \u884C\uFF0C\u63A5\u7740\u662F\u7B2C 1 \u548C\u7B2C 4 \u884C\u3002\u7559\u4E9B\u70ED\u5EA6\u8865\u5200\u76FE\u3002",
        spawns: [
          { enemy: "mirrorDog", row: 1, count: 1, gap: 1 },
          { enemy: "sticker", row: 1, count: 1, gap: 1, delay: 4 },
          { enemy: "sticker", row: 0, count: 2, gap: 4, delay: 6 },
          { enemy: "sticker", row: 3, count: 2, gap: 4, delay: 11 }
        ]
      }
    ],
    terrain: L1_TERRAIN,
    legend: [],
    intro: [
      "\u521D\u59CB 325 \u70ED\u5EA6\uFF0C\u591F\u5E03\u7F6E\u4E00\u53EA\u5976\u86D9\u548C\u4E09\u53EA\u5C0F\u5200\u76FE\u3002\u6BCF 10 \u79D2\u81EA\u52A8\u83B7\u5F97 25 \u70ED\u5EA6\u3002",
      "\u5F00\u5C40\u5148\u5B88\u7B2C 3 \u884C\uFF0C\u63A8\u8350\u5976\u86D9\u7B2C 3 \u5217\uFF0C\u5C0F\u5200\u76FE\u7B2C 6 \u5217\u3002\u5176\u4ED6\u4F4D\u7F6E\u7167\u6837\u53EF\u4EE5\u90E8\u7F72\u3002"
    ]
  },
  {
    id: 2,
    name: "\u5200\u76FE\u53BB\u9493\u9C7C",
    subtitle: "\u5148\u8BA4\u4FEF\u51B2\u843D\u70B9\uFF0C\u518D\u57CB\u4F0F\u5077\u70ED\u5EA6\u7684\u98DE\u8D3C",
    startHeat: 440,
    cards: ["milkfrog", "shieldDog", "bananaCat", "bibiRab", "manbo"],
    waves: [
      {
        name: "\u7B2C\u4E00\u6761\u7EBF\u7D22 \xB7 \u7A7A\u4E2D\u98DE\u8D3C",
        at: 4,
        tip: "\u5148\u770B\u7B2C 3 \u884C\u7684\u4FEF\u51B2\u5708\u3002\u5976\u86D9\u80FD\u5BF9\u7A7A\uFF0C\u5200\u76FE\u7B49\u5B83\u843D\u5730\u518D\u6253\u3002",
        spawns: [
          { enemy: "meowl", row: 2, count: 1, gap: 1, entryCol: 8 },
          { enemy: "sticker", row: 3, count: 2, gap: 3.4, delay: 9 }
        ]
      },
      {
        name: "\u7B2C\u4E8C\u6CE2",
        at: 34,
        tip: "\u5B9E\u7EBF\u5708\u662F Meowl \u7684\u843D\u70B9\uFF0C\u865A\u7EBF\u662F\u8D77\u98DE\u8DEF\u7EBF\u3002\u5200\u76FE\u53EF\u5728\u843D\u70B9\u524D\u4E00\u683C\u57CB\u4F0F\u3002",
        spawns: [
          { enemy: "meowl", row: 1, count: 1, gap: 1 },
          { enemy: "manboBug", row: 3, count: 1, gap: 1 },
          { enemy: "sticker", row: 4, count: 2, gap: 3, delay: 4 },
          { enemy: "bananaBug", row: 0, count: 1, gap: 1, delay: 8 }
        ]
      },
      {
        name: "\u7B2C\u4E09\u6CE2",
        at: 68,
        tip: "Meowl \u53FC\u8D70\u70ED\u5EA6\u540E\uFF0C\u8D81\u5B83\u8D34\u5730\u9003\u8DD1\u65F6\u8865\u5200\u3002\u4E5F\u53EF\u7528\u672C\u6CE2\u7684\u79FB\u9632\u628A\u5200\u76FE\u8C03\u5230\u843D\u70B9\u6240\u5728\u884C\u3002",
        spawns: [
          { enemy: "meowl", row: 2, count: 1, gap: 1 },
          { enemy: "mirrorDog", row: 1, count: 1, gap: 1, delay: 2 },
          { enemy: "manboBug", row: 4, count: 1, gap: 1, delay: 3 },
          { enemy: "sticker", row: 2, count: 2, gap: 2.8, delay: 5 },
          { enemy: "rewindFrog", row: 3, count: 1, gap: 1, delay: 7 }
        ]
      },
      {
        name: "\u7B2C\u56DB\u6CE2 \xB7 \u6700\u540E\u4E00\u6CE2",
        at: 102,
        tip: "\u9493\u9C7C\u4F6C\u7684\u6700\u540E\u53CD\u6251\uFF01\u6C34\u9762\u4E0A\u6CA1\u6CD5\u653E\u5B88\u536B\uFF0C\u6CE8\u610F\u5206\u914D\u884C\u6570\u3002",
        spawns: [
          { enemy: "meowl", row: 2, count: 2, gap: 6 },
          { enemy: "mirrorDog", row: 1, count: 1, gap: 1, delay: 2 },
          { enemy: "mirrorDog", row: 3, count: 1, gap: 1, delay: 4 },
          { enemy: "bananaBug", row: 0, count: 1, gap: 1, delay: 6 },
          { enemy: "manboBug", row: 4, count: 2, gap: 5, delay: 8 }
        ]
      }
    ],
    terrain: L2_TERRAIN,
    legend: ["water", "ore", "frost", "rock"],
    intro: [
      "\u65B0\u5730\u5F62\uFF1A\u6C34\u9762\u65E0\u6CD5\u90E8\u7F72\u4E14\u4F1A\u51CF\u901F\u654C\u4EBA\uFF0C\u77FF\u533A\u90E8\u7F72\u989D\u5916\u4EA7\u51FA\u70ED\u5EA6\uFF0C\u51BB\u571F\u51CF\u901F\uFF0C\u969C\u788D\u4E0D\u53EF\u90E8\u7F72\u3002",
      "\u770B\u5230 Meowl \u7684\u843D\u70B9\u5708\u540E\uFF0C\u53EF\u5728\u843D\u70B9\u524D\u90E8\u7F72\u5200\u76FE\uFF0C\u6216\u7528\u6BCF\u6CE2\u4E00\u6B21\u7684\u79FB\u9632\u8C03\u5B88\u536B\u8FC7\u6765\u3002\u5B83\u53FC\u8D70\u70ED\u5EA6\u540E\uFF0C\u843D\u5730\u548C\u4F4E\u98DE\u65F6\u90FD\u80FD\u88AB\u8FD1\u6218\u6253\u5230\u3002"
    ]
  },
  {
    id: 3,
    boss: "bossFrog",
    name: "\u5DE8\u578B\u5976\u86D9",
    subtitle: "\u9996\u9886\u6218 \xB7 \u4E24\u9636\u6BB5\u7B11\u58F0\u653B\u51FB",
    startHeat: 525,
    cards: ["milkfrog", "shieldDog", "dragon", "bananaCat", "bibiRab", "manbo", "capybara", "tailorCat", "rooster"],
    waves: [
      {
        name: "\u5E8F\u5E55",
        at: 2,
        tip: "\u5DE8\u578B\u5976\u86D9\u9F13\u816E\u65F6\u4F1A\u9884\u8B66\u4E24\u884C\u3002\u5206\u6563\u5E03\u9635\uFF0C\u907F\u514D\u591A\u540D\u5B88\u536B\u540C\u65F6\u53D7\u4F24\u3002",
        spawns: [
          { enemy: "sticker", row: 1, count: 2, gap: 3.4 },
          { enemy: "sticker", row: 3, count: 2, gap: 3.4, delay: 2 }
        ]
      },
      {
        name: "\u7B2C\u4E8C\u6CE2",
        at: 26,
        tip: "\u5361\u76AE\u5DF4\u62C9\u6328\u6253\u84C4\u6C34\uFF0C\u732B\u5E08\u5085\u80FD\u8BFB\u6761\u6CBB\u7597\uFF0C\u9E21\u54E5\u7684\u7BEE\u7403\u4F1A\u5F39\u8DF3\u3002",
        spawns: [
          { enemy: "hissCat", row: 2, count: 1, gap: 1 },
          { enemy: "meowl", row: 1, count: 1, gap: 1, delay: 4 },
          { enemy: "sticker", row: 4, count: 2, gap: 3, delay: 6 }
        ]
      },
      {
        name: "\u7B2C\u4E09\u6CE2",
        at: 54,
        tip: "\u9996\u9886\u534A\u8840\u540E\u4F1A\u4EAE\u51FA\u4E09\u4E2A\u62CD\u6253\u6807\u8BB0\uFF0C\u53EA\u62CD\u91D1\u8272\u90A3\u4E2A\uFF01",
        spawns: [
          { enemy: "mirrorDog", row: 1, count: 1, gap: 1 },
          { enemy: "manboBug", row: 3, count: 1, gap: 1, delay: 2 },
          { enemy: "bananaBug", row: 0, count: 1, gap: 1, delay: 4 },
          { enemy: "rewindFrog", row: 4, count: 1, gap: 1, delay: 6 },
          { enemy: "sticker", row: 2, count: 2, gap: 3, delay: 8 }
        ]
      },
      {
        name: "\u51B3\u6218",
        at: 84,
        tip: "\u628A\u5CA9\u76FE\u7559\u5728\u53D7\u538B\u8DEF\u7EBF\uFF0C\u8D81\u9996\u9886\u9732\u51FA\u7834\u7EFD\u6253\u53CC\u500D\u4F24\u5BB3\u3002",
        spawns: [
          { enemy: "meowl", row: 2, count: 2, gap: 7, delay: 4 },
          { enemy: "mirrorDog", row: 3, count: 1, gap: 1, delay: 3 },
          { enemy: "hissCat", row: 1, count: 1, gap: 1, delay: 5 },
          { enemy: "sticker", row: 0, count: 2, gap: 3, delay: 7 },
          { enemy: "sticker", row: 4, count: 2, gap: 3, delay: 9 }
        ]
      }
    ],
    terrain: L3_TERRAIN,
    legend: ["wire", "crate", "frost", "water", "ore", "rock"],
    intro: [
      "\u9996\u9886\u300C\u5DE8\u578B\u5976\u86D9\u300D\u76D8\u8E1E\u53F3\u4FA7\uFF1A\u9F13\u816E 3 \u79D2\u540E\u5BF9\u9884\u8B66\u7684\u4E24\u884C\u53D1\u51FA\u7B11\u58F0\u653B\u51FB\u3002",
      "\u534A\u8840\u540E\u4F1A\u8F6E\u6362\u7838\u6CE1\u548C\u6EDA\u6CE1\u3002\u7838\u6CE1\u6253\u6807\u51FA\u7684\u683C\uFF0C\u6EDA\u6CE1\u53EA\u6253\u9884\u8B66\u884C\u6700\u524D\u9762\u7684\u5B88\u536B\u3002",
      "\u534A\u8840\u540E\u51FA\u73B0\u4E09\u4E2A\u62CD\u6253\u6807\u8BB0\uFF0C8 \u79D2\u5185\u62CD\u4E2D\u91D1\u8272\u6807\u8BB0\u53EF\u8BA9\u5B83\u9732\u51FA\u7834\u7EFD\uFF08\u4F24\u5BB3\u7FFB\u500D 6 \u79D2\uFF09\u3002"
    ]
  },
  {
    id: 4,
    name: "\u9E21\u54E5\u7684\u5348\u591C\u7403\u573A",
    subtitle: "\u628A\u654C\u7FA4\u5835\u5728\u5F39\u677F\u9644\u8FD1\uFF0C\u8BA9\u7BEE\u7403\u5F39\u8FDB\u53E6\u4E00\u884C",
    tags: ["\u7BEE\u7403\u5F39\u5C04", "\u624E\u5806\u8FDB\u573A"],
    arena: "court",
    startHeat: 500,
    cards: ["rooster", "shieldDog", "milkfrog", "bananaCat", "tailorCat", "fatDudu"],
    waves: [
      { name: "\u70ED\u8EAB\u8D5B", at: 4, tip: "\u628A\u5200\u76FE\u653E\u5728\u5F39\u677F\u683C\uFF0C\u9E21\u54E5\u653E\u5728\u540E\u65B9\u4E24\u4E09\u683C\u3002", spawns: [
        { enemy: "sticker", row: 2, count: 3, gap: 1.2 },
        { enemy: "sticker", row: 1, count: 2, gap: 1.8, delay: 2 }
      ] },
      { name: "\u53CC\u4EBA\u5305\u5939", at: 30, spawns: [
        { enemy: "mirrorDog", row: 3, count: 1, gap: 1 },
        { enemy: "sticker", row: 3, count: 3, gap: 1.2, delay: 1 },
        { enemy: "bananaBug", row: 2, count: 2, gap: 3 },
        { enemy: "sticker", row: 0, count: 2, gap: 2, delay: 6 }
      ] },
      { name: "\u62A2\u7BEE\u677F", at: 59, tip: "\u540C\u4E00\u7403\u6700\u591A\u501F\u4E00\u6B21\u5F39\u677F\u3002\u591A\u8BA9\u90BB\u884C\u654C\u4EBA\u540C\u65F6\u8FDB\u5165\u5C04\u7A0B\u3002", spawns: [
        { enemy: "rewindFrog", row: 1, count: 1, gap: 1 },
        { enemy: "sticker", row: 1, count: 3, gap: 1, delay: 1 },
        { enemy: "mirrorDog", row: 2, count: 2, gap: 5 },
        { enemy: "manboBug", row: 4, count: 2, gap: 2, delay: 5 }
      ] },
      { name: "\u7EC8\u573A\u7EDD\u6740", at: 92, spawns: [
        { enemy: "mirrorDog", row: 2, count: 2, gap: 4 },
        { enemy: "rewindFrog", row: 3, count: 2, gap: 4, delay: 1 },
        { enemy: "sticker", row: 2, count: 4, gap: 1, delay: 1.5 },
        { enemy: "bananaBug", row: 1, count: 3, gap: 2, delay: 3 }
      ] }
    ],
    terrain: { "1,6": "backboard", "2,6": "backboard", "3,6": "backboard", "0,2": "ore", "4,2": "ore" },
    legend: ["backboard", "ore"],
    intro: [
      "\u6A59\u8272\u5F39\u677F\u53EF\u90E8\u7F72\u5200\u76FE\u5835\u8DEF\u3002\u9E21\u54E5\u7684\u7403\u5728\u5F39\u677F\u9644\u8FD1\u547D\u4E2D\u540E\uFF0C\u4F1A\u7ECF\u8FC7\u5F39\u677F\u518D\u53BB\u6253\u90BB\u884C\u3002",
      "\u5148\u5B88\u4E2D\u95F4\u4E24\u6761\u6765\u88AD\u8DEF\u7EBF\uFF0C\u8FB9\u8DEF\u4F1A\u5728\u540E\u7EED\u6CE2\u6B21\u52A0\u5165\u3002"
    ],
    challenge: { name: "\u9694\u58C1\u4E5F\u5728\u6253\u7403", description: "\u901A\u5173\u65F6\u7528\u5F39\u677F\u8DE8\u884C\u547D\u4E2D\u81F3\u5C11 5 \u6B21\u3002", stat: "bankHits", target: 5, unit: "\u6B21\u5F39\u677F\u547D\u4E2D" }
  },
  {
    id: 5,
    name: "\u66FC\u6CE2\uFF0C\u6362\u7EBF\uFF01",
    subtitle: "\u6BCF\u4E03\u79D2\u4E00\u62CD\uFF0C\u8DDF\u7740\u7BAD\u5934\u622A\u4F4F\u6362\u884C\u7684\u654C\u4EBA",
    tags: ["\u8282\u62CD\u6362\u884C", "\u8FD1\u6218\u62E6\u622A"],
    arena: "rhythm",
    startHeat: 530,
    cards: ["milkfrog", "dragon", "shieldDog", "manbo", "bananaCat"],
    waves: [
      { name: "\u8D77\u62CD", at: 4, tip: "\u9752\u8272\u7BAD\u5934\u6807\u7740\u6362\u884C\u65B9\u5411\u3002\u5148\u5728\u7BAD\u5934\u7EC8\u70B9\u5E03\u7F6E\u9AD8\u96C5\u4EBA\u58EB\u3002", spawns: [
        { enemy: "sticker", row: 0, count: 2, gap: 2 },
        { enemy: "manboBug", row: 2, count: 2, gap: 2, delay: 2 }
      ] },
      { name: "\u5DE6\u53F3\u6362\u62CD", at: 29, spawns: [
        { enemy: "mirrorDog", row: 3, count: 2, gap: 4 },
        { enemy: "bananaBug", row: 4, count: 2, gap: 3 },
        { enemy: "sticker", row: 1, count: 3, gap: 2, delay: 3 }
      ] },
      { name: "\u5207\u5206\u8282\u594F", at: 58, tip: "\u6362\u7EBF\u524D\u53EF\u4EE5\u79FB\u9632\uFF0C\u628A\u5200\u76FE\u548C\u9AD8\u96C5\u4EBA\u58EB\u7559\u5728\u5BB9\u6613\u6C47\u5408\u7684\u8DEF\u7EBF\u3002", spawns: [
        { enemy: "manboBug", row: 0, count: 3, gap: 2 },
        { enemy: "rewindFrog", row: 2, count: 2, gap: 4 },
        { enemy: "hissCat", row: 4, count: 2, gap: 5, delay: 3 }
      ] },
      { name: "\u6700\u540E\u4E00\u62CD", at: 91, spawns: [
        { enemy: "mirrorDog", row: 1, count: 2, gap: 4 },
        { enemy: "manboBug", row: 3, count: 4, gap: 2 },
        { enemy: "rewindFrog", row: 4, count: 2, gap: 4, delay: 3 },
        { enemy: "sticker", row: 0, count: 3, gap: 2, delay: 5 }
      ] }
    ],
    terrain: { "1,4": "frost", "3,4": "frost", "0,2": "ore", "4,2": "ore", "2,3": "crate" },
    legend: ["frost", "ore", "crate"],
    intro: [
      "\u6BCF\u9694\u4E03\u79D2\uFF0C\u5E26\u7BAD\u5934\u7684\u5730\u9762\u654C\u4EBA\u4F1A\u5411\u76F8\u90BB\u4E00\u884C\u79FB\u52A8\u3002\u7BAD\u5934\u51FA\u73B0\u540E\uFF0C\u53BB\u5411\u5C31\u5DF2\u786E\u5B9A\u3002",
      "\u9AD8\u96C5\u4EBA\u58EB\u5728\u654C\u4EBA\u6362\u7EBF\u540E\u7684 3 \u79D2\u5185\u547D\u4E2D\uFF0C\u5C31\u7B97\u4E00\u6B21\u63A5\u62CD\u62E6\u622A\u3002\u540C\u4E00\u540D\u654C\u4EBA\u6BCF\u6B21\u6362\u7EBF\u53EA\u8BA1\u4E00\u6B21\u3002"
    ],
    challenge: { name: "\u821E\u6B65\u90FD\u63A5\u4F4F", description: "\u901A\u5173\u65F6\u7528\u9AD8\u96C5\u4EBA\u58EB\u62E6\u622A\u81F3\u5C11 4 \u6B21\u521A\u6362\u7EBF\u7684\u654C\u4EBA\u3002", stat: "switchHits", target: 4, unit: "\u6B21\u63A5\u62CD\u62E6\u622A" }
  },
  {
    id: 6,
    name: "\u5706\u5934\u8004\u800B\u534A\u591C\u67E5\u623F",
    subtitle: "\u7528\u5976\u86D9\u6253\u65AD\u4E24\u884C\u54C8\u6C14\uFF0C\u7ED9\u8FD1\u6218\u6253\u5F00\u7834\u7EFD",
    tags: ["\u9996\u9886", "\u54C8\u6C14\u6253\u65AD", "\u8FD1\u6218\u7206\u53D1"],
    boss: "bossCat",
    startHeat: 540,
    cards: ["milkfrog", "dragon", "shieldDog", "manbo", "capybara", "tailorCat"],
    waves: [
      { name: "\u95E8\u5916\u6709\u52A8\u9759", at: 4, tip: "\u5728\u9996\u9886\u9644\u8FD1\u90E8\u7F72\u9AD8\u96C5\u4EBA\u58EB\uFF0C\u5976\u86D9\u5206\u4E24\u884C\u653E\u3002", spawns: [
        { enemy: "sticker", row: 0, count: 2, gap: 3 },
        { enemy: "sticker", row: 4, count: 2, gap: 4, delay: 2 }
      ] },
      { name: "\u8D70\u5ECA\u56DE\u58F0", at: 31, spawns: [
        { enemy: "hissCat", row: 1, count: 2, gap: 5 },
        { enemy: "mirrorDog", row: 3, count: 2, gap: 5, delay: 2 },
        { enemy: "bananaBug", row: 2, count: 2, gap: 3, delay: 4 }
      ] },
      { name: "\u9192\u90FD\u9192\u4E86", at: 62, tip: "\u7EA2\u8272\u9884\u8B66\u884C\u4E0A\u7684\u5976\u86D9\u624D\u80FD\u6253\u65AD\u9996\u9886\uFF0C\u7559\u610F\u6280\u80FD\u51B7\u5374\u3002", spawns: [
        { enemy: "rewindFrog", row: 2, count: 2, gap: 5 },
        { enemy: "hissCat", row: 4, count: 2, gap: 4, delay: 1 },
        { enemy: "manboBug", row: 0, count: 2, gap: 3, delay: 4 }
      ] },
      { name: "\u6700\u540E\u4E00\u6B21\u67E5\u623F", at: 95, spawns: [
        { enemy: "mirrorDog", row: 1, count: 2, gap: 5 },
        { enemy: "hissCat", row: 3, count: 2, gap: 5 },
        { enemy: "sticker", row: 2, count: 3, gap: 2, delay: 3 },
        { enemy: "meowl", row: 4, count: 1, gap: 1, delay: 6 },
        { enemy: "niulai", row: 0, count: 1, gap: 1, delay: 9 }
      ] }
    ],
    terrain: { "0,4": "frost", "4,4": "frost", "0,1": "ore", "4,1": "ore" },
    legend: ["frost", "ore"],
    intro: [
      "\u5706\u5934\u8004\u800B\u4F1A\u63D0\u524D\u4EAE\u51FA\u4E24\u6761\u54C8\u6C14\u8DEF\u7EBF\u3002\u5728\u4EFB\u4E00\u7EA2\u8272\u9884\u8B66\u884C\u4E0A\u70B9\u5976\u86D9\u6280\u80FD\uFF0C\u5373\u53EF\u6253\u65AD\u4E24\u884C\u54C8\u6C14\u3002",
      "\u534A\u8840\u540E\u4F1A\u4EA4\u66FF\u4F7F\u51FA\u8D34\u5730\u732B\u6251\u3002\u8BA9\u8010\u6253\u7684\u5B88\u536B\u6321\u5728\u6700\u524D\u9762\uFF0C\u7B49\u5B83\u6251\u5B8C\u518D\u8FFD\u6253\u7834\u7EFD\u3002",
      "\u6253\u65AD\u540E\u6709 4 \u79D2\u53CC\u500D\u4F24\u5BB3\u3002\u8BA9\u9AD8\u96C5\u4EBA\u58EB\u548C\u5200\u76FE\u9760\u8FD1\u9996\u9886\uFF0C\u534A\u8840\u540E\u7559\u597D\u6280\u80FD\u5E94\u5BF9\u66F4\u9891\u7E41\u7684\u54C8\u6C14\u3002"
    ],
    challenge: { name: "\u4ECA\u665A\u522B\u54C8\u6C14", description: "\u901A\u5173\u65F6\u7528\u5976\u86D9\u6253\u65AD\u9996\u9886\u81F3\u5C11 2 \u6B21\u3002", stat: "hissInterrupts", target: 2, unit: "\u6B21\u54C8\u6C14\u6253\u65AD" }
  },
  {
    id: 7,
    name: "\u9AD8\u96C5\u4EBA\u58EB\u8BF7\u8D70\u8FD9\u8FB9",
    subtitle: "\u501F\u5F39\u7C27\u57AB\u6ED1\u6B65\u8C22\u5E55\uFF0C\u628A\u5BA2\u4EBA\u9001\u5F80\u9694\u58C1\u8DEF\u7EBF",
    tags: ["\u5F39\u7C27\u57AB", "\u6ED1\u6B65\u6362\u7EBF"],
    arena: "spring",
    startHeat: 595,
    fixedCards: ["dragon", "shieldDog"],
    cards: ["dragon", "shieldDog", "milkfrog", "bananaCat", "manbo"],
    selectableCards: ["milkfrog", "bananaCat", "bibiRab", "manbo", "capybara", "tailorCat", "rooster"],
    deckSize: 5,
    waves: [
      { name: "\u8BD5\u8BD5\u5F39\u529B", at: 4, tip: "\u8584\u8377\u8272\u5F39\u7C27\u57AB\u4F1A\u628A\u8E29\u4E2D\u7684\u654C\u4EBA\u5F39\u56DE\u53BB\u3002\u9AD8\u96C5\u4EBA\u58EB\u7B2C\u4E09\u51FB\u80FD\u628A\u654C\u4EBA\u9001\u5F80\u90BB\u884C\u3002", spawns: [
        { enemy: "sticker", row: 1, count: 3, gap: 1.7 },
        { enemy: "sticker", row: 3, count: 3, gap: 1.7, delay: 1 }
      ] },
      { name: "\u5F39\u5230\u9694\u58C1", at: 32, spawns: [
        { enemy: "bananaBug", row: 2, count: 2, gap: 3 },
        { enemy: "mirrorDog", row: 1, count: 1, gap: 1, delay: 2 },
        { enemy: "sticker", row: 0, count: 3, gap: 1.8, delay: 4 }
      ] },
      { name: "\u53CD\u5F39\u518D\u53CD\u5F39", at: 62, tip: "\u9AD8\u96C5\u4EBA\u58EB\u7B2C\u4E09\u51FB\u80FD\u540C\u65F6\u626B\u5230\u6210\u56E2\u654C\u4EBA\u3002\u5728\u5F39\u7C27\u57AB\u9644\u8FD1\uFF0C\u8BB0\u5F97\u8BA9\u90BB\u884C\u7684\u5B88\u536B\u63A5\u5E94\u3002", spawns: [
        { enemy: "rewindFrog", row: 3, count: 2, gap: 4 },
        { enemy: "sticker", row: 3, count: 3, gap: 2, delay: 1 },
        { enemy: "hissCat", row: 0, count: 2, gap: 4, delay: 3 }
      ] },
      { name: "\u5F39\u529B\u6781\u9650", at: 103, spawns: [
        { enemy: "mirrorDog", row: 2, count: 2, gap: 4 },
        { enemy: "sticker", row: 1, count: 4, gap: 1.2 },
        { enemy: "manboBug", row: 4, count: 3, gap: 2, delay: 2 },
        { enemy: "rewindFrog", row: 0, count: 1, gap: 1, delay: 5 }
      ] }
    ],
    terrain: { "1,4": "springboard", "2,5": "springboard", "3,4": "springboard", "0,2": "ore", "4,2": "ore" },
    legend: ["springboard", "ore"],
    intro: [
      "\u654C\u4EBA\u8E29\u4E2D\u5F39\u7C27\u57AB\u4F1A\u88AB\u5411\u53F3\u5F39\u56DE\u5E76\u7729\u6655\u3002\u300C\u4F18\u96C5\u8C22\u5E55\u300D\u547D\u4E2D\u5F39\u7C27\u57AB\u9644\u8FD1\u7684\u654C\u4EBA\u65F6\uFF0C\u53EF\u4EE5\u628A\u5B83\u4EEC\u9001\u5F80\u90BB\u884C\u3002",
      "\u9AD8\u96C5\u4EBA\u58EB\u5B88\u4F4F\u5F39\u7C27\u57AB\u843D\u70B9\uFF0C\u5200\u76FE\u53BB\u90BB\u884C\u63A5\u5E94\u3002"
    ],
    challenge: { name: "\u5F39\u98DE\u5168\u573A", description: "\u901A\u5173\u65F6\u7D2F\u8BA1\u5F39\u98DE\u81F3\u5C11 8 \u53EA\u654C\u4EBA\u3002", stat: "springBounces", target: 8, unit: "\u6B21\u5F39\u98DE" }
  },
  {
    id: 8,
    name: "\u9999\u8549\u732B\u7684\u773C\u6CEA\u653B\u52BF",
    subtitle: "\u70B9\u51FB\u4E2D\u592E\u6C34\u7BA1\u63D0\u524D\u653E\u6C34\uFF0C\u628A\u654C\u4EBA\u51B2\u8FDB\u5976\u86D9\u7684\u653B\u51FB\u7EBF",
    tags: ["\u6C34\u7BA1\u51B2\u6D41", "\u65F6\u673A\u5E03\u9632"],
    arena: "pipe",
    startHeat: 600,
    fixedCards: ["bananaCat", "milkfrog"],
    cards: ["bananaCat", "milkfrog", "shieldDog", "manbo", "tailorCat"],
    selectableCards: ["shieldDog", "dragon", "bibiRab", "manbo", "capybara", "tailorCat", "rooster"],
    deckSize: 5,
    waves: [
      { name: "\u8BD5\u6C34 \xB7 \u653E\u4E00\u53EA\u770B\u770B", at: 4, tip: "\u7B49\u654C\u4EBA\u8D70\u4E0A\u84DD\u8272\u6C34\u7BA1\uFF0C\u7A7A\u624B\u70B9\u51FB\u7BA1\u9762\u63D0\u524D\u653E\u6C34\u3002\u90BB\u884C\u6446\u5976\u86D9\u63A5\u4F4F\u5B83\u3002", spawns: [
        { enemy: "sticker", row: 2, count: 5, gap: 2.8, entryCol: 7 },
        { enemy: "bananaBug", row: 1, count: 2, gap: 4, delay: 14 }
      ] },
      { name: "\u6DCB\u6210\u843D\u6C64\u9E21", at: 33, spawns: [
        { enemy: "sticker", row: 2, count: 3, gap: 3.5 },
        { enemy: "mirrorDog", row: 0, count: 2, gap: 4, delay: 2 },
        { enemy: "sticker", row: 3, count: 3, gap: 3, delay: 8 }
      ] },
      { name: "\u501F\u6C34\u51B2\u7EBF", at: 72, tip: "\u51B2\u6C34\u4E5F\u4F1A\u6DCB\u6E7F\u6C34\u7BA1\u65C1\u7684\u5B88\u536B\uFF0C\u8BA9\u4ED6\u4EEC\u77ED\u6682\u6162\u4E0B\u6765\u3002", spawns: [
        { enemy: "rewindFrog", row: 2, count: 2, gap: 5 },
        { enemy: "bananaBug", row: 2, count: 2, gap: 4, delay: 2 },
        { enemy: "hissCat", row: 0, count: 2, gap: 4, delay: 5 }
      ] },
      { name: "\u6C34\u9F99\u5934\u5168\u5F00", at: 97, spawns: [
        { enemy: "mirrorDog", row: 2, count: 2, gap: 5 },
        { enemy: "sticker", row: 1, count: 4, gap: 1.5 },
        { enemy: "meowl", row: 3, count: 2, gap: 8, delay: 5 }
      ] }
    ],
    terrain: { "2,2": "waterpipe", "2,3": "waterpipe", "2,4": "waterpipe", "2,5": "waterpipe", "2,6": "waterpipe", "0,1": "ore", "4,1": "ore" },
    legend: ["waterpipe", "ore"],
    intro: [
      "\u4E2D\u592E\u6C34\u7BA1\u7EA6\u6BCF 16 \u79D2\u81EA\u52A8\u51B2\u6C34\u3002\u7BA1\u4E0A\u6709\u654C\u4EBA\u65F6\uFF0C\u7A7A\u624B\u70B9\u51FB\u84DD\u8272\u7BA1\u9762\u53EF\u63D0\u524D\u653E\u6C34\uFF0C\u968F\u540E\u91CD\u65B0\u8BA1\u65F6\u3002",
      "\u6C34\u6D41\u4F1A\u628A\u7BA1\u9053\u9644\u8FD1\u7684\u654C\u4EBA\u51B2\u5230\u76F8\u90BB\u884C\u3002\u5229\u7528\u6C34\u6D41\u6C47\u7EBF\uFF0C\u8BA9\u5976\u86D9\u5728\u540E\u65B9\u9010\u4E2A\u51FB\u7834\u3002"
    ],
    challenge: { name: "\u4E00\u51B2\u51B2\u4E00\u6392", description: "\u901A\u5173\u65F6\u7528\u6C34\u6D41\u628A\u81F3\u5C11 5 \u53EA\u654C\u4EBA\u51B2\u8FDB\u5976\u86D9\u7684\u653B\u51FB\u884C\u3002", stat: "pipeHits", target: 5, unit: "\u6B21\u6C34\u6D41\u547D\u4E2D" }
  },
  {
    id: 9,
    name: "\u732B\u5E08\u5085\u8D76\u5DE5\u4E2D",
    subtitle: "\u5148\u6551\u4E00\u53EA\u7834\u5DE5\u5177\u7BB1\uFF0C\u518D\u9760\u7EF4\u4FEE\u9876\u4F4F\u52A0\u6025\u8BA2\u5355",
    tags: ["\u5DE5\u5177\u7BB1\u6EDA\u52A8", "\u732B\u5E08\u5085\u7EF4\u4FEE"],
    arena: "toolbox",
    startHeat: 540,
    fixedCards: ["tailorCat", "shieldDog"],
    cards: ["tailorCat", "shieldDog", "rooster", "milkfrog", "bananaCat"],
    selectableCards: ["milkfrog", "dragon", "bananaCat", "bibiRab", "manbo", "capybara", "rooster"],
    deckSize: 5,
    waves: [
      { name: "\u62A2\u4FEE \xB7 \u4E2D\u8DEF\u6F0F\u6CB9", at: 5, tip: "\u4E2D\u8DEF\u5DE5\u5177\u7BB1\u5DF2\u635F\u574F\u3002\u5728\u5B83\u65C1\u8FB9\u653E\u732B\u5E08\u5085\uFF0C\u7B49\u4FEE\u597D\u518D\u63A5\u51B2\u6765\u7684\u654C\u4EBA\u3002", spawns: [
        { enemy: "sticker", row: 2, count: 3, gap: 3, entryCol: 7 },
        { enemy: "sticker", row: 1, count: 3, gap: 3, delay: 10 },
        { enemy: "sticker", row: 3, count: 2, gap: 3, delay: 13 }
      ] },
      { name: "\u52A0\u6025\u8BA2\u5355", at: 34, spawns: [
        { enemy: "mirrorDog", row: 2, count: 2, gap: 5 },
        { enemy: "rewindFrog", row: 1, count: 2, gap: 4, delay: 2 },
        { enemy: "bananaBug", row: 3, count: 2, gap: 4, delay: 4 }
      ] },
      { name: "\u5DE5\u5177\u7BB1\u5FEB\u6CA1\u8840\u4E86", at: 65, tip: "\u628A\u732B\u5E08\u5085\u653E\u5728\u5DE5\u5177\u7BB1\u4E24\u683C\u5185\uFF0C\u5B83\u4F1A\u4F18\u5148\u4FEE\u597D\u5DE5\u5177\u7BB1\uFF0C\u518D\u6CBB\u7597\u5B88\u536B\u3002", spawns: [
        { enemy: "manboBug", row: 2, count: 3, gap: 3 },
        { enemy: "sticker", row: 0, count: 3, gap: 2 },
        { enemy: "hissCat", row: 4, count: 2, gap: 4, delay: 3 }
      ] },
      { name: "\u4ECA\u65E5\u6700\u540E\u4E00\u5355", at: 98, spawns: [
        { enemy: "mirrorDog", row: 2, count: 2, gap: 5 },
        { enemy: "rewindFrog", row: 3, count: 2, gap: 4 },
        { enemy: "sticker", row: 1, count: 4, gap: 1.4, delay: 2 },
        { enemy: "sticker", row: 2, count: 2, gap: 2.5, delay: 5 }
      ] }
    ],
    terrain: { "1,6": "toolbox", "3,6": "toolbox", "2,5": "toolbox", "0,1": "ore", "4,1": "ore" },
    legend: ["toolbox", "ore"],
    intro: [
      "\u4E2D\u592E\u5DE5\u5177\u7BB1\u5F00\u5C40\u53EA\u6709\u4E00\u534A\u8010\u4E45\u3002\u5DE5\u5177\u7BB1\u88AB\u649E\u65F6\u4F1A\u5411\u6863\u6848\u9986\u6EDA\u52A8\uFF0C\u4E5F\u4F1A\u9707\u9000\u654C\u4EBA\u3002",
      "\u732B\u5E08\u5085\u4F1A\u5148\u4FEE\u9644\u8FD1\u635F\u574F\u7684\u5DE5\u5177\u7BB1\uFF0C\u518D\u4FEE\u590D\u5B88\u536B\u3002\u9E21\u54E5\u7684\u7403\u53EF\u4EE5\u9694\u7740\u5DE5\u5177\u7BB1\u653B\u51FB\u3002"
    ],
    challenge: { name: "\u7BB1\u5B50\u7ACB\u5927\u529F", description: "\u901A\u5173\u65F6\u8BA9\u5DE5\u5177\u7BB1\u7D2F\u8BA1\u6321\u4F4F\u654C\u4EBA\u81F3\u5C11 10 \u79D2\u3002", stat: "toolboxBlocks", target: 10, unit: "\u79D2\u963B\u6321\u65F6\u95F4" }
  },
  {
    id: 10,
    name: "\u5168\u573A\u90FD\u5728\u66FC\u6CE2",
    subtitle: "\u542C\u8282\u62CD\u5E03\u9635\uFF0C\u8BA9\u66FC\u6CE2\u5E26\u7740\u5168\u961F\u4E00\u8D77\u5FEB\u653B",
    tags: ["\u5168\u961F\u5FEB\u653B", "\u8282\u62CD\u914D\u5408"],
    arena: "ensemble",
    startHeat: 675,
    fixedCards: ["manbo"],
    cards: ["manbo", "milkfrog", "dragon", "shieldDog", "rooster", "bananaCat"],
    selectableCards: ["milkfrog", "dragon", "shieldDog", "bananaCat", "bibiRab", "capybara", "tailorCat", "rooster"],
    deckSize: 6,
    waves: [
      { name: "\u56DB\u56DB\u62CD", at: 4, tip: "\u6BCF\u516D\u79D2\u4E00\u4E2A\u5F3A\u62CD\u3002\u5F3A\u62CD\u65F6\u66FC\u6CE2\u4F1A\u7ED9\u9644\u8FD1\u5B88\u536B\u52A0\u901F\uFF0C\u6512\u6EE1\u4E09\u4EBA\u5C31\u89E6\u53D1\u5168\u961F\u5FEB\u653B\u3002", spawns: [
        { enemy: "sticker", row: 1, count: 3, gap: 2 },
        { enemy: "sticker", row: 3, count: 3, gap: 2, delay: 2 }
      ] },
      { name: "\u526F\u6B4C\u6765\u4E86", at: 33, spawns: [
        { enemy: "manboBug", row: 2, count: 3, gap: 3 },
        { enemy: "mirrorDog", row: 0, count: 2, gap: 5, delay: 3 },
        { enemy: "bananaBug", row: 4, count: 2, gap: 4, delay: 5 }
      ] },
      { name: "\u5168\u573A\u5408\u5531", at: 64, battleItems: true, tip: "\u66FC\u6CE2\u9644\u8FD1\u7684\u5B88\u536B\u8D8A\u591A\uFF0C\u5F3A\u62CD\u65F6\u89E6\u53D1\u5168\u961F\u5FEB\u653B\u8D8A\u5BB9\u6613\u3002", spawns: [
        { enemy: "rewindFrog", row: 1, count: 2, gap: 5 },
        { enemy: "hissCat", row: 3, count: 1, gap: 5 },
        { enemy: "stinkyPenguin", row: 3, count: 1, gap: 1, delay: 5 },
        { enemy: "meowl", row: 1, count: 1, gap: 1, delay: 7 }
      ] },
      { name: "\u8FD4\u573A\u5B89\u53EF", at: 106, battleItems: true, spawns: [
        { enemy: "mirrorDog", row: 2, count: 2, gap: 4 },
        { enemy: "manboBug", row: 0, count: 3, gap: 2 },
        { enemy: "sticker", row: 4, count: 5, gap: 1.5, delay: 2 },
        { enemy: "rewindFrog", row: 1, count: 3, gap: 4, delay: 4 }
      ] }
    ],
    terrain: { "0,2": "ore", "4,2": "ore" },
    legend: ["ore"],
    intro: [
      "\u6BCF\u9694\u516D\u79D2\u4E00\u4E2A\u5F3A\u62CD\uFF0C\u66FC\u6CE2\u4F1A\u8BA9\u76F8\u90BB\u4E00\u683C\u5185\u7684\u5B88\u536B\u52A0\u901F\u3002",
      "\u4E00\u6B21\u5F3A\u62CD\u81F3\u5C11\u52A0\u901F\u4E09\u540D\u5B88\u536B\u65F6\uFF0C\u5168\u961F\u83B7\u5F97\u4E00\u6BB5\u66F4\u5F3A\u7684\u77ED\u65F6\u5FEB\u653B\u3002\u628A\u9635\u5BB9\u56F4\u7740\u66FC\u6CE2\u6446\u5F00\u3002",
      "\u540E\u4E24\u6CE2\u666E\u901A\u5730\u9762\u654C\u4EBA\u53EF\u80FD\u6389\u843D\u6218\u573A\u9053\u5177\u3002\u53EA\u6709\u7ECF\u8FC7\u7684\u666E\u901A\u5730\u9762\u654C\u4EBA\u80FD\u62FE\u53D6\uFF0C\u6BCF\u6CE2\u6700\u591A\u6389\u843D\u4E24\u4EF6\u3002"
    ],
    challenge: { name: "\u5168\u573A\u4E00\u8D77\u5FEB\u653B", description: "\u901A\u5173\u65F6\u89E6\u53D1\u81F3\u5C11 3 \u6B21\u66FC\u6CE2\u5168\u961F\u5FEB\u653B\u3002", stat: "musicBursts", target: 3, unit: "\u6B21\u5168\u961F\u5FEB\u653B" }
  },
  ...ENCORE_LEVELS
];
var CAMPAIGN_ORDER = [1, 2, 4, 7, 8, 5, 9, 10, 3, 6, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
function campaignBosses(level) {
  return level.boss ? [level.boss] : level.waves.flatMap((wave2) => wave2.boss ? [wave2.boss] : []);
}

// src/game/endless.ts
var ENDLESS_LEVEL = {
  id: 1001,
  name: "\u6863\u6848\u9986\u901A\u5BB5\u73ED",
  subtitle: "\u642D\u597D\u9632\u7EBF\uFF0C\u770B\u770B\u6863\u6848\u9986\u80FD\u6491\u5230\u7B2C\u51E0\u6CE2",
  startHeat: 500,
  cards: ["milkfrog", "shieldDog", "manbo", "capybara", "tailorCat", "dragon"],
  selectableCards: Object.values(UNIT_DEFS).filter((unit) => !unit.merged).map((unit) => unit.id),
  deckSize: 6,
  waves: [],
  terrain: {
    "0,2": "ore",
    "2,1": "ore",
    "4,2": "ore",
    "1,5": "frost",
    "3,5": "frost",
    "1,7": "backboard",
    "3,7": "backboard",
    "2,7": "waterpipe",
    "2,8": "waterpipe",
    "0,6": "springboard",
    "4,6": "springboard",
    "4,7": "toolbox"
  },
  legend: ["ore", "frost", "backboard", "waterpipe", "springboard", "toolbox"],
  intro: [
    "\u4EFB\u9009 6 \u540D\u5B88\u536B\u3002\u6BCF\u6CE2\u6E05\u573A\u540E\u6709\u77ED\u6682\u8865\u9632\u65F6\u95F4\uFF0C\u4E5F\u53EF\u63D0\u524D\u5F00\u6CE2\u3002",
    "\u6BCF 5 \u6CE2\u4F1A\u9047\u5230\u4E00\u4F4D\u9996\u9886\u3002\u7B2C\u4E94\u6CE2\u8D77\u4F1A\u6709\u9519\u5CF0\u652F\u63F4\uFF0C\u540E\u7EED\u8FD8\u6709\u7A7A\u5730\u6DF7\u7F16\u3002\u5148\u770B\u9884\u8B66\u518D\u8865\u9632\u3002",
    "\u6682\u505C\u9000\u51FA\u65F6\u53EF\u4EE5\u4FDD\u5B58\u5F53\u524D\u6CE2\u3001\u9635\u5BB9\u548C\u70ED\u5EA6\uFF0C\u4E0B\u6B21\u4ECE\u65E0\u5C3D\u5165\u53E3\u7EE7\u7EED\u3002",
    `\u5730\u9762\u602A\u7269\u53EF\u80FD\u6389\u843D\u6218\u573A\u9053\u5177\uFF0C\u6BCF\u6CE2\u6700\u591A ${ITEM_DROP_RULES.endless.limit} \u4EF6\u3002\u5176\u4ED6\u5730\u9762\u602A\u7269\u53EF\u4EE5\u62FE\u53D6\u3002`,
    "\u7B2C\u4E03\u6CE2\u8D77\u8F6E\u6362\u4E3B\u7EBF\u4E3B\u9898\u3002\u6309\u6CE2\u6B21\u63D0\u793A\u5229\u7528\u7BEE\u677F\u3001\u6C34\u7BA1\u3001\u5F39\u677F\u6216\u8282\u62CD\u3002",
    "\u6700\u9AD8\u5B8C\u6574\u6E05\u573A\u6CE2\u6570\u5B9E\u65F6\u4FDD\u5B58\u3002\u4E00\u53EA\u654C\u4EBA\u95EF\u5165\u6863\u6848\u9986\u5373\u5931\u8D25\uFF0C\u53EF\u7528\u539F\u5361\u7EC4\u91CD\u65B0\u6311\u6218\u3002"
  ]
};
function endlessTheme(number) {
  return number >= 7 ? ENCORE_LEVELS[(number - 7) % ENCORE_LEVELS.length] : void 0;
}
function createEndlessWave(number, at) {
  const boss = number % 5 === 0 ? number % 10 === 0 ? "bossCat" : "bossFrog" : void 0;
  const lanes = Math.min(5, 1 + Math.ceil(number / 2));
  const waves = Math.min(9, 2 + Math.floor(number / 3));
  const types = ["sticker", "hissCat", "bananaBug", "rewindFrog", "mirrorDog", "manboBug", "meowl", "niulai", "stinkyPenguin"];
  const usable = Math.min(types.length, 1 + Math.floor(number / 2));
  const spawns = Array.from({ length: lanes }, (_, i) => {
    const row = (number * 2 + i * 2) % 5;
    const enemy2 = types[(number + i * 3) % usable];
    return { enemy: enemy2, row, count: boss ? Math.max(1, waves - 2) : waves, gap: Math.max(1.1, 2.9 - number * 0.08), delay: i * 0.92 };
  });
  if (number >= 3 && !spawns.some((s) => s.enemy === "meowl") && number % 3 === 0) {
    spawns.push({ enemy: "meowl", row: (number + 1) % 5, count: Math.min(4, 1 + Math.floor(number / 9)), gap: 2.9, delay: 3.7 });
  }
  if (number >= 5) {
    const row = (number * 3 + 1) % 5;
    spawns.push({
      enemy: number >= 11 ? "mirrorDog" : "sticker",
      row,
      count: boss ? 1 : Math.min(3, 1 + Math.floor(number / 9)),
      gap: 2.6,
      delay: boss ? 10.5 : 7.5
    });
    if (number >= 8 && !boss && !spawns.some((spawn) => spawn.enemy === "meowl")) {
      spawns.push({ enemy: "meowl", row: (row + 2) % 5, count: number >= 18 ? 2 : 1, gap: 4.2, delay: 9.5 });
    }
  }
  const theme = endlessTheme(number);
  if (theme) {
    const featured = theme.waves.at(-1).spawns;
    const spawn = featured[(number - 7) % featured.length];
    spawns.push({
      ...spawn,
      count: boss ? 1 : Math.min(number >= 15 ? 3 : 2, spawn.count),
      delay: boss ? 12 : 8,
      gap: Math.max(2.5, spawn.gap),
      entryCol: void 0
    });
  }
  const arena = theme?.arena ?? (theme?.id === 13 ? "rhythm" : theme?.id === 17 ? "spring" : theme?.id === 19 ? "toolbox" : theme?.id === 20 ? "ensemble" : void 0);
  const arenaTip = arena ? {
    court: "\u7BEE\u7403\u649E\u5230\u8FB9\u8DEF\u7BEE\u677F\u540E\u53EF\u4EE5\u501F\u677F\u6253\u8FDB\u90BB\u884C\u3002",
    pipe: "\u4E2D\u592E\u6C34\u7BA1\u8FDB\u5165\u51B2\u6C34\u8F6E\u6362\u3002\u654C\u4EBA\u7AD9\u5728\u7BA1\u9762\u4E14\u51B7\u5374\u5C31\u7EEA\u65F6\uFF0C\u53EF\u63D0\u524D\u653E\u6C34\u3002",
    rhythm: "\u7559\u610F\u5373\u5C06\u6362\u884C\u7684\u7BAD\u5934\uFF0C\u522B\u628A\u706B\u529B\u653E\u5728\u4E00\u6761\u8DEF\u4E0A\u3002",
    spring: "\u5916\u4FA7\u5F39\u677F\u4F1A\u628A\u5730\u9762\u654C\u4EBA\u5F39\u56DE\u53BB\u3002",
    toolbox: "\u732B\u5E08\u5085\u53EF\u4EE5\u4FEE\u7406\u8FB9\u8DEF\u7684\u5DE5\u5177\u7BB1\u3002",
    ensemble: "\u66FC\u6CE2\u9644\u8FD1\u591A\u653E\u51E0\u540D\u5B88\u536B\uFF0C\u5F3A\u62CD\u65F6\u80FD\u89E6\u53D1\u5168\u961F\u5FEB\u653B\u3002"
  }[arena] : void 0;
  const demo = theme?.waves.find((wave2) => wave2.demoItem !== void 0);
  const demoRow = spawns.find((spawn) => spawn.enemy !== "meowl")?.row;
  return {
    arena,
    theme: theme?.name,
    demoItem: demo?.demoItem,
    demoRow,
    name: `\u65E0\u5C3D\u7B2C ${number} \u6CE2${boss ? " \xB7 \u9996\u9886" : ""}${theme ? ` \xB7 ${theme.name}` : ""}`,
    at,
    spawns,
    boss,
    tip: [arenaTip ?? theme?.intro[0], boss ? "\u9996\u9886\u6CE2\u6709\u9519\u5CF0\u652F\u63F4\u3002\u7559\u4E00\u6B21\u79FB\u9632\u3002" : ""].filter(Boolean).join(" ") || void 0
  };
}

// src/game/types.ts
var COLS = 9;
var ROWS = 5;
var CELL = 100;
var BOARD_X = 180;
var BOARD_Y = 44;

// src/game/game.ts
var cellCX = (col) => BOARD_X + col * CELL + CELL / 2;
var rowCY = (row) => BOARD_Y + row * CELL + CELL / 2;
var FROG_LINES = [
  { label: "\u6A2A\u5411", dr: 0, dc: 1 },
  { label: "\u7EB5\u5411", dr: 1, dc: 0 },
  { label: "\u53F3\u4E0B\u659C\u7EBF", dr: 1, dc: 1 },
  { label: "\u5DE6\u4E0B\u659C\u7EBF", dr: 1, dc: -1 }
];
var SPAWN_X = BOARD_X + COLS * CELL + 46;
var HIT_COLORS = {
  soft: "#baffd3",
  metal: "#aee4f3",
  body: "#ffd18b",
  ball: "#ffbd76",
  water: "#8deaff",
  beat: "#e2b5ff",
  holy: "#ffe59e",
  rift: "#f7a2db",
  enemy: "#ffa590"
};
var Game = class {
  constructor(sfx) {
    this.sfx = sfx;
    this.onEvent = () => {
    };
  }
  sfx;
  state = "menu";
  levelId = 1;
  level = null;
  cells = [];
  units = [];
  enemies = [];
  pickups = [];
  peels = [];
  effects = [];
  defeatPoses = /* @__PURE__ */ new WeakMap();
  markers = [];
  balls = [];
  heat = 0;
  breach;
  time = 0;
  waveIdx = -1;
  endlessCompleted = 0;
  endlessNext = null;
  bossArrivedAt = -Infinity;
  finalWaveAt = -Infinity;
  spawnQueue = [];
  cardCds = {};
  cardSelected = null;
  selectedUnitId = null;
  moving = false;
  frogPreview = null;
  moveAvailable = true;
  speed = 1;
  shake = 0;
  reduceFlash = false;
  hoverRow = -1;
  hoverCol = -1;
  kills = 0;
  merges = 0;
  feats = {};
  heatEarned = 0;
  meowlKnockdowns = 0;
  meowlRecoveredHeat = 0;
  challengeStats = {
    bankHits: 0,
    switchHits: 0,
    hissInterrupts: 0,
    springBounces: 0,
    pipeHits: 0,
    toolboxBlocks: 0,
    musicBursts: 0
  };
  nextRhythmBeat = RHYTHM_INTERVAL;
  nextPipePulse = PIPE_INTERVAL;
  firstRepairNoted = false;
  nextMusicBeat = ENSEMBLE_INTERVAL;
  boss = null;
  bossSeen = false;
  allWavesStarted = false;
  ended = false;
  endTimer = 0;
  winPending = false;
  heatTick = 0;
  uid = 1;
  itemDropsThisWave = 0;
  hitTargets = /* @__PURE__ */ new WeakMap();
  tips = [];
  onEvent;
  addShake(n) {
    if (!this.reduceFlash) this.shake = Math.max(this.shake, n);
  }
  emit(e) {
    this.onEvent(e);
  }
  toast(text, kind = "info") {
    this.emit({ type: "toast", text, kind });
  }
  // ---------- 关卡生命周期 ----------
  startLevel(id, cards2) {
    const lv = id === ENDLESS_LEVEL.id ? ENDLESS_LEVEL : LEVELS.find((l) => l.id === id) ?? LEVELS[0];
    this.levelId = lv.id;
    const eligible = /* @__PURE__ */ new Set([...lv.cards, ...lv.selectableCards ?? []]);
    const fixed = lv.fixedCards ?? [];
    const deck = cards2?.filter((card, index) => eligible.has(card) && !fixed.includes(card) && cards2.indexOf(card) === index);
    const defaults = lv.cards.filter((card) => !fixed.includes(card));
    const chosenPool = deck && id === ENDLESS_LEVEL.id ? [.../* @__PURE__ */ new Set([...deck, ...defaults])] : deck ?? defaults;
    const chosen = [...fixed, ...chosenPool];
    this.level = { ...lv, cards: chosen.slice(0, lv.deckSize ?? chosen.length) };
    this.cells = [];
    for (let r = 0; r < ROWS; r++) {
      const row = [];
      for (let c = 0; c < COLS; c++) {
        const t = lv.terrain[`${r},${c}`] ?? "grass";
        row.push({ terrain: t, crateHp: t === "crate" ? 360 : t === "toolbox" ? TOOLBOX_MAX_HP : 0 });
      }
      this.cells.push(row);
    }
    this.units = [];
    this.enemies = [];
    this.pickups = [];
    this.peels = [];
    this.effects = [];
    this.markers = [];
    this.balls = [];
    this.spawnQueue = [];
    this.heat = lv.startHeat;
    this.breach = void 0;
    this.time = 0;
    this.waveIdx = -1;
    this.itemDropsThisWave = 0;
    this.endlessCompleted = 0;
    this.endlessNext = this.isEndless ? createEndlessWave(1, 8) : null;
    this.bossArrivedAt = -Infinity;
    this.finalWaveAt = -Infinity;
    this.moving = false;
    this.frogPreview = null;
    this.moveAvailable = true;
    this.cardCds = {};
    for (const c of this.level.cards) this.cardCds[c] = 0;
    this.cardSelected = null;
    this.selectedUnitId = null;
    this.kills = 0;
    this.merges = 0;
    this.feats = {};
    this.heatEarned = 0;
    this.meowlKnockdowns = 0;
    this.meowlRecoveredHeat = 0;
    this.challengeStats = { bankHits: 0, switchHits: 0, hissInterrupts: 0, springBounces: 0, pipeHits: 0, toolboxBlocks: 0, musicBursts: 0 };
    this.nextRhythmBeat = RHYTHM_INTERVAL;
    this.nextPipePulse = PIPE_INTERVAL;
    this.firstRepairNoted = false;
    if (lv.arena === "toolbox") this.cells[2][5].crateHp = TOOLBOX_MAX_HP * 0.5;
    this.nextMusicBeat = ENSEMBLE_INTERVAL;
    this.boss = null;
    this.bossSeen = false;
    this.allWavesStarted = false;
    this.ended = false;
    this.endTimer = 0;
    this.winPending = false;
    this.heatTick = 0;
    this.shake = 0;
    this.uid = 1;
    this.speed = 1;
    this.tips = [];
    this.state = "playing";
    this.emit({ type: "state" });
    if (lv.boss) this.spawnBoss(lv.boss);
    if (lv.id === 1) this.toast("\u5148\u5B88\u7B2C 3 \u884C\uFF1A\u5976\u86D9\u5728\u5DE6\uFF0C\u5C0F\u5200\u76FE\u5728\u53F3\u3002", "info");
  }
  get selectedUnit() {
    return this.units.find((u) => u.id === this.selectedUnitId) ?? null;
  }
  setState(s) {
    this.state = s;
    this.emit({ type: "state" });
  }
  togglePause() {
    if (this.ended) return;
    if (this.state === "playing") this.setState("paused");
    else if (this.state === "paused") this.setState("playing");
  }
  restart() {
    this.startLevel(this.levelId, this.level?.cards);
  }
  createEndlessCheckpoint() {
    if (!this.isEndless || !this.level || this.state !== "paused" || this.ended) return null;
    return structuredClone({
      version: 1,
      cards: this.level.cards,
      nextAt: this.endlessNext?.at ?? null,
      uid: this.uid,
      itemDropsThisWave: this.itemDropsThisWave,
      arenaClock: { rhythm: this.nextRhythmBeat, pipe: this.nextPipePulse, music: this.nextMusicBeat },
      meowlKnockdowns: this.meowlKnockdowns,
      meowlRecoveredHeat: this.meowlRecoveredHeat,
      challengeStats: this.challengeStats,
      feats: this.feats,
      tips: this.tips,
      battle: {
        time: this.time,
        waveIdx: this.waveIdx,
        endlessCompleted: this.endlessCompleted,
        heat: this.heat,
        heatTick: this.heatTick,
        heatEarned: this.heatEarned,
        cardCds: this.cardCds,
        kills: this.kills,
        merges: this.merges,
        moveAvailable: this.moveAvailable,
        speed: this.speed,
        cells: this.cells,
        units: this.units,
        enemies: this.enemies,
        spawnQueue: this.spawnQueue,
        pickups: this.pickups,
        peels: this.peels,
        balls: this.balls,
        markers: this.markers,
        bossSeen: this.bossSeen
      }
    });
  }
  restoreEndlessCheckpoint(checkpoint) {
    const { battle, nextAt, uid, meowlKnockdowns, meowlRecoveredHeat, challengeStats, feats, tips } = structuredClone(checkpoint);
    this.startLevel(ENDLESS_LEVEL.id, checkpoint.cards);
    const {
      time,
      waveIdx,
      endlessCompleted,
      heat,
      heatTick,
      heatEarned,
      cardCds,
      kills,
      merges,
      moveAvailable,
      speed,
      cells,
      units,
      enemies,
      spawnQueue,
      pickups,
      peels,
      balls,
      markers,
      bossSeen
    } = battle;
    Object.assign(this, {
      time,
      waveIdx,
      endlessCompleted,
      heat,
      heatTick,
      heatEarned,
      cardCds,
      kills,
      merges,
      moveAvailable,
      speed,
      cells,
      units,
      enemies,
      spawnQueue,
      pickups,
      peels,
      balls,
      markers,
      bossSeen
    });
    this.endlessNext = nextAt === null ? null : createEndlessWave(endlessCompleted + 1, nextAt);
    this.boss = this.enemies.find((enemy2) => enemy2.isBoss) ?? null;
    this.uid = uid;
    if (!checkpoint.arenaClock) this.addEndlessFixtures();
    const theme = waveIdx >= 0 ? createEndlessWave(waveIdx + 1, this.time) : void 0;
    this.setEndlessArena(theme?.arena);
    if (checkpoint.arenaClock) {
      this.nextRhythmBeat = checkpoint.arenaClock.rhythm;
      this.nextPipePulse = checkpoint.arenaClock.pipe;
      this.nextMusicBeat = checkpoint.arenaClock.music;
    }
    this.itemDropsThisWave = checkpoint.itemDropsThisWave ?? this.pickups.filter((p) => p.kind === "item").length;
    this.meowlKnockdowns = meowlKnockdowns;
    this.meowlRecoveredHeat = meowlRecoveredHeat;
    this.challengeStats = challengeStats;
    this.feats = feats;
    this.tips = tips;
  }
  quitToMenu() {
    this.state = "menu";
    this.emit({ type: "state" });
  }
  // ---------- 资源 ----------
  addHeat(n, x, y) {
    this.heat = Math.max(0, this.heat + n);
    if (n > 0) this.heatEarned += n;
    if (x !== void 0 && y !== void 0) {
      this.effects.push({ kind: "text", x, y, t: 0, max: 1.1, text: `${n > 0 ? "+" : ""}${n}`, color: n > 0 ? "#ffe58a" : "#ff9b8a" });
    }
  }
  spend(n) {
    this.heat -= n;
  }
  // ---------- 输入 ----------
  selectCard(id, keepSelected = false) {
    if (this.state !== "playing" || this.ended) return;
    const def = UNIT_DEFS[id];
    if (!def) return;
    if (!this.level?.cards.includes(id)) return;
    if ((this.cardCds[id] ?? 0) > 0) {
      this.toast(`${def.name} \u8FD8\u5728\u51B7\u5374\uFF08${this.cardCds[id].toFixed(1)} \u79D2\uFF09`, "warn");
      this.sfx.error();
      return;
    }
    this.moving = false;
    this.cardSelected = this.cardSelected === id && !keepSelected ? null : id;
    this.selectedUnitId = null;
    this.sfx.click();
    this.emit({ type: "select" });
  }
  get nextWave() {
    return this.isEndless ? this.endlessNext : this.level?.waves[this.waveIdx + 1];
  }
  get isEndless() {
    return this.levelId === ENDLESS_LEVEL.id;
  }
  get canAdvanceWave() {
    return this.state === "playing" && !this.ended && Boolean(this.nextWave) && (!this.isEndless || !this.boss) && !this.spawnQueue.length && !this.enemies.some((e) => e.hp > 0 && !e.isBoss) && !this.boss?.chargeT && !this.markers.length;
  }
  advanceWave() {
    if (this.canAdvanceWave) this.startWave();
  }
  moveIssue(row, col) {
    const unit = this.selectedUnit;
    if (!unit || !this.moveAvailable) return "\u672C\u6CE2\u79FB\u9632\u5DF2\u7528";
    if (Math.max(Math.abs(row - unit.row), Math.abs(col - unit.col)) !== 1) return "\u8BF7\u9009\u62E9\u5468\u56F4\u4E00\u683C\u5185\u7684\u843D\u70B9";
    if (unit.state === "stunned") return "\u5B88\u536B\u6B63\u88AB\u63A7\u5236";
    return this.cellIssue(row, col);
  }
  beginMove() {
    if (this.state === "playing" && !this.ended && this.selectedUnit && this.moveAvailable) {
      this.moving = true;
      this.emit({ type: "select" });
    }
  }
  shovelRefund(unit) {
    const def = UNIT_DEFS[unit.defId];
    return def.merged ? 15 : Math.floor(def.cost / 5);
  }
  shovelUnit(unit) {
    if (this.state !== "playing" || this.ended || this.moving || unit.id !== this.selectedUnitId || unit.hp <= 0 || !this.units.includes(unit)) return false;
    this.units = this.units.filter((guard) => guard !== unit);
    this.selectedUnitId = null;
    const x = cellCX(unit.col);
    const y = rowCY(unit.row);
    const refund = this.shovelRefund(unit);
    this.addHeat(refund, x, y - 35);
    this.effects.push({ kind: "poof", x, y: y + 25, t: 0, max: 0.4, color: "#ead8b1" });
    this.sfx.coin();
    this.toast(`\u5DF2\u94F2\u9664${UNIT_DEFS[unit.defId].name}\uFF0C\u8FD4\u8FD8 ${refund} \u70ED\u5EA6\u3002`, "good");
    this.emit({ type: "select" });
    return true;
  }
  cancelCard() {
    if (this.moving) {
      this.moving = false;
      this.emit({ type: "select" });
      return;
    }
    this.cardSelected = null;
    this.selectedUnitId = null;
    this.emit({ type: "select" });
  }
  /** 画布坐标点击（舞台内 1200x620 坐标系） */
  clickAt(x, y, draggingCard = false) {
    if (this.state !== "playing" || this.ended) return;
    const marker = draggingCard ? void 0 : this.markers.find((m) => Math.hypot(m.x - x, m.y - y) < 34);
    if (marker) return this.slapMarker(marker);
    const pickup = this.cardSelected || this.moving ? void 0 : this.pickups.find((p) => p.kind !== "item" && Math.hypot(p.x - x, rowCY(p.row) - y) < 32);
    if (pickup) return this.collectPickup(pickup);
    const col = Math.floor((x - BOARD_X) / CELL);
    const row = Math.floor((y - BOARD_Y) / CELL);
    if (col < 0 || col >= COLS || row < 0 || row >= ROWS) {
      if (draggingCard && this.cardSelected) {
        this.toast("\u8BF7\u628A\u5361\u724C\u653E\u5230\u68CB\u76D8\u683C\u5185", "warn");
        return;
      }
      this.cancelCard();
      return;
    }
    if (this.moving) {
      const issue = this.moveIssue(row, col);
      const unit2 = this.selectedUnit;
      if (issue || !unit2) {
        this.toast(issue ?? "\u8BF7\u9009\u62E9\u4E00\u540D\u5B88\u536B", "warn");
        return;
      }
      unit2.row = row;
      unit2.col = col;
      this.moving = false;
      this.moveAvailable = false;
      this.effects.push({ kind: "ring", x: cellCX(col), y: rowCY(row), t: 0, max: 0.5, color: "#9ee9ff", r: 48 });
      this.toast("\u79FB\u9632\u5B8C\u6210\uFF0C\u4E0B\u4E00\u6CE2\u6062\u590D\u6B21\u6570", "good");
      this.emit({ type: "select" });
      return;
    }
    if (this.cardSelected) {
      this.deploy(row, col);
      return;
    }
    if (this.level?.arena === "pipe" && this.cells[row][col].terrain === "waterpipe") {
      this.tapPipe();
      return;
    }
    const unit = this.units.find((u) => u.row === row && u.col === col);
    if (unit) {
      this.selectedUnitId = unit.id;
      this.cardSelected = null;
      this.sfx.click();
      this.emit({ type: "select" });
      return;
    }
    this.cancelCard();
  }
  cellIssue(row, col) {
    const cell = this.cells[row]?.[col];
    if (!cell) return "\u8BF7\u653E\u5728\u68CB\u76D8\u5185";
    if (this.units.some((u) => u.row === row && u.col === col)) {
      return "\u8FD9\u4E00\u683C\u5DF2\u7ECF\u6709\u5B88\u536B\u5566";
    }
    if (cell.terrain === "water" || cell.terrain === "wire" || cell.terrain === "rock" || cell.terrain === "crate" || cell.terrain === "waterpipe" || cell.terrain === "toolbox") {
      return `${TERRAIN_INFO[cell.terrain].name}\u4E0A\u4E0D\u80FD\u90E8\u7F72`;
    }
    if (this.boss && col === COLS - 1 && row >= 1 && row <= 3) {
      return "\u9996\u9886\u5360\u636E\u4E86\u8FD9\u4E00\u683C";
    }
    return null;
  }
  placementIssue(row, col, id) {
    const issue = this.cellIssue(row, col);
    if (issue) return issue;
    const cd = this.cardCds[id] ?? 0;
    if (cd > 0) return `\u5361\u724C\u51B7\u5374 ${Math.ceil(cd)} \u79D2`;
    const missing = UNIT_DEFS[id].cost - this.heat;
    return missing > 0 ? `\u70ED\u5EA6\u4E0D\u8DB3\uFF0C\u8FD8\u5DEE ${Math.ceil(missing)}` : null;
  }
  deploy(row, col) {
    const id = this.cardSelected;
    if (!id) return;
    const issue = this.placementIssue(row, col, id);
    if (issue) {
      this.toast(issue, "warn");
      this.effects.push({ kind: "text", x: cellCX(col), y: rowCY(row) - 26, t: 0, max: 0.9, text: issue, color: "#ffb4a4" });
      this.sfx.error();
      return;
    }
    const def = UNIT_DEFS[id];
    const cell = this.cells[row][col];
    this.spend(def.cost);
    const u = {
      id: this.uid++,
      defId: id,
      row,
      col,
      hp: def.hp,
      maxHp: def.hp,
      atkTimer: 0.35,
      skillTimer: 0,
      anim: Math.random() * 4,
      state: "idle",
      stateT: 0,
      shield: false,
      tear: false,
      haste: 0,
      wetT: 0,
      attackCount: 0,
      supportTimer: 0,
      flash: 0,
      bornT: this.time,
      water: id === "capybara" ? 0 : void 0
    };
    this.units.push(u);
    this.cardCds[id] = def.cardCd;
    this.cardSelected = null;
    this.selectedUnitId = u.id;
    this.sfx.deploy(id);
    this.effects.push({
      kind: "arrivalLight",
      x: cellCX(col),
      y: rowCY(row) + 33,
      t: 0,
      delay: 0.07,
      max: 0.48,
      color: def.accent,
      r: 43
    });
    this.effects.push({ kind: "poof", x: cellCX(col), y: rowCY(row) + 30, t: 0, delay: 0.07, max: 0.42, color: "#fff0c8" });
    if (this.levelId === 1 && row === 2 && this.waveIdx <= 0) {
      const frogs = this.units.filter((unit) => unit.defId === "milkfrog" && unit.row === row);
      const shields = this.units.filter((unit) => unit.defId === "shieldDog" && unit.row === row);
      if (id === "milkfrog" && shields.some((unit) => unit.col > col) || id === "shieldDog" && frogs.some((unit) => unit.col < col)) {
        this.toast("\u9632\u7EBF\u6446\u597D\u4E86\u3002\u5200\u76FE\u5835\u8DEF\uFF0C\u5976\u86D9\u4ECE\u540E\u9762\u6253\u3002", "good");
      } else if (id === "milkfrog" && frogs.length === 1 && shields.length === 0) {
        this.toast("\u5728\u5976\u86D9\u53F3\u8FB9\u653E\u4E00\u53EA\u5C0F\u5200\u76FE\uFF0C\u602A\u6765\u4E86\u4F1A\u5148\u649E\u4E0A\u5B83\u3002", "info");
      }
    }
    if (cell.terrain === "ore") {
      this.addHeat(15, cellCX(col), rowCY(row) - 48);
      this.toast("\u77FF\u533A\u90E8\u7F72\uFF1A\u70ED\u5EA6 +15", "good");
    }
    this.emit({ type: "select" });
  }
  useSkill(unit = this.selectedUnit) {
    if (this.state !== "playing" || this.ended || !unit || unit.hp <= 0) return;
    const def = UNIT_DEFS[unit.defId];
    if (!def.skill) {
      this.toast(`${def.name} \u6CA1\u6709\u4E3B\u52A8\u6280\u80FD\uFF0C\u88AB\u52A8\u6548\u679C\u4F1A\u81EA\u52A8\u89E6\u53D1`, "info");
      return;
    }
    if (unit.state === "stunned") {
      this.toast(`${def.name}\u88AB\u54C8\u6C14\u6253\u65AD\u4E86\uFF0C\u7A0D\u540E\u518D\u6233`, "warn");
      this.sfx.error();
      return;
    }
    if (unit.skillTimer > 0) {
      this.toast(`${def.skill.name} \u51B7\u5374\u4E2D\uFF08${Math.ceil(unit.skillTimer)} \u79D2\uFF09`, "warn");
      return;
    }
    if (isFrog(unit.defId)) {
      if (!this.frogIsReady(unit)) return;
      const target = this.frogTarget(unit, true);
      if (!target) {
        this.toast("\u53F3\u4FA7\u6CA1\u6709\u53EF\u9501\u5B9A\u7684\u654C\u4EBA", "info");
        return;
      }
      this.queueFrogSkill(unit, target);
      this.emit({ type: "select" });
    }
  }
  frogIsReady(u) {
    return isFrog(u.defId) && u.hp > 0 && u.skillTimer <= 0 && u.state !== "stunned" && !u.frogShot?.skill && u.state !== "skill";
  }
  get readyFrogSkills() {
    if (this.state !== "playing" || this.ended) return 0;
    return this.units.filter((u) => this.frogIsReady(u) && this.frogTarget(u, true)).length;
  }
  queueFrogSkill(unit, target) {
    unit.frogShot = {
      target: target.id,
      at: this.time + FROG_WINDUP,
      skill: true,
      hissLock: target.isBoss && this.frogInterrupts(unit, target)
    };
    unit.state = "skill";
    unit.stateT = FROG_WINDUP + 0.34;
  }
  castAllFrogs() {
    if (this.state !== "playing" || this.ended) return;
    let count = 0;
    for (const unit of this.units) {
      if (!this.frogIsReady(unit)) continue;
      const target = this.frogTarget(unit, true);
      if (!target) continue;
      this.queueFrogSkill(unit, target);
      count++;
    }
    if (!count) return;
    this.toast(`${count} \u53EA\u5976\u86D9\u4E00\u8D77\u618B\u7B11\uFF01`, "good");
    this.emit({ type: "select" });
  }
  frogTrios(anchor) {
    if (anchor?.defId !== "milkfrog" || anchor.hp <= 0 || !this.units.includes(anchor)) return [];
    const cells = new Map(this.units.filter((u) => u.defId === "milkfrog" && u.hp > 0).map((u) => [`${u.row},${u.col}`, u]));
    const trios = [];
    for (const { label, dr, dc } of FROG_LINES) {
      for (let offset = 0; offset < 3; offset++) {
        const units = Array.from({ length: 3 }, (_, i) => cells.get(`${anchor.row + (i - offset) * dr},${anchor.col + (i - offset) * dc}`));
        if (units.every((unit) => unit !== void 0)) trios.push({ label, units });
      }
    }
    const ids = new Set(trios.map(({ units }) => units.map((unit) => unit.id).sort((a, b) => a - b).join(",")));
    const neighbors = (unit) => [...cells.values()].filter((other) => other !== unit && Math.max(Math.abs(other.row - unit.row), Math.abs(other.col - unit.col)) === 1);
    for (const center of [anchor, ...neighbors(anchor)]) {
      const near = neighbors(center);
      for (let a = 0; a < near.length; a++) {
        for (const last of near.slice(a + 1)) {
          const units = [near[a], center, last];
          if (!units.includes(anchor)) continue;
          const key = units.map((unit) => unit.id).sort((x, y) => x - y).join(",");
          if (ids.has(key)) continue;
          ids.add(key);
          trios.push({ label: "\u6298\u7EBF", units });
        }
      }
    }
    return trios;
  }
  mergeFrogTrio(ids, keepId, route) {
    if (this.ended || this.state !== "playing" && this.state !== "paused") return false;
    const keep = this.units.find((unit2) => unit2.id === keepId);
    if (!keep || ids.length !== 3 || new Set(ids).size !== 3) return false;
    const trio = this.frogTrios(keep).find(({ units: units2 }) => units2.every((unit2) => ids.includes(unit2.id)));
    if (!trio) return false;
    const chosenOrder = ids.map((id2) => trio.units.find((unit2) => unit2.id === id2));
    const { units } = this.frogTrios(keep).find((group) => group.units.every((unit2, index) => unit2 === chosenOrder[index])) ?? trio;
    const { row, col } = keep;
    const id = route === "divine" ? "divineFrog" : "demonFrog";
    const def = UNIT_DEFS[id];
    const life = units.reduce((sum, u) => sum + u.hp / u.maxHp, 0) / units.length;
    this.units = this.units.filter((u) => !units.includes(u));
    const unit = {
      id: this.uid++,
      defId: id,
      row,
      col,
      hp: Math.round(def.hp * Math.max(0.55, life)),
      maxHp: def.hp,
      atkTimer: 0.48,
      skillTimer: 2.5,
      anim: 0,
      state: "skill",
      stateT: 0.65,
      shield: false,
      tear: false,
      haste: 0,
      wetT: 0,
      attackCount: 0,
      supportTimer: 0,
      merged: route,
      flash: 0,
      bornT: this.time
    };
    this.units.push(unit);
    this.selectedUnitId = unit.id;
    this.moving = false;
    this.frogPreview = null;
    this.merges++;
    const x = cellCX(col), y = rowCY(row);
    for (let i = 0; i < 2; i++) {
      const from = units[i], to = units[i + 1];
      this.effects.push({ kind: "trioLine", x: cellCX(from.col), y: rowCY(from.row), tx: cellCX(to.col), ty: rowCY(to.row), t: 0, max: 0.67, color: def.accent });
    }
    for (const source of units) {
      this.effects.push({ kind: "frogAscend", x: cellCX(source.col), y: rowCY(source.row), tx: x, ty: y, t: 0, max: 0.74, color: def.accent });
    }
    this.effects.push({ kind: "frogManifest", x, y, t: 0, delay: 0.3, max: 0.78, color: def.accent });
    this.addHeat(FROG_FUSION_REFUND, x, y - 60);
    this.sfx.appear(id);
    this.toast(`${def.name}\u5408\u4F53\u5B8C\u6210 \xB7 \u8FD4\u8FD8 ${FROG_FUSION_REFUND} \u70ED\u5EA6`, "good");
    this.emit({ type: "reaction", key: "merge" });
    this.emit({ type: "select" });
    return true;
  }
  countFeat(key, amount = 1) {
    this.feats[key] = (this.feats[key] ?? 0) + amount;
  }
  castWater(unit) {
    const x = cellCX(unit.col);
    const y = rowCY(unit.row);
    const reach = 226;
    const targets = this.enemies.filter((e) => e.row === unit.row && this.targetable(e) && e.x >= x - 24 && e.x <= x + reach).sort((a, b) => a.x - b.x);
    const moved = targets.find((e) => !e.isBoss && e.hp > 42);
    const shovedX = moved ? Math.min(SPAWN_X - 18, moved.x + 64) : 0;
    const catcher = moved ? this.units.filter((u) => isFrog(u.defId) && u.hp > 0 && Math.abs(u.row - unit.row) === 1 && shovedX >= cellCX(u.col) && shovedX - cellCX(u.col) <= UNIT_DEFS[u.defId].range * CELL).sort((a, b) => b.col - a.col || a.row - b.row)[0] : void 0;
    unit.water = 0;
    unit.state = "skill";
    unit.stateT = 0.6;
    this.effects.push({ kind: "waterSurge", x, y, tx: x + reach, ty: y, t: 0, max: 0.69, r: 3, color: "#89eaff" });
    this.addShake(4);
    this.countFeat("fullTubs");
    this.emit({ type: "reaction", key: "splash" });
    for (const e of targets) {
      if (!e.isBoss) {
        if (e.state === "charge") {
          this.interruptEnemy(e, 0.95);
          this.countFeat("interrupts");
        }
        e.x = Math.min(SPAWN_X - 18, e.x + 64);
        e.target = void 0;
        e.slowT = Math.max(1.35, e.slowT);
        e.slowMul = Math.min(0.72, e.slowMul);
      }
      this.damageEnemy(e, 42, true, 0.08, { from: x, timbre: "water", heavy: true });
    }
    if (moved && moved.hp > 0 && catcher) {
      const row = catcher.row;
      this.interruptEnemy(moved, 0.55);
      moved.row = row;
      moved.target = void 0;
      moved.switchRow = void 0;
      moved.switchFrom = void 0;
      moved.switchAt = void 0;
      moved.washedUntil = this.time + 5;
      moved.frogDelivery = { to: catcher.id, until: this.time + 2.6 };
      this.countFeat("washMoves");
      this.effects.push({ kind: "waterSurge", x: moved.x, y, tx: moved.x, ty: rowCY(row), t: 0, max: 0.5, r: 2, color: "#b8faff" });
    }
    this.emit({ type: "select" });
  }
  canMerge(unit) {
    if (!unit || unit.defId !== "shieldDog") return false;
    return this.units.some(
      (v) => v.id !== unit.id && v.defId === "shieldDog" && v.row === unit.row && Math.abs(v.col - unit.col) === 1
    );
  }
  mergeRoute(unit, route, keepSelf) {
    if (!this.canMerge(unit) || !unit) return;
    const partner = this.units.find(
      (v) => v.id !== unit.id && v.defId === "shieldDog" && v.row === unit.row && Math.abs(v.col - unit.col) === 1
    );
    if (!partner) return;
    const keepCol = keepSelf ? unit.col : partner.col;
    const mergedDefId = route === "rock" ? "rockShield" : "windShield";
    const def = UNIT_DEFS[mergedDefId];
    const oldHpRatio = Math.max(unit.hp / unit.maxHp, partner.hp / partner.maxHp);
    this.units = this.units.filter((u) => u.id !== unit.id && u.id !== partner.id);
    const m = {
      id: this.uid++,
      defId: mergedDefId,
      row: unit.row,
      col: keepCol,
      hp: Math.round(def.hp * Math.max(0.65, oldHpRatio)),
      maxHp: def.hp,
      atkTimer: 0.3,
      skillTimer: 0,
      anim: 0,
      state: "skill",
      stateT: 0.6,
      shield: false,
      tear: false,
      haste: 0,
      wetT: 0,
      attackCount: 0,
      supportTimer: 0,
      merged: route,
      flash: 0,
      bornT: this.time
    };
    this.units.push(m);
    this.merges++;
    this.emit({ type: "reaction", key: "merge" });
    this.selectedUnitId = m.id;
    this.sfx.appear(mergedDefId);
    this.effects.push({ kind: "ring", x: cellCX(keepCol), y: rowCY(m.row), t: 0, max: 0.8, color: "#ffe08a", r: 78 });
    this.effects.push({ kind: "text", x: cellCX(keepCol), y: rowCY(m.row) - 76, t: 0, max: 1.4, text: route === "rock" ? "\u5CA9\u76FE\u8FDB\u5316\uFF01" : "\u75BE\u98CE\u8FDB\u5316\uFF01", color: "#ffe08a" });
    this.toast(route === "rock" ? "\u5408\u6210\u6210\u529F\uFF1A\u5CA9\u76FE\u8DEF\u7EBF\uFF0C\u64C5\u957F\u5835\u8DEF" : "\u5408\u6210\u6210\u529F\uFF1A\u75BE\u98CE\u8DEF\u7EBF\uFF0C\u5B9A\u671F\u53CD\u6251", "good");
    this.emit({ type: "select" });
  }
  // ---------- 主循环 ----------
  update(dtRaw) {
    if (this.state !== "playing" || this.ended) {
      if (this.ended && this.state === "playing") {
        this.endTimer -= dtRaw;
        this.updateFx(dtRaw);
        if (this.endTimer <= 0) this.finish();
      }
      return;
    }
    const dt = Math.min(0.05, dtRaw) * this.speed;
    this.time += dt;
    this.shake = Math.max(0, this.shake - dt * 22);
    this.heatTick += dt;
    while (this.heatTick >= 10) {
      this.heatTick -= 10;
      this.addHeat(25, BOARD_X - 60, BOARD_Y + 10);
    }
    for (const k of Object.keys(this.cardCds)) {
      this.cardCds[k] = Math.max(0, this.cardCds[k] - dt);
    }
    this.updateWaves();
    if (this.level?.arena === "rhythm") this.updateRhythm(dt);
    if (this.level?.arena === "pipe") this.updatePipe(dt);
    if (this.level?.arena === "ensemble") this.updateEnsemble(dt);
    this.updateToolboxBlockTime(dt);
    this.updateUnits(dt);
    const entranceWasSafe = this.entranceThreatRow === void 0;
    this.updateEnemies(dt);
    if (this.breach) {
      this.checkEnd();
      return;
    }
    if (entranceWasSafe && this.entranceThreatRow !== void 0) this.emit({ type: "reaction", key: "danger" });
    this.updateBalls(dt);
    this.updatePickups(dt);
    this.updatePeels(dt);
    this.updateMarkers(dt);
    this.updateFx(dt);
    this.checkEnd();
  }
  addEndlessFixtures() {
    const fixtures = /* @__PURE__ */ new Set(["backboard", "waterpipe", "springboard", "toolbox"]);
    for (const [key, terrain] of Object.entries(ENDLESS_LEVEL.terrain)) {
      if (!fixtures.has(terrain)) continue;
      const [row, col] = key.split(",").map(Number);
      const cell = this.cells[row][col];
      if (cell.terrain !== "grass" || this.units.some((unit) => unit.row === row && unit.col === col)) continue;
      cell.terrain = terrain;
      if (terrain === "toolbox") cell.crateHp = TOOLBOX_MAX_HP * 0.5;
    }
  }
  setEndlessArena(arena) {
    if (!this.level) return;
    this.level.arena = arena === "pipe" && !this.cells[2].some((cell) => cell.terrain === "waterpipe") ? void 0 : arena;
    this.nextRhythmBeat = this.time + RHYTHM_INTERVAL;
    this.nextPipePulse = this.time + PIPE_INTERVAL;
    this.nextMusicBeat = this.time + ENSEMBLE_INTERVAL;
  }
  startWave() {
    const wave2 = this.nextWave;
    if (!wave2) return;
    if (this.isEndless) this.setEndlessArena(this.endlessNext?.arena);
    this.endlessNext = null;
    this.waveIdx++;
    this.itemDropsThisWave = 0;
    if (wave2.demoItem !== void 0 && wave2.demoRow !== void 0) {
      this.pickups.push({
        id: this.uid++,
        row: wave2.demoRow,
        x: cellCX(7),
        value: 0,
        life: 40,
        t: 0,
        kind: "item",
        item: wave2.demoItem
      });
      this.itemDropsThisWave++;
    }
    if (this.waveIdx > 0) this.moveAvailable = true;
    this.sfx.wave();
    this.emit({ type: "banner", text: `${wave2.name} \u6765\u88AD\uFF01`, kind: "warn" });
    if (wave2.tip) this.tips.push({ at: this.time + 1.6, text: wave2.tip, kind: "info" });
    for (const s of this.expand(wave2.spawns)) {
      this.spawnQueue.push({ defId: s.enemy, row: s.row, at: this.time + (s.delay ?? 0) + 0.01, entryCol: s.entryCol });
    }
    this.spawnQueue.sort((a, b) => a.at - b.at);
    this.allWavesStarted = !this.isEndless && !this.nextWave;
    if (this.allWavesStarted) {
      this.finalWaveAt = this.time;
      this.emit({ type: "crowd", key: "final" });
    }
    if (wave2.boss) this.spawnBoss(wave2.boss, wave2.bossHp);
  }
  updateWaves() {
    if (this.nextWave && this.time >= this.nextWave.at) this.startWave();
    while (this.spawnQueue.length && this.spawnQueue[0].at <= this.time) {
      const s = this.spawnQueue.shift();
      this.spawnEnemy(s.defId, s.row, s.entryCol);
    }
    if (this.tips.length) {
      const due = this.tips.filter((t) => t.at <= this.time);
      if (due.length) {
        this.tips = this.tips.filter((t) => t.at > this.time);
        for (const t of due) this.emit({ type: "banner", text: t.text, kind: t.kind });
      }
    }
  }
  expand(spawns) {
    const out = [];
    for (const s of spawns) {
      for (let i = 0; i < s.count; i++) {
        out.push({ ...s, delay: (s.delay ?? 0) + i * s.gap });
      }
    }
    out.sort((a, b) => (a.delay ?? 0) - (b.delay ?? 0));
    return out;
  }
  spawnEnemy(defId, row, entryCol) {
    const base = ENEMY_DEFS[defId];
    if (!base) return;
    const depth = this.isEndless ? Math.max(0, this.waveIdx - 3) : 0;
    const pressure = Math.min(1, depth / 18);
    const def = depth ? {
      ...base,
      hp: Math.round(base.hp * (1 + depth * 0.08 + pressure * 0.14)),
      dmg: Math.round(base.dmg * (1 + Math.min(1.65, depth * 0.034))),
      speed: base.speed * (1 + Math.min(base.flying ? 0.28 : 0.57, depth * 0.021))
    } : base;
    const e = {
      id: this.uid++,
      defId,
      def,
      row: Math.max(0, Math.min(ROWS - 1, row)),
      x: entryCol === void 0 ? SPAWN_X : cellCX(entryCol),
      hp: def.hp,
      maxHp: def.hp,
      atkTimer: 0.6,
      anim: Math.random() * 3,
      state: "walk",
      stateT: 0,
      slowT: 0,
      slowMul: 1,
      chargeT: 0,
      chargeRows: [],
      stolen: 0,
      rewound: false,
      missNext: false,
      altitude: def.flying ? 1 : 0,
      springCooldown: 0,
      beat: 0,
      beatT: 0,
      blockT: 0,
      flash: 0,
      spawnT: 0,
      flying: !!def.flying,
      isBoss: false,
      phase: 1,
      chargeTimer: defId === "hissCat" ? 2.5 : 3.5,
      weakT: 0,
      markerT: 0,
      attackTimer2: 8,
      addT: 16
    };
    this.enemies.push(e);
    this.sfx.appear(defId);
    if (defId === "stinkyPenguin" || defId === "niulai") {
      this.effects.push({
        kind: "arrivalLight",
        x: e.x,
        y: rowCY(row) + 30,
        t: 0,
        max: 0.54,
        r: 48,
        color: defId === "stinkyPenguin" ? "#dcb5ff" : "#ffc778"
      });
      this.effects.push({
        kind: "text",
        x: Math.min(e.x, BOARD_X + COLS * CELL - 55),
        y: Math.max(66, rowCY(row) - 65),
        t: 0,
        max: 1.05,
        text: defId === "stinkyPenguin" ? "\u5495\u5495\u560E\u560E\uFF01" : "\u5988\u5988\u2014\u2014\uFF01",
        color: defId === "stinkyPenguin" ? "#e0b9ff" : "#ffe08a"
      });
    }
    if (defId === "meowl") e.altitude = 1;
  }
  spawnBoss(id, hpScale = 1) {
    const base = ENEMY_DEFS[id];
    const hp = this.isEndless ? Math.round(base.hp * (0.66 + Math.max(0, this.waveIdx - 4) * 0.065)) : Math.round(base.hp * hpScale);
    const def = { ...base, hp };
    const b = {
      id: this.uid++,
      defId: id,
      def,
      row: 2,
      x: BOARD_X + 8.4 * CELL,
      hp: def.hp,
      maxHp: def.hp,
      atkTimer: 1,
      anim: 0,
      state: "walk",
      stateT: 0,
      slowT: 0,
      slowMul: 1,
      chargeT: 0,
      chargeRows: [],
      stolen: 0,
      rewound: false,
      missNext: false,
      altitude: 0,
      beat: 0,
      beatT: 0,
      blockT: 0,
      flash: 0,
      spawnT: 0,
      flying: false,
      isBoss: true,
      phase: 1,
      chargeTimer: 0,
      weakT: 0,
      markerT: 0,
      attackTimer2: id === "bossCat" ? 7 : 9,
      addT: 22
    };
    this.enemies.push(b);
    this.boss = b;
    this.bossSeen = true;
    this.bossArrivedAt = this.time;
    this.sfx.appear(id);
    this.effects.push({
      kind: "arrivalLight",
      x: b.x,
      y: rowCY(b.row) + 36,
      t: 0,
      max: 0.86,
      r: 110,
      color: id === "bossCat" ? "#ffae9d" : "#ffd588"
    });
    this.emit({ type: "crowd", key: "boss", boss: id });
    this.emit({ type: "banner", text: `${def.name}\u5835\u4F4F\u4E86\u6863\u6848\u9986\u7684\u88C2\u7F1D\u2026\u2026`, kind: "warn" });
  }
  // ---------- 单位 ----------
  updateUnits(dt) {
    for (const u of this.units) {
      const def = UNIT_DEFS[u.defId];
      u.anim += dt;
      u.flash = Math.max(0, u.flash - dt * 4);
      u.skillTimer = Math.max(0, u.skillTimer - dt);
      u.wetT = Math.max(0, u.wetT - dt);
      u.haste = Math.max(0, u.haste - dt);
      if (u.stateT > 0 && u.state !== "channel") {
        u.stateT -= dt;
        if (u.stateT <= 0 && (u.state === "skill" || u.state === "attack")) u.state = "idle";
      }
      if (u.state === "stunned") {
        u.frogShot = void 0;
        if (u.stateT <= 0) u.state = "idle";
        continue;
      }
      if (u.state === "channel") {
        u.stateT -= dt;
        if (u.stateT <= 0) {
          const boxCell = u.channelBox ? this.cells[u.channelBox.row]?.[u.channelBox.col] : void 0;
          if (u.channelBox && boxCell?.terrain === "toolbox" && boxCell.crateHp < TOOLBOX_MAX_HP && Math.abs(u.channelBox.row - u.row) + Math.abs(u.channelBox.col - u.col) <= 3) {
            boxCell.crateHp = Math.min(TOOLBOX_MAX_HP, boxCell.crateHp + 160);
            if (this.level?.arena === "toolbox" && !this.firstRepairNoted) {
              this.firstRepairNoted = true;
              this.toast("\u62A2\u4FEE\u6210\u529F\uFF01\u5DE5\u5177\u7BB1\u8FD8\u80FD\u518D\u6321\u4E00\u9635\u3002", "good");
            }
            this.effects.push({ kind: "toolboxRepair", x: cellCX(u.channelBox.col), y: rowCY(u.channelBox.row), t: 0, max: 0.52 });
            this.effects.push({ kind: "text", x: cellCX(u.channelBox.col), y: rowCY(u.channelBox.row) - 54, t: 0, max: 1, text: "\u5DE5\u5177\u7BB1\u4FEE\u597D\u4E86\uFF01", color: "#a7edac" });
          }
          const target = this.units.find((x) => x.id === u.channelTarget);
          if (!u.channelBox && target && target.hp > 0 && Math.abs(target.row - u.row) + Math.abs(target.col - u.col) <= 2) {
            const heal = Math.min(140, target.maxHp - target.hp);
            target.hp += heal;
            this.effects.push({ kind: "stitches", x: cellCX(u.col), y: rowCY(u.row), tx: cellCX(target.col), ty: rowCY(target.row), t: 0, max: 0.64 });
            this.effects.push({ kind: "heal", x: cellCX(target.col), y: rowCY(target.row) - 40, t: 0, max: 0.9 });
            this.effects.push({ kind: "text", x: cellCX(target.col) + 16, y: rowCY(target.row) - 64, t: 0, max: 0.9, text: `+${Math.round(heal)}`, color: "#9cf5b1" });
          }
          u.state = "idle";
          u.channelTarget = void 0;
          u.channelBox = void 0;
        }
        continue;
      }
      if (u.defId === "bibiRab") {
        u.atkTimer -= dt;
        if (u.atkTimer <= 0) {
          u.atkTimer = 6;
          this.bibiAssist(u);
        }
        continue;
      }
      if (u.defId === "capybara") {
        if (u.water === 3) this.castWater(u);
        continue;
      }
      if (u.frogShot) {
        const shot = u.frogShot;
        const target = this.enemies.find((e) => e.id === shot.target && this.frogInRange(u, e, shot.skill, shot.hissLock));
        if (!target) {
          u.frogShot = void 0;
          if (shot.skill) {
            u.state = "idle";
            u.stateT = 0;
          }
        } else if (this.time >= shot.at) {
          u.frogShot = void 0;
          this.fireFrog(u, target, shot.skill);
        }
      }
      if (u.defId === "tailorCat") {
        u.atkTimer -= dt;
        if (u.atkTimer <= 0) {
          u.atkTimer = 6;
          this.tailorStart(u);
        }
        continue;
      }
      if (u.defId === "windShield") {
        u.supportTimer -= dt;
        if (u.supportTimer <= 0) {
          u.supportTimer = 4;
          const cx = cellCX(u.col);
          const cy = rowCY(u.row);
          this.effects.push({ kind: "windCut", x: cx + 14, y: cy + 5, tx: cx + CELL, ty: cy, t: 0, max: 0.42, color: "#8ff0e2" });
          this.effects.push({ kind: "text", x: cx + 40, y: cy - 66, t: 0, max: 0.9, text: "\u75BE\u98CE\u53CD\u6251", color: "#8ff0e2" });
          for (const e of this.enemies) {
            if (!e.isBoss && this.targetable(e) && e.row === u.row && e.x > cx - 20 && e.x < cx + CELL + 70) this.damageEnemy(e, 44, true, 0.08, { from: cx, timbre: "metal", heavy: true });
          }
          if (this.boss && Math.abs(this.boss.row - u.row) <= 1 && Math.abs(this.boss.x - (cx + CELL)) < 130) {
            this.damageEnemy(this.boss, 44, true, 0.08, { from: cx, timbre: "metal", heavy: true });
          }
        }
      }
      const rate = u.haste > 0 ? 1.9 : 1;
      const wet = u.wetT > 0 ? 0.7 : 1;
      u.atkTimer -= dt * rate * wet;
      if (u.defId === "bananaCat") {
        u.supportTimer -= dt;
        if (u.supportTimer <= 0) {
          u.supportTimer = 4;
          const ally = this.units.filter((v) => v.id !== u.id && v.row === u.row && v.hp < v.maxHp && Math.abs(v.col - u.col) <= 3 && !v.tear).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
          if (ally) {
            ally.tear = true;
            this.effects.push({ kind: "bananaDrop", x: cellCX(u.col), y: rowCY(u.row) - 10, tx: cellCX(ally.col), ty: rowCY(ally.row) - 40, t: 0, max: 0.38 });
            this.effects.push({ kind: "tear", x: cellCX(ally.col), y: rowCY(ally.row) - 52, t: 0, max: 0.8 });
            this.effects.push({ kind: "text", x: cellCX(u.col), y: rowCY(u.row) - 64, t: 0, max: 0.9, text: "\u59D4\u5C48\u5DF4\u5DF4", color: "#bfe7ff" });
          }
        }
      }
      if (u.atkTimer <= 0 && !u.frogShot && (!isFrog(u.defId) || u.state !== "skill")) {
        const target = this.findUnitTarget(u);
        if (target) {
          this.unitAttack(u, target);
        } else {
          u.atkTimer = 0;
        }
      }
    }
    this.units = this.units.filter((u) => u.hp > 0);
    if (this.selectedUnitId && !this.units.some((u) => u.id === this.selectedUnitId)) {
      this.selectedUnitId = null;
      this.emit({ type: "select" });
    }
  }
  bibiAssist(u) {
    const cx = cellCX(u.col);
    const damaged = this.units.filter((v) => v.row === u.row && v.hp < v.maxHp && (v.defId === "shieldDog" || v.defId === "rockShield" || v.defId === "windShield")).sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (damaged) {
      const healed = Math.min(80, damaged.maxHp - damaged.hp);
      damaged.hp += healed;
      this.effects.push({ kind: "bibiTrail", x: cx, y: rowCY(u.row) + 12, tx: cellCX(damaged.col), ty: rowCY(damaged.row) + 12, t: 0, max: 0.55, color: "#ffbcad" });
      this.effects.push({ kind: "heal", x: cellCX(damaged.col), y: rowCY(damaged.row) - 36, t: 0, max: 0.9 });
      this.effects.push({ kind: "text", x: cx, y: rowCY(u.row) - 60, t: 0, max: 0.9, text: `\u4FEE\u4FEE\u8865\u8865 +${Math.round(healed)}`, color: "#9cf5b1" });
    }
    const drop = this.pickups.find((p) => p.kind !== "item" && p.row === u.row);
    if (drop) {
      this.effects.push({ kind: "bibiTrail", x: drop.x, y: rowCY(drop.row), tx: cx, ty: rowCY(u.row) + 12, t: 0, max: 0.55, color: "#ffe38d" });
      this.collectPickup(drop);
      this.effects.push({ kind: "text", x: cx, y: rowCY(u.row) - 60, t: 0, max: 0.9, text: "\u6361\u5230\u70ED\u5EA6", color: "#ffe58a" });
      return;
    }
    if (!damaged) {
      this.addHeat(6, cx, rowCY(u.row) - 50);
      this.effects.push({ kind: "bibiTrail", x: cx, y: rowCY(u.row) + 10, tx: cx + 18, ty: rowCY(u.row) - 48, t: 0, max: 0.55, color: "#ffe38d" });
    }
  }
  tailorStart(u) {
    const nearbyBox = this.cells.flatMap((row, r) => row.map((cell, c) => ({ cell, row: r, col: c }))).filter(({ cell, row, col }) => cell.terrain === "toolbox" && cell.crateHp < TOOLBOX_MAX_HP && Math.abs(row - u.row) + Math.abs(col - u.col) <= 3).sort((a, b) => a.cell.crateHp / TOOLBOX_MAX_HP - b.cell.crateHp / TOOLBOX_MAX_HP)[0];
    if (nearbyBox) {
      u.state = "channel";
      u.stateT = TAILOR_CHANNEL_TIME;
      u.channelBox = { row: nearbyBox.row, col: nearbyBox.col };
      this.effects.push({ kind: "text", x: cellCX(u.col), y: rowCY(u.row) - 62, t: 0, max: 1.1, text: "\u4FEE\u5DE5\u5177\u7BB1\u2026", color: "#d6e4f0" });
      return;
    }
    const cx = cellCX(u.col);
    const candidate = this.units.filter((v) => v.id !== u.id && v.hp < v.maxHp && Math.abs(v.row - u.row) + Math.abs(v.col - u.col) <= 2).map((v) => ({ v, d: Math.abs(v.row - u.row) + Math.abs(v.col - u.col), cx: cellCX(v.col) })).sort((a, b) => a.v.hp / a.v.maxHp - b.v.hp / b.v.maxHp)[0];
    if (!candidate) return;
    void cx;
    u.state = "channel";
    u.stateT = TAILOR_CHANNEL_TIME;
    u.channelTarget = candidate.v.id;
    u.channelBox = void 0;
    this.effects.push({ kind: "text", x: cellCX(u.col), y: rowCY(u.row) - 62, t: 0, max: 1.1, text: "\u7F1D\u7F1D\u8865\u8865\u2026", color: "#d6e4f0" });
  }
  findUnitTarget(u) {
    const def = UNIT_DEFS[u.defId];
    if (def.attackType === "none") return null;
    if (isFrog(u.defId)) return this.frogTarget(u);
    const cx = cellCX(u.col);
    let best = null;
    let bestD = Infinity;
    for (const e of this.enemies) {
      if (!this.inAttackRange(u, e)) continue;
      const d = e.x - cx;
      const priority = d - (u.defId === "manbo" && this.airborne(e) ? CELL * 5 : 0);
      if (priority < bestD) {
        bestD = priority;
        best = e;
      }
    }
    return best;
  }
  frogTarget(u, skill = false) {
    const candidates = this.enemies.filter((e) => this.frogInRange(u, e, skill));
    if (skill) {
      const charging = candidates.filter((e) => this.frogInterrupts(u, e)).sort((a, b) => Number(b.isBoss) - Number(a.isBoss) || a.x - b.x);
      if (charging[0]) return charging[0];
    } else {
      const rift = u.frogRift;
      const marked = rift && rift.until >= this.time ? candidates.find((e) => e.id === rift.target) : void 0;
      if (marked) return marked;
      const delivery = candidates.find((e) => e.frogDelivery?.to === u.id && e.frogDelivery.until >= this.time);
      if (delivery) return delivery;
    }
    return candidates.reduce((nearest, e) => !nearest || e.x < nearest.x ? e : nearest, null);
  }
  frogInRange(u, e, skill = false, hissLock = false) {
    const distance = e.x - cellCX(u.col);
    const hiss = skill && e.isBoss && (hissLock || this.frogInterrupts(u, e));
    return this.targetable(e, u.defId) && (e.row === u.row || hiss) && distance >= 0 && distance <= UNIT_DEFS[u.defId].range * CELL;
  }
  frogInterrupts(u, e) {
    return e.isBoss ? e.defId === "bossCat" && !e.move && e.chargeT > 0 && e.chargeRows.includes(u.row) : e.state === "charge";
  }
  inAttackRange(u, e) {
    if (!this.targetable(e, u.defId)) return false;
    if (e.row !== u.row && !(e.isBoss && Math.abs(e.row - u.row) <= 1)) return false;
    const def = UNIT_DEFS[u.defId];
    const distance = e.x - cellCX(u.col);
    const reach = def.range * CELL + (e.isBoss ? 70 : 24);
    if (u.defId === "fatDudu") return e.row === u.row && distance >= 0 && distance <= reach;
    return distance >= -46 && distance <= (def.attackType === "melee" ? Math.min(118, reach) : reach);
  }
  airborne(e) {
    return e.def.flying && e.altitude >= 0.35;
  }
  targetable(e, attacker) {
    return e.hp > 0 && (!this.airborne(e) || attacker !== void 0 && (isFrog(attacker) || attacker === "manbo"));
  }
  unitAttack(u, target) {
    const def = UNIT_DEFS[u.defId];
    u.atkTimer = def.interval;
    u.attackCount++;
    u.haste = 0;
    u.state = "attack";
    u.stateT = 0.34;
    const cx = cellCX(u.col);
    const cy = rowCY(u.row);
    if (isFrog(u.defId)) {
      u.stateT = 0.52;
      u.frogShot = { target: target.id, at: this.time + 0.13, skill: false };
      return;
    }
    if (u.defId === "dragon") {
      const sweep = u.attackCount % 3 === 0;
      if (sweep) {
        u.state = "skill";
        u.stateT = 0.6;
        this.effects.push({ kind: "text", x: cx, y: cy - 72, t: 0, max: 0.82, text: "\u4F18\u96C5\u8C22\u5E55", color: "#ffe9af" });
      }
      const impactX = target.x;
      const victims = sweep ? this.enemies.filter((e) => this.inAttackRange(u, e) && Math.abs(e.x - impactX) <= 65) : [target];
      this.effects.push({
        kind: sweep ? "elegantSweep" : "elegantTap",
        x: impactX,
        y: cy + 14,
        tx: cx,
        t: 0,
        max: sweep ? 0.62 : 0.32,
        color: sweep ? "#ffe9af" : "#c3f0ff"
      });
      for (const e of victims) {
        const spring = sweep && !e.isBoss && !this.airborne(e) && this.level?.arena === "spring" ? this.cells[e.row].findIndex((cell, col) => cell.terrain === "springboard" && Math.abs(cellCX(col) - e.x) <= CELL * 1.4) : -1;
        if (spring >= 0) {
          e.row = e.row < 2 ? e.row + 1 : e.row - 1;
          e.x = Math.min(SPAWN_X - 18, e.x + 42);
          e.state = "stun";
          e.stateT = 0.6;
          e.springCooldown = 6;
          this.challengeStats.springBounces++;
          this.effects.push({ kind: "springBounce", x: e.x, y: rowCY(e.row) + 24, t: 0, max: 0.68, color: "#9bf2cb" });
        }
        if (e.switchAt !== void 0 && this.time - e.switchAt <= 3 && !e.switchHit) {
          e.switchHit = true;
          this.challengeStats.switchHits++;
          this.effects.push({ kind: "text", x: e.x, y: cy - 52, t: 0, max: 0.8, text: "\u63A5\u62CD\uFF01", color: "#96ffe4" });
        }
        this.damageEnemy(e, sweep ? 46 : def.dmg, true, sweep ? 0.12 : 0.07, { from: cx, timbre: "metal", heavy: sweep });
        if (e !== target) this.effects.push({ kind: "elegantTap", x: e.x, y: rowCY(e.row) + 16, t: 0, max: 0.3, color: "#c3f0ff" });
      }
      return;
    }
    if (u.defId === "rooster") {
      this.effects.push({ kind: "courtBounce", x: cx + 18, y: cy + 26, t: 0, max: 0.28 });
      this.fireBall(u, target);
      return;
    }
    if (u.defId === "fatDudu") {
      const sweep = u.attackCount % 3 === 0;
      const reach = sweep ? 92 : 54;
      const victims = this.enemies.filter((e) => this.targetable(e, u.defId) && e.row === u.row && e.x >= cx && Math.abs(e.x - target.x) <= reach);
      const flight = Math.max(0.14, Math.min(0.26, (target.x - cx) / 2e3));
      this.effects.push({
        kind: "duduArc",
        x: cx + 18,
        y: cy - 14,
        tx: target.x,
        ty: rowCY(target.row) - 14 - 56 * target.altitude,
        t: 0,
        max: flight + (sweep ? 0.31 : 0.25),
        r: flight,
        color: sweep ? "#ffedaa" : "#ffc955"
      });
      if (sweep) {
        u.state = "skill";
        u.stateT = 0.55;
        this.effects.push({ kind: "text", x: cx, y: cy - 72, t: 0, max: 0.9, text: "\u80C6\u5B50\u771F\u80A5\uFF01", color: "#ffe08a" });
      }
      for (const e of victims) {
        const hit = sweep ? Math.round(def.dmg * 1.5) : def.dmg;
        this.damageEnemy(e, hit, true, flight, { from: cx, timbre: "metal", heavy: sweep });
        if (e.hp > 0 && !e.isBoss && (e.invincibleUntil ?? 0) <= this.time) {
          e.x = Math.min(SPAWN_X - 18, e.x + (sweep ? 38 : 14));
          if (sweep) {
            e.state = "stun";
            e.stateT = Math.max(e.stateT, 0.4);
          }
        }
      }
      return;
    }
    if (u.defId === "manbo" && u.attackCount % 3 === 0) {
      const nearby = this.units.filter(
        (v) => v.id !== u.id && UNIT_DEFS[v.defId].attackType === "ranged" && Math.abs(v.row - u.row) <= 1 && Math.abs(v.col - u.col) <= 1
      );
      for (const v of nearby) {
        v.haste = Math.max(v.haste, 1);
        this.cueFrog(u, v);
      }
      if (nearby.length) {
        this.effects.push({ kind: "beatRing", x: cx, y: cy + 19, t: 0, max: 0.48 });
        this.effects.push({ kind: "note", x: cx, y: cy - 70, t: 0, max: 1 });
      }
    }
    const air = this.airborne(target);
    const timbre = u.defId === "manbo" ? "beat" : u.defId === "bananaCat" ? "water" : "metal";
    const tx = target.x;
    const ty = rowCY(target.row) - 14 - 56 * target.altitude;
    const travel = def.attackType === "ranged" ? Math.max(0.11, Math.min(0.25, (tx - cx) / 1700)) : 0.08;
    this.damageEnemy(
      target,
      air ? Math.round(def.dmg * AIR_DAMAGE) : def.dmg,
      true,
      travel,
      { from: cx, timbre, heavy: u.defId === "rockShield" }
    );
    if (def.attackType === "ranged") {
      const kind = u.defId === "manbo" ? "beatShot" : "bananaDrop";
      this.effects.push({
        kind,
        x: cx + 18,
        y: cy - 12,
        tx,
        ty,
        t: 0,
        max: travel + 0.15,
        r: travel,
        color: air ? "#bcefff" : def.accent
      });
    } else {
      const kind = u.defId === "rockShield" ? "rockBash" : "bladeHit";
      this.effects.push({ kind, x: (cx + tx) / 2, y: cy + 7, t: 0, max: 0.32, color: def.accent });
    }
  }
  fireFrog(u, target, skill) {
    const def = UNIT_DEFS[u.defId];
    const divine = u.defId === "divineFrog";
    const demon = u.defId === "demonFrog";
    const x = cellCX(u.col) + 14;
    const y = rowCY(u.row) - 31;
    const tx = Math.max(x, target.x);
    const ty = rowCY(target.row) - 12 - target.altitude ** 2 * (3 - 2 * target.altitude) * 72;
    const delay = Math.min(0.16, (tx - x) / 4800);
    const delivered = !skill && target.frogDelivery?.to === u.id && target.frogDelivery.until >= this.time;
    let damage = skill ? divine ? 155 : demon ? 180 : 70 : def.dmg;
    let gold = false;
    if (skill) {
      u.skillTimer = def.skill.cd;
      u.stateT = 0.34;
      gold = this.frogInterrupts(u, target);
      if (gold) {
        if (target.isBoss) {
          target.chargeT = 0;
          target.attackTimer2 = target.phase === 2 ? 4.5 : 5;
          this.staggerEffect(target, delay);
          this.challengeStats.hissInterrupts++;
          this.emit({ type: "reaction", key: "weak" });
          this.emit({ type: "banner", text: "\u54C8\u6C14\u6253\u65AD\uFF01\u5706\u5934\u8004\u800B\u9732\u51FA 4 \u79D2\u7834\u7EFD", kind: "good" });
        } else this.interruptEnemy(target, divine ? 2.4 : 1.8);
        this.countFeat("interrupts");
      }
      if (divine) this.blessFrogNeighbors(u);
      else if (demon) u.frogRift = { target: target.id, hits: 0, until: this.time + 7 };
      else {
        const active = target.laughMark;
        if (!active || active.until < this.time || active.left <= 0 || gold || !active.golden) {
          target.laughMark = { owner: u.id, left: 3, hits: 0, until: this.time + 7, golden: gold, guarded: false };
        }
      }
    } else {
      const rift = u.frogRift;
      if (rift && rift.until >= this.time && rift.target === target.id) {
        damage += DEMON_RIFT_DAMAGE[rift.hits];
        rift.hits++;
        this.effects.push({ kind: "riftCrack", x: tx, y: ty, t: 0, delay, max: 0.49, r: rift.hits, color: def.accent });
        if (rift.hits >= 3) {
          u.frogRift = void 0;
          this.addShake(5);
        }
      }
      const mark = target.laughMark;
      if (mark && mark.owner === u.id && mark.left > 0 && mark.until >= this.time) {
        mark.left--;
        mark.hits++;
        damage += 10;
        gold = mark.golden;
        if (mark.hits === 3) this.countFeat("frogFullMarks");
        this.effects.push({ kind: "frogImpact", x: tx, y: ty - 24, t: 0, delay, max: 0.36, color: gold ? "#ffe5a3" : "#baffca" });
      }
      if (delivered) {
        target.frogDelivery = void 0;
      }
    }
    this.damageEnemy(
      target,
      this.airborne(target) && !skill ? Math.round(damage * FROG_AIR_DAMAGE) : damage,
      true,
      delay,
      { from: x, timbre: divine ? "holy" : demon ? "rift" : "soft", heavy: skill }
    );
    if (skill && gold && target.isBoss && target.hp > 0) target.weakT = 4;
    const color = gold ? "#ffe5a3" : delivered ? "#b2f8ff" : def.accent;
    const effect = divine ? skill ? "divineJudgment" : "divineFeather" : demon ? skill ? "demonSeal" : "demonBlade" : skill ? "frogFinale" : delivered ? "frogCatch" : "frogLaugh";
    this.effects.push({
      kind: effect,
      x,
      y,
      tx,
      ty,
      t: 0,
      r: Math.max(0.11, delay),
      max: skill ? 0.88 : 0.42,
      color
    });
    this.effects.push({ kind: "frogImpact", x: tx, y: ty, t: 0, delay, max: skill ? 0.59 : 0.35, color });
  }
  blessFrogNeighbors(frog) {
    for (const row of [frog.row - 1, frog.row + 1]) {
      const guard = this.units.filter((u) => u.row === row && u.hp > 0).sort((a, b) => b.col - a.col)[0];
      if (!guard) continue;
      guard.blessingUntil = this.time + 8;
      this.effects.push({
        kind: "frogAscend",
        x: cellCX(frog.col),
        y: rowCY(frog.row),
        tx: cellCX(guard.col),
        ty: rowCY(row) - 17,
        t: 0,
        max: 0.62,
        color: "#ffe4a0"
      });
      this.effects.push({ kind: "shield", x: cellCX(guard.col), y: rowCY(row) - 25, t: 0, max: 0.8, color: "#ffe4a0" });
    }
  }
  cueFrog(manbo, frog) {
    const shot = frog.frogShot;
    if (!isFrog(frog.defId) || !shot?.skill || shot.hurried || shot.at <= this.time + 0.06) return;
    shot.hurried = true;
    shot.at = Math.max(this.time + 0.06, shot.at - 0.14);
    this.effects.push({
      kind: "frogBeat",
      x: cellCX(manbo.col),
      y: rowCY(manbo.row) + 28,
      tx: cellCX(frog.col),
      ty: rowCY(frog.row) + 28,
      t: 0,
      max: 0.45,
      color: "#e4c4ff"
    });
  }
  fireBall(u, target) {
    const cx = cellCX(u.col);
    const cy = rowCY(u.row);
    const others = this.enemies.filter((e) => e.id !== target.id && this.targetable(e) && e.row === target.row && e.x > cx - 40 && e.x < cx + UNIT_DEFS.rooster.range * CELL + 40).sort((a, b) => a.x - b.x);
    const candidates = [target, ...others];
    const points = [];
    let mult = 1;
    let used = 0;
    for (const e of candidates) {
      if (used >= 3) break;
      points.push({ x: e.x, y: rowCY(e.row) - 10, dmg: Math.round(UNIT_DEFS.rooster.dmg * mult), enemyId: e.id });
      mult *= 0.68;
      used++;
    }
    const banked = this.addBankShot(u, target, points);
    const evolved = this.units.find(
      (v) => (v.defId === "rockShield" || v.defId === "windShield") && Math.abs(v.row - u.row) <= 1 && Math.abs(cellCX(v.col) - (points[points.length - 1]?.x ?? cx)) < 220
    );
    if (!banked && evolved && points.length < 4) {
      const nr = evolved.row + (evolved.row === u.row ? evolved.col < u.col ? -1 : 1 : 0);
      const altRow = Math.max(0, Math.min(ROWS - 1, nr === evolved.row ? evolved.row - 1 : nr));
      if (altRow !== u.row) {
        const extra = this.enemies.filter((e) => this.targetable(e) && e.row === altRow && e.x > cx - 40 && e.x < cx + UNIT_DEFS.rooster.range * CELL && !points.some((p) => p.enemyId === e.id)).sort((a, b) => b.x - a.x)[0];
        if (extra) {
          points.push({ x: extra.x, y: rowCY(altRow) - 10, dmg: Math.round(UNIT_DEFS.rooster.dmg * 0.5), enemyId: extra.id });
          this.effects.push({ kind: "text", x: cellCX(evolved.col), y: rowCY(evolved.row) - 60, t: 0, max: 0.9, text: "\u501F\u76FE\u5F39\u5C04\uFF01", color: "#9fe8ff" });
        }
      }
    }
    if (points.length === 1) {
      const p = points[0];
      this.damageEnemy(target, p.dmg, true, 0.22, { from: cx, timbre: "ball" });
      this.effects.push({ kind: "basketShot", x: cx + 20, y: cy - 14, tx: p.x, ty: p.y, t: 0, max: 0.31 });
      return;
    }
    this.balls.push({ id: this.uid++, row: u.row, x: cx + 16, y: cy - 22, points, idx: 0, t: 0, seg: 0 });
  }
  addBankShot(u, target, points) {
    if (this.level?.arena !== "court") return false;
    const last = points[points.length - 1];
    const col = this.cells[target.row].findIndex((cell, index) => cell.terrain === "backboard" && Math.abs(cellCX(index) - last.x) <= 150);
    if (col < 0) return false;
    const x = cellCX(col);
    const extra = this.enemies.filter((e) => this.targetable(e) && Math.abs(e.row - target.row) === 1 && e.x >= cellCX(u.col) - 40 && Math.abs(e.x - x) <= 215).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x))[0];
    if (!extra) return false;
    points.push({ x, y: rowCY(target.row) + 25, dmg: 0 });
    points.push({ x: extra.x, y: rowCY(extra.row) - 10, dmg: Math.round(UNIT_DEFS.rooster.dmg * 0.8), enemyId: extra.id, bankHit: true });
    return true;
  }
  updateBalls(dt) {
    for (const b of this.balls) {
      const p = b.points[b.idx];
      if (!p) continue;
      b.t += dt * 3.2;
      if (b.t >= 1) {
        b.t = 0;
        if (p.enemyId === void 0) {
          this.effects.push({ kind: "text", x: p.x, y: p.y - 56, t: 0, max: 0.8, text: "\u501F\u677F\uFF01", color: "#ffd38e" });
        } else if (this.damageEnemyById(p.enemyId, p.dmg, { from: b.points[b.idx - 1]?.x ?? b.x, timbre: "ball", heavy: p.bankHit }) && p.bankHit) {
          this.challengeStats.bankHits++;
        }
        this.effects.push({ kind: "courtBounce", x: p.x, y: p.y + 13, t: 0, max: 0.27 });
        b.idx++;
        if (b.idx >= b.points.length) b.seg = 99;
      }
    }
    this.balls = this.balls.filter((b) => b.seg !== 99);
  }
  // ---------- 敌人 ----------
  updateRhythm(dt) {
    if (this.time >= this.nextRhythmBeat) {
      for (const e of this.enemies) {
        if (e.switchRow === void 0 || e.hp <= 0) continue;
        e.switchFrom = e.row;
        e.row = e.switchRow;
        e.switchRow = void 0;
        e.switchAt = this.time;
        e.switchHit = false;
        if (e.state === "attack" || e.state === "charge") {
          e.state = "walk";
          e.chargeT = 0;
          e.target = void 0;
          e.chargeTimer = Math.max(e.chargeTimer, 1.2);
        }
        this.effects.push({ kind: "beatRing", x: e.x, y: rowCY(e.row) + 26, t: 0, max: 0.48 });
      }
      this.nextRhythmBeat += RHYTHM_INTERVAL;
      this.sfx.toneBeat();
    }
    const warningAt = this.nextRhythmBeat - RHYTHM_WARNING;
    if (this.time < warningAt || this.time - dt >= warningAt) return;
    const beat = Math.round(this.nextRhythmBeat / RHYTHM_INTERVAL);
    for (const e of this.enemies) {
      if (e.switchRow !== void 0 || e.spawnT < 0.6 || e.hp <= 0 || e.isBoss || e.flying || e.x > BOARD_X + COLS * CELL - 16 || e.x < BOARD_X + CELL) continue;
      const direction = e.row === 0 ? 1 : e.row === ROWS - 1 ? -1 : (beat + e.id) % 2 === 0 ? 1 : -1;
      e.switchRow = e.row + direction;
    }
  }
  get pipeOccupied() {
    return this.enemies.some((e) => !e.isBoss && !e.flying && e.hp > 0 && e.row === 2 && this.cells[2][Math.floor((e.x - BOARD_X) / CELL)]?.terrain === "waterpipe");
  }
  get pipeReady() {
    return this.nextPipePulse - this.time <= PIPE_INTERVAL - 5 && this.pipeOccupied;
  }
  tapPipe() {
    if (!this.pipeOccupied) {
      this.toast("\u7B49\u5730\u9762\u654C\u4EBA\u8E29\u5230\u84DD\u8272\u6C34\u7BA1\u518D\u653E\u6C34\u3002", "info");
      return;
    }
    if (!this.pipeReady) {
      this.toast("\u6C34\u538B\u8FD8\u6CA1\u6062\u590D\uFF0C\u7B49\u4E00\u4F1A\u513F\u518D\u5F00\u3002", "info");
      return;
    }
    this.nextPipePulse = this.time;
    this.updatePipe(0);
  }
  updatePipe(dt) {
    if (this.time >= this.nextPipePulse) {
      const pipeCells = this.cells[2].map((cell, col) => ({ cell, col })).filter(({ cell }) => cell.terrain === "waterpipe");
      const left = BOARD_X + Math.min(...pipeCells.map((cell) => cell.col)) * CELL;
      const right = BOARD_X + (Math.max(...pipeCells.map((cell) => cell.col)) + 1) * CELL;
      let redirected = 0;
      for (const enemy2 of this.enemies) {
        if (enemy2.isBoss || enemy2.flying || enemy2.row !== 2 || enemy2.x < left || enemy2.x > right) continue;
        const hasFrogBelow = this.units.some((unit) => unit.defId === "milkfrog" && unit.row === 3);
        const hasFrogAbove = this.units.some((unit) => unit.defId === "milkfrog" && unit.row === 1);
        const nextRow = hasFrogBelow ? 3 : hasFrogAbove ? 1 : enemy2.id % 2 === 0 ? 1 : 3;
        redirected++;
        enemy2.row = nextRow;
        enemy2.state = "stun";
        enemy2.stateT = 0.42;
        enemy2.target = void 0;
        if (this.units.some((unit) => unit.defId === "milkfrog" && unit.row === nextRow)) {
          this.challengeStats.pipeHits++;
        }
        this.effects.push({ kind: "pipeSplash", x: enemy2.x, y: rowCY(nextRow), t: 0, max: 0.58, color: "#95e8ff" });
      }
      for (const unit of this.units) {
        if (unit.row >= 1 && unit.row <= 3 && unit.col >= 2 && unit.col <= 6) unit.wetT = 2;
      }
      this.effects.push({ kind: "pipeSplash", x: left, y: rowCY(2), tx: right, ty: rowCY(2), t: 0, max: 0.72, color: "#91e6ff" });
      this.effects.push({ kind: "text", x: (left + right) / 2, y: rowCY(2) - 47, t: 0, max: 1, text: "\u54D7\u5566\u2014\u2014\uFF01", color: "#b5f0ff" });
      this.sfx.toneBeat();
      if (redirected > 0) this.toast(`\u6C34\u6D41\u628A ${redirected} \u53EA\u654C\u4EBA\u63A8\u5411\u90BB\u884C\uFF01`, "good");
      this.nextPipePulse += PIPE_INTERVAL;
    }
  }
  updateEnsemble(dt) {
    if (this.time < this.nextMusicBeat) return;
    const boosted = /* @__PURE__ */ new Set();
    for (const manbo of this.units.filter((unit) => unit.defId === "manbo")) {
      const nearby = this.units.filter((unit) => unit.id !== manbo.id && Math.abs(unit.row - manbo.row) <= 1 && Math.abs(unit.col - manbo.col) <= 1);
      for (const unit of nearby) {
        unit.haste = Math.max(unit.haste, 2.2);
        this.cueFrog(manbo, unit);
        boosted.add(unit.id);
      }
      this.effects.push({ kind: "beatRing", x: cellCX(manbo.col), y: rowCY(manbo.row) + 20, t: 0, max: 0.72, color: "#a5e8ff" });
    }
    if (boosted.size >= 3) {
      this.challengeStats.musicBursts++;
      for (const unit of this.units) unit.haste = Math.max(unit.haste, 2.8);
      this.effects.push({ kind: "ensembleBurst", x: BOARD_X + COLS * CELL / 2, y: BOARD_Y + ROWS * CELL / 2, t: 0, max: 0.82, color: "#b9f4ff" });
      this.effects.push({ kind: "text", x: BOARD_X + COLS * CELL / 2, y: BOARD_Y + 20, t: 0, max: 1, text: "\u5168\u961F\u5FEB\u653B\uFF01", color: "#b9f4ff" });
    } else if (boosted.size > 0) {
      this.effects.push({ kind: "text", x: BOARD_X + COLS * CELL / 2, y: BOARD_Y + 20, t: 0, max: 0.8, text: "\u66FC\u6CE2\u5F3A\u62CD\uFF01", color: "#b9f4ff" });
    }
    this.sfx.toneBeat();
    this.nextMusicBeat += ENSEMBLE_INTERVAL;
  }
  updateToolboxBlockTime(dt) {
    if (this.level?.arena !== "toolbox") return;
    for (const enemy2 of this.enemies) {
      const col = Math.floor((enemy2.x - BOARD_X) / CELL);
      if (this.cells[enemy2.row]?.[col]?.terrain === "toolbox") this.challengeStats.toolboxBlocks += dt;
    }
  }
  bounceOnSpringboard(enemy2) {
    if ((enemy2.springCooldown ?? 0) > 0) return;
    const col = Math.floor((enemy2.x - BOARD_X) / CELL);
    if (col < 0 || col >= COLS || this.cells[enemy2.row][col].terrain !== "springboard") return;
    enemy2.springCooldown = 6;
    enemy2.x = Math.min(SPAWN_X - 18, enemy2.x + SPRING_KNOCKBACK);
    enemy2.state = "stun";
    enemy2.stateT = 0.62;
    enemy2.target = void 0;
    this.challengeStats.springBounces++;
    this.effects.push({ kind: "springBounce", x: enemy2.x, y: rowCY(enemy2.row) + 22, t: 0, max: 0.68, color: "#9bf2cb" });
    this.effects.push({ kind: "text", x: enemy2.x, y: rowCY(enemy2.row) - 52, t: 0, max: 0.9, text: "\u5F39\u56DE\u53BB\uFF01", color: "#a9ffdc" });
  }
  updateEnemies(dt) {
    for (const e of this.enemies) {
      if (this.breach) break;
      if (e.hp <= 0) continue;
      e.springCooldown = Math.max(0, (e.springCooldown ?? 0) - dt);
      e.anim += dt;
      e.flash = Math.max(0, e.flash - dt * 4);
      e.spawnT += dt;
      if (e.isBoss) {
        this.updateBoss(e, dt);
        continue;
      }
      e.weakT = Math.max(0, e.weakT - dt);
      if (e.slowT > 0) {
        e.slowT -= dt;
        if (e.slowT <= 0) e.slowMul = 1;
      }
      if (e.state === "stun") {
        e.stateT -= dt;
        if (e.stateT <= 0) e.state = "walk";
        continue;
      }
      if (e.defId === "meowl") {
        this.updateMeowl(e, dt);
        continue;
      }
      const hist = e.history ?? (e.history = []);
      const lastSnap = hist[hist.length - 1];
      if (!lastSnap || this.time - lastSnap.t >= 0.2) {
        hist.push({ t: this.time, x: e.x, hp: e.hp, row: e.row });
        if (hist.length > 20) hist.shift();
      }
      if (e.defId === "niulai" && !e.niulaiCharged && e.hp <= e.maxHp * 0.5) {
        e.niulaiCharged = true;
        e.boostedUntil = this.time + 3;
        this.effects.push({ kind: "text", x: e.x, y: Math.max(60, rowCY(e.row) - 78), t: 0, max: 1, text: "\u51B2\u950B\uFF01", color: "#ffe08a" });
        this.effects.push({ kind: "ring", x: e.x, y: rowCY(e.row) + 8, t: 0, max: 0.6, color: "#ffd45e", r: 66 });
      }
      if (e.defId === "stinkyPenguin" && !e.penguinCalled && e.x <= cellCX(6)) {
        e.penguinCalled = true;
        e.boostedUntil = this.time + 2;
        this.effects.push({ kind: "text", x: e.x, y: Math.max(60, rowCY(e.row) - 65), t: 0, max: 0.9, text: "\u52A0\u901F\uFF01", color: "#e0b9ff" });
        this.effects.push({ kind: "penguinEcho", x: e.x, y: rowCY(e.row) + 5, t: 0, max: 0.68, color: "#e0b9ff" });
      }
      const col = Math.floor((e.x - BOARD_X) / CELL);
      let mul = 1;
      if (col >= 0 && col < COLS) {
        const cell = this.cells[e.row][col];
        if (cell.terrain === "water") mul = 0.65;
        else if (cell.terrain === "frost") mul = 0.7;
        if (cell.terrain === "wire") this.damageEnemy(e, 18 * dt, false);
        if ((cell.terrain === "crate" || cell.terrain === "toolbox") && cell.crateHp > 0) {
          e.state = "attack";
          e.atkTimer -= dt;
          if (e.atkTimer <= 0) {
            e.atkTimer = e.def.interval;
            const isToolbox = cell.terrain === "toolbox";
            cell.crateHp -= e.def.dmg;
            const toolboxBroken = isToolbox && cell.crateHp <= 0;
            if (isToolbox && cell.crateHp > 0) {
              const nextCol = Math.max(0, col - 1);
              const nextCell = this.cells[e.row][nextCol];
              this.effects.push({ kind: "toolboxRoll", x: cellCX(col), y: rowCY(e.row), tx: cellCX(nextCol), ty: rowCY(e.row), t: 0, max: 0.42 });
              if (nextCol !== col && nextCell.terrain === "grass" && !this.units.some((unit) => unit.row === e.row && unit.col === nextCol)) {
                nextCell.terrain = "toolbox";
                nextCell.crateHp = cell.crateHp;
                cell.terrain = "grass";
                cell.crateHp = 0;
                e.x = cellCX(nextCol) + 45;
              }
              e.state = "stun";
              e.stateT = 0.52;
              e.atkTimer = 0.45;
              this.effects.push({ kind: "springBounce", x: e.x, y: rowCY(e.row) + 20, t: 0, max: 0.44, color: "#ffd58a" });
            } else {
              this.effects.push({ kind: "slash", x: e.x - 24, y: rowCY(e.row), t: 0, max: 0.18, color: "#e8c28a" });
            }
            if (isToolbox ? toolboxBroken : cell.crateHp <= 0) {
              cell.terrain = "grass";
              cell.crateHp = 0;
              this.addHeat(20, cellCX(col), rowCY(e.row) - 40);
              this.toast(isToolbox ? "\u5DE5\u5177\u7BB1\u574F\u4E86\uFF0C\u70ED\u5EA6 +20" : "\u969C\u788D\u88AB\u7834\u574F\uFF0C\u70ED\u5EA6 +20", "good");
              this.effects.push({ kind: "ring", x: cellCX(col), y: rowCY(e.row), t: 0, max: 0.5, color: "#e8c28a", r: 60 });
            }
          }
          continue;
        }
      }
      if (e.slowT > 0) mul *= e.slowMul;
      if (e.hp <= 0) continue;
      if (e.defId === "hissCat") {
        if (e.state === "charge") {
          e.stateT -= dt;
          e.chargeT = Math.max(0, e.stateT);
          if (e.stateT <= 0) {
            e.state = "walk";
            e.chargeTimer = 6;
            e.chargeT = 0;
            this.hissRelease(e);
          }
          continue;
        }
        e.chargeTimer = Math.max(0, e.chargeTimer - dt);
        if (e.chargeTimer <= 0) {
          const guard2 = this.guardInFront(e, 2.3);
          if (guard2) {
            e.state = "charge";
            e.stateT = 2;
            e.chargeT = 2;
            this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 78, t: 0, max: 1.6, text: "\u84C4\u529B\u2026", color: "#ffb3a0" });
            continue;
          }
          e.chargeTimer = 1.2;
        }
      }
      if (e.defId === "mirrorDog") {
        this.updateMirror(e, dt, mul);
        continue;
      }
      if (e.move === "roll" || e.move === "peel") {
        e.stateT -= dt;
        e.chargeT = Math.max(0, e.stateT);
        if (e.stateT <= 0) this.releaseEnemyMove(e);
        continue;
      }
      if (e.defId === "sticker" && this.levelId !== 1) {
        e.chargeTimer -= dt;
        const victim = e.chargeTimer <= 0 ? this.guardInFront(e, 1.25) : void 0;
        if (victim) {
          this.prepareEnemyMove(e, "roll", 0.85, victim.col);
          continue;
        }
      }
      if (e.defId === "manboBug") {
        e.beatT += dt;
        if (e.beatT >= 1.4) {
          e.beatT = 0;
          e.beat++;
          if (e.beat % 3 === 0 && !this.guardBlocking(e)) {
            e.x -= 64;
            this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 66, t: 0, max: 0.7, text: "\u5FEB\u6B65\uFF01", color: "#e3b3ff" });
          }
        }
      }
      if (e.defId === "bananaBug") {
        e.beatT += dt;
        if (e.beatT >= 6) {
          e.beatT = 0;
          const landing = Math.min(COLS - 1, Math.floor((e.x - 90 - BOARD_X) / CELL));
          if (landing >= 0) {
            const dir = e.row === 0 ? 1 : e.row === ROWS - 1 ? -1 : e.id % 2 ? -1 : 1;
            this.prepareEnemyMove(e, "peel", 0.9, landing);
            e.chargeRows = [e.row + dir];
            continue;
          }
        }
      }
      const guard = this.guardBlocking(e);
      if (guard) {
        e.state = "attack";
        if (!e.target || e.target !== guard.id) {
          e.target = guard.id;
          e.atkTimer = Math.min(e.atkTimer, 0.45);
        }
        e.atkTimer -= dt;
        if (e.atkTimer <= 0) {
          e.atkTimer = e.def.interval;
          this.enemyHitGuard(e, guard);
        }
        continue;
      }
      e.target = void 0;
      e.state = "walk";
      const boost = (e.boostedUntil ?? 0) > this.time ? e.defId === "niulai" ? 1.7 : 1.3 : 1;
      e.x -= e.def.speed * mul * boost * dt;
      if (e.defId === "niulai" && boost > 1 && Math.floor(this.time * 10) !== Math.floor((this.time - dt) * 10)) {
        this.effects.push({ kind: "cowDust", x: e.x + 20, y: rowCY(e.row) + 35, t: 0, max: 0.42, color: "#ffc778" });
      }
      if (this.level?.arena === "spring") this.bounceOnSpringboard(e);
      if (e.x < BOARD_X - 16) {
        this.leak(e);
      }
    }
    this.enemies = this.enemies.filter((e) => e.hp > 0 && e.x > -100);
  }
  prepareEnemyMove(e, move, windup, col) {
    e.move = move;
    e.state = "charge";
    e.stateT = e.chargeT = windup;
    e.moveCells = [{ row: e.row, col }];
  }
  releaseEnemyMove(e) {
    const cell = e.moveCells?.[0];
    if (cell && e.move === "peel") {
      const x = cellCX(cell.col);
      this.peels.push({ id: this.uid++, row: e.row, x, dir: e.chargeRows[0] - e.row, t: 0, used: false });
      this.effects.push({ kind: "bananaDrop", x: e.x, y: rowCY(e.row) - 10, tx: x, ty: rowCY(e.row) + 25, t: 0, max: 0.35 });
    } else if (cell) {
      const guard = this.units.find((u) => u.row === cell.row && u.col === cell.col);
      if (guard) this.hitGuardSpecial(guard, 30, e);
      this.effects.push({ kind: "dragonCrash", x: cellCX(cell.col), y: rowCY(cell.row), t: 0, max: 0.38, color: "#f3a4ff" });
    }
    e.move = void 0;
    e.moveCells = void 0;
    e.state = "walk";
    e.chargeTimer = 9;
    e.atkTimer = e.def.interval;
    e.cueUntil = this.time + 0.32;
  }
  updateMirror(e, dt, mul) {
    if (e.state !== "charge") e.blockT = Math.max(0, e.blockT - dt);
    const guard = this.guardBlocking(e);
    if (!guard) {
      e.state = "walk";
      e.move = void 0;
      e.moveCells = void 0;
      e.chargeT = 0;
      e.x -= e.def.speed * mul * dt;
      if (e.x < BOARD_X - 16) this.leak(e);
      return;
    }
    e.target = guard.id;
    if (e.blockT <= 0 && e.state !== "charge") {
      e.state = "charge";
      e.stateT = 1.1;
      e.blockT = 1.1;
      e.shieldHits = 0;
      this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 76, t: 0, max: 0.65, text: "\u4E3E\u76FE", color: "#9fe8ff" });
      return;
    }
    if (e.state === "charge") {
      const wasBlocking = !e.move && e.stateT > MIRROR_OPEN_TIME;
      e.stateT -= dt;
      e.blockT -= dt;
      if (e.move === "counter") e.chargeT = Math.max(0, e.stateT);
      if (wasBlocking && e.stateT <= MIRROR_OPEN_TIME) {
        this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 76, t: 0, max: 0.65, text: "\u7834\u7EFD\uFF01", color: "#ffd080" });
      }
      if (e.stateT <= 0) {
        e.state = "walk";
        e.blockT = 6;
        e.weakT = e.move === "counter" ? 0.9 : 0;
        const cell = e.moveCells?.[0];
        const victim = cell ? this.units.find((u) => u.row === cell.row && u.col === cell.col) : guard;
        e.move = void 0;
        e.moveCells = void 0;
        e.chargeT = 0;
        e.cueUntil = this.time + 0.3;
        if (victim) this.hitGuardSpecial(victim, cell ? 48 : 40, e);
        this.effects.push({ kind: "bladeHit", x: e.x - 30, y: rowCY(e.row), t: 0, max: 0.28, color: "#ffa48f", r: -1 });
      }
      return;
    }
    e.atkTimer -= dt;
    if (e.atkTimer <= 0) {
      e.atkTimer = e.def.interval;
      this.enemyHitGuard(e, guard);
    }
  }
  guardBlocking(e) {
    const cands = this.units.filter((u) => u.row === e.row);
    let best;
    for (const u of cands) {
      const cx = cellCX(u.col);
      if (e.x > cx - 26 && e.x < cx + 74) {
        if (!best || cx > cellCX(best.col)) best = u;
      }
    }
    return best;
  }
  guardInFront(e, cells) {
    let best;
    for (const u of this.units) {
      if (u.row !== e.row) continue;
      const cx = cellCX(u.col);
      if (cx < e.x && e.x - cx < cells * CELL) {
        if (!best || cx > cellCX(best.col)) best = u;
      }
    }
    return best;
  }
  enemyHitGuard(e, u) {
    let dmg = e.def.dmg;
    if (e.missNext) {
      e.missNext = false;
      dmg = 0;
      this.effects.push({ kind: "text", x: cellCX(u.col), y: rowCY(u.row) - 72, t: 0, max: 0.9, text: "\u843D\u7A7A\uFF01", color: "#bfe7ff" });
    }
    if (u.tear && dmg > 0) {
      u.tear = false;
      e.missNext = true;
      this.effects.push({ kind: "tear", x: cellCX(u.col), y: rowCY(u.row) - 46, t: 0, max: 0.7 });
    }
    if (u.defId === "rockShield") dmg *= 0.75 * this.frogGuard(e, u, dmg);
    if (dmg > 0) {
      this.hurtGuard(u, dmg);
      const kind = e.defId === "stinkyPenguin" ? "penguinEcho" : e.defId === "niulai" ? "cowDust" : "slash";
      this.effects.push({
        kind,
        x: cellCX(u.col) + 30,
        y: rowCY(u.row) + 8,
        t: 0,
        max: 0.3,
        color: e.defId === "stinkyPenguin" ? "#e0b9ff" : e.defId === "niulai" ? "#ffc778" : "#ff9b8a"
      });
    }
    if (u.state === "channel" && dmg > 0) {
      u.state = "idle";
      u.channelTarget = void 0;
      this.effects.push({ kind: "text", x: cellCX(u.col), y: rowCY(u.row) - 70, t: 0, max: 1, text: "\u8BFB\u6761\u88AB\u6253\u65AD", color: "#ff9b8a" });
    }
    this.checkUnitDeath(u);
  }
  frogGuard(enemy2, unit, damage) {
    const mark = enemy2.laughMark;
    if (damage <= 0 || !mark || mark.guarded || mark.left <= 0 || mark.until < this.time) return 1;
    mark.left--;
    mark.guarded = true;
    this.effects.push({
      kind: "frogGuard",
      x: cellCX(unit.col) + 18,
      y: rowCY(unit.row) - 8,
      tx: enemy2.x,
      ty: rowCY(enemy2.row) - 25,
      t: 0,
      max: 0.5,
      color: "#ffe6a9"
    });
    return 0.55;
  }
  hurtGuard(u, damage) {
    if (damage > 0 && (u.blessingUntil ?? -1) >= this.time) {
      const blocked = Math.min(140, damage);
      u.blessingUntil = void 0;
      damage -= blocked;
      this.effects.push({ kind: "divineWard", x: cellCX(u.col), y: rowCY(u.row) - 23, t: 0, max: 0.68, color: "#ffe4a0" });
      this.effects.push({
        kind: "text",
        x: cellCX(u.col),
        y: rowCY(u.row) - 74,
        t: 0,
        max: 0.9,
        color: "#ffe4a0",
        text: `\u795E\u76FE \xB7 ${Math.round(blocked)}`
      });
    }
    u.hp -= damage;
    if (damage > 0) {
      u.flash = 1;
      this.contactEffect(
        cellCX(u.col),
        rowCY(u.row) - 10,
        damage,
        0,
        { from: cellCX(u.col) + CELL, timbre: "enemy", heavy: damage >= 48 }
      );
    }
    if (u.defId !== "capybara" || damage <= 0 || u.hp <= 0 || this.time - (u.lastWaterHit ?? -Infinity) < 1 || (u.water ?? 0) >= 3) return;
    u.lastWaterHit = this.time;
    u.water = (u.water ?? 0) + 1;
    this.effects.push({ kind: "capyRipple", x: cellCX(u.col), y: rowCY(u.row) + 22, t: 0, max: 0.52 });
  }
  hitGuardSpecial(u, baseDamage, source) {
    const defense = u.defId === "rockShield" ? 0.75 * (source ? this.frogGuard(source, u, baseDamage) : 1) : 1;
    const damage = baseDamage * defense;
    this.hurtGuard(u, damage);
    this.effects.push({ kind: "text", x: cellCX(u.col), y: rowCY(u.row) - 65, t: 0, max: 0.85, text: `-${Math.round(damage)}`, color: "#ff9b8a" });
    if (u.state === "channel") {
      u.state = "idle";
      u.channelBox = void 0;
      u.channelTarget = void 0;
    }
    this.checkUnitDeath(u);
  }
  checkUnitDeath(u) {
    if (u.hp > 0) return;
    this.effects.push({ kind: "poof", x: cellCX(u.col), y: rowCY(u.row), t: 0, max: 0.6, color: "#ffe1c9" });
    this.sfx.error();
    if (this.selectedUnitId === u.id) {
      this.selectedUnitId = null;
      this.moving = false;
    }
  }
  hissRelease(e) {
    e.cueUntil = this.time + 0.36;
    const guard = this.guardInFront(e, 2.3);
    if (!guard) return;
    this.effects.push({ kind: "ring", x: guard ? cellCX(guard.col) : e.x, y: rowCY(e.row), t: 0, max: 0.5, color: "#ffd0b8", r: 70 });
    this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 80, t: 0, max: 1, text: "\u54C8\u2014\u2014\u6C14\uFF01", color: "#ffb3a0" });
    if (guard.shield) {
      guard.shield = false;
      this.effects.push({ kind: "shield", x: cellCX(guard.col), y: rowCY(guard.row) - 44, t: 0, max: 0.9 });
      this.effects.push({ kind: "text", x: cellCX(guard.col), y: rowCY(guard.row) - 76, t: 0, max: 1, text: "\u60C5\u7EEA\u7A33\u5B9A\uFF01", color: "#cfe8d8" });
      return;
    }
    guard.state = "stunned";
    guard.stateT = 1.3;
    guard.atkTimer = Math.max(guard.atkTimer, 0.6);
    this.effects.push({ kind: "text", x: cellCX(guard.col), y: rowCY(guard.row) - 72, t: 0, max: 1.1, text: "\u6682\u505C\u4E00\u62CD", color: "#ffd0b8" });
  }
  interruptEnemy(e, stun) {
    e.move = void 0;
    e.moveCells = void 0;
    e.state = "stun";
    e.stateT = stun;
    e.chargeT = 0;
    e.chargeTimer = 6;
    e.flash = 1;
    this.staggerEffect(e);
    if (e.defId === "manboBug") e.beat = 0;
    this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 74, t: 0, max: 1.1, text: "\u88AB\u6253\u65AD\uFF01", color: "#ffe08a" });
  }
  staggerEffect(e, delay = 0) {
    this.effects.push({
      kind: "staggerBreak",
      x: e.x,
      y: rowCY(e.row) - 25 - e.altitude * 56,
      t: 0,
      delay,
      max: 0.48,
      r: e.isBoss ? 72 : 42,
      color: "#ffe3a6"
    });
  }
  updateMeowl(e, dt) {
    if (e.state === "dive") {
      e.altitude = Math.max(0, e.altitude - dt / 0.55);
      if (e.altitude <= 0) {
        const amt = Math.min(20, Math.floor(this.heat));
        if (amt > 0) {
          this.spend(amt);
          e.stolen += amt;
          this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 70, t: 0, max: 1.2, text: `-${amt} \u70ED\u5EA6`, color: "#ff9b8a" });
          this.toast(`Meowl \u4FEF\u51B2\u53FC\u8D70\u4E86 ${amt} \u70ED\u5EA6\uFF01\u6253\u9000\u5B83\u80FD\u62FF\u56DE\u6765`, "warn");
        }
        e.state = "ground";
        e.stateT = MEOWL_GROUND_TIME;
        this.effects.push({ kind: "owlLanding", x: e.x, y: rowCY(e.row) + 28, t: 0, max: 0.48, color: "#d8c9ff" });
      }
      return;
    }
    if (e.state === "ground") {
      e.stateT -= dt;
      if (e.stateT <= 0) {
        e.state = "climb";
        e.stateT = MEOWL_LOW_FLIGHT_TIME + MEOWL_CLIMB_TIME;
      }
      return;
    }
    if (e.state === "climb") {
      e.stateT -= dt;
      const climb = Math.max(0, Math.min(1, 1 - e.stateT / MEOWL_CLIMB_TIME));
      const flight = Math.min(1, 1 - e.stateT / (MEOWL_LOW_FLIGHT_TIME + MEOWL_CLIMB_TIME));
      if (e.landingX !== void 0) e.x = e.landingX - MEOWL_ESCAPE_STEP * flight;
      if (e.x < BOARD_X - 16) {
        this.leak(e);
        return;
      }
      e.altitude = 0.18 + 0.82 * climb;
      if (e.stateT <= 0) {
        e.state = "walk";
        e.altitude = 1;
        e.chargeTimer = 5.2;
        e.row = e.nextFlightRow ?? e.row;
        e.nextFlightRow = void 0;
        e.landingX = void 0;
      }
      return;
    }
    const speed = e.def.speed * 0.75;
    e.chargeTimer = Math.max(0, e.chargeTimer - dt);
    e.x -= speed * dt;
    if (e.x < BOARD_X - 16) {
      this.leak(e);
      return;
    }
    if (e.landingX === void 0 && e.chargeTimer <= MEOWL_WARNING_TIME) {
      const landingX = e.x - e.chargeTimer * speed;
      if (landingX < BOARD_X - 16) return;
      e.landingX = landingX;
      const direction = e.row === 0 ? 1 : e.row === ROWS - 1 ? -1 : e.id % 2 === 0 ? 1 : -1;
      e.nextFlightRow = e.row + direction;
    }
    if (e.chargeTimer <= 0) {
      e.x = e.landingX ?? e.x;
      e.state = "dive";
    }
  }
  updateBoss(b, dt) {
    if (b.defId === "bossCat") {
      this.updateBossCat(b, dt);
      return;
    }
    b.anim += dt;
    b.weakT = Math.max(0, b.weakT - dt);
    if (b.phase === 1 && b.hp <= b.maxHp * 0.5) {
      b.phase = 2;
      b.markerT = 0;
      b.attackTimer2 = 4;
      b.chargeT = 0;
      b.move = void 0;
      b.moveCells = void 0;
      this.toast("\u5DE8\u578B\u5976\u86D9\u8FDB\u5165\u7B2C\u4E8C\u9636\u6BB5\uFF01", "warn");
      this.emit({ type: "banner", text: "\u534A\u8840\u4E86\uFF01\u9996\u9886\u9F13\u7740\u816E\u76EF\u4E0A\u4E86\u4F60\u7684\u5B88\u536B\u2026\u2026", kind: "warn" });
      this.effects.push({ kind: "bossPhase", x: b.x, y: rowCY(b.row) - 25, t: 0, max: 0.82, r: 105, color: "#ffd874" });
      this.addShake(9);
    }
    if (b.weakT > 0) {
      b.chargeT = 0;
      return;
    }
    b.attackTimer2 -= dt;
    if (b.chargeT > 0) {
      b.chargeT -= dt;
      if (b.chargeT <= 0) this.releaseBossAttack(b);
      return;
    }
    if (b.attackTimer2 <= 0) {
      b.attackTimer2 = b.phase === 2 ? 9.5 : 12;
      b.chargeT = 2.8;
      const rows = [...Array(ROWS).keys()].map((r) => ({ r, n: this.units.filter((u) => u.row === r).length })).sort((a, c) => c.n - a.n);
      b.chargeRows = [rows[0].r, rows[1]?.r ?? (rows[0].r + 2) % ROWS];
      if (rows[0].n === 0 && rows[1].n === 0) b.chargeRows = [1, 3];
      if (this.tryBossMove(b)) return;
      const label = b.chargeRows.map((r) => `\u7B2C ${r + 1} \u884C`).join(" \u548C ");
      this.emit({ type: "banner", text: `\u5DE8\u578B\u5976\u86D9\u9F13\u816E\uFF1A${label} \u5373\u5C06\u88AB\u7B11\u58F0\u6CE2\u53CA\uFF01`, kind: "warn" });
      this.addShake(5);
      return;
    }
    if (b.phase === 2 && b.markerT <= 0 && this.markers.length === 0) {
      this.spawnMarkers(b);
      b.markerT = 13;
    }
    b.addT -= dt;
    if (b.addT <= 0) {
      b.addT = 18;
      if (this.time > 30) this.spawnEnemy("sticker", Math.floor(Math.random() * ROWS));
    }
  }
  updateBossCat(b, dt) {
    const wasWeak = b.weakT > 0;
    b.weakT = Math.max(0, b.weakT - dt);
    if (b.phase === 1 && b.hp <= b.maxHp * 0.5) {
      b.phase = 2;
      this.toast("\u5706\u5934\u8004\u800B\u8FDB\u5165\u7B2C\u4E8C\u9636\u6BB5\uFF01\u54C8\u6C14\u66F4\u9891\u7E41\u4E86", "warn");
      this.effects.push({ kind: "bossPhase", x: b.x, y: rowCY(b.row) - 36, t: 0, max: 0.7, r: 115, text: b.defId, color: "#ff9c91" });
      this.addShake(6);
    }
    if (wasWeak) return;
    if (b.chargeT > 0) {
      b.chargeT = Math.max(0, b.chargeT - dt);
      if (b.chargeT === 0) this.releaseBossAttack(b);
      return;
    }
    b.attackTimer2 -= dt;
    if (b.attackTimer2 > 0) return;
    b.attackTimer2 = b.phase === 2 ? 7.2 : b.def.interval;
    b.chargeT = HISS_CHARGE_TIME;
    const rows = Array.from({ length: ROWS }, (_, row) => ({
      row,
      guards: this.units.filter((u) => u.row === row).length
    })).sort((a, c) => c.guards - a.guards);
    b.chargeRows = [rows[0].row, rows[1].row];
    if (this.tryBossMove(b)) return;
    const lanes = b.chargeRows.map((row) => row + 1).join("\u3001");
    this.emit({ type: "banner", text: `\u5706\u5934\u8004\u800B\u51C6\u5907\u54C8\u6C14\uFF01\u7B2C ${lanes} \u884C\u7684\u5976\u86D9\u53EF\u4EE5\u6253\u65AD`, kind: "warn" });
  }
  releaseBossAttack(b) {
    if (b.move) {
      this.releaseBossMove(b);
      return;
    }
    const hiss = b.defId === "bossCat";
    b.chargeT = 0;
    b.cueUntil = this.time + 0.65;
    this.addShake(10);
    for (const row of b.chargeRows) {
      this.effects.push({ kind: "laughRow", x: BOARD_X, y: rowCY(row), t: 0, max: 0.8, r: COLS * CELL, color: hiss ? "#ff937b" : void 0 });
      for (const u of this.units.filter((u2) => u2.row === row)) {
        const baseDamage = hiss ? b.def.dmg : 75;
        const damage = baseDamage * (u.defId === "rockShield" ? 0.75 * this.frogGuard(b, u, baseDamage) : 1);
        this.hurtGuard(u, damage);
        if (u.shield) {
          u.shield = false;
          this.effects.push({ kind: "shield", x: cellCX(u.col), y: rowCY(u.row) - 28, t: 0, max: 0.6 });
        } else {
          u.state = "stunned";
          u.stateT = hiss ? 1.35 : 0.85;
          u.channelTarget = void 0;
        }
        this.effects.push({ kind: "text", x: cellCX(u.col), y: rowCY(u.row) - 70, t: 0, max: 0.9, text: `-${Math.round(damage)}`, color: "#ff9b8a" });
        this.checkUnitDeath(u);
      }
    }
    this.toast(hiss ? "\u54C8\u6C14\u626B\u8FC7\u4E86\u4E24\u6761\u9884\u8B66\u884C\uFF01" : "\u7B11\u58F0\u653B\u51FB\u547D\u4E2D\u4E86\u4E24\u884C\u5B88\u536B\uFF01", "warn");
    if (!hiss) b.attackTimer2 = b.phase === 2 ? 7.8 : 10;
  }
  tryBossMove(b) {
    if (b.phase < 2 || !this.units.length) return false;
    b.specialCount = (b.specialCount ?? 0) + 1;
    if (b.specialCount % 2 === 0) return false;
    const cat = b.defId === "bossCat";
    const alternate = b.specialCount % 4 === 3;
    b.move = cat ? alternate ? "backSwipe" : "pounce" : alternate ? "bubbleRoll" : "bubble";
    b.chargeT = alternate ? 2.7 : cat ? 2.25 : 2.5;
    const guards = this.units.filter((u) => u.hp > 0);
    if (b.move === "pounce" || b.move === "bubbleRoll") {
      const row = b.move === "pounce" ? b.chargeRows[0] : guards.reduce((best, u) => u.col > best.col ? u : best).row;
      b.chargeRows = [row];
    } else {
      const density = (u) => guards.filter((v) => v.row === u.row && Math.abs(v.col - u.col) <= 1).length;
      const ordered = guards.sort((a, v) => b.move === "backSwipe" ? a.col - v.col : density(v) - density(a) || v.col - a.col);
      b.moveCells = ordered.slice(0, 2).map(({ row, col }) => ({ row, col }));
      b.chargeRows = [];
    }
    const warning = b.move === "backSwipe" ? "\u56DE\u8EAB\u6293\uFF01\u628A\u5B88\u536B\u79FB\u51FA\u6807\u51FA\u7684\u683C\u5B50" : b.move === "bubble" ? "\u9F13\u816E\u7838\u6CE1\uFF01\u7559\u610F\u5708\u51FA\u7684\u683C\u5B50" : `${cat ? "\u8D34\u5730\u732B\u6251" : "\u6EDA\u6CE1"}\uFF01\u7B2C ${b.chargeRows[0] + 1} \u884C\u53EA\u547D\u4E2D\u6700\u524D\u9762\u7684\u5B88\u536B`;
    this.emit({ type: "banner", text: warning, kind: "warn" });
    return true;
  }
  releaseBossMove(b) {
    const cat = b.defId === "bossCat";
    const pounce = b.move === "pounce";
    const sweep = b.move === "backSwipe";
    b.chargeT = 0;
    b.cueUntil = this.time + 0.65;
    if (pounce || b.move === "bubbleRoll") {
      const row = b.chargeRows[0];
      const victim = this.units.filter((u) => u.row === row && u.hp > 0).sort((a, v) => v.col - a.col)[0];
      const end = victim ? cellCX(victim.col) : BOARD_X + 60;
      if (victim) this.hitGuardSpecial(victim, pounce ? 90 : 78, b);
      this.effects.push({
        kind: pounce ? "catPounce" : "waterSurge",
        x: BOARD_X + COLS * CELL,
        y: rowCY(row),
        tx: end,
        ty: rowCY(row),
        t: 0,
        max: 0.52,
        color: pounce ? "#ff967e" : "#aaffb8",
        r: 3
      });
      this.effects.push({
        kind: "impactBurst",
        x: end,
        y: rowCY(row) + 16,
        t: 0,
        delay: 0.12,
        max: 0.42,
        color: pounce ? "#ffc6a0" : "#d3ffb9",
        r: 82
      });
      b.weakT = pounce ? 1.5 : 0.95;
      this.emit({ type: "reaction", key: "weak" });
    } else {
      for (const { row, col } of b.moveCells ?? []) {
        const victim = this.units.find((u) => u.row === row && u.col === col);
        if (victim) {
          this.hitGuardSpecial(victim, sweep ? 52 : 55, b);
          if (!sweep) victim.wetT = Math.max(victim.wetT, 2);
        }
        this.effects.push({
          kind: sweep ? "bladeHit" : "waterSurge",
          x: cellCX(col),
          y: rowCY(row) + 20,
          tx: cellCX(col) + 36,
          ty: rowCY(row) + 4,
          t: 0,
          max: 0.58,
          color: sweep ? "#ffae9d" : "#aaffb8",
          r: sweep ? -1 : 3
        });
        this.effects.push({ kind: "impactBurst", x: cellCX(col), y: rowCY(row) + 20, t: 0, max: 0.53, color: "#d3ffb9", r: 72 });
      }
    }
    b.attackTimer2 = cat ? 6.5 : 7.8;
    b.move = void 0;
    b.moveCells = void 0;
    this.addShake(cat ? 6 : 7);
  }
  spawnMarkers(b) {
    this.markers = [];
    const baseY = rowCY(2);
    const spots = [
      { x: b.x - 66, y: baseY - 26 },
      { x: b.x + 6, y: baseY - 96 },
      { x: b.x + 52, y: baseY + 38 }
    ];
    const designated = Math.floor(Math.random() * 3);
    spots.forEach((s, i) => {
      this.markers.push({ id: this.uid++, x: s.x, y: s.y, designated: i === designated, life: 8, t: 0 });
    });
    this.toast("\u4E09\u4E2A\u62CD\u6253\u6807\u8BB0\u51FA\u73B0\uFF1A8 \u79D2\u5185\u53EA\u62CD\u91D1\u8272\u7684\u90A3\u4E2A\uFF01", "warn");
    this.emit({ type: "banner", text: "\u9996\u9886\u9732\u51FA\u4E09\u4E2A\u62CD\u6253\u6807\u8BB0\uFF0C\u53EA\u62CD\u91D1\u8272\u90A3\u4E2A\uFF01", kind: "warn" });
  }
  updateMarkers(dt) {
    if (!this.markers.length) return;
    let timeout = false;
    for (const m of this.markers) {
      m.t += dt;
      m.life -= dt;
      if (m.life <= 0) timeout = true;
    }
    if (timeout) {
      const damage = 40;
      this.markers = [];
      this.toast("\u62CD\u6253\u6807\u8BB0\u6D88\u5931\u4E86\u2026\u2026\u9996\u9886\u72C2\u66B4\u5927\u7B11\uFF01", "warn");
      this.emit({ type: "banner", text: `\u9996\u9886\u72C2\u66B4\u5927\u7B11\uFF1A\u5168\u4F53\u5B88\u536B\u53D7\u5230 ${damage} \u4F24\u5BB3`, kind: "warn" });
      this.addShake(12);
      for (const u of this.units) {
        this.hurtGuard(u, u.defId === "rockShield" ? damage * 0.75 : damage);
        this.checkUnitDeath(u);
      }
      if (this.boss) this.boss.markerT = 13;
    }
  }
  slapMarker(m) {
    if (!m.designated) {
      this.toast("\u62CD\u9519\u4F4D\u7F6E\u4E86\uFF0C\u518D\u4ED4\u7EC6\u770B\u770B\u91D1\u8272\u6807\u8BB0\uFF01", "warn");
      this.sfx.error();
      m.life = Math.max(1, m.life - 1.5);
      return;
    }
    this.markers = [];
    if (this.boss) {
      this.boss.chargeT = 0;
      this.boss.move = void 0;
      this.boss.moveCells = void 0;
      this.boss.weakT = 6;
      this.boss.markerT = 14;
      this.boss.attackTimer2 = this.boss.phase === 2 ? 6.5 : 9;
      this.staggerEffect(this.boss);
      this.emit({ type: "banner", text: "\u62CD\u4E2D\u4E86\uFF01\u5DE8\u578B\u5976\u86D9\u9732\u51FA\u7834\u7EFD\uFF0C6 \u79D2\u5185\u4F24\u5BB3\u7FFB\u500D\uFF01", kind: "good" });
      this.countFeat("goldSlaps");
      this.emit({ type: "reaction", key: "weak" });
    }
    this.effects.push({ kind: "ring", x: m.x, y: m.y, t: 0, max: 0.7, color: "#ffe08a", r: 100 });
    this.effects.push({ kind: "text", x: m.x, y: m.y - 30, t: 0, max: 1.3, text: "\u7834\u7EFD\uFF01", color: "#ffe08a" });
  }
  leak(e) {
    if (this.breach) return;
    this.breach = { row: e.row, enemy: e.def.name };
    e.hp = 0;
    this.effects.push({ kind: "text", x: BOARD_X - 54, y: rowCY(e.row), t: 0, max: 1.2, text: "\u5165\u53E3\u5931\u5B88", color: "#ff7b6b" });
    this.addShake(8);
    this.sfx.error();
  }
  get entranceThreatRow() {
    const closest = this.enemies.reduce((nearest, e) => e.hp > 0 && e.x <= BOARD_X + CELL * 1.55 && (!nearest || e.x < nearest.x) ? e : nearest, void 0);
    return closest?.row;
  }
  updatePickups(dt) {
    for (const p of this.pickups) {
      p.t += dt;
      if (p.kind === "item" && p.item) {
        const carrier = this.enemies.find((e) => e.hp > 0 && !e.isBoss && !e.flying && !e.usedBattleItem && e.row === p.row && Math.abs(e.x - p.x) < 32 && (p.item !== "sausage" || (e.history?.[0]?.t ?? Infinity) <= this.time - 3));
        if (carrier) {
          this.useItem(carrier, p.item);
          p.life = 0;
        } else {
          p.life -= dt;
        }
        continue;
      }
      p.life -= dt;
      if (p.life <= 0) this.collectPickup(p);
    }
    this.pickups = this.pickups.filter((p) => p.life > 0 && (p.value > 0 || p.kind === "item"));
  }
  useItem(e, item) {
    e.usedBattleItem = true;
    e.itemGlow = ITEM_INFO[item].fill;
    if (item === "dogMilk") {
      e.invincibleUntil = this.time + 3;
      e.itemGlowUntil = this.time + 3;
      this.effects.push({ kind: "arrivalLight", x: e.x, y: rowCY(e.row) + 32, t: 0, max: 0.7, color: ITEM_INFO[item].fill, r: 57 });
      this.effects.push({ kind: "text", x: e.x, y: Math.max(60, rowCY(e.row) - 74), t: 0, max: 1.4, text: "\u91CE\u751F\u72D7\u5976 \xB7 \u65E0\u654C 3 \u79D2", color: "#b9f7c9" });
    } else if (item === "sausage") {
      const hist = e.history ?? [];
      const targetT = this.time - 3;
      let snap;
      for (const h of hist) if (h.t <= targetT) snap = h;
      const fromX = e.x;
      if (snap) {
        e.x = Math.min(SPAWN_X - 18, snap.x);
        e.hp = Math.max(1, Math.min(e.maxHp, snap.hp));
        e.row = snap.row;
      }
      e.itemGlowUntil = this.time + 1.4;
      this.effects.push({ kind: "rewindTrail", x: e.x, y: rowCY(e.row) - 8, tx: fromX, t: 0, max: 0.7, color: "#b3c7ff" });
      this.effects.push({ kind: "text", x: e.x, y: Math.max(60, rowCY(e.row) - 74), t: 0, max: 1.4, text: "\u6625\u79CB\u80A0 \xB7 \u56DE\u5230 3 \u79D2\u524D", color: "#b3c7ff" });
    } else {
      const fromX = e.x;
      e.x = Math.max(BOARD_X - 10, e.x - 150);
      for (const x of [fromX, e.x]) {
        this.effects.push({ kind: "ring", x, y: rowCY(e.row) + 6, t: 0, max: 0.42, color: ITEM_INFO[item].fill, r: 44 });
      }
      e.itemGlowUntil = this.time + 1.4;
      this.effects.push({ kind: "itemWarp", x: fromX, y: rowCY(e.row) - 8, tx: e.x, t: 0, max: 0.51, color: "#ffd45e" });
      this.effects.push({ kind: "text", x: e.x, y: Math.max(60, rowCY(e.row) - 74), t: 0, max: 1.4, text: "\u83CA\u82B1\u996E\u6599 \xB7 \u5411\u524D\u4F4D\u79FB", color: "#ffd45e" });
    }
    this.sfx.itemJingle(item);
  }
  collectPickup(p) {
    if (p.value <= 0) return;
    this.addHeat(p.value, p.x, rowCY(p.row) - 30);
    this.sfx.coin();
    p.value = 0;
    this.pickups = this.pickups.filter((x) => x.id !== p.id);
  }
  updatePeels(dt) {
    for (const peel of this.peels) {
      peel.t += dt;
      if (peel.used) continue;
      for (const e of this.enemies) {
        if (e.isBoss || e.flying || e.defId === "bananaBug") continue;
        if (e.row !== peel.row) continue;
        if (Math.abs(e.x - peel.x) < 34) {
          const nr = peel.row + peel.dir;
          peel.used = true;
          if (nr >= 0 && nr < ROWS) {
            e.row = nr;
            e.switchRow = void 0;
            e.switchFrom = void 0;
            e.switchAt = void 0;
            e.state = "stun";
            e.stateT = 0.7;
            e.x -= 10;
            this.effects.push({ kind: "text", x: e.x, y: rowCY(nr) - 60, t: 0, max: 1, text: "\u6ED1\u5012\u6362\u884C\uFF01", color: "#ffe08a" });
          }
          break;
        }
      }
    }
    this.peels = this.peels.filter((p) => p.t < 14 && !p.used);
  }
  // ---------- 伤害 / 死亡 ----------
  contactEffect(x, y, damage, delay, impact, color = HIT_COLORS[impact.timbre]) {
    const heavy = impact.heavy === true;
    const contact = {
      kind: heavy ? "heavyContact" : "lightContact",
      x,
      y,
      tx: impact.from,
      t: 0,
      delay,
      max: heavy ? 0.46 : 0.25,
      r: Math.min(100, Math.max(20, damage)),
      color,
      text: impact.timbre
    };
    this.effects.push(contact);
    return contact;
  }
  damageEnemy(e, dmg, showText = true, delay = 0, impact) {
    if (e.hp <= 0) return;
    if ((e.invincibleUntil ?? -1) > this.time) {
      if (showText) this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 58, t: 0, delay, max: 0.45, text: "\u65E0\u654C", color: "#b9f7c9" });
      return;
    }
    let d = dmg;
    if (e.isBoss && e.weakT > 0) d *= 2;
    if (e.defId === "mirrorDog") {
      if (e.state === "charge") {
        const blocking = e.stateT > MIRROR_OPEN_TIME && !e.move;
        d *= blocking ? 0.7 : 1.65;
        if (blocking && showText) e.shieldHits = (e.shieldHits ?? 0) + 1;
        if (blocking && (e.shieldHits ?? 0) >= 2) {
          const guard = this.guardBlocking(e);
          if (guard) this.prepareEnemyMove(e, "counter", 0.52, guard.col);
        }
      } else if (e.weakT > 0) d *= 1.35;
    }
    e.hp -= d;
    if (showText) {
      const weakHit = e.isBoss && e.weakT > 0;
      const hitColor = weakHit ? "#ffe08a" : e.defId === "meowl" && e.altitude > 0.05 ? "#bcefff" : void 0;
      const pos = rowCY(e.row) - e.altitude * 56;
      const heavy = weakHit || impact?.heavy === true;
      const number = {
        kind: "damageText",
        x: e.x,
        y: pos - 46,
        t: 0,
        delay,
        r: heavy ? 1 : 0,
        max: heavy ? 0.66 : 0.5,
        text: `${Math.round(d)}`,
        color: hitColor ?? "#fff7e5"
      };
      const contact = this.contactEffect(e.x, pos - 14, d, delay, { from: e.x - CELL, timbre: "soft", ...impact, heavy }, hitColor);
      this.effects.push(number);
      if (e.hp > 0) this.hitTargets.set(contact, { enemy: e, number });
    }
    if (e.hp <= 0) {
      if (e.defId === "rewindFrog" && !e.rewound) {
        e.rewound = true;
        const from = e.x;
        e.x += CELL;
        e.cueUntil = this.time + 0.32;
        e.hp = Math.round(e.maxHp * 0.35);
        e.state = "stun";
        e.stateT = 0.8;
        this.effects.push({ kind: "rewindTrail", x: e.x, y: rowCY(e.row) - 11, tx: from, t: 0, max: 0.64, color: "#b3c7ff" });
        this.effects.push({ kind: "text", x: e.x, y: rowCY(e.row) - 76, t: 0, max: 1.2, text: "\u5012\u5E26\uFF01", color: "#b3c7ff" });
        return;
      }
      this.killEnemy(e, delay);
    }
  }
  damageEnemyById(id, dmg, impact) {
    const e = this.enemies.find((x) => x.id === id);
    if (!e || e.hp <= 0) return false;
    this.damageEnemy(e, dmg, true, 0, impact);
    return true;
  }
  killEnemy(e, delay = 0) {
    e.hp = 0;
    this.kills++;
    if ((e.washedUntil ?? -1) >= this.time) this.countFeat("washFinishes");
    const reward = e.def.reward;
    const y = rowCY(e.row);
    const color = e.defId === "bossCat" ? "#ffab99" : e.isBoss ? "#ffe08a" : e.defId === "meowl" ? "#bfddff" : "#d8c7ff";
    this.effects.push({ kind: "poof", x: e.x, y: y - e.altitude * 56, t: 0, delay, max: 0.55, color });
    const burst = {
      kind: "defeatBurst",
      x: e.x,
      y: y - 14 - e.altitude * 56,
      t: 0,
      delay,
      max: e.isBoss ? 0.95 : 0.45,
      r: e.isBoss ? 117 : 41,
      text: e.defId,
      color
    };
    this.effects.push(burst);
    this.defeatPoses.set(burst, e);
    if (e.defId === "meowl") this.meowlKnockdowns++;
    if (e.defId === "meowl") this.emit({ type: "reaction", key: "down" });
    if (e.defId === "meowl" && e.stolen > 0) {
      this.meowlRecoveredHeat += e.stolen;
      this.addHeat(e.stolen, e.x, y - 50);
      this.effects.push({ kind: "text", x: e.x, y: y - 80, t: 0, max: 1.3, text: `\u593A\u56DE ${e.stolen} \u70ED\u5EA6`, color: "#ffe58a" });
      this.toast(`\u593A\u56DE\u4E86\u88AB Meowl \u53FC\u8D70\u7684 ${e.stolen} \u70ED\u5EA6`, "good");
      e.stolen = 0;
    }
    if (e.isBoss) {
      this.boss = null;
      this.markers = [];
      this.emit({ type: "banner", text: `${e.def.name}\u88AB\u51FB\u9000\u4E86\uFF01\u7EE7\u7EED\u5B88\u4F4F\u6863\u6848\u9986`, kind: "good" });
    } else {
      this.pickups.push({ id: this.uid++, row: e.row, x: e.x, value: reward, life: 8, t: 0 });
      this.maybeDropBattleItem(e);
    }
    if (e.isBoss) this.addHeat(reward, e.x - 74, y - 60);
    this.enemies = this.enemies.filter((x) => x.id !== e.id);
  }
  maybeDropBattleItem(e) {
    if (e.flying || !this.isEndless && !this.level?.waves[this.waveIdx]?.battleItems) return;
    const rules = this.isEndless ? ITEM_DROP_RULES.endless : ITEM_DROP_RULES.campaign;
    if (this.itemDropsThisWave >= rules.limit || (e.id * 61 + e.row * 7) % 100 >= rules.chance * 100) return;
    const item = ITEM_IDS[(e.id + e.row) % ITEM_IDS.length];
    this.itemDropsThisWave++;
    this.pickups.push({ id: this.uid++, row: e.row, x: e.x + 20, value: 0, life: 16, t: 0, kind: "item", item });
  }
  // ---------- 结束判定 ----------
  checkEnd() {
    if (this.ended) return;
    if (this.breach) {
      this.ended = true;
      this.endTimer = 0.9;
      this.winPending = false;
      this.sfx.lose();
      this.emit({ type: "banner", text: `\u7B2C ${this.breach.row + 1} \u884C\u5931\u5B88\uFF01${this.breach.enemy}\u95EF\u8FDB\u4E86\u6863\u6848\u9986`, kind: "warn" });
      return;
    }
    const bossAlive = this.enemies.some((e) => e.isBoss);
    if (this.isEndless) {
      if (!this.endlessNext && this.waveIdx >= 0 && !this.spawnQueue.length && !this.enemies.length && !bossAlive) {
        this.endlessCompleted = this.waveIdx + 1;
        this.endlessNext = createEndlessWave(this.endlessCompleted + 1, this.time + 7);
        this.addHeat(40, BOARD_X - 57, BOARD_Y + 42);
        this.emit({ type: "endless-clear", waves: this.endlessCompleted });
        this.emit({ type: "banner", text: `\u7B2C ${this.endlessCompleted} \u6CE2\u5B88\u4F4F\u4E86 \xB7 \u70ED\u5EA6 +40`, kind: "good" });
      }
      return;
    }
    const cleared = this.allWavesStarted && this.spawnQueue.length === 0 && this.enemies.length === 0 && !bossAlive;
    if (cleared) {
      this.ended = true;
      this.endTimer = 1.1;
      this.winPending = true;
      this.sfx.win();
      this.emit({ type: "banner", text: "\u9632\u7EBF\u5B88\u4F4F\u4E86\uFF01", kind: "good" });
    }
  }
  resultData(win) {
    return {
      win,
      level: this.levelId,
      stars: win ? 3 : 0,
      time: this.time,
      kills: this.kills,
      heatEarned: this.heatEarned,
      meowlKnockdowns: this.meowlKnockdowns,
      meowlRecoveredHeat: this.meowlRecoveredHeat,
      challengeStats: { ...this.challengeStats },
      merges: this.merges,
      feats: { ...this.feats },
      breach: this.breach,
      endlessWaves: this.isEndless ? this.endlessCompleted : void 0
    };
  }
  finish() {
    const win = this.winPending;
    this.state = "result";
    this.emit({ type: "state" });
    this.emit({ type: "result", data: this.resultData(win) });
  }
  /** 测试/调试用：立即结束本局 */
  debugWin() {
    if (this.state !== "playing") return;
    this.ended = true;
    this.winPending = true;
    this.endTimer = 0.05;
  }
  debugLose() {
    if (this.state !== "playing") return;
    this.breach = { row: 2, enemy: "\u654C\u4EBA" };
  }
  // ---------- 特效 ----------
  updateFx(dt) {
    for (const f of this.effects) {
      const arrival = f.delay ?? 0;
      if (f.t <= arrival && f.t + dt > arrival) {
        if (f.kind === "heavyContact" || f.kind === "lightContact") {
          const heavy = f.kind === "heavyContact";
          const hit = this.hitTargets.get(f);
          if (hit && hit.enemy.hp > 0) {
            const { enemy: enemy2, number } = hit;
            enemy2.flash = Math.max(enemy2.flash, heavy ? 1 : 0.56);
            f.x = number.x = enemy2.x;
            f.y = rowCY(enemy2.row) - 14 - enemy2.altitude * 56;
            number.y = f.y - 32;
          }
          if (heavy) this.addShake(Math.min(3.8, (f.r ?? 38) / 18));
        }
        if (f.kind === "defeatBurst") {
          const boss = (f.r ?? 0) > 100;
          if (boss) this.addShake(9);
        }
      }
      if ((f.kind === "frogFinale" || f.kind === "divineJudgment" || f.kind === "demonSeal") && f.r !== void 0 && f.t < f.r && f.t + dt >= f.r) {
        this.addShake(f.color === "#ffe5a3" ? 7 : 4);
      }
      if (f.kind === "frogManifest" && f.t < 0.37 && f.t + dt >= 0.37) this.addShake(5);
      f.t += dt;
    }
    this.effects = this.effects.filter((f) => f.t < f.max + (f.delay ?? 0));
  }
};

// src/game/achievements.ts
var ACHIEVEMENTS = [
  { id: "first-win", name: "\u9996\u6218\u544A\u6377", description: "\u5B88\u4F4F\u4EFB\u610F\u4E00\u5173\u3002", metric: "wins", target: 1, icon: "\u{1F3C6}" },
  { id: "heavy-work", name: "\u53CC\u500D\u52AA\u529B", description: "\u7D2F\u8BA1\u5B8C\u6210\u4E24\u6B21\u5408\u6210\u3002", metric: "merges", target: 2, icon: "\u{1F6E1}\uFE0F" },
  { id: "fifty-kills", name: "\u6897\u56FE\u6E05\u6D01\u5DE5", description: "\u7D2F\u8BA1\u51FB\u8D25 50 \u4E2A\u654C\u4EBA\u3002", metric: "kills", target: 50, icon: "\u2728" },
  { id: "meowl-hunter", name: "\u9493\u9C7C\u4F6C\u514B\u661F", description: "\u7D2F\u8BA1\u51FB\u843D 5 \u53EA Meowl\u3002", metric: "meowlKnockdowns", target: 5, icon: "\u{1FAB6}" },
  { id: "fusion-master", name: "\u8FD9\u76FE\u80FD\u5408", description: "\u7D2F\u8BA1\u5B8C\u6210 5 \u6B21\u5200\u76FE\u5408\u6210\u3002", metric: "merges", target: 5, icon: "\u2694\uFE0F" },
  { id: "challenge-collector", name: "\u652F\u7EBF\u5168\u52E4", description: "\u5B8C\u6210 3 \u4E2A\u4E0D\u540C\u5173\u5361\u6311\u6218\u3002", metric: "challenges", target: 3, icon: "\u{1F3AF}" },
  { id: "boss-beater", name: "\u9996\u9886\u4E0D\u8BB8\u52A8", description: "\u51FB\u8D25\u4EFB\u610F\u9996\u9886\u3002", metric: "bossWins", target: 1, icon: "\u{1F451}" },
  { id: "three-star-five", name: "\u5B8C\u7F8E\u4E3B\u4E49", description: "\u7D2F\u8BA1\u83B7\u5F97 5 \u6B21\u4E09\u661F\u8BC4\u4EF7\u3002", metric: "threeStars", target: 5, icon: "\u2B50" },
  { id: "all-levels", name: "\u6863\u6848\u9986\u9986\u957F", description: `\u901A\u5173\u5168\u90E8 ${LEVELS.length} \u5173\u3002`, metric: "levelsCleared", target: LEVELS.length, icon: "\u{1F3DB}\uFE0F" },
  { id: "ten-wins", name: "\u6863\u6848\u9986\u8001\u5458\u5DE5", description: "\u7D2F\u8BA1\u80DC\u5229 10 \u5C40\u3002", metric: "wins", target: 10, icon: "\u{1F4C2}" },
  { id: "two-hundred", name: "\u4ECA\u5929\u4E5F\u5728\u6E05\u7406\u6897\u56FE", description: "\u7D2F\u8BA1\u51FB\u8D25 200 \u4E2A\u654C\u4EBA\u3002", metric: "kills", target: 200, icon: "\u{1F9F9}" },
  { id: "air-clear", name: "\u7A7A\u6218\u6E05\u573A", description: "\u7D2F\u8BA1\u51FB\u843D 15 \u53EA Meowl\u3002", metric: "meowlKnockdowns", target: 15, icon: "\u{1FABD}" },
  { id: "six-challenges", name: "\u516D\u8DEF\u5168\u52E4", description: "\u5B8C\u6210 6 \u4E2A\u4E0D\u540C\u5173\u5361\u6311\u6218\u3002", metric: "challenges", target: 6, icon: "\u{1F4CD}" },
  { id: "five-levels", name: "\u534A\u591C\u4E5F\u6709\u4EBA\u503C\u73ED", description: "\u901A\u5173 5 \u4E2A\u4E0D\u540C\u5173\u5361\u3002", metric: "levelsCleared", target: 5, icon: "\u{1F319}" },
  { id: "boss-pair", name: "\u4E24\u4E2A\u90FD\u5F88\u5B89\u9759", description: "\u51FB\u8D25\u4E24\u4F4D\u4E0D\u540C\u7684\u9996\u9886\u3002", feat: "bossVariety", target: 2, icon: "\u{1F451}" },
  { id: "hiss-stop", name: "\u6709\u8BDD\u522B\u54C8", description: "\u6253\u65AD\u5706\u5934\u8004\u800B\u7684\u9996\u9886\u54C8\u6C14 3 \u6B21\u3002", feat: "hissInterrupts", target: 3, icon: "\u{1F431}" },
  { id: "golden-target", name: "\u53EA\u62CD\u91D1\u7684", description: "\u62CD\u4E2D\u5DE8\u578B\u5976\u86D9\u7684\u91D1\u8272\u6807\u8BB0 3 \u6B21\u3002", feat: "goldSlaps", target: 3, icon: "\u{1F3AF}" },
  { id: "interrupts", name: "\u53F0\u8BCD\u7ED9\u6211\u54BD\u56DE\u53BB", description: "\u7D2F\u8BA1\u6253\u65AD 12 \u6B21\u654C\u4EBA\u84C4\u529B\u3002", feat: "interrupts", target: 12, icon: "\u{1F6D1}" },
  { id: "frog-crowd", name: "\u7B11\u5230\u7B2C\u4E09\u58F0", description: "\u8BA9\u540C\u4E00\u53EA\u5976\u86D9\u5728\u4E00\u4E2A\u76EE\u6807\u4E0A\u7528\u666E\u653B\u6253\u6EE1\u4E09\u7C92\u7B11\u6CE1\u3002", feat: "frogFullMarks", target: 1, icon: "\u{1FAE7}" },
  { id: "full-tub", name: "\u6C34\u8C5A\u6551\u573A", description: "\u7528\u6EE1\u6C34\u65BD\u653E\u300C\u76C6\u7ED9\u4F60\u7AEF\u4E86\u300D3 \u6B21\u3002", feat: "fullTubs", target: 3, icon: "\u{1F6C1}" },
  { id: "wash-move", name: "\u9694\u58C1\u63A5\u4E00\u4E0B", description: "\u7528\u6C34\u6D6A\u628A 3 \u540D\u654C\u4EBA\u51B2\u5230\u76F8\u90BB\u884C\u3002", feat: "washMoves", target: 3, icon: "\u{1F30A}" },
  { id: "wash-finish", name: "\u6CE1\u5B8C\u987A\u624B\u6E05\u4E2A\u573A", description: "\u628A\u654C\u4EBA\u51B2\u5230\u90BB\u884C\u540E\uFF0C5 \u79D2\u5185\u5728\u8BE5\u884C\u51FB\u8D25\u5B83\u3002", feat: "washFinishes", target: 1, icon: "\u{1F3C4}" },
  { id: "kills-500", name: "\u6897\u56FE\u711A\u5316\u7089", description: "\u7D2F\u8BA1\u51FB\u8D25 500 \u4E2A\u654C\u4EBA\u3002", metric: "kills", target: 500, icon: "\u{1F525}" },
  { id: "merges-15", name: "\u5408\u6210\u6D41\u6C34\u7EBF", description: "\u7D2F\u8BA1\u5B8C\u6210 15 \u6B21\u5408\u6210\u3002", metric: "merges", target: 15, icon: "\u{1F9E9}" },
  { id: "meowl-30", name: "\u591C\u73ED\u7A7A\u7BA1", description: "\u7D2F\u8BA1\u51FB\u843D 30 \u53EA Meowl\u3002", metric: "meowlKnockdowns", target: 30, icon: "\u{1F6EB}" },
  { id: "challenges-10", name: "\u652F\u7EBF\u72C2\u9B54", description: "\u5B8C\u6210 10 \u4E2A\u4E0D\u540C\u5173\u5361\u6311\u6218\u3002", metric: "challenges", target: 10, icon: "\u{1F5C2}\uFE0F" },
  { id: "wins-25", name: "\u5168\u52E4\u591C\u73ED", description: "\u7D2F\u8BA1\u80DC\u5229 25 \u5C40\u3002", metric: "wins", target: 25, icon: "\u{1F4C5}" },
  { id: "three-star-15", name: "\u4E09\u661F\u6536\u85CF\u5BB6", description: "\u7D2F\u8BA1\u83B7\u5F97 15 \u6B21\u4E09\u661F\u8BC4\u4EF7\u3002", metric: "threeStars", target: 15, icon: "\u{1F31F}" },
  { id: "boss-6", name: "\u9996\u9886\u6536\u5BB9\u6240", description: "\u7D2F\u8BA1\u51FB\u8D25 6 \u6B21\u9996\u9886\u3002", metric: "bossWins", target: 6, icon: "\u{1F3EF}" },
  { id: "egg-poke", name: "\u624B\u6B20", description: "\u5728\u4E3B\u754C\u9762\u8FDE\u6233\u6218\u6597\u6F14\u793A 5 \u6B21\u3002", feat: "demoPokes", target: 5, icon: "\u{1F446}" },
  { id: "egg-moon", name: "\u6458\u6708\u4EAE\u7684\u4EBA", description: "\u8FDE\u70B9\u4E3B\u754C\u9762\u7684\u6708\u4EAE 3 \u6B21\u3002", feat: "moonClicks", target: 3, icon: "\u{1F315}" },
  { id: "egg-seal", name: "\u6697\u53F7\u5BF9\u4E0A\u4E86", description: "\u8FDE\u70B9\u4E3B\u754C\u9762\u7684\u201C\u5B88\u201D\u5B57\u6C34\u5370 3 \u6B21\u3002", feat: "sealClicks", target: 3, icon: "\u{1F510}" },
  { id: "egg-whisper", name: "\u5077\u542C\u5976\u86D9", description: "\u8FDE\u70B9\u4E3B\u754C\u9762\u7684\u591C\u73ED\u4F4E\u8BED 5 \u6B21\u3002", feat: "whisperClicks", target: 5, icon: "\u{1F442}" },
  { id: "egg-music", name: "\u591C\u73ED\u70B9\u6B4C\u53F0", description: "\u5728\u4E3B\u754C\u9762\u6253\u5F00\u4E00\u6B21\u97F3\u4E50\u3002", feat: "musicPlayed", target: 1, icon: "\u{1F3B5}" },
  { id: "egg-poke-game", name: "\u522B\u6233\u6210\u763E", description: "\u7D2F\u8BA1\u8FDB\u5165 3 \u6B21\u300C\u522B\u6233\u6311\u6218\u300D\u3002", feat: "pokePlays", target: 3, icon: "\u{1F3AF}" },
  { id: "poke-easy", name: "\u6478\u9C7C\u5165\u95E8", description: "\u8F7B\u677E\u96BE\u5EA6\u5355\u5C40\u5F97\u5206\u8FBE\u5230 120\u3002", feat: "pokeEasyScore", target: 120, icon: "\u{1F423}" },
  { id: "poke-normal", name: "\u591C\u73ED\u4E3B\u529B", description: "\u6807\u51C6\u96BE\u5EA6\u5355\u5C40\u5F97\u5206\u8FBE\u5230 240\u3002", feat: "pokeNormalScore", target: 240, icon: "\u{1F438}" },
  { id: "poke-hard", name: "\u5730\u72F1\u624B\u901F", description: "\u5730\u72F1\u96BE\u5EA6\u5355\u5C40\u5F97\u5206\u8FBE\u5230 400\u3002", feat: "pokeHardScore", target: 400, icon: "\u{1F525}" },
  { id: "poke-music", name: "\u8DDF\u7740\u670B\u53CB\u7684\u9152", description: "\u5B8C\u6210\u4E00\u6B21\u97F3\u4E50\u8282\u62CD\u7279\u8272\u5173\u3002", feat: "pokeMusicRuns", target: 1, icon: "\u{1F3A7}" },
  { id: "poke-perfect", name: "\u8282\u62CD\u5927\u5E08", description: "\u5355\u5C40\u6253\u51FA 30 \u4E2A PERFECT\u3002", feat: "pokePerfectRun", target: 30, icon: "\u{1F4AB}" },
  { id: "poke-fever", name: "\u72C2\u70ED\u591C\u73ED", description: "\u7D2F\u8BA1\u8FDB\u5165 3 \u6B21\u72C2\u70ED\u72B6\u6001\u3002", feat: "pokeFevers", target: 3, icon: "\u{1F30B}" }
];
function createAchievementProgress() {
  return { kills: 0, merges: 0, meowlKnockdowns: 0, challenges: 0, wins: 0, levelsCleared: [], bossWins: 0, threeStars: 0, unlocked: [], feats: {} };
}
function achievementValue(progress, achievement) {
  if ("feat" in achievement) return progress.feats[achievement.feat] ?? 0;
  return achievement.metric === "levelsCleared" ? progress.levelsCleared.length : progress[achievement.metric];
}
function unlockAchievements(progress) {
  const previous = new Set(progress.unlocked);
  const unlocked = ACHIEVEMENTS.filter((a) => !previous.has(a.id) && achievementValue(progress, a) >= a.target);
  progress.unlocked.push(...unlocked.map((a) => a.id));
  return unlocked;
}

// src/game/arcade.ts
var ARCADE_W = 1200;
var ARCADE_H = 620;
var ARCADE_IDS = ["reverse", "bounce", "catch", "match", "pipes"];
var ARCADE_DEFS = {
  reverse: {
    id: "reverse",
    name: "\u602A\u6253\u5976\u86D9 \xB7 \u53CD\u5411\u591C\u73ED",
    description: "\u8F6E\u5230\u4F60\u6D3E\u602A\u4E0A\u591C\u73ED\uFF0C\u7A81\u7834\u5976\u86D9\u3001\u5200\u76FE\u3001\u9AD8\u96C5\u4EBA\u58EB\u3001\u66FC\u6CE2\u3001\u5361\u76AE\u5DF4\u62C9\u548C\u732B\u5E08\u5085\u7684\u6DF7\u5408\u9632\u7EBF\u3002",
    controls: "\u5148\u9009\u654C\u4EBA\uFF0C\u518D\u70B9\u51FB\u4E00\u6761\u8DEF\u7EBF\u6D3E\u602A\uFF1B\u6363\u86CB\u503C\u4F1A\u81EA\u52A8\u6062\u590D\u3002\u98DE\u884C\u602A\u65E0\u89C6\u5730\u9762\u963B\u6321\u3002",
    objective: "90 \u79D2\u5185\u6467\u6BC1\u5DE6\u4FA7\u6863\u6848\u6838\u5FC3\u3002",
    starScores: [1700, 2150],
    duration: 90
  },
  bounce: {
    id: "bounce",
    name: "\u7B11\u6CE1\u5F39\u5F39\u53F0",
    description: "\u501F\u56DB\u58C1\u53CD\u5F39\uFF0C\u8BA9\u4E00\u9897\u7B11\u6CE1\u8FDE\u7EED\u51FB\u4E2D\u66F4\u591A\u76EE\u6807\u3002",
    controls: "\u4ECE\u5E95\u90E8\u5976\u86D9\u6309\u4F4F\u5E76\u62D6\u5411\u7784\u51C6\u65B9\u5411\uFF0C\u677E\u5F00\u53D1\u5C04\uFF1B\u77ED\u62D6\u53D6\u6D88\u3002",
    objective: "\u7528 6 \u679A\u7B11\u6CE1\u6E05\u9664\u5168\u90E8\u76EE\u6807\u3002",
    starScores: [1500, 2100]
  },
  catch: {
    id: "catch",
    name: "\u6708\u4E0B\u63A5\u70ED\u5EA6",
    description: "\u63A5\u4F4F\u70ED\u5EA6\uFF0C\u907F\u5F00\u6DF7\u5728\u5176\u4E2D\u7684\u65CB\u8F6C\u54C8\u57FA\u7C73\u3002",
    controls: "\u79FB\u52A8\u6307\u9488\u6216\u4F7F\u7528\u5DE6\u53F3\u65B9\u5411\u952E\uFF1B\u677E\u5F00\u65B9\u5411\u952E\u505C\u6B62\u3002",
    objective: "\u575A\u6301 45 \u79D2\u5E76\u8FBE\u5230 2200 \u5206\uFF1B\u78B0\u5230\u969C\u788D\u4F1A\u6263\u751F\u547D\u3002",
    starScores: [3200, 4400],
    duration: 45,
    targetScore: 2200
  },
  match: {
    id: "match",
    name: "\u6897\u56FE\u4E09\u6D88",
    description: "\u4EA4\u6362\u89D2\u8272\u5934\u50CF\uFF0C\u7528\u8FDE\u7EED\u6D88\u9664\u6253\u51FA\u66F4\u9AD8\u5206\u3002",
    controls: "\u4F9D\u6B21\u70B9\u51FB\u4E24\u4E2A\u76F8\u90BB\u683C\uFF0C\u6216\u628A\u4E00\u683C\u62D6\u5411\u4E0A\u4E0B\u5DE6\u53F3\u76F8\u90BB\u683C\u3002",
    objective: "24 \u6B65\u5185\u8FBE\u5230 4500 \u5206\uFF1B\u65E0\u6548\u4EA4\u6362\u4E0D\u6263\u6B65\u3002",
    starScores: [7e3, 9500],
    targetScore: 4500
  },
  pipes: {
    id: "pipes",
    name: "\u732B\u5E08\u5085\u6C34\u7BA1\u62A2\u4FEE",
    description: "\u65CB\u8F6C\u56DB\u5411\u7BA1\u5757\uFF0C\u628A\u5DE6\u4FA7\u5165\u53E3\u63A5\u5230\u53F3\u4FA7\u51FA\u53E3\u3002",
    controls: "\u70B9\u51FB\u7BA1\u5757\u987A\u65F6\u9488\u65CB\u8F6C 90\xB0\uFF1B\u901A\u6C34\u540E\u7BA1\u5757\u9501\u5B9A\u3002",
    objective: "60 \u79D2\u5185\u63A5\u901A\u7528\u6C34\u7BA1\u8DEF\u3002",
    starScores: [1800, 2300],
    duration: 60
  }
};
var REVERSE_ENEMY_KINDS = ["sticker", "hissCat", "meowl"];
var REVERSE_DURATION = 90;
var REVERSE_LAYOUT = {
  coreX: 92,
  coreHitX: 150,
  frogX: 300,
  spawnX: 1140,
  rowTop: 116,
  rowGap: 96
};
var REVERSE_ENEMY_INFO = {
  sticker: {
    id: "sticker",
    name: ENEMY_DEFS.sticker.name,
    cost: 30,
    hp: 210,
    speed: 30,
    damage: 28,
    interval: 1.05,
    flying: false
  },
  hissCat: {
    id: "hissCat",
    name: ENEMY_DEFS.hissCat.name,
    cost: 55,
    hp: 480,
    speed: 34,
    damage: 30,
    interval: 1.15,
    flying: false
  },
  meowl: {
    id: "meowl",
    name: ENEMY_DEFS.meowl.name,
    cost: 75,
    hp: 300,
    speed: 56,
    damage: 26,
    interval: 1.3,
    flying: true
  }
};
var REVERSE_GUARD_INFO = {
  milkfrog: { name: UNIT_DEFS.milkfrog.name, hp: 500, damage: 30, interval: 1.18, range: 1100, groundOnly: false, heal: 0 },
  shieldDog: { name: UNIT_DEFS.shieldDog.name, hp: 760, damage: 30, interval: 1.05, range: 72, groundOnly: true, heal: 0 },
  dragon: { name: UNIT_DEFS.dragon.name, hp: 660, damage: 54, interval: 1.05, range: 168, groundOnly: true, heal: 0 },
  manbo: { name: UNIT_DEFS.manbo.name, hp: 450, damage: 32, interval: 1.4, range: 900, groundOnly: false, heal: 0 },
  capybara: { name: UNIT_DEFS.capybara.name, hp: 1400, damage: 0, interval: 1, range: 0, groundOnly: true, heal: 0 },
  tailorCat: { name: UNIT_DEFS.tailorCat.name, hp: 380, damage: 0, interval: 3.6, range: 0, groundOnly: true, heal: 110 }
};
var REVERSE_ROW_GUARDS = [
  [["milkfrog", 0], ["capybara", 200]],
  [["dragon", 40], ["shieldDog", 180], ["manbo", -55]],
  [["manbo", 20], ["capybara", 200]],
  [["milkfrog", 0], ["shieldDog", 180], ["tailorCat", -65]],
  [["dragon", 40], ["shieldDog", 180], ["manbo", -55]]
];
var BOUNCE_SHOTS = 6;
var BOUNCE_TARGET_COUNT = 9;
var BOUNCE_MIN_DRAG = 18;
var BOUNCE_MAX_DRAG = 240;
var BOUNCE_MAX_FLIGHT = 9;
var BOUNCE_BALL_RADIUS = 12;
var BOUNCE_LAUNCHER = { x: 600, y: 540 };
var BOUNCE_BOUNDS = { left: 38, top: 38, right: 1162, bottom: 570 };
var CATCH_DURATION = 45;
var CATCH_TARGET_SCORE = 2200;
var CATCH_PLAYER_Y = 510;
var CATCH_PLAYER_MIN_X = 54;
var CATCH_PLAYER_MAX_X = ARCADE_W - 54;
var CATCH_INVULNERABLE_TIME = 1.2;
var MATCH_SIZE = 6;
var MATCH_MOVES = 24;
var MATCH_TARGET_SCORE = 4500;
var MATCH_TILES = ["milkfrog", "shieldDog", "bananaCat", "bibiRab", "manbo", "tailorCat"];
var MATCH_TILE_NAMES = {
  milkfrog: UNIT_DEFS.milkfrog.name,
  shieldDog: UNIT_DEFS.shieldDog.name,
  bananaCat: UNIT_DEFS.bananaCat.name,
  bibiRab: UNIT_DEFS.bibiRab.name,
  manbo: UNIT_DEFS.manbo.name,
  tailorCat: UNIT_DEFS.tailorCat.name
};
var PIPE_SIZE = 5;
var PIPE_DURATION = 60;
var PIPE_FLOW_TIME = 0.8;
var PIPE_MASK = { N: 1, E: 2, S: 4, W: 8 };
function random(state) {
  state.rngState = state.rngState + 1831565813 >>> 0;
  let t = state.rngState;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
function baseState(seed) {
  return {
    phase: "playing",
    elapsed: 0,
    score: 0,
    result: null,
    rngState: Number.isFinite(seed) ? seed >>> 0 : 1
  };
}
function finishArcade(state, win, finalScore = state.score) {
  if (state.result) return;
  const score = Math.max(0, Math.round(finalScore));
  let stars = 0;
  if (win) {
    stars = 1;
    const thresholds = ARCADE_DEFS[state.id].starScores;
    if (score >= thresholds[0]) stars = 2;
    if (score >= thresholds[1]) stars = 3;
  }
  state.score = score;
  state.phase = "result";
  state.result = { win, score, stars };
}
function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
function validIndex(index, length) {
  return Number.isInteger(index) && index >= 0 && index < length;
}
function createReverse(seed) {
  const state = {
    ...baseState(seed),
    id: "reverse",
    energy: 170,
    maxEnergy: 240,
    energyRegen: 18,
    selected: "sticker",
    timeLeft: REVERSE_DURATION,
    coreHp: 1900,
    coreMaxHp: 1900,
    coreDamage: 0,
    guardsBroken: 0,
    guards: [],
    enemies: [],
    nextId: 1
  };
  for (let row = 0; row < 5; row++) {
    for (const [kind, offset] of REVERSE_ROW_GUARDS[row]) {
      const info = REVERSE_GUARD_INFO[kind];
      state.guards.push({
        id: state.nextId++,
        kind,
        row,
        x: REVERSE_LAYOUT.frogX + offset,
        hp: info.hp,
        maxHp: info.hp,
        attackTimer: 0.3 + row * 0.05,
        flash: 0
      });
    }
  }
  return state;
}
function applyReverseInput(state, input) {
  if (input.type === "reverseSelect") {
    if (REVERSE_ENEMY_KINDS.includes(input.enemy)) state.selected = input.enemy;
    return;
  }
  if (input.type !== "reverseSpawn" || !Number.isInteger(input.row) || input.row < 0 || input.row >= 5) return;
  const kind = input.enemy ?? state.selected;
  if (!REVERSE_ENEMY_KINDS.includes(kind)) return;
  const info = REVERSE_ENEMY_INFO[kind];
  if (state.energy + 1e-9 < info.cost) return;
  state.energy -= info.cost;
  state.enemies.push({
    id: state.nextId++,
    kind,
    row: input.row,
    x: REVERSE_LAYOUT.spawnX,
    hp: info.hp,
    maxHp: info.hp,
    attackTimer: 0.25,
    flash: 0
  });
}
function nearestReverseEnemy(state, guard, info) {
  if (info.range <= 0) return void 0;
  let best;
  let bestDistance = Infinity;
  for (const enemy2 of state.enemies) {
    if (enemy2.row !== guard.row || enemy2.hp <= 0) continue;
    if (info.groundOnly && REVERSE_ENEMY_INFO[enemy2.kind].flying) continue;
    const ahead = enemy2.x - guard.x;
    if (ahead < 0 || ahead > info.range) continue;
    if (ahead < bestDistance || ahead === bestDistance && enemy2.id < (best?.id ?? Infinity)) {
      best = enemy2;
      bestDistance = ahead;
    }
  }
  return best;
}
function updateReverse(state, dt) {
  state.elapsed += dt;
  state.timeLeft = Math.max(0, REVERSE_DURATION - state.elapsed);
  state.energy = Math.min(state.maxEnergy, state.energy + state.energyRegen * dt);
  for (const guard of state.guards) {
    guard.flash = Math.max(0, guard.flash - dt);
    guard.attackTimer = Math.max(0, guard.attackTimer - dt);
    if (guard.attackTimer > 0) continue;
    const info = REVERSE_GUARD_INFO[guard.kind];
    if (info.heal > 0) {
      let patient;
      let worst = 0;
      for (const mate of state.guards) {
        if (mate.row !== guard.row || mate.hp >= mate.maxHp) continue;
        const missing = mate.maxHp - mate.hp;
        if (missing > worst) {
          worst = missing;
          patient = mate;
        }
      }
      if (!patient) continue;
      patient.hp = Math.min(patient.maxHp, patient.hp + info.heal);
      guard.attackTimer += info.interval;
      continue;
    }
    const target = nearestReverseEnemy(state, guard, info);
    if (!target) continue;
    target.hp -= info.damage;
    target.flash = 0.12;
    guard.attackTimer += info.interval;
  }
  for (const enemy2 of state.enemies) {
    enemy2.flash = Math.max(0, enemy2.flash - dt);
    if (enemy2.hp <= 0) continue;
    const info = REVERSE_ENEMY_INFO[enemy2.kind];
    enemy2.attackTimer = Math.max(0, enemy2.attackTimer - dt);
    let blocker;
    if (!info.flying) {
      for (const guard of state.guards) {
        if (guard.row !== enemy2.row || guard.hp <= 0 || guard.x > enemy2.x) continue;
        if (!blocker || guard.x > blocker.x) blocker = guard;
      }
    }
    const stopX = blocker ? blocker.x + 43 : REVERSE_LAYOUT.coreHitX;
    if (enemy2.x > stopX) {
      enemy2.x = Math.max(stopX, enemy2.x - info.speed * dt);
      continue;
    }
    if (enemy2.attackTimer > 0) continue;
    if (blocker) {
      blocker.hp -= info.damage;
      blocker.flash = 0.14;
    } else {
      state.coreHp = Math.max(0, state.coreHp - info.damage);
    }
    enemy2.attackTimer += info.interval;
  }
  state.enemies = state.enemies.filter((enemy2) => enemy2.hp > 0);
  const survivingGuards = state.guards.filter((guard) => guard.hp > 0);
  state.guardsBroken += state.guards.length - survivingGuards.length;
  state.guards = survivingGuards;
  state.coreDamage = state.coreMaxHp - state.coreHp;
  state.score = Math.round(state.coreDamage + state.guardsBroken * 150);
  if (state.coreHp <= 0) {
    finishArcade(state, true, state.score + Math.ceil(state.timeLeft) * 20);
  } else if (state.timeLeft <= 0) {
    finishArcade(state, false);
  }
}
function createBounceTargets(state) {
  const targets = [];
  const radii = [30, 34, 38];
  const fallback = [
    [260, 135],
    [600, 135],
    [940, 135],
    [260, 255],
    [600, 255],
    [940, 255],
    [260, 375],
    [600, 375],
    [940, 375]
  ];
  for (let i = 0; i < BOUNCE_TARGET_COUNT; i++) {
    const r = radii[Math.floor(random(state) * radii.length)];
    let placed = false;
    for (let attempt = 0; attempt < 90 && !placed; attempt++) {
      const x = BOUNCE_BOUNDS.left + r + 24 + random(state) * (BOUNCE_BOUNDS.right - BOUNCE_BOUNDS.left - 2 * r - 48);
      const y = BOUNCE_BOUNDS.top + r + 35 + random(state) * (360 - BOUNCE_BOUNDS.top - 2 * r);
      const overlaps = targets.some((target) => Math.hypot(target.x - x, target.y - y) < target.r + r + 26);
      const coversLauncher = Math.hypot(BOUNCE_LAUNCHER.x - x, BOUNCE_LAUNCHER.y - y) < r + 105;
      if (overlaps || coversLauncher) continue;
      targets.push({
        id: state.nextId++,
        kind: REVERSE_ENEMY_KINDS[Math.floor(random(state) * 3)],
        x,
        y,
        r
      });
      placed = true;
    }
    if (placed) continue;
    const point = fallback.find(([x, y]) => targets.every((target) => Math.hypot(target.x - x, target.y - y) >= target.r + r + 20));
    if (!point) {
      return fallback.map(([x, y]) => ({
        id: state.nextId++,
        kind: REVERSE_ENEMY_KINDS[Math.floor(random(state) * 3)],
        x,
        y,
        r: 30
      }));
    }
    targets.push({
      id: state.nextId++,
      kind: REVERSE_ENEMY_KINDS[Math.floor(random(state) * 3)],
      x: point[0],
      y: point[1],
      r
    });
  }
  return targets;
}
function createBounce(seed) {
  const state = {
    ...baseState(seed),
    id: "bounce",
    ballsLeft: BOUNCE_SHOTS,
    shotsFired: 0,
    hits: 0,
    targets: [],
    ball: null,
    aim: null,
    accumulator: 0,
    nextId: 1
  };
  state.targets = createBounceTargets(state);
  return state;
}
function getBounceLaunch(startX, startY, endX, endY) {
  const dx = endX - startX;
  const dy = endY - startY;
  const length = Math.hypot(dx, dy);
  const power = clamp(length / BOUNCE_MAX_DRAG, 0, 1);
  const speed = 440 + power * 400;
  return {
    length,
    power,
    vx: length > 0 ? dx / length * speed : 0,
    vy: length > 0 ? dy / length * speed : 0
  };
}
function applyBounceInput(state, input) {
  if (input.type === "bounceCancel") {
    state.aim = null;
    return;
  }
  if (input.type === "bounceStart") {
    if (state.ball || state.ballsLeft <= 0) return;
    if (Math.hypot(input.x - BOUNCE_LAUNCHER.x, input.y - BOUNCE_LAUNCHER.y) > 115) return;
    state.aim = { startX: input.x, startY: input.y, x: input.x, y: input.y };
    return;
  }
  if (!state.aim) return;
  if (input.type === "bounceMove") {
    state.aim.x = clamp(input.x, 0, ARCADE_W);
    state.aim.y = clamp(input.y, 0, ARCADE_H);
    return;
  }
  if (input.type !== "bounceRelease") return;
  if (input.x !== void 0 && Number.isFinite(input.x)) state.aim.x = clamp(input.x, 0, ARCADE_W);
  if (input.y !== void 0 && Number.isFinite(input.y)) state.aim.y = clamp(input.y, 0, ARCADE_H);
  const aim = state.aim;
  state.aim = null;
  const launch = getBounceLaunch(aim.startX, aim.startY, aim.x, aim.y);
  if (launch.length < BOUNCE_MIN_DRAG) return;
  state.ballsLeft--;
  state.shotsFired++;
  state.ball = {
    x: BOUNCE_LAUNCHER.x,
    y: BOUNCE_LAUNCHER.y - 43,
    vx: launch.vx,
    vy: launch.vy,
    age: 0,
    bounces: 0,
    combo: 0,
    hitIds: []
  };
}
var BOUNCE_STEP = 1 / 240;
function stepBounce(state) {
  state.elapsed += BOUNCE_STEP;
  const ball = state.ball;
  if (!ball) return;
  ball.age += BOUNCE_STEP;
  ball.x += ball.vx * BOUNCE_STEP;
  ball.y += ball.vy * BOUNCE_STEP;
  const r = BOUNCE_BALL_RADIUS;
  const bounds = BOUNCE_BOUNDS;
  if (ball.x - r < bounds.left) {
    ball.x = bounds.left + r;
    ball.vx = Math.abs(ball.vx);
    ball.bounces++;
  } else if (ball.x + r > bounds.right) {
    ball.x = bounds.right - r;
    ball.vx = -Math.abs(ball.vx);
    ball.bounces++;
  }
  if (ball.y - r < bounds.top) {
    ball.y = bounds.top + r;
    ball.vy = Math.abs(ball.vy);
    ball.bounces++;
  } else if (ball.y + r > bounds.bottom) {
    ball.y = bounds.bottom - r;
    ball.vy = -Math.abs(ball.vy);
    ball.bounces++;
  }
  for (const target of state.targets) {
    if (ball.hitIds.includes(target.id)) continue;
    if (Math.hypot(ball.x - target.x, ball.y - target.y) > r + target.r) continue;
    ball.hitIds.push(target.id);
    ball.combo++;
    state.hits++;
    state.score += 100 + (ball.combo - 1) * 35 + Math.min(200, ball.bounces * 20);
    state.targets = state.targets.filter((candidate) => candidate.id !== target.id);
    break;
  }
  if (state.targets.length === 0) {
    state.ball = null;
    finishArcade(state, true, state.score + state.ballsLeft * 120);
    return;
  }
  if (ball.age < BOUNCE_MAX_FLIGHT) return;
  state.ball = null;
  if (state.ballsLeft === 0) finishArcade(state, false);
}
function updateBounce(state, dt) {
  state.accumulator += dt;
  while (state.accumulator + 1e-12 >= BOUNCE_STEP && !state.result) {
    state.accumulator -= BOUNCE_STEP;
    stepBounce(state);
  }
}
function createCatch(seed) {
  return {
    ...baseState(seed),
    id: "catch",
    playerX: ARCADE_W / 2,
    pointerX: null,
    direction: 0,
    lives: 3,
    invulnerable: 0,
    combo: 0,
    bestCombo: 0,
    timeLeft: CATCH_DURATION,
    items: [],
    spawnTimer: 0.35,
    accumulator: 0,
    nextId: 1
  };
}
function applyCatchInput(state, input) {
  if (input.type === "catchMove") {
    if (!Number.isFinite(input.x)) return;
    state.pointerX = clamp(input.x, CATCH_PLAYER_MIN_X, CATCH_PLAYER_MAX_X);
    state.direction = 0;
  } else if (input.type === "catchDirection") {
    if (input.direction !== -1 && input.direction !== 0 && input.direction !== 1) return;
    state.direction = input.direction;
    state.pointerX = null;
  }
}
function spawnCatchItem(state) {
  const dangerChance = Math.min(0.3, 0.15 + state.elapsed * 25e-4);
  const roll = random(state);
  const kind = roll < dangerChance ? "hazard" : roll > 0.84 ? "gold" : "normal";
  const r = kind === "gold" ? 27 : kind === "hazard" ? 30 : 23;
  state.items.push({
    id: state.nextId++,
    kind,
    x: 65 + random(state) * (ARCADE_W - 130),
    y: -r,
    r,
    speed: 170 + random(state) * 95 + state.elapsed * 1.4,
    vx: (random(state) - 0.5) * 38
  });
}
var CATCH_STEP = 1 / 120;
function stepCatch(state) {
  const dt = Math.min(CATCH_STEP, CATCH_DURATION - state.elapsed);
  state.elapsed += dt;
  state.timeLeft = Math.max(0, CATCH_DURATION - state.elapsed);
  state.invulnerable = Math.max(0, state.invulnerable - dt);
  if (state.pointerX !== null) {
    const delta = state.pointerX - state.playerX;
    state.playerX += clamp(delta, -650 * dt, 650 * dt);
  } else {
    state.playerX += state.direction * 650 * dt;
  }
  state.playerX = clamp(state.playerX, CATCH_PLAYER_MIN_X, CATCH_PLAYER_MAX_X);
  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0 && state.elapsed < CATCH_DURATION) {
    spawnCatchItem(state);
    state.spawnTimer += Math.max(0.34, 0.72 - state.elapsed * 4e-3) + random(state) * 0.22;
  }
  const surviving = [];
  for (const item of state.items) {
    item.y += item.speed * dt;
    item.x = clamp(item.x + item.vx * dt, item.r, ARCADE_W - item.r);
    const overlaps = item.y + item.r >= CATCH_PLAYER_Y - 45 && item.y - item.r <= CATCH_PLAYER_Y + 35 && Math.abs(item.x - state.playerX) <= 55 + item.r * 0.55;
    if (overlaps) {
      if (item.kind === "hazard") {
        if (state.invulnerable <= 0) {
          state.lives--;
          state.combo = 0;
          state.invulnerable = CATCH_INVULNERABLE_TIME;
        }
      } else {
        const base = item.kind === "gold" ? 260 : 100;
        state.score += base + Math.min(20, state.combo) * (item.kind === "gold" ? 15 : 8);
        state.combo++;
        state.bestCombo = Math.max(state.bestCombo, state.combo);
      }
      if (state.lives <= 0) {
        finishArcade(state, false);
        return;
      }
      continue;
    }
    if (item.y - item.r > ARCADE_H + 20) {
      if (item.kind === "normal") state.combo = 0;
      continue;
    }
    surviving.push(item);
  }
  state.items = surviving;
  if (state.timeLeft <= 0) finishArcade(state, state.score >= CATCH_TARGET_SCORE);
}
function updateCatch(state, dt) {
  state.accumulator += dt;
  while (state.accumulator + 1e-12 >= CATCH_STEP && !state.result) {
    state.accumulator -= CATCH_STEP;
    stepCatch(state);
  }
}
var FALLBACK_MATCH_INDICES = [
  0,
  0,
  1,
  3,
  4,
  5,
  1,
  2,
  0,
  4,
  5,
  0,
  2,
  3,
  4,
  5,
  0,
  1,
  3,
  4,
  5,
  0,
  1,
  2,
  4,
  5,
  0,
  1,
  2,
  3,
  5,
  0,
  1,
  2,
  3,
  4
];
var fallbackMatchBoard = () => FALLBACK_MATCH_INDICES.map((index) => MATCH_TILES[index]);
function findMatchCells(board) {
  const found = /* @__PURE__ */ new Set();
  for (let row = 0; row < MATCH_SIZE; row++) {
    let col = 0;
    while (col < MATCH_SIZE) {
      const tile = board[row * MATCH_SIZE + col];
      let end = col + 1;
      while (tile !== null && end < MATCH_SIZE && board[row * MATCH_SIZE + end] === tile) end++;
      if (tile !== null && end - col >= 3) {
        for (let x = col; x < end; x++) found.add(row * MATCH_SIZE + x);
      }
      col = end;
    }
  }
  for (let col = 0; col < MATCH_SIZE; col++) {
    let row = 0;
    while (row < MATCH_SIZE) {
      const tile = board[row * MATCH_SIZE + col];
      let end = row + 1;
      while (tile !== null && end < MATCH_SIZE && board[end * MATCH_SIZE + col] === tile) end++;
      if (tile !== null && end - row >= 3) {
        for (let y = row; y < end; y++) found.add(y * MATCH_SIZE + col);
      }
      row = end;
    }
  }
  return found;
}
function adjacentMatchCells(a, b) {
  if (a === b || !validIndex(a, MATCH_SIZE * MATCH_SIZE) || !validIndex(b, MATCH_SIZE * MATCH_SIZE)) return false;
  const ar = Math.floor(a / MATCH_SIZE), ac = a % MATCH_SIZE;
  const br = Math.floor(b / MATCH_SIZE), bc = b % MATCH_SIZE;
  return Math.abs(ar - br) + Math.abs(ac - bc) === 1;
}
function hasMatchMove(board) {
  if (board.length !== MATCH_SIZE * MATCH_SIZE) return false;
  const copy = board.slice();
  for (let index = 0; index < copy.length; index++) {
    const row = Math.floor(index / MATCH_SIZE), col = index % MATCH_SIZE;
    for (const other of [col + 1 < MATCH_SIZE ? index + 1 : -1, row + 1 < MATCH_SIZE ? index + MATCH_SIZE : -1]) {
      if (other < 0) continue;
      [copy[index], copy[other]] = [copy[other], copy[index]];
      const valid = findMatchCells(copy).size > 0;
      [copy[index], copy[other]] = [copy[other], copy[index]];
      if (valid) return true;
    }
  }
  return false;
}
function randomMatchBoard(state) {
  const board = [];
  for (let row = 0; row < MATCH_SIZE; row++) {
    for (let col = 0; col < MATCH_SIZE; col++) {
      const candidates = MATCH_TILES.filter((tile) => {
        const horizontal = col >= 2 && board[row * MATCH_SIZE + col - 1] === tile && board[row * MATCH_SIZE + col - 2] === tile;
        const vertical = row >= 2 && board[(row - 1) * MATCH_SIZE + col] === tile && board[(row - 2) * MATCH_SIZE + col] === tile;
        return !horizontal && !vertical;
      });
      board.push(candidates[Math.floor(random(state) * candidates.length)]);
    }
  }
  return board;
}
function initialMatchBoard(state) {
  for (let attempt = 0; attempt < 40; attempt++) {
    const board = randomMatchBoard(state);
    if (findMatchCells(board).size === 0 && hasMatchMove(board)) return board;
  }
  return fallbackMatchBoard();
}
function createMatch(seed) {
  const state = {
    ...baseState(seed),
    id: "match",
    board: [],
    selected: null,
    movesLeft: MATCH_MOVES,
    movesUsed: 0,
    lastGain: 0,
    lastCascade: 0,
    reshuffles: 0
  };
  state.board = initialMatchBoard(state);
  return state;
}
function collapseMatchBoard(state, matched) {
  const next = state.board.slice();
  matched.forEach((index) => {
    next[index] = null;
  });
  for (let col = 0; col < MATCH_SIZE; col++) {
    let write = MATCH_SIZE - 1;
    for (let row = MATCH_SIZE - 1; row >= 0; row--) {
      const tile = next[row * MATCH_SIZE + col];
      if (tile === null) continue;
      next[write * MATCH_SIZE + col] = tile;
      if (write !== row) next[row * MATCH_SIZE + col] = null;
      write--;
    }
    while (write >= 0) {
      next[write * MATCH_SIZE + col] = MATCH_TILES[Math.floor(random(state) * MATCH_TILES.length)];
      write--;
    }
  }
  state.board = next;
}
function reshuffleMatch(state) {
  state.reshuffles++;
  for (let attempt = 0; attempt < 24; attempt++) {
    const board = state.board.slice();
    for (let i = board.length - 1; i > 0; i--) {
      const j = Math.floor(random(state) * (i + 1));
      [board[i], board[j]] = [board[j], board[i]];
    }
    if (findMatchCells(board).size === 0 && hasMatchMove(board)) {
      state.board = board;
      return;
    }
  }
  state.board = fallbackMatchBoard();
}
function swapMatch(state, from, to) {
  state.selected = null;
  state.lastGain = 0;
  state.lastCascade = 0;
  if (!adjacentMatchCells(from, to)) return;
  const board = state.board.slice();
  [board[from], board[to]] = [board[to], board[from]];
  if (findMatchCells(board).size === 0) return;
  state.board = board;
  state.movesLeft--;
  state.movesUsed++;
  const scoreBefore = state.score;
  for (let cascade = 0; cascade < 32; cascade++) {
    const matched = findMatchCells(state.board);
    if (matched.size === 0) break;
    state.score += matched.size * 100 * (cascade + 1);
    state.lastCascade = cascade + 1;
    collapseMatchBoard(state, matched);
  }
  if (findMatchCells(state.board).size > 0) state.board = fallbackMatchBoard();
  if (!hasMatchMove(state.board)) reshuffleMatch(state);
  state.lastGain = state.score - scoreBefore;
  if (state.score >= MATCH_TARGET_SCORE) {
    finishArcade(state, true, state.score + state.movesLeft * 80);
  } else if (state.movesLeft <= 0) {
    finishArcade(state, false);
  }
}
function applyMatchInput(state, input) {
  if (input.type === "matchSwap") {
    swapMatch(state, input.from, input.to);
    return;
  }
  if (input.type !== "matchSelect" || !validIndex(input.index, MATCH_SIZE * MATCH_SIZE)) return;
  if (state.selected === null) {
    state.selected = input.index;
  } else if (state.selected === input.index) {
    state.selected = null;
  } else if (adjacentMatchCells(state.selected, input.index)) {
    swapMatch(state, state.selected, input.index);
  } else {
    state.selected = input.index;
  }
}
function rotatePipeMask(mask, turns = 1) {
  let result = mask & 15;
  const count = (Math.floor(turns) % 4 + 4) % 4;
  for (let i = 0; i < count; i++) result = result << 1 & 15 | result >> 3;
  return result;
}
var PIPE_DIRECTIONS = [
  { bit: PIPE_MASK.N, opposite: PIPE_MASK.S, dr: -1, dc: 0 },
  { bit: PIPE_MASK.E, opposite: PIPE_MASK.W, dr: 0, dc: 1 },
  { bit: PIPE_MASK.S, opposite: PIPE_MASK.N, dr: 1, dc: 0 },
  { bit: PIPE_MASK.W, opposite: PIPE_MASK.E, dr: 0, dc: -1 }
];
function tracePipes(board, entryRow, exitRow) {
  const size = PIPE_SIZE * PIPE_SIZE;
  if (board.length !== size || !validIndex(entryRow, PIPE_SIZE) || !validIndex(exitRow, PIPE_SIZE)) {
    return { connected: false, cells: [] };
  }
  const start = entryRow * PIPE_SIZE;
  if ((board[start] & PIPE_MASK.W) === 0) return { connected: false, cells: [] };
  const visited = /* @__PURE__ */ new Set([start]);
  const queue = [start];
  for (let head = 0; head < queue.length; head++) {
    const index = queue[head];
    const row = Math.floor(index / PIPE_SIZE), col = index % PIPE_SIZE;
    for (const direction of PIPE_DIRECTIONS) {
      if ((board[index] & direction.bit) === 0) continue;
      const nr = row + direction.dr, nc = col + direction.dc;
      if (nr < 0 || nr >= PIPE_SIZE || nc < 0 || nc >= PIPE_SIZE) continue;
      const next = nr * PIPE_SIZE + nc;
      if ((board[next] & direction.opposite) === 0 || visited.has(next)) continue;
      visited.add(next);
      queue.push(next);
    }
  }
  const exit = exitRow * PIPE_SIZE + PIPE_SIZE - 1;
  return { connected: visited.has(exit) && (board[exit] & PIPE_MASK.E) !== 0, cells: [...visited].sort((a, b) => a - b) };
}
function createPipeSolution(state) {
  const masks = Array(PIPE_SIZE * PIPE_SIZE).fill(0);
  const entryRow = Math.floor(random(state) * PIPE_SIZE);
  let row = entryRow;
  masks[row * PIPE_SIZE] |= PIPE_MASK.W;
  let exitRow = entryRow;
  for (let col = 0; col < PIPE_SIZE; col++) {
    const targetRow = Math.floor(random(state) * PIPE_SIZE);
    const step = targetRow > row ? 1 : -1;
    while (row !== targetRow) {
      masks[row * PIPE_SIZE + col] |= step > 0 ? PIPE_MASK.S : PIPE_MASK.N;
      row += step;
      masks[row * PIPE_SIZE + col] |= step > 0 ? PIPE_MASK.N : PIPE_MASK.S;
    }
    masks[row * PIPE_SIZE + col] |= PIPE_MASK.E;
    if (col + 1 < PIPE_SIZE) masks[row * PIPE_SIZE + col + 1] |= PIPE_MASK.W;
    exitRow = row;
  }
  const fillers = [
    PIPE_MASK.N | PIPE_MASK.S,
    PIPE_MASK.E | PIPE_MASK.W,
    PIPE_MASK.N | PIPE_MASK.E,
    PIPE_MASK.E | PIPE_MASK.S,
    PIPE_MASK.S | PIPE_MASK.W,
    PIPE_MASK.W | PIPE_MASK.N,
    PIPE_MASK.N | PIPE_MASK.E | PIPE_MASK.S,
    PIPE_MASK.E | PIPE_MASK.S | PIPE_MASK.W,
    PIPE_MASK.S | PIPE_MASK.W | PIPE_MASK.N,
    PIPE_MASK.W | PIPE_MASK.N | PIPE_MASK.E,
    PIPE_MASK.N,
    PIPE_MASK.E,
    PIPE_MASK.S,
    PIPE_MASK.W
  ];
  const solution = masks.map((mask) => mask || fillers[Math.floor(random(state) * fillers.length)]);
  return { solution, entryRow, exitRow };
}
function createPipes(seed) {
  const state = {
    ...baseState(seed),
    id: "pipes",
    board: [],
    solution: [],
    entryRow: 0,
    exitRow: 0,
    rotations: 0,
    timeLeft: PIPE_DURATION,
    connected: false,
    flowTime: 0,
    connectedCells: []
  };
  const generated = createPipeSolution(state);
  state.solution = generated.solution;
  state.entryRow = generated.entryRow;
  state.exitRow = generated.exitRow;
  let trace = { connected: true, cells: [] };
  for (let attempt = 0; attempt < 16; attempt++) {
    state.board = state.solution.map((mask) => rotatePipeMask(mask, Math.floor(random(state) * 4)));
    trace = tracePipes(state.board, state.entryRow, state.exitRow);
    if (!trace.connected) break;
  }
  if (trace.connected) {
    const start = state.entryRow * PIPE_SIZE;
    for (let turns = 1; turns < 4; turns++) {
      const mask = rotatePipeMask(state.solution[start], turns);
      if ((mask & PIPE_MASK.W) === 0) {
        state.board[start] = mask;
        break;
      }
    }
    trace = tracePipes(state.board, state.entryRow, state.exitRow);
  }
  state.connectedCells = trace.cells;
  return state;
}
function applyPipeInput(state, input) {
  if (input.type !== "pipeRotate" || state.connected || !validIndex(input.index, PIPE_SIZE * PIPE_SIZE)) return;
  state.board[input.index] = rotatePipeMask(state.board[input.index]);
  state.rotations++;
  const trace = tracePipes(state.board, state.entryRow, state.exitRow);
  state.connectedCells = trace.cells;
  if (!trace.connected) return;
  state.connected = true;
  state.flowTime = 0;
  state.score = Math.max(100, 1e3 + Math.floor(state.timeLeft) * 20 + Math.max(0, 400 - state.rotations * 15));
}
function updatePipes(state, dt) {
  if (state.connected) {
    state.flowTime = Math.min(PIPE_FLOW_TIME, state.flowTime + dt);
    if (state.flowTime >= PIPE_FLOW_TIME) finishArcade(state, true);
    return;
  }
  state.elapsed = Math.min(PIPE_DURATION, state.elapsed + dt);
  state.timeLeft = Math.max(0, PIPE_DURATION - state.elapsed);
  if (state.timeLeft <= 0) finishArcade(state, false);
}
function createArcade(id, seed) {
  switch (id) {
    case "reverse":
      return createReverse(seed);
    case "bounce":
      return createBounce(seed);
    case "catch":
      return createCatch(seed);
    case "match":
      return createMatch(seed);
    case "pipes":
      return createPipes(seed);
  }
}
function applyArcadeInput(state, input) {
  if (state.phase !== "playing" || state.result) return;
  switch (state.id) {
    case "reverse":
      applyReverseInput(state, input);
      break;
    case "bounce":
      applyBounceInput(state, input);
      break;
    case "catch":
      applyCatchInput(state, input);
      break;
    case "match":
      applyMatchInput(state, input);
      break;
    case "pipes":
      applyPipeInput(state, input);
      break;
  }
}
function updateArcade(state, dt) {
  if (state.phase !== "playing" || state.result || !Number.isFinite(dt) || dt <= 0) return;
  switch (state.id) {
    case "reverse": {
      let remaining = dt;
      while (remaining > 1e-12 && !state.result) {
        const step = Math.min(1 / 30, remaining);
        updateReverse(state, step);
        remaining -= step;
      }
      break;
    }
    case "bounce":
      updateBounce(state, dt);
      break;
    case "catch":
      updateCatch(state, dt);
      break;
    case "match":
      state.elapsed += dt;
      break;
    case "pipes":
      updatePipes(state, dt);
      break;
  }
}

// src/game/save.ts
function emptyArcadeSave() {
  return Object.fromEntries(ARCADE_IDS.map((id) => [id, { best: 0, stars: 0 }]));
}
var KEY = "milkfrog_defense_save_v1";
var VERSION = 1;
var endlessKey = (key) => `${key}:endless_run`;
function loadEndlessCheckpoint(key) {
  try {
    const raw = localStorage.getItem(endlessKey(key));
    if (!raw) return null;
    const checkpoint = JSON.parse(raw);
    if (checkpoint?.version !== 1) return null;
    const { battle, cards: cards2, nextAt, uid, meowlKnockdowns, meowlRecoveredHeat } = checkpoint;
    const eligible = [...ENDLESS_LEVEL.cards, ...ENDLESS_LEVEL.selectableCards ?? []];
    if (Array.isArray(cards2) && cards2.includes("fragrantPenguin") && battle?.cardCds && Array.isArray(battle.units)) {
      const replacement = eligible.find((id) => !cards2.includes(id));
      cards2[cards2.indexOf("fragrantPenguin")] = replacement;
      battle.cardCds[replacement] = battle.cardCds.fragrantPenguin ?? 0;
      delete battle.cardCds.fragrantPenguin;
      for (const unit of battle.units) {
        if (unit?.defId !== "fragrantPenguin") continue;
        const hpRatio = unit.maxHp > 0 ? unit.hp / unit.maxHp : 0;
        unit.defId = replacement;
        unit.maxHp = UNIT_DEFS[replacement].hp;
        unit.hp = Math.max(0, Math.min(unit.maxHp, Math.round(hpRatio * unit.maxHp)));
        unit.atkTimer = UNIT_DEFS[replacement].interval;
        unit.attackCount = 0;
        unit.supportTimer = 0;
      }
    }
    const hasNumber = (value) => Number.isFinite(value) && value >= 0;
    const inGrid = (row, col) => Number.isInteger(row) && row >= 0 && row < ROWS && Number.isInteger(col) && col >= 0 && col < COLS;
    if (!battle || !Array.isArray(cards2) || cards2.length !== ENDLESS_LEVEL.deckSize || new Set(cards2).size !== cards2.length || !cards2.every((card) => eligible.includes(card)) || !Number.isSafeInteger(uid) || uid < 1 || nextAt !== null && !hasNumber(nextAt) || checkpoint.itemDropsThisWave !== void 0 && (!Number.isSafeInteger(checkpoint.itemDropsThisWave) || checkpoint.itemDropsThisWave < 0) || checkpoint.arenaClock !== void 0 && (!checkpoint.arenaClock || ![checkpoint.arenaClock.rhythm, checkpoint.arenaClock.pipe, checkpoint.arenaClock.music].every(hasNumber)) || ![
      battle.time,
      battle.heat,
      battle.heatTick,
      battle.heatEarned,
      battle.kills,
      battle.merges,
      meowlKnockdowns,
      meowlRecoveredHeat
    ].every(hasNumber) || !Number.isSafeInteger(battle.waveIdx) || battle.waveIdx < -1 || !Number.isSafeInteger(battle.endlessCompleted) || battle.endlessCompleted < 0 || battle.endlessCompleted !== battle.waveIdx + (nextAt === null ? 0 : 1) || ![1, 2].includes(battle.speed) || typeof battle.moveAvailable !== "boolean" || typeof battle.bossSeen !== "boolean" || !battle.cardCds || !cards2.every((card) => hasNumber(battle.cardCds[card])) || !checkpoint.challengeStats || !checkpoint.feats || !Array.isArray(checkpoint.tips) || !Array.isArray(battle.cells) || battle.cells.length !== ROWS || !battle.cells.every((row) => Array.isArray(row) && row.length === COLS && row.every((cell) => cell && Object.hasOwn(TERRAIN_INFO, cell.terrain) && hasNumber(cell.crateHp))) || !Array.isArray(battle.units) || !battle.units.every((unit) => unit && Object.hasOwn(UNIT_DEFS, unit.defId) && inGrid(unit.row, unit.col) && hasNumber(unit.hp)) || !Array.isArray(battle.enemies) || !battle.enemies.every((enemy2) => enemy2 && Object.hasOwn(ENEMY_DEFS, enemy2.defId) && inGrid(enemy2.row, 0) && enemy2.def?.id === enemy2.defId && hasNumber(enemy2.hp) && Number.isFinite(enemy2.x)) || !Array.isArray(battle.spawnQueue) || !battle.spawnQueue.every((enemy2) => enemy2 && Object.hasOwn(ENEMY_DEFS, enemy2.defId) && inGrid(enemy2.row, 0) && hasNumber(enemy2.at)) || ![battle.balls, battle.markers, battle.peels, battle.pickups].every((items) => Array.isArray(items) && items.every((item) => item && typeof item === "object"))) return null;
    return checkpoint;
  } catch {
    return null;
  }
}
function writeEndlessCheckpoint(key, checkpoint) {
  const storageKey = endlessKey(key);
  if (checkpoint) localStorage.setItem(storageKey, JSON.stringify(checkpoint));
  else localStorage.removeItem(storageKey);
}
var DEFAULT = {
  v: VERSION,
  unlocked: CAMPAIGN_ORDER.length,
  unlockedIds: [...CAMPAIGN_ORDER],
  best: {},
  pokeBest: 0,
  arcade: emptyArcadeSave(),
  settings: { volume: 0.6, reduceFlash: false }
};
function writeSave(save, key = KEY) {
  localStorage.setItem(key, JSON.stringify(save));
}
function loadSave(key = KEY) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return { data: structuredClone(DEFAULT), recovered: false };
    return { data: parseSave(JSON.parse(raw)), recovered: false };
  } catch {
    return { data: structuredClone(DEFAULT), recovered: true };
  }
}
function parseSave(value) {
  const parsed = value;
  if (typeof parsed !== "object" || parsed === null) throw new Error("bad save");
  if (parsed.v !== VERSION) throw new Error("version mismatch");
  const best = typeof parsed.best === "object" && parsed.best ? parsed.best : {};
  const challenges = typeof parsed.challenges === "object" && parsed.challenges ? parsed.challenges : {};
  const achievements = parseAchievements(parsed.achievements);
  const cleared = LEVELS.filter((level) => Number(best[level.id]) > 0);
  achievements.levelsCleared = [.../* @__PURE__ */ new Set([...achievements.levelsCleared, ...cleared.map((level) => level.id)])];
  achievements.wins = Math.max(achievements.wins, achievements.levelsCleared.length);
  achievements.threeStars = Math.max(achievements.threeStars, cleared.filter((level) => Number(best[level.id]) === 3).length);
  achievements.feats.bossVariety = new Set(LEVELS.filter((level) => achievements.levelsCleared.includes(level.id)).flatMap(campaignBosses)).size;
  achievements.bossWins = Math.max(achievements.bossWins, achievements.feats.bossVariety);
  achievements.challenges = Math.max(achievements.challenges, LEVELS.filter((level) => challenges[level.id] === true).length);
  unlockAchievements(achievements);
  const arcade = emptyArcadeSave();
  const rawArcade = typeof parsed.arcade === "object" && parsed.arcade ? parsed.arcade : {};
  for (const id of ARCADE_IDS) {
    const record = rawArcade[id];
    const best2 = typeof record?.best === "number" ? record.best : Number.NaN;
    const stars = typeof record?.stars === "number" ? record.stars : Number.NaN;
    arcade[id] = {
      best: Number.isSafeInteger(best2) ? Math.max(0, best2) : 0,
      stars: Number.isFinite(stars) ? Math.min(3, Math.max(0, Math.floor(stars))) : 0
    };
  }
  return {
    v: VERSION,
    unlocked: CAMPAIGN_ORDER.length,
    unlockedIds: [...CAMPAIGN_ORDER],
    best,
    challenges,
    decks: typeof parsed.decks === "object" && parsed.decks ? Object.fromEntries(Object.entries(parsed.decks).filter(([, deck]) => Array.isArray(deck)).map(([level, deck]) => [level, deck.filter((card) => typeof card === "string" && Object.hasOwn(UNIT_DEFS, card))])) : {},
    achievements,
    endlessBest: typeof parsed.endlessBest === "number" && Number.isSafeInteger(parsed.endlessBest) ? Math.max(0, parsed.endlessBest) : 0,
    pokeBest: typeof parsed.pokeBest === "number" && Number.isSafeInteger(parsed.pokeBest) ? Math.max(0, parsed.pokeBest) : 0,
    arcade,
    settings: {
      volume: clamp01(Number(parsed.settings?.volume ?? 0.6)),
      reduceFlash: Boolean(parsed.settings?.reduceFlash),
      danmaku: parsed.settings?.danmaku !== false
    }
  };
}
function parseAchievements(value) {
  const empty = createAchievementProgress();
  if (typeof value !== "object" || value === null) return empty;
  const progress = value;
  const known = new Set(ACHIEVEMENTS.map((a) => a.id));
  return {
    kills: Math.max(0, Number(progress.kills) || 0),
    merges: Math.max(0, Number(progress.merges) || 0),
    meowlKnockdowns: Math.max(0, Number(progress.meowlKnockdowns) || 0),
    challenges: Math.max(0, Number(progress.challenges) || 0),
    wins: Math.max(0, Number(progress.wins) || 0),
    levelsCleared: Array.isArray(progress.levelsCleared) ? progress.levelsCleared.filter((id) => typeof id === "number" && LEVELS.some((level) => level.id === id)) : [],
    bossWins: Math.max(0, Number(progress.bossWins) || 0),
    threeStars: Math.max(0, Number(progress.threeStars) || 0),
    unlocked: Array.isArray(progress.unlocked) ? [...new Set(progress.unlocked.filter((id) => known.has(id)))] : [],
    feats: Object.fromEntries(ACHIEVEMENTS.flatMap((a) => {
      if (!("feat" in a)) return [];
      const count = Number(progress.feats?.[a.feat]);
      return [[a.feat, Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0]];
    }))
  };
}
function clamp01(n) {
  if (!Number.isFinite(n)) return 0.6;
  return Math.max(0, Math.min(1, n));
}

// sim/simtest.ts
var memory = {};
globalThis.localStorage = {
  getItem: (k) => k in memory ? memory[k] : null,
  setItem: (k, v) => {
    memory[k] = v;
  },
  removeItem: (k) => {
    delete memory[k];
  },
  clear: () => {
    for (const k of Object.keys(memory)) delete memory[k];
  },
  key: () => null,
  length: 0
};
var noop = () => {
};
var fakeSfx = new Proxy(
  {},
  {
    get: () => noop
  }
);
var failures = 0;
function check(name, cond, extra = "") {
  if (cond) console.log(`  PASS ${name}`);
  else {
    failures++;
    console.log(`  FAIL ${name} ${extra}`);
  }
}
function newGame() {
  const events = [];
  const g = new Game(fakeSfx);
  g.onEvent = (e) => events.push(e);
  return { g, events };
}
function run(g, seconds, step = 1 / 60, onTick) {
  let t = 0;
  while (t < seconds && g.state === "playing") {
    g.update(step);
    t += step;
    onTick?.(t);
  }
  return t;
}
function deploy(g, id, row, col) {
  if (g.cardSelected !== id) g.selectCard(id);
  g.clickAt(cellCX(col), rowCY(row));
}
console.log("\n[1] \u90E8\u7F72 / \u70ED\u5EA6 / \u51B7\u5374\u53CD\u9988");
{
  const { g, events } = newGame();
  g.startLevel(1);
  const startingHeat = g.heat;
  check("\u9996\u5173\u5F00\u5C40\u53EF\u653E\u4E00\u53EA\u5976\u86D9\u548C\u4E09\u53EA\u5C0F\u5200\u76FE", startingHeat >= UNIT_DEFS.milkfrog.cost + 3 * UNIT_DEFS.shieldDog.cost);
  deploy(g, "milkfrog", 2, 2);
  check("\u5976\u86D9\u90E8\u7F72\u6210\u529F", g.units.length === 1 && g.units[0].defId === "milkfrog");
  check("\u90E8\u7F72\u6263\u9664\u5976\u86D9\u8D39\u7528", g.heat === startingHeat - UNIT_DEFS.milkfrog.cost, `heat=${g.heat}`);
  check("\u5361\u724C\u8FDB\u5165\u51B7\u5374", (g.cardCds.milkfrog ?? 0) > 0);
  events.length = 0;
  deploy(g, "shieldDog", 2, 2);
  const toast = events.find((e) => e.type === "toast");
  check("\u540C\u683C\u90E8\u7F72\u7ED9\u51FA\u53CD\u9988", !!toast && toast.type === "toast" && toast.text.includes("\u5DF2\u7ECF\u6709\u5B88\u536B"));
  g.addHeat(100);
  deploy(g, "shieldDog", 1, 1);
  check("\u7B2C\u4E8C\u53EA\u5B88\u536B\u90E8\u7F72\u6210\u529F", g.units.length === 2);
  check("\u5931\u8D25\u90E8\u7F72\u514D\u6263\u8D39\uFF0C\u6210\u529F\u90E8\u7F72\u53EA\u6263\u4E00\u6B21", g.heat === startingHeat + 100 - UNIT_DEFS.milkfrog.cost - UNIT_DEFS.shieldDog.cost, `heat=${g.heat}`);
  g.restart();
  check("\u91CD\u5F00\u540E\u6E05\u7A7A\u5355\u4F4D", g.units.length === 0);
  check("\u91CD\u5F00\u540E\u70ED\u5EA6\u590D\u4F4D", g.heat === startingHeat && g.time === 0);
}
console.log("\n[2] \u5976\u86D9\u6280\u80FD\u6253\u65AD\u4E0E\u51B7\u5374\u9632\u8FDE\u70B9");
{
  const { g, events } = newGame();
  g.startLevel(1);
  g.addHeat(500);
  deploy(g, "milkfrog", 2, 2);
  const frog = g.units[0];
  const e = g;
  e.spawnEnemy("hissCat", 2);
  const cat = g.enemies[g.enemies.length - 1];
  cat.x = cellCX(4);
  cat.state = "charge";
  cat.stateT = 1.8;
  cat.chargeT = 1.8;
  g.selectedUnitId = frog.id;
  g.useSkill(frog);
  check("\u5927\u62DB\u5148\u9501\u5B9A\u76EE\u6807\u5E76\u84C4\u529B", frog.frogShot?.skill === true && frog.frogShot.target === cat.id && cat.hp === cat.maxHp);
  run(g, FROG_WINDUP + 0.05);
  check("\u84C4\u529B\u654C\u4EBA\u88AB\u6253\u65AD", cat.state === "stun", cat.state);
  check("\u6280\u80FD\u8FDB\u5165\u51B7\u5374", frog.skillTimer > 10);
  const cdBefore = frog.skillTimer;
  events.length = 0;
  g.useSkill(frog);
  const t = events.find((x) => x.type === "toast" && x.text.includes("\u51B7\u5374"));
  check("\u51B7\u5374\u4E2D\u70B9\u51FB\u6709\u53CD\u9988", !!t);
  check("\u51B7\u5374\u65F6\u95F4\u672A\u88AB\u91CD\u7F6E", Math.abs(frog.skillTimer - cdBefore) < 1e-3);
}
console.log("\n[\u5976\u86D9\u53F3\u5411\u5355\u4F53\u653B\u51FB\u4E0E\u8054\u52A8]");
{
  const { g } = newGame();
  g.startLevel(1);
  deploy(g, "milkfrog", 2, 4);
  const frog = g.units[0];
  const setup = g;
  const makeEnemy = (id, row, x) => {
    setup.spawnEnemy(id, row);
    const enemy2 = g.enemies.at(-1);
    enemy2.x = x;
    return enemy2;
  };
  const behind = makeEnemy("sticker", 2, cellCX(0));
  const far = makeEnemy("hissCat", 2, cellCX(8));
  const side = makeEnemy("sticker", 1, cellCX(4));
  const owl = makeEnemy("meowl", 2, cellCX(7));
  run(g, 0.4);
  check("\u5976\u86D9\u5148\u8F6C\u5411\u84C4\u529B\u5E76\u9501\u5B9A\u524D\u65B9\u5355\u4E2A\u654C\u4EBA", frog.state === "attack" && frog.frogShot?.target === owl.id);
  run(g, 0.16);
  const damage = UNIT_DEFS.milkfrog.dmg;
  check("\u666E\u653B\u4E0D\u4F1A\u51FB\u4E2D\u8EAB\u540E\u6216\u5176\u4ED6\u884C", behind.hp === behind.maxHp && side.hp === side.maxHp);
  check("\u666E\u653B\u53EA\u6253\u524D\u65B9\u6700\u8FD1\u4E00\u4E2A\u76EE\u6807\uFF0C\u7A7A\u4E2D\u4F24\u5BB3\u4E3A 75%", far.hp === far.maxHp && owl.maxHp - owl.hp === Math.round(damage * FROG_AIR_DAMAGE));
  far.state = "charge";
  far.stateT = 2;
  g.useSkill(frog);
  check("\u4E3B\u52A8\u6280\u4F18\u5148\u9501\u5B9A\u84C4\u529B\u76EE\u6807", frog.frogShot?.target === far.id);
  const firstRelease = frog.frogShot.at;
  setup.cueFrog({ ...frog, id: 999, defId: "manbo" }, frog);
  setup.cueFrog({ ...frog, id: 998, defId: "manbo" }, frog);
  check("\u66FC\u6CE2\u4EC5\u50AC\u7B11\u4E00\u6B21", Math.abs(firstRelease - frog.frogShot.at - 0.14) < 1e-3);
  run(g, FROG_WINDUP + 0.04);
  check("\u4E3B\u52A8\u6280\u53EA\u6253\u65AD\u4E00\u4E2A\u76EE\u6807\u5E76\u6302\u91D1\u8272\u7B11\u6CE1", far.laughMark?.left === 3 && far.laughMark.golden && far.maxHp - far.hp === 70 && behind.hp === behind.maxHp && owl.maxHp - owl.hp === Math.round(damage * FROG_AIR_DAMAGE));
  const guard = { ...frog, defId: "rockShield", hp: 1e3 };
  setup.enemyHitGuard(far, guard);
  setup.enemyHitGuard(far, guard);
  check("\u5CA9\u76FE\u501F\u6CE1\u4E00\u6B21\u51CF\u4F24\uFF0C\u540C\u4E00\u6807\u8BB0\u4E0D\u4F1A\u91CD\u590D\u89E6\u53D1", Math.abs(1e3 - guard.hp - far.def.dmg * 0.75 * 1.55) < 1e-3 && Number(far.laughMark?.left) === 2 && g.effects.some((effect) => effect.kind === "frogGuard"));
  far.laughMark.left = 3;
  for (let i = 0; i < 3; i++) setup.fireFrog(frog, far, false);
  check("\u540C\u4E00\u76EE\u6807\u8FDE\u7EED\u5F15\u7206\u4E09\u7C92\u7B11\u6CE1\u8BA1\u5165\u6210\u5C31", setup.resultData(false).feats.frogFullMarks === 1);
  frog.skillTimer = 0;
  frog.state = "idle";
  far.state = "charge";
  g.useSkill(frog);
  far.x = cellCX(0);
  run(g, 0.04);
  check("\u9501\u5B9A\u76EE\u6807\u7ED5\u5230\u5DE6\u4FA7\u540E\u5927\u62DB\u53D6\u6D88\u5E76\u4FDD\u7559\u51B7\u5374", !frog.frogShot && frog.skillTimer === 0);
}
console.log("\n[\u5361\u76AE\u5DF4\u62C9\u4E09\u6863\u6C34\u6D6A\u4E0E\u6210\u5C31\u8FC1\u79FB]");
{
  const { g, events } = newGame();
  g.startLevel(3);
  deploy(g, "milkfrog", 1, 4);
  deploy(g, "capybara", 2, 4);
  const [frog, capy] = g.units;
  const setup = g;
  setup.spawnEnemy("mirrorDog", 2);
  const enemy2 = g.enemies.at(-1);
  enemy2.x = cellCX(5);
  enemy2.state = "charge";
  setup.hurtGuard(capy, 16);
  setup.hurtGuard(capy, 16);
  check("\u540C\u79D2\u8FDE\u51FB\u53EA\u84C4\u4E00\u683C\u6C34", capy.water === 1);
  g.useSkill(capy);
  check("\u5361\u76AE\u5DF4\u62C9\u6CA1\u6709\u4E3B\u52A8\u6280\u80FD\uFF0C\u672A\u6EE1\u6C34\u4E0D\u4F1A\u6CFC\u6D6A", !UNIT_DEFS.capybara.skill && capy.water === 1);
  g.time += 1.01;
  setup.hurtGuard(capy, 16);
  g.time += 1.01;
  setup.hurtGuard(capy, 16);
  const before = enemy2.x;
  g.update(1 / 60);
  check(
    "\u6EE1\u4E09\u683C\u540E\u81EA\u52A8\u55B7\u51FA\u5E76\u51FB\u9000\uFF0C\u90BB\u884C\u5976\u86D9\u63A5\u5E94\u65F6\u81EA\u52A8\u6362\u884C",
    enemy2.x > before && Number(enemy2.row) === 1 && Number(capy.water) === 0
  );
  check("\u6EE1\u6C34\u9001\u6765\u7684\u654C\u4EBA\u4F18\u5148\u5206\u7ED9\u53F3\u5411\u5976\u86D9", enemy2.frogDelivery?.to === frog.id && g.frogTarget(frog)?.id === enemy2.id);
  setup.damageEnemy(enemy2, 999);
  check("\u6362\u884C\u540E\u53CA\u65F6\u51FB\u6740\u8BA1\u5165\u8054\u52A8", setup.resultData(false).feats.washFinishes === 1 && events.some((event) => event.type === "reaction" && event.key === "splash"));
  const oldSave = parseSave({ v: 1, best: { 3: 3, 6: 3 }, challenges: { 2: true } });
  check("\u65E7\u5B58\u6863\u8865\u8BB0\u53CC\u9996\u9886\u4E0E\u6311\u6218\u6210\u5C31\u8FDB\u5EA6", oldSave.achievements?.unlocked.includes("boss-pair") === true && oldSave.achievements.challenges === 1 && oldSave.achievements.threeStars === 2);
}
console.log("\n[\u4E24\u573A\u9996\u9886\u91CD\u62DB]");
for (const level of [3, 6]) {
  const { g } = newGame();
  g.startLevel(level);
  deploy(g, "shieldDog", 2, 3);
  g.addHeat(150);
  deploy(g, "dragon", 2, 4);
  const back = g.units[0];
  const front = g.units[1];
  const setup = g;
  setup.spawnBoss(level === 3 ? "bossFrog" : "bossCat");
  const boss = g.boss;
  boss.phase = 2;
  boss.chargeRows = [2, 1];
  check("\u534A\u8840\u91CD\u62DB\u9884\u8B66\u81F3\u5C11\u4E24\u79D2", setup.tryBossMove(boss) && boss.chargeT >= 2);
  const health = [back.hp, front.hp];
  setup.releaseBossAttack(boss);
  if (level === 3) check("\u7838\u6CE1\u547D\u4E2D\u4E24\u4E2A\u9884\u8B66\u683C\u5E76\u77ED\u65F6\u51CF\u901F", health[0] - back.hp === 55 && health[1] - front.hp === 55 && back.wetT > 0);
  else check("\u732B\u6251\u53EA\u4F24\u6700\u524D\u9762\u7684\u5B88\u536B\u5E76\u9732\u51FA\u7834\u7EFD", back.hp === health[0] && health[1] - front.hp === 90 && boss.weakT > 0);
  boss.chargeRows = [2, 1];
  check("\u4E24\u4E2A\u91CD\u62DB\u4E4B\u95F4\u7A7F\u63D2\u666E\u901A\u653B\u51FB", !setup.tryBossMove(boss));
  check("\u65B0\u62DB\u9884\u8B66\u81F3\u5C11 2.5 \u79D2", setup.tryBossMove(boss) && boss.chargeT >= 2.5 && boss.move === (level === 3 ? "bubbleRoll" : "backSwipe"));
  const beforeNewMove = [back.hp, front.hp];
  if (level === 6) {
    g.selectedUnitId = back.id;
    g.beginMove();
    g.clickAt(cellCX(back.col + 1), rowCY(back.row - 1));
  }
  setup.releaseBossAttack(boss);
  check(
    level === 3 ? "\u6EDA\u6CE1\u53EA\u547D\u4E2D\u9884\u8B66\u884C\u6700\u524D\u6392" : "\u659C\u5411\u79FB\u9632\u53EF\u8EB2\u56DE\u8EAB\u6293",
    back.hp === beforeNewMove[0] && front.hp === beforeNewMove[1] - (level === 3 ? 78 : 52)
  );
}
console.log("\n[3] \u5C0F\u5200\u76FE\u53CC\u8DEF\u7EBF\u5408\u6210");
{
  const { g } = newGame();
  g.startLevel(1);
  g.addHeat(500);
  deploy(g, "shieldDog", 1, 3);
  run(g, 5);
  deploy(g, "shieldDog", 1, 4);
  const a = g.units.find((u) => u.col === 3);
  check("\u53EF\u5408\u6210\u5224\u5B9A", g.canMerge(a));
  g.mergeRoute(a, "rock", true);
  const rock = g.units.find((u) => u.defId === "rockShield");
  check("\u5CA9\u76FE\u751F\u6210\u5728\u4FDD\u7559\u683C", !!rock && rock.row === 1 && rock.col === 3);
  check("\u53E6\u4E00\u683C\u817E\u7A7A", !g.units.some((u) => u.col === 4));
  g.addHeat(500);
  run(g, 6);
  deploy(g, "shieldDog", 3, 3);
  run(g, 5);
  deploy(g, "shieldDog", 3, 4);
  const b = g.units.find((u) => u.row === 3 && u.col === 4);
  g.mergeRoute(b, "wind", false);
  const wind = g.units.find((u) => u.defId === "windShield");
  check("\u75BE\u98CE\u751F\u6210\u5728\u76F8\u90BB\u683C", !!wind && wind.col === 3);
  check("\u5CA9\u76FE\u51CF\u4F24\u5C5E\u6027", UNIT_DEFS.rockShield.hp === 1800);
}
console.log("\n[4] Meowl \u4FEF\u51B2\u5077\u70ED\u5EA6\u4E0E\u51FB\u6740\u8FD4\u8FD8");
{
  const { g } = newGame();
  g.startLevel(2);
  g.addHeat(100);
  const e = g;
  e.spawnEnemy("meowl", 2);
  const owl = g.enemies[g.enemies.length - 1];
  owl.x = 800;
  owl.chargeTimer = 0;
  const heatBefore = g.heat;
  g.update(1 / 60);
  run(g, 2);
  check("Meowl \u8FDB\u5165\u4FEF\u51B2/\u843D\u5730", owl.state === "ground" || owl.state === "dive", owl.state);
  check("\u70ED\u5EA6\u88AB\u53FC\u8D70", g.heat < heatBefore, `heat=${g.heat} before=${heatBefore}`);
  check("\u8BB0\u5F55\u88AB\u5077\u70ED\u5EA6", owl.stolen > 0, `stolen=${owl.stolen}`);
  const stolen = owl.stolen;
  const heatNow = g.heat;
  g.damageEnemy(owl, 9999);
  check("\u51FB\u6740 Meowl \u8FD4\u8FD8\u70ED\u5EA6", g.heat === heatNow + stolen, `heat=${g.heat}`);
  check("Meowl \u5DF2\u79FB\u9664", !g.enemies.some((x) => x.id === owl.id));
}
console.log("\n[\u9632\u7A7A\u6253\u6CD5]");
for (const support of ["shieldDog", "manbo"]) {
  const { g } = newGame();
  g.startLevel(2);
  g.level.waves = [];
  const row = 1;
  deploy(g, "milkfrog", row, 6);
  deploy(g, support, row, 7);
  check(`${support} \u9632\u7A7A\u9635\u5BB9\u6210\u529F\u90E8\u7F72`, g.units.length === 2);
  const setup = g;
  setup.spawnEnemy("meowl", row);
  const owl = g.enemies[0];
  const heatBefore = g.heat;
  run(g, 0.56);
  const openingDamage = Math.round(UNIT_DEFS.milkfrog.dmg * FROG_AIR_DAMAGE) + (support === "manbo" ? Math.round(UNIT_DEFS.manbo.dmg * AIR_DAMAGE) : 0);
  check(`${support} \u9AD8\u7A7A\u547D\u4E2D\u89C4\u5219`, owl.maxHp - owl.hp === openingDamage);
  run(g, 3.54);
  check(`${support} \u843D\u70B9\u4E0E\u6362\u884C\u8DEF\u7EBF\u63D0\u524D\u786E\u5B9A`, owl.state === "ground" && owl.stateT > MEOWL_GROUND_TIME - 0.3 && Math.abs((owl.nextFlightRow ?? row) - row) === 1);
  run(g, 4);
  check(support === "shieldDog" ? "\u5976\u86D9\u914D\u5408\u5200\u76FE\u5B88\u843D\u70B9\u53EF\u51FB\u843D" : "\u4E24\u540D\u9632\u7A7A\u5B88\u536B\u534F\u540C\u53EF\u51FB\u843D", owl.hp <= 0, `hp=${owl.hp}`);
  check(`${support} \u51FB\u843D\u8FD4\u8FD8\u88AB\u53FC\u8D70\u7684\u70ED\u5EA6`, g.heat >= heatBefore);
}
console.log("\n[\u94F2\u9664\u8FD4\u8FD8\u4E0E\u8865\u4F4D]");
{
  const { g } = newGame();
  g.startLevel(1);
  deploy(g, "milkfrog", 2, 2);
  const frog = g.selectedUnit;
  const heat = g.heat;
  const cooldown = g.cardCds.milkfrog;
  g.togglePause();
  check("\u6682\u505C\u65F6\u4E0D\u80FD\u94F2\u9664", !g.shovelUnit(frog) && g.heat === heat);
  g.togglePause();
  check("\u94F2\u9664\u5976\u86D9\u8FD4\u8FD8 20 \u70ED\u5EA6\u4E14\u53EA\u8FD4\u8FD8\u4E00\u6B21", g.shovelUnit(frog) && !g.shovelUnit(frog) && g.heat === heat + 20);
  check("\u94F2\u9664\u7ACB\u5373\u817E\u7A7A\u683C\u5B50\uFF0C\u4FDD\u7559\u539F\u5361\u51B7\u5374\u4E0E\u79FB\u9632\u6B21\u6570", !g.placementIssue(2, 2, "shieldDog") && g.cardCds.milkfrog === cooldown && g.moveAvailable && !g.selectedUnit);
  deploy(g, "shieldDog", 2, 2);
  check("\u80FD\u5728\u539F\u683C\u7ACB\u5373\u8865\u53E6\u4E00\u5F20\u5361", g.selectedUnit?.defId === "shieldDog");
  check("\u5408\u6210\u5B88\u536B\u8FD4\u8FD8\u56FA\u5B9A 15 \u70ED\u5EA6", g.shovelRefund({ ...frog, defId: "demonFrog" }) === 15);
}
console.log("\n[\u79FB\u9632\u4E0E\u63D0\u524D\u8FCE\u6218]");
{
  const { g } = newGame();
  g.startLevel(1);
  deploy(g, "milkfrog", 2, 2);
  const unit = g.units[0];
  unit.hp -= 75;
  unit.skillTimer = 4;
  check("\u4E2D\u592E\u7A7A\u4F4D\u652F\u6301\u516B\u65B9\u5411\u79FB\u9632", [-1, 0, 1].flatMap((r) => [-1, 0, 1].map((c) => [r, c])).filter(([r, c]) => !g.moveIssue(unit.row + r, unit.col + c)).length === 8);
  g.beginMove();
  g.clickAt(cellCX(4), rowCY(1));
  check("\u9519\u683C\u4E0D\u4F1A\u6D88\u8017\u79FB\u9632\u6B21\u6570", unit.row === 2 && g.moveAvailable);
  g.clickAt(cellCX(3), rowCY(1));
  check("\u659C\u5411\u79FB\u9632\u4FDD\u7559\u751F\u547D\u4E0E\u51B7\u5374", unit.row === 1 && unit.col === 3 && unit.hp === unit.maxHp - 75 && unit.skillTimer === 4 && !g.moveAvailable);
  g.beginMove();
  check("\u672C\u6CE2\u4E0D\u80FD\u518D\u79FB\u9632", !g.moving);
  g.advanceWave();
  check("\u53EF\u63D0\u524D\u5F00\u7B2C\u4E00\u6CE2\u4E14\u4E0D\u4F1A\u91CD\u590D\u5165\u961F", g.waveIdx === 0 && g.spawnQueue.length === 2 && !g.canAdvanceWave);
  g.advanceWave();
  check("\u654C\u4EBA\u672A\u6E05\u9664\u65F6\u4E0D\u53EF\u91CD\u590D\u5F00\u6CE2", g.waveIdx === 0 && g.spawnQueue.length === 2);
  run(g, (g.level?.waves[1].at ?? 0) + 0.2);
  check("\u7B2C\u4E8C\u6CE2\u5F00\u59CB\u6062\u590D\u79FB\u9632\u6B21\u6570", g.waveIdx === 1 && g.moveAvailable);
  g.restart();
  check("\u91CD\u5F00\u6E05\u7A7A\u79FB\u9632\u4E0E\u5F00\u6CE2\u72B6\u6001", !g.moving && g.moveAvailable && g.waveIdx === -1);
}
console.log("\n[\u673A\u5236\u5173\u5F00\u573A]");
{
  const { g, events } = newGame();
  g.startLevel(1);
  deploy(g, "milkfrog", 2, 2);
  deploy(g, "shieldDog", 2, 5);
  check("\u63A8\u8350\u9635\u5F62\u6446\u597D\u540E\u7ACB\u5373\u7ED9\u51FA\u53CD\u9988", events.some((event) => event.type === "toast" && event.text.startsWith("\u9632\u7EBF\u6446\u597D\u4E86")));
  run(g, (g.level?.waves[0].at ?? 0) + 0.2);
  check("\u7B2C\u4E00\u53EA\u6F14\u7EC3\u654C\u4EBA\u4ECE\u7B2C 3 \u884C\u8FD1\u5904\u5165\u573A", g.enemies.length === 1 && g.enemies[0].row === 2 && g.enemies[0].x < cellCX(8));
  g.startLevel(8);
  deploy(g, "milkfrog", 3, 1);
  const setup = g;
  g.clickAt(cellCX(4), rowCY(2));
  check("\u6C34\u7BA1\u7A7A\u8F6C\u4E0D\u4F1A\u6D88\u8017\u673A\u4F1A", g.nextPipePulse === 16);
  g.time = 6;
  setup.spawnEnemy("sticker", 2, 4);
  const first = g.enemies[0];
  g.clickAt(cellCX(4), rowCY(2));
  check("\u624B\u52A8\u653E\u6C34\u7ACB\u523B\u63A8\u5165\u90BB\u884C\u5E76\u91CD\u65B0\u8BA1\u65F6", first.row === 3 && Number(g.nextPipePulse) === 22);
  setup.spawnEnemy("sticker", 2, 4);
  const next = g.enemies[1];
  g.clickAt(cellCX(4), rowCY(2));
  check("\u6062\u590D\u6C34\u538B\u524D\u4E0D\u80FD\u8FDE\u7EED\u653E\u6C34", next.row === 2);
  g.startLevel(9);
  const box = g.cells[2][5];
  const startingHp = box.crateHp;
  deploy(g, "tailorCat", 2, 4);
  run(g, 2);
  check("\u5DE5\u5177\u7BB1\u5F00\u5C40\u53D7\u635F\uFF0C\u4E0E\u732B\u5E08\u5085\u914D\u5408\u53EF\u5728\u7B2C\u4E00\u6CE2\u524D\u5B8C\u6210\u62A2\u4FEE", box.crateHp > startingHp && events.some((event) => event.type === "toast" && event.text.startsWith("\u62A2\u4FEE\u6210\u529F")));
}
console.log("\n[\u8F85\u52A9\u8BA1\u65F6\u4E0E\u955C\u50CF\u5200\u76FE]");
{
  const { g } = newGame();
  g.startLevel(3);
  deploy(g, "shieldDog", 3, 2);
  deploy(g, "tailorCat", 3, 1);
  const [dog, cat] = g.units;
  dog.hp -= 200;
  run(g, 0.4);
  check("\u732B\u5E08\u5085\u5F00\u59CB\u8BFB\u6761", cat.state === "channel" && cat.stateT > TAILOR_CHANNEL_TIME - 0.12);
  run(g, 0.7);
  check("\u6CBB\u7597\u4E0D\u4F1A\u5728 0.7 \u79D2\u540E\u63D0\u524D\u5B8C\u6210", cat.state === "channel" && dog.hp === dog.maxHp - 200);
  run(g, 0.55);
  check("\u8BFB\u5B8C\u6CBB\u7597\u751F\u6548", dog.hp === dog.maxHp - 60);
  const setup = g;
  setup.spawnEnemy("mirrorDog", 3);
  const mirror = g.enemies.at(-1);
  mirror.x = cellCX(2) + 60;
  mirror.hp = 1e4;
  run(g, 1.25);
  check("\u955C\u50CF\u5200\u76FE\u7B2C\u4E00\u6B21\u6251\u51FB\u540E\u8FDB\u5165\u51B7\u5374", mirror.blockT > 5.5 && mirror.state !== "charge");
  run(g, 6);
  check("\u51B7\u5374\u540E\u955C\u50CF\u5200\u76FE\u80FD\u518D\u6B21\u4E3E\u76FE", mirror.state === "charge");
}
console.log("\n[5] \u9996\u9886\u4E24\u9636\u6BB5 / \u62CD\u6253\u6807\u8BB0 / \u7834\u7EFD");
{
  const { g } = newGame();
  g.startLevel(3);
  g.addHeat(2e3);
  deploy(g, "milkfrog", 1, 6);
  deploy(g, "rooster", 2, 6);
  const boss = g.boss;
  check("\u9996\u9886\u5B58\u5728", !!boss && boss.hp === 3500);
  g.damageEnemy(boss, 1800);
  g.update(1 / 60);
  check("\u534A\u8840\u8FDB\u5165\u7B2C\u4E8C\u9636\u6BB5", boss.phase === 2);
  run(g, 1.5);
  check("\u51FA\u73B0\u4E09\u4E2A\u62CD\u6253\u6807\u8BB0", g.markers.length === 3, `markers=${g.markers.length}`);
  const gold = g.markers.find((m) => m.designated);
  const hpBefore = boss.hp;
  boss.move = "bubble";
  boss.chargeT = 1.1;
  g.clickAt(gold.x, gold.y);
  check("\u62CD\u4E2D\u91D1\u8272\u6807\u8BB0\u53D6\u6D88\u7838\u6CE1\u5E76\u8FDB\u5165\u7834\u7EFD", boss.weakT > 5.5 && boss.chargeT === 0 && boss.move === void 0);
  g.damageEnemy(boss, 100, false);
  check("\u7834\u7EFD\u671F\u95F4\u4F24\u5BB3\u7FFB\u500D", Math.abs(hpBefore - 200 - boss.hp) < 0.01, `hp=${boss.hp}`);
}
console.log("\n[6] \u6682\u505C\u51BB\u7ED3 / \u7ED3\u7B97 / \u5B58\u6863");
{
  const { g, events } = newGame();
  g.startLevel(1);
  run(g, 1);
  const timeBefore = g.time;
  g.togglePause();
  run(g, 3);
  check("\u6682\u505C\u51BB\u7ED3\u6218\u6597\u8BA1\u65F6", Math.abs(g.time - timeBefore) < 1e-6, `${g.time} vs ${timeBefore}`);
  g.togglePause();
  run(g, 0.5);
  check("\u6062\u590D\u540E\u8BA1\u65F6\u7EE7\u7EED", g.time > timeBefore);
  const enemies = g;
  enemies.spawnEnemy("sticker", 1);
  g.enemies[0].x = BOARD_X - 15;
  run(g, 1.5);
  const lose = events.find((e) => e.type === "result");
  check("\u7B2C\u4E00\u53EA\u5730\u9762\u654C\u4EBA\u8FDB\u95E8\u5224\u8D1F\u5E76\u6807\u51FA\u5931\u5B88\u884C", lose?.type === "result" && !lose.data.win && lose.data.breach?.row === 1);
  g.restart();
  enemies.spawnEnemy("meowl", 3);
  g.enemies[0].x = BOARD_X - 15;
  run(g, 1.5);
  const flewIn = events.filter((e) => e.type === "result").pop();
  check("\u98DE\u884C\u602A\u8D8A\u8FC7\u5165\u53E3\u540C\u6837\u5224\u8D1F", flewIn?.type === "result" && !flewIn.data.win && flewIn.data.breach?.enemy === "Meowl");
  g.restart();
  g.debugWin();
  run(g, 1.5);
  const win = events.filter((e) => e.type === "result").pop();
  check("\u6E05\u7A7A\u540E\u5224\u80DC\u5E76\u83B7\u4E09\u661F", win?.type === "result" && win.data.win && win.data.stars === 3);
  writeSave({ v: 1, unlocked: 3, best: { 1: 3, 2: 2 }, settings: { volume: 0.4, reduceFlash: true } });
  const loaded = loadSave();
  check(
    "\u5B58\u6863\u8BFB\u5199\u4E00\u81F4",
    loaded.data.unlocked === LEVELS.length && loaded.data.unlockedIds?.includes(3) === true && loaded.data.unlockedIds?.includes(4) === true && loaded.data.best[2] === 2 && loaded.data.settings.reduceFlash === true,
    JSON.stringify(loaded.data)
  );
  writeSave({ v: 1, unlocked: 3, best: { 3: 2 }, settings: { volume: 0.4, reduceFlash: true } });
  const expanded = loadSave().data;
  check("\u65E7\u7248\u7B2C\u4E09\u5173\u901A\u5173\u5B58\u6863\u89E3\u9501\u65B0\u5173\u5E76\u4FDD\u7559\u661F\u7EA7", expanded.unlocked === LEVELS.length && expanded.best[3] === 2);
  writeSave({ ...expanded, unlocked: 6, unlockedIds: [1, 2, 4, 7, 8, 5], challenges: { 4: true, 5: true } });
  check(
    "\u65B0\u5173\u89E3\u9501\u548C\u6311\u6218\u52CB\u7AE0\u53EF\u91CD\u65B0\u8BFB\u53D6",
    loadSave().data.unlocked === LEVELS.length && loadSave().data.unlockedIds?.includes(5) === true && loadSave().data.challenges?.[5] === true,
    JSON.stringify(loadSave().data)
  );
  memory["milkfrog_defense_save_v1"] = '{"v":99,"unlocked":"x"}';
  const broken = loadSave();
  check("\u7248\u672C\u4E0D\u7B26\u56DE\u9000\u9ED8\u8BA4", broken.data.unlocked === LEVELS.length && broken.recovered === true);
  memory["milkfrog_defense_save_v1"] = "not-json";
  const broken2 = loadSave();
  check("\u635F\u574F\u5B58\u6863\u56DE\u9000\u9ED8\u8BA4", broken2.recovered === true && broken2.data.best && typeof broken2.data.best === "object");
}
var PLANS = {
  1: {
    steps: [
      { id: "milkfrog", row: 2, col: 2 },
      { id: "shieldDog", row: 1, col: 5 },
      { id: "shieldDog", row: 3, col: 5 },
      { id: "shieldDog", row: 0, col: 5 },
      { id: "shieldDog", row: 4, col: 5 },
      { id: "shieldDog", row: 2, col: 5 },
      { id: "shieldDog", row: 1, col: 4 },
      { id: "shieldDog", row: 3, col: 4 },
      { id: "shieldDog", row: 0, col: 4 },
      { id: "shieldDog", row: 4, col: 4 }
    ]
  },
  2: {
    steps: [
      { id: "milkfrog", row: 2, col: 2 },
      { id: "bananaCat", row: 2, col: 3 },
      { id: "shieldDog", row: 3, col: 5 },
      { id: "manbo", row: 2, col: 6 },
      { id: "shieldDog", row: 4, col: 5 },
      { id: "shieldDog", row: 0, col: 5 },
      { id: "bibiRab", row: 2, col: 1 },
      { id: "shieldDog", row: 1, col: 7 },
      { id: "shieldDog", row: 0, col: 6 },
      { id: "shieldDog", row: 3, col: 6 },
      { id: "shieldDog", row: 2, col: 7 },
      { id: "shieldDog", row: 4, col: 6 },
      { id: "shieldDog", row: 1, col: 6 }
    ]
  },
  3: {
    steps: [
      { id: "milkfrog", row: 1, col: 6 },
      { id: "rooster", row: 2, col: 4 },
      { id: "dragon", row: 2, col: 7 },
      { id: "shieldDog", row: 3, col: 5 },
      { id: "shieldDog", row: 4, col: 5 },
      { id: "capybara", row: 3, col: 4 },
      { id: "manbo", row: 2, col: 6 },
      { id: "tailorCat", row: 0, col: 5 },
      { id: "bananaCat", row: 0, col: 3 },
      { id: "shieldDog", row: 2, col: 3 },
      { id: "shieldDog", row: 4, col: 3 },
      { id: "shieldDog", row: 0, col: 7 },
      { id: "shieldDog", row: 1, col: 5 }
    ]
  },
  4: {
    steps: [
      { id: "shieldDog", row: 2, col: 6 },
      { id: "rooster", row: 2, col: 4 },
      { id: "shieldDog", row: 1, col: 6 },
      { id: "milkfrog", row: 0, col: 2 },
      { id: "shieldDog", row: 3, col: 6 },
      { id: "rooster", row: 3, col: 4 },
      { id: "rooster", row: 1, col: 4 },
      { id: "milkfrog", row: 4, col: 2 },
      { id: "tailorCat", row: 2, col: 5 },
      { id: "shieldDog", row: 4, col: 5 },
      { id: "milkfrog", row: 2, col: 2 }
    ]
  },
  5: {
    steps: [
      { id: "dragon", row: 1, col: 6 },
      { id: "milkfrog", row: 1, col: 3 },
      { id: "dragon", row: 3, col: 6 },
      { id: "milkfrog", row: 3, col: 3 },
      { id: "shieldDog", row: 2, col: 5 },
      { id: "dragon", row: 2, col: 6 },
      { id: "milkfrog", row: 4, col: 2 },
      { id: "dragon", row: 4, col: 6 },
      { id: "milkfrog", row: 0, col: 2 },
      { id: "dragon", row: 0, col: 6 },
      { id: "milkfrog", row: 2, col: 1 }
    ]
  },
  6: {
    steps: [
      { id: "milkfrog", row: 2, col: 3 },
      { id: "dragon", row: 2, col: 7 },
      { id: "milkfrog", row: 1, col: 3 },
      { id: "shieldDog", row: 1, col: 6 },
      { id: "shieldDog", row: 0, col: 5 },
      { id: "milkfrog", row: 3, col: 3 },
      { id: "shieldDog", row: 3, col: 6 },
      { id: "milkfrog", row: 4, col: 4 },
      { id: "dragon", row: 3, col: 7 },
      { id: "capybara", row: 2, col: 6 },
      { id: "milkfrog", row: 0, col: 3 },
      { id: "tailorCat", row: 2, col: 5 }
    ]
  },
  7: {
    steps: [
      { id: "dragon", row: 1, col: 2 },
      { id: "shieldDog", row: 1, col: 3 },
      { id: "dragon", row: 3, col: 2 },
      { id: "shieldDog", row: 3, col: 3 },
      { id: "milkfrog", row: 0, col: 2 },
      { id: "milkfrog", row: 4, col: 2 },
      { id: "shieldDog", row: 0, col: 5 },
      { id: "shieldDog", row: 4, col: 5 },
      { id: "milkfrog", row: 2, col: 1 },
      { id: "shieldDog", row: 2, col: 2 }
    ]
  },
  8: {
    steps: [
      { id: "milkfrog", row: 1, col: 2 },
      { id: "shieldDog", row: 1, col: 6 },
      { id: "milkfrog", row: 3, col: 2 },
      { id: "shieldDog", row: 3, col: 6 },
      { id: "bananaCat", row: 2, col: 1 },
      { id: "manbo", row: 2, col: 7 },
      { id: "milkfrog", row: 0, col: 2 },
      { id: "tailorCat", row: 0, col: 4 },
      { id: "shieldDog", row: 0, col: 6 },
      { id: "shieldDog", row: 4, col: 6 }
    ]
  },
  9: {
    steps: [
      { id: "tailorCat", row: 2, col: 2 },
      { id: "shieldDog", row: 1, col: 5 },
      { id: "shieldDog", row: 3, col: 5 },
      { id: "rooster", row: 2, col: 3 },
      { id: "milkfrog", row: 1, col: 2 },
      { id: "rooster", row: 3, col: 3 },
      { id: "bananaCat", row: 0, col: 4 },
      { id: "shieldDog", row: 0, col: 6 },
      { id: "milkfrog", row: 4, col: 2 }
    ]
  },
  10: {
    steps: [
      { id: "manbo", row: 2, col: 4 },
      { id: "milkfrog", row: 1, col: 3 },
      { id: "dragon", row: 1, col: 5 },
      { id: "shieldDog", row: 2, col: 3 },
      { id: "rooster", row: 3, col: 3 },
      { id: "milkfrog", row: 3, col: 2 },
      { id: "milkfrog", row: 2, col: 2 },
      { id: "milkfrog", row: 0, col: 2 },
      { id: "shieldDog", row: 4, col: 5 },
      { id: "dragon", row: 2, col: 6 },
      { id: "milkfrog", row: 4, col: 2 }
    ]
  }
};
var MERGE_PLAN_1 = [
  { id: "milkfrog", row: 2, col: 2 },
  { id: "shieldDog", row: 1, col: 5 },
  { id: "shieldDog", row: 1, col: 4 },
  { id: "shieldDog", row: 3, col: 5 },
  { id: "shieldDog", row: 0, col: 5 },
  { id: "shieldDog", row: 4, col: 5 },
  { id: "shieldDog", row: 2, col: 5 },
  { id: "shieldDog", row: 3, col: 4 },
  { id: "shieldDog", row: 0, col: 4 },
  { id: "shieldDog", row: 4, col: 4 }
];
function playthrough(level, opts = {}) {
  const allowMerge = opts.allowMerge !== false;
  console.log(`
[\u81EA\u52A8\u901A\u5173] \u7B2C ${level} \u5173 ${LEVELS[level - 1].name}${opts.label ? ` \xB7 ${opts.label}` : ""}`);
  const { g, events } = newGame();
  g.startLevel(level);
  if (level === 2) {
    const orig = g.leak.bind(g);
    g.leak = (e) => {
      console.log(`  LEAK t=${g.time.toFixed(1)} ${e.defId} row=${e.row} x=${e.x.toFixed(0)}`);
      orig(e);
    };
  }
  const plan = opts.plan ?? PLANS[level].steps;
  const mergeAfter = opts.mergeAfter ?? 6;
  let stepIdx = 0;
  let acc = 0;
  let mergeTries = 0;
  const result = { t: 0, win: false, kills: 0, heat: 0, stars: 0, wave: 0 };
  const tryDeploy = (id, row, col) => {
    if ((g.cardCds[id] ?? 0) > 0) return false;
    const def = UNIT_DEFS[id];
    if (g.heat < def.cost) return false;
    if (g.units.some((u) => u.row === row && u.col === col)) return false;
    if (g.cells[row][col].terrain === "water" || g.cells[row][col].terrain === "wire") return false;
    g.selectCard(id);
    if (g.cardSelected !== id) return false;
    g.clickAt(cellCX(col), rowCY(row));
    return true;
  };
  const t0 = Date.now();
  let step = 1 / 30;
  while (g.state === "playing" && g.time < 420) {
    g.update(step);
    acc += step;
    if (acc >= 0.4) {
      acc = 0;
      const gold = g.markers.find((m) => m.designated);
      if (gold) g.clickAt(gold.x, gold.y);
      for (const p of [...g.pickups]) g.clickAt(p.x, rowCY(p.row));
      const cat = g.boss?.defId === "bossCat" ? g.boss : null;
      const frog = g.units.find((u) => u.defId === "milkfrog" && u.skillTimer <= 0 && u.state !== "stunned" && (cat ? cat.chargeT > 0 && cat.chargeRows.includes(u.row) : g.enemies.some((e) => !e.isBoss && e.row === u.row && e.state === "charge")));
      if (frog && opts.useSkills !== false) g.useSkill(frog);
      if (allowMerge && mergeTries < 3 && stepIdx >= mergeAfter) {
        const dog = g.units.find(
          (u) => u.defId === "shieldDog" && g.units.some((v) => v.id !== u.id && v.defId === "shieldDog" && v.row === u.row && Math.abs(v.col - u.col) === 1)
        );
        if (dog) {
          const route = level === 3 ? "rock" : level === 2 ? "wind" : "rock";
          g.mergeRoute(dog, route, true);
          mergeTries++;
        }
      }
      let emergency = false;
      for (let r = 0; r < 5; r++) {
        const incoming = g.enemies.some((e) => e.row === r && !e.isBoss && e.x < 1e3);
        const hasGuard = g.units.some((u) => u.row === r);
        if (incoming && !hasGuard) {
          for (const c of [6, 5, 7, 4, 3]) {
            if (tryDeploy("shieldDog", r, c)) {
              emergency = true;
              break;
            }
          }
        }
        if (emergency) break;
      }
      if (!emergency && stepIdx < plan.length) {
        const s = plan[stepIdx];
        if (tryDeploy(s.id, s.row, s.col)) stepIdx++;
      } else if (!emergency) {
        for (let r = 0; r < 5; r++) {
          if (g.enemies.some((e) => e.row === r) && g.units.filter((u) => u.row === r).length < 2) {
            for (const c of [6, 7, 4, 3, 2]) {
              if (!g.units.some((u) => u.row === r && u.col === c) && tryDeploy("shieldDog", r, c)) break;
            }
            break;
          }
        }
      }
    }
    step = 1 / 30;
  }
  const res = events.filter((e) => e.type === "result").pop();
  result.t = g.time;
  result.kills = g.kills;
  result.heat = g.heatEarned;
  result.stars = res && res.type === "result" ? res.data.stars : 0;
  result.win = !!(res && res.type === "result" && res.data.win);
  result.wave = g.waveIdx + 1;
  console.log(
    `  \u7ED3\u679C: ${result.win ? "\u80DC\u5229" : "\u5931\u8D25"} \xB7 \u7528\u65F6 ${result.t.toFixed(1)}s \xB7 \u5230\u8FBE\u7B2C ${result.wave} \u6CE2 \xB7 \u51FB\u6740 ${result.kills} \xB7 \u70ED\u5EA6\u6536\u5165 ${result.heat.toFixed(0)} \xB7 ${result.stars} \u661F \xB7 \u771F\u5B9E\u8017\u65F6 ${Date.now() - t0}ms`
  );
  console.log(`  \u5269\u4F59\u5355\u4F4D: ${g.units.map((u) => `${UNIT_DEFS[u.defId].name}@${u.row},${u.col}`).join(" / ") || "\u65E0"}`);
  if (g.breach) console.log("  BREACH", g.breach, "remaining heat", g.heat);
  return { ...result, challenges: res?.data.challengeStats };
}
var r1 = playthrough(1);
var r1b = playthrough(1, { allowMerge: false, useSkills: false, label: "\u57FA\u7840\u5361\xB7\u4E0D\u5408\u6210\u3001\u4E0D\u653E\u4E3B\u52A8\u6280\u80FD" });
var r1m = playthrough(1, { allowMerge: true, plan: MERGE_PLAN_1, mergeAfter: 2, label: "\u5408\u6210\u8FDB\u5316\u8DEF\u7EBF" });
var r2 = playthrough(2);
var r3 = playthrough(3);
console.log("\n[\u7ED3\u679C\u6C47\u603B]");
check("\u7B2C\u4E00\u5173\uFF08\u9ED8\u8BA4\uFF09\u53EF\u901A\u5173", r1.win, JSON.stringify(r1));
check("\u7B2C\u4E00\u5173\uFF08\u7EAF\u53CC\u9632\u7EBF\uFF09\u53EF\u901A\u5173", r1b.win, JSON.stringify(r1b));
check("\u7B2C\u4E00\u5173\uFF08\u5408\u6210\u8FDB\u5316\u8DEF\u7EBF\uFF09\u53EF\u901A\u5173", r1m.win, JSON.stringify(r1m));
check("\u7B2C\u4E8C\u5173\u53EF\u901A\u5173", r2.win, JSON.stringify(r2));
check("\u7B2C\u4E09\u5173\u9996\u9886\u6218\u53EF\u901A\u5173", r3.win, JSON.stringify(r3));
for (const level of [3, 6]) {
  const plan = PLANS[level].steps.filter((placement) => placement.id !== "capybara");
  const result = playthrough(level, { label: "\u65E0\u5361\u76AE\u5DF4\u62C9", plan });
  check(`\u9996\u9886\u5173 ${level} \u4E0D\u90E8\u7F72\u5361\u76AE\u5DF4\u62C9\u4E5F\u53EF\u901A\u5173`, result.win, JSON.stringify(result));
}
for (const lv of LEVELS.filter((level) => level.challenge)) {
  const result = playthrough(lv.id);
  const challenge = lv.challenge;
  check(`\u7B2C ${lv.id} \u5173\u53EF\u901A\u5173`, result.win, JSON.stringify(result));
  check(`\u300C${challenge.name}\u300D\u53EF\u5728\u5B8C\u6574\u901A\u5173\u4E2D\u5B8C\u6210`, (result.challenges?.[challenge.stat] ?? 0) >= challenge.target, JSON.stringify(result.challenges));
}
for (const level of LEVELS.filter((entry) => entry.id >= 11)) {
  const plan = [
    { id: "fatDudu", row: 2, col: 3 },
    { id: "milkfrog", row: 1, col: 3 },
    { id: "milkfrog", row: 3, col: 3 },
    { id: "shieldDog", row: 2, col: 3 + (level.id === 18 ? 4 : 2) },
    { id: "milkfrog", row: 2, col: 2 },
    { id: "fatDudu", row: 0, col: 3 },
    { id: "fatDudu", row: 4, col: 3 },
    { id: "shieldDog", row: 1, col: 5 },
    { id: "shieldDog", row: 3, col: 5 },
    { id: "milkfrog", row: 0, col: 2 },
    { id: "milkfrog", row: 4, col: 2 },
    { id: "milkfrog", row: 2, col: 0 }
  ];
  const result = playthrough(level.id, { plan });
  check(`\u65B0\u589E\u7B2C ${level.id} \u5173\u53EF\u901A\u5173`, result.win, JSON.stringify(result));
}
for (const { id: level } of LEVELS) {
  const { g, events } = newGame();
  g.startLevel(level);
  run(g, 240, 1 / 30);
  check(`\u7B2C ${level} \u5173\u6302\u673A\u4F1A\u5931\u5B88`, events.some((event) => event.type === "result" && !event.data.win));
}
console.log("\n[\u65E0\u5C3D\u6A21\u5F0F]");
{
  const { g, events } = newGame();
  g.startLevel(ENDLESS_LEVEL.id, ["rooster", "milkfrog", "milkfrog", "unknown"]);
  check("\u65B0\u6863\u53EF\u76F4\u63A5\u5F00\u65E0\u5C3D\u4E14\u5361\u7EC4\u9009\u6EE1\u516D\u540D\u6709\u6548\u5B88\u536B", g.isEndless && g.canAdvanceWave && g.level?.cards.length === 6 && new Set(g.level.cards).size === 6 && g.level.cards[0] === "rooster");
  const orderedDeck = [...g.level.cards];
  for (let wave2 = 1; wave2 <= 6; wave2++) {
    g.advanceWave();
    g.advanceWave();
    g.update(1 / 30);
    check(`\u7B2C ${wave2} \u6CE2\u5F00\u6CE2\u540E\u7B49\u5F85\u6E05\u573A`, g.waveIdx + 1 === wave2 && !g.canAdvanceWave);
    if (wave2 === 5) {
      check("\u7B2C 5 \u6CE2\u751F\u6210\u5DE8\u578B\u5976\u86D9", g.boss?.defId === "bossFrog");
      g.enemies = [g.boss];
      g.spawnQueue = [];
      g.update(1 / 30);
      check("\u9996\u9886\u4ECD\u5B58\u6D3B\u65F6\u8BE5\u6CE2\u672A\u5B8C\u6210", g.endlessCompleted === 4 && !g.canAdvanceWave);
    }
    g.enemies = [];
    g.boss = null;
    g.spawnQueue = [];
    g.update(1 / 30);
    check(`\u7B2C ${wave2} \u6CE2\u5B8C\u6574\u6E05\u573A\u53EF\u7EE7\u7EED\u51C6\u5907`, g.endlessCompleted === wave2 && g.canAdvanceWave && g.state === "playing");
  }
  check("\u7B2C\u5341\u6CE2\u66F4\u6362\u9996\u9886\u5E76\u7EE7\u7EED\u751F\u6210\u540E\u7EED\u6CE2\u6B21", createEndlessWave(10, 0).boss === "bossCat" && createEndlessWave(51, 0).spawns.length >= 5);
  const opening = createEndlessWave(4, 0);
  const fifth = createEndlessWave(5, 0);
  const later = createEndlessWave(11, 0);
  check("\u9996\u9886\u6CE2\u9519\u5CF0\u652F\u63F4\uFF0C\u540E\u7EED\u6CE2\u7A7A\u5730\u6DF7\u7F16", opening.spawns.every((spawn) => (spawn.delay ?? 0) < 7) && fifth.spawns.some((spawn) => (spawn.delay ?? 0) >= 10) && later.spawns.some((spawn) => spawn.enemy === "meowl") && later.spawns.some((spawn) => spawn.enemy === "mirrorDog" && (spawn.delay ?? 0) >= 7));
  check("\u6BCF\u6CE2\u53EA\u8BB0\u5F55\u4E00\u6B21\u6700\u9AD8\u5B8C\u6210\u8FDB\u5EA6", events.filter((event) => event.type === "endless-clear").length === 6);
  g.debugLose();
  run(g, 1.1);
  check("\u5931\u5B88\u7ED3\u7B97\u62A5\u544A\u6700\u540E\u5B8C\u6574\u6E05\u573A\u7684\u6CE2\u6570", events.some((event) => event.type === "result" && event.data.endlessWaves === 6));
  const profile = parseSave({ v: 1, best: {}, endlessBest: 6 });
  writeSave(profile, "endless-test");
  check("\u7EAA\u5F55\u5438\u6536\u8FDB\u72EC\u7ACB\u5B58\u6863\u4E14\u4E3B\u7EBF\u8FDB\u5EA6\u517C\u5BB9", loadSave("endless-test").data.endlessBest === 6 && profile.unlocked === LEVELS.length);
  g.restart();
  check("\u91CD\u5F00\u4FDD\u7559\u65E0\u5C3D\u81EA\u9009\u5361\u7EC4\u5E76\u91CD\u7F6E\u672C\u5C40\u6CE2\u6570", g.level?.cards.join(",") === orderedDeck.join(",") && Number(g.endlessCompleted) === 0);
}
console.log("\n[\u65E0\u5C3D\u7EED\u73A9\u5B58\u6863]");
{
  const { g } = newGame();
  g.startLevel(ENDLESS_LEVEL.id);
  deploy(g, "milkfrog", 2, 2);
  g.togglePause();
  writeEndlessCheckpoint("endless-checkpoint-test", g.createEndlessCheckpoint());
  const opening = loadEndlessCheckpoint("endless-checkpoint-test");
  const { g: restored } = newGame();
  if (opening) restored.restoreEndlessCheckpoint(opening);
  check("\u7B2C\u4E00\u6CE2\u524D\u53EF\u4FDD\u5B58\u5E76\u6062\u590D\u5DF2\u90E8\u7F72\u5B88\u536B", opening !== null && restored.units[0]?.defId === "milkfrog" && restored.heat === g.heat && restored.nextWave?.at === g.nextWave?.at);
  g.togglePause();
  for (let i = 0; i < 4; i++) {
    g.advanceWave();
    g.spawnQueue = [];
    g.update(1 / 30);
  }
  g.advanceWave();
  g.update(1 / 30);
  const boss = g.boss;
  boss.hp -= 800;
  boss.move = "bubbleRoll";
  boss.chargeT = 1.9;
  boss.chargeRows = [2];
  g.units[0].skillTimer = 4.5;
  g.moveAvailable = false;
  g.speed = 2;
  g.togglePause();
  writeEndlessCheckpoint("endless-checkpoint-test", g.createEndlessCheckpoint());
  const midWave = loadEndlessCheckpoint("endless-checkpoint-test");
  if (midWave) restored.restoreEndlessCheckpoint(midWave);
  check(
    "\u672C\u5730\u7EED\u73A9\u8FD8\u539F\u9996\u9886\u84C4\u529B\u3001\u5B88\u536B\u51B7\u5374\u3001\u5F85\u51FA\u573A\u654C\u4EBA\u4E0E\u5269\u4F59\u79FB\u9632",
    !!midWave && restored.state === "playing" && restored.waveIdx === 4 && restored.endlessCompleted === 4 && restored.boss === restored.enemies.find((enemy2) => enemy2.isBoss) && restored.boss?.hp === boss.hp && restored.boss?.chargeT === 1.9 && restored.units[0]?.skillTimer === 4.5 && JSON.stringify(restored.spawnQueue) === JSON.stringify(g.spawnQueue) && !restored.moveAvailable && restored.speed === 2
  );
  check("\u7EED\u73A9\u5B58\u6863\u6309\u73A9\u5BB6\u9694\u79BB", loadEndlessCheckpoint("another-player") === null);
  writeSave(parseSave({ v: 1, endlessBest: 4 }), "endless-checkpoint-test");
  writeEndlessCheckpoint("endless-checkpoint-test", null);
  check("\u653E\u5F03\u7EED\u73A9\u5B58\u6863\u4ECD\u4FDD\u7559\u6700\u9AD8\u7EAA\u5F55", loadEndlessCheckpoint("endless-checkpoint-test") === null && loadSave("endless-checkpoint-test").data.endlessBest === 4);
  localStorage.setItem("endless-checkpoint-test:endless_run", '{"version":1,"cards":[]}');
  check("\u65E0\u6548\u7EED\u73A9\u5B58\u6863\u5B89\u5168\u56DE\u5230\u65B0\u5C40\u5165\u53E3", loadEndlessCheckpoint("endless-checkpoint-test") === null);
}
console.log("\n[\u5976\u86D9\u9F50\u653E\u4E0E\u4E24\u79CD\u4E09\u8FDE\u5408\u4F53]");
{
  const { g, events } = newGame();
  g.startLevel(6);
  g.addHeat(1800);
  for (let row = 0; row < 5; row++) {
    g.cardCds.milkfrog = 0;
    deploy(g, "milkfrog", row, 2);
  }
  const setup = g;
  if (!g.boss) setup.spawnBoss("bossCat");
  g.boss.chargeRows = [1, 2];
  g.boss.chargeT = 2;
  check("\u9F50\u653E\u4EC5\u5305\u542B\u6709\u76EE\u6807\u7684\u4E24\u53EA\u5976\u86D9", g.readyFrogSkills === 2);
  g.castAllFrogs();
  check("\u540C\u4E00\u4E2A\u6309\u94AE\u9501\u5B9A\u4E24\u4E2A\u6280\u80FD", g.units.filter((unit) => unit.frogShot?.skill).length === 2);
  run(g, FROG_WINDUP + 0.05);
  check("\u9F50\u653E\u547D\u4E2D\u4E24\u6B21\u4F46\u9996\u9886\u53EA\u8BB0\u4E00\u6B21\u6253\u65AD", g.units.filter((unit) => unit.skillTimer > 0).length === 2 && setup.resultData(false).challengeStats.hissInterrupts === 1 && g.boss.hp <= g.boss.maxHp - 140);
  check("\u5F00\u6218\u53D1\u51FA\u9996\u9886\u4E13\u5C5E\u5F39\u5E55\u4E8B\u4EF6", events.some((event) => event.type === "crowd" && event.key === "boss" && event.boss === "bossCat"));
  const center = g.units.find((u) => u.row === 2);
  const groups = g.frogTrios(center);
  const heatBeforeFusion = g.heat;
  check("\u8FDE\u7EED\u4E94\u53EA\u53EF\u9009\u4E09\u4E2A\u4E92\u76F8\u91CD\u53E0\u7684\u7EB5\u5411\u4E09\u8FDE", groups.length === 3);
  check("\u62D2\u7EDD\u91CD\u590D\u683C\uFF0C\u9009\u62E9\u4E09\u8FDE\u5408\u4F53\u4FDD\u7559\u843D\u70B9\uFF0C\u8FD4\u8FD8\u70ED\u5EA6", !g.mergeFrogTrio([center.id, center.id, center.id], center.id, "divine") && g.mergeFrogTrio(groups[1].units.map((u) => u.id), center.id, "divine") && g.units.length === 3 && g.selectedUnit?.defId === "divineFrog" && g.selectedUnit.row === 2 && g.heat - heatBeforeFusion === FROG_FUSION_REFUND);
  check("\u5408\u4F53\u4EA7\u751F\u4E09\u683C\u8FDE\u7EBF\u4E0E\u663E\u5F62\u7279\u6548", g.effects.some((effect) => effect.kind === "trioLine") && g.effects.some((effect) => effect.kind === "frogManifest"));
  g.cardCds.shieldDog = 0;
  deploy(g, "shieldDog", 1, 5);
  g.cardCds.shieldDog = 0;
  deploy(g, "shieldDog", 3, 5);
  const god = g.units.find((unit) => unit.defId === "divineFrog");
  setup.fireFrog(god, g.boss, true);
  const guards = g.units.filter((unit) => unit.defId === "shieldDog");
  check("\u4E24\u4FA7\u524D\u6392\u83B7\u5F97\u62A4\u76FE", guards.length === 2 && guards.every((guard) => (guard.blessingUntil ?? 0) > g.time));
  const hp = guards[0].hp;
  setup.hurtGuard(guards[0], 160);
  setup.hurtGuard(guards[0], 40);
  check("\u795E\u76FE\u5355\u6B21\u6700\u591A\u5438\u6536 140 \u70B9\uFF0C\u968F\u540E\u6B63\u5E38\u53D7\u4F24", hp - guards[0].hp === 60 && !guards[0].blessingUntil);
  for (const col of [2, 3, 4]) {
    g.cardCds.milkfrog = 0;
    deploy(g, "milkfrog", 4, col);
  }
  const match = g.frogTrios(g.units.find((u) => u.col === 3 && u.row === 4))[0];
  check("\u540C\u6392\u53EF\u72EC\u7ACB\u5408\u6210\u9B54\u5976\u86D9", match?.label === "\u6A2A\u5411" && g.mergeFrogTrio(match.units.map((u) => u.id), match.units[1].id, "demon"));
  const demon = g.selectedUnit;
  const boss = g.boss;
  boss.weakT = 0;
  setup.fireFrog(demon, boss, true);
  const before = boss.hp;
  for (let i = 0; i < 3; i++) setup.fireFrog(demon, boss, false);
  check("\u9B54\u5976\u86D9\u7B2C\u4E09\u51FB\u5F15\u7206\u540E\u6E05\u9664\u88C2\u7EB9", before - boss.hp === 3 * UNIT_DEFS.demonFrog.dmg + DEMON_RIFT_DAMAGE.reduce((sum, x) => sum + x, 0) && !demon.frogRift && g.effects.some((effect) => effect.kind === "riftCrack" && effect.r === 3));
}
for (const dc of [-1, 1]) {
  const { g } = newGame();
  g.startLevel(1);
  g.addHeat(450);
  for (const row of [0, 1, 2]) {
    g.cardCds.milkfrog = 0;
    deploy(g, "milkfrog", row, 4 + row * dc);
  }
  const anchor = g.units[1];
  const groups = g.frogTrios(anchor);
  check(`${dc > 0 ? "\u53F3\u4E0B" : "\u5DE6\u4E0B"}\u659C\u7EBF\u53EF\u4EE5\u5408\u6210`, groups.length === 1 && g.mergeFrogTrio(groups[0].units.map((u) => u.id), anchor.id, "demon"));
}
{
  const { g } = newGame();
  g.startLevel(1);
  g.addHeat(400);
  for (const [row, col] of [[1, 1], [1, 2], [2, 2], [4, 8]]) {
    g.cardCds.milkfrog = 0;
    deploy(g, "milkfrog", row, col);
  }
  const [a, b, c, distant] = g.units;
  const trio = g.frogTrios(a).find((match) => match.units.includes(c));
  check("\u76F8\u90BB\u4E09\u683C\u652F\u6301\u6298\u7EBF\uFF0C\u9694\u7A7A\u7EC4\u5408\u4ECD\u7136\u65E0\u6548", trio?.label === "\u6298\u7EBF" && !g.mergeFrogTrio([a.id, b.id, distant.id], a.id, "divine") && g.mergeFrogTrio(trio.units.map((u) => u.id), c.id, "divine") && g.effects.filter((effect) => effect.kind === "trioLine").length === 2);
}
console.log("\n[\u5A31\u4E50\u503C\u73ED\uFF1A\u5B58\u6863\u4E0E\u786E\u5B9A\u6027]");
{
  const oldSave = parseSave({ v: 1, best: { 1: 3 }, endlessBest: 6, pokeBest: 88 });
  check("\u65E7\u5B58\u6863\u81EA\u52A8\u8865\u9F50\u4E94\u4E2A\u5A31\u4E50\u7EAA\u5F55", ARCADE_IDS.every((id) => oldSave.arcade[id].best === 0 && oldSave.arcade[id].stars === 0));
  check("\u5A31\u4E50\u7EAA\u5F55\u4E0D\u6539\u52A8\u4E3B\u7EBF\u3001\u65E0\u5C3D\u548C\u522B\u6233", oldSave.best[1] === 3 && oldSave.endlessBest === 6 && oldSave.pokeBest === 88);
  const filtered = parseSave({
    v: 1,
    arcade: {
      reverse: { best: 1200, stars: 2 },
      bounce: { best: -20, stars: 99 },
      catch: { best: 1.5, stars: "3" },
      match: { best: "900", stars: -1 },
      pipes: null,
      unknown: { best: 9999, stars: 3 }
    }
  });
  check("\u5A31\u4E50\u574F\u6570\u636E\u88AB\u8FC7\u6EE4\u5E76\u9650\u5236\u661F\u6570", filtered.arcade.reverse.best === 1200 && filtered.arcade.reverse.stars === 2 && filtered.arcade.bounce.best === 0 && filtered.arcade.bounce.stars === 3 && filtered.arcade.catch.best === 0 && filtered.arcade.catch.stars === 0 && filtered.arcade.match.best === 0 && filtered.arcade.match.stars === 0 && filtered.arcade.pipes.best === 0 && !("unknown" in filtered.arcade));
  for (const id of ARCADE_IDS) {
    const a = createArcade(id, 307);
    const b = createArcade(id, 307);
    check(`${id} \u540C\u79CD\u5B50\u521D\u76D8\u4E00\u81F4`, JSON.stringify(a) === JSON.stringify(b));
    updateArcade(a, 0.25);
    updateArcade(b, 0.25);
    check(`${id} \u540C\u79CD\u5B50\u540C\u6B65\u957F\u7ED3\u679C\u4E00\u81F4`, JSON.stringify(a) === JSON.stringify(b));
  }
}
console.log("\n[\u5A31\u4E50\u503C\u73ED\uFF1A\u53CD\u5411\u591C\u73ED]");
{
  const state = createArcade("reverse", 11);
  if (state.id !== "reverse") throw new Error("reverse type");
  applyArcadeInput(state, { type: "reverseSelect", enemy: "meowl" });
  const initialEnergy = state.energy;
  applyArcadeInput(state, { type: "reverseSpawn", row: 2 });
  check("\u6709\u6548\u6D3E\u602A\u53EA\u6263\u4E00\u6B21\u8D39\u7528", state.energy === initialEnergy - REVERSE_ENEMY_INFO.meowl.cost && state.enemies.length === 1);
  applyArcadeInput(state, { type: "reverseSpawn", row: 2 });
  state.energy = REVERSE_ENEMY_INFO.meowl.cost - 1;
  const energy = state.energy;
  applyArcadeInput(state, { type: "reverseSpawn", row: 2 });
  check("\u6363\u86CB\u503C\u4E0D\u8DB3\u65F6\u4E0D\u6263\u8D39\u4E5F\u4E0D\u6D3E\u602A", state.energy === energy && state.enemies.length === 2);
  applyArcadeInput(state, { type: "reverseSpawn", row: 8 });
  check("\u975E\u6CD5\u8DEF\u7EBF\u4E0D\u4F1A\u6263\u8D39", state.energy === energy && state.enemies.length === 2);
  const plants = createArcade("reverse", 16);
  if (plants.id !== "reverse") throw new Error("reverse type");
  check("\u5B88\u65B9\u690D\u7269\u6269\u5C55\u5230\u516D\u79CD", new Set(plants.guards.map((guard) => guard.kind)).size === 6);
  check("\u53CD\u5411\u591C\u73ED\u602A\u7269\u5DF2\u52A0\u5F3A", REVERSE_ENEMY_INFO.sticker.hp > ENEMY_DEFS.sticker.hp && REVERSE_ENEMY_INFO.hissCat.hp > ENEMY_DEFS.hissCat.hp && REVERSE_ENEMY_INFO.meowl.hp > ENEMY_DEFS.meowl.hp);
  const wall = plants.guards.find((guard) => guard.kind === "capybara");
  check("\u5361\u76AE\u5DF4\u62C9\u662F\u9AD8\u8840\u91CF\u8089\u76FE", wall.maxHp === REVERSE_GUARD_INFO.capybara.hp && wall.maxHp >= 1400);
  const cat = plants.guards.find((guard) => guard.kind === "tailorCat");
  const patient = plants.guards.find((guard) => guard.kind === "shieldDog" && guard.row === cat.row);
  patient.hp -= 300;
  for (let tick = 0; tick < 240 && patient.hp < patient.maxHp; tick++) updateArcade(plants, 1 / 30);
  check("\u732B\u5E08\u5085\u4F1A\u4FEE\u590D\u540C\u884C\u7684\u53D7\u4F24\u690D\u7269", patient.hp > patient.maxHp - 300);
  const melee = createArcade("reverse", 17);
  if (melee.id !== "reverse") throw new Error("reverse type");
  const dragon = melee.guards.find((guard) => guard.kind === "dragon");
  dragon.attackTimer = 0;
  melee.enemies.push({ id: 900, kind: "meowl", row: dragon.row, x: dragon.x + 60, hp: 300, maxHp: 300, attackTimer: 99, flash: 0 });
  updateArcade(melee, 0.02);
  check("\u8FD1\u6218\u690D\u7269\u4E0D\u4F1A\u653B\u51FB\u98DE\u884C\u602A", melee.enemies[0].hp === 300);
  melee.enemies = [{ id: 901, kind: "sticker", row: dragon.row, x: dragon.x + 60, hp: 210, maxHp: 210, attackTimer: 99, flash: 0 }];
  dragon.attackTimer = 0;
  updateArcade(melee, 0.02);
  check("\u8FD1\u6218\u690D\u7269\u4F1A\u653B\u51FB\u9760\u8FD1\u7684\u5730\u9762\u602A", melee.enemies[0].hp < 210);
  const auto = createArcade("reverse", 12);
  if (auto.id !== "reverse") throw new Error("reverse type");
  for (let tick = 0; tick < 90 * 30 && !auto.result; tick++) {
    if (auto.energy >= REVERSE_ENEMY_INFO.meowl.cost) applyArcadeInput(auto, { type: "reverseSpawn", row: 2, enemy: "meowl" });
    updateArcade(auto, 1 / 30);
  }
  check("\u53CD\u5411\u591C\u73ED\u5B58\u5728\u53EF\u8D62\u7B56\u7565", auto.result?.win === true, `core=${auto.coreHp} score=${auto.score}`);
  check("\u53CD\u5411\u591C\u73ED\u96C6\u4E2D\u7A81\u7834\u53EF\u8FBE\u4E09\u661F", auto.result?.stars === 3, `score=${auto.score}`);
  const strategies = [
    ["\u5355\u8DEF\u65CB\u8F6C\u54C8\u57FA\u7C73", () => ({ enemy: "sticker", row: 2 })],
    ["\u5355\u8DEF\u5706\u5934\u8004\u800B", () => ({ enemy: "hissCat", row: 2 })],
    ["\u53CC\u8DEF Meowl", (spawned) => ({ enemy: "meowl", row: [1, 3][spawned % 2] })],
    ["\u5355\u8DEF\u6DF7\u5408\u6D3E\u602A", (spawned) => ({ enemy: ["sticker", "meowl", "hissCat"][spawned % 3], row: 2 })]
  ];
  for (const [name, strategy] of strategies) {
    const attempt = createArcade("reverse", 14);
    let spawned = 0;
    for (let tick = 0; tick < 90 * 30 && !attempt.result; tick++) {
      const before = attempt.id === "reverse" ? attempt.enemies.length : 0;
      applyArcadeInput(attempt, { type: "reverseSpawn", ...strategy(spawned) });
      if (attempt.id === "reverse" && attempt.enemies.length > before) spawned++;
      updateArcade(attempt, 1 / 30);
    }
    check(`${name}\u5728\u65B0\u5E73\u8861\u4E0B\u53EF\u8D62`, attempt.result?.win === true, `time=${attempt.elapsed.toFixed(1)} score=${attempt.score}`);
  }
  const snapshot = JSON.stringify(auto);
  applyArcadeInput(auto, { type: "reverseSpawn", row: 0, enemy: "sticker" });
  updateArcade(auto, 2);
  check("\u53CD\u5411\u591C\u73ED\u7EC8\u5C40\u9501\u5B9A\u8F93\u5165\u548C\u65F6\u949F", JSON.stringify(auto) === snapshot);
  const idle = createArcade("reverse", 13);
  updateArcade(idle, 91);
  check("\u53CD\u5411\u591C\u73ED\u8D85\u65F6\u5931\u8D25", idle.result?.win === false && idle.result.stars === 0);
}
console.log("\n[\u5A31\u4E50\u503C\u73ED\uFF1A\u7B11\u6CE1\u5F39\u5F39\u53F0]");
{
  const state = createArcade("bounce", 21);
  if (state.id !== "bounce") throw new Error("bounce type");
  applyArcadeInput(state, { type: "bounceStart", ...BOUNCE_LAUNCHER });
  applyArcadeInput(state, { type: "bounceRelease", x: BOUNCE_LAUNCHER.x + 4, y: BOUNCE_LAUNCHER.y - 4 });
  check("\u77ED\u62D6\u53D6\u6D88\u4E14\u4E0D\u8017\u7B11\u6CE1", state.ballsLeft === 6 && state.shotsFired === 0 && !state.ball);
  applyArcadeInput(state, { type: "bounceStart", ...BOUNCE_LAUNCHER });
  const target = state.targets[0];
  applyArcadeInput(state, { type: "bounceRelease", x: target.x, y: target.y + 43 });
  check("\u6709\u6548\u53D1\u5C04\u53EA\u8017\u4E00\u679A\u7B11\u6CE1", state.ballsLeft === 5 && state.shotsFired === 1 && !!state.ball);
  const last = createArcade("bounce", 22);
  if (last.id !== "bounce") throw new Error("bounce type");
  last.targets = last.targets.slice(0, 8);
  last.ballsLeft = 1;
  applyArcadeInput(last, { type: "bounceStart", ...BOUNCE_LAUNCHER });
  applyArcadeInput(last, { type: "bounceRelease", x: 600, y: 200 });
  updateArcade(last, 0.5);
  check("\u6700\u540E\u4E00\u6CE1\u4ECD\u5728\u98DE\u65F6\u4E0D\u4F1A\u63D0\u524D\u5224\u8D1F", last.ballsLeft === 0 && !!last.ball && last.result === null);
  const auto = createArcade("bounce", 23);
  if (auto.id !== "bounce") throw new Error("bounce type");
  for (let tick = 0; tick < 2e4 && !auto.result; tick++) {
    if (!auto.ball && auto.ballsLeft > 0) {
      const next = auto.targets[0];
      applyArcadeInput(auto, { type: "bounceStart", ...BOUNCE_LAUNCHER });
      applyArcadeInput(auto, { type: "bounceRelease", x: next.x, y: next.y + 43 });
    }
    updateArcade(auto, 1 / 120);
  }
  check("\u5F39\u5F39\u53F0\u5B58\u5728\u516D\u6CE1\u5185\u53EF\u8D62\u7B56\u7565", auto.result?.win === true, `targets=${auto.targets.length} shots=${auto.shotsFired} score=${auto.score}`);
  const snapshot = JSON.stringify(auto);
  applyArcadeInput(auto, { type: "bounceStart", ...BOUNCE_LAUNCHER });
  updateArcade(auto, 1);
  check("\u5F39\u5F39\u53F0\u7EC8\u5C40\u9501\u5B9A", JSON.stringify(auto) === snapshot);
}
console.log("\n[\u5A31\u4E50\u503C\u73ED\uFF1A\u6708\u4E0B\u63A5\u70ED\u5EA6]");
{
  const a = createArcade("catch", 31);
  const b = createArcade("catch", 31);
  for (let tick = 0; tick < 300; tick++) {
    if (tick % 60 === 0) {
      applyArcadeInput(a, { type: "catchMove", x: 180 });
      applyArcadeInput(b, { type: "catchMove", x: 180 });
    }
    updateArcade(a, 1 / 60);
    updateArcade(b, 1 / 60);
  }
  check("\u63A5\u7269\u540C\u79CD\u5B50\u540C\u8F93\u5165\u5B8C\u5168\u786E\u5B9A", JSON.stringify(a) === JSON.stringify(b));
  const idle = createArcade("catch", 32);
  updateArcade(idle, CATCH_DURATION + 1);
  check("\u63A5\u7269\u672A\u8FBE\u5230\u76EE\u6807\u5206\u6216\u751F\u547D\u5F52\u96F6\u4F1A\u5931\u8D25", idle.result?.win === false);
  const auto = createArcade("catch", 33);
  if (auto.id !== "catch") throw new Error("catch type");
  for (let tick = 0; tick < CATCH_DURATION * 60 && !auto.result; tick++) {
    const danger = auto.items.find((item) => item.kind === "hazard" && item.y > 410 && Math.abs(item.x - auto.playerX) < 95);
    const target = auto.items.filter((item) => item.kind !== "hazard" && item.y < 540).sort((x2, y) => y.y - x2.y)[0];
    const x = danger ? Math.max(54, Math.min(1146, auto.playerX + (danger.x >= auto.playerX ? -190 : 190))) : target?.x;
    if (x !== void 0) applyArcadeInput(auto, { type: "catchMove", x });
    updateArcade(auto, 1 / 60);
  }
  updateArcade(auto, 0.1);
  check("\u63A5\u7269\u5B58\u5728\u8FBE\u5230\u76EE\u6807\u5206\u7684\u53EF\u8D62\u7B56\u7565", auto.result?.win === true, `score=${auto.score} lives=${auto.id === "catch" ? auto.lives : 0}`);
}
console.log("\n[\u5A31\u4E50\u503C\u73ED\uFF1A\u6897\u56FE\u4E09\u6D88]");
var legalMatchSwap = (state) => {
  for (let from = 0; from < state.board.length; from++) {
    const row = Math.floor(from / MATCH_SIZE);
    const col = from % MATCH_SIZE;
    for (const to of [col + 1 < MATCH_SIZE ? from + 1 : -1, row + 1 < MATCH_SIZE ? from + MATCH_SIZE : -1]) {
      if (to < 0) continue;
      const board = state.board.slice();
      [board[from], board[to]] = [board[to], board[from]];
      if (findMatchCells(board).size > 0) return [from, to];
    }
  }
  return null;
};
{
  for (let seed = 0; seed < 20; seed++) {
    const state2 = createArcade("match", seed);
    if (state2.id !== "match") throw new Error("match type");
    check(`\u4E09\u6D88\u521D\u76D8 ${seed} \u65E0\u4E09\u8FDE\u4E14\u6709\u89E3`, findMatchCells(state2.board).size === 0 && hasMatchMove(state2.board));
  }
  const state = createArcade("match", 41);
  if (state.id !== "match") throw new Error("match type");
  let invalid = null;
  for (let from = 0; from < 36 && !invalid; from++) {
    const to = from % 6 < 5 ? from + 1 : from - 1;
    const board = state.board.slice();
    [board[from], board[to]] = [board[to], board[from]];
    if (findMatchCells(board).size === 0) invalid = [from, to];
  }
  const before = state.board.slice();
  if (invalid) applyArcadeInput(state, { type: "matchSwap", from: invalid[0], to: invalid[1] });
  check("\u65E0\u4E09\u8FDE\u4EA4\u6362\u8FD8\u539F\u4E14\u4E0D\u6263\u6B65", !!invalid && state.movesLeft === MATCH_MOVES && JSON.stringify(state.board) === JSON.stringify(before));
  applyArcadeInput(state, { type: "matchSwap", from: 0, to: 12 });
  check("\u975E\u76F8\u90BB\u4EA4\u6362\u4E0D\u6263\u6B65", state.movesLeft === MATCH_MOVES && JSON.stringify(state.board) === JSON.stringify(before));
  const valid = legalMatchSwap(state);
  applyArcadeInput(state, { type: "matchSwap", from: valid[0], to: valid[1] });
  check("\u6709\u6548\u4EA4\u6362\u53EA\u6263\u4E00\u6B65\u5E76\u5B8C\u6210\u8FDE\u9501", state.movesLeft === MATCH_MOVES - 1 && state.movesUsed === 1 && findMatchCells(state.board).size === 0 && hasMatchMove(state.board));
  const auto = createArcade("match", 42);
  if (auto.id !== "match") throw new Error("match type");
  while (!auto.result) {
    const move = legalMatchSwap(auto);
    if (!move) break;
    applyArcadeInput(auto, { type: "matchSwap", from: move[0], to: move[1] });
  }
  check(
    "\u4E09\u6D88\u56FA\u5B9A\u79CD\u5B50\u53EF\u5728 24 \u6B65\u5185\u83B7\u80DC",
    auto.result?.win === true && auto.score >= MATCH_TARGET_SCORE,
    `moves=${auto.movesUsed} score=${auto.score}`
  );
  const snapshot = JSON.stringify(auto);
  applyArcadeInput(auto, { type: "matchSwap", from: 0, to: 1 });
  check("\u4E09\u6D88\u7EC8\u5C40\u9501\u5B9A\u8F93\u5165", JSON.stringify(auto) === snapshot);
}
console.log("\n[\u5A31\u4E50\u503C\u73ED\uFF1A\u732B\u5E08\u5085\u6C34\u7BA1\u62A2\u4FEE]");
{
  check("\u7BA1\u5757\u987A\u65F6\u9488\u65CB\u8F6C bitmask \u6B63\u786E", rotatePipeMask(1) === 2 && rotatePipeMask(8) === 1 && rotatePipeMask(5, 2) === 5);
  for (let seed = 0; seed < 20; seed++) {
    const state = createArcade("pipes", seed);
    if (state.id !== "pipes") throw new Error("pipes type");
    check(`\u6C34\u7BA1\u521D\u76D8 ${seed} \u672A\u8FDE\u901A\u4E14\u6807\u51C6\u89E3\u6709\u6548`, !tracePipes(state.board, state.entryRow, state.exitRow).connected && tracePipes(state.solution, state.entryRow, state.exitRow).connected);
  }
  const auto = createArcade("pipes", 51);
  if (auto.id !== "pipes") throw new Error("pipes type");
  for (let index = 0; index < PIPE_SIZE * PIPE_SIZE && !auto.connected; index++) {
    for (let turn = 0; turn < 4 && auto.board[index] !== auto.solution[index] && !auto.connected; turn++) {
      applyArcadeInput(auto, { type: "pipeRotate", index });
    }
  }
  check("\u6309\u6807\u51C6\u89E3\u64CD\u4F5C\u53EF\u8FDE\u901A\u5E76\u9501\u5B9A\u65CB\u8F6C", auto.connected && auto.rotations > 0);
  const rotations = auto.rotations;
  applyArcadeInput(auto, { type: "pipeRotate", index: 0 });
  check("\u8FDE\u901A\u540E\u7EE7\u7EED\u70B9\u51FB\u4E0D\u589E\u52A0\u65CB\u8F6C\u6570", auto.rotations === rotations);
  updateArcade(auto, PIPE_FLOW_TIME - 0.02);
  check("\u901A\u6C34\u52A8\u753B\u672A\u7ED3\u675F\u65F6\u4E0D\u4F1A\u63D0\u524D\u80DC\u5229", auto.result === null);
  updateArcade(auto, 0.03);
  check("\u901A\u6C34\u5B8C\u6210\u540E\u80DC\u5229\u4E14\u8BA1\u5206", auto.result?.win === true && auto.score > 0);
  check("\u6C34\u7BA1\u4E09\u661F\u5206\u6570\u7EBF\u5B9E\u9645\u53EF\u8FBE", ARCADE_DEFS.pipes.starScores[1] <= 2600);
  const idle = createArcade("pipes", 52);
  updateArcade(idle, 61);
  check("\u6C34\u7BA1\u516D\u5341\u79D2\u672A\u5B8C\u6210\u4F1A\u5931\u8D25", idle.result?.win === false);
}
console.log("\n[\u6897\u89D2\u8272\u4E0E\u6218\u573A\u9053\u5177]");
{
  const { g } = newGame();
  const setup = g;
  g.startLevel(ENDLESS_LEVEL.id, ["fatDudu", "milkfrog", "shieldDog", "manbo", "dragon", "rooster"]);
  deploy(g, "fatDudu", 2, 2);
  setup.spawnEnemy("stinkyPenguin", 2, 5);
  const penguin = g.enemies[0];
  run(g, 0.1);
  check("\u51D1\u4F01\u9E45\u5165\u573A\u540E\u53EB\u4E00\u6B21\u5E76\u52A0\u901F", penguin.penguinCalled === true && (penguin.boostedUntil ?? 0) > g.time && g.effects.some((e) => e.text === "\u5495\u5495\u560E\u560E\uFF01"));
  run(g, 3.65);
  check("\u80A5\u561F\u561F\u5B8C\u6210\u4E09\u6B21\u56DE\u65CB\u653B\u51FB", (g.units[0]?.attackCount ?? 0) >= 3 && penguin.hp < penguin.maxHp);
  check("\u65E0\u5C3D\u4E2D\u540E\u6BB5\u53EF\u9047\u5230\u51D1\u4F01\u9E45", Array.from({ length: 5 }, (_, i) => createEndlessWave(16 + i, 0)).some((wave2) => wave2.spawns.some((spawn) => spawn.enemy === "stinkyPenguin")));
  g.startLevel(10);
  setup.spawnEnemy("niulai", 0, 5);
  const cow = g.enemies[0];
  setup.damageEnemy(cow, cow.maxHp / 2);
  run(g, 0.1);
  check("\u725B\u6765\u534A\u8840\u89E6\u53D1 3 \u79D2\u51B2\u950B", cow.niulaiCharged === true && (cow.boostedUntil ?? 0) - g.time > 2.8);
  g.startLevel(10);
  setup.spawnEnemy("sticker", 2, 5);
  const carrier = g.enemies[0];
  const putItem = (item) => g.pickups.push({ id: g.pickups.length + 4e3, row: carrier.row, x: carrier.x, value: 0, life: 10, t: 0, kind: "item", item });
  putItem("dogMilk");
  putItem("chrysanthemum");
  setup.updatePickups(0.01);
  const hpBefore = carrier.hp;
  setup.damageEnemy(carrier, 80);
  check("\u72D7\u5976\u65E0\u654C\u751F\u6548\uFF0C\u5355\u53EA\u602A\u7269\u65E0\u6CD5\u8FDE\u6361", carrier.hp === hpBefore && carrier.usedBattleItem === true && g.pickups.some((p) => p.item === "chrysanthemum"));
  g.pickups = [];
  carrier.usedBattleItem = false;
  carrier.invincibleUntil = 0;
  run(g, 3.2);
  const past = carrier.history?.findLast((snap) => snap.t <= g.time - 3);
  setup.damageEnemy(carrier, 50);
  putItem("sausage");
  setup.updatePickups(0);
  check("\u6625\u79CB\u80A0\u6309\u5386\u53F2\u4F4D\u7F6E\u548C\u8840\u91CF\u56DE\u6EAF", !!past && carrier.x === past.x && carrier.hp === past.hp);
  carrier.usedBattleItem = false;
  const position = carrier.x;
  putItem("chrysanthemum");
  setup.updatePickups(0);
  check("\u83CA\u82B1\u996E\u6599\u4F7F\u654C\u4EBA\u671D\u5165\u53E3\u524D\u51B2", carrier.x === position - 150);
  g.pickups = [];
  g.waveIdx = 1;
  for (let id = 1; id <= 100; id++) setup.maybeDropBattleItem({ ...carrier, id });
  check("\u4E3B\u7EBF\u524D\u4E24\u6CE2\u4E0D\u6389\u9053\u5177", g.pickups.length === 0);
  g.waveIdx = 2;
  for (let id = 1; id <= 100; id++) setup.maybeDropBattleItem({ ...carrier, id });
  check("\u8BD5\u5F00\u6CE2\u6B21\u6700\u591A\u6389\u843D\u4E24\u4EF6\u9053\u5177", g.pickups.length === 2);
  g.startLevel(ENDLESS_LEVEL.id);
  for (let id = 1; id <= 100; id++) setup.maybeDropBattleItem({ ...carrier, id });
  check("\u65E0\u5C3D\u6BCF\u6CE2\u6700\u591A\u6389\u843D\u4E09\u4EF6\u9053\u5177", g.pickups.length === 3);
  g.setState("paused");
  const checkpoint = g.createEndlessCheckpoint();
  if (!checkpoint) throw new Error("\u7F3A\u5C11\u9053\u5177\u6D4B\u8BD5\u5B58\u6863");
  const resumed = newGame().g;
  resumed.restoreEndlessCheckpoint(checkpoint);
  check("\u7EED\u73A9\u540E\u4ECD\u4FDD\u7559\u5F53\u524D\u6CE2\u7684\u9053\u5177\u6389\u843D\u8BA1\u6570", checkpoint.itemDropsThisWave === 3 && resumed.itemDropsThisWave === 3);
}
console.log("\n[\u65B0\u5173\u3001\u8F6E\u6362\u4E0E\u5B58\u6863\u8FC1\u79FB]");
{
  const expanded = LEVELS.filter((level) => level.id >= 11);
  check("\u65B0\u5341\u5173\u5305\u542B\u56DB\u573A\u672B\u6CE2\u9996\u9886\u6218", expanded.length === 10 && expanded.filter((level) => !!level.waves.at(-1)?.boss).length === 4);
  const { g } = newGame();
  g.startLevel(14);
  g.advanceWave();
  check("\u6559\u5B66\u6CE2\u4F1A\u9884\u653E\u6307\u5B9A\u9053\u5177", g.pickups.some((item) => item.item === "dogMilk" && item.row === 2));
  const themes = Array.from({ length: 10 }, (_, i) => createEndlessWave(7 + i, 0));
  check("\u65E0\u5C3D\u5341\u4E2A\u4E3B\u9898\u4E0D\u540C\uFF0C\u8986\u76D6\u516D\u79CD\u573A\u5730\u673A\u5236", new Set(themes.map((wave2) => wave2.theme)).size === 10 && new Set(themes.map((wave2) => wave2.arena).filter(Boolean)).size === 6);
  check("\u65E0\u5C3D\u8F6E\u6362\u5305\u542B\u4E09\u4E2A\u9053\u5177\u793A\u8303", new Set(themes.map((wave2) => wave2.demoItem).filter(Boolean)).size === 3);
  g.startLevel(ENDLESS_LEVEL.id);
  deploy(g, "dragon", 1, 1);
  g.setState("paused");
  const old = g.createEndlessCheckpoint();
  if (!old) throw new Error("\u7F3A\u5C11\u8FC1\u79FB\u6D4B\u8BD5\u5B58\u6863");
  const slot = old.cards.indexOf("dragon");
  old.cards[slot] = "fragrantPenguin";
  old.battle.units[0].defId = "fragrantPenguin";
  old.battle.cardCds.fragrantPenguin = old.battle.cardCds.dragon;
  delete old.battle.cardCds.dragon;
  writeEndlessCheckpoint("old-penguin", old);
  const migrated = loadEndlessCheckpoint("old-penguin");
  check("\u65E7\u65E0\u5C3D\u5361\u7EC4\u4E0E\u5DF2\u90E8\u7F72\u7684\u9999\u4F01\u9E45\u53EF\u8FC1\u79FB", migrated?.cards.length === 6 && !migrated.cards.includes("fragrantPenguin") && migrated.battle.units[0].defId === migrated.cards[slot]);
  if (migrated) {
    const resumed = newGame().g;
    resumed.restoreEndlessCheckpoint(migrated);
    resumed.setState("playing");
    run(resumed, 0.1);
    check("\u8FC1\u79FB\u9635\u5BB9\u80FD\u7EE7\u7EED\u6218\u6597", resumed.units.length === 1);
  }
}
console.log(`
\u5931\u8D25\u7528\u4F8B\uFF1A${failures}`);
process.exit(failures > 0 ? 1 : 0);
