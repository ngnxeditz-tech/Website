(() => {
 const $=id=>document.getElementById(id), cfg=window.NGNX_CONFIG||{};
 const ready=window.supabase&&cfg.SUPABASE_URL?.startsWith("https://")&&!cfg.SUPABASE_URL.includes("YOUR_")&&cfg.SUPABASE_ANON_KEY&&!cfg.SUPABASE_ANON_KEY.includes("YOUR_");
 const db=ready?window.supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_ANON_KEY):null;
 let currentUser=null;
 const msg=(id,text,ok=false)=>{const e=$(id);e.textContent=text;e.className="form-message"+(ok?" success":"")};
 const escapeHTML=s=>String(s||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
 function notify(s){const t=$("toast");t.textContent=s;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2600)}
 function setLoggedIn(user){currentUser=user;$("loginPanel").hidden=!!user;$("dashboard").hidden=!user;$("setupNote").hidden=!!db;if(user)loadAdminGames()}
 async function loadAdminGames(){
   const {data,error}=await db.from("games").select("*").order("created_at",{ascending:false});
   if(error){$("adminGameList").innerHTML=`<p class="hint">${escapeHTML(error.message)}</p>`;return}
   $("adminCount").textContent=`${data.length} GAMES`;
   $("adminGameList").innerHTML=data.length?data.map(g=>`<div class="admin-game"><div class="admin-thumb" style="${g.cover_url?`background-image:url('${escapeHTML(g.cover_url)}')`:""}"></div><div class="admin-game-info"><strong>${escapeHTML(g.title)}</strong><small>${escapeHTML(g.genre)} · ${g.published?"PUBLISHED":"DRAFT"}</small></div><div class="admin-game-actions"><button class="small-btn" data-edit="${g.id}">EDIT</button><button class="small-btn delete" data-delete="${g.id}">DELETE</button></div></div>`).join(""):`<p class="hint">No games yet. Add your first game using the form.</p>`;
   data.forEach(g=>{const edit=document.querySelector(`[data-edit="${g.id}"]`),del=document.querySelector(`[data-delete="${g.id}"]`);edit?.addEventListener("click",()=>fillForm(g));del?.addEventListener("click",()=>deleteGame(g))});
 }
 function fillForm(g){$("gameId").value=g.id;$("title").value=g.title;$("genre").value=g.genre;$("description").value=g.description;$("gameUrl").value=g.game_url;$("coverUrl").value=g.cover_url||"";$("tags").value=(g.tags||[]).join(", ");$("featured").checked=!!g.featured;$("published").checked=!!g.published;$("formTitle").textContent="EDIT GAME";$("saveGame").innerHTML='UPDATE GAME <span>↗</span>';window.scrollTo({top:0,behavior:"smooth"})}
 function clearForm(){$("gameForm").reset();$("gameId").value="";$("formTitle").textContent="ADD A GAME";$("saveGame").innerHTML='SAVE GAME <span>↗</span>';msg("formMessage","")}
 async function uploadCover(file){
   if(!file)return $("coverUrl").value.trim()||null;
   if(!["image/jpeg","image/png","image/webp"].includes(file.type))throw new Error("Use a JPG, PNG or WebP image.");
   if(file.size>5*1024*1024)throw new Error("Cover image must be smaller than 5 MB.");
   const ext=file.name.split(".").pop().toLowerCase(),path=`${crypto.randomUUID()}.${ext}`;
   const {error}=await db.storage.from("game-covers").upload(path,file,{upsert:false,contentType:file.type});
   if(error)throw error;
   const {data}=db.storage.from("game-covers").getPublicUrl(path);return data.publicUrl;
 }
 async function saveGame(e){
   e.preventDefault();msg("formMessage","Saving...");
   try{
    let cover=await uploadCover($("coverFile").files[0]);
    const record={title:$("title").value.trim(),genre:$("genre").value,description:$("description").value.trim(),game_url:$("gameUrl").value.trim(),cover_url:cover,tags:$("tags").value.split(",").map(x=>x.trim()).filter(Boolean),featured:$("featured").checked,published:$("published").checked,updated_at:new Date().toISOString()};
    if(!/^https?:\/\//i.test(record.game_url))throw new Error("Enter a valid browser game URL.");
    const id=$("gameId").value;let result;
    if(id)result=await db.from("games").update(record).eq("id",id);
    else result=await db.from("games").insert({...record,created_by:currentUser.id});
    if(result.error)throw result.error;
    msg("formMessage","Game saved successfully.",true);clearForm();await loadAdminGames();notify("Game saved.");
   }catch(err){msg("formMessage",err.message||"Could not save game.");}
 }
 async function deleteGame(g){
   if(!confirm(`Delete "${g.title}"? This cannot be undone.`))return;
   const {error}=await db.from("games").delete().eq("id",g.id);
   if(error){notify(error.message);return}await loadAdminGames();notify("Game deleted.");
 }
 $("loginForm").addEventListener("submit",async e=>{e.preventDefault();if(!db){msg("loginMessage","Supabase is not configured. Follow the setup guide.");return}msg("loginMessage","Signing in...");const {data,error}=await db.auth.signInWithPassword({email:$("email").value,password:$("password").value});if(error){msg("loginMessage",error.message);return}setLoggedIn(data.user)});
 $("gameForm").addEventListener("submit",saveGame);$("resetForm").addEventListener("click",clearForm);
 $("signOut").addEventListener("click",async()=>{await db.auth.signOut();setLoggedIn(null)});
 if(!db){$("setupNote").hidden=false;msg("loginMessage","Connect Supabase first using the README setup guide.");}
 else{db.auth.getSession().then(({data})=>setLoggedIn(data.session?.user||null));db.auth.onAuthStateChange((_event,session)=>setLoggedIn(session?.user||null));}
})();