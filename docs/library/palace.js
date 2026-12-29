(()=>{
"use strict";
const $=id=>document.getElementById(id),theme=$("theme");
if(theme){try{const v=localStorage.getItem("jp-theme");if(["midnight","paper","forest"].includes(v)){document.documentElement.dataset.theme=v;theme.value=v}}catch{}theme.addEventListener("change",()=>{document.documentElement.dataset.theme=theme.value;try{localStorage.setItem("jp-theme",theme.value)}catch{}})}
if(!$("results"))return;
const answersMode=document.body.dataset.mode==="answers",params=new URLSearchParams(location.search);
const state={level:answersMode?"":params.get("level")||"",discipline:params.get("discipline")||""};
let routes=[];
const e=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const historical=r=>/historical|study draft/i.test(r.status)||r.level==="Legacy";
const currentPaper=r=>r.subject==="MTH504"&&r.type==="PDF"&&r.status==="Current edition";
function card(r){const n=e("article","card");n.append(e("div","tag",r.type+" · "+r.status),e("h3","",r.title),e("p","",r.description));const a=e("a","",r.kind==="Signed-in Drive search"?"Find in Drive ↗":r.url.includes("drive.google.com")?"Open source in Drive ↗":"Open resource ↗");a.href=r.url;a.target="_blank";a.rel="noopener noreferrer";n.append(a);return n}
function classification(r){if(answersMode){if(currentPaper(r))return ["0-"+(9999-Number(r.event_key.slice(0,4))),r.event_key.slice(0,4)+" · Current papers"];return historical(r)?["9","Historical editions and masters"]:["8","Templates, controls and study resources"]}if(historical(r))return ["9","Historical editions and archives"];if(currentPaper(r))return ["1","Masters · MTH504 current worked papers"];let label=r.level==="Masters"?r.level+" · "+r.discipline:r.level;return [(r.level==="Masters"?"0":r.level==="Professional"?"2":r.level==="Research & Operations"?"3":"4")+label,label]}
function render(){
const words=$("q").value.toLowerCase().trim().split(/\s+/).filter(Boolean),showHistory=$("archive").checked||state.level==="Legacy";
const shown=routes.filter(r=>(!answersMode||r.subject==="MTH504"&&r.id!=="r04-27")&&(!state.level||r.level===state.level)&&(!state.discipline||r.discipline===state.discipline)&&(!$("kind").value||r.type===$("kind").value)&&(showHistory||!historical(r))&&words.every(w=>[r.title,r.description,r.subject,r.discipline,r.type,r.status,r.level].join(" ").toLowerCase().includes(w)));
const groups=new Map();
for(const r of shown){let [key,label]=classification(r);if(!groups.has(key))groups.set(key,{label,rows:[]});groups.get(key).rows.push(r)}
const sections=[...groups.entries()].sort(([a],[b])=>a.localeCompare(b)).map(([key,g])=>{const det=e("details","shelf-group");det.open=answersMode?!key.startsWith("9"):shown.length<=20||state.level!==""||words.length>0||key.startsWith("0");const summary=e("summary","",g.label+" · "+g.rows.length);const content=e("div","grid");content.append(...g.rows.sort((a,b)=>currentPaper(a)&&currentPaper(b)?b.event_key.localeCompare(a.event_key):a.title.localeCompare(b.title)).map(card));det.append(summary,content);return det});
$("results").replaceChildren(...sections);
$("count").textContent=shown.length+" resources"+(showHistory?" including historical records":" · current view; enable historical editions to see archives")+(shown.length?"":" — no records for this filter. Try resetting.");
for(const k of ["level","discipline"])document.querySelectorAll("[data-"+k+"]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset[k]===state[k])));
}
function buttons(id,values,key){for(const v of ["",...values]){const b=e("button","",v||"All");b.type="button";b.dataset[key]=v;b.addEventListener("click",()=>{state[key]=v;render()});$(id).append(b)}}
fetch("/jp-study-hub/library/sources.json").then(r=>{if(!r.ok)throw Error("catalogue");return r.json()}).then(j=>{routes=j.routes;if(!j.levels.includes(state.level))state.level="";if(!j.shelves.includes(state.discipline))state.discipline="";if(!answersMode){buttons("levels",j.levels,"level");buttons("shelves",j.shelves,"discipline")}for(const k of [...new Set(routes.map(r=>r.type))].sort())$("kind").append(new Option(k,k));$("q").value=params.get("q")||"";$("q").addEventListener("input",render);$("kind").addEventListener("change",render);$("archive").addEventListener("change",render);$("filters").addEventListener("submit",x=>x.preventDefault());$("reset").addEventListener("click",()=>{state.level="";state.discipline="";$("q").value="";$("kind").value="";$("archive").checked=false;render()});render()}).catch(()=>{$("count").textContent="Catalogue unavailable. Reload or open the historical reading room."});
})();
