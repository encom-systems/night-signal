(function(){
"use strict";
const KEY="night-signal-station-v02";
const clues={
 clock:{title:"Clock / beneath the hands",note:"The minute hand points to seventeen; the hour hand stopped just after two. Scratched into the brass: LAST DEPARTURE, NOT ARRIVAL.",record:"Clock: last departure 02:17"},
 ticket:{title:"Ticket office / the final stub",note:"A dry ticket is pinned inside the glass. PLATFORM 9 — NORTH LANTERN. The other routes are stamped CANCELLED.",record:"Ticket: North Lantern, platform 9"},
 platform:{title:"Platform / the signal key",note:"A brass key hangs from the signal lever. Its crescent-shaped face fits the old departure register. Leave the other symbols alone.",record:"Signal key: Crescent"}
};
const correct=(d,l,t)=>d==="02:17"&&l==="North Lantern"&&t==="Crescent";
const validPlaces=a=>Array.isArray(a)?[...new Set(a.filter(p=>Object.hasOwn(clues,p)))]:[];
if(typeof module!=="undefined")module.exports={correct,validPlaces,clues};
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
let unlocked=false, seen=[], solved=false, active="";
try{unlocked=JSON.parse(localStorage.getItem("night-signal-v01")||"null")?.solved===true;const saved=JSON.parse(localStorage.getItem(KEY)||"null");seen=validPlaces(saved?.seen);solved=seen.length===3&&saved?.solved===true;}catch{}
unlocked=!$("result").hidden;
function save(){try{localStorage.setItem(KEY,JSON.stringify({seen,solved}));}catch{}}
function render(){
 $("station-content").hidden=!unlocked;$("station-lock").hidden=unlocked;
 $("station-status").textContent=!unlocked?"LOCKED":solved?"COMPLETE":"INVESTIGATE";
 $("station-status").className="badge"+(unlocked?" locked":"");
 $("station-note-title").textContent="FIELD NOTES · "+seen.length+" / 3";
 $("station-note").textContent=active?clues[active].note:"Choose a location to investigate.";
 $("station-location").textContent=active?clues[active].title.toUpperCase():"ARRIVAL / TIDELINE TERMINUS";
 $("station-art").dataset.place=active;
 $("station-ledger").replaceChildren();
 for(const p of seen){const li=document.createElement("li");li.textContent=clues[p].record;$("station-ledger").appendChild(li);}
 for(const b of document.querySelectorAll("[data-place]")){b.setAttribute("aria-pressed",String(b.dataset.place===active));b.classList.toggle("discovered",seen.includes(b.dataset.place));}
 $("station-submit").disabled=!unlocked||seen.length!==3||solved;
 for(const k of ["departure","destination","token"])$(k).disabled=solved;
 if(solved){$("departure").value="02:17";$("destination").value="North Lantern";$("token").value="Crescent";}
 $("station-ending").hidden=!unlocked||!solved;
 document.dispatchEvent(new CustomEvent("night-signal-station-progress",{detail:{solved:unlocked&&solved}}));
 $("station-feedback").textContent=solved?"Departure record restored.":seen.length===3?"All clues found. Enter the record.":"Investigate all three locations first.";
}
document.addEventListener("night-signal-progress",e=>{unlocked=e.detail.solved;render();});
document.addEventListener("night-signal-reset",()=>{seen=[];active="";solved=false;unlocked=false;for(const k of ["departure","destination","token"])$(k).value="";render();});
for(const b of document.querySelectorAll("[data-place]"))b.addEventListener("click",()=>{if(!unlocked)return;active=b.dataset.place;if(!Object.hasOwn(clues,active))return;if(!seen.includes(active))seen.push(active);save();render();});
$("station-submit").addEventListener("click",()=>{if(!unlocked||seen.length!==3||solved)return;if(correct($("departure").value,$("destination").value,$("token").value)){solved=true;save();render();$("station-ending").scrollIntoView({block:"nearest",behavior:"smooth"});}else{$("station-feedback").textContent="Record rejected. Check the three clues and try again.";}});
render();
})();
