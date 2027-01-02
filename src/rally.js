// Each pair of turns uses the same kind of challenge so both players get a turn.
const civicJobs=[
  [0,"Your city wants to add swings to a city playground. Which level would you ask?","A city council can set aside money for its parks. You can share ideas at a council meeting."],
  [0,"Your town wants to set a noise rule for its downtown. Which level votes on the town rule?","A town council can pass a local law, often called an ordinance."],
  [0,"Who decides how to spend the county’s library budget?","Counties and cities are examples of local government. Their budgets help pay for community services."],
  [1,"Who sets the rules for getting a driver’s license in Alabama?","Each state sets its own licensing rules. Local offices can help carry them out."],
  [1,"A governor signs a bill for every county in her state. Which level made this law?","A governor leads a state’s executive branch. State lawmakers vote on bills for that state."],
  [1,"Which level has a legislature in Montgomery that makes laws for all of Alabama?","Montgomery is the state capital. The Alabama Legislature meets there."],
  [2,"Your family needs U.S. passports. Which level issues them?","The U.S. Department of State issues passports for international travel."],
  [2,"Which level can declare war for the United States?","The Constitution gives that power to Congress, part of the federal government."],
  [2,"Which level runs the National Park Service?","The National Park Service is a federal agency. State and city parks have their own managers."]
];
const parkStops={ME:"Acadia",SD:"Badlands",OR:"Crater Lake",FL:"Everglades",AZ:"Grand Canyon",CA:"Yosemite",UT:"Zion",TX:"Big Bend",OH:"Cuyahoga Valley",AK:"Denali",MT:"Glacier",WY:"Grand Teton",AR:"Hot Springs",KY:"Mammoth Cave",CO:"Mesa Verde",WA:"Mount Rainier",NM:"Carlsbad Caverns",HI:"Hawaiʻi Volcanoes"};
const circuits=[
  ["Presidents Cup","Clues, dates and who came first","scroll",["clue","office","first"]],
  ["State Sprint","Map clues, capitals and national parks","mapIcon",["location","capital","park"]],
  ["Civic Challenge","Levels of government, branches and rights","capitol",["level","branch","rights"]],
  ["Road Trip Rally","A mix of all three races","ballot",null]
];
const rallyLinks=[presidentLinks[0],["National parks","https://www.nps.gov/aboutus/national-park-system.htm"],["State and local government","https://www.usa.gov/state-local-elections"],links[0]];
function raceDeck(course,featured){
  const pool=circuits[course][3]||circuits.slice(0,3).map(c=>shuffle(c[3])[0]);
  const rounds=shuffle(pool).flatMap(kind=>[kind,kind]);
  const leaders=shuffle(presidents.filter((p,i)=>i===0||!presidents.slice(0,i).some(prev=>prev.name===p.name)));
  if(featured)leaders.splice(leaders.findIndex(p=>p.name===featured.name),1);
  const states=shuffle(ids), parks=shuffle(Object.keys(parkStops)),jobs=shuffle(civicJobs);
  const cards=shuffle(studyCards.slice(8,18)), letters=shuffle(routes.flatMap(r=>r.letters));
  return rounds.map(kind=>{
    if(["first","clue","office"].includes(kind)){
      if(kind==="first"){
        const trio=leaders.splice(0,3).sort((a,b)=>a.num-b.num);
        return task("Who became president first?",trio.map(p=>p.name),trio.map(p=>p.name+" (#"+p.num+")").join(", ")+" is the order they first took office.");
      }
      let p;
      if(kind==="clue"&&featured){
        p=featured;
        featured=null;
      }else{
        p=leaders.pop();
        if([22,45].includes(p.num)&&Math.random()<.5)p=presidents[p.num===22?23:46];
      }
      const prompt=kind==="clue"?"Who fits this clue? "+p.clue:"Who was president #"+p.num+" ("+p.years+")?";
      return task(prompt,[p.name,...shuffle(leaders).slice(0,2).map(l=>l.name)],p.name+" (#"+p.num+", "+p.years+"). "+(kind==="clue"?p.fact:p.clue));
    }
    if(kind==="level"){
      const [answer,prompt,why]=jobs.pop();
      return task(prompt,["Local","State","Federal"],why,answer);
    }
    if(kind==="branch"){
      const [answer,prompt,,why]=letters.pop();
      return task("Which branch? "+prompt,offices.map(o=>o[0]),why,answer);
    }
    if(kind==="rights"){
      const card=cards.pop();
      return task(card.question,card.choices,card.title+". "+card.note);
    }
    const id=kind==="park"?parks.pop():states.pop();
    const name=shapes[id].name;
    const options=[id,...shuffle(ids.filter(s=>s!==id)).slice(0,2)];
    const prompt=kind==="park"?"Which state is home to "+parkStops[id]+" National Park?":kind==="capital"?"Which state has its capital in "+cities[id]+"?":raceClue(id);
    const fact=kind==="park"?parkStops[id]+" National Park is in "+name+". "+raceClue(id):cities[id]+" is the capital of "+name+". "+stories[id].fact;
    return {...task(prompt,options.map(s=>shapes[s].name),fact),states:options};
  });
}
function raceClue(id){
  if(id==="AK")return "Which state lies northwest of Canada and reaches the Arctic Ocean?";
  if(id==="HI")return "Which state is a chain of islands in the Pacific Ocean?";
  return stories[id].clue.replace("Zoom in on","Find");
}
function task(prompt,options,why,index=0){
  const choices=shuffle(options);
  return {prompt,choices,why,right:choices.indexOf(options[index])};
}
const raceKey="statequest-races-v1";
function raceRecords(){
  try{
    const best=JSON.parse(localStorage.getItem(raceKey));
    if(Array.isArray(best)&&best.length===circuits.length&&best.every(n=>validIndex(n,13)))return best;
  }catch{}
  return circuits.map(()=>0);
}
let players=1, race=null;
const bestRuns=raceRecords();
const carNames=["Red","Blue"];
function showCars(scores){
  byId("blueLane").hidden=players===1;
  carNames.forEach((color,i)=>byId("car"+color).style.left=(100*scores[i]*players/12)+"%");
}
function lobby(){
  race=null;
  textAt("activityTitle","Game Room");
  textAt("instruction","Pick a car race. Solve six challenges to move down the track.");
  meter(bestRuns.filter(x=>x===12).length,4,"trophies");
  byId("lobby").hidden=false;
  byId("raceCard").hidden=true;
  showCars([0,0]);
  byId("solo").setAttribute("aria-pressed",players===1);
  byId("pair").setAttribute("aria-pressed",players===2);
  textAt("raceRules",(players===1?"Score 12 to earn a trophy.":"Take turns on one device. Each driver gets three turns. Most points wins.")+" Earn 2 points on your first try or 1 after a retry.");
  byId("raceMenu").innerHTML=circuits.map(([name,detail,picture],i)=>
    '<button data-circuit="'+i+'" class="sheet">'+(i===1?icon(picture):art(picture))+'<strong>'+name+'</strong><span>'+detail+'</span><small>'+(players===2?"Play together":bestRuns[i]===12?"★ Trophy won":bestRuns[i]?"Best score · "+bestRuns[i]+"/12":"Start race")+'</small></button>').join("");
}
function startRace(course,featured){
  if(!validIndex(course,circuits.length))return;
  race={course,deck:raceDeck(course,featured),turn:0,attempts:[],scores:[0,0],misses:[],review:false};
  byId("lobby").hidden=true;
  byId("raceCard").hidden=false;
  textAt("activityTitle",circuits[course][0]);
  drawRace();
  focusRace();
}
function focusRace(){
  byId("raceQuestion").focus({preventScroll:true});
  revealTop();
}
function drawRace(){
  const {turn,deck,attempts,scores,review,misses}=race;
  const current=deck[turn], finished=turn===deck.length;
  const driver=turn%players;
  showCars(scores);
  const score=players===1?"Score · "+scores[0]+" / 12":"Red · "+scores[0]+"     Blue · "+scores[1];
  textAt("instruction",review?"Try the missed clues again. Your race score stays the same.":score);
  meter(Math.min(turn+(current&&attempts.includes(current.right)?1:0),deck.length),deck.length,review?"reviewed":"turns");
  byId("rematch").hidden=!finished;
  byId("raceAnswers").hidden=finished;
  byId("raceButtons").hidden=false;
  byId("drive").hidden=false;
  const turnLabel=review?"Practice":players===2?carNames[driver]+"’s turn":"Solo";
  textAt("raceTurn",finished?"Finish line":turnLabel+" · "+(turn+1)+" of "+deck.length);
  learningNote("race");
  if(finished){
    const winner=players===1?(scores[0]===12?"Perfect race! Trophy earned!":"Race complete!"):scores[0]===scores[1]?"It’s a tie!":carNames[scores[1]>scores[0]?1:0]+" wins!";
    textAt("raceQuestion",review?"Practice complete!":winner);
    learningNote("race",review?"You worked through every missed clue. "+score:score+". "+(misses.length?"Practice the tricky ones or start another race.":"Every answer was right on the first try!"),"good");
    textAt("drive",!review&&misses.length?"Practice misses":"Choose a race");
    return;
  }
  textAt("raceQuestion",current.prompt);
  showChoices("race",current.choices,attempts,current.right);
  if(current.states){
    byId("raceAnswers").querySelectorAll("button").forEach((btn,i)=>{
      const id=current.states.find(s=>shapes[s].name===current.choices[i]);
      btn.insertAdjacentHTML("afterbegin",'<svg viewBox="'+shapes[id].box+'" aria-hidden="true"><path d="'+shapes[id].path+'"/></svg>');
    });
  }
  if(attempts.includes(current.right)){
    learningNote("race",(review?"Correct! ":attempts.length===1?"+2 points! ":"+1 point! ")+current.why,"good");
    textAt("drive",turn+1===deck.length?"See results":!review&&players===2?"Pass to "+carNames[1-driver]:"Next challenge");
  }else{
    byId("raceButtons").hidden=true;
    if(attempts.length)learningNote("race","Try another answer. "+(review?"": "You can still earn a point!"),"clue");
  }
}
function racePick(i){
  if(!race||!validIndex(i,3))return;
  const {deck,turn,attempts,scores,misses,review}=race;
  const current=deck[turn];
  if(!current||attempts.includes(i)||attempts.includes(current.right))return;
  attempts.push(i);
  if(i===current.right&&!review){
    if(players===1)soloCredit(current.prompt);
    scores[turn%players]+=attempts.length===1?2:1;
    if(attempts.length>1)misses.push(current);
    if(players===1&&turn===deck.length-1){
      bestRuns[race.course]=Math.max(bestRuns[race.course],scores[0]);
      try{localStorage.setItem(raceKey,JSON.stringify(bestRuns))}catch{}
    }
  }
  drawRace();
  if(i===current.right)byId("drive").focus({preventScroll:true});
  else byId("raceAnswers").querySelector("button:enabled")?.focus({preventScroll:true});
}
byId("drive").onclick=()=>{
  const {turn,deck,misses,review,attempts}=race;
  if(turn===deck.length){
    if(!review&&misses.length){
      race.deck=misses.map(q=>({...task(q.prompt,q.choices,q.why,q.right),states:q.states}));
      race.turn=0;
      race.review=true;
    }else {lobby();revealTop();return}
  }else if(attempts.includes(deck[turn].right))race.turn++;
  else return;
  race.attempts=[];
  drawRace();
  focusRace();
};
chooseFrom("race",racePick);
byId("garage").onclick=()=>{
  if(race.turn===race.deck.length||race.review){lobby();revealTop();return}
  modal("Leave this race?",'<p>This round will end. You keep your high scores.</p><button id="quitRace" class="gold">Leave race</button>');
  byId("quitRace").onclick=()=>{dialog.close();lobby();revealTop()};
};
byId("rematch").onclick=()=>startRace(race.course);
byId("solo").onclick=()=>{players=1;lobby()};
byId("pair").onclick=()=>{players=2;lobby()};
byId("raceMenu").onclick=e=>{
  const btn=e.target.closest("[data-circuit]");
  if(btn)startRace(Number(btn.dataset.circuit));
};
byId("cupStart").onclick=()=>{location.hash="presidents-cup"};
