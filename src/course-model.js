// Course progress is separate from game scores. Each skill has a fixed pool
// of questions. Save only pool indices and answer positions between visits.
const levelNames=["Not started","Attempted","Familiar","Proficient","Mastered"];
const units=[
  ["U.S. geography","mapIcon"],
  ["The Constitution","scroll"],
  ["Government at work","capitol"],
  ["U.S. presidents","ballot"]
];
const skills=[
  ["Find the states","Use shapes and clues to identify five states.","map","State map"],
  ["State capitals","Match each state with the city where its government meets.","capitals","Capitals"],
  ["National parks","Match national parks with the states where you can visit them.","games","State Sprint"],
  ["We the People","Explore the Preamble and the seven articles.","constitution","Constitution"],
  ["Bill of Rights","Spot the freedoms protected by the first ten amendments.","study","Bill of Rights cards"],
  ["Later amendments","Learn how changes to the Constitution expanded voting rights and more.","study","Amendment cards"],
  ["Levels of government","Decide when to ask your city, your state or the nation for help.","games","Civic Challenge"],
  ["The three branches","Match each job to the branch that does it.","branches","Branches"],
  ["How a bill becomes law","Follow an idea through Congress and the White House.","bill-to-law","Bill to law"],
  ["The early presidents","Meet presidents 1–15, from Washington to Buchanan.","presidents","Presidents 1–15"],
  ["Civil War to the 1920s","Meet presidents 16–30, from Lincoln to Coolidge.","presidents","Presidents 16–30"],
  ["Modern presidents","Meet presidents 31–47, from Hoover to today.","presidents","Presidents 31–47"]
];
const unitSkills=u=>[3*u,3*u+1,3*u+2];
const unitOf=s=>Math.floor(s/3);
const lawQuestions=[
  ["Who can suggest an idea for a new federal law?","Anyone","Only senators","Only the President","You can write to a member of Congress about a problem and suggest a solution."],
  ["Who can formally introduce a bill in Congress?","A senator or representative","A federal judge","A mayor","A member of Congress introduces the proposal as a bill."],
  ["What does a committee usually do with a new bill?","Studies it and considers changes","Signs it into law","Picks the next President","A smaller group studies the details. Some bills never make it past this step."],
  ["The House changes a bill the Senate passed. What has to happen before it goes to the President?","Both chambers must pass the same text","The governor must sign it","The two versions go to a judge","The two chambers must agree on the exact words."],
  ["The President signs a bill passed by Congress. What happens?","It becomes law","It goes to the Senate for the first time","It becomes an amendment","A bill becomes law when the President signs it. Some laws take effect later."],
  ["The President objects to a bill and sends it back. What is this called?","A veto","A petition","A nomination","The President can veto a bill. Congress can try to override that veto."],
  ["Which votes can override a presidential veto?","Two-thirds in each chamber","Half the Senate alone","All the governors","With enough members present, two-thirds of those voting in each chamber can override a veto."],
  ["Where must a federal bill to raise revenue begin?","House of Representatives","Senate","Supreme Court","A bill to raise money through taxes must start in the House. The Senate may propose changes."]
];
function question(prompt,options,note,right=0,shape=null){return {prompt,options,note,right,shape}}
const fromChapter=i=>chapters[i].questions.map(([prompt,a,b,c,note])=>question(prompt,[a,b,c],note));
const fromCards=(a,b)=>studyCards.slice(a,b).map(c=>question(c.question,c.choices,c.title+". "+c.note));
function geoQuestions(kind){
  const items=kind===2?Object.keys(parkStops):ids;
  return items.map((id,i)=>{
    const state=shapes[id].name;
    const options=[id,items[(i+5)%items.length],items[(i+13)%items.length]];
    const prompt=kind===0?(raceClue(id).endsWith("?")?raceClue(id):"Which state is this? "+raceClue(id)):kind===1?"What is the capital of "+state+"?":"Which state is home to "+parkStops[id]+" National Park?";
    const note=kind===2?parkStops[id]+" National Park is in "+state+". "+raceClue(id):cities[id]+" is the capital of "+state+". "+(kind===0?stories[id].fact:raceClue(id));
    return question(prompt,options.map(v=>kind===1?cities[v]:shapes[v].name),note,0,kind===0?id:null);
  });
}
function leaderQuestions(start,end){
  const era=presidents.slice(start,end);
  return era.map((p,i)=>{
    const others=era.slice(i+1).concat(era.slice(0,i)).filter(q=>q.name!==p.name);
    return question("Which president fits this clue? "+p.clue,[p.name,others[2].name,others[7].name],p.name+" was president #"+p.num+" ("+p.years+"). "+p.fact);
  });
}
const pools=[
  geoQuestions(0),geoQuestions(1),geoQuestions(2),
  [...fromChapter(0),...fromCards(0,8)],
  [...fromChapter(2),...fromCards(8,18)],
  [...fromChapter(3),...fromCards(18,35)],
  civicJobs.map(([right,prompt,note])=>question(prompt,["Local","State","Federal"],note,right)),
  [...fromChapter(1),...routes.flatMap(r=>r.letters.map(([right,prompt,,note])=>question("Which branch? "+prompt,offices.map(o=>o[0]),note,right)))],
  lawQuestions.map(([prompt,a,b,c,note])=>question(prompt,[a,b,c],note)),
  leaderQuestions(0,15),leaderQuestions(15,30),leaderQuestions(30,47)
];
const courseKey="statequest-course-v1";
const freshCourse=()=>({levels:skills.map(()=>0),credit:skills.map(()=>0),review:skills.map(()=>[]),active:null,last:null});
let courseSaved=true;
function goalSkills(kind,index){
  if(kind==="practice"&&validIndex(index,skills.length))return [index];
  if(kind==="unit"&&validIndex(index,units.length))return unitSkills(index);
  if(kind==="challenge"&&index===0)return range(skills.length);
  return [];
}
function validRun(run){
  if(!run)return false;
  const group=goalSkills(run.kind,run.index);
  const n=run.kind==="practice"?5:run.kind==="unit"?2:1;
  return group.length>0&&Array.isArray(run.items)&&run.items.length===n*group.length&&
    group.every(s=>new Set(run.items.filter(t=>t.s===s).map(t=>t.q)).size===n)&&
    run.items.every(t=>group.includes(t.s)&&validIndex(t.q,pools[t.s].length)&&Array.isArray(t.order)&&t.order.length===3&&new Set(t.order).size===3&&t.order.every(k=>validIndex(k,3)))&&
    Array.isArray(run.answers)&&run.answers.length<=run.items.length&&run.answers.every(a=>validIndex(a,3));
}
function loadCourse(){
  const data=freshCourse();
  try{
    const raw=JSON.parse(localStorage.getItem(courseKey));
    if(!raw)return data;
    for(const i of range(skills.length)){
      if(validIndex(raw.levels?.[i],5))data.levels[i]=raw.levels[i];
      if(validIndex(raw.credit?.[i],3))data.credit[i]=raw.credit[i];
      if(Array.isArray(raw.review?.[i]))data.review[i]=[...new Set(raw.review[i].filter(q=>validIndex(q,pools[i].length)))];
    }
    if(validRun(raw.active))data.active=raw.active;
    if(raw.last&&validRun(raw.last.run)&&raw.last.run.answers.length===raw.last.run.items.length&&
       Array.isArray(raw.last.before)&&raw.last.before.length===skills.length&&raw.last.before.every(n=>validIndex(n,5)))data.last=raw.last;
  }catch{}
  return data;
}
const course=loadCourse();
function saveCourse(){
  try{localStorage.setItem(courseKey,JSON.stringify(course));courseSaved=true}
  catch{courseSaved=false}
  byId("storageWarning").hidden=courseSaved;
}
// Games that allow hints and retries can establish familiarity. Only scored
// checks in the course establish proficiency and mastery.
function syncActivities(){
  const marks=progress.quiz.marks, cards=cardTracker.data.done;
  const count=(a,b)=>cards.filter(i=>i>=a&&i<b).length;
  const totals=[game.done.length,cityTracker.data.done.length,0,
    marks[0]+count(0,8),marks[2]+count(8,18),marks[3]+count(18,35),
    0,marks[1]+mail.counts.reduce((a,b)=>a+b,0),progress.puzzles.rounds.filter(r=>r.solved).length];
  totals.forEach((n,i)=>{
    const earned=n>=(i===8?1:3)?2:n?1:0;
    if(earned>course.credit[i]){
      course.credit[i]=earned;
      course.levels[i]=Math.max(course.levels[i],earned);
    }
  });
  saveCourse();
}
function soloCredit(prompt){
  const s=pools.findIndex(bank=>bank.some(q=>q.prompt===prompt));
  if(s>=0&&course.levels[s]<1){course.levels[s]=1;saveCourse()}
}
const readyCount=group=>group.filter(s=>course.levels[s]>=3).length;
const percent=group=>Math.round(100*readyCount(group)/group.length);
function recommendation(){
  if(course.active)return course.active;
  for(const i of range(units.length)){
    const group=unitSkills(i);
    const next=group.find(s=>course.levels[s]<3);
    if(next!==undefined)return {kind:"practice",index:next};
    if(group.some(s=>course.levels[s]<4))return {kind:"unit",index:i};
  }
  return {kind:"challenge",index:0};
}
function newCheck(kind,index){
  const group=goalSkills(kind,index);
  if(!group.length)return;
  const n=kind==="practice"?5:kind==="unit"?2:1;
  const items=group.flatMap(s=>{
    const missed=course.review[s];
    const queue=[...shuffle(missed),...shuffle(range(pools[s].length).filter(i=>!missed.includes(i)))];
    return queue.slice(0,n).map(q=>({s,q,order:shuffle([0,1,2])}));
  });
  course.active={kind,index,items:kind==="practice"?items:shuffle(items),answers:[]};
  saveCourse();
}
const isRight=(item,answer)=>item.order[answer]===pools[item.s][item.q].right;
function nextLevel(old,correct,total){
  if(total===5){
    if(correct>=4)return Math.max(old,3);
    if(correct===3)return Math.max(old,2);
    return Math.max(1,old-1);
  }
  if(correct===total)return old>=3?4:old>=2?3:2;
  if(correct===0)return Math.max(1,old-1);
  return Math.max(2,old===4?3:old);
}
function checkResults({run,before:levels}){
  return goalSkills(run.kind,run.index).map(s=>{
    const before=levels[s];
    let correct=0,total=0;
    run.items.forEach((item,i)=>{
      if(item.s!==s)return;
      total++;
      if(isRight(item,run.answers[i]))correct++;
    });
    const after=nextLevel(before,correct,total);
    return {s,before,after,correct,total};
  });
}
function gradeCheck(){
  const run=course.active;
  if(!run||run.answers.length!==run.items.length)return;
  course.last={run,before:course.levels.slice()};
  const results=checkResults(course.last);
  for(const {s,after} of results)course.levels[s]=after;
  run.items.forEach((item,i)=>{
    const retry=new Set(course.review[item.s]);
    if(isRight(item,run.answers[i]))retry.delete(item.q);
    else retry.add(item.q);
    course.review[item.s]=[...retry];
  });
  course.active=null;
  saveCourse();
  return results;
}
