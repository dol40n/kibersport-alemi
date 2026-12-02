// =============================================================
//  Беттің бөлімдерін data.js деректерінен құрастыру
// =============================================================
{
  const $ = (id) => document.getElementById(id);
  // Мәтінді HTML-ге қауіпсіз қою үшін
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ---------- Статистика ----------
  const firstYear = Math.min(...TOURNAMENTS.map((t) => t.since));
  $("stats").innerHTML = [
    [GAMES.length, "танымал ойын"],
    [TEAMS.length, "чемпион команда"],
    [TOURNAMENTS.length, "ірі турнир"],
    [firstYear, "жылдан бергі тарих"],
  ].map(([n, l]) => `<div class="stat"><b>${n}</b><span>${l}</span></div>`).join("");

  // ---------- Арена суретіндегі көрермендер ----------
  const crowd = $("crowd");
  let dots = "";
  for (let row = 0; row < 3; row++) {
    for (let x = 10 + row * 14; x < 1200; x += 30) {
      const y = 350 + row * 22;
      const shade = ["#7c0b0f", "#8f0d12", "#6a090c"][(x + row) % 3];
      dots += `<circle cx="${x}" cy="${y}" r="11" fill="${shade}"/><rect x="${x - 14}" y="${y + 9}" width="28" height="30" rx="10" fill="${shade}"/>`;
    }
  }
  crowd.innerHTML = dots;

  // ---------- Ойындар: сүзгі және карточкалар ----------
  const genres = ["Барлығы", ...new Set(GAMES.map((g) => g.genre))];
  let current = "Барлығы";

  const renderFilters = () => {
    $("filters").innerHTML = genres
      .map((g) => `<button type="button" class="filter" aria-pressed="${g === current}" data-g="${esc(g)}">${esc(g)}</button>`)
      .join("");
  };

  const renderGames = () => {
    const list = GAMES.filter((g) => current === "Барлығы" || g.genre === current);
    $("gameCards").innerHTML = list.map((g) => `
      <article class="card">
        <span class="tag ${esc(g.genre)}">${esc(g.genre)}</span>
        <h3>${esc(g.name)}</h3>
        <p>${esc(g.desc)}</p>
        <dl class="meta">
          <dt>Әзірлеуші</dt><dd>${esc(g.dev)}</dd>
          <dt>Шыққан жылы</dt><dd>${g.year}</dd>
          <dt>Формат</dt><dd>${esc(g.format)}</dd>
          <dt>Платформа</dt><dd>${esc(g.platform)}</dd>
        </dl>
        <button type="button" class="ask" data-name="${esc(g.name)}">Агенттен сұрау →</button>
      </article>`).join("");
  };

  $("filters").addEventListener("click", (e) => {
    const b = e.target.closest(".filter");
    if (!b) return;
    current = b.dataset.g;
    renderFilters();
    renderGames();
  });

  $("gameCards").addEventListener("click", (e) => {
    const b = e.target.closest(".ask");
    if (!b) return;
    document.getElementById("agent").scrollIntoView({ behavior: "smooth" });
    window.askAgent(`${b.dataset.name} туралы айт`);
  });

  renderFilters();
  renderGames();

  // ---------- Командалар кестесі ----------
  $("teamTable").querySelector("tbody").innerHTML = TEAMS.map((t) => `
    <tr>
      <td data-l="Команда">${esc(t.name)}</td>
      <td data-l="Аймақ">${esc(t.region)}</td>
      <td data-l="Құрылған жылы" class="num">${t.founded}</td>
      <td data-l="Ойындары">${t.games.map((g) => `<span class="pill">${esc(g)}</span>`).join("")}</td>
      <td data-l="Жетістіктері">${esc(t.ach)}</td>
    </tr>`).join("");

  // ---------- Турнирлер уақыт сызығы ----------
  $("timeline").innerHTML = [...TOURNAMENTS].sort((a, b) => a.since - b.since).map((t) => `
    <li>
      <span class="year">${t.since}</span>
      <div>
        <h3>${esc(t.name)}</h3>
        <p class="game">${esc(t.game)} · ${esc(t.org)}</p>
        <p>${esc(t.desc)}</p>
      </div>
    </li>`).join("");

  // ---------- Навигация: белсенді бөлім және мобильді мәзір ----------
  const links = [...document.querySelectorAll(".nav a")];
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
      }
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  ["home", "games", "teams", "tournaments", "agent", "contact"].forEach((id) => spy.observe($(id)));

  $("burger").addEventListener("click", () => {
    const open = $("nav").classList.toggle("open");
    $("burger").setAttribute("aria-expanded", open);
  });
  links.forEach((a) => a.addEventListener("click", () => $("nav").classList.remove("open")));

  // ---------- Кері байланыс формасы ----------
  const KEY = "kiber-feedback";
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch { return []; } };
  const save = (list) => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch {} };
  let items = load();

  const renderFb = () => {
    $("fbItems").innerHTML = items.length
      ? items.slice().reverse().map((f) => `<li><b>${esc(f.name)}</b> · ${esc(f.topic)}<br>${esc(f.msg)}<br><small>${esc(f.date)}</small></li>`).join("")
      : '<li class="empty">Әзірге пікір жоқ.</li>';
  };
  renderFb();

  $("fbForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("fbName").value.trim();
    const email = $("fbEmail").value.trim();
    const msg = $("fbMsg").value.trim();
    const err = $("fbErr");
    err.classList.remove("ok");
    if (name.length < 2) return (err.textContent = "Атыңызды жазыңыз (кемінде 2 әріп).");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return (err.textContent = "Электрондық поштаны дұрыс жазыңыз.");
    if (msg.length < 5) return (err.textContent = "Хабарлама тым қысқа.");
    items.push({ name, topic: $("fbTopic").value, msg, date: new Date().toLocaleString("kk-KZ") });
    save(items);
    renderFb();
    e.target.reset();
    err.classList.add("ok");
    err.textContent = `Рахмет, ${name}! Пікіріңіз қабылданды.`;
  });
}
