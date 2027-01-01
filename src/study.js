// A first-try answer clears a review flag. A corrected answer still earns
// credit but stays in Review until it is recalled without a clue.
function tracker(key,items){
  let data={done:[],missed:[],last:items[0]};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    if(items.includes(saved?.last)&&["done","missed"].every(k=>Array.isArray(saved[k])&&saved[k].every(n=>items.includes(n))&&new Set(saved[k]).size===saved[k].length))data=saved;
  }catch{}
  function persist(){try{localStorage.setItem(key,JSON.stringify(data))}catch{}}
  function record(id,correct,assisted){
    if(!correct||assisted){
      if(!data.missed.includes(id))data.missed.push(id);
    }else data.missed=data.missed.filter(n=>n!==id);
    if(correct&&!data.done.includes(id))data.done.push(id);
    persist();
  }
  return {data,record,remember(id){data.last=id;persist()},clear(){data.last=items[0];data.done=[];data.missed=[];persist()}};
}
function showChoices(prefix,choices,attempts,answer){
  byId(prefix+"Answers").innerHTML=choices.map((label,index)=>{
    const tried=attempts.includes(index),right=tried&&index===answer;
    const state=right?"right":tried?"wrong":"";
    return '<button class="answer '+state+'" data-pick="'+index+'" '+(tried||attempts.includes(answer)?"disabled":"")+'><b>'+(right?"✓":tried?"×":"ABCD"[index])+'</b><span>'+label+'</span></button>';
  }).join("");
}
function learningNote(prefix,message="",style=""){
  const el=byId(prefix+"Note");
  el.textContent=message;
  el.className="learningNote "+style;
}
function chooseFrom(prefix,handler){
  byId(prefix+"Answers").onclick=e=>{
    const button=e.target.closest("[data-pick]");
    if(button&&!button.disabled)handler(Number(button.dataset.pick));
  };
}
function pickList(title,rows,onSelect){
  modal(title,'<div id="jumpList">'+rows.map(([id,label,detail])=>'<button data-jump="'+id+'"><span>'+label+'</span><small>'+detail+'</small></button>').join("")+'</div>');
  byId("jumpList").onclick=e=>{
    const button=e.target.closest("[data-jump]");
    if(button){dialog.close();onSelect(button.dataset.jump)}
  };
}
function resetLearning(){
  const study=activity==="study";
  modal("Start over?",'<p>Clear just your '+(study?"study cards":"capital scores")+' and review list? Your other games stay saved.</p><button class="gold" id="clearLearning">Start over</button>');
  byId("clearLearning").onclick=()=>{
    if(study){cardTracker.clear();openDeck(0,0)}
    else {cityTracker.clear();startCities("quiz","AL")}
    dialog.close();
  };
}

const cardTracker=tracker("constitution-cards-v1",range(studyCards.length));
const cardGroups=[
  ["Preamble & articles",range(8),"scroll"],
  ["Bill of Rights",range(10).map(i=>i+8),"shield"],
  ["Amendments 11–27",range(17).map(i=>i+18),"ballot"]
];
function sectionFor(n){return cardGroups.findIndex(group=>group[1].includes(n))}
let deck,topic,deckIndex,studyMode,cardChoices,cardAttempts;
function openDeck(index,firstTopic){
  const group=index===3?cardTracker.data.missed:cardGroups[index][1];
  if(!group.length)return;
  deckIndex=index;
  deck=group.slice();
  showTopic(deck.includes(firstTopic)?firstTopic:deck.find(id=>!cardTracker.data.done.includes(id))??deck[0]);
}
function showTopic(n){
  topic=n;
  cardTracker.remember(n);
  studyMode="prompt";
  cardAttempts=[];
  cardChoices=shuffle(studyCards[n].choices);
  paintStudy();
}
function paintStudy(){
  const card=studyCards[topic], testing=studyMode==="test", back=studyMode==="back";
  const {done,missed}=cardTracker.data;
  const right=cardChoices.indexOf(card.choices[0]), solved=cardAttempts.includes(right);
  meter(done.length,studyCards.length,"correct");
  byId("decks").innerHTML=cardGroups.concat([["Review",missed,"book"]]).map(([name,items,picture],i)=>{
    const count=items.filter(id=>done.includes(id)).length;
    const detail=i===3?(items.length?items.length+" to try again":"Nothing to review"):count+" of "+items.length+" correct";
    return '<button data-deck="'+i+'" aria-pressed="'+(i===deckIndex)+'" '+(!items.length?"disabled":"")+'>'+(i===3?icon("restart"):art(picture))+'<span>'+name+'<small>'+detail+'</small></span></button>';
  }).join("");
  textAt("studyNumber",(deckIndex===3?"Review ":"Card ")+(deck.indexOf(topic)+1)+" of "+deck.length);
  byId("shuffleGuide").disabled=deck.length<2;
  byId("flipCard").hidden=testing;
  byId("studyCheck").hidden=!testing;
  byId("flipCard").classList.toggle("back",back);
  byId("studyPicture").setAttribute("href","#"+cardGroups[sectionFor(topic)][2]);
  textAt("studyName",card.title);
  textAt("memoryPrompt",back?card.note:card.prompt);
  textAt("turnCard",back?"Show question":"Tap to reveal");
  textAt("quizTopic",testing?(solved?"Continue":"Read card"):"Test yourself");
  byId("nextTopic").hidden=testing&&solved;
  textAt("nextTopic",deck.indexOf(topic)===deck.length-1&&deckIndex<2?"Next set":"Next");
  learningNote("study");
  if(testing){
    textAt("checkTag",card.title+" · Quick check");
    textAt("studyQuestion",card.question);
    showChoices("study",cardChoices,cardAttempts,right);
    if(solved) learningNote("study",(done.length===35?"All 35 topics complete! ":"Correct! ")+card.note+(missed.includes(topic)?" Try it again in Review.":""),"good");
    else if(cardAttempts.length) learningNote("study","Try again. "+card.note,"clue");
  }else if(missed.includes(topic))learningNote("study","In Review. Get it right on your first try next time to clear it.","clue");
}
function checkCard(n){
  const right=cardChoices.indexOf(studyCards[topic].choices[0]);
  if(studyMode!=="test"||!validIndex(n,3)||cardAttempts.includes(n)||cardAttempts.includes(right))return;
  cardTracker.record(topic,n===right,cardAttempts.length>0);
  cardAttempts.push(n);
  paintStudy();
  if(n===right)byId("quizTopic").focus({preventScroll:true});
}
function moveCard(delta){
  const next=deck.indexOf(topic)+delta;
  if(next===deck.length&&deckIndex===3){
    if(cardTracker.data.missed.length)openDeck(3);
    else {openDeck(0);learningNote("study","You cleared your review list!","good")}
  }else if(next===deck.length&&deckIndex<2)openDeck(deckIndex+1);
  else showTopic(deck[(next+deck.length)%deck.length]);
  revealTop();
}
byId("flipCard").onclick=()=>{studyMode=studyMode==="back"?"prompt":"back";paintStudy()};
byId("quizTopic").onclick=()=>{
  if(studyMode==="test"&&cardAttempts.includes(cardChoices.indexOf(studyCards[topic].choices[0])))return moveCard(1);
  studyMode=studyMode==="test"?"back":"test";
  paintStudy();
  byId(studyMode==="test"?"studyQuestion":"flipCard").focus({preventScroll:true});
  revealTop();
};
byId("decks").onclick=e=>{
  const choice=e.target.closest("[data-deck]");
  if(choice){openDeck(Number(choice.dataset.deck));revealTop()}
};
byId("previousTopic").onclick=()=>moveCard(-1);
byId("nextTopic").onclick=()=>moveCard(1);
byId("shuffleGuide").onclick=()=>{
  deck=shuffle(deck);
  if(deck[0]===topic)deck.push(deck.shift());
  showTopic(deck[0]);
};
byId("studyMenu").onclick=()=>pickList("All 35 topics",studyCards.map(({title,prompt},i)=>[i,title,prompt]),key=>{
  openDeck(sectionFor(Number(key)),Number(key));
  revealTop();
});
byId("backQuiz").onclick=()=>location.hash="constitution";
chooseFrom("study",checkCard);

const cityTracker=tracker("capitals-v1",ids);
let cityMode,cityId,cityQueue,cityChoices,cityAttempts,cityAssisted;
function startCities(mode,start){
  if(mode==="review"&&!cityTracker.data.missed.length)return;
  cityMode=mode;
  if(mode==="browse")cityQueue=ids.slice();
  else if(mode==="review")cityQueue=shuffle(cityTracker.data.missed);
  else{
    const remaining=ids.filter(id=>!cityTracker.data.done.includes(id));
    cityQueue=shuffle(remaining.length?remaining:ids);
  }
  if(mode==="quiz"&&cityQueue.includes(start))cityQueue=[start,...cityQueue.filter(id=>id!==start)];
  showCity(mode==="browse"&&ids.includes(start)?start:cityQueue[0]);
}
function showCity(id){
  cityId=id;
  cityAssisted=false;
  cityAttempts=[];
  cityChoices=shuffle([id,...shuffle(ids.filter(x=>x!==id)).slice(0,3)]);
  if(cityMode==="quiz")cityTracker.remember(id);
  paintCities();
}
function paintCityMap(){
  const explore=cityMode==="browse";
  const [x,y]=shapes[cityId].label;
  const place=byId("cityLand");
  if(!place.innerHTML){
    place.innerHTML=ids.map(id=>'<path id="geo-'+id+'" data-geo="'+id+'" aria-label="'+shapes[id].name+'" d="'+shapes[id].path+'"/>').join("");
  }
  for(const id of ids){
    const path=byId("geo-"+id);
    path.setAttribute("role",explore?"button":"img");
    path.setAttribute("tabindex",explore?"0":"-1");
    path.setAttribute("class",id===cityId?"current":cityTracker.data.done.includes(id)?"known":"");
  }
  byId("cityAtlas").classList.toggle("browsing",explore);
  const small=shapes[cityId].box.split(" ").slice(2).some(v=>Number(v)<55)||cityId==="HI";
  byId("locator").innerHTML=small?'<circle cx="'+x+'" cy="'+y+'" r="24" fill="none" stroke="#cd5721" stroke-width="4" stroke-dasharray="5 4"/>':"";
}
function paintCities(){
  const {done,missed}=cityTracker.data;
  const browse=cityMode==="browse", right=cityChoices.indexOf(cityId), solved=cityAttempts.includes(right);
  const name=shapes[cityId].name;
  meter(done.length,50,"correct");
  for(const [id,mode] of [["explore","browse"],["takeQuiz","quiz"],["reviewCities","review"]])byId(id).setAttribute("aria-pressed",mode===cityMode);
  byId("reviewCities").disabled=!missed.length;
  textAt("reviewCities","Review ("+missed.length+")");
  textAt("instruction",browse?"Tap a state or open the state list to discover its capital.":"Find the gold state and choose its capital city.");
  paintCityMap();
  byId("miniShape").setAttribute("viewBox",shapes[cityId].box);
  byId("cityPath").setAttribute("d",shapes[cityId].path);
  textAt("stateTag",browse?"Explore the map":cityMode==="review"?"Review":"Highlighted state");
  textAt("cityState",name);
  textAt("cityQuestion",browse?"Capital city":"What’s the capital?");
  learningNote("city");
  if(browse){
    byId("cityAnswers").innerHTML='<h2 class="cityName">'+cities[cityId]+'</h2><p>'+stories[cityId].fact+'</p>';
    textAt("cityAction","Next state");
  }else{
    showChoices("city",cityChoices.map(id=>cities[id]),cityAttempts,right);
    if(solved){
      const last=cityQueue.length===1;
      textAt("cityAction",last?(missed.length?"Review misses":cityMode==="review"?"Back to quiz":"Play again"):"Next state");
      learningNote("city",(last&&done.length===50?"All 50 capitals! ":"Correct! ")+cities[cityId]+" is the capital of "+name+"."+(missed.includes(cityId)?" Saved for review.":""),"good");
    }else{
      textAt("cityAction",cityAssisted?"Show answer":"Get a hint");
      if(cityAttempts.length){
        const other=cityChoices[cityAttempts.at(-1)];
        learningNote("city",cities[other]+" is the capital of "+shapes[other].name+". Try again!","clue");
      }else if(cityAssisted)learningNote("city","Look for a city starting with "+cities[cityId].slice(0,2).toUpperCase()+".","clue");
    }
  }
}
function checkCity(index){
  const right=cityChoices.indexOf(cityId);
  if(cityMode==="browse"||!validIndex(index,4)||cityAttempts.includes(index)||cityAttempts.includes(right))return;
  cityTracker.record(cityId,index===right,cityAssisted||cityAttempts.length>0);
  cityAttempts.push(index);
  paintCities();
  if(index===right)byId("cityAction").focus({preventScroll:true});
}
chooseFrom("city",checkCity);
byId("cityAction").onclick=()=>{
  if(cityMode==="browse")showCity(ids[(ids.indexOf(cityId)+1)%ids.length]);
  else if(cityAttempts.includes(cityChoices.indexOf(cityId))){
    cityQueue.shift();
    if(cityQueue.length)showCity(cityQueue[0]);
    else startCities(cityTracker.data.missed.length?"review":"quiz");
  }else{
    if(cityAssisted){
      learningNote("city","It’s "+cities[cityId]+". Tap the matching city to continue.","clue");
    }else{
      cityAssisted=true;
      cityTracker.record(cityId,false,true);
      paintCities();
      learningNote("city","Look for a city starting with "+cities[cityId].slice(0,2).toUpperCase()+".","clue");
    }
    return;
  }
  revealTop();
  byId("cityState").focus({preventScroll:true});
};
byId("explore").onclick=()=>startCities("browse",cityId);
byId("takeQuiz").onclick=()=>startCities("quiz",cityTracker.data.last);
byId("reviewCities").onclick=()=>startCities("review");
byId("cityList").onclick=()=>pickList("Explore the states",ids.map(id=>[id,shapes[id].name,cities[id]]),id=>startCities("browse",id));
byId("cityLand").onclick=e=>{
  const id=e.target.dataset.geo;
  if(cityMode==="browse"&&ids.includes(id))showCity(id);
};
byId("cityLand").onkeydown=e=>{
  if(["Enter"," "].includes(e.key)){e.preventDefault();byId("cityLand").onclick(e)}
};
