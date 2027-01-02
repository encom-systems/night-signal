(function(){
"use strict";
const KEY="night-signal-v01";
const strengthFor=n=>Math.max(2,100 - Math.pow(Math.abs(n-7),1.25)*23);
const isCallSign=s=>s==="213";
if (typeof module !== "undefined") module.exports={strengthFor,isCallSign};
if (typeof document === "undefined") return;
const $=id=>document.getElementById(id);
let state={channel:1,locked:false,solved:false,input:""};
try {const old=JSON.parse(localStorage.getItem(KEY)||"null");if(old&&Number.isInteger(old.channel)&&old.channel>=1&&old.channel<=12) state={channel:old.channel,locked:old.locked===true,solved:old.locked===true&&old.solved===true,input:""};}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));}catch{}}
function render(){
 const s=Math.round(strengthFor(state.channel));$("channel").textContent=String(state.channel).padStart(2,"0");$("strength").textContent=s+"%";$("fill").style.width=s+"%";$("dial").value=state.channel;
 const wave=$("wave");wave.replaceChildren();for(let i=0;i<55;i++){const b=document.createElement("span");const v=Math.abs(Math.sin(i*.42+state.channel)*Math.cos(i*.17+state.channel));b.style.height=(5+v*(10+s*.77))+"%";wave.appendChild(b);}
 $("hint").textContent=state.locked?"Frequency locked. Read the recovered message.":s===100?"Clear carrier. Lock this frequency.":s>60?"A voice in the static. You're close.":"Static. Keep sweeping the channels.";
 $("status").textContent=state.solved?"COMPLETE":state.locked?"LOCKED":"SEARCHING";$("status").className="badge"+(state.locked?" locked":"");
 $("clue").hidden=!state.locked;$("result").hidden=!state.solved;$("dial").disabled=state.locked;$("minus").disabled=state.locked;$("plus").disabled=state.locked;$("lock").disabled=state.locked;
 $("code").textContent=state.solved?"2 1 3":(state.input+"___").slice(0,3).split("").join(" ");for(const b of $("choices").querySelectorAll("button"))b.disabled=state.solved;$("clear").disabled=state.solved;
 document.dispatchEvent(new CustomEvent("night-signal-progress",{detail:{solved:state.solved}}));
}
function setChannel(n){if(!state.locked){state.channel=Math.max(1,Math.min(12,n));save();render()}}
$("dial").addEventListener("input",e=>setChannel(Number(e.target.value)));$("minus").onclick=()=>setChannel(state.channel-1);$("plus").onclick=()=>setChannel(state.channel+1);
$("lock").onclick=()=>{if(state.channel===7){state.locked=true;save();render();$("clue").scrollIntoView({block:"nearest",behavior:"smooth"});}else{$("hint").textContent="Unstable signal. Sweep until you find a clear carrier."}};
$("choices").addEventListener("click",e=>{const b=e.target.closest("button[data-code]");if(!b||!state.locked||state.solved)return;state.input=(state.input+b.dataset.code).slice(0,3);render();if(state.input.length===3){if(isCallSign(state.input)){state.solved=true;save();render();$("result").scrollIntoView({block:"nearest",behavior:"smooth"});}else{$("code").textContent="RETRY";state.input="";}}});
$("clear").onclick=()=>{state.input="";render()};$("reset").onclick=()=>{if(window.confirm("Restart all three chapters on this device?")){state={channel:1,locked:false,solved:false,input:""};try{localStorage.removeItem("night-signal-station-v02");localStorage.removeItem("night-signal-lantern-v03")}catch{};document.dispatchEvent(new Event("night-signal-reset"));save();render();window.scrollTo({top:0,behavior:"smooth"});}};render();
})();
