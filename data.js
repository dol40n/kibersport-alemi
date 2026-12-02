// Сайттың барлық мазмұны осы файлда сақталады.
// Беттегі бөлімдер де, AI агент те осы деректерді пайдаланады.

const GAMES = [
  {
    id: "dota2", name: "Dota 2", genre: "MOBA", dev: "Valve", year: 2013, format: "5 × 5", platform: "ДК",
    keys: ["dota", "дота", "dota2"],
    desc: "Екі команда қарсыластың негізгі ғимаратын (Ancient) қиратуға тырысатын стратегиялық ойын. Таңдауға 120-дан астам кейіпкер бар.",
    more: "Dota 2-дегі басты турнир — The International. Ойында әр матч шамамен 30–50 минутқа созылады, сондықтан команда тактикасы мен кейіпкер таңдау өте маңызды."
  },
  {
    id: "cs2", name: "Counter-Strike 2", genre: "Шутер", dev: "Valve", year: 2023, format: "5 × 5", platform: "ДК",
    keys: ["cs", "cs2", "кс", "кс2", "counter", "контр", "csgo"],
    desc: "Шабуылдаушылар бомба орнатуға, қорғаушылар оған кедергі жасауға тырысатын тактикалық шутер. Әйгілі CS:GO ойынының жалғасы.",
    more: "CS2-дегі ең беделді жарыстар — Major турнирлері. Ойында атыс дәлдігі, гранаталарды дұрыс лақтыру және экономиканы басқару шешуші рөл атқарады."
  },
  {
    id: "valorant", name: "Valorant", genre: "Шутер", dev: "Riot Games", year: 2020, format: "5 × 5", platform: "ДК",
    keys: ["valorant", "валорант", "вало", "valo"],
    desc: "Әр кейіпкердің (агенттің) ерекше қабілеттері бар тактикалық шутер. Атыс шеберлігі мен команда стратегиясын біріктіреді.",
    more: "Valorant-тың кәсіби маусымы VCT деп аталады, ал маусымның қорытынды турнирі — VALORANT Champions."
  },
  {
    id: "lol", name: "League of Legends", genre: "MOBA", dev: "Riot Games", year: 2009, format: "5 × 5", platform: "ДК",
    keys: ["league", "lol", "лол", "лига", "легенд"],
    desc: "Әлемдегі ең көп ойналатын MOBA ойындарының бірі. Әлем чемпионатын (Worlds) жыл сайын миллиондаған адам көреді.",
    more: "League of Legends ойынында 160-тан астам чемпион бар. Оның әлем чемпионаты 2011 жылдан бері өткізіліп келеді."
  },
  {
    id: "mlbb", name: "Mobile Legends: Bang Bang", genre: "Мобильді", dev: "Moonton", year: 2016, format: "5 × 5", platform: "Смартфон",
    keys: ["mobile", "mlbb", "мобайл", "млбб", "legends bang"],
    desc: "Смартфонға арналған MOBA ойыны. Бір матч шамамен 15–20 минутқа созылады, сондықтан ойнауға ыңғайлы.",
    more: "Mobile Legends әсіресе Оңтүстік-Шығыс Азияда өте танымал, ал оның әлем чемпионаты M-series деп аталады."
  }
];

const TEAMS = [
  {
    id: "spirit", name: "Team Spirit", region: "ТМД (Белград)", founded: 2015, games: ["Dota 2", "CS2"],
    keys: ["spirit", "спирит"],
    ach: "The International 2021 және 2023 чемпионы; CS2 бойынша Perfect World Shanghai Major 2024 жеңімпазы."
  },
  {
    id: "navi", name: "Natus Vincere (NAVI)", region: "Украина", founded: 2009, games: ["CS2", "Dota 2"],
    keys: ["navi", "нави", "natus", "натус"],
    ach: "Тұңғыш The International 2011 чемпионы; CS бойынша PGL Major Stockholm 2021 және PGL Major Copenhagen 2024 жеңімпазы."
  },
  {
    id: "g2", name: "G2 Esports", region: "Еуропа", founded: 2014, games: ["LoL", "CS2", "Valorant"],
    keys: ["g2", "г2", "джи"],
    ach: "League of Legends бойынша MSI 2019 жеңімпазы; Еуропа лигасының (LEC) көп дүркін чемпионы."
  },
  {
    id: "fnatic", name: "Fnatic", region: "Ұлыбритания", founded: 2004, games: ["LoL", "Valorant", "CS2"],
    keys: ["fnatic", "фнатик"],
    ach: "League of Legends-тің 1-маусым әлем чемпионы (2011); Counter-Strike бойынша үш Major турнирінің жеңімпазы."
  },
  {
    id: "liquid", name: "Team Liquid", region: "Нидерланды", founded: 2000, games: ["Dota 2", "LoL", "Valorant"],
    keys: ["liquid", "ликвид"],
    ach: "The International 2017 және 2024 чемпионы; әртүрлі ойындар бойынша ондаған ірі турнирдің жеңімпазы."
  }
];

const TOURNAMENTS = [
  {
    id: "ti", name: "The International", game: "Dota 2", since: 2011, org: "Valve",
    keys: ["international", "интернешнл", "инт", "ti"],
    desc: "Dota 2 бойынша ең беделді турнир. 2021 жылғы жүлде қоры шамамен 40 млн долларға жетіп, киберспорт тарихындағы рекорд орнатты."
  },
  {
    id: "major", name: "Counter-Strike Major", game: "CS2", since: 2013, org: "Valve қолдауымен",
    keys: ["major", "мейджор", "мажор"],
    desc: "Әдетте жылына екі рет өтеді. Мұнда жеңген команда «мейджор чемпионы» атағын алады — бұл CS әлеміндегі ең жоғары марапат."
  },
  {
    id: "worlds", name: "LoL World Championship", game: "League of Legends", since: 2011, org: "Riot Games",
    keys: ["worlds", "ворлдс", "әлем чемпионат", "чемпионат мира"],
    desc: "Жыл сайын күзде өтеді. Финалын әлем бойынша миллиондаған көрермен онлайн тамашалайды."
  },
  {
    id: "champions", name: "VALORANT Champions", game: "Valorant", since: 2021, org: "Riot Games",
    keys: ["champions", "чемпионс"],
    desc: "Valorant кәсіби маусымының (VCT) қорытынды турнирі. Мұнда маусымның ең мықты командалары жиналады."
  },
  {
    id: "ewc", name: "Esports World Cup", game: "Көп ойын", since: 2024, org: "Эр-Рияд, Сауд Арабиясы",
    keys: ["ewc", "world cup", "әлем кубог", "кубок мира", "рияд"],
    desc: "Ондаған ойын бойынша бір мезгілде өтетін ірі киберспорт фестивалі. Жеңімпаздар әр ойынның чемпионы атанады."
  }
];

// Беттің бөлімдері: агент навигация кезінде осы тізімді пайдаланады
const SECTIONS = [
  { id: "home", title: "Басты бет", keys: ["басты", "басына", "главн", "home"] },
  { id: "games", title: "Ойындар", keys: ["ойын", "игр", "game"] },
  { id: "teams", title: "Командалар", keys: ["команд", "team"] },
  { id: "tournaments", title: "Турнирлер", keys: ["турнир", "tourn"] },
  { id: "contact", title: "Байланыс", keys: ["байланыс", "кері", "контакт", "связ", "пікір", "отзыв", "хабарлам"] }
];
