const byId = id => document.getElementById(id);
const atlas = byId("atlas"), world = byId("world"), bank = byId("bank");
const ids = Object.keys(shapes);
const first = ["CA","TX","FL","NY","AL","CO"];
const colors = ["#4489ec","#fa785e","#36b58a","#9669df","#f5a72b","#22afcb"];
const greens = ["#9bdc89","#bce88a","#86d59d","#aee590","#92dcaf"];
const groups = ["AK WA NV MT NM SD MN KS AR KY MS SC NY ME NH MD RI","HI OR UT WY ND OK MO WI IN TN FL PA VT DE","CA ID CO NE LA OH GA VA CT","AZ TX IA MI WV MA NJ","IL AL NC"];
const extraFacts = [
  ["Did you know?",byId("fact").textContent],
  ["One country, 13 stripes","Count the stripes on the U.S. flag. The seven red stripes and six white ones stand for the original 13 states."],
  ["Two new stars","Alaska and Hawaii both became states in 1959. The 50-star flag first flew officially on July 4, 1960."],
  ["Before the states","Long before the United States existed, hundreds of Native nations lived across these lands. Many still govern their own communities today."],
  ["A capital on the move","New York City and Philadelphia both served as the nation’s capital before the government moved to Washington, D.C., in 1800."]
];
const saveKey = "stateQuest-v1";
function shuffle(list){
  const out = [...list];
  for(let i=out.length-1; i>0; i--){
    const j = Math.floor(Math.random()*(i+1));
    [out[i],out[j]] = [out[j],out[i]];
  }
  return out;
}
function newRound(){
  return {done:[], queue:[...first,...shuffle(ids.filter(id=>!first.includes(id)))]};
}
function loadRound(){
  try {
    const game = JSON.parse(localStorage.getItem(saveKey));
    if(Array.isArray(game?.done) && Array.isArray(game.queue)){
      const all = game.done.concat(game.queue);
      if(all.length===50 && new Set(all).size===50 && all.every(id=>ids.includes(id))) return game;
    }
  } catch {}
  return newRound();
}
let game = loadRound(), selected = null, lastFact = 0, timer, drag, pan, hovered, clueFor;
function save(){
  try {localStorage.setItem(saveKey,JSON.stringify(game))} catch {}
}
function pathFor(id){return byId("state-"+id)}
function drawMap(){
  byId("land").innerHTML=ids.map(id=>{
    const color = greens[groups.findIndex(x=>x.split(" ").includes(id))];
    return '<path tabindex="0" role="button" data-state="'+id+'" id="state-'+id+'" style="--color:'+color+'" d="'+shapes[id].path+'"/>';
  }).join("");
}
function stamp(){
  byId("count").textContent = game.done.length;
  document.querySelector("progress").value=game.done.length;
  for(const id of ids){
    const done = game.done.includes(id), path = pathFor(id);
    path.classList.toggle("placed",done);
    path.setAttribute("aria-label",done?shapes[id].name+" history":shapes[id].name+" map area");
  }
  byId("labels").innerHTML = game.done.map(id=>{
    const [x,y]=shapes[id].label;
    const size = ["RI","DE","NH","VT","CT","NJ","MD","MA"].includes(id)?9: id==="HI"?12:17;
    return '<text style="font-size:'+size+'px" x="'+x+'" y="'+y+'">'+id+'</text>';
  }).join("");
}
function renderBank(){
  const won = !game.queue.length;
  byId("mix").disabled=game.queue.length<2;
  byId("hint").querySelector("span").textContent=won?"Play again":"Get a hint";
  if(won){
    bank.innerHTML='<div class="win"><svg><use href="#star"/></svg><h2>All 50 states!</h2><p>You filled the map and unlocked every story in your journal.</p></div>';
    return;
  }
  bank.innerHTML = game.queue.slice(0,6).map((id,i)=>{
    const s = shapes[id];
    return '<button class="tile" data-card="'+id+'" aria-pressed="false"><svg aria-hidden="true" viewBox="'+s.box+'"><path d="'+s.path+'" fill="'+colors[i]+'"/></svg>'+s.name+'</button>';
  }).join("");
}
function story(title,body){
  byId("topic").textContent=title;
  byId("fact").textContent=body;
}
function stateTitle(id){
  const s=stories[id];
  return shapes[id].name+" · "+s.year+(s.order<=13?" · Original 13":" · State #"+s.order);
}
function tell(id){
  lastFact=extraFacts.length+game.done.indexOf(id);
  story(stateTitle(id),stories[id].fact);
}
byId("next").onclick=()=>{
  lastFact=(lastFact+1)%(extraFacts.length+game.done.length);
  if(lastFact<extraFacts.length) story(...extraFacts[lastFact]);
  else tell(game.done[lastFact-extraFacts.length]);
};
function message(text="",type="",ms=3500){
  const el=byId("message");
  clearTimeout(timer);
  el.textContent=text;
  el.className=type;
  el.hidden=!text;
  if(ms) timer=setTimeout(()=>el.hidden=true,ms);
}
function choose(id){
  selected=id;
  if(clueFor!==id) clueFor=null;
  document.querySelectorAll("[data-card]").forEach(el=>el.setAttribute("aria-pressed",el.dataset.card===id));
  document.querySelectorAll(".reveal").forEach(el=>el.classList.remove("reveal"));
  message();
}
function over(id){
  if(hovered) pathFor(hovered).classList.remove("hover");
  hovered=id;
  if(id) pathFor(id).classList.add("hover");
}
function play(target){
  if(!target) return;
  if(!selected){
    if(game.done.includes(target)) tell(target);
    else message("Pick a name from the state bank first.");
    return;
  }
  if(target!==selected){
    const el=pathFor(target);
    el.classList.add("miss");
    setTimeout(()=>el.classList.remove("miss"),550);
    message("Try again! Look for the shape of "+shapes[selected].name+".","try",2400);
    return;
  }
  game.queue.splice(game.queue.indexOf(target),1);
  game.done.push(target);
  save();
  choose(null);
  stamp();
  renderBank();
  tell(target);
  fit();
  message(game.done.length===50?"You placed all 50 states!":"That’s right! "+shapes[target].name+" · "+stories[target].year,"ok",2300);
}
function targetAt(x,y){
  const hit=document.elementFromPoint(x,y);
  if(!atlas.contains(hit)) return null;
  // Treat the ocean gaps between the Hawaiian islands as one target.
  const c=world.getScreenCTM().inverse();
  const p=new DOMPoint(x,y).matrixTransform(c);
  if(p.x>=215&&p.x<=344&&p.y>524&&p.y<615) return "HI";
  if(p.x>=-9&&p.x<=201&&p.y>462&&p.y<607) return "AK";
  return hit.dataset.state;
}
bank.addEventListener("pointerdown",e=>{
  const button=e.target.closest("[data-card]");
  if(!button||!e.isPrimary||e.button!==0) return;
  button.setPointerCapture(e.pointerId);
  drag={button,id:button.dataset.card,x:e.clientX,y:e.clientY,pointer:e.pointerId};
});
bank.addEventListener("pointermove",e=>{
  if(!drag||e.pointerId!==drag.pointer) return;
  if(!drag.ghost){
    if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6) return;
    const reveal=pathFor(drag.id).classList.contains("reveal");
    choose(drag.id);
    if(reveal) pathFor(drag.id).classList.add("reveal");
    const ghost=drag.button.cloneNode(true);
    ghost.classList.add("ghost");
    ghost.removeAttribute("data-card");
    ghost.setAttribute("aria-hidden","true");
    document.body.append(ghost);
    drag.ghost=ghost;
  }
  drag.ghost.style.left=e.clientX+"px";
  drag.ghost.style.top=e.clientY+"px";
  over(targetAt(e.clientX,e.clientY));
});
let skipClick=0;
function endDrag(e){
  if(!drag || drag.pointer!==e.pointerId) return;
  const moved=!!drag.ghost;
  drag.ghost?.remove();
  drag=null;
  over(null);
  if(moved && e.type==="pointerup"){
    skipClick=performance.now()+350;
    play(targetAt(e.clientX,e.clientY));
  }
}
for(const name of ["pointerup","pointercancel","lostpointercapture"]) bank.addEventListener(name,endDrag);
bank.onclick=e=>{
  const button=e.target.closest("[data-card]");
  if(!button||(e.detail && performance.now()<skipClick)) return;
  const id=button.dataset.card;
  choose(selected===id?null:id);
  if(selected && e.detail===0) pathFor(ids[0]).focus();
  if(selected) message("Find "+shapes[selected].name+" on the map.","",2000);
};
atlas.addEventListener("pointermove",e=>{
  if(pan){
    if(pan.id!==e.pointerId) return;
    const unit=1086/atlas.getBoundingClientRect().width;
    const dx=e.clientX-pan.x, dy=e.clientY-pan.y;
    if(Math.hypot(dx,dy)>5) pan.moved=true;
    if(pan.moved){view.x=pan.tx+dx*unit;view.y=pan.ty+dy*unit;applyView()}
  } else if(e.pointerType==="mouse") over(targetAt(e.clientX,e.clientY));
});
atlas.onpointerleave=()=>over(null);
atlas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0) return;
  pan={x:e.clientX,y:e.clientY,id:e.pointerId,tx:view.x,ty:view.y};
  atlas.setPointerCapture(e.pointerId);
};
atlas.onpointerup=e=>{
  if(!pan || e.pointerId!==pan.id) return;
  const moved=pan.moved;
  pan=null;
  over(null);
  if(!moved) play(targetAt(e.clientX,e.clientY));
};
atlas.onpointercancel=atlas.onlostpointercapture=()=>pan=null;
atlas.onkeydown=e=>{
  if([" ","Enter"].includes(e.key)&&e.target.dataset.state){
    e.preventDefault();
    play(e.target.dataset.state);
    if(!selected) (bank.querySelector("button")||byId("hint")).focus();
  }
};
atlas.addEventListener("focusin",e=>{
  if(view.z>1 && e.target.matches(":focus-visible") && e.target.dataset.state) zoom(view.z,...shapes[e.target.dataset.state].label);
});
const view={z:1,x:0,y:0};
function applyView(){
  const z=view.z;
  view.x=Math.max(1028*(1-z),Math.min(58*(z-1),view.x));
  view.y=Math.max(648*(1-z),Math.min(34*(z-1),view.y));
  world.setAttribute("transform","translate("+view.x+" "+view.y+") scale("+z+")");
  atlas.classList.toggle("magnified",z>1);
  byId("minus").disabled=byId("fit").disabled=z===1;
  byId("plus").disabled=z>=6;
}
function zoom(z,x=(485-view.x)/view.z,y=(307-view.y)/view.z){
  view.z=Math.max(1,Math.min(6,z));
  view.x=485-x*view.z;
  view.y=307-y*view.z;
  applyView();
}
function fit(){zoom(1)}
byId("plus").onclick=()=>zoom(view.z*1.65);
byId("minus").onclick=()=>zoom(view.z<1.7?1:view.z/1.65);
byId("fit").onclick=fit;
byId("mix").onclick=()=>{
  choose(null);
  let next=shuffle(game.queue);
  if(next[0]===game.queue[0]) next.push(next.shift());
  game.queue=next;
  renderBank();
  save();
  fit();
};
byId("hint").onclick=()=>{
  if(!game.queue.length) return resetGame();
  const id=selected||game.queue[0];
  const again=clueFor===id;
  choose(id);
  clueFor=id;
  if(again){
    pathFor(id).classList.add("reveal");
    const small=shapes[id].box.split(" ").slice(2).some(n=>Number(n)<42);
    if(small) zoom(4,...shapes[id].label);
    else fit();
    message("Place "+shapes[id].name+" on the gold shape.","",4000);
  } else {
    fit();
    message(shapes[id].name+" • "+stories[id].clue+" Tap Hint again to see it.","",8500);
  }
};
const dialog=document.querySelector("dialog");
function modal(title,html){
  byId("title").textContent=title;
  byId("content").innerHTML=html;
  dialog.showModal();
  dialog.scrollTop=0;
}
byId("closeModal").onclick=()=>dialog.close();
byId("how").onclick=()=>modal("How to play",`
<p><b>1. Pick a name.</b> Drag a card to the matching state, or tap a card and then tap the map. With a keyboard, use Tab and Enter.</p>
<p><b>2. Explore the map.</b> Zoom in with + and drag the map to move around. Alaska and Hawaii appear at the bottom left. Try as many times as you like!</p>
<p><b>3. Need help?</b> Get a hint for a clue. Tap it again to highlight the state. Shuffle to see different cards.</p>
<p><b>4. Collect stories.</b> A correct match turns blue. Tap a blue state to read its story, or visit your history journal. Progress saves in this browser when local storage is available.</p>`);
byId("journal").onclick=()=>{
  const rows=historyRows.filter(([id])=>game.done.includes(id));
  modal("History journal",'<p><b>'+rows.length+' of 50 stories unlocked</b></p><p>The first 13 dates show when each state approved the Constitution. Later dates show when each state joined the Union.</p>'+
    (rows.length?rows.map(([id,year,,fact])=>'<details><summary>'+year+' · '+shapes[id].name+'</summary><p>'+fact+'</p></details>').join(""):'<p>Place a state to add its story here.</p>'));
};
function resetGame(){
  game=newRound();
  choose(null);
  save();
  stamp();
  renderBank();
  fit();
  lastFact=0;
  story(...extraFacts[0]);
}
byId("reset").onclick=()=>{
  modal("Start over?",'<p>This clears your map and journal on this device. You can unlock all 50 stories again.</p><button class="gold" id="confirm">Start over</button>');
  byId("confirm").onclick=()=>{dialog.close();resetGame()};
};
drawMap();
stamp();
renderBank();
fit();
if(game.done.length) tell(game.done.at(-1));
