(function(){
"use strict";
const KEY="night-signal-lantern-v03";
const clues={
 log:{title:"Keeper’s log / the last entry",note:"The keeper wrote: 'The town knows our distress signal. Two short flashes, then one long flash. A steady beam will be mistaken for the false beacon.'",record:"Keeper’s log: two short, one long"},
 lens:{title:"Lens cabinet / warning glass",note:"Only the amber warning lens remains unbroken. A grease-pencil note reads: AMBER FOR DANGER — CLEAR FOR SAFE PASSAGE.",record:"Lens cabinet: amber"},
 map:{title:"Coastal chart / the far shore",note:"The village is marked inland, beyond the river. A red arrow points away from the sea: TURN THE LIGHT TOWARD HOME.",record:"Coastal chart: face inland"}
};
const correct=(color,pattern,facing)=>color==="Amber"&&pattern==="Two short, one long"&&facing==="Inland";
const validPlaces=a=>Array.isArray(a)?[...new Set(a.filter(p=>Object.hasOwn(clues,p)))]:[];
if(typeof module!=="undefined")module.exports={correct,validPlaces,clues};
if(typeof document==="undefined")return;
const $=id=>document.getElementById(id);
const fields=["lantern-color","lantern-pattern","lantern-facing"];
let unlocked=!$("station-ending").hidden,seen=[],solved=false,active="";
try{const saved=JSON.parse(localStorage.getItem(KEY)||"null");seen=validPlaces(saved?.seen);solved=seen.length===3&&saved?.solved===true;}catch{}
function save(){try{localStorage.setItem(KEY,JSON.stringify({seen,solved}));}catch{}}
function render(){
 $("lantern-content").hidden=!unlocked;$("lantern-lock").hidden=unlocked;
 $("lantern-status").textContent=!unlocked?"LOCKED":solved?"COMPLETE":"INVESTIGATE";
 $("lantern-status").className="badge"+(unlocked?" locked":"");
 $("lantern-note-title").textContent="FIELD NOTES · "+seen.length+" / 3";
 $("lantern-note").textContent=active?clues[active].note:"Choose a location to investigate.";
 $("lantern-location").textContent=solved?"WARNING LIT / DAWN":active?clues[active].title.toUpperCase():"NORTH LANTERN / TIDE RISING";
 $("lantern-art").dataset.lanternPlace=active;
 $("lantern-ledger").replaceChildren();for(const p of seen){const li=document.createElement("li");li.textContent=clues[p].record;$("lantern-ledger").appendChild(li);}
 for(const b of document.querySelectorAll("button[data-lantern-place]")){b.setAttribute("aria-pressed",String(b.dataset.lanternPlace===active));b.classList.toggle("discovered",seen.includes(b.dataset.lanternPlace));}
 $("lantern-submit").disabled=!unlocked||seen.length!==3||solved;
 for(const k of fields)$(k).disabled=solved;
 if(solved){$(fields[0]).value="Amber";$(fields[1]).value="Two short, one long";$(fields[2]).value="Inland";}
 $("lantern-ending").hidden=!unlocked||!solved;
 $("lantern-beam").classList.toggle("lit",unlocked&&solved);$("lantern-indicator").classList.toggle("lit",unlocked&&solved);
 $("lantern-indicator").querySelector("span").textContent=solved?"WARNING TRANSMITTED ·  • • ━":"AWAITING CONFIGURATION";
 $("lantern-feedback").textContent=solved?"Warning received across the river.":seen.length===3?"All records found. Configure the lantern.":"Investigate all three locations first.";
}
document.addEventListener("night-signal-station-progress",e=>{unlocked=e.detail.solved;render();});
document.addEventListener("night-signal-reset",()=>{seen=[];active="";solved=false;unlocked=false;for(const k of fields)$(k).value="";render();});
for(const b of document.querySelectorAll("button[data-lantern-place]"))b.addEventListener("click",()=>{if(!unlocked)return;active=b.dataset.lanternPlace;if(!Object.hasOwn(clues,active))return;if(!seen.includes(active))seen.push(active);save();render();});
$("lantern-submit").addEventListener("click",()=>{if(!unlocked||seen.length!==3||solved)return;if(correct(...fields.map(k=>$(k).value))){solved=true;save();render();$("lantern-ending").scrollIntoView({block:"nearest",behavior:"smooth"});}else{$("lantern-feedback").textContent="The warning doesn't reach the village. Check the three records and try again.";}});
render();
})();
