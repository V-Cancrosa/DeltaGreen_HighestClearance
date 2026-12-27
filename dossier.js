const id = "dg-highest-clearance";
const eras = {
  modern: ["Współczesność · od 2002", "Telefon służbowy, monitoring, rejestry dostępu. Kto może sprawdzić twoją historię podróży?"],
  outlaw: ["Podziemie · 1990–2001", "Pager, budka telefoniczna, nieformalna komórka. Gdzie zostawiasz meldunek?"],
  archive: ["Archiwum · 1940–1989", "Papierowe kartoteki, telegramy, łącznicy. Kto poświadczy twoją tożsamość?"]
};
const key = () => [id, game.world.id, game.user.id].join(".");
const hasJob = actor => actor.items.some(i => i.type === "profession");

async function professions() {
  const list = game.items.filter(i => i.type === "profession" && i.visible)
    .map(i => [i.uuid, i.name + " · świat"]);
  try {
    const pack = game.packs.get("deltagreen.professions");
    if (pack?.visible) {
      for (const entry of (await pack.getIndex()).values())
        if (entry.type === "profession") list.push([pack.getUuid(entry._id), entry.name]);
    }
  } catch (error) { console.warn(id, error); }
  return list.sort((a,b) => a[1].localeCompare(b[1]));
}

async function setup(actor, uuid) {
  if (hasJob(actor)) return;
  const item = await fromUuid(uuid);
  if (item?.type !== "profession") throw Error("Brak dostępu do profesji.");
  const {default: assign} = await import(new URL("../../systems/deltagreen/module/applications/profession-setup-flow.js",import.meta.url));
  await assign(actor, item.toObject());
}

async function openFile(actor = null) {
  if (document.querySelector("dialog.hc")) return;
  const existing = !!actor;
  const file = actor?.getFlag(id,"file") ?? {};
  let data = existing ? {...actor.system.biography, name:actor.name, ...file} : {};
  if (!existing) {
    try { data = JSON.parse(localStorage.getItem(key())) || {}; } catch {}
  }
  const dialog = document.createElement("dialog");
  dialog.className = "hc";
  dialog.innerHTML = `
    <form>
      <header><b>△ &nbsp; DELTA GREEN</b><span>DG–01 &nbsp; / &nbsp; AKTA OSOBOWE</span><button type="button" aria-label="Zamknij">×</button></header>
      <nav></nav>
      <section><small>01 &nbsp; / &nbsp; EWIDENCJA</small><h2>Dokument tożsamości</h2><button type="button"></button>
        <label>Imię i nazwisko<input name="name" required maxlength="90"></label>
        <div><label>Pseudonim<input name="alias" maxlength="32"></label><label>Wiek<input name="age" maxlength="12"></label></div>
        <label>Obywatelstwo<input name="nationality" maxlength="70"></label>
      </section>
      <section hidden><small>02 &nbsp; / &nbsp; KADRY</small><h2>Przydział służbowy</h2>
        <label>Pracodawca<input name="employer" maxlength="90"></label>
        <label>Wykształcenie<input name="education" maxlength="100"></label>
        <label>Profesja<select name="job"></select></label>
        <p>Po zapisie wybrana profesja otworzy systemowy kreator cech, umiejętności i więzi. Możesz też później przeciągnąć profesję na kartę.</p>
      </section>
      <section hidden><small>03 &nbsp; / &nbsp; OPERACJE</small><h2>Instrukcja kontaktowa</h2>
        <label>Epoka<select name="era"></select></label><p></p>
        <label>Legenda i sposób kontaktu<textarea name="cover" rows="4" maxlength="800"></textarea></label>
      </section>
      <section hidden><small>04 &nbsp; / &nbsp; AUTORYZACJA</small><h2>Spis akt</h2><dl></dl>
        <p>Treść akt jest dostępna dla osób z dostępem do danych agenta.</p></section>
      <footer><button type="button">Wstecz</button><span></span><button type="submit">Dalej →</button></footer>
    </form>`;
  const form = dialog.querySelector("form"), fields = form.elements;
  const pages = [...form.querySelectorAll("section")];
  const [back, next] = form.querySelectorAll("footer button");
  const status = form.querySelector("footer span");
  const locked = existing && hasJob(actor);
  fields.job.add(new Option(locked ? actor.items.find(i=>i.type==="profession").name : "Uzupełnij później",""));
  fields.job.disabled = locked;
  if (!locked) for (const row of await professions()) fields.job.add(new Option(row[1],row[0]));
  for (const [k,[name]] of Object.entries(eras)) fields.era.add(new Option(name,k));
  for (const field of fields) if (field.name && data[field.name] != null) field.value = data[field.name];
  if (!fields.era.value) fields.era.value = "modern";
  if (!fields.job.value) fields.job.selectedIndex = 0;
  let driver = data.driver || null;
  let year = Number(data.year) || ({archive:1968,outlaw:1997,modern:new Date().getFullYear()})[fields.era.value];
  function editDriver() {
    const panel = document.createElement("dialog");
    panel.className = "hc-studio";
    panel.setAttribute("aria-label","Karta kierowcy");
    panel.innerHTML = `<div><strong>01 / TOŻSAMOŚĆ</strong>
      <label>Rok kampanii <input type="number" min="1940" max="2099" required></label>
      <output></output><button type="button">Wróć do akt</button>
      <button type="button" disabled>Dołącz kartę →</button></div>
      <iframe title="Driver Card Studio"></iframe>`;
    const frame = panel.querySelector("iframe"), input = panel.querySelector("input");
    const [cancel, save] = panel.querySelectorAll("button");
    const note = panel.querySelector("output");
    input.value = year;
    const eraFor = () => input.valueAsNumber < 1990 ? "archive" : input.valueAsNumber < 2002 ? "outlaw" : "modern";
    input.oninput = () => {
      frame.contentDocument.body.dataset.era = eraFor();
      note.textContent = eras[eraFor()][0];
    };
    frame.onload = async () => {
      const studio = frame.contentWindow;
      if (!studio.loadAgent) return;
      await studio.loadAgent({...driver,name:fields.namedItem("name").value,sex:driver?.sex || data.sex});
      input.oninput();
      save.disabled = false;
    };
    cancel.onclick = () => panel.close();
    save.onclick = () => {
      if (!input.reportValidity()) return;
      const studio = frame.contentWindow, d = studio.snapshot();
      const date = studio.parseDate(d.birth);
      if (!d.name.trim() || !date || date[2] >= input.valueAsNumber) {
        note.textContent = "Sprawdź nazwisko i datę urodzenia.";
        return;
      }
      if (d.portrait.length > 450000) {
        note.textContent = "Wybierz portret poniżej 330 KB.";
        return;
      }
      driver = d;
      year = input.valueAsNumber;
      fields.era.value = eraFor();
      fields.namedItem("name").value = d.name.trim();
      fields.age.value = year - date[2];
      form.oninput();
      refresh();
      panel.close();
    };
    panel.onclose = () => panel.remove();
    const embedded = document.getElementById("hc-source");
    if (embedded) frame.srcdoc = embedded.textContent;
    else frame.src = new URL("driver.html",import.meta.url);
    document.body.append(panel);
    panel.showModal();
  }
  const cardButton = pages[0].querySelector("button");
  cardButton.onclick = editDriver;
  let step = 0, busy = false;
  const read = () => Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  const tabs = ["Tożsamość","Przydział","Kontakt","Podpis"].map((title,i)=>{
    const tab = document.createElement("span");
    tab.textContent = title;
    form.querySelector("nav").append(tab);
    return tab;
  });
  function refresh() {
    dialog.dataset.era = fields.era.value;
    cardButton.textContent = driver ? year+" · "+driver.city+", "+driver.state+" · Edytuj kartę" : "Otwórz Driver Card Studio";
    fields.era.disabled = !!driver;
    pages.forEach((p,i)=>{
      p.hidden = i !== step;
      tabs[i].className = i === step ? "active" : i < step ? "done" : "";
    });
    back.disabled = !step;
    next.textContent = step < 3 ? "Dalej →" : existing ? "Zapisz akta" : "Utwórz agenta";
    pages[2].querySelector("p").textContent = eras[fields.era.value][1];
    if (step === 3) {
      const d = {...read(),era:fields.era.value}, dl = form.querySelector("dl");
      dl.replaceChildren();
      for (const [title,value] of Object.entries({"Agent":d.name,"Pseudonim":d.alias,"Wiek":d.age,"Obywatelstwo":d.nationality,"Pracodawca":d.employer,"Wykształcenie":d.education,"Profesja":fields.job.selectedOptions[0].text,"Epoka":eras[d.era][0],"Karta":driver ? year+" · "+driver.city+", "+driver.state : "","Kontakt":d.cover})) {
        const dt = document.createElement("dt"), dd = document.createElement("dd");
        dt.textContent = title;
        dd.textContent = value || "—";
        dl.append(dt,dd);
      }
    }
  }
  form.oninput = () => {
    fields.namedItem("name").setCustomValidity(read().name ? "" : "Podaj nazwisko agenta.");
    if (!existing) {
      try { localStorage.setItem(key(),JSON.stringify({...read(),driver,year,era:fields.era.value})); status.textContent = "Szkic w tej przeglądarce"; }
      catch { status.textContent = "Nie zapisano szkicu"; }
    }
  };
  fields.era.onchange = () => { year = {archive:1968,outlaw:1997,modern:new Date().getFullYear()}[fields.era.value]; refresh(); form.oninput(); };
  back.onclick = () => { if (!busy && step) { step--; refresh(); } };
  dialog.querySelector("header button").onclick = () => dialog.close();
  dialog.onclose = () => dialog.remove();
  form.onsubmit = async event => {
    event.preventDefault();
    if (busy) return;
    if (step < 3) { step++; refresh(); return; }
    busy = next.disabled = true;
    const {name,alias,era,cover,job,...bio} = {...read(),era:fields.era.value};
    if (driver) { driver.name = name; bio.sex = driver.sex; }
    const update = {name, [`flags.${id}.file`]:{alias,era,cover,job,driver,year}};
    for (const [k,v] of Object.entries(bio)) update["system.biography."+k] = v;
    try {
      if (existing) await actor.update(update);
      else {
        actor = await Actor.create({type:"agent", ...foundry.utils.expandObject(update)}, {renderSheet:false});
        if (!actor) throw Error();
        try { localStorage.removeItem(key()); } catch {}
      }
    } catch (error) {
      console.error(error);
      busy = next.disabled = false;
      status.textContent = "Błąd zapisu. Sprawdź uprawnienia.";
      return;
    }
    dialog.close();
    if (!existing) actor.sheet.render(true);
    if (job && !locked) {
      try { await setup(actor,job); }
      catch (error) {
        console.error(error);
        ui.notifications.warn("Akta zapisane. Przeciągnij profesję z kompendium na kartę.");
      }
    }
  };
  refresh();
  document.body.append(dialog);
  dialog.showModal();
  if (!existing && !driver && !data.name) editDriver();
}

Hooks.on("renderActorDirectory", (_,root)=>{
  const footer = root.querySelector(".directory-footer");
  if (!footer || footer.querySelector(".hc-new") || !game.user.can("ACTOR_CREATE")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hc-new";
  button.textContent = "△  Załóż akta agenta";
  button.onclick = ()=>openFile();
  footer.append(button);
});

Hooks.on("renderDGAgentSheet", (app,root)=>{
  const actor = app.actor, bar = root.querySelector(".left-bar");
  if (!bar || actor.type !== "agent") return;
  app.element.classList.add("hc-sheet");
  const file = actor.getFlag(id,"file");
  app.element.dataset.era = file?.era || "modern";
  const button = document.createElement("button");
  button.className = "hc-file";
  button.type = "button";
  button.disabled = !app.isEditable;
  button.textContent = "△  " + (file?.alias || "Akta agenta") + (file && !hasJob(actor) ? " · dokończ" : "");
  button.title = [eras[file?.era]?.[0],file?.cover,"Otwórz akta"].filter(Boolean).join("\n");
  button.onclick = ()=>openFile(actor);
  bar.querySelector(".hc-file")?.remove();
  bar.prepend(button);
});

function welcome() {
  if (document.querySelector(".hc-welcome")) return;
  const dialog = document.createElement("dialog");
  dialog.className = "hc-welcome";
  dialog.setAttribute("aria-label","Highest Clearance — Delta Green");
  dialog.innerHTML = `
    <div class="hc-banner">
      <svg viewBox="0 0 160 150" aria-hidden="true">
        <path d="M80 14L149 135H11Z" fill="none" stroke="#92a541" stroke-width="12"/>
        <circle cx="80" cy="87" r="13" fill="#14160e" style="filter:drop-shadow(0 0 11px #ecff55)"/>
        <path d="M3 96L155 54L152 80L4 121Z" fill="#080a07"/>
        <path d="M55 87Q80 66 105 87Q80 108 55 87" fill="#c1ff43"/>
        <circle cx="80" cy="87" r="8" fill="#101408"/>
      </svg>
      <div>HIGHEST CLEARANCE<small>DELTA GREEN • FOUNDRY VTT</small></div>
    </div>
    <div class="hc-brief">
      <small>● &nbsp; DOSTĘP PRZYZNANY</small>
      <h2></h2>
      <p>Potwierdź odbiór. Dalsze instrukcje otrzymasz od prowadzącego operację.</p>
      <div><button autofocus>Potwierdź odbiór</button><button>Załóż akta agenta</button></div>
      <label><input type="checkbox"> Nie pokazuj przy kolejnych wejściach</label>
    </div>`;
  const logo = new Image();
  logo.alt = "Highest Clearance";
  logo.onload = () => dialog.querySelector(".hc-banner svg")?.replaceWith(logo);
  if (import.meta.url.includes("dossier.js")) logo.src = new URL("logo.png",import.meta.url);
  const banner = dialog.querySelector(".hc-banner");
  const img = new Image();
  img.alt = "Highest Clearance · Delta Green · Foundry VTT";
  img.onload = () => banner.replaceChildren(img);
  if (import.meta.url.endsWith(".js") || import.meta.url.includes(".js?"))
    img.src = new URL("banner.png", import.meta.url).href;
  dialog.querySelector("h2").textContent = "Witaj, " + game.user.name + ".";
  if (game.user.isGM) dialog.querySelector("p").textContent = "Kanał otwarty. Sprawdź akta zespołu i rozpocznij odprawę.";
  const [enter,create] = dialog.querySelectorAll("button");
  const check = dialog.querySelector("input");
  const preference = key()+".hideWelcome";
  try {
    check.checked = localStorage.getItem(preference) === "1";
    if (localStorage.getItem(key())) create.textContent = "Wznów kompletowanie akt";
  } catch {}
  if (!game.user.can("ACTOR_CREATE")) create.remove();
  enter.onclick = () => dialog.close();
  create.onclick = () => dialog.close("create");
  dialog.onclose = () => {
    try { localStorage.setItem(preference, check.checked ? "1" : "0"); } catch {}
    dialog.remove();
    if (dialog.returnValue === "create") openFile();
  };
  document.body.append(dialog);
  dialog.showModal();
}

Hooks.on("ready",()=>{
  try { if (localStorage.getItem(key()+".hideWelcome") === "1") return; } catch {}
  welcome();
});
Hooks.on("renderSettings",(_,root)=>{
  const area = root.querySelector(".settings-sidebar, .action-buttons, .settings") || root;
  if (root.querySelector(".hc-reopen")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hc-reopen";
  button.textContent = "△ Highest Clearance";
  button.onclick = welcome;
  area.append(button);
});
