import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as k from "/home/senik/.config/opencode/skills/anatomy/kit/iso-kit.mjs";
import { kitScript } from "/home/senik/.config/opencode/skills/anatomy/scripts/inline-kit.mjs";
import * as A from "/home/senik/.config/opencode/skills/anatomy/kit/audit.mjs";
import { BEATS, STEPS, STILL_INDEX, stillState, stateAt } from "./model.mjs";
import {
  DECK_BASE, carriageCenter, carriageSvg, tapeSvg, needleSvg, pointerSvg,
  wheelSvg, rollerDots, spokesSvg, SELECTOR_PARK, CLAMP_STROKE, ROD_STROKE,
  BAR_LIFT, recordStatic
} from "./scene.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const theme = process.argv.includes("--light") ? "light" : "dark";
const WIDTH = 1120;
const HEIGHT = 720;
const P = k.fitProjection(
  [...k.boxCorners(DECK_BASE, -3, 2), [0, 0, 58], [-220, -128, 56], [220, 128, 56]],
  WIDTH,
  HEIGHT,
  { pad: 34, azimuth: 45, elevation: 30 }
);

const R = A.recorder(P);
recordStatic(R, P);
A.settle(R, P);
R.items.sort((a, b) => a.key - b.key);
const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const groups = R.items.map((item) => `<g class="it" data-name="${item.name}" data-depth="${item.depth.toFixed(3)}"${item.hot ? ` data-hot="${esc(item.hot)}"` : ""}>${item.svg}</g>`).join("");

const still = stillState();
const svg = k.figureSvg({
  width: WIDTH,
  height: HEIGHT,
  label: "An isometric machine explains Claude Code: a carriage laps a track from prompt desk to loading dock, model cabinet, permission gate, tool bench, and result printer.",
  body: [`<g class="iso-machine">${groups}</g>`],
});

const firstBeatForStep = STEPS.map((_, step) => BEATS.findIndex((b) => b.step === step));
const readout = `${BEATS[STILL_INDEX].phase} · ${still.msgs} msgs · ctx ${still.ctx}%`;
const stepsHtml = `<div class="loop-steps" role="group" aria-label="Ten loop steps">${STEPS.map((text, i) => `<button type="button" class="loop-step" data-step="${i}"><span>${i}</span>${esc(text)}</button>`).join("")}</div>`;

function liveSource(name) {
  return readFileSync(join(HERE, name), "utf8").replace(/^\s*import[\s\S]*?;\n/gm, "").replace(/^export /gm, "");
}
const lathePath = "/home/senik/.config/opencode/skills/anatomy/kit/lathe.mjs";
const live = `
const P=${JSON.stringify(P)};
${liveSource("model.mjs")}
${liveSource("scene.mjs")}
const svgEl=document.querySelector(".iso-stage svg");
const stage=document.querySelector(".iso-stage");
const readoutEl=document.querySelector("[data-readout]");
const statusEl=document.querySelector("[data-status]");
const stepsEl=[...document.querySelectorAll(".loop-step")];
const G={
 carriage:svgEl.querySelector("#live-carriage"),
 tape:svgEl.querySelector("#live-tape"),
 bar:svgEl.querySelector("#live-bar"),
 wheel:svgEl.querySelector("#live-wheel"),
 clamp:svgEl.querySelector("#live-clamp"),
 selector:svgEl.querySelector("#live-selector"),
 needle:svgEl.querySelector("#live-needle"),
 pointer:svgEl.querySelector("#live-pointer"),
 screen:svgEl.querySelector("#live-screen"),
 cursor:svgEl.querySelector("#live-cursor"),
 roller:svgEl.querySelector("#live-roller"),
 fly:svgEl.querySelector("#live-fly"),
 winA:svgEl.querySelector("#live-win-a")
};
const rods=new Map([...svgEl.querySelectorAll('[data-tool]')].map((el)=>[Number(el.dataset.tool),el]));
const reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
let beat=STILL_INDEX,time=0,playing=!reduce,done=false,last=0,clock=0,lastRod=-1,lastSel=0,lastRank="";
const FIRST=${JSON.stringify(firstBeatForStep)};
const cache={carriage:"",tape:"",wheel:-1,needle:-1,pointer:-1,screen:null,win:-1,roller:"",fly:""};
function readoutText(st){return beatText(st)+" · "+st.msgs+" msgs · ctx "+st.ctx+"%";}
function beatText(st){return BEATS[st.beat].phase;}
function selectTool(st){return st.press ?? (BEATS[st.beat].press ? BEATS[st.beat].press.tool : null);}
function render(st){
 const carKey=[st.s.toFixed(2),st.cards,st.msgs,st.splice].join("|");
 if(cache.carriage!==carKey){G.carriage.innerHTML=carriageSvg(st,P);cache.carriage=carKey;}
 const cd=depthOf(carriageCenter(st),P);
 const items=[...svgEl.querySelectorAll(".it")];
 let rank="";
 for(const el of items){if(Number(el.dataset.depth)>cd){rank=el.dataset.name;el.parentNode.insertBefore(G.carriage.closest(".it"),el);break;}}
 if(!rank){svgEl.querySelector(".iso-machine").appendChild(G.carriage.closest(".it"));rank="end";}
 lastRank=rank;
 const tapeKey=st.msgs+"|"+st.splice;
 if(cache.tape!==tapeKey){G.tape.innerHTML=tapeSvg(st,P);cache.tape=tapeKey;}
 G.bar.setAttribute("transform",st.gate? "" : translateAlong(P,[0,0,BAR_LIFT]));
 const wa=Math.round(st.wheel*10)/10;
 if(cache.wheel!==wa){G.wheel.innerHTML=wheelSvg(st.wheel,P);cache.wheel=wa;}
 G.clamp.setAttribute("transform",st.clamp>0.001?translateAlong(P,[0,0,-CLAMP_STROKE*st.clamp]):"");
 const tool=selectTool(st);
 const selX=tool==null?SELECTOR_PARK:[166,171,176,181,186,191][tool];
 if(selX!==lastSel){G.selector.setAttribute("transform",translateAlong(P,[selX-SELECTOR_PARK,0,0]));lastSel=selX;}
 if(lastRod!==(tool??-1)){if(lastRod>=0)rods.get(lastRod).removeAttribute("transform");lastRod=tool??-1;}
 if(tool!=null&&st.rod>0.001)rods.get(tool).setAttribute("transform",translateAlong(P,[0,0,-ROD_STROKE*st.rod]));
 if(cache.needle!==st.ctx){G.needle.innerHTML=needleSvg(st,P);cache.needle=st.ctx;}
 if(cache.pointer!==st.drum){G.pointer.innerHTML=pointerSvg(st,P);cache.pointer=st.drum;}
 const win="msg "+st.msgs;
 if(cache.win!==win){G.winA.textContent=win;cache.win=win;}
 if(cache.screen!==st.screen){
  G.screen.textContent=st.screen;
  const cx=-78+(st.screen||"").length*1.62;
  G.cursor.innerHTML=lineSvg(segment([cx,104,26],[cx,104,29.2],P),{tone:"hi"});
  cache.screen=st.screen;
 }
 G.cursor.style.opacity=reduce?1:(Math.floor(clock*2)%2?1:0.12);
 const phi=st.beat*0.7+st.time*0.85;
 const rkey=phi.toFixed(2);
 if(cache.roller!==rkey){G.roller.innerHTML=rollerDots(tool===5?phi*4:phi,P);cache.roller=rkey;}
 const fa=tool===5?st.time*6:0;
 const fkey=fa.toFixed(2);
 if(G.fly&&cache.fly!==fkey){G.fly.innerHTML=spokesSvg(5,fa,P);cache.fly=fkey;}
 const text=readoutText(st);
 if(readoutEl.textContent!==text)readoutEl.textContent=text;
 statusEl.textContent="Beat "+(st.beat+1)+" of "+BEATS.length+" · step "+BEATS[st.beat].step+" · "+BEATS[st.beat].name;
 stepsEl.forEach((el)=>el.classList.toggle("on",Number(el.dataset.step)===BEATS[st.beat].step));
 stage.classList.toggle("holding",!!st.hold);
}
function tick(now){
 const dt=last?Math.min((now-last)/1000,1/20):1/60;last=now;
 if(playing&&!document.hidden){clock+=dt;time+=dt;let guard=0;while(time>=BEATS[beat].dur&&guard++<40){time-=BEATS[beat].dur;beat=(beat+1)%BEATS.length;}}
 render(stateAt(beat,time));
 requestAnimationFrame(tick);
}
function seek(n){beat=(n+BEATS.length)%BEATS.length;time=0;render(stateAt(beat,0));}
stepsEl.forEach((el)=>el.addEventListener("click",()=>{playing=!reduce;seek(FIRST[Number(el.dataset.step)] ?? 0);}));
addEventListener("keydown",(e)=>{
 if(e.key===" "){e.preventDefault();playing=!playing;}
 else if(e.key==="ArrowRight"){seek(beat+1);}
 else if(e.key==="ArrowLeft"){seek(beat-1);}
 else if(e.key==="Home"){seek(0);}
});
G.wheel.closest(".it").style.cursor="pointer";
G.wheel.closest(".it").addEventListener("click",()=>{const st=stateAt(beat,time);if(st.hold)seek(16);});
let hotText="";
svgEl.querySelectorAll("[data-hot]").forEach((el)=>{
 el.addEventListener("pointerenter",()=>{hotText=el.dataset.hot;readoutEl.textContent=hotText;});
 el.addEventListener("pointerleave",()=>{hotText="";render(stateAt(beat,time));});
});
if(reduce)render(stateAt(STILL_INDEX,0));else{render(stateAt(STILL_INDEX,0));setTimeout(()=>{playing=true;},1200);}
requestAnimationFrame(tick);
`;

const css = `<style>
.iso-stage{cursor:default}
.iso-stage.holding #live-wheel{cursor:pointer}
.scr-text{fill:#8fe6b0}
.loop-steps{display:grid;gap:6px;margin:14px 0 0}
.loop-step{display:flex;gap:10px;align-items:baseline;text-align:left;background:transparent;border:1px solid var(--anatomy-faint);color:var(--anatomy-text);padding:7px 10px;font:11px/1.5 var(--anatomy-mono);cursor:pointer}
.loop-step span{color:var(--anatomy-muted)}
.loop-step.on{border-color:var(--anatomy-hi);color:var(--anatomy-strong)}
.loop-status{margin-top:8px;color:var(--anatomy-muted);font:11px/1.5 var(--anatomy-mono)}
@media (max-width:760px){.loop-steps{grid-template-columns:1fr}}
</style>`;

const body = css + k.plateHtml({
  fig: "Fig 6",
  title: "Agent loop",
  hint: "Space pauses · arrows seek · click the handwheel to allow",
  readout,
  keys: [
    { mark: "lit", label: "Carriage canister, gate bar, clamp, selector" },
    { mark: "raised", label: "Context cards and tool steel" },
  ],
  caption: "Every Claude Code turn is a lap. The dock clamps the same full context before each call; stop_reason chooses a tool or an answer; gated tools wait at the handwheel; results print to the transcript.",
  body: `<div class="iso-stage" tabindex="0" role="group" aria-label="Claude Code agent loop">${svg}</div>${stepsHtml}<div class="loop-status" role="status" aria-live="polite" data-status></div>`,
});
const page = k.pageHtml({ title: "Agent loop", theme, body, script: kitScript() + live, width: 1080 });
const name = theme === "light" ? "agent-loop-light.html" : "agent-loop.html";
writeFileSync(join(HERE, name), page);
console.log("wrote", name, `${(page.length / 1024).toFixed(0)} KB`, `${R.items.length} items`);
const ALLOW = [
  ["dyn.carriage", "gate.posts"],
  ["dyn.carriage", "dyn.gate.bar"],
  ["gate.posts", "dyn.gate.bar"],
  ["bench.frame", "dyn.bench.rods"],
  ["printer.body", "printer.roll"],
  ["clamp.rail", "cable.permission"],
];
A.auditOrExit(R, P, { allow: ALLOW });
