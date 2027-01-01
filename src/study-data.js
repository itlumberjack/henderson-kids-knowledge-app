// Each entry corresponds to the existing guide, in Constitutional order.
// A memory prompt, a practice scenario, the correct answer and two distractors.
const exercises=[
 ["What is the introduction for?","Which goal belongs in the Preamble?","Help the states work together","Choose a national capital","Set the number of senators"],
 ["Who makes federal laws?","A new law could help farmers. Which group debates and passes the bill?","Congress","The Supreme Court","The President’s Cabinet"],
 ["Who leads the executive branch?","A new clean water law just passed. Who leads the branch that carries it out?","The President","The Chief Justice","The Speaker of the House"],
 ["What do federal courts do?","Two sides disagree about the meaning of a federal law in a court case. Who settles the case?","Federal judges","Senators","Governors"],
 ["How do the states work together?","A territory hopes to become a state. Who has the power to admit new states?","Congress","The President acting alone","The oldest state"],
 ["How can the Constitution change?","An amendment has been proposed. What share of states must ratify it?","Three-fourths","One-half","One-fourth"],
 ["Which rules take priority?","A state rule conflicts with a valid federal law. Which takes priority?","The federal law","The state rule","Whichever rule is newer"],
 ["How many states had to approve?","How many state conventions had to approve the original Constitution for it to take effect among those states?","Nine","All thirteen","Five"],
 ["Which five freedoms are protected?","Neighbors sign a letter asking their mayor for a park. What freedom are they using?","Petitioning the government","Serving on a jury","Voting in an election"],
 ["What right does the Second Amendment protect?","Which right belongs to the Second Amendment?","Keeping and bearing arms","Gathering peacefully","Receiving a speedy trial"],
 ["Can soldiers move into your home?","During peacetime, soldiers want to stay in a family’s home. Whose permission do they need?","The owner’s","The neighbor’s","A senator’s"],
 ["What limits a government search?","Which action is the Fourth Amendment designed to prevent?","An unreasonable government search","A peaceful public gathering","A debate in Congress"],
 ["What happens when the government takes private land for public use?","The government takes a family’s land for a public highway. What must it provide?","Fair payment","Free gas for a year","A seat in Congress"],
 ["What protections apply in criminal court?","A person accused of a crime needs someone to help defend them. Which right applies?","Help from a lawyer","A choice of any judge","An automatic pardon"],
 ["What is a civil jury?","Which case could involve the Seventh Amendment right to a jury?","A federal civil dispute about money","A criminal trial for robbery","A vote to pass a new law"],
 ["What punishments are forbidden?","Which punishment does the Eighth Amendment forbid?","An excessive fine","Every possible fine","Any community service"],
 ["Does the Constitution list every right?","A classmate says people have only the rights written in the Constitution. What does Amendment 9 say?","People keep other rights too","Only listed rights exist","Only Congress has rights"],
 ["Who keeps powers left over?","A power was never given to the federal government or forbidden to the states. Who keeps it?","The states or the people","Only the President","Only federal judges"],
 ["When can a state be sued?","What does Amendment 11 limit?","Certain lawsuits against states in federal court","The number of senators","The number of states"],
 ["How do electors cast their votes?","How do presidential electors vote for President and Vice President?","With separate votes for each office","With one vote for either office","By letting the Senate choose every time"],
 ["What did the country abolish in 1865?","Which change became part of the Constitution in 1865?","The abolition of slavery","Direct election of senators","The voting age of 18"],
 ["What protections must states give people?","A state gives one group less protection under the law. Which promise could help them?","Equal protection","A speedy trial","Freedom of the press"],
 ["What barrier to voting did this remove?","Which reason for turning a voter away does Amendment 15 forbid?","The voter’s race","The voter is only ten","The voter already voted in that election"],
 ["Which tax can Congress collect?","Which tax does Amendment 16 specifically address?","Income tax","A tax on voting","A city parking fee"],
 ["Who elects U.S. senators?","Who chooses the U.S. senators for a state in a regular election today?","Voters in that state","The President","Supreme Court justices"],
 ["What was Prohibition?","Which activity did the Eighteenth Amendment ban nationwide before its repeal?","Selling alcoholic drinks","Selling newspapers","Selling tickets to games"],
 ["What did women win in 1920?","Which reason for denying a citizen the vote did the Nineteenth Amendment forbid?","Sex","A missed tax payment","Age under 18"],
 ["When do new terms begin?","When do the regular terms of a newly elected President and Congress begin?","January","July","November"],
 ["Can one amendment undo another?","Which change did the Twenty-first Amendment make?","It ended national Prohibition","It started national Prohibition","It changed the voting age"],
 ["How many times can a President be elected?","A President has already been elected twice. Can this person be elected President again?","No, two elections are the limit","Yes, after a four-year break","Yes, if Congress agrees"],
 ["How does Washington, D.C., take part?","What did the Twenty-third Amendment give Washington, D.C.?","Electors for President and Vice President","Two U.S. senators","The power to admit states"],
 ["Can a state charge you to vote for President?","A voter must pay a tax to vote for President. What does Amendment 24 say?","That payment cannot be required","Only first-time voters must pay","The fee must be small"],
 ["Who takes over for a President?","The President resigns. Who becomes President?","The Vice President","The Chief Justice","The Senate majority leader"],
 ["How young can an adult voter be?","A citizen is 18 and otherwise eligible to vote. Can their state make them wait until 21?","No, their age cannot keep them from voting","Yes, every state can require 21","Only for presidential elections"],
 ["When can Congress change its own pay?","Congress votes to change its pay. What must happen before the change takes effect?","An election for the House","A meeting of the Supreme Court","A new state joins the Union"]
];
const studyCards=[...guide,...amendments.map((a,i)=>["Amendment "+(i+1),a])].map(([title,note],i)=>{
  const [prompt,question,...choices]=exercises[i];
  return {title,note,prompt,question,choices};
});
const cities={
  AL:"Montgomery",AK:"Juneau",AZ:"Phoenix",AR:"Little Rock",CA:"Sacramento",
  CO:"Denver",CT:"Hartford",DE:"Dover",FL:"Tallahassee",GA:"Atlanta",
  HI:"Honolulu",ID:"Boise",IL:"Springfield",IN:"Indianapolis",IA:"Des Moines",
  KS:"Topeka",KY:"Frankfort",LA:"Baton Rouge",ME:"Augusta",MD:"Annapolis",
  MA:"Boston",MI:"Lansing",MN:"Saint Paul",MS:"Jackson",MO:"Jefferson City",
  MT:"Helena",NE:"Lincoln",NV:"Carson City",NH:"Concord",NJ:"Trenton",
  NM:"Santa Fe",NY:"Albany",NC:"Raleigh",ND:"Bismarck",OH:"Columbus",
  OK:"Oklahoma City",OR:"Salem",PA:"Harrisburg",RI:"Providence",SC:"Columbia",
  SD:"Pierre",TN:"Nashville",TX:"Austin",UT:"Salt Lake City",VT:"Montpelier",
  VA:"Richmond",WA:"Olympia",WV:"Charleston",WI:"Madison",WY:"Cheyenne"
};
