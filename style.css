/*
  Qountex frontend.
  Configure SUPABASE_URL and SUPABASE_ANON_KEY below for account sign-up/login.
  The AI request is sent to /api/chat; keep provider secrets on Vercel, never in this file.
*/
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_KEY";
const supabaseReady = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");

let supabaseClient = null;
let currentUser = null;
let chats = [];
let activeChatId = null;
let authMode = "login";
let selectedArea = "general";

const $ = (id) => document.getElementById(id);
const areaNames = {general:"Qountex AI",sports:"Sports",technology:"Technology",fashion:"Fashion",agriculture:"Agriculture",education:"Education"};

function loadChats(){try{chats=JSON.parse(localStorage.getItem("qountex_chats")||"[]")}catch{chats=[]}}
function saveChats(){localStorage.setItem("qountex_chats",JSON.stringify(chats))}
function activeChat(){return chats.find(c=>c.id===activeChatId)}
function renderHistory(){
  const host=$("chatHistory");host.innerHTML="";
  chats.slice().reverse().forEach(chat=>{
    const b=document.createElement("button");b.className="history-item";b.textContent=chat.title||"New chat";b.title=chat.title||"New chat";
    b.onclick=()=>openChat(chat.id);host.appendChild(b);
  });
}
function startNewChat(){
  const chat={id:crypto.randomUUID(),title:"New chat",area:selectedArea,messages:[],createdAt:Date.now()};
  chats.push(chat);activeChatId=chat.id;saveChats();renderHistory();showWelcome();
  $("promptInput").focus();
}
function showWelcome(){
  $("welcome").hidden=false;$("conversation").hidden=true;$("messages").innerHTML="";
}
function openChat(id){
  activeChatId=id;const chat=activeChat();if(!chat)return;
  selectedArea=chat.area||"general";$("areaSelect").value=selectedArea;updateAreaName();
  $("welcome").hidden=true;$("conversation").hidden=false;$("messages").innerHTML="";
  chat.messages.forEach(m=>renderMessage(m.role,m.content));
  renderHistory();closeMobileSidebar();
}
function updateAreaName(){
  $("activeAreaName").textContent=areaNames[selectedArea]||"Qountex AI";
}
function renderMessage(role,content){
  const row=document.createElement("div");row.className=`message-row ${role}`;
  const avatar=document.createElement("div");avatar.className="message-avatar";avatar.textContent=role==="user"?"You":"Q";
  const body=document.createElement("div");body.className="message-content";body.textContent=content;
  row.append(avatar,body);$("messages").appendChild(row);
  $("main-content");
  $("messages").scrollIntoView({block:"end",behavior:"smooth"});
  return body;
}
function saveMessage(role,content){
  let chat=activeChat();if(!chat){startNewChat();chat=activeChat();}
  chat.messages.push({role,content});
  if(role==="user"&&chat.title==="New chat")chat.title=content.slice(0,42)+(content.length>42?"…":"");
  chat.area=selectedArea;saveChats();renderHistory();
}
function addMessage(role,content){renderMessage(role,content);saveMessage(role,content)}
async function sendMessage(){
  const input=$("promptInput");const text=input.value.trim();if(!text)return;
  if(!activeChat())startNewChat();
  selectedArea=$("areaSelect").value;updateAreaName();
  input.value="";input.style.height="auto";
  $("welcome").hidden=true;$("conversation").hidden=false;
  addMessage("user",text);
  const typing=renderMessage("assistant","Qountex is thinking…");typing.classList.add("typing");
  $("sendBtn").disabled=true;
  try{
    const chat=activeChat();
    const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({message:text,area:selectedArea,history:chat.messages.slice(-12).filter(m=>m.role!=="system")})});
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||"The AI service could not respond.");
    typing.textContent=data.reply||"I couldn't generate a response. Please try again.";
    typing.classList.remove("typing");
    saveMessage("assistant",typing.textContent);
  }catch(err){
    typing.textContent=`${err.message}\n\nTo enable real AI replies, configure AI_API_KEY, AI_MODEL and AI_BASE_URL in Vercel project Environment Variables, then redeploy.`;
    typing.classList.remove("typing");typing.classList.add("error");
    // Do not save setup errors as conversation history.
  }finally{$("sendBtn").disabled=false;$("promptInput").focus();}
}
function setAuthMode(mode){
  authMode=mode;
  $("loginTab").classList.toggle("selected",mode==="login");
  $("signupTab").classList.toggle("selected",mode==="signup");
  $("authSubmit").textContent=mode==="login"?"Sign in":"Create account";
  $("passwordInput").autocomplete=mode==="login"?"current-password":"new-password";
  $("authMessage").textContent="";
}
function showAccount(){
  $("accountDialog").showModal();
  if(currentUser){$("authView").hidden=true;$("signedInView").hidden=false;$("signedInEmail").textContent=currentUser.email||"Signed in";}
  else{$("authView").hidden=false;$("signedInView").hidden=true;setAuthMode("login");}
}
function updateUserUI(){
  $("userLabel").textContent=currentUser?.email||"Guest";
  $("userStatus").textContent=currentUser?"Account active":"Sign in to save chats";
  $("userAvatar").textContent=currentUser?.email?.[0]?.toUpperCase()||"Q";
  $("topAccountBtn").textContent=currentUser?"Account":"Sign in";
}
async function initializeAuth(){
  if(!supabaseReady){$("userStatus").textContent="Account setup needed";return;}
  try{
    const module=await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    supabaseClient=module.createClient(SUPABASE_URL,SUPABASE_ANON_KEY);
    const {data}=await supabaseClient.auth.getSession();currentUser=data.session?.user||null;updateUserUI();
    supabaseClient.auth.onAuthStateChange((_event,session)=>{currentUser=session?.user||null;updateUserUI();});
  }catch(e){console.warn("Supabase auth could not initialize",e);}
}
$("authForm").addEventListener("submit",async e=>{
  e.preventDefault();$("authMessage").textContent="";
  if(!supabaseClient){$("authMessage").textContent="Account sign-in isn't configured yet. Add Supabase URL and anon key in script.js.";return;}
  const email=$("emailInput").value.trim(),password=$("passwordInput").value;
  $("authSubmit").disabled=true;
  try{
    if(authMode==="signup"){
      const {data,error}=await supabaseClient.auth.signUp({email,password});
      if(error)throw error;
      $("authMessage").textContent=data.session?"Account created and signed in!":"Account created. Check your email to confirm, then sign in.";
    }else{
      const {error}=await supabaseClient.auth.signInWithPassword({email,password});if(error)throw error;
      $("accountDialog").close();
    }
  }catch(error){$("authMessage").textContent=error.message;}
  finally{$("authSubmit").disabled=false;}
});
$("signOutBtn").addEventListener("click",async()=>{if(supabaseClient)await supabaseClient.auth.signOut();currentUser=null;updateUserUI();$("accountDialog").close();});
$("loginTab").onclick=()=>setAuthMode("login");$("signupTab").onclick=()=>setAuthMode("signup");
$("accountBtn").onclick=showAccount;$("topAccountBtn").onclick=showAccount;
$("closeDialog").onclick=()=>$("accountDialog").close();
$("newChatBtn").onclick=startNewChat;
$("sendBtn").onclick=sendMessage;
$("promptInput").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();sendMessage();}});
$("promptInput").addEventListener("input",e=>{e.target.style.height="auto";e.target.style.height=Math.min(e.target.scrollHeight,160)+"px";});
$("areaSelect").addEventListener("change",e=>{selectedArea=e.target.value;updateAreaName();if(activeChat())activeChat().area=selectedArea;saveChats();});
document.querySelectorAll(".topic-card").forEach(card=>card.addEventListener("click",()=>{$("promptInput").value=card.dataset.prompt;$("areaSelect").value=selectedArea;sendMessage();}));
document.querySelectorAll(".nav-item").forEach(button=>button.addEventListener("click",()=>{selectedArea=button.dataset.area;$("areaSelect").value=selectedArea;updateAreaName();startNewChat();document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("active",b===button));closeMobileSidebar();}));
$("openSidebar").onclick=()=>{$("sidebar").classList.add("open");$("scrim").classList.add("show");};
$("closeSidebar").onclick=closeMobileSidebar;$("scrim").onclick=closeMobileSidebar;
function closeMobileSidebar(){$("sidebar").classList.remove("open");$("scrim").classList.remove("show");}
loadChats();renderHistory();updateAreaName();initializeAuth();
