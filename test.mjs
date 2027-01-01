import fs from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'
const app = fs.readFileSync('index.html','utf8').match(/<script>([^]*?)<\/script>/)[1]
const nodes = new Map()
const node = id => {
  if(!nodes.has(id)) nodes.set(id, {
    getBoundingClientRect:()=>({top:0,bottom:20}),focus(){},classList:{add(){},remove(){},toggle(){}},
    setAttribute(){},addEventListener(){},querySelectorAll(){return []},querySelector(){return node('text')},
    showModal(){},close(){}, textContent:''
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
`,{window:{addEventListener(){},scrollTo(){},innerHeight:900},location:{hash:""},document:{getElementById:node,querySelector:node,querySelectorAll(){return []}},assert,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},setTimeout(){},clearTimeout(){}})
console.log('Passed 50 states, 20 quiz questions, 3 seven-step bill puzzles, 18 branch deliveries, retries, hints, progress, practice, completion and independent resets.')
