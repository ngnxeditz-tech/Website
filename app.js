(() => {
  const $ = (id) => document.getElementById(id);
  const demoGames = [
    {id:"demo-kingdom",title:"NGNX Kingdom",genre:"Strategy",description:"Build a civilization, manage your people and shape the future of your kingdom.",cover_url:"",game_url:"",tags:["Medieval","Simulation"],created_at:"2026-12-04",featured:true,demo:true},
    {id:"demo-coming",title:"New Worlds Ahead",genre:"Adventure",description:"A new NGNX experience is on the horizon. Check back for its release.",cover_url:"",game_url:"",tags:["Coming Soon"],created_at:"2026-12-03",featured:false,demo:true}
  ];
  let games = [], activeGenre = "All";
  const configured = window.NGNX_CONFIG && /^https:\/\/.+/.test(window.NGNX_CONFIG.SUPABASE_URL) && !window.NGNX_CONFIG.SUPABASE_URL.includes("YOUR_") && window.NGNX_CONFIG.SUPABASE_ANON_KEY && !window.NGNX_CONFIG.SUPABASE_ANON_KEY.includes("YOUR_");
  const db = configured && window.supabase ? window.supabase.createClient(window.NGNX_CONFIG.SUPABASE_URL, window.NGNX_CONFIG.SUPABASE_ANON_KEY) : null;
  const escapeHTML = (s="") => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
  function coverStyle(url){return url ? `background-image:linear-gradient(0deg,rgba(9,9,11,.2),rgba(9,9,11,.05)),url("${String(url).replace(/"/g,"%22")}");` : ""}
  function render(){
    const q=$("gameSearch").value.trim().toLowerCase(), sort=$("sortGames").value;
    let list=games.filter(g=>(activeGenre==="All"||g.genre===activeGenre)&&(`${g.title} ${g.description} ${g.genre}`).toLowerCase().includes(q));
    if(sort==="az") list.sort((a,b)=>a.title.localeCompare(b.title));
    else list.sort((a,b)=>sort==="newest" ? new Date(b.created_at)-new Date(a.created_at) : new Date(a.created_at)-new Date(b.created_at));
    $("libraryCount").textContent=String(games.length).padStart(2,"0");$("heroCount").textContent=games.length;$("resultCount").textContent=`${list.length} RESULTS`;
    $("gameGrid").innerHTML=list.length?list.map((g,i)=>`<article class="game-card" data-id="${escapeHTML(g.id)}" tabindex="0" role="button" aria-label="View ${escapeHTML(g.title)}"><div class="card-image" style="${coverStyle(g.cover_url)}">${g.cover_url?`<img src="${escapeHTML(g.cover_url)}" alt="" loading="lazy">`:""}<span class="card-number">${String(i+1).padStart(2,"0")}</span><span class="card-status">${g.featured?"FEATURED":"NGNX GAME"}</span></div><div class="card-body"><div class="card-genre">${escapeHTML(g.genre||"GAME")}</div><h3 class="card-title">${escapeHTML(g.title)}</h3><p class="card-desc">${escapeHTML(g.description||"Discover this NGNX game.")}</p><div class="card-bottom"><span>VIEW EXPERIENCE</span><span class="card-arrow">↗</span></div></div></article>`).join(""):`<div class="empty-state"><div class="empty-icon">⌕</div><h3>NO GAMES FOUND</h3><p>Try another search or category.</p></div>`;
    document.querySelectorAll(".game-card").forEach(card=>{const open=()=>showGame(games.find(g=>g.id===card.dataset.id));card.addEventListener("click",open);card.addEventListener("keydown",e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();open()}})});
  }
  function renderFilters(){
    const genres=["All",...new Set(games.map(g=>g.genre).filter(Boolean))];
    $("genreFilters").innerHTML=genres.map(g=>`<button class="filter ${g===activeGenre?"active":""}" data-genre="${escapeHTML(g)}">${escapeHTML(g.toUpperCase())}</button>`).join("");
    document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{activeGenre=b.dataset.genre;renderFilters();render()}));
  }
  function showGame(g){
    if(!g)return;
    $("modalGenre").textContent=(g.genre||"NGNX GAME").toUpperCase();
    $("modalTitle").textContent=g.title;$("modalDescription").textContent=g.description||"Explore this NGNX game.";
    $("modalCover").style.backgroundImage=g.cover_url?`linear-gradient(0deg,rgba(9,9,11,.15),rgba(9,9,11,.1)),url("${g.cover_url.replace(/"/g,"%22")}")`:"radial-gradient(circle at 50% 40%,#7d1428,#180b10 65%)";
    $("modalTags").innerHTML=(g.tags||[]).map(t=>`<span>${escapeHTML(t)}</span>`).join("");
    const play=$("modalPlay");play.href=g.game_url?`play.html?id=${encodeURIComponent(g.id)}`:"#";play.style.display=g.game_url?"inline-flex":"none";play.removeAttribute("target");
    $("gameModal").classList.add("open");$("gameModal").setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
  }
  function closeModal(){$("gameModal").classList.remove("open");$("gameModal").setAttribute("aria-hidden","true");document.body.style.overflow=""}
  async function loadGames(){
    if(db){const {data,error}=await db.from("games").select("*").eq("published",true).order("created_at",{ascending:false});if(error){console.error(error);games=demoGames;toast("Could not load published games. Showing preview.");}else games=data||[];}
    else {games=demoGames;toast("Preview mode: connect Supabase to publish your games.");}
    renderFilters();render();
  }
  $("gameSearch").addEventListener("input",render);$("sortGames").addEventListener("change",render);
  $("searchJump").addEventListener("click",()=>{$("games").scrollIntoView({behavior:"smooth"});setTimeout(()=>$("gameSearch").focus(),450)});
  $("menuBtn").addEventListener("click",()=>$("main-nav")?.classList.toggle("open"));
  document.querySelectorAll("[data-close]").forEach(x=>x.addEventListener("click",closeModal));document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});
  $("year").textContent=new Date().getFullYear();
  loadGames().finally(()=>setTimeout(()=>$("loader").classList.add("hide"),450));
})();