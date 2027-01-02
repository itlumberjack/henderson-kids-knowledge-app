import fs from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const app = fs.readFileSync('index.html','utf8').match(/<script>([^]*?)<\/script>/)[1]
const nodes = new Map()
const node = id => {
  if(!nodes.has(id)) nodes.set(id, {
    getBoundingClientRect:()=>({top:0,bottom:20}),focus(){},classList:{add(){},remove(){},toggle(){}},
    setAttribute(){},addEventListener(){},querySelectorAll(){return []},querySelector(){return node('text')},
    showModal(){},close(){},style:{setProperty(){}}, textContent:''
  })
  return nodes.get(id)
}
const storage=new Map()
runInNewContext(app + `
assert.equal(ids.length,50)
assert.equal(new Set(historyRows.map(row=>row[0])).size,50)
assert.equal(new Set(ids.map(id=>shapes[id].name)).size,50)
assert.equal(byId('land').innerHTML.includes('undefined'),false)
assert.equal(game.queue.length,50)
assert.equal(new Set(game.queue).size,50)
choose('AL')
play('MS')
assert.equal(game.done.length,0)
play('AL')
assert.equal(game.done.length,1)
assert.equal(loadRound().done[0],'AL')
assert.match(byId('fact').textContent,/Rosa Parks/)
byId('mix').onclick()
for(let i=1; i<50; i++){
  const id=game.queue[0]
  assert.ok(stories[id].clue && stories[id].fact)
  assert.ok(shapes[id].path.startsWith('M'))
  byId('hint').onclick()
  assert.equal(selected,id)
  byId('hint').onclick()
  play(id)
  assert.equal(game.done.length,i+1)
  assert.equal(game.queue.length,49-i)
  assert.equal(view.z,1)
  assert.equal(byId('fact').textContent,stories[id].fact)
}
assert.equal(new Set(loadRound().done).size,50)
assert.match(bank.innerHTML,/All 50 states/)
byId('journal').onclick()
assert.equal(byId('content').innerHTML.split('<details>').length,51)
resetGame()
assert.equal(game.done.length,0)
assert.equal(loadRound().queue.length,50)

choose("AL")
play("AL")
location.hash="#constitution"
route()
assert.equal(guide.length,8)
assert.equal(amendments.length,27)
assert.equal(byId("mapGame").hidden,true)
for(const [index,ch] of chapters.entries()){
  openChapter(index)
  for(const [n,q] of ch.questions.entries()){
    assert.equal(new Set(q.slice(1,4)).size,3)
    assert.equal(currentQuestion(),q)
    answer(answerKey.indexOf(2))
    assert.equal(progress.quiz.marks[index],n)
    answer(answerKey.indexOf(1))
    answer(answerKey.indexOf(1))
    assert.equal(progress.quiz.marks[index],n+1)
    assert.equal(readCivics().quiz.marks[index],n+1)
    byId("advance").onclick()
  }
}
assert.equal(byId('points').textContent,20)
byId("review").onclick()
answer(answerKey.indexOf(1))
assert.equal(byId('points').textContent,20)
location.hash="#bill-to-law"
route()
for(let i=0; i<bills.length; i++){
  openPuzzle(i)
  const r=round()
  assert.equal(new Set(r.order).size,7)
  byId('check').onclick()
  assert.equal(r.won,false)
  byId('giveClue').onclick()
  assert.match(byId('result').textContent,/Step /)
  for(let pos=0;pos<7;pos++) moveStep(r.order.indexOf(pos),pos)
  assert.equal(aligned(r.order),7)
  byId('check').onclick()
  assert.equal(readCivics().puzzles.rounds[i].won,true)
}
assert.equal(byId('points').textContent,3)
byId('check').onclick()
assert.equal(byId('points').textContent,3)
assert.equal(round().won,false)
byId('startAgain').onclick()
byId('resetActivity').onclick()
assert.equal(byId('points').textContent,0)
assert.equal(readCivics().quiz.marks[0],5)
assert.equal(loadRound().done[0],"AL")
location.hash="#constitution"
route()
byId("startAgain").onclick()
byId("resetActivity").onclick()
assert.equal(readCivics().quiz.marks[0],0)
assert.equal(loadRound().done[0],"AL")

location.hash="#branches"
route()
assert.equal(byId("branchGame").hidden,false)
assert.equal(byId("lesson").hidden,true)
assert.equal(byId("puzzle").hidden,true)
const expected=[[0,2,1,1,0,2],[0,1,1,2,0,1],[1,0,2,1,0,2]]
let earned=0
for(const [i,sequence] of expected.entries()){
  assert.equal(mail.level,i)
  for(const [k,destination] of sequence.entries()){
    const state=mailState()
    assert.equal(state.number,k+1)
    assert.equal(state.waiting,false)
    assert.equal(state.task[0],destination)
    byId("mailHint").onclick()
    assert.equal(byId("delivery").textContent,state.task[2])
    deliver((destination+1)%3)
    assert.equal(mail.counts[i],k)
    assert.match(byId("delivery").textContent,/Try another/)
    deliver(destination)
    deliver(destination)
    assert.equal(loadMail().counts[i],k+1)
    assert.equal(loadMail().waiting[i],true)
    assert.equal(byId("points").textContent,++earned)
    if(earned<18)byId("mailNext").onclick()
  }
}
assert.match(byId("delivery").textContent,/All 18 letters delivered/)
byId("mailNext").onclick()
assert.equal(mailState().number,1)
deliver(expected[2][0])
assert.equal(byId("points").textContent,18)
assert.equal(loadMail().counts[2],6)
byId("startAgain").onclick()
byId("confirmMail").onclick()
assert.equal(byId("points").textContent,0)
assert.equal(loadRound().done[0],"AL")
openChapter(0)
answer(answerKey.indexOf(1))
assert.equal(readCivics().quiz.marks[0],1)
changeRoute(1)
deliver(0)
changeRoute(0)
assert.equal(mailState().number,1)
changeRoute(1)
assert.equal(mailState().waiting,true)
resetGame()
assert.equal(loadMail().counts[1],1)
assert.equal(readCivics().quiz.marks[0],1)

location.hash="#study"
route()
assert.equal(studyCards.length,35)
for(const [i,card] of studyCards.entries()){
  assert.equal(new Set(card.choices).size,3)
  openDeck(sectionFor(i),i)
  byId("flipCard").onclick()
  assert.equal(byId("memoryPrompt").textContent,card.note)
  byId("quizTopic").onclick()
  checkCard(cardChoices.indexOf(card.choices[1]))
  assert.equal(cardTracker.data.done.length,i)
  checkCard(cardChoices.indexOf(card.choices[0]))
  assert.equal(cardTracker.data.done.length,i+1)
}
assert.equal(tracker("constitution-cards-v1",range(35)).data.missed.length,35)
openDeck(3)
for(let i=0;i<35;i++){
  byId("quizTopic").onclick()
  checkCard(cardChoices.indexOf(studyCards[topic].choices[0]))
  byId("quizTopic").onclick()
}
assert.equal(cardTracker.data.missed.length,0)
assert.equal(cardTracker.data.done.length,35)
location.hash="#capitals"
route()
assert.equal(cityId,"AL")
assert.equal(new Set(ids.map(id=>cities[id])).size,50)
byId("explore").onclick()
for(const id of ids){
  assert.ok(cities[id])
  byId("cityLand").onclick({target:{dataset:{geo:id}}})
  assert.equal(cityId,id)
  assert.ok(byId("cityAnswers").innerHTML.includes(cities[id]))
}
byId("takeQuiz").onclick()
assert.equal(cityId,"AL")
byId("cityAction").onclick()
assert.match(byId("cityNote").textContent,/MO/)
byId("cityAction").onclick()
assert.match(byId("cityNote").textContent,/Montgomery/)
for(let i=0;i<50;i++){
  assert.equal(new Set(cityChoices).size,4)
  if(i>0)checkCity(cityChoices.findIndex(id=>id!==cityId))
  assert.equal(cityTracker.data.done.length,i)
  checkCity(cityChoices.indexOf(cityId))
  assert.equal(cityTracker.data.done.length,i+1)
  byId("cityAction").onclick()
}
assert.equal(cityMode,"review")
assert.equal(tracker("capitals-v1",ids).data.missed.length,50)
for(let i=0;i<50;i++){
  checkCity(cityChoices.indexOf(cityId))
  byId("cityAction").onclick()
}
assert.equal(cityMode,"quiz")
assert.equal(cityTracker.data.missed.length,0)
assert.equal(cityTracker.data.done.length,50)
byId("startAgain").onclick()
byId("clearLearning").onclick()
assert.equal(cityTracker.data.done.length,0)
assert.equal(cardTracker.data.done.length,35)
location.hash="#study"
route()
byId("startAgain").onclick()
byId("clearLearning").onclick()
assert.equal(cardTracker.data.done.length,0)
assert.equal(loadMail().counts[1],1)
assert.equal(readCivics().quiz.marks[0],1)

location.hash="#presidents"
route()
assert.equal(presidents.length,47)
assert.equal(new Set(presidents.map(p=>p.name)).size,45)
assert.equal(presidents[21].name,presidents[23].name)
assert.equal(presidents[44].name,presidents[46].name)
for(const [i,p] of presidents.entries()){
  showLeader(i)
  assert.equal(byId("leaderName").textContent,p.name)
  assert.ok(p.fact && p.clue && p.years)
  assert.ok(raceDeck(0,p).some(q=>q.prompt.includes(p.clue)&&q.choices[q.right]===p.name))
}
assert.equal(byId("later").disabled,true)
byId("leaderFind").value="Cleveland"
filterLeaders()
assert.equal(byId("leaderList").innerHTML.split("data-number").length,3)
location.hash="#presidents-cup"
route()
assert.equal(race.course,0)
assert.ok(race.deck.some(q=>q.prompt.includes(presidents[46].clue)))
location.hash="#games"
route()
for(const i of range(4)){
  byId("solo").onclick()
  startRace(i)
  assert.equal(race.deck.length,6)
  for(const q of race.deck){
    assert.equal(new Set(q.choices).size,3)
    assert.ok(q.prompt&&q.why&&q.choices[q.right])
    racePick(q.right)
    racePick(q.right)
    byId("drive").onclick()
  }
  assert.equal(raceRecords()[i],12)
  assert.match(byId("raceQuestion").textContent,/Trophy/)
  byId("drive").onclick()
  byId("pair").onclick()
  startRace(i)
  for(const [j,q] of race.deck.entries()){
    if(j%2===0)racePick((q.right+1)%3)
    racePick(q.right)
    byId("drive").onclick()
  }
  assert.equal(race.scores.join(","),"3,6")
  assert.match(byId("raceQuestion").textContent,/Blue wins/)
  byId("drive").onclick()
  assert.ok(race.review)
  assert.equal(race.deck.length,3)
  for(const [j,q] of race.deck.entries()){
    assert.equal(q.choices[q.right],race.misses[j].choices[race.misses[j].right])
    racePick(q.right)
    byId("drive").onclick()
  }
  assert.equal(race.scores.join(","),"3,6")
  assert.equal(raceRecords()[i],12)
}
assert.equal(loadMail().counts[1],1)
assert.equal(readCivics().quiz.marks[0],1)

// The dashboard imports existing work without changing the game records.
Object.assign(course,freshCourse())
location.hash=""
route()
assert.equal(activity,"course")
assert.equal(course.levels[3],1)
assert.equal(course.levels[7],1)
assert.equal(coursePercent(),0)
assert.equal(pools.length,12)
for(const bank of pools){
  assert.ok(bank.length>=5)
  for(const q of bank){
    assert.equal(new Set(q.options).size,3)
    assert.ok(q.options[q.right] && q.prompt && q.note)
    if(q.shape)assert.equal(shapes[q.shape].name,q.options[q.right])
  }
}
const pickCorrect=t=>t.order.indexOf(pools[t.s][t.q].right)
function finishRun(missed=[]){
  const run=course.active
  for(let i=run.answers.length;i<run.items.length;i++){
    const choice=pickCorrect(run.items[i])
    pickPath(missed.includes(i)?(choice+1)%3:choice)
    pickPath(choice)
    assert.equal(run.answers.length,i+1)
    byId("continueCheck").onclick()
  }
  assert.equal(course.active,null)
  assert.equal(byId("report").hidden,false)
  assert.equal(loadCourse().last.run.items.length,run.items.length)
}
byId("continueCourse").onclick()
assert.equal(course.active.kind,"practice")
const firstCourseItem=course.active.items[0]
pickPath((pickCorrect(firstCourseItem)+1)%3)
byId("pauseCheck").onclick()
assert.equal(byId("continueCourse").textContent,"Resume")
Object.assign(course,loadCourse())
assert.equal(course.active.answers.length,1)
byId("continueCourse").onclick()
finishRun()
assert.equal(course.levels[0],3)
assert.equal(coursePercent(),8)
assert.equal(percent(unitSkills(0)),33)
assert.equal(course.review[0][0],firstCourseItem.q)
assert.match(byId("reportScore").textContent,/4 of 5/)
byId("toPath").onclick()
byId("lastResults").onclick()
assert.equal(course.levels[0],3)
requestCheck("practice",0)
assert.ok(course.active.items.some(item=>item.q===firstCourseItem.q))
finishRun()
assert.equal(course.review[0].length,0)
assert.equal(course.levels[0],3)
for(const u of range(4)){
  for(const s of unitSkills(u)){
    if(s===0)continue
    doNext()
    assert.equal(course.active.index,s)
    finishRun()
    assert.equal(course.levels[s],3)
  }
  doNext()
  assert.equal(course.active.kind,"unit")
  assert.equal(course.active.index,u)
  assert.equal(course.active.items.length,6)
  finishRun()
  assert.ok(unitSkills(u).every(s=>course.levels[s]===4))
}
assert.equal(coursePercent(),100)
doNext()
assert.equal(course.active.kind,"challenge")
assert.equal(new Set(course.active.items.map(t=>t.s)).size,12)
const weak=course.active.items[0].s
finishRun([0])
assert.equal(course.levels[weak],3)
assert.equal(coursePercent(),100)
assert.equal(recommendation().index,unitOf(weak))
assert.equal(nextLevel(3,0,2),2)
assert.equal(nextLevel(0,3,5),2)
assert.equal(nextLevel(0,2,5),1)
assert.equal(nextLevel(2,2,2),3)
assert.equal(nextLevel(4,1,2),3)
assert.equal(nextLevel(0,1,1),2)
assert.equal(validRun({kind:"unit",index:9,items:[],answers:[]}),false)
assert.equal(loadMail().counts[1],1)
assert.equal(readCivics().quiz.marks[0],1)
`,{window:{addEventListener(){},scrollTo(){},innerHeight:900},location:{hash:""},document:{getElementById:node,querySelector:node,querySelectorAll(){return []}},assert,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout(){},clearTimeout(){}})
console.log('Passed 47 presidencies, all four races in solo and two-player modes, 50 states, 50 capitals, 35 study cards, review lists, 20 quiz questions, 3 seven-step bill puzzles, 18 branch deliveries, retries, hints, progress, practice, completion and independent resets.')
console.log("Passed 12 skill practices, 4 unit tests, course challenge, saved rounds, last results, missed questions, skill gains and drops.")
