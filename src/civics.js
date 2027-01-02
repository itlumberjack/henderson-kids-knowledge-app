// Keep the other activities independent of State Quest's saved map.
const civicsKey="civics-progress-v1";
const range = n=>Array.from({length:n},(_,i)=>i);
const validIndex=(n,max)=>Number.isInteger(n)&&n>=0&&n<max;
function shuffledOrder(n){
  const order=shuffle(range(n));
  if(order.every((id,i)=>id===i)) order.push(order.shift());
  return order;
}
function freshLessons(){
  return {chapter:0,marks:chapters.map(()=>0)};
}
function freshPuzzles(){
  return {index:0,rounds:bills.map(b=>({order:shuffledOrder(b.steps.length),won:false,solved:false,checked:false}))};
}
function readCivics(){
  const data={quiz:freshLessons(),puzzles:freshPuzzles()};
  try{
    const {quiz,puzzles}=JSON.parse(localStorage.getItem(civicsKey))||{};
    if(validIndex(quiz?.chapter,chapters.length)&&Array.isArray(quiz.marks)&&quiz.marks.length===chapters.length&&
       quiz.marks.every((n,i)=>validIndex(n,chapters[i].questions.length+1))) data.quiz=quiz;
    if(validIndex(puzzles?.index,bills.length)&&Array.isArray(puzzles.rounds)&&puzzles.rounds.length===bills.length&&
       puzzles.rounds.every(({order,won,checked},i)=>Array.isArray(order)&&order.length===bills[i].steps.length&&
         new Set(order).size===order.length&&order.every(n=>validIndex(n,order.length))&&typeof won==="boolean"&&typeof checked==="boolean")){
      puzzles.rounds.forEach(r=>r.solved=Boolean(r.solved||r.won));data.puzzles=puzzles;
    }
  }catch{}
  return data;
}
const progress=readCivics();
function saveCivics(){
  try{localStorage.setItem(civicsKey,JSON.stringify(progress))} catch{}
}
const mapHelp=byId("how").onclick;
const textAt=(id,value)=>{byId(id).textContent=value};
const icon=name=>'<svg class="icon" aria-hidden="true"><use href="#'+name+'"/></svg>';
const art=name=>'<svg viewBox="0 0 200 160" aria-hidden="true"><use href="#'+name+'"/></svg>';
const archives="https://www.archives.gov/founding-docs/";
const links=[
  ["Constitution",archives+"constitution-transcript"],
  ["Bill of Rights",archives+"bill-of-rights-transcript"],
  ["Amendments 11–27",archives+"amendments-11-27"],
  ["The legislative process","https://www.house.gov/the-house-explained/the-legislative-process"]
];
let activity=null, answerKey=[], questionDone=false, practice=null, picked=null, lift=null;
function meter(num,total,label){
  textAt("points",num);
  byId("goal").innerHTML="/ "+total+" <span>"+label+"</span>";
  byId("total").max=total;
  byId("total").value=num;
}
function optionRow(i,name,image,detail,active,done){
  return '<button data-unit="'+i+'" aria-pressed="'+active+'">'+art(image)+'<span>'+name+'<small>'+detail+'</small></span>'+(done?icon("tick"):"")+'</button>';
}
function chapterMenu(){
  const {marks,chapter}=progress.quiz;
  byId("chapters").innerHTML=chapters.map((ch,i)=>optionRow(i,ch.name,ch.art,marks[i]+" of "+ch.questions.length+" correct",i===chapter,marks[i]===ch.questions.length)).join("");
  meter(marks.reduce((a,b)=>a+b,0),chapters.reduce((s,c)=>s+c.questions.length,0),"correct");
}
function currentQuestion(){
  const {chapter,marks}=progress.quiz;
  return chapters[chapter].questions[practice??marks[chapter]];
}
function renderQuiz(){
  const {chapter,marks}=progress.quiz, unit=chapters[chapter];
  const n=practice??marks[chapter], item=currentQuestion();
  chapterMenu();
  questionDone=false;
  byId("artwork").setAttribute("href","#"+unit.art);
  textAt("unitName",unit.name);
  byId("choices").innerHTML="";
  byId("response").className="";
  textAt("response","");
  byId("advance").hidden=true;
  if(!item){
    const finished=marks.every((v,i)=>v===chapters[i].questions.length);
    textAt("qNumber","Chapter complete");
    textAt("prompt",finished?"You finished all four chapters!":"You finished this chapter!");
    textAt("response",finished?"You answered every question. Play a chapter again or try making a law.":"You got every question right. Pick another chapter or practice these questions again.");
    byId("choices").innerHTML='<button id="review" class="secondary">Practice this chapter</button>';
    byId("review").onclick=()=>{practice=0;renderQuiz()};
    byId("advance").hidden=false;
    textAt("advance",finished?"Play Bill to law":"Next chapter");
    byId("advance").onclick=()=>{
      if(finished) location.hash="bill-to-law";
      else openChapter(marks.findIndex((v,i)=>v<chapters[i].questions.length));
    };
    return;
  }
  textAt("qNumber",(practice===null?"Question ":"Practice ")+(n+1)+" of "+unit.questions.length);
  textAt("prompt",item[0]);
  answerKey=shuffle([1,2,3]);
  byId("choices").innerHTML=answerKey.map((k,i)=>'<button class="answer" data-choice="'+i+'"><b>'+"ABC"[i]+'</b><span>'+item[k]+'</span></button>').join("");
}
function answer(i){
  if(questionDone||!validIndex(i,3))return;
  const {marks,chapter}=progress.quiz, item=currentQuestion();
  if(!item) return;
  const btn=byId("choices").querySelector('[data-choice="'+i+'"]');
  const correct=answerKey[i]===1;
  btn.classList.add(correct?"right":"wrong");
  btn.querySelector("b").textContent=correct?"✓":"×";
  btn.disabled=true;
  byId("response").className=correct?"good":"clue";
  textAt("response",(correct?"You got it! ":"Try again. ")+item[4]);
  if(!correct) return;
  questionDone=true;
  byId("choices").querySelectorAll("button").forEach(b=>b.disabled=true);
  if(practice===null) marks[chapter]++;
  saveCivics();
  chapterMenu();
  const nextIndex=practice===null?marks[chapter]:practice+1;
  byId("advance").hidden=false;
  textAt("advance",nextIndex===chapters[chapter].questions.length?"Finish chapter":"Next question");
  byId("advance").onclick=()=>{
    if(practice!==null)practice=nextIndex;
    renderQuiz();
    byId("prompt").focus({preventScroll:true});
    revealTop();
  };
  byId("advance").focus({preventScroll:true});
  if(byId("advance").getBoundingClientRect().bottom>window.innerHeight) byId("advance").scrollIntoView({block:"nearest"});
}
function revealTop(){
  if(byId("activityTitle").getBoundingClientRect().top<0) window.scrollTo(0,0);
}
function openChapter(i){
  practice=null;
  progress.quiz.chapter=i;
  saveCivics();
  renderQuiz();
  revealTop();
}
byId("choices").onclick=e=>{
  const el=e.target.closest("[data-choice]");
  if(el)answer(Number(el.dataset.choice));
};
byId("chapters").onclick=e=>{
  const el=e.target.closest("[data-unit]");
  if(el)openChapter(Number(el.dataset.unit));
};
byId("studyLink").onclick=byId("guide").onclick=()=>location.hash="study";
// Each scenario has a fixed, explicit sequence. A move inserts the card at
// its new position, shifting all cards in between by one place.
const puzzle=()=>bills[progress.puzzles.index];
const round=()=>progress.puzzles.rounds[progress.puzzles.index];
function aligned(order){return order.filter((id,i)=>id===i).length}
function result(message="",style=""){
  textAt("result",message);
  byId("result").className=style;
}
function orderRows(){
  const {order,won,checked}=round();
  byId("steps").innerHTML=order.map((id,i)=>{
    const title=puzzle().steps[id][0];
    const status=checked||won?(id===i?"right":"wrong"):"";
    const label=status==="right"?"Correct. ":status?"Move this step. ":"";
    const controls=won?"":'<div class="move">'+[-1,1].map(move=>'<button data-move="'+move+'" aria-label="Move step '+(i+1)+(move<0?' up':' down')+'" '+(validIndex(i+move,order.length)?"":"disabled")+'><svg viewBox="0 0 24 24" class="icon"><path d="'+(move<0?"M5 15l7-7 7 7":"M5 9l7 7 7-7")+'"/></svg></button>').join("")+'</div>';
    return '<li data-pos="'+i+'" class="'+status+(picked===i?" picked":"")+'"><span class="position">'+(i+1)+'</span><button class="step" aria-pressed="'+(picked===i)+'" aria-label="'+label+'Step '+(i+1)+'. '+title+'" '+(won?"disabled":"")+'><i></i><span>'+title+'</span>'+(status?icon(status==="right"?"tick":"close"):"")+'</button>'+controls+'</li>';
  }).join("");
}
function renderBill(){
  picked=null;
  const {index,rounds}=progress.puzzles, r=round(), b=puzzle();
  textAt("caseName",b.name);
  textAt("scenario",b.story);
  byId("cases").innerHTML=bills.map((bill,i)=>optionRow(i,bill.name,bill.art,bill.route,index===i,rounds[i].solved)).join("");
  meter(rounds.filter(r=>r.solved).length,bills.length,"solved");
  orderRows();
  const completed=rounds.every(r=>r.solved);
  byId("giveClue").hidden=r.won;
  textAt("check",r.won?(completed?"Play this one again":"Next challenge"):"Check order");
  if(r.won) result((completed?"All three solved! ":"You made a law! ")+b.finish,"good");
  else if(r.checked) showScore();
  else result();
}
function moveStep(from,to,focus){
  const r=round(), order=r.order;
  if(r.won||!validIndex(from,order.length)||!validIndex(to,order.length))return;
  picked=null;
  if(from!==to){
    order.splice(to,0,order.splice(from,1)[0]);
    r.checked=false;
    saveCivics();
  }
  orderRows();
  result();
  if(focus){
    const row=byId("steps").children[to];
    (row.querySelector(focus+":enabled")||row.querySelector(".step")).focus({preventScroll:true});
  }
}
function showScore(){
  const order=round().order;
  result(aligned(order)+" of "+order.length+" in the right spot. Aim for a check mark beside every step.","clue");
}
function openPuzzle(index){
  progress.puzzles.index=index;
  saveCivics();
  renderBill();
  revealTop();
}
function scramble(){
  const r=round();
  const old=r.order.join();
  r.order=shuffledOrder(r.order.length);
  if(r.order.join()===old) [r.order[0],r.order[1],r.order[2]]=[r.order[2],r.order[0],r.order[1]];
  if(aligned(r.order)===r.order.length) r.order.reverse();
  r.checked=false;
  saveCivics();
  renderBill();
}
byId("scramble").onclick=()=>{
  if(round().won) {round().won=false}
  scramble();
};
byId("check").onclick=()=>{
  const r=round();
  if(r.won){
    const next=progress.puzzles.rounds.findIndex(x=>!x.solved);
    if(next<0){r.won=false;scramble();revealTop()}
    else openPuzzle(next);
    return;
  }
  r.checked=true;
  r.won=aligned(r.order)===r.order.length;
  if(r.won) r.solved=true;
  saveCivics();
  renderBill();
};
byId("giveClue").onclick=()=>{
  const i=round().order.findIndex((value,i)=>value!==i);
  result(i<0?"Looks good! Check your order.":"Step "+(i+1)+" • "+puzzle().steps[i][1],"clue");
};
byId("cases").onclick=e=>{
  const el=e.target.closest("[data-unit]");
  if(el)openPuzzle(Number(el.dataset.unit));
};
const steps=byId("steps");
let stopClick=false;
steps.onclick=e=>{
  if(stopClick&&e.detail) return;
  const button=e.target.closest("button");
  if(!button||round().won)return;
  const i=Number(button.closest("li").dataset.pos);
  if(button.dataset.move){
    moveStep(i,i+Number(button.dataset.move),'[data-move="'+button.dataset.move+'"]');
  }else if(picked!==null){
    moveStep(picked,i,".step");
  }else{
    picked=i;
    button.closest("li").classList.add("picked");
    button.setAttribute("aria-pressed","true");
    result("Tap the position where step "+(i+1)+" should go. Tap it again to cancel.","clue");
  }
};
steps.onpointerdown=e=>{
  const button=e.target.closest(".step");
  if(!button||round().won||!e.isPrimary||e.button!==0)return;
  stopClick=false;
  button.setPointerCapture(e.pointerId);
  const row=button.closest("li");
  lift={id:e.pointerId,row,from:Number(row.dataset.pos),start:e.clientY,dragging:false};
};
steps.onpointermove=e=>{
  if(!lift||lift.id!==e.pointerId)return;
  const delta=e.clientY-lift.start;
  if(!lift.dragging && Math.abs(delta)<6)return;
  if(!lift.dragging){
    lift.dragging=true;
    lift.centers=Array.from(steps.children,el=>{
      const box=el.getBoundingClientRect();
      return box.top+box.height/2;
    });
    lift.row.classList.add("raised");
  }
  lift.row.style.transform="translateY("+delta+"px)";
  const d=i=>Math.abs(lift.centers[i]-e.clientY);
  lift.to=lift.centers.reduce((best,_,i)=>d(i)<d(best)?i:best,0);
  Array.from(steps.children).forEach((el,i)=>el.classList.toggle("destination",lift.to===i&&i!==lift.from));
};
function release(e){
  if(!lift||e.pointerId!==lift.id)return;
  const action=lift;
  lift=null;
  if(!action.dragging)return;
  stopClick=true;
  setTimeout(()=>stopClick=false,250);
  if(e.type==="pointerup") moveStep(action.from,action.to);
  else orderRows();
}
steps.onpointerup=steps.onpointercancel=steps.onlostpointercapture=release;
byId("routes").onclick=()=>modal("How laws work",`
<p><b>A bill is a proposed law.</b> Most bills can start in either chamber. Bills for raising revenue must start in the House.</p>
<p><b>Committees</b> are smaller groups of lawmakers who study bills. Some bills stop here. Our puzzles show examples that move forward and skip some details.</p>
<p><b>One version.</b> The House and Senate have to pass exactly the same text. If they disagree, they can trade changes or work out a compromise.</p>
<p><b>At the President’s desk</b> a signature makes the bill law. A veto sends it back with objections. Two-thirds of those voting in each chamber can override a veto when enough members are present.</p>
<p><b>What if the President does nothing?</b> After ten days, not counting Sundays, the bill becomes law without a signature unless Congress adjourns in a way that prevents its return. Then it fails. That’s called a pocket veto.</p>`);
byId("startAgain").onclick=()=>{
  if(activity==="branches")return resetBranches();
  if(activity==="study"||activity==="capitals")return resetLearning();
  const isQuiz=activity==="constitution";
  modal("Start over?",'<p>This will reset '+(isQuiz?"all four Constitution chapters":"all three bill challenges")+'. Your other activities will stay saved.</p><button class="gold" id="resetActivity">Start over</button>');
  byId("resetActivity").onclick=()=>{
    if(isQuiz){progress.quiz=freshLessons();practice=null;renderQuiz()}
    else {progress.puzzles=freshPuzzles();renderBill()}
    saveCivics();
    dialog.close();
  };
};
const activityInfo={
  course:["My learning path","",null,()=>levelsHelp()],
  presidents:["U.S. Presidents","Meet the leaders in order or look up a name.","presidentRoom",
    ()=>modal("Meet the presidents","<p>Pick a name or number, or use Next to explore in order. Read each clue and try to remember the name. Play Presidents Cup for six challenges.</p><p>Choose Games for a two-player race.</p>")],
  games:["Game Room","","gameRoom",
    ()=>modal("How to race","<p>Choose Solo or 2 players and pick a race. Answer six questions. A first try earns two points. A retry earns one. Each point moves your car forward.</p><p>In Solo, earn all 12 points to collect a trophy. In 2 players, take turns on one device. Red goes first. Each player gets three turns. The higher score wins.</p><p>After the race you can practice missed questions. Leaving the race ends the round. Solo best scores stay in this browser.</p>")],
  map:["U.S. Map Challenge","",null,mapHelp],
  constitution:["The U.S. Constitution","Pick an answer and find out why it matters.","lesson",
    ()=>modal("How to play","<p>Choose a chapter and answer five questions. If you miss one, use the explanation to try again. The study guide has interactive cards and practice questions.</p><p>Correct answers are saved in this browser. Practice a completed chapter as often as you like.</p>")],
  "bill-to-law":["How a bill becomes a law","Drag the steps into order, or tap a step and then its new spot.","puzzle",
    ()=>modal("How to play","<p>Put the seven cards in order from the earliest event to the last. Drag a card, tap it and then its new spot, or use the up and down buttons.</p><p>Check your order to see which steps are correct. A hint explains the first step that needs to move. Each story follows one possible path through Congress.</p>")],
  branches:["Three Branches Challenge","Drag each letter to the right building, or tap the branch that can do the job.","branchGame",branchHelp],
  study:["Constitution study guide","Flip a card to learn the idea, then test yourself.","studyRoom",
    ()=>modal("How to study","<p>Choose a set or jump to a topic. Think of the answer before you flip the card. Tap Test yourself to try an example.</p><p>If you miss a question, try again for credit. Answer it correctly on your first try in a later round to clear it from Review.</p><p>Study scores are separate from the Constitution quiz.</p>")],
  capitals:["State Capitals Challenge","","capitalGame",
    ()=>modal("How to play","<p>A capital is where a state’s government is based. In Quiz, the gold shape shows the state. Pick its capital city. A hint gives you the first two letters.</p><p>Explore lets you tap the map. Use State list to find tiny states. In Review, get a missed or hinted answer right on your first try without help to clear it.</p>")]
};
function route(){
  if(dialog.open)dialog.close();
  cancelLetter();
  const key=location.hash.slice(1);
  activity=["presidents-cup","park-race","civic-race"].includes(key)?"games":Object.hasOwn(activityInfo,key)?key:"course";
  const [title,instruction,panel,help]=activityInfo[activity];
  byId("mapGame").hidden=byId("journal").hidden=activity!=="map";
  byId("civics").hidden=activity==="map"||activity==="course";
  byId("learning").hidden=activity!=="course";
  byId("pathLink").setAttribute("aria-current",activity==="course"?"page":"false");
  byId("browseActivities").open=false;
  byId("how").hidden=activity==="course";
  if(activity==="course"){openedUnit=null;showOverview()}
  byId("studyLink").hidden=activity!=="constitution";
  byId("gameLink").setAttribute("aria-current",activity==="games"?"page":"false");
  byId("startAgain").hidden=["games","presidents"].includes(activity);
  const navKey=activity;
  document.querySelectorAll(".activities a").forEach(a=>a.setAttribute("aria-current",a.hash==="#"+navKey?"page":"false"));
  document.title="State Quest • "+title;
  byId("how").onclick=help;
  for(const [,,name] of Object.values(activityInfo)) if(name)byId(name).hidden=name!==panel;
  if(panel){
    textAt("activityTitle",title);
    textAt("instruction",instruction);
    let sources=links.slice(0,3);
    switch(activity){
      case "presidents":sources=presidentLinks;showLeader(leaderIndex);break;
      case "games":
        sources=rallyLinks;
        if(key==="presidents-cup"){players=1;lobby();startRace(0,presidents[leaderIndex])}
        else if(key==="park-race"||key==="civic-race"){players=1;lobby();startRace(key==="park-race"?1:2)}
        else lobby();
        break;
      case "branches":
        sources=[["Branches of government","https://www.usa.gov/branches-of-government"],links[0]];
        refreshMail(); break;
      case "constitution":practice=null;renderQuiz();break;
      case "bill-to-law":sources=[links[0],links[3]];renderBill();break;
      case "study":openDeck(sectionFor(cardTracker.data.last),cardTracker.data.last);break;
      case "capitals":
        sources=[["U.S. states and capitals","https://www.50states.com/tools/thelist.htm"]];
        startCities("quiz",cityTracker.data.last);break;
    }
    document.querySelector(".references").innerHTML="Explore the sources • "+sources.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>').join(" · ");
  }
  window.scrollTo(0,0);
}
window.addEventListener("hashchange",route);
