// Targets are 0 Congress, 1 President and agencies, 2 federal courts.
// Each letter has a task, one clue, and a short explanation after delivery.
const routes = [
  {name:"Who does what?", short:"Meet the team", letters:[
    [0,"Debate and pass a bill for safer bridges.","Which branch has two groups that both vote on bills?","Congress makes laws. The House and Senate must pass the same bill before sending it to the President."],
    [2,"Decide what a federal law means when two sides disagree in court.","Look for the branch with judges.","Federal judges listen to both sides in a case. They interpret the law and decide how it applies."],
    [1,"Sign a bill into law after Congress passes it.","Think about whose desk the bill goes to.","The President leads the executive branch. A presidential signature turns a bill into law."],
    [1,"Send national park rangers to enforce a camping rule.","A park ranger works for a government agency.","The National Park Service is part of the executive branch. Its rangers put rules into action."],
    [0,"Vote on how much federal money to spend on national parks.","Who decides what the country can spend?","Congress controls federal spending through laws. The President proposes a budget, and agencies carry out the spending laws."],
    [2,"Review a lower federal court’s decision after someone appeals.","An appeal asks another court to review what happened.","A federal appeals court checks whether a lower court applied the law correctly. Both courts belong to the judicial branch."]
  ]},
  {name:"Sea turtle rescue", short:"Turtle rescue", letters:[
    [0,"Kids spot sea turtle nests in danger. Who can introduce a new bill to protect them?","Anyone can suggest an idea. A senator or representative introduces it.","A member of Congress introduces the Sea Turtle Bill. In this story, both chambers vote to pass it."],
    [1,"The bill passed both chambers. Who can sign it into law?","The bill leaves the Capitol and goes to the White House.","The President signs the bill. Now the law protects nests on national seashores."],
    [1,"Put up signs and send rangers to guard the nests.","Think of the branch that puts the law to work.","Park rangers work for an executive agency. They protect the nests by carrying out the law."],
    [2,"A beach visitor challenges a fine in federal court. Who decides whether the law covered that beach?","This is a dispute over what the law means.","A federal judge reads the law and hears the evidence. The court decides that this beach was outside the area the law covered."],
    [0,"The law leaves a gap. Who can pass a new bill to include more beaches?","The court explained the old wording. Who can vote on new wording?","Congress can respond to a court’s reading of a law by changing the law. Both chambers pass a new bill and the President signs it."],
    [1,"Update the park maps and train the rangers to protect the new areas.","Which branch runs the national parks?","The agency updates its maps. Congress wrote the rules, the courts settled a dispute, and the executive branch put the new protections into action."]
  ]},
  {name:"Checks and balances", short:"Power checks", letters:[
    [1,"Congress passes a bill. Who can veto it and send it back?","This power belongs to the President.","A veto lets the President object to a bill. Congress can try to pass it again over that objection."],
    [0,"The President vetoed the bill. Who can override the veto?","It takes a two-thirds vote in each chamber.","Congress can make the bill law over a veto if two-thirds of those voting in each chamber agree, with enough members present."],
    [2,"Someone challenges the new law in a federal case. Who can rule that it violates the Constitution?","The branch must decide a real case about the law.","Federal courts can refuse to enforce an unconstitutional law. This check on the other branches is called judicial review."],
    [1,"A Supreme Court seat opens. Who nominates a new justice?","One person in the White House gets to pick a candidate.","The President nominates a candidate. Choosing a name is only the first step."],
    [0,"Who votes to confirm or reject the President’s nominee?","The Senate votes on the nomination. Which branch includes the Senate?","The Senate is part of Congress. Senators can say yes or no to the President’s choice. The House does not vote on this nomination."],
    [2,"The new justice hears a case about a presidential order. Who can rule that the President went beyond the law?","Think about which branch the justice joined.","The courts can review actions by the President in a case. All three branches have limits, even when they disagree."]
  ]}
];
const offices=[
  ["Legislative","Congress writes and passes bills."],
  ["Executive","The President and federal agencies carry out laws."],
  ["Judicial","Federal courts interpret laws and decide cases."]
];
const mailKey="branch-mail-v1";
const emptyMail=()=>({level:0,counts:routes.map(()=>0),waiting:routes.map(()=>false)});
function loadMail(){
  try{
    const data=JSON.parse(localStorage.getItem(mailKey));
    if(validIndex(data?.level,routes.length)&&["counts","waiting"].every(k=>Array.isArray(data[k])&&data[k].length===routes.length)
      &&routes.every((level,i)=>validIndex(data.counts[i],level.letters.length+1)&&typeof data.waiting[i]==="boolean"
        &&(!data.waiting[i]||data.counts[i]>0)))return data;
  }catch{}
  return emptyMail();
}
let mail=loadMail(), replay=null, mailDrag=null;
const branchGame=byId("branchGame"), letter=byId("letter"), officesEl=byId("offices");
const mailButtons=()=>Array.from(officesEl.querySelectorAll("button"));
const saveMail=()=>{try{localStorage.setItem(mailKey,JSON.stringify(mail))}catch{}};
function mailState(){
  const i=mail.level, level=routes[i], count=replay?.count??mail.counts[i];
  const finished=count===level.letters.length;
  const waiting=finished||(replay?.waiting??mail.waiting[i]);
  const number=count+(waiting?0:1);
  return {i,level,count,finished,waiting,number,task:level.letters[number-1]};
}
function mailMessage(message,style=""){
  byId("delivery").className=style;
  textAt("delivery",message);
}
function refreshMail(){
  const {level,i,task,waiting,finished,number}=mailState();
  const earned=mail.counts.reduce((a,b)=>a+b,0);
  const max=routes.reduce((a,r)=>a+r.letters.length,0);
  meter(earned,max,"delivered");
  byId("roundBar").innerHTML=routes.map((r,k)=>{
    const done=mail.counts[k]===r.letters.length;
    return '<button data-route="'+k+'" aria-pressed="'+(i===k)+'" aria-label="'+r.name+', '+mail.counts[k]+' of '+r.letters.length+' delivered"><b>'+(done?"✓":k+1)+'</b><span>'+r.name+'</span><small>'+r.short+'</small></button>';
  }).join("");
  mailButtons().forEach((button,k)=>{
    button.disabled=waiting;
    button.classList.remove("away","aim","mistake","received");
    if(waiting)button.classList.add(task[0]===k?"received":"away");
  });
  letter.classList.toggle("delivered",waiting);
  textAt("mailCount",(replay?"Practice · ":"")+(waiting?"Delivered to "+offices[task[0]][0].toLowerCase()+" branch":"Letter "+number+" of "+level.letters.length));
  textAt("job",task[1]);
  byId("mailNext").hidden=!waiting;
  byId("mailHint").hidden=waiting;
  if(waiting){
    const final=finished&&earned===max;
    textAt("mailNext",finished?(final?"Play again":"Next round"):"Next letter");
    mailMessage((finished?(final?"All "+max+" letters delivered! ":"Round complete! "):"Correct! ")+task[3],"good");
  }else{
    mailMessage(i===1&&number===1?"This is a made-up story about a new federal law.":"");
  }
}
function deliver(target){
  const {task,i,waiting}=mailState();
  if(waiting||!validIndex(target,3))return;
  if(target!==task[0]){
    mailButtons().forEach((b,k)=>b.classList.toggle("mistake",k===target));
    mailMessage("Try another branch. "+offices[target][1]+" "+task[2],"clue");
    return;
  }
  if(replay){replay.count++;replay.waiting=true}
  else {mail.counts[i]++;mail.waiting[i]=true;saveMail()}
  refreshMail();
  byId("mailNext").focus({preventScroll:true});
  const message=byId("delivery");
  if(message.getBoundingClientRect().bottom>window.innerHeight)message.scrollIntoView({block:"nearest"});
}
function cancelLetter(){
  mailDrag?.ghost?.remove();
  mailDrag=null;
  mailButtons().forEach(b=>b.classList.remove("aim"));
}
function changeRoute(index,practice=false){
  cancelLetter();
  mail.level=index;
  replay=practice?{count:0,waiting:false}:null;
  saveMail();
  refreshMail();
}
byId("roundBar").onclick=e=>{
  const button=e.target.closest("[data-route]");
  if(!button)return;
  const k=Number(button.dataset.route);
  changeRoute(k,mail.counts[k]===routes[k].letters.length);
  (mailButtons()[0]||letter).focus({preventScroll:true});
};
byId("mailNext").onclick=()=>{
  const {finished,waiting,i}=mailState();
  if(!waiting)return;
  if(finished){
    const next=routes.findIndex((level,k)=>mail.counts[k]<level.letters.length);
    changeRoute(next<0?i:next,next<0);
  }else{
    if(replay)replay.waiting=false;
    else mail.waiting[i]=false;
    saveMail();
    refreshMail();
  }
  revealTop();
  (mailButtons()[0]||letter).focus({preventScroll:true});
};
byId("mailHint").onclick=()=>mailMessage(mailState().task[2],"clue");
officesEl.onclick=e=>{
  const building=e.target.closest("[data-office]");
  if(building)deliver(Number(building.dataset.office));
};
function atOffice(e){
  return document.elementFromPoint(e.clientX,e.clientY)?.closest("[data-office]");
}
letter.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||mailState().waiting)return;
  letter.setPointerCapture(e.pointerId);
  mailDrag={id:e.pointerId,x:e.clientX,y:e.clientY};
};
letter.onpointermove=e=>{
  if(!mailDrag||mailDrag.id!==e.pointerId)return;
  if(!mailDrag.ghost){
    if(Math.hypot(e.clientX-mailDrag.x,e.clientY-mailDrag.y)<5)return;
    const ghost=letter.querySelector("svg").cloneNode(true);
    ghost.classList.add("flyingMail");
    document.body.append(ghost);
    mailDrag.ghost=ghost;
  }
  mailDrag.ghost.style.left=e.clientX+"px";
  mailDrag.ghost.style.top=e.clientY+"px";
  const target=atOffice(e);
  mailButtons().forEach(b=>b.classList.toggle("aim",b===target));
};
letter.onpointerup=e=>{
  if(!mailDrag||mailDrag.id!==e.pointerId)return;
  const office=atOffice(e);
  cancelLetter();
  if(office)deliver(Number(office.dataset.office));
  else mailMessage("Choose the branch that can do this job. Tap its building or drag the letter there.");
};
letter.onpointercancel=letter.onlostpointercapture=cancelLetter;
function branchHelp(){
  modal("Deliver the mail",`
    <p>Read each letter. Drag it to the branch with that power, or pick a building with a tap. You can also use Tab and Enter.</p>
    <p><b>Legislative · Article I</b><br>Congress meets at the Capitol. The House and Senate vote on bills and decide how to spend federal money.</p>
    <p><b>Executive · Article II</b><br>The President works at the White House and leads the branch that carries out federal laws. The President can sign or veto bills.</p>
    <p><b>Judicial · Article III</b><br>The Supreme Court and other federal courts interpret laws, settle cases and check whether government actions follow the Constitution.</p>
    <p>Each route has six letters. Try again as often as you want. Choose a finished route for more practice without losing your score.</p>`);
}
function resetBranches(){
  modal("Restart delivery?",'<p>This clears all 18 letters. Your map, Constitution and bill scores stay saved.</p><button class="gold" id="confirmMail">Start over</button>');
  byId("confirmMail").onclick=()=>{mail=emptyMail();changeRoute(0);dialog.close()};
}
