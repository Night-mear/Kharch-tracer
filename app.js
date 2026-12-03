import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// README-HINDI.txt में दिए गए निर्देशों के अनुसार ये दो मान भरो।
const SUPABASE_URL = "https://ygqromtyqhrdpddsynja.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_CzJDBpguWinkIv-eMgbI5A_hZp4GNqD";
const configured = !SUPABASE_URL.startsWith("PASTE_") && !SUPABASE_ANON_KEY.startsWith("PASTE_");
const $ = (id) => document.getElementById(id);
let supabase, currentUser;

const money = n => new Intl.NumberFormat("hi-IN",{style:"currency",currency:"INR",maximumFractionDigits:2}).format(Number(n||0));
const today = new Date().toISOString().slice(0,10);
$("entryDate").value = today;

function showLogin(message="") { $("loginView").classList.remove("hidden"); $("appView").classList.add("hidden"); $("logout").classList.add("hidden"); $("loginMsg").textContent=message; }
function showApp(user) { currentUser=user; $("loginView").classList.add("hidden"); $("appView").classList.remove("hidden"); $("logout").classList.remove("hidden"); $("userName").textContent=user.user_metadata?.full_name || user.email; $("userEmail").textContent=user.email; }
async function boot(){
 if(!configured){showLogin("पहले README-HINDI.txt के अनुसार Supabase URL और anon key जोड़ो।");$("loginBtn").disabled=true;return;}
 supabase=createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
 const {data:{session}}=await supabase.auth.getSession();
 if(session) await enter(session.user); else showLogin();
 supabase.auth.onAuthStateChange((_event,session)=>{ if(session) setTimeout(()=>enter(session.user),0); else showLogin(); });
}
async function enter(user){
 const {data:profile,error}=await supabase.from("profiles").select("is_disabled").eq("id",user.id).single();
 if(error || profile?.is_disabled){await supabase.auth.signOut();showLogin("यह अकाउंट अभी सक्रिय नहीं है। एडमिन से संपर्क करो।");return;}
 showApp(user); await loadEntries(); await loadAdmin();
}
$("loginBtn").onclick=async()=>{
 if(!configured)return;
 $("loginMsg").textContent="Google लॉगिन खोला जा रहा है…";
 const {error}=await supabase.auth.signInWithOAuth({provider:"google",options:{redirectTo:location.origin+location.pathname}});
 if(error)$("loginMsg").textContent=error.message;
};
$("logout").onclick=()=>supabase.auth.signOut();
$("entryForm").onsubmit=async e=>{
 e.preventDefault(); const payload={user_id:currentUser.id,description:$("description").value.trim(),amount:Number($("amount").value),kind:$("kind").value,entry_date:$("entryDate").value};
 const {error}=await supabase.from("transactions").insert(payload);
 $("formMsg").textContent=error?error.message:"एंट्री सेव हो गई।";
 if(!error){$("entryForm").reset();$("entryDate").value=today;await loadEntries();}
};
async function loadEntries(){
 const {data,error}=await supabase.from("transactions").select("*").order("entry_date",{ascending:false}).limit(300);
 if(error){$("entries").textContent=error.message;return;}
 const month=new Date().toISOString().slice(0,7);let inc=0,exp=0;
 (data||[]).filter(x=>x.entry_date.startsWith(month)).forEach(x=>x.kind==="income"?inc+=Number(x.amount):exp+=Number(x.amount));
 $("incomeTotal").textContent=money(inc);$("expenseTotal").textContent=money(exp);$("balanceTotal").textContent=money(inc-exp);
 $("entries").innerHTML=(data||[]).length?(data||[]).map(x=>`<div class="entry"><div><b>${escapeHtml(x.description)}</b><small>${x.entry_date}</small></div><strong class="${x.kind}">${x.kind==="income"?"+":"−"} ${money(x.amount)}</strong></div>`).join(""):"<p class='muted'>अभी कोई एंट्री नहीं है।</p>";
 window.myEntries=data||[];
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
$("csvBtn").onclick=()=>{$("csvBtn").onclick=()=>{const rows=[["तारीख","विवरण","प्रकार","रकम"],...(window.myEntries||[]).map(x=>[x.entry_date,x.description,x.kind,x.amount])];const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="night-kharcha.csv";a.click();URL.revokeObjectURL(a.href);};;
const SUPABASE_ANON_KEY = "sb_publishable_CzJDBpguWinkIv-eMgbI5A_hZp4GNqD";(window.myEntries||[]).map(x=>[x.entry_date,x.description,x.kind,x.amount])];const csv=rows.map(r=>r.map(v=>'"'+String(v??"").replaceAll('"','""')+'"').join(",")).join("\n");const a=document.createElement("a");a.href=URL.createObjectURL(new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8"}));a.download="night-kharcha.csv";a.click();URL.revokeObjectURL(a.href);};
async function loadAdmin(){
 const {data:role}=await supabase.from("user_roles").select("role").eq("user_id",currentUser.id).maybeSingle();
 if(role?.role!=="admin")return;
 $("adminPanel").classList.remove("hidden");
 const {data,error}=await supabase.from("profiles").select("id,email,created_at,is_disabled").order("created_at",{ascending:false});
 if(error){$("userList").textContent=error.message;return;}
 $("userList").innerHTML=(data||[]).map(u=>`<div class="userrow"><div><b>${escapeHtml(u.email||"ईमेल उपलब्ध नहीं")}</b><small>${new Date(u.created_at).toLocaleDateString("hi-IN")} · ${u.is_disabled?"बंद":"सक्रिय"}</small></div><button class="secondary" data-id="${u.id}" data-disabled="${u.is_disabled}">${u.is_disabled?"चालू करो":"बंद करो"}</button></div>`).join("")||"कोई यूज़र नहीं";
 $("userList").querySelectorAll("button").forEach(b=>b.onclick=async()=>{const {error}=await supabase.from("profiles").update({is_disabled:b.dataset.disabled!=="true"}).eq("id",b.dataset.id);if(error)alert(error.message);else loadAdmin();});
}
boot();
