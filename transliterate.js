/*
 * AkhorBodol — Banglish to Bangla transliteration engine.
 *
 * Two layers, both fully offline:
 *   1. A dictionary of common Banglish words with their correct Bangla
 *      spelling (ami -> আমি, dhonnobad -> ধন্যবাদ). Phonetics alone cannot
 *      know these spellings, so the dictionary always wins.
 *   2. A phonetic parser for everything else (Avro-style sounds):
 *      kh -> খ, chh -> ছ, ng -> ং, aa -> আ, ee -> ঈ, oo -> ঊ ...
 *
 * URLs, emails and words that already contain Bangla are left untouched.
 */
(function (global) {
  "use strict";

  var DICTIONARY = {
    // pronouns
    ami: "আমি", tumi: "তুমি", apni: "আপনি", se: "সে", tara: "তারা",
    amra: "আমরা", tomra: "তোমরা", apnara: "আপনারা", amar: "আমার",
    tomar: "তোমার", apnar: "আপনার", tar: "তার", amader: "আমাদের",
    tomader: "তোমাদের", apnader: "আপনাদের", tader: "তাদের",
    amake: "আমাকে", tomake: "তোমাকে", apnake: "আপনাকে", take: "তাকে",
    nije: "নিজে", nijer: "নিজের", nijeke: "নিজেকে", keu: "কেউ",
    keo: "কেউ", kew: "কেউ", sobai: "সবাই", shobai: "সবাই",
    oneke: "অনেকে", onekei: "অনেকেই", sobar: "সবার", shobar: "সবার",
    // questions
    ki: "কী", keno: "কেন", kemon: "কেমন", kothay: "কোথায়",
    kokhon: "কখন", kivabe: "কীভাবে", kibhabe: "কীভাবে", koto: "কত",
    kotodur: "কতদূর", konta: "কোনটা", kon: "কোন", ke: "কে",
    kara: "কারা", kar: "কার", kader: "কাদের", kake: "কাকে",
    kemne: "কেমনে", kotokhon: "কতক্ষণ", kotha: "কথা", kothao: "কোথাও",
    // yes / no / being
    ha: "হ্যাঁ", hya: "হ্যাঁ", hae: "হ্যাঁ", na: "না", nah: "না",
    naa: "না", thik: "ঠিক", ache: "আছে", ase: "আছে", nai: "নেই",
    nei: "নেই", hobe: "হবে", holo: "হলো", hoy: "হয়",
    hoyeche: "হয়েছে", hoise: "হয়েছে", hoyese: "হয়েছে",
    hoche: "হচ্ছে", hocche: "হচ্ছে", hoto: "হতো", hole: "হলে",
    hobena: "হবে না", hoyni: "হয়নি", hoyecheki: "হয়েছে কি",
    // do
    kori: "করি", koro: "করো", kore: "করে", koren: "করেন",
    korlam: "করলাম", korle: "করলে", korbo: "করবো", korte: "করতে",
    kora: "করা", korchi: "করছি", korcho: "করছো", korchen: "করছেন",
    korechi: "করেছি", korecho: "করেছো", korechen: "করেছেন",
    koriye: "করিয়ে", korano: "করানো", korar: "করার", korlei: "করলেই",
    // say
    boli: "বলি", bolo: "বলো", bole: "বলে", bolen: "বলেন",
    bollam: "বললাম", bolbo: "বলবো", bolte: "বলতে", bola: "বলা",
    bolchi: "বলছি", bolcho: "বলছো", bolchen: "বলছেন",
    bolechi: "বলেছি", bolecho: "বলেছো", bolechen: "বলেছেন",
    bollei: "বললেই", bolar: "বলার",
    // go / come
    jai: "যাই", jao: "যাও", jay: "যায়", jan: "যান",
    gelam: "গেলাম", gelo: "গেলো", jabo: "যাবো", jete: "যেতে",
    jawa: "যাওয়া", jacche: "যাচ্ছে", jacchi: "যাচ্ছি",
    jaccho: "যাচ্ছো", jacchen: "যাচ্ছেন", giye: "গিয়ে",
    giyechi: "গিয়েছি", giyecho: "গিয়েছো", jaben: "যাবেন",
    jabe: "যাবে", gele: "গেলে", jawar: "যাওয়ার",
    asi: "আসি", aso: "আসো", ashe: "আসে", asen: "আসেন",
    aslam: "আসলাম", asbo: "আসবো", ashte: "আসতে", asa: "আসা",
    aschi: "আসছি", asche: "আসছে", ascho: "আসছো", aschen: "আসছেন",
    eshe: "এসে", ese: "এসে", eshechi: "এসেছি", eshecho: "এসেছো",
    asbe: "আসবে", asben: "আসবেন", aslei: "আসলেই", ashar: "আসার",
    // eat / see / hear / write / read
    khai: "খাই", khao: "খাও", khay: "খায়", khan: "খান",
    khelam: "খেলাম", khabo: "খাবো", khete: "খেতে", khawa: "খাওয়া",
    khacchi: "খাচ্ছি", khacche: "খাচ্ছে", khaccho: "খাচ্ছো",
    kheye: "খেয়ে", kheyechi: "খেয়েছি", kheyecho: "খেয়েছো",
    dekhi: "দেখি", dekho: "দেখো", dekhe: "দেখে", dekhen: "দেখেন",
    dekhlam: "দেখলাম", dekhbo: "দেখবো", dekhte: "দেখতে",
    dekha: "দেখা", dekhchi: "দেখছি", dekhche: "দেখছে",
    dekhechi: "দেখেছি", dekhecho: "দেখেছো", dekhao: "দেখাও",
    dekhiye: "দেখিয়ে", dekhar: "দেখার", dekhlei: "দেখলেই",
    shuni: "শুনি", shono: "শোনো", shone: "শোনে", shonen: "শোনেন",
    shunlam: "শুনলাম", shunbo: "শুনবো", shunte: "শুনতে",
    shona: "শোনা", shunchi: "শুনছি", shunche: "শুনছে",
    shune: "শুনে", shunechi: "শুনেছি", shuniye: "শুনিয়ে",
    likhi: "লিখি", lekho: "লেখো", lekhe: "লেখে", lekhen: "লেখেন",
    likhlam: "লিখলাম", likhbo: "লিখবো", likhte: "লিখতে",
    lekha: "লেখা", likhchi: "লিখছি", likhche: "লিখছে",
    likhe: "লিখে", likhechi: "লিখেছি", lekhar: "লেখার",
    pori: "পড়ি", poro: "পড়ো", pore: "পড়ে", poren: "পড়েন",
    porlam: "পড়লাম", porbo: "পড়বো", porte: "পড়তে", pora: "পড়া",
    porchi: "পড়ছি", porche: "পড়ছে", porechi: "পড়েছি",
    porashona: "পড়াশোনা", porashuna: "পড়াশুনা", porer: "পরের",
    // think / want / can / need
    bhabi: "ভাবি", bhabo: "ভাবো", bhabe: "ভাবে", bhabchi: "ভাবছি",
    bhabche: "ভাবছে", bhebe: "ভেবে", bhabna: "ভাবনা",
    chai: "চাই", chao: "চাও", chay: "চায়", chan: "চান",
    chailam: "চাইলাম", chaile: "চাইলে", chawa: "চাওয়া",
    chacchi: "চাচ্ছি", chacche: "চাচ্ছে", chaccho: "চাচ্ছো",
    pari: "পারি", paro: "পারো", pare: "পারে", paren: "পারেন",
    parlam: "পারলাম", parbo: "পারবো", parle: "পারলে", para: "পারা",
    parchi: "পারছি", parcho: "পারছো", parchen: "পারছেন",
    parina: "পারি না", parbena: "পারবে না", parbe: "পারবে",
    lagbe: "লাগবে", lage: "লাগে", lagche: "লাগছে", laglo: "লাগলো",
    lagto: "লাগতো", laglei: "লাগলেই",
    dorkar: "দরকার", proyojon: "প্রয়োজন", iccha: "ইচ্ছা",
    // give / take / stay / sit / sleep / play / learn
    dibo: "দেবো", dao: "দাও", deo: "দাও", dey: "দেয়", den: "দেন",
    dilam: "দিলাম", dite: "দিতে", dewa: "দেওয়া", dicchi: "দিচ্ছি",
    dicche: "দিচ্ছে", diccho: "দিচ্ছো", diye: "দিয়ে",
    diyechi: "দিয়েছি", diyecho: "দিয়েছো", dewar: "দেওয়ার",
    nibo: "নেবো", nao: "নাও", ney: "নেয়", nen: "নেন",
    nilam: "নিলাম", nite: "নিতে", newa: "নেওয়া", nicchi: "নিচ্ছি",
    nicche: "নিচ্ছে", niye: "নিয়ে", niyechi: "নিয়েছি",
    thaki: "থাকি", thako: "থাকো", thake: "থাকে", thaken: "থাকেন",
    thaklam: "থাকলাম", thakbo: "থাকবো", thakte: "থাকতে",
    thaka: "থাকা", thakchi: "থাকছি", thakche: "থাকছে",
    theke: "থেকে", thakbe: "থাকবে", thaklei: "থাকলেই",
    boshi: "বসি", bosho: "বসো", boshe: "বসে", boshlam: "বসলাম",
    boshbo: "বসবো", boshte: "বসতে", bosha: "বসা",
    boshchi: "বসছি", boshechi: "বসেছি",
    ghumai: "ঘুমাই", ghumao: "ঘুমাও", ghumay: "ঘুমায়",
    ghumalam: "ঘুমালাম", ghumabo: "ঘুমাবো", ghumate: "ঘুমাতে",
    ghum: "ঘুম", ghumiye: "ঘুমিয়ে", ghumiyechi: "ঘুমিয়েছি",
    kheli: "খেলি", khelo: "খেলো", khele: "খেলে", khelbo: "খেলবো",
    khelte: "খেলতে", khela: "খেলা", khelchi: "খেলছি",
    khelche: "খেলছে", khelechi: "খেলেছি",
    shikhi: "শিখি", shikho: "শেখো", shikhe: "শিখে",
    shikhlam: "শিখলাম", shikhbo: "শিখবো", shikhte: "শিখতে",
    shikha: "শেখা", shikhchi: "শিখছি", shikhche: "শিখছে",
    // understand / know / love
    bujhi: "বুঝি", bujho: "বোঝো", bujhe: "বুঝে", bujhlam: "বুঝলাম",
    bujhbo: "বুঝবো", bujhte: "বুঝতে", bujha: "বোঝা",
    bujhchi: "বুঝছি", bujhche: "বুঝছে", bujhiye: "বুঝিয়ে",
    bujhina: "বুঝি না", bujhechi: "বুঝেছি",
    jani: "জানি", jano: "জানো", jane: "জানে", janen: "জানেন",
    janlam: "জানলাম", janbo: "জানবো", jante: "জানতে", jana: "জানা",
    janchi: "জানছি", janche: "জানছে", janiye: "জানিয়ে",
    janina: "জানি না", jene: "জেনে", jenechi: "জেনেছি",
    chini: "চিনি", chino: "চেনো", chine: "চেনে", chinlam: "চিনলাম",
    chinina: "চিনি না", chena: "চেনা",
    bhalobashi: "ভালোবাসি", bhalobasho: "ভালোবাসো",
    bhalobashe: "ভালোবাসে", bhalobasha: "ভালোবাসা",
    bhalobese: "ভালোবেসে", bhalo: "ভালো", kharap: "খারাপ",
    mon: "মন", moner: "মনের", mone: "মনে",
    // make / send / keep / hold / move
    banao: "বানাও", baniye: "বানিয়ে", banano: "বানানো",
    banabo: "বানাবো", banalam: "বানালাম", banate: "বানাতে",
    baniyechi: "বানিয়েছি", banai: "বানাই", banay: "বানায়",
    bananor: "বানানোর", banale: "বানালে",
    pathao: "পাঠাও", pathai: "পাঠাই", pathiye: "পাঠিয়ে",
    pathalam: "পাঠালাম", pathabo: "পাঠাবো", pathate: "পাঠাতে",
    pathano: "পাঠানো", pathiyechi: "পাঠিয়েছি",
    rakho: "রাখো", rakhi: "রাখি", rakhe: "রাখে", rakhlam: "রাখলাম",
    rakhbo: "রাখবো", rakhte: "রাখতে", rakha: "রাখা",
    rekhe: "রেখে", rekhechi: "রেখেছি",
    dhoro: "ধরো", dhori: "ধরি", dhore: "ধরে", dhorlam: "ধরলাম",
    dhorbo: "ধরবো", dhorte: "ধরতে", dhora: "ধরা",
    chol: "চল", cholo: "চলো", cholun: "চলুন", cholbe: "চলবে",
    cholche: "চলছে", chole: "চলে", chollam: "চললাম",
    cholchi: "চলছি", cholar: "চলার",
    utho: "ওঠো", uthi: "উঠি", uthe: "উঠে", uthlam: "উঠলাম",
    uthbo: "উঠবো", uthte: "উঠতে", utha: "ওঠা", uthechi: "উঠেছি",
    namo: "নামো", nami: "নামি", neme: "নেমে", namlam: "নামলাম",
    nambo: "নামবো", namte: "নামতে", nama: "নামা",
    ferot: "ফেরত", fire: "ফিরে", firlam: "ফিরলাম", firbo: "ফিরবো",
    firte: "ফিরতে", fera: "ফেরা",
    ghurte: "ঘুরতে", ghure: "ঘুরে", ghurlam: "ঘুরলাম",
    ghurbo: "ঘুরবো", ghora: "ঘোরা", ghuriye: "ঘুরিয়ে",
    cheshta: "চেষ্টা", cesta: "চেষ্টা", shahajjo: "সাহায্য",
    sahajjo: "সাহায্য", ranna: "রান্না",
    // time
    ekhon: "এখন", tokhon: "তখন", aj: "আজ", ajke: "আজকে",
    kal: "কাল", kalke: "কালকে", gotokal: "গতকাল",
    agamikal: "আগামীকাল", sokal: "সকাল", shokal: "সকাল",
    dupur: "দুপুর", bikal: "বিকাল", sondha: "সন্ধ্যা",
    shondha: "সন্ধ্যা", rat: "রাত", raat: "রাত", rate: "রাতে",
    dine: "দিনে", din: "দিন", soptaho: "সপ্তাহ", shoptaho: "সপ্তাহ",
    mash: "মাস", bochor: "বছর", somoy: "সময়", shomoy: "সময়",
    muhurto: "মুহূর্ত", ekhoni: "এখনই", ekhono: "এখনও",
    age: "এজ", ager: "আগের", agei: "আগেই", tarpor: "তারপর",
    taratari: "তাড়াতাড়ি", aste: "আস্তে", dhire: "ধীরে",
    shonibar: "শনিবার", robibar: "রবিবার", sombar: "সোমবার",
    mongolbar: "মঙ্গলবার", budhbar: "বুধবার",
    brihoshpotibar: "বৃহস্পতিবার", shukrobar: "শুক্রবার",
    january: "জানুয়ারি", february: "ফেব্রুয়ারি", march: "মার্চ",
    april: "এপ্রিল", may: "মে", june: "জুন", july: "জুলাই",
    august: "আগস্ট", september: "সেপ্টেম্বর", october: "অক্টোবর",
    november: "নভেম্বর", december: "ডিসেম্বর",
    // places
    basha: "বাসা", bashay: "বাসায়", bari: "বাড়ি", barite: "বাড়িতে",
    ghore: "ঘরে", ghor: "ঘর", rasta: "রাস্তা", rastay: "রাস্তায়",
    dokan: "দোকান", bazar: "বাজার", school: "স্কুল", college: "কলেজ",
    university: "ইউনিভার্সিটি", office: "অফিস", hospital: "হাসপাতাল",
    desh: "দেশ", deshe: "দেশে", bangladesh: "বাংলাদেশ",
    bangla: "বাংলা", banglay: "বাংলায়", banglar: "বাংলার",
    dhaka: "ঢাকা", rangpur: "রংপুর", gram: "গ্রাম", shohor: "শহর",
    sohor: "শহর", elaka: "এলাকা", jayga: "জায়গা", jaiga: "জায়গা",
    // people
    baba: "বাবা", ma: "মা", maa: "মা", bhai: "ভাই", bon: "বোন",
    apu: "আপু", dada: "দাদা", dadi: "দাদি", nana: "নানা",
    nani: "নানি", chacha: "চাচা", mama: "মামা", khala: "খালা",
    fufu: "ফুফু", bondhu: "বন্ধু", bondhura: "বন্ধুরা",
    manush: "মানুষ", manusher: "মানুষের", chele: "ছেলে",
    meye: "মেয়ে", chelera: "ছেলেরা", meyera: "মেয়েরা",
    sir: "স্যার", madam: "ম্যাডাম", teacher: "টিচার",
    student: "স্টুডেন্ট", poribar: "পরিবার", poribarer: "পরিবারের",
    // things / food
    boi: "বই", khata: "খাতা", kolom: "কলম", kaj: "কাজ",
    kaje: "কাজে", kajer: "কাজের", taka: "টাকা", takar: "টাকার",
    khabar: "খাবার", pani: "পানি", cha: "চা", coffee: "কফি",
    bhat: "ভাত", mach: "মাছ", mangsho: "মাংস", dim: "ডিম",
    dudh: "দুধ", fol: "ফল", shobji: "সবজি", sobji: "সবজি",
    golpo: "গল্প", bhasha: "ভাষা", shobdo: "শব্দ", bakko: "বাক্য",
    // tech / work (faithful loanword spelling)
    phone: "ফোন", mobile: "মোবাইল", computer: "কম্পিউটার",
    laptop: "ল্যাপটপ", internet: "ইন্টারনেট", facebook: "ফেসবুক",
    youtube: "ইউটিউব", google: "গুগল", chrome: "ক্রোম",
    extension: "এক্সটেনশন", website: "ওয়েবসাইট", app: "অ্যাপ",
    software: "সফটওয়্যার", code: "কোড", coding: "কোডিং",
    project: "প্রজেক্ট", class: "ক্লাস", semester: "সেমিস্টার",
    subject: "সাবজেক্ট", result: "রেজাল্ট", exam: "এক্সাম",
    job: "জব", chakri: "চাকরি", salary: "স্যালারি",
    interview: "ইন্টারভিউ", cv: "সিভি", portfolio: "পোর্টফোলিও",
    github: "গিটহাব", linkedin: "লিংকডইন", gmail: "জিমেইল",
    email: "ইমেইল", password: "পাসওয়ার্ড", login: "লগইন",
    download: "ডাউনলোড", upload: "আপলোড", install: "ইনস্টল",
    update: "আপডেট", delete: "ডিলিট", copy: "কপি", paste: "পেস্ট",
    click: "ক্লিক", button: "বাটন", page: "পেজ", link: "লিংক",
    video: "ভিডিও", photo: "ফটো", picture: "পিকচার",
    screenshot: "স্ক্রিনশট", design: "ডিজাইন", colour: "কালার",
    color: "কালার", logo: "লোগো", post: "পোস্ট", comment: "কমেন্ট",
    share: "শেয়ার", like: "লাইক", follow: "ফলো", message: "মেসেজ",
    chat: "চ্যাট", group: "গ্রুপ", online: "অনলাইন",
    offline: "অফলাইন", live: "লাইভ", demo: "ডেমো", test: "টেস্ট",
    check: "চেক", fix: "ফিক্স", bug: "বাগ", error: "এরর",
    version: "ভার্সন", release: "রিলিজ", publish: "পাবলিশ",
    deploy: "ডিপ্লয়", push: "পুশ", commit: "কমিট", repo: "রেপো",
    branch: "ব্রাঞ্চ", file: "ফাইল", folder: "ফোল্ডার", zip: "জিপ",
    pdf: "পিডিএফ", image: "ইমেজ", icon: "আইকন", font: "ফন্ট",
    text: "টেক্সট", title: "টাইটেল", name: "নাম", nam: "নাম",
    home: "হোম", back: "ব্যাক", next: "নেক্সট", start: "স্টার্ট",
    stop: "স্টপ", open: "ওপেন", close: "ক্লোজ", add: "অ্যাড",
    remove: "রিমুভ", edit: "এডিট", save: "সেভ", send: "সেন্ড",
    search: "সার্চ", select: "সিলেক্ট", option: "অপশন",
    setting: "সেটিং", settings: "সেটিংস", profile: "প্রোফাইল",
    account: "অ্যাকাউন্ট", user: "ইউজার", admin: "অ্যাডমিন",
    dashboard: "ড্যাশবোর্ড", free: "ফ্রি", help: "হেল্প",
    support: "সাপোর্ট", try: "ট্রাই", fast: "ফাস্ট",
    please: "প্লিজ", sorry: "সরি", thanks: "থ্যাংকস", ok: "ওকে",
    okay: "ওকে", hello: "হ্যালো", hi: "হাই", bye: "বাই",
    good: "গুড", nice: "নাইস", wow: "ওয়াও",
    // qualities / connectors
    boro: "বড়", choto: "ছোট", notun: "নতুন", purano: "পুরানো",
    purono: "পুরোনো", sundor: "সুন্দর", shundor: "সুন্দর",
    khub: "খুব", onek: "অনেক", beshi: "বেশি", kom: "কম",
    ektu: "একটু", olpo: "অল্প", shob: "সব", sob: "সব",
    shobkichu: "সবকিছু", sobkichu: "সবকিছু", kichu: "কিছু",
    kichui: "কিছুই", abar: "আবার", aro: "আরো", ekhane: "এখানে",
    okhane: "ওখানে", sekhane: "সেখানে", edike: "এদিকে",
    odike: "ওদিকে", upore: "উপরে", niche: "নিচে", bhitore: "ভিতরে",
    baire: "বাইরে", pashe: "পাশে", kache: "কাছে", dure: "দূরে",
    samne: "সামনে", shamne: "সামনে", pichone: "পিছনে",
    majhe: "মাঝে", majhkhane: "মাঝখানে", sathe: "সাথে",
    shathe: "সাথে", jonno: "জন্য", jonne: "জন্যে", jodi: "যদি",
    kintu: "কিন্তু", tobe: "তবে", ar: "আর", ebong: "এবং",
    othoba: "অথবা", naki: "নাকি", je: "যে", ja: "যা",
    jeta: "যেটা", jegulo: "যেগুলো", emon: "এমন", temon: "তেমন",
    emni: "এমনি", emne: "এমনে", shudhu: "শুধু", sudhu: "শুধু",
    matro: "মাত্র", pray: "প্রায়", hoito: "হয়তো", hoyto: "হয়তো",
    obosshoi: "অবশ্যই", nishchoi: "নিশ্চয়ই", dhonnobad: "ধন্যবাদ",
    shagotom: "স্বাগতম", assalamu: "আসসালামু", alaikum: "আলাইকুম",
    walaikum: "ওয়ালাইকুম", allah: "আল্লাহ",
    alhamdulillah: "আলহামদুলিল্লাহ", inshaallah: "ইনশাআল্লাহ",
    mane: "মানে", ashole: "আসলে", sotti: "সত্যি", shotti: "সত্যি",
    mithya: "মিথ্যা", bhul: "ভুল", vul: "ভুল", sothik: "সঠিক",
    problem: "প্রবলেম", somossa: "সমস্যা", somadhan: "সমাধান",
    upay: "উপায়", karon: "কারণ", karone: "কারণে", bishoy: "বিষয়",
    bisoy: "বিষয়", bepar: "ব্যাপার", bapar: "ব্যাপার",
    jinish: "জিনিস", jinis: "জিনিস", jinista: "জিনিসটা",
    // numbers in words
    ek: "এক", dui: "দুই", tin: "তিন", char: "চার", pach: "পাঁচ",
    panch: "পাঁচ", choy: "ছয়", shat: "সাত", sat: "সাত", aat: "আট",
    noy: "নয়", dosh: "দশ", egaro: "এগারো", baro: "বারো",
    tero: "তেরো", chouddo: "চৌদ্দ", ponero: "পনেরো", sholo: "ষোলো",
    sotero: "সতেরো", atharo: "আঠারো", unish: "উনিশ", bish: "বিশ",
    ekta: "একটা", ekjon: "একজন", duita: "দুইটা", duijon: "দুইজন",
    prothom: "প্রথম", ditiyo: "দ্বিতীয়", tritiyo: "তৃতীয়",
    shesh: "শেষ", sesh: "শেষ", shuru: "শুরু", suru: "শুরু",
    // nature / body / feelings
    brishti: "বৃষ্টি", rod: "রোদ", batash: "বাতাস", akash: "আকাশ",
    megh: "মেঘ", surjo: "সূর্য", chand: "চাঁদ", ful: "ফুল",
    gach: "গাছ", pata: "পাতা", nodi: "নদী", sagor: "সাগর",
    pahar: "পাহাড়", mati: "মাটি", agun: "আগুন", gorom: "গরম",
    thanda: "ঠান্ডা", shit: "শীত", grishmo: "গ্রীষ্ম",
    borsha: "বর্ষা", bosonto: "বসন্ত", matha: "মাথা", chokh: "চোখ",
    kan: "কান", nak: "নাক", mukh: "মুখ", hat: "হাত", pa: "পা",
    shorir: "শরীর", sorir: "শরীর", oshustho: "অসুস্থ",
    sustho: "সুস্থ", oshudh: "ওষুধ", doctor: "ডাক্তার",
    diabetes: "ডায়াবেটিস", sugar: "সুগার", khushi: "খুশি",
    dukkho: "দুঃখ", rag: "রাগ", hashi: "হাসি", kanna: "কান্না",
    bhoy: "ভয়", asha: "আশা", shopno: "স্বপ্ন", sopno: "স্বপ্ন",
    // small common words
    eta: "এটা", oita: "ওইটা", seta: "সেটা", egulo: "এগুলো",
    ogulo: "ওগুলো", segulo: "সেগুলো", ei: "এই", oi: "ওই",
    sei: "সেই", ekbar: "একবার", duibar: "দুইবার", protidin: "প্রতিদিন",
    prottek: "প্রত্যেক", protita: "প্রতিটা", nijei: "নিজেই",
    ekai: "একাই", eksathe: "একসাথে",
    alada: "আলাদা", ekdom: "একদম", puropuri: "পুরোপুরি",
    motamuti: "মোটামুটি", prayi: "প্রায়ই", 
    kokhono: "কখনো", kokhonoi: "কখনোই", shobshomoy: "সবসময়",
    sobsomoy: "সবসময়", shobsomoy: "সবসময়"
  };

  // More everyday forms: future, past and habitual verb endings,
  // plus words whose spelling phonetics alone would get wrong.
  Object.assign(DICTIONARY, {
    acho: "আছো", achi: "আছি", achen: "আছেন", chilam: "ছিলাম",
    chilo: "ছিলো", chila: "ছিলা", chilen: "ছিলেন",
    jaar: "যার", jar: "যার", jara: "যারা", jake: "যাকে",
    jader: "যাদের", kaaj: "কাজ", banglish: "বাংলিশ",
    naam: "নাম", sajed: "সাজেদ", rahman: "রহমান",
    ta: "টা", ti: "টি", te: "তে", ra: "রা", der: "দের", er: "এর",
    adda: "আড্ডা", bela: "বেলা", maathe: "মাঠে", math: "মাঠ",
    krishok: "কৃষক", chhatro: "ছাত্র", chhatri: "ছাত্রী",
    porikkha: "পরীক্ষা", golpo: "গল্প", visit: "ভিজিট",
    felo: "ফেলো", felam: "ফেললাম", fele: "ফেলে", felbe: "ফেলবে",
    fello: "ফেললো", felte: "ফেলতে", fela: "ফেলা",
    korbe: "করবে", bolbe: "বলবে", khabe: "খাবে", dekhbe: "দেখবে",
    shunbe: "শুনবে", likhbe: "লিখবে", porbe: "পড়বে",
    bhabbe: "ভাববে", chaibe: "চাইবে", dibe: "দেবে", nibe: "নেবে",
    boshbe: "বসবে", ghumabe: "ঘুমাবে", khelbe: "খেলবে",
    shikhbe: "শিখবে", bujhbe: "বুঝবে", janbe: "জানবে",
    banabe: "বানাবে", pathabe: "পাঠাবে", rakhbe: "রাখবে",
    dhorbe: "ধরবে", uthbe: "উঠবে", nambe: "নামবে", firbe: "ফিরবে",
    ghurbe: "ঘুরবে", korben: "করবেন", bolben: "বলবেন",
    khaben: "খাবেন", dekhben: "দেখবেন", shunben: "শুনবেন",
    likhben: "লিখবেন", porben: "পড়বেন", parben: "পারবেন",
    diben: "দেবেন", niben: "নেবেন", thakben: "থাকবেন",
    banaben: "বানাবেন", pathaben: "পাঠাবেন", rakhben: "রাখবেন",
    janben: "জানবেন", bujhben: "বুঝবেন", shikhben: "শিখবেন",
    khelben: "খেলবেন", ghumaben: "ঘুমাবেন", boshben: "বসবেন",
    cholben: "চলবেন", uthben: "উঠবেন", namben: "নামবেন",
    firben: "ফিরবেন", ghurben: "ঘুরবেন", chaiben: "চাইবেন",
    korlo: "করলো", bollo: "বললো", aslo: "আসলো", dekhlo: "দেখলো",
    shunlo: "শুনলো", likhlo: "লিখলো", porlo: "পড়লো",
    bhablo: "ভাবলো", chailo: "চাইলো", parlo: "পারলো",
    dilo: "দিলো", nilo: "নিলো", thaklo: "থাকলো", boshlo: "বসলো",
    ghumalo: "ঘুমালো", khello: "খেললো", shikhlo: "শিখলো",
    bujhlo: "বুঝলো", janlo: "জানলো", banalo: "বানালো",
    pathalo: "পাঠালো", rakhlo: "রাখলো", dhorlo: "ধরলো",
    uthlo: "উঠলো", namlo: "নামলো", firlo: "ফিরলো", ghurlo: "ঘুরলো",
    korto: "করতো", bolto: "বলতো", jeto: "যেতো", asto: "আসতো",
    kheto: "খেতো", dekhto: "দেখতো", shunto: "শুনতো",
    likhto: "লিখতো", porto: "পড়তো", bhabto: "ভাবতো",
    chaito: "চাইতো", parto: "পারতো", dito: "দিতো", nito: "নিতো",
    thakto: "থাকতো", boshto: "বসতো", ghumato: "ঘুমাতো",
    khelto: "খেলতো", shikhto: "শিখতো", bujhto: "বুঝতো",
    janto: "জানতো", banato: "বানাতো", pathato: "পাঠাতো",
    rakhto: "রাখতো", dhorto: "ধরতো", ashbe: "আসবে", ashben: "আসবেন",
    sale: "সালে", site: "সাইট", mail: "মেইল", to: "তো",
    golap: "গোলাপ", sona: "সোনা", rupa: "রুপা", loha: "লোহা",
    mosha: "মশা", poka: "পোকা", pakhi: "পাখি", projapoti: "প্রজাপতি",
    kini: "কিনি", kino: "কেনো", kine: "কিনে", kinlam: "কিনলাম",
    kinbo: "কিনবো", kinte: "কিনতে", kena: "কেনা", kinchi: "কিনছি",
    kinbe: "কিনবে", kinlo: "কিনলো", kinto: "কিনতো"
  });

  // Suffixes that can attach to a dictionary stem: bondhu+der, basha+te ...
  var SUFFIXES = [
    ["guloke", "গুলোকে"], ["gulor", "গুলোর"], ["gulo", "গুলো"],
    ["gula", "গুলা"], ["derke", "দেরকে"], ["der", "দের"],
    ["take", "টাকে"], ["tar", "টার"], ["tay", "টায়"],
    ["ke", "কে"], ["te", "তে"], ["er", "এর"], ["ta", "টা"],
    ["ti", "টি"], ["ra", "রা"], ["e", "এ"]
  ];

  var CONSONANTS = {
    chh: "ছ", kh: "খ", gh: "ঘ", ng: "ং", ch: "চ", jh: "ঝ",
    th: "থ", dh: "ধ", ph: "ফ", bh: "ভ", sh: "শ", zh: "ঝ",
    k: "ক", g: "গ", c: "চ", j: "জ", z: "জ", t: "ত", d: "দ",
    n: "ন", p: "প", f: "ফ", b: "ব", v: "ভ", m: "ম", y: "য",
    r: "র", l: "ল", s: "স", h: "হ", q: "ক", w: "ওয়", x: "ক্স"
  };

  // Capital letters carry the retroflex / special sounds, Avro style.
  var CAPITALS = {
    T: "ট", Th: "ঠ", D: "ড", Dh: "ঢ", N: "ণ", S: "ষ",
    R: "ড়", Rh: "ঢ়", Y: "য়", G: "জ্ঞ"
  };

  var VOWELS = {
    rri: ["ঋ", "ৃ"], oi: ["ঐ", "ৈ"], ou: ["ঔ", "ৌ"],
    aa: ["আ", "া"], ee: ["ঈ", "ী"], oo: ["ঊ", "ূ"],
    ai: ["আই", "াই"], au: ["আউ", "াউ"],
    a: ["আ", "া"], i: ["ই", "ি"], u: ["উ", "ু"],
    e: ["এ", "ে"], o: ["ও", "ো"]
  };

  var HASANT = "্";
  var BANGLA_DIGITS = "০১২৩৪৫৬৭৮৯";

  function isVowelAt(word, i) {
    return "aeiou".indexOf(word[i]) !== -1;
  }

  function matchConsonant(word, i) {
    var three = word.slice(i, i + 3);
    var two = word.slice(i, i + 2);
    if (CONSONANTS[three]) return { len: 3, out: CONSONANTS[three], key: three };
    if (CONSONANTS[two]) return { len: 2, out: CONSONANTS[two], key: two };
    if (CONSONANTS[word[i]]) return { len: 1, out: CONSONANTS[word[i]], key: word[i] };
    return null;
  }

  function matchVowel(word, i) {
    var three = word.slice(i, i + 3);
    var two = word.slice(i, i + 2);
    if (VOWELS[three]) return { len: 3, pair: VOWELS[three], key: three };
    if (VOWELS[two]) return { len: 2, pair: VOWELS[two], key: two };
    if (VOWELS[word[i]]) return { len: 1, pair: VOWELS[word[i]], key: word[i] };
    return null;
  }

  /*
   * Phonetic fallback. "a" after a consonant is the আ-kar (ka -> কা,
   * baba -> বাবা); "o" is the inherent অ except at the end of a word
   * (koro -> করো, kemon -> কেমন). The dictionary covers the common
   * words where that guess would be wrong (tomar -> তোমার).
   */
  function phonetic(word) {
    var out = "";
    var i = 0;
    var prevWasConsonant = false;

    while (i < word.length) {
      var ch = word[i];

      // Capital retroflex letters, only when typed as capitals.
      var capTwo = word.slice(i, i + 2);
      if (CAPITALS[capTwo] && /[A-Z]/.test(ch) && i > 0) {
        if (prevWasConsonant) out += HASANT;
        out += CAPITALS[capTwo];
        i += 2;
        prevWasConsonant = true;
        continue;
      }
      if (CAPITALS[ch] && /[A-Z]/.test(ch) && i > 0) {
        if (prevWasConsonant) out += HASANT;
        out += CAPITALS[ch];
        i += 1;
        prevWasConsonant = true;
        continue;
      }

      var lower = word.toLowerCase();
      var cons = matchConsonant(lower, i);
      if (cons && !isVowelAt(lower, i)) {
        var next = i + cons.len;
        var vowel = matchVowel(lower, next);

        if (cons.key === "ng") {
          // rong -> রং, bangla -> বাংলা (dictionary), sangge -> সঙ্গে
          out += "ং";
          i = next;
          prevWasConsonant = false;
          continue;
        }
        if (cons.key === "y" && prevWasConsonant) {
          out += HASANT + "য";
          i = next;
          prevWasConsonant = true;
          continue;
        }

        if (prevWasConsonant) out += HASANT;
        out += cons.out;

        if (vowel) {
          var isLast = next + vowel.len >= word.length;
          if (vowel.key === "o" && !isLast) {
            // inherent অ: no matra (ko-ro -> করো, first syllable bare)
          } else if (vowel.key === "a" && next + vowel.len < word.length &&
                     matchConsonant(lower, next + vowel.len) &&
                     !matchVowel(lower, next + vowel.len + (matchConsonant(lower, next + vowel.len) || {}).len || 0)) {
            out += vowel.pair[1];
          } else {
            out += vowel.pair[1];
          }
          i = next + vowel.len;
          prevWasConsonant = false;
        } else {
          i = next;
          prevWasConsonant = true;
        }
        continue;
      }

      var v = matchVowel(lower, i);
      if (v) {
        if (prevWasConsonant) {
          out += v.pair[1];
        } else if (v.key === "a" && i === 0 && word.length > 1 &&
                   matchConsonant(lower, 1) && matchVowel(lower, 1 + matchConsonant(lower, 1).len)) {
          out += "অ"; // akash is in the dictionary; this is for a- words
        } else if (v.key === "o" && i === 0) {
          out += "অ";
        } else {
          out += v.pair[0];
        }
        i += v.len;
        prevWasConsonant = false;
        continue;
      }

      out += ch;
      i += 1;
      prevWasConsonant = false;
    }
    return out;
  }

  function convertWord(rawWord) {
    if (!rawWord) return rawWord;
    // Already Bangla, or contains digits mixed in: leave it alone.
    if (/[\u0980-\u09FF]/.test(rawWord)) return rawWord;
    if (/\d/.test(rawWord)) return rawWord;

    var lower = rawWord.toLowerCase();
    if (DICTIONARY[lower]) return DICTIONARY[lower];

    for (var s = 0; s < SUFFIXES.length; s++) {
      var suffix = SUFFIXES[s][0];
      if (lower.length > suffix.length + 2 && lower.endsWith(suffix)) {
        var stem = lower.slice(0, -suffix.length);
        if (DICTIONARY[stem]) return DICTIONARY[stem] + SUFFIXES[s][1];
      }
    }

    // All-caps short words are usually abbreviations (CSE, NU, HSC).
    if (/^[A-Z]{2,5}$/.test(rawWord)) return rawWord;

    return phonetic(rawWord);
  }

  function looksLikeUrlOrEmail(text) {
    return /^(https?:\/\/|www\.)/i.test(text) ||
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text) ||
      /^[a-z0-9-]+\.(com|net|org|bd|io|dev|app|me|co)(\/\S*)?$/i.test(text);
  }

  /*
   * Convert a whole text. Options:
   *   danda: true        -> sentence-ending "." becomes "।"
   *   banglaDigits: true -> 123 becomes ১২৩
   */
  function convert(text, options) {
    options = options || {};
    if (!text) return "";

    var protectedParts = [];
    var shielded = text.replace(
      /(https?:\/\/[^\s]+|www\.[^\s]+|[^\s@]+@[^\s@]+\.[^\s@]+|[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|net|org|bd|io|dev|app|me|co)(?:\/[^\s]*)?)/gi,
      function (match) {
        protectedParts.push(match);
        return "\uE000" + (protectedParts.length - 1) + "\uE001";
      }
    );

    var result = shielded.replace(/[A-Za-z][A-Za-z']*/g, function (word, offset, whole) {
      // Do not touch a word glued to a URL/email/path character.
      var before = whole[offset - 1] || "";
      var after = whole[offset + word.length] || "";
      if (before === "@" || before === "/" || before === "." || before === "_" ||
          after === "@" || after === "/") {
        return word;
      }
      return convertWord(word.replace(/'/g, ""));
    });

    result = result.replace(/\uE000(\d+)\uE001/g, function (_, index) {
      return protectedParts[Number(index)];
    });

    if (options.banglaDigits) {
      result = result.replace(/[0-9]/g, function (d) {
        return BANGLA_DIGITS[Number(d)];
      });
    }
    if (options.danda) {
      result = result.replace(/([^\d])\.(?=\s|$)/g, "$1।");
    }
    return result;
  }

  // Convert one just-typed word (used by the content script on space).
  function convertTypedWord(word, options) {
    if (!word || looksLikeUrlOrEmail(word)) return word;
    return convert(word, options);
  }

  var api = {
    convert: convert,
    convertWord: convertWord,
    convertTypedWord: convertTypedWord,
    looksLikeUrlOrEmail: looksLikeUrlOrEmail,
    dictionarySize: Object.keys(DICTIONARY).length
  };

  global.AkhorBodol = api;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
