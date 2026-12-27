import {STATES, ART} from "./regions.js";
const emblem=`<svg viewBox="0 0 160 150" aria-hidden="true">
        <path d="M80 14L149 135H11Z" fill="none" stroke="#92a541" stroke-width="12"/>
        <circle cx="80" cy="87" r="13" fill="#14160e" style="filter:drop-shadow(0 0 11px #ecff55)"/>
        <path d="M3 96L155 54L152 80L4 121Z" fill="#080a07"/>
        <path d="M55 87Q80 66 105 87Q80 108 55 87" fill="#c1ff43"/>
        <circle cx="80" cy="87" r="8" fill="#101408"/>
      </svg>`;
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


const paths = [
  ["Antropolog","Uniwersytet Northbridge","Katedra antropologii","northbridge.edu","md5gUq3lBj9CkZLR","Stopień lub tytuł",["MA","PhD","Professor"],"Zakres badań",["Antropologia kulturowa","Antropologia sądowa","Etnografia"],"Fieldnotes Press","Tytuł ostatniej publikacji","Monografia o obrzędach pogrzebowych"],
  ["Historyk","Uniwersytet Northbridge","Instytut historii","northbridge.edu","ZFTI2GzBvzwdkuzq","Stopień lub tytuł",["MA","PhD","Professor"],"Epoka",["Starożytność","Średniowiecze","Historia nowożytna","Historia USA"],"Grey & Sons","Sygnatura lub nazwa zamówionego rękopisu","Listy z wyprawy polarnej"],
  ["Agent federalny","Federal Personnel Service","Kartoteka funkcjonariuszy","personnel.gov","0PMHDVKh8plI1FIs","Agencja",["FBI","DEA","ATF","US Marshals Service","Secret Service","Homeland Security Investigations"],"Wydział",["Dochodzeniowy","Przestępczość zorganizowana","Kontrwywiad","Ochrona","Dochodzenia finansowe"],"Meridian Travel","Cel ostatniej podróży służbowej","Denver, przesłuchanie świadka"],
  ["Lekarz","St. Anselm Medical Center","Znajdź lekarza","st-anselm.org","dNu3mt3wTQ00TMsK","Specjalizacja",["Chirurgia","Psychiatria","Medycyna ratunkowa","Patomorfologia","Interna"],"Stanowisko",["Lekarz rezydent","Specjalista","Ordynator"],"Hale Medical","Ostatnio zamówiony sprzęt","Zestaw narzędzi sekcyjnych"],
  ["Naukowiec","Aster Research Institute","Zespoły badawcze","aster-research.org","lp0CQ0AJm89yX5x6","Dyscyplina",["Fizyka","Chemia","Biologia","Geologia","Astronomia"],"Stanowisko",["Asystent","Pracownik naukowy","Kierownik laboratorium"],"Vesper Analytics","Nazwa zleconej analizy","Skład próbki z odwiertu"],
  ["Siły specjalne","Department of Defense","Ewidencja przydziałów","records.mil","ZIx4nl7VX79cTydU","Jednostka",["Army Special Forces","Navy SEALs","75th Ranger Regiment","Marine Raiders","Air Force Pararescue"],"Funkcja",["Dowódca zespołu","Medyk","Łącznościowiec","Zwiadowca"],"Summit Outfitters","Pozycja na ostatniej fakturze","Zestaw do wspinaczki lodowej"]
];
const recruitKey = actor => key()+".recruit."+(actor?.id||"new");

function recruit(actor=null){
  if(document.querySelector("dialog.dg-net,dialog.hc"))return;
  const store=recruitKey(actor);
  let d={name:actor?.name||"",year:new Date().getFullYear(),state:"CA",heightCm:178};
  let stage=0,busy=false;
  try{
    const draft=JSON.parse(localStorage.getItem(store));
    if(draft && typeof draft==="object"){
      for(const field of ["name","state","heightCm","city","sex","eyes","rank","specialty","birth","trace","contact","unit","alias","cover","portrait"]){
        if(typeof draft[field]==="string")d[field]=draft[field];
      }
      if(!STATES.some(s=>s[0]===d.state))d.state="CA";
      const year=Number(draft.year);
      if(Number.isInteger(year)&&year>=1940&&year<=2099){
        d.year=year;
        if(Number.isInteger(draft.role)&&paths[draft.role]){
          d.role=draft.role;
          if(Number.isInteger(draft.stage)&&draft.stage>=0&&draft.stage<=4)stage=draft.stage;
          const path=paths[d.role];
          if(stage>1&&(!d.name||!path[6].includes(d.rank)||!path[8].includes(d.specialty)))stage=1;
          if(stage>2&&(!/^\d{4}-\d{2}-\d{2}$/.test(d.birth)||!STATES.find(s=>s[0]===d.state)[6].includes(d.city)))stage=2;
          if(stage>3&&(!d.trace||!d.contact))stage=3;
        }
      }
    }
  }catch{}
  const dlg=document.createElement("dialog");
  dlg.className="dg-net";
  dlg.setAttribute("aria-label","Kreator postaci");
  dlg.innerHTML=`<header>${emblem}<b>DELTA GREEN</b><span>REKRUTACJA</span><button aria-label="Zamknij">×</button></header>
    <div class="netdesk"><nav></nav><main></main></div><footer><span></span><output></output></footer>`;
  const q=s=>dlg.querySelector(s), main=q("main");
  q("header button").onclick=()=>{if(!busy)dlg.close();};
  dlg.oncancel=e=>{if(busy)e.preventDefault();};
  dlg.onclose=()=>dlg.remove();
  document.body.append(dlg);
  dlg.showModal();
  const labels=["Profil zawodowy","Miejsce pracy","Rejestr stanowy","Ślad prywatny","Rekrutacja"];
  const input=(key,title,type="text",attrs="")=>`<label>${title}<input name="${key}" type="${type}" required maxlength="90" ${attrs}></label>`;
  const select=(key,title,options)=>`<label>${title}<select name="${key}" required>${options.map(x=>`<option>${x}</option>`).join("")}</select></label>`;
  function persist(){
    d.stage=stage;
    try{localStorage.setItem(store,JSON.stringify(d));q("output").textContent="Szkic lokalny";}catch{q("output").textContent="Nie zapisano szkicu";}
  }
  function move(to){
    if(busy)return;
    stage=to;persist();render();
  }
  function render(){
    const p=paths[d.role];
    const academic=d.role<2;
    const era=d.year<1990?"archive":d.year<2002?"outlaw":"modern";
    dlg.dataset.era=era;
    q("nav").innerHTML=labels.map((t,i)=>`<div class="${i===stage?"now":i<stage?"past":""}"><small>${i<stage?"✓":"0"+(i+1)}</small>${t}</div>`).join("");
    q("footer span").textContent="DG  /  "+(stage+1)+" z 5   •   "+eras[era][0];
    let address="dg.local / rekrutacja",brand="Wybierz zawód",body="",kind="start",action="Pobierz wpis →";
    if(stage===0){
      body=`<div class="net-year">${input("year","Rok kampanii","number",'min="1940" max="2099"')}</div>
        <div class="roles">${paths.map(([name,org],i)=>`<button type="submit" value="${i}"><small>0${i+1} ↗</small><b>${name}</b>${org}</button>`).join("")}</div>`;
    }else if(stage===1){
      address=p[3]+" / directory";brand=p[1];kind=["faculty","faculty","agency","clinic","lab","military"][d.role];
      body=`<h3>${p[2]}</h3><div class="record"><div class="seal">${["NB","NB","US","✚","Ar","★"][d.role]}</div><div>
        ${input("name","Imię i nazwisko")}${select("rank",p[5],p[6])}${select("specialty",p[7],p[8])}</div></div><blockquote></blockquote>`;
    }else if(stage===2){
      address="motor-vehicles.gov / driver-record";brand="Department of Motor Vehicles";kind="dmv";
      body=`<h3>Stanowy rejestr kierowców</h3><div class="net-grid">
        ${input("birth","Data urodzenia","date",'max="'+(d.year-1)+'-12-31"')}
        <label>Stan<select name="state">${STATES.map(s=>`<option value="${s[0]}">${s[1]}</option>`).join("")}</select></label>
        <label>Miasto<select name="city"></select></label>
        ${input("heightCm","Wzrost w cm","number",'min="90" max="240"')}
        ${select("sex","Płeć",["M","F","X"])}${select("eyes","Kolor oczu",["Brown","Blue","Green","Gray","Amber","Hazel","Other"])}
        </div><label>Zdjęcie do akt (opcjonalne, do 330 KB)<input type="file" accept="image/png,image/jpeg,image/webp"></label><div class="net-id"><b></b><small>RPG PROP · NOT VALID ID</small></div>`;
    }else if(stage===3){
      brand=p[9];address=brand.toLowerCase().replace(/[^a-z]/g,"")+".com / account";kind="private";
      body=`<h3>Historia klienta</h3><blockquote></blockquote>${input("trace",p[10],"text",'placeholder="Np. '+p[11]+'"')}${input("contact","Osoba kontaktowa")}`;
    }else{
      brand="Teczka rekrutacyjna";kind="final";action=actor?"Zapisz agenta":"Utwórz agenta";
      body=`<dl></dl><div class="net-grid">${input("alias","Kryptonim")}${input("unit","Sekcja")}</div><label>Instrukcja kontaktowa<textarea name="cover" maxlength="800" placeholder="Opcjonalnie"></textarea></label>
        <small>Po zapisie dostępna profesja uruchomi konfigurację cech, umiejętności i więzi w Delta Green.</small>`;
    }
    const form=document.createElement("form");
    form.className=kind;
    form.innerHTML=`<div class="net-url">● ● ● &nbsp; ${era==="archive"?"ARCHIWUM / "+labels[stage]:address}</div><h2>${brand}</h2><section>${body}</section>${stage?`<div class="net-actions"><button type="button">← Wstecz</button><button type="submit">${action}</button></div>`:""}`;
    main.replaceChildren(form);
    dlg.scrollTop=0;
    const f=form.elements;
    for(const field of f)if(field.name&&d[field.name]!=null)field.value=d[field.name];
    if(stage)q(".net-actions button").onclick=()=>move(stage-1);
    function sync(event){
      if(stage===2&&(!event||event.target===f.state)){
        const cities=STATES[f.state.selectedIndex][6];
        f.city.replaceChildren(...cities.map(c=>new Option(c,c)));
        if(cities.includes(d.city))f.city.value=d.city;
      }
      for(const [k,v] of new FormData(form))d[k]=v.trim();
      if(stage===1){
        const person=(d.name||"—")+(academic?", "+d.rank:"");
        q("blockquote").textContent=[
          person+" — "+p[2]+". Prowadzi seminarium „"+d.specialty+"”. Przyjmuje studentów we wtorki, sala 214.",
          person+" — "+p[2]+". Specjalizacja: "+d.specialty+". Dyżur w czytelni zbiorów specjalnych w czwartki.",
          "Przydział służbowy • "+d.rank+" / "+d.specialty+" • "+person,
          person+", MD • "+d.rank+" • "+d.specialty+". Przyjęcia po wcześniejszej rejestracji.",
          person+" • "+d.specialty+" • "+d.rank+" / zespół badawczy 04",
          "PRZYDZIAŁ  /  "+d.rank+"  /  "+person+"  /  "+d.specialty
        ][d.role];
      }
      if(stage===2)q(".net-id b").textContent=d.name+"   /   "+d.city+", "+d.state+"   /   "+d.heightCm+" cm";
      if(stage===3)q("blockquote").textContent=d.name+"   ·   "+d.city+", "+d.state;
      if(event)persist();
    }
    form.oninput=sync;sync();
    if(stage===2){
      const showPhoto=()=>{
        q(".net-id img")?.remove();
        if(d.portrait){const image=new Image();image.src=d.portrait;image.alt="Zdjęcie agenta";q(".net-id").prepend(image);}
      };
      showPhoto();
      q("input[type=file]").onchange=event=>{
        const file=event.target.files[0];
        if(!file)return;
        if(file.size>330000||!/^image\/(jpeg|webp|png)$/.test(file.type)){
          event.target.value="";q("output").textContent="Wybierz JPG, PNG lub WebP do 330 KB";return;
        }
        const reader=new FileReader();
        form.inert=true;busy=true;
        reader.onloadend=()=>{busy=false;form.inert=false;if(reader.result){d.portrait=reader.result;showPhoto();persist();}};
        reader.readAsDataURL(file);
      };
    }
    if(stage===4){
      for(const [label,value] of [["Kandydat",d.name+" • "+p[0]],[p[1],d.rank+" / "+d.specialty],["DMV",d.birth+" • "+d.city+", "+d.state],[p[9],d.trace+" • "+d.contact]]){
        const dt=document.createElement("dt"),dd=document.createElement("dd");
        dt.textContent=label;dd.textContent=value;q("dl").append(dt,dd);
      }
    }
    form.onsubmit=async e=>{
      e.preventDefault();
      if(busy)return;
      sync();
      for(const field of f)if(field.required&&!field.value.trim()){field.focus();q("output").textContent="Uzupełnij pole";return;}
      if(stage===0){
        const role=Number(e.submitter?.value??d.role??0);
        if(role!==d.role)for(const k of ["rank","specialty","trace","contact"])delete d[k];
        d.role=role;
      }
      if(stage<4){
        busy=true;
        form.inert=true;
        q("output").textContent=stage?"Zapisano wpis • zamykanie okna":"Otwieranie kartoteki…";
        if(!matchMedia("(prefers-reduced-motion: reduce)").matches)
          await form.animate([{opacity:1},{opacity:0,transform:"scale(.92) translateY(12px)"}],{duration:240}).finished.catch(()=>{});
        busy=false;move(stage+1);return;
      }
      busy=true;form.inert=true;
      try{
        const list=await professions();
        const job=list.find(([uuid])=>uuid.endsWith("."+p[4]))?.[0]||"";
        const bio={profession:p[0],sex:d.sex,age:String(d.year-Number(d.birth.slice(0,4))),employer:d.role===2||d.role===5?d.rank:p[1],education:academic?d.rank+" · "+p[2]:d.role===3?"MD · "+d.rank:d.specialty};
        const driver={portrait:d.portrait||"",type:"RPG_CHARACTER_PROP",version:1,name:d.name,state:d.state,city:d.city,birth:d.birth.split("-").reverse().join("/"),heightCm:+d.heightCm,eyes:d.eyes,sex:d.sex,markStyle:"0"};
        const file={alias:d.alias,unit:d.unit,year:+d.year,era,cover:d.cover,job,driver,collected:[0,1,2],sources:{role:d.role,rank:d.rank,specialty:d.specialty,trace:d.trace,contact:d.contact},notes:[p[1],d.rank,d.specialty,p[9]+" — "+d.trace,d.contact].join("\n")};
        const patch={name:d.name,[`flags.${id}.file`]:file};
        for(const [k,v] of Object.entries(bio))patch["system.biography."+k]=v;
        if(actor){
          if(actor.getFlag(id,"file")||hasJob(actor))throw Error("Agent został już skonfigurowany");
          if(await actor.update(patch)===false)throw Error("Anulowano zapis");
        }
        else actor=await Actor.create({type:"agent",...foundry.utils.expandObject(patch)},{renderSheet:false,hcRecruit:true});
        if(!actor)throw Error("createActor");
        try{localStorage.removeItem(store);}catch{}
        dlg.close();actor.sheet.render(true);
        if(job&&!hasJob(actor)){
          try{await setup(actor,job);}catch(error){console.error(error);ui.notifications.warn("Akta zapisane. Dodaj profesję z kompendium.");}
        }else if(!job)globalThis.ui?.notifications?.warn("Zapisano profil. Dodaj profesję z kompendium.");
      }catch(error){console.error(error);busy=false;form.inert=false;q("output").textContent="Błąd zapisu. Sprawdź uprawnienia.";}
    };
  }
  render();
}

Hooks.on("createActor",(actor,options,userId)=>{
  if(userId!==game.user.id||options?.hcRecruit||actor.type!=="agent"||actor.getFlag(id,"file")||hasJob(actor)||actor.system.biography?.profession)return;
  recruit(actor);
});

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
  const titles = ["Prawo jazdy","Akta kadrowe","Raport terenowy","Karta agenta"];
  const locked = existing && hasJob(actor);
  dialog.setAttribute("aria-label","Teczka rekrutacyjna");
  dialog.innerHTML = `<form novalidate>
    <header><b>△ &nbsp; DELTA GREEN</b><span>REKRUTACJA &nbsp; / &nbsp; DG–01</span>
      <label>Rok <input name="year" type="number" min="1940" max="2099" required></label>
      <button type="button" aria-label="Zamknij">×</button></header>
    <nav></nav>
    <section>
      <div class="paper">
        <small>01 &nbsp; / &nbsp; WYDZIAŁ KOMUNIKACJI</small>
        <h2>Prawo jazdy</h2>
        <label>Imię i nazwisko<input name="name" required maxlength="90"></label>
        <div><label>Data urodzenia<input name="birth" type="date" required></label>
        <label>Płeć<select name="sex"><option>M</option><option>F</option><option>X</option></select></label></div>
        <div><label>Stan<select name="state"></select></label><label>Miasto<select name="city"></select></label></div>
        <div><label>Wzrost w cm<input type="number" name="heightCm" min="90" max="240" required></label>
        <label>Oczy<select name="eyes"></select></label></div>
        <div><label>Podpis<select name="markStyle"><option value="0">Klasyczny</option><option value="1">Odręczny</option><option value="2">Drukowany</option><option value="3">Maszynowy</option></select></label>
        <label>Obywatelstwo<input name="nationality" maxlength="70"></label></div>
      </div>
      <aside><div class="license"><div class="region"></div>
        <div class="identity"><div class="photo"></div><div><b></b><pre></pre></div></div>
        <i></i><small>RPG PROP &nbsp; / &nbsp; NOT VALID ID</small></div>
        <div class="tools"><label>Dodaj portret<input type="file" accept="image/png,image/jpeg,image/webp" hidden></label><button type="button">Usuń zdjęcie</button></div>
        <div class="tools"><label>Wczytaj JSON<input type="file" accept=".json" hidden></label><button type="button">Eksportuj JSON</button></div>
      </aside>
    </section>
    <section hidden><div class="paper"><small>02 &nbsp; / &nbsp; BIURO PERSONALNE</small><h2>Wyciąg z akt kadrowych</h2>
      <label>Pracodawca<input name="employer" required maxlength="90"></label>
      <label>Wykształcenie<input name="education" maxlength="100"></label>
      <label>Profesja<select name="job"></select></label>
      <p>Po utworzeniu agenta wybrana profesja otworzy systemowy wybór cech, umiejętności i więzi.</p></div>
      <aside><div class="memo"></div></aside></section>
    <section hidden><div class="paper"><small>03 &nbsp; / &nbsp; REKRUTACJA</small><h2>Raport terenowy</h2>
      <div><label>Kryptonim<input name="alias" maxlength="32" required></label><label>Sekcja<input name="unit" maxlength="44"></label></div>
      <p></p><label>Legenda i sposób kontaktu<textarea name="cover" rows="4" required maxlength="800"></textarea></label>
      <label>Uwagi operacyjne<textarea name="notes" rows="3" maxlength="900"></textarea></label></div>
      <aside><div class="memo"></div></aside></section>
    <section hidden><div class="board"><div class="heading"><div></div><b>KARTA POSTACI<br><span></span></b></div>
      <div class="photo"></div>
      ${["Kryptonim","Sekcja","Statystyki","Umiejętności","Ekwipunek","Uwagi operacyjne"].map(t=>`<div class="box"><strong>${t}</strong><div></div></div>`).join("")}
    </div></section>
    <footer><button type="button">Wstecz</button><span role="status"></span><button type="submit"></button></footer>
  </form>`;
  const q = s=>dialog.querySelector(s);
  const form=q("form"), fields=form.elements, pages=[...dialog.querySelectorAll("section")];
  const [back,next]=dialog.querySelectorAll("footer button"), status=q("footer span");
  const [photo,upload]=dialog.querySelectorAll('[type=file]');
  q(".heading div").innerHTML=emblem;
  for(const s of STATES) fields.state.add(new Option(s[1],s[0]));
  for(const [k,v] of Object.entries({Brown:"Brązowe",Blue:"Niebieskie",Green:"Zielone",Hazel:"Piwne",Gray:"Szare",Amber:"Bursztynowe",Other:"Inne"})) fields.eyes.add(new Option(v,k));
  fields.job.add(new Option(locked ? actor.items.find(i=>i.type==="profession").name : "Uzupełnij później",""));
  fields.job.disabled=locked;
  if(!locked) for(const [uuid,label] of await professions()) fields.job.add(new Option(label,uuid));
  let portrait="",step=existing?3:0,busy=false;
  const collected=new Set(data.collected || (existing ? [0,1,2] : []));
  const state=()=>STATES[fields.state.selectedIndex];
  function cities(city){
    fields.city.replaceChildren(...state()[6].map(c=>new Option(c,c)));
    if(state()[6].includes(city)) fields.city.value=city;
  }
  function loadCard(d){
    if(!STATES.some(s=>s[0]===d.state)) throw Error();
    fields.state.value=d.state;
    cities(d.city);
    for(const k of ["name","sex","eyes","markStyle","heightCm"]) {
      const field=fields.namedItem(k);
      field.value=d[k]??"";
      if(field.selectedIndex===-1) field.selectedIndex=0;
    }
    fields.birth.value=String(d.birth||"").split("/").reverse().join("-");
    portrait=/^data:image\/(png|jpeg|jpg|webp|gif|bmp);base64,/i.test(d.portrait)?d.portrait:"";
  }
  fields.year.value=data.year||({archive:1968,outlaw:1997})[data.era]||new Date().getFullYear();
  for(const k of ["alias","unit","cover","notes","nationality","employer","education","job"]) fields[k].value=data[k]||"";
  if(fields.job.selectedIndex<0) fields.job.selectedIndex=0;
  loadCard({state:"CA",heightCm:178,sex:data.sex,...data.driver,name:data.name});
  const read=()=>Object.fromEntries([...new FormData(form)].map(([k,v])=>[k,v.trim()]));
  function snapshot(){
    const {name,sex,state,city,birth,eyes,heightCm,markStyle}=read();
    const inches=Math.round(+heightCm/2.54);
    return {type:"RPG_CHARACTER_PROP",version:1,name,sex,state,city,birth:birth.split("-").reverse().join("/"),eyes,heightCm:+heightCm,heightFt:Math.floor(inches/12),heightIn:inches%12,markStyle,portrait};
  }
  const era=()=>+fields.year.value<1990?"archive":+fields.year.value<2002?"outlaw":"modern";
  const age=()=>fields.birth.value ? String(+fields.year.value-Number(fields.birth.value.slice(0,4))) : data.age || "";
  const tabs=titles.map((title,i)=>{
    const tab=document.createElement("button");
    tab.type="button";
    tab.onclick=()=>go(i);
    q("nav").append(tab);
    return tab;
  });
  function go(i){
    step=i;
    pages.forEach((p,j)=>p.hidden=j!==i);
    back.disabled=!i;
    next.textContent=i===3?(existing?"Zapisz akta":"Utwórz agenta"):"Dołącz do akt →";
    dialog.scrollTop=0;
    refresh();
  }
  function refresh(){
    const d=read(),s=state(),card=snapshot(),style=era();
    dialog.dataset.era=style;
    tabs.forEach((t,i)=>{
      t.classList.toggle("current",step===i);
      t.textContent=(collected.has(i)?"✓ ":i===3?"△ ":"0"+(i+1)+"  ")+titles[i];
    });
    fields.birth.max=(+d.year-1)+"-12-31";
    q(".region").textContent=s[1]+"  /  "+s[0];
    q(".license").style.setProperty("--region",s[2]);
    const n=fields.state.selectedIndex;
    q(".license").style.setProperty("--land","url("+ART[Math.floor(n/10)]+")");
    q(".license").style.setProperty("--offset", (n%2?96:41)+"% "+(Math.floor(n%10/2)*204+54)/916*100+"%");
    q(".identity b").textContent=d.name||"—";
    q(".identity pre").textContent=[d.city+", "+d.state,card.birth||"—",d.sex+"   "+d.eyes+"   "+card.heightFt+"′ "+card.heightIn+"″"].join("\n");
    q(".license i").textContent=d.name;
    q(".license i").style.font=["italic bold 21px Georgia","italic 22px cursive","bold 17px Arial","17px monospace"][d.markStyle];
    for(const box of dialog.querySelectorAll(".photo")){
      box.replaceChildren();
      const src=portrait||actor?.img;
      if(src){const img=new Image();img.src=src;box.append(img);}
    }
    pages[2].querySelector("p").textContent=eras[style][1];
    pages[1].querySelector(".memo").textContent=["DG / 02     "+d.year,d.name,d.employer,fields.job.selectedOptions[0].text,d.education].join("\n\n");
    pages[2].querySelector(".memo").textContent=["DG / 03     "+d.year,d.alias,d.unit,d.cover,d.notes].join("\n\n");
    q(".heading span").textContent={archive:"Akta operacyjne",outlaw:"Outlaw // LCD",modern:"Szyfr // Mobilny"}[style];
    const rows=(obj,key)=>Object.entries(obj||{}).map(([k,v])=>[k,v[key]]).filter(r=>Number.isFinite(r[1]));
    const stats=rows(actor?.system.statistics,"value");
    const skills=rows(actor?.system.skills,"proficiency").sort((a,b)=>b[1]-a[1]);
    const gear=actor?.items.filter(i=>["weapon","armor","gear","equipment"].includes(i.type)).map(i=>i.name)||[];
    const values=[[d.alias,d.name,age()&&age()+" lat",d.city].filter(Boolean).join(" · "),[d.unit,d.employer,(locked||d.job)?fields.job.selectedOptions[0].text:""].filter(Boolean).join(" · "),stats,skills,gear.join("\n")||"Brak wpisów",[d.cover,d.notes].filter(Boolean).join("\n")];
    dialog.querySelectorAll(".box>div").forEach((el,i)=>{
      const value=values[i];
      if(!Array.isArray(value)){el.textContent=value||"—";return;}
      el.textContent=value.length?"":"Do ustalenia w systemie Delta Green";
      for(const [label,num] of value){
        const row=document.createElement("div"),bar=document.createElement("meter");
        row.textContent=label+"  "+num;
        bar.max=i===2?18:100;bar.value=num;
        row.append(bar);el.append(row);
      }
    });
  }
  function draft(){
    status.textContent=collected.size+" / 3 dokumenty";
    if(!existing)try{
      localStorage.setItem(key(),JSON.stringify({...read(),driver:snapshot(),collected:[...collected]}));
    }catch{status.textContent="Brak miejsca na szkic";}
  }
  form.oninput=e=>{
    if(e.target.type==="file")return;
    if(e.target===fields.state)cities();
    if(e.target===fields.year)collected.clear();
    else collected.delete(step);
    refresh();draft();
  };
  photo.onchange=async()=>{
    const f=photo.files[0];
    if(!f)return;
    if(f.size>330000||!/^image\/(png|jpeg|webp)$/.test(f.type)){status.textContent="PNG, JPG lub WebP do 330 KB";return;}
    const r=new FileReader();
    r.onload=()=>{portrait=r.result;collected.delete(0);refresh();draft();};
    r.readAsDataURL(f);
  };
  const [remove,download]=dialog.querySelectorAll(".tools button");
  remove.onclick=()=>{portrait="";photo.value="";collected.delete(0);refresh();draft();};
  download.onclick=()=>{
    const a=document.createElement("a");
    a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:"application/json"}));
    a.download="DG-01.json";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000);
  };
  upload.onchange=async()=>{
    try{
      const f=upload.files[0];
      if(f.size>470000)throw Error();
      const d=JSON.parse(await f.text());
      if(d.type!=="RPG_CHARACTER_PROP"||d.version!==1)throw Error();
      loadCard(d);collected.delete(0);refresh();draft();
    }catch{status.textContent="Sprawdź JSON i rozmiar portretu."}
    upload.value="";
  };
  back.onclick=()=>go(step-1);
  q("header button").onclick=()=>dialog.close();
  dialog.onclose=()=>dialog.remove();
  form.onsubmit=async event=>{
    event.preventDefault();
    if(busy||!fields.year.reportValidity())return;
    if(step<3){
      for(const field of pages[step].querySelectorAll("[name]")){
        if(!field.reportValidity())return;
        if(field.required&&!field.value.trim()){field.focus();status.textContent="Uzupełnij dokument";return;}
      }
      collected.add(step);draft();go(step+1);return;
    }
    if(!existing||data.collected||collected.size<3){
      for(let i=0;i<3;i++)if(!collected.has(i)){go(i);status.textContent="Dołącz ten dokument";return;}
    }
    const {name,alias,unit,notes,cover,job,year,employer,education,nationality,sex}=read();
    if(!name){go(0);return;}
    const driver=snapshot();
    const bio={employer,education,nationality,age:age()};
    if(driver.birth)bio.sex=sex; else if(existing) {delete bio.age;}
    const update={name,[`flags.${id}.file`]:{alias,unit,notes,cover,job:job||"",year:+year,era:era(),driver,collected:[...collected]}};
    busy=next.disabled=true;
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
  go(step);
  status.textContent=collected.size+" / 3 dokumenty";
  document.body.append(dialog);
  dialog.showModal();
}

Hooks.on("renderActorDirectory", (_,root)=>{
  const footer = root.querySelector(".directory-footer");
  if (!footer || footer.querySelector(".hc-new") || !game.user.can("ACTOR_CREATE")) return;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hc-new";
  button.textContent = "△  Kreator postaci";
  button.onclick = ()=>recruit();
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
  button.onclick = ()=>file || hasJob(actor) || actor.system.biography?.profession ? openFile(actor) : recruit(actor);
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
      ${emblem}
      <div>HIGHEST CLEARANCE<small>DELTA GREEN • FOUNDRY VTT</small></div>
    </div>
    <div class="hc-brief">
      <small>● &nbsp; DOSTĘP PRZYZNANY</small>
      <h2></h2>
      <p>Potwierdź odbiór. Dalsze instrukcje otrzymasz od prowadzącego operację.</p>
      <div><button autofocus>Potwierdź odbiór</button><button>Kreator postaci</button></div>
      <label><input type="checkbox"> Nie pokazuj przy kolejnych wejściach</label>
    </div>`;
  const art = game.modules?.get(id)?.flags?.art;
  const logo = new Image();
  logo.alt = "Highest Clearance";
  logo.onload = () => dialog.querySelector(".hc-banner svg")?.replaceWith(logo);
  if (art?.logo) logo.src = new URL(art.logo,import.meta.url);
  const banner = dialog.querySelector(".hc-banner");
  const img = new Image();
  img.alt = "Highest Clearance · Delta Green · Foundry VTT";
  img.onload = () => banner.replaceChildren(img);
  if (art?.banner) img.src = new URL(art.banner, import.meta.url).href;
  dialog.querySelector("h2").textContent = "Witaj, " + game.user.name + ".";
  if (game.user.isGM) dialog.querySelector("p").textContent = "Kanał otwarty. Sprawdź akta zespołu i rozpocznij odprawę.";
  const [enter,create] = dialog.querySelectorAll("button");
  const check = dialog.querySelector("input");
  const preference = key()+".hideWelcome";
  try {
    check.checked = localStorage.getItem(preference) === "1";
    if (localStorage.getItem(recruitKey())) create.textContent = "Wznów kompletowanie akt";
  } catch {}
  if (!game.user.can("ACTOR_CREATE")) create.remove();
  enter.onclick = () => dialog.close();
  create.onclick = () => dialog.close("create");
  dialog.onclose = () => {
    try { localStorage.setItem(preference, check.checked ? "1" : "0"); } catch {}
    dialog.remove();
    if (dialog.returnValue === "create") recruit();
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
