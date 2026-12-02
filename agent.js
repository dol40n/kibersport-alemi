// =============================================================
//  «Арена» — «Киберспорт әлемі» сайтының AI көмекшісі
//  Жұмыс принципі: мәтінді талдау → ниетті (intent) анықтау →
//  сайт деректерінен (data.js) жауап құрастыру → әрекет орындау
// =============================================================

const Agent = {
  // Агенттің қысқа мерзімді жадысы
  memory: { name: null, last: null, awaiting: null, misses: 0 },

  // ---------- 1. Мәтінді өңдеу ----------
  prepare(raw) {
    const text = raw.toLowerCase().replace(/ё/g, "е").trim();
    const toks = text.replace(/[^\p{L}\p{N}\s]/gu, " ").split(/\s+/).filter(Boolean);
    return { raw, text, toks };
  },

  // Кілт сөз мәтінде бар ма? Қысқа сөздер толық сәйкес келуі керек,
  // ұзын сөздер жалғаумен келсе де танылады (команда → командалар)
  match(ctx, key) {
    if (key.includes(" ")) return ctx.text.includes(key);
    if (key.length <= 3) return ctx.toks.includes(key);
    return ctx.toks.some((t) => t.startsWith(key));
  },
  hasAny(ctx, keys) {
    return keys.some((k) => this.match(ctx, k));
  },

  // ---------- 2. Сайт мазмұнынан нысандарды табу ----------
  findEntities(ctx) {
    const all = [
      ...GAMES.map((item) => ({ type: "game", item })),
      ...TEAMS.map((item) => ({ type: "team", item })),
      ...TOURNAMENTS.map((item) => ({ type: "tour", item })),
    ];
    return all.filter((e) => this.hasAny(ctx, e.item.keys));
  },

  describe(e) {
    const x = e.item;
    if (e.type === "game")
      return `${x.name} — ${this.genreText[x.genre]} жанрындағы ойын. Әзірлеуші: ${x.dev}, шыққан жылы: ${x.year}. Формат: ${x.format}, платформа: ${x.platform}.\n${x.desc}`;
    if (e.type === "team")
      return `${x.name} — ${x.founded} жылы құрылған команда (${x.region}). Ойындары: ${x.games.join(", ")}.\nЖетістіктері: ${x.ach}`;
    return `${x.name} — ${x.game} бойынша турнир, ${x.since} жылдан бері өтеді (${x.org}).\n${x.desc}`;
  },

  genreText: { MOBA: "MOBA", "Шутер": "тактикалық шутер", "Мобильді": "мобильді MOBA" },

  short(e) {
    const x = e.item;
    if (e.type === "game") return `${x.name}: ${x.genre}, ${x.dev}, ${x.year} ж.`;
    if (e.type === "team") return `${x.name}: ${x.founded} ж. құрылған, ${x.region}.`;
    return `${x.name}: ${x.game}, ${x.since} жылдан бері.`;
  },

  compare(list) {
    const [a, b] = list;
    let out = "Салыстыру:\n" + list.map((e) => "• " + this.short(e)).join("\n");
    if (a.type === "game" && b.type === "game") {
      out += a.item.genre === b.item.genre
        ? `\nЕкеуі де ${a.item.genre} жанрына жатады, бірақ әзірлеушілері мен шыққан жылдары әртүрлі.`
        : `\nЖанрлары әртүрлі: ${a.item.name} — ${a.item.genre}, ${b.item.name} — ${b.item.genre}.`;
      out += `\nЕртерек шыққаны — ${a.item.year < b.item.year ? a.item.name : b.item.name}.`;
    }
    if (a.type === "team" && b.type === "team") {
      out += `\nЕртерек құрылғаны — ${a.item.founded < b.item.founded ? a.item.name : b.item.name}.`;
    }
    return out;
  },

  // ---------- 3. Ойын ұсыну ----------
  detectGenre(ctx) {
    if (this.hasAny(ctx, ["шутер", "атыс", "стрел", "shoot", "fps"])) return "shooter";
    if (this.hasAny(ctx, ["стратег", "moba", "моба"])) return "moba";
    if (this.hasAny(ctx, ["телефон", "мобиль", "смартфон", "phone", "android", "iphone"])) return "mobile";
    if (this.hasAny(ctx, ["жаңадан", "баста", "новичок", "алғаш"])) return "beginner";
    return null;
  },

  recommend(genre) {
    this.memory.awaiting = null;
    // ұсынылған ойынды есте сақтаймыз («Тағы толығырақ» үшін)
    const pick = { shooter: "valorant", moba: "dota2", mobile: "mlbb", beginner: "valorant" }[genre];
    this.memory.last = { type: "game", item: GAMES.find((g) => g.id === pick) };
    const tips = {
      shooter: "Шутер ұнаса — Valorant немесе Counter-Strike 2 ойнап көріңіз. Valorant-та кейіпкерлердің ерекше қабілеттері бар, ал CS2 көбіне атыс шеберлігі мен тактикаға сүйенеді.",
      moba: "Стратегия ұнаса — Dota 2 немесе League of Legends. Екеуі де 5 × 5 форматындағы MOBA, бірақ Dota 2 матчтары ұзағырақ әрі механикасы күрделірек.",
      mobile: "Смартфонда ойнасаңыз — Mobile Legends: Bang Bang. Матч 15–20 минутқа ғана созылады, ал ойын тәсілі Dota 2 мен LoL-ға ұқсас.",
      beginner: "Бастаушыға Valorant (ДК) немесе Mobile Legends (смартфон) ыңғайлы: ережелері түсінікті, ал матчтар тым ұзаққа созылмайды.",
    };
    return { text: tips[genre] + "\nОйындар бөлімінде олардың толық сипаттамасы бар.", chips: ["Ойындар бөліміне апар", "Тағы толығырақ"] };
  },

  // ---------- 4. Негізгі функция: жауап құрастыру ----------
  respond(raw) {
    const ctx = this.prepare(raw);
    const m = this.memory;
    if (!ctx.toks.length) return { text: "Сұрағыңызды жазыңыз 🙂" };

    // Пайдаланушының атын есте сақтау
    const nameMatch = raw.match(/(?:менің атым|менің есімім|меня зовут|my name is)\s+([\p{L}-]+)/iu);
    if (nameMatch) {
      m.name = nameMatch[1][0].toUpperCase() + nameMatch[1].slice(1);
      return { text: `Танысқаныма қуаныштымын, ${m.name}! Киберспорт туралы не білгіңіз келеді?`, chips: this.defaultChips };
    }

    // Алдыңғы сұраққа жауап (жанр күтіп тұрса)
    const genre = this.detectGenre(ctx);
    if (m.awaiting === "genre" && genre) return this.recommend(genre);

    // Сайт бойынша навигация
    const navVerb = ["апар", "көрсет", "ашып", "ашшы", "өтейік", "бөлім", "перейд", "покаж", "открой", "go to", "show"].some((v) => ctx.text.includes(v));
    const section = SECTIONS.find((s) => this.hasAny(ctx, s.keys));
    if (navVerb && section) {
      return { text: `«${section.title}» бөлімін ашып жатырмын ↓`, go: section.id };
    }

    // Сәлемдесу, алғыс, мүмкіндіктер
    if (this.hasAny(ctx, ["сәлем", "салем", "сәлеметсіз", "привет", "здравств", "hello", "hi", "hey", "қайырлы"]) && !this.findEntities(ctx).length) {
      const h = new Date().getHours();
      const g = h < 12 ? "Қайырлы таң" : h < 18 ? "Қайырлы күн" : "Қайырлы кеш";
      return { text: `${g}${m.name ? ", " + m.name : ""}! Мен «Арена» — киберспорт бойынша көмекшімін. Ойындар, командалар, турнирлер туралы сұраңыз.`, chips: this.defaultChips };
    }
    if (this.hasAny(ctx, ["рахмет", "рақмет", "спасибо", "thanks", "thank"])) {
      return { text: `Әрқашан көмектесуге дайынмын${m.name ? ", " + m.name : ""}! Тағы сұрағыңыз болса, жазыңыз.` };
    }
    if (["қош бол", "сау бол", "до свидания", "bye"].some((w) => ctx.text.includes(w)) || ctx.toks.includes("пока")) {
      return { text: `Сау болыңыз${m.name ? ", " + m.name : ""}! Киберспорт әлеміне қайта оралыңыз 👋` };
    }
    if (this.hasAny(ctx, ["кімсің", "істей", "көмек", "help", "помощ", "умеешь"]) || ctx.text.includes("сен кім") || ctx.text.includes("кто ты")) {
      return {
        text: "Мен мынаны істей аламын:\n• ойындар, командалар және турнирлер туралы айтып беремін;\n• екі ойынды немесе команданы салыстырамын;\n• сізге лайық ойын ұсынамын;\n• сайттың керек бөліміне апарамын;\n• белгілі бір жылдағы оқиғаларды табамын (мысалы, «2011»);\n• атыңызды және соңғы тақырыпты есте сақтаймын.",
        chips: this.defaultChips,
      };
    }

    // Ойын ұсыну
    const bestWords = ["ең мықты", "ең жақсы", "ең күшті", "лучш", "сильнейш", "best"].some((w) => ctx.text.includes(w));
    if (bestWords && section && section.id === "teams") {
      return { text: "«Ең мықты» команданы біржақты атау қиын — бәрі ойын мен маусымға байланысты. Бірақ сайттағы командалар ішінде Dota 2 бойынша ең беделді турнир The International-ды екі реттен жеңгендер бар: Team Spirit (2021, 2023) және Team Liquid (2017, 2024).", chips: ["Team Spirit туралы айт", "Team Liquid туралы айт"] };
    }
    const wantsGame = this.hasAny(ctx, ["кеңес", "ұсын", "посовет", "совет", "recommend", "ойнағ", "ойнасам"]) ||
      ["не ойна", "поиграть", "хочу играть", "қай ойын", "какую игру"].some((w) => ctx.text.includes(w)) || (bestWords && section && section.id === "games");
    if (wantsGame) {
      const named = this.findEntities(ctx).filter((e) => e.type === "game");
      if (named.length) {
        m.last = named[0]; m.awaiting = null;
        return { text: "Жақсы таңдау! " + this.describe(named[0]), chips: ["Тағы толығырақ"] };
      }
      if (genre) return this.recommend(genre);
      m.awaiting = "genre";
      return { text: "Қуана көмектесемін! Сізге қай түрі ұнайды: шутер, стратегия (MOBA) әлде смартфондағы ойындар?", chips: ["Шутер ұнайды", "Стратегия ұнайды", "Телефонда ойнаймын", "Мен жаңадан бастаймын"] };
    }

    // Нақты ойын / команда / турнир туралы сұрақ
    const found = this.findEntities(ctx);
    if (found.length >= 2 && this.hasAny(ctx, ["айырмашылы", "салыстыр", "разниц", "сравн", "vs", "мен", "немесе"])) {
      m.last = found[0]; m.misses = 0;
      return { text: this.compare(found.slice(0, 2)) };
    }
    if (found.length === 1 && found[0].type === "game" && this.hasAny(ctx, ["чемпион", "жеңімпаз", "жеңді", "турнир", "победи", "winner"])) {
      const g = found[0].item;
      const tour = TOURNAMENTS.find((t) => t.game === g.name || (g.id === "cs2" && t.game === "CS2"));
      if (tour) {
        m.last = { type: "tour", item: tour }; m.misses = 0;
        return { text: `${g.name} ойынының басты турнирі — ${tour.name} (${tour.since} жылдан бері өтеді).\n${tour.desc}\nЖеңімпаздар жыл сайын ауысады, сондықтан соңғы чемпионды турнирдің ресми сайтынан тексерген дұрыс.` };
      }
    }
    if (found.length === 1) {
      m.last = found[0]; m.misses = 0;
      return { text: this.describe(found[0]), chips: ["Тағы толығырақ", "Маған ойын ұсын"] };
    }
    if (found.length > 1) {
      m.last = found[0]; m.misses = 0;
      return { text: "Сұрағыңызда бірнеше тақырып бар:\n" + found.slice(0, 3).map((e) => "• " + this.short(e)).join("\n") };
    }

    // «Толығырақ» — соңғы талқыланған тақырып бойынша
    if (this.hasAny(ctx, ["толығырақ", "тағы", "толық", "подробн", "ещё", "еще", "more"]) && m.last) {
      const x = m.last.item;
      if (m.last.type === "game") return { text: x.more };
      const sec = m.last.type === "team" ? "teams" : "tournaments";
      return { text: `${x.name} туралы толық карточка төмендегі бөлімде. Сол жерге апарамын ↓`, go: sec };
    }

    // Жалпы тақырыптар
    if (this.hasAny(ctx, ["қазақстан", "казахстан", "kz", "қазақ", "казах", "kazakh"])) {
      return { text: "Қазақстандық ойыншылар да әлемдік деңгейде жеңіске жеткен. Мысалы, құрамында қазақстандық HObbit, AdreN және mou ойнаған Gambit командасы 2017 жылы PGL Major Kraków (CS:GO) турнирінде чемпион атанды." };
    }
    if (this.hasAny(ctx, ["жүлде", "рекорд", "приз", "ақша", "prize"])) {
      return { text: "Ең үлкен жүлде қоры The International 2021 турнирінде болды — шамамен 40 млн доллар. Бұл киберспорт тарихындағы рекорд." };
    }
    if (ctx.text.includes("ең ірі") || ctx.text.includes("ең үлкен") || ctx.text.includes("ең беделді") || ctx.text.includes("самый")) {
      m.last = { type: "tour", item: TOURNAMENTS[0] };
      return { text: "Ең беделді турнирлердің бірі — The International (Dota 2): оның 2021 жылғы жүлде қоры рекорд болды. Көрермен саны жағынан League of Legends әлем чемпионаты (Worlds) алдыңғы қатарда." };
    }
    if (genre && genre !== "beginner") {
      const info = {
        moba: ["MOBA", "MOBA (Multiplayer Online Battle Arena) — екі команда картада кейіпкерлерді басқарып, қарсыластың базасын қиратуға тырысатын жанр."],
        shooter: ["Шутер", "Шутер — атыс ойындарының жанры. Киберспортта көбіне тактикалық шутерлер ойналады."],
        mobile: ["Мобильді", "Мобильді киберспорт — смартфонда ойналатын жарыстар. Бұл бағыт әсіресе Азия елдерінде қарқынды дамып келеді."],
      }[genre];
      const list = GAMES.filter((g) => g.genre === info[0] || (genre === "moba" && g.genre === "Мобильді")).map((g) => g.name);
      return { text: `${info[1]}\nСайттағы осы жанрдың ойындары: ${list.join(", ")}.`, chips: ["Маған ойын ұсын"] };
    }
    if (this.hasAny(ctx, ["киберспортшы", "киберспортсмен"]) || ["кәсіби ойыншы", "про игрок", "стать"].some((w) => ctx.text.includes(w))) {
      return { text: "Кәсіби ойыншы болу үшін:\n1) бір ойынды таңдап, оны терең меңгеріңіз;\n2) күн сайын жүйелі жаттығып, өз ойыныңызды талдаңыз;\n3) рейтингтік (ranked) ойындарда жоғары деңгейге жетіңіз;\n4) командада ойнауды және байланысты үйреніңіз;\n5) онлайн-турнирлер мен жергілікті лигаларға қатысыңыз.\nСонымен бірге оқу мен денсаулықты (ұйқы, спорт, көз демалысы) ұмытпаңыз!" };
    }
    const years = ctx.toks.filter((t) => /^(19|20)\d\d$/.test(t)).map(Number);
    if (years.length) {
      const y = years[0];
      const ev = [
        ...GAMES.filter((g) => g.year === y).map((g) => `${g.name} ойыны шықты`),
        ...TOURNAMENTS.filter((t) => t.since === y).map((t) => `${t.name} турнирі алғаш өтті`),
        ...TEAMS.filter((t) => t.founded === y).map((t) => `${t.name} командасы құрылды`),
        ...TEAMS.filter((t) => t.ach.includes(String(y))).map((t) => `${t.name}: ${t.ach}`),
      ];
      return { text: ev.length ? `${y} жыл бойынша сайттағы мәліметтер:\n• ` + ev.join("\n• ") : `Сайтта ${y} жыл туралы мәлімет жоқ. Басқа жылды жазып көріңіз (мысалы, 2011 немесе 2024).` };
    }
    if (this.hasAny(ctx, ["сайт"])) {
      return { text: "Бұл — «Киберспорт әлемі» таныстыру сайты. Мұнда 5 ойын, 5 команда және 5 ірі турнир туралы ақпарат, AI көмекші және кері байланыс формасы бар. Керек бөлімге апарып берейін бе?", chips: ["Ойындар бөліміне апар", "Командалар бөліміне апар", "Турнирлер бөліміне апар"] };
    }
    if (this.hasAny(ctx, ["мамандық", "профессия", "кәсіп", "жұмыс"])) {
      return { text: "Киберспортта тек ойыншы ғана емес, жаттықтырушы, аналитик, комментатор, турнир ұйымдастырушысы және стример сияқты мамандықтар да бар." };
    }
    if (this.hasAny(ctx, ["киберспорт", "кибер", "esport"])) {
      return { text: "Киберспорт — компьютерлік ойындар бойынша өтетін кәсіби жарыстар. Мұнда кәсіби командалар, лигалар, жаттықтырушылар және миллиондаған көрермен бар." };
    }
    if (section && section.id !== "home" && section.id !== "contact") {
      const lists = {
        games: "Сайтта 5 ойын бар: " + GAMES.map((g) => g.name).join(", ") + ".",
        teams: "Танымал командалар: " + TEAMS.map((t) => t.name).join(", ") + ".",
        tournaments: "Негізгі турнирлер: " + TOURNAMENTS.map((t) => `${t.name} (${t.game})`).join(", ") + ".",
      };
      return { text: lists[section.id] + "\nКез келгені туралы толығырақ сұрай аласыз.", chips: [`${section.title} бөліміне апар`] };
    }
    if (section && section.id === "contact") {
      return { text: "Пікіріңізді «Байланыс» бөліміндегі форма арқылы жібере аласыз.", chips: ["Байланыс бөліміне апар"] };
    }

    // Түсінбеген жағдай
    m.misses++;
    return {
      text: m.misses > 1
        ? "Кешіріңіз, әлі түсінбедім. Мысалы, былай сұраңыз: «Valorant туралы айт», «NAVI мен Fnatic айырмашылығы», «Маған ойын ұсын»."
        : "Кешіріңіз, сұрағыңызды нақтырақ жазып көріңіз. Төмендегі дайын сұрақтардың бірін таңдауға болады.",
      chips: this.defaultChips,
    };
  },

  defaultChips: ["Қандай ойындар бар?", "Маған ойын ұсын", "Team Spirit туралы айт", "Ең ірі турнир қайсы?", "Dota 2 мен LoL айырмашылығы", "Байланыс бөліміне апар"],
};

// =============================================================
//  Чат интерфейсі
// =============================================================
{
  const log = document.getElementById("chatLog");
  const form = document.getElementById("chatForm");
  const input = document.getElementById("chatInput");
  const chipsBox = document.getElementById("chatChips");

  const addMsg = (who, text) => {
    const el = document.createElement("div");
    el.className = "msg " + who;
    el.textContent = text;
    log.appendChild(el);
    log.scrollTop = log.scrollHeight;
    return el;
  };

  const setChips = (list) => {
    chipsBox.innerHTML = "";
    (list || []).forEach((c) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = c;
      b.addEventListener("click", () => send(c));
      chipsBox.appendChild(b);
    });
  };

  const send = (text) => {
    text = text.trim();
    if (!text) return;
    addMsg("user", text);
    input.value = "";
    const typing = addMsg("bot typing", "Арена жазып жатыр…");
    setTimeout(() => {
      typing.remove();
      const r = Agent.respond(text);
      addMsg("bot", r.text);
      setChips(r.chips);
      if (r.go) {
        const target = document.getElementById(r.go);
        target.scrollIntoView({ behavior: "smooth" });
        target.classList.add("flash");
        setTimeout(() => target.classList.remove("flash"), 1600);
      }
    }, 450);
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    send(input.value);
  });

  addMsg("bot", "Сәлем! Мен «Арена» — сайттың AI көмекшісімін. Ойындар, командалар, турнирлер туралы сұраңыз немесе ойын таңдауға көмек сұраңыз.");
  setChips(Agent.defaultChips);
  window.askAgent = send; // басқа батырмалардан агентке сұрақ жіберу үшін
}
