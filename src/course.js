let openedUnit=null;
const allSkills=range(skills.length);
const coursePercent=()=>percent(allSkills);
function levelBadge(n){
  return '<span class="skillLevel lv'+n+'"><i></i>'+levelNames[n]+'</span>';
}
function levelsHelp(){
  modal("How levels work",'<p><b>Not started</b> means you haven’t tried the skill yet. Try five practice questions. Each answer counts once.</p><p><b>Attempted</b> means you’ve tried it. Get 3 out of 5 to reach <b>Familiar</b>. Get 4 or 5 to reach <b>Proficient</b>.</p><p><b>Mastered</b> means you were already Proficient and got every question for that skill right on a unit test or course challenge.</p><p>A perfect result for a skill on a mixed test can also take you to Familiar or from Familiar to Proficient. Missing every question for a skill, getting one of two on a Mastered skill, or scoring below 3 in practice can lower a level.</p><p>Only Proficient and Mastered skills count toward your percentage. Earlier activities can give you a head start up to Familiar. Your progress stays in this browser.</p>');
}
byId("levelsHelp").onclick=levelsHelp;
function actionTitle({kind,index}){
  return kind==="practice"?skills[index][0]:kind==="unit"?units[index][0]+" test":"Course challenge";
}
function actionLabel(item){
  if(item===course.active)return "Resume";
  if(item.kind==="unit")return "Start unit test";
  if(item.kind==="challenge")return "Start challenge";
  return course.levels[item.index]?"Keep practicing":"Start practice";
}
function showOverview(){
  if(course.active)gradeCheck();
  syncActivities();
  byId("lastResults").hidden=!course.last;
  byId("overview").hidden=false;
  byId("assessment").hidden=byId("report").hidden=true;
  const step=recommendation(), {kind,index}=step;
  const unit=kind==="challenge"?null:kind==="unit"?index:unitOf(index);
  const intro=course.active?"Pick up where you left off":kind==="challenge"?"All skills mastered!":"Up next";
  textAt("upLabel",intro+(unit===null?"":" · Unit "+(unit+1)));
  textAt("upTitle",actionTitle(step));
  textAt("upNote",course.active?step.answers.length+" of "+step.items.length+" questions answered.":kind==="practice"?skills[index][1]:kind==="unit"?"Try six mixed questions to earn Mastered in each skill.":"Keep your skills sharp with 12 mixed questions.");
  textAt("continueCourse",actionLabel(step));
  const count=readyCount(allSkills), pct=coursePercent();
  byId("masteryRing").style.setProperty("--pct",pct+"%");
  byId("masteryRing").innerHTML="<span>"+pct+"%</span>";
  byId("masteryDetail").innerHTML="<b>"+count+" of 12 skills</b>Proficient or Mastered";
  byId("levelCounts").innerHTML=range(5).reverse().map(n=>'<div>'+levelBadge(n)+'<b>'+course.levels.filter(v=>v===n).length+'</b></div>').join("");
  if(openedUnit===null)openedUnit=unit??0;
  listUnits();
}
function listUnits(){
  byId("courseUnits").innerHTML=units.map(([name,pic],i)=>{
    const group=unitSkills(i), pct=percent(group), open=openedUnit===i;
    const header='<button class="unitTop" data-toggle="'+i+'" aria-expanded="'+open+'" aria-controls="unitBody'+i+'"><span class="unitArt">'+(i?art(pic):icon(pic))+'</span><span class="unitLabel"><small>Unit '+(i+1)+'</small>'+name+'</span><span class="unitMeter">'+pct+'%<progress aria-label="Unit '+(i+1)+' mastery" max="3" value="'+readyCount(group)+'"></progress></span><svg class="icon fold" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></button>';
    const rows=group.map(s=>{
      const misses=course.review[s].length;
      return '<div class="skillRow"><span class="skillName">'+skills[s][0]+(misses?'<small>'+misses+' to review</small>':'')+'</span>'+levelBadge(course.levels[s])+'<button class="learnBtn" data-learn="'+s+'" aria-label="Learn '+skills[s][0]+'">Learn</button><button class="secondary" data-practice="'+s+'" aria-label="'+(misses?"Review ":"Practice ")+skills[s][0]+'">'+(misses?"Review":"Practice")+'</button></div>';
    }).join("");
    return '<section class="sheet unit"><h2>'+header+'</h2><div id="unitBody'+i+'" '+(open?"":"hidden")+'>'+rows+'<div class="unitBottom"><span><b>Unit test</b> · 6 questions</span><button data-test="'+i+'" aria-label="Take unit '+(i+1)+' test">Take test</button></div></div></section>';
  }).join("");
}
function learnSkill(s){
  const [name,note,link,label]=skills[s];
  const examples=pools[s].map(q=>'<li><b>'+q.options[q.right]+'</b><br>'+q.note+'</li>').join("");
  modal(name,'<p>'+note+'</p><div class="lessonLinks"><button class="secondary" id="studyActivity">Open '+label+'</button><button id="skillStart" class="gold">Practice</button></div><h3>Study notes</h3><ul class="studyNotes">'+examples+'</ul>');
  byId("studyActivity").onclick=()=>{
    dialog.close();
    if(s>=9)leaderIndex=[0,15,30][s-9];
    if(s===4||s===5)cardTracker.remember(s===4?8:18);
    location.hash=s===2?"park-race":s===6?"civic-race":link;
  };
  byId("skillStart").onclick=()=>{dialog.close();requestCheck("practice",s)};
}
byId("courseUnits").onclick=e=>{
  const b=e.target.closest("button");
  if(!b)return;
  const {toggle,learn,practice,test}=b.dataset;
  if(toggle!==undefined){
    const u=Number(toggle);
    openedUnit=openedUnit===u?-1:u;
    listUnits();
    const title=byId("courseUnits").querySelector('[data-toggle="'+u+'"]');
    title.focus({preventScroll:true});
    title.scrollIntoView({block:"nearest"});
  }else if(learn!==undefined)learnSkill(Number(learn));
  else if(practice!==undefined)requestCheck("practice",Number(practice));
  else if(test!==undefined)requestCheck("unit",Number(test));
};
function requestCheck(kind,index){
  const active=course.active;
  if(active&&active.kind===kind&&active.index===index)return showCheck();
  if(active){
    modal("Switch activities?",'<p>You have a saved round for <b>'+actionTitle(active)+'</b>. Starting a different round will replace those unfinished answers. Completed scores stay saved.</p><div class="lessonLinks"><button class="secondary" id="replaceRound">Start new round</button><button class="gold" id="keepRound">Resume</button></div>');
    byId("keepRound").onclick=()=>{dialog.close();showCheck()};
    byId("replaceRound").onclick=()=>{dialog.close();newCheck(kind,index);showCheck()};
    return;
  }
  newCheck(kind,index);
  showCheck();
}
function doNext(){
  const {kind,index}=recommendation();
  requestCheck(kind,index);
}
byId("continueCourse").onclick=byId("afterCheck").onclick=doNext;
byId("challenge").onclick=()=>requestCheck("challenge",0);
byId("pauseCheck").onclick=byId("toPath").onclick=()=>{
  openedUnit=null;
  showOverview();
  byId("continueCourse").focus({preventScroll:true});
  window.scrollTo(0,0);
};
function showCheck(){
  byId("overview").hidden=byId("report").hidden=true;
  byId("assessment").hidden=false;
  renderCheck(false);
}
function renderCheck(answered){
  const run=course.active;
  if(!run)return reportCheck();
  const n=run.answers.length-Number(answered);
  const item=run.items[n], q=pools[item.s][item.q];
  const labels=item.order.map(k=>q.options[k]),right=item.order.indexOf(q.right);
  textAt("checkProgress","Question "+(n+1)+" of "+run.items.length);
  byId("checkMeter").max=run.items.length;
  byId("checkMeter").value=run.answers.length;
  const title=run.kind==="practice"?"Practice":run.kind==="unit"?"Unit test":"Course challenge";
  textAt("checkSkill",title+" · "+skills[item.s][0]);
  textAt("checkPrompt",q.prompt);
  byId("checkShape").innerHTML=q.shape?'<svg aria-hidden="true" viewBox="'+shapes[q.shape].box+'"><path d="'+shapes[q.shape].path+'"/></svg>':"";
  showChoices("path",labels,answered?[run.answers[n],right]:[],right);
  byId("continueCheck").hidden=!answered;
  if(answered){
    const correct=isRight(item,run.answers[n]);
    learningNote("path",(correct?"Correct! ":"The answer is "+labels[right]+". ")+q.note,correct?"good":"clue");
    textAt("continueCheck",n+1===run.items.length?"See results":"Next question");
    byId("continueCheck").focus();
  }else{
    learningNote("path");
    byId("checkPrompt").focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}
function pickPath(i){
  const run=course.active;
  if(!run||!validIndex(i,3)||!byId("continueCheck").hidden||run.answers.length>=run.items.length)return;
  run.answers.push(i);
  renderCheck(true);
  if(run.answers.length===run.items.length)gradeCheck();
  else saveCourse();
}
chooseFrom("path",pickPath);
byId("continueCheck").onclick=()=>renderCheck(false);
byId("lastResults").onclick=reportCheck;
function reportCheck(){
  if(!course.last)return;
  byId("overview").hidden=true;
  const title=actionTitle(course.last.run);
  const results=checkResults(course.last);
  const ready=course.last.before.filter(n=>n>=3).length;
  const delta=results.reduce((v,r)=>v+Number(r.after>=3)-Number(r.before>=3),0);
  const prev=Math.round(ready*100/skills.length),end=Math.round((ready+delta)*100/skills.length);
  const progressNote=prev===end?"Course mastery stayed at "+prev+"%. ":"Course mastery went from "+prev+"% to "+end+"%. ";
  const total=results.reduce((n,r)=>n+r.total,0), score=results.reduce((n,r)=>n+r.correct,0);
  byId("assessment").hidden=true;
  byId("report").hidden=false;
  textAt("reportTitle",title);
  textAt("reportScore",score+" of "+total+" correct"+(score===total?"!":""));
  textAt("reportSummary",progressNote+(score<total?"Missed questions come first when you practice that skill again.":"You got every question right!"));
  byId("reportRows").innerHTML=results.map(({s,before,after,correct,total})=>{
    const change=after===before?"Stayed "+levelNames[after]:levelNames[before]+" to "+levelNames[after];
    return '<div><span><b>'+skills[s][0]+' · '+correct+'/'+total+'</b><small>'+change+'</small></span><button class="secondary" data-again="'+s+'">'+(correct===total?"Practice":"Review")+'</button></div>';
  }).join("");
  const step=recommendation();
  textAt("afterCheck",(course.active?"Resume · ":"Next · ")+actionTitle(step));
  window.scrollTo(0,0);
  byId("reportScore").focus({preventScroll:true});
}
byId("reportRows").onclick=e=>{
  const b=e.target.closest("[data-again]");
  if(b)requestCheck("practice",Number(b.dataset.again));
};
byId("pathLink").onclick=document.querySelector(".logo").onclick=function(){
  if(activity==="course")route();
};
byId("browseActivities").onclick=e=>{
  if(e.target.closest("a"))byId("browseActivities").open=false;
};
window.addEventListener("click",e=>{
  if(!e.target.closest?.("#browseActivities"))byId("browseActivities").open=false;
});
window.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&byId("browseActivities").open){
    byId("browseActivities").open=false;
    byId("browseActivities").querySelector("summary").focus();
  }
});
