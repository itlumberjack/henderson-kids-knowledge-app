// Start years are in order of presidency. One year can have several presidents.
const roll=[
  [1789,"George Washington","Led the Continental Army before becoming the first U.S. president.","He stepped down after two terms. More than a century passed before a president won a third term."],
  [1797,"John Adams","Was the first president to live in the White House.","He moved in while workers were still building it. His son later lived there as president too."],
  [1801,"Thomas Jefferson","Bought the Louisiana Territory from France in 1803.","The purchase roughly doubled the size of the United States. Many Native nations already lived on that land."],
  [1809,"James Madison","Helped write the Constitution and led the country during the War of 1812.","He took detailed notes at the Constitutional Convention. Those notes help us understand what the delegates debated."],
  [1817,"James Monroe","Warned European countries against starting new colonies in the Americas in 1823.","This message became known as the Monroe Doctrine. A doctrine is a guiding idea for how a country acts."],
  [1825,"John Quincy Adams","Was the first son of a U.S. president to become president.","No candidate won enough electoral votes in 1824, so the House of Representatives chose him. His father was John Adams."],
  [1829,"Andrew Jackson","Signed the Indian Removal Act in 1830.","The U.S. government forced many Native peoples from their homes in the Southeast. Thousands died on the journeys west."],
  [1837,"Martin Van Buren","Was the first president born after the United States declared independence.","He was born in New York in 1782. All seven earlier presidents were born before the Declaration of Independence."],
  [1841,"William Henry Harrison","Served just 31 days, the shortest presidency.","He was the first president to die in office. The country had to decide exactly how the vice president would take over."],
  [1841,"John Tyler","Was the first vice president to become president when a president died.","He took the presidential oath and used the full powers of the office. Later vice presidents followed his example."],
  [1845,"James K. Polk","Was president during the Mexican-American War.","The treaty ending the war in 1848 transferred a huge area to the United States, including what is now California."],
  [1849,"Zachary Taylor","Took office in 1849 as thousands headed west for the California Gold Rush.","Gold seekers arrived by land and sea. California grew quickly and became a state shortly after his death."],
  [1850,"Millard Fillmore","Signed the laws known as the Compromise of 1850.","California joined as a free state. Another law forced officials to help capture people who had escaped slavery."],
  [1853,"Franklin Pierce","Was president during the Gadsden Purchase.","The U.S. bought land from Mexico for a possible railroad route. Find that land in southern Arizona and New Mexico today."],
  [1857,"James Buchanan","Was in office when South Carolina voted to leave the Union in 1860.","Six more Southern states voted to leave before his term ended. The Civil War began the following spring."],
  [1861,"Abraham Lincoln","Issued the Emancipation Proclamation during the Civil War.","It declared enslaved people in areas still in rebellion free. The 13th Amendment later abolished slavery nationwide, with an exception for criminal punishment."],
  [1865,"Andrew Johnson","Was the first president impeached by the House of Representatives.","Impeachment brings formal charges. The Senate held a trial and fell one vote short of convicting him, so he stayed in office."],
  [1869,"Ulysses S. Grant","Led Union armies in the Civil War and later signed the law creating the Department of Justice.","His administration used federal law to fight the Ku Klux Klan’s violent attacks on Black Americans."],
  [1877,"Rutherford B. Hayes","Hosted the first White House Easter Egg Roll in 1878.","Children rolled eggs on the South Lawn. The tradition of opening the grounds to families continues today."],
  [1881,"James A. Garfield","Was a teacher and a Union general before becoming president in 1881.","He was shot by a man who wanted a government job and died later that year. People pushed for fairer hiring rules."],
  [1881,"Chester A. Arthur","Signed the Pendleton Act in 1883 to change how federal workers got jobs.","Some jobs now required exams. A person could qualify by showing skills instead of helping a politician win."],
  [1885,"Grover Cleveland","Dedicated the Statue of Liberty in New York Harbor in 1886.","France gave the statue to the United States. Its parts arrived by ship and workers put them together on an island."],
  [1889,"Benjamin Harrison","Served between two presidencies of Grover Cleveland.","Six states joined the Union during his term, including both Dakotas. His grandfather was President William Henry Harrison."],
  [1893,"Grover Cleveland","Was the first person to return to the presidency after losing a bid for reelection.","He served as number 22 and number 24. Benjamin Harrison held office for the four years in between."],
  [1897,"William McKinley","Was president during the Spanish-American War in 1898.","After the war, Spain gave up control of Puerto Rico, Guam and the Philippines to the United States."],
  [1901,"Theodore Roosevelt","Was the youngest person to take office as president, at age 42.","He protected forests and wildlife. He also used a law called the Antiquities Act to create national monuments."],
  [1909,"William Howard Taft","Later became chief justice of the United States.","He led the executive branch as president and later led the Supreme Court in the judicial branch."],
  [1913,"Woodrow Wilson","Asked Congress to declare war on Germany in 1917.","Congress voted to enter World War I. The Constitution gives Congress the power to declare war."],
  [1921,"Warren G. Harding","Signed a 1921 law requiring a yearly presidential budget proposal.","The President proposes how to spend federal money. Congress decides what spending to approve."],
  [1923,"Calvin Coolidge","Took the presidential oath from his father in Vermont in 1923.","His father was a notary who could give oaths. They held the ceremony at home after learning President Harding had died."],
  [1929,"Herbert Hoover","Was in office when the stock market crashed in 1929.","The Great Depression began that year. Millions of people lost jobs and families struggled to afford food."],
  [1933,"Franklin D. Roosevelt","Won four presidential elections and launched the New Deal.","New Deal programs put people to work during the Great Depression. The 22nd Amendment later limited presidents to two election wins."],
  [1945,"Harry S. Truman","Ordered equal treatment in the U.S. armed forces in 1948.","His executive order helped end racial segregation in the military. An executive order directs how the executive branch does its work."],
  [1953,"Dwight D. Eisenhower","Signed the 1956 law that funded the Interstate Highway System.","The highways connect states and cities. Look for red, white and blue interstate signs on your next road trip."],
  [1961,"John F. Kennedy","Asked the nation in 1961 to land a person on the Moon before the decade ended.","Thousands worked on the goal. In 1969, Apollo 11 landed two astronauts on the Moon and brought them home safely."],
  [1963,"Lyndon B. Johnson","Signed the Civil Rights Act of 1964 and the Voting Rights Act of 1965.","Civil rights activists pushed for these laws to fight discrimination in public places and barriers to voting."],
  [1969,"Richard Nixon","Was the first U.S. president to resign.","He left office during the Watergate scandal in 1974. His vice president took the oath that same day."],
  [1974,"Gerald Ford","Became president without being elected president or vice president.","Congress had approved his nomination to fill a vacancy as vice president. He became president when Richard Nixon resigned."],
  [1977,"Jimmy Carter","Helped Egypt and Israel reach the Camp David Accords in 1978.","The leaders met at a presidential retreat in Maryland. Their agreements helped lead to a peace treaty the next year."],
  [1981,"Ronald Reagan","Was a movie actor and governor of California before taking office in 1981.","As president he signed a treaty with the Soviet Union to eliminate a whole class of missiles."],
  [1989,"George H. W. Bush","Signed the Americans with Disabilities Act in 1990.","The law protects people with disabilities from discrimination. Accessible entrances are one way buildings can welcome more people."],
  [1993,"Bill Clinton","Signed the Family and Medical Leave Act in 1993.","The law lets eligible workers take unpaid time off for reasons like caring for a new baby, with their jobs protected."],
  [2001,"George W. Bush","Was president during the September 11 attacks in 2001.","After the attacks, Congress passed and he signed a law creating the Department of Homeland Security. His father was president number 41."],
  [2009,"Barack Obama","Became the first Black president of the United States.","Before his election in 2008, he represented Illinois in the U.S. Senate. He served two terms as president."],
  [2017,"Donald Trump","Signed the law creating the U.S. Space Force in 2019.","The Space Force became the sixth branch of the armed forces. Military branches are different from the three branches of government."],
  [2021,"Joe Biden","Signed a major infrastructure law in 2021.","Infrastructure means things we use together. The law provided funds for projects such as repairing bridges and improving internet access."],
  [2025,"Donald Trump","Returned to office in 2025 as the 47th president.","He served as number 45 and number 47. Like Grover Cleveland, he served two terms with another president in between."]
];
const presidents=roll.map(([from,name,clue,fact],i)=>{
  const end=roll[i+1]?.[0]??"present";
  return {name,clue,fact,num:i+1,years:from===end?String(from):from+"–"+end};
});
const presidentLinks=[
  ["Presidential history","https://millercenter.org/president"],
  ["Library of Congress","https://guides.loc.gov/presidents-portraits/chronological"]
];
let leaderIndex=0;
function showLeader(i){
  if(!validIndex(i,presidents.length))return;
  leaderIndex=i;
  const p=presidents[i];
  textAt("leaderName",p.name);
  textAt("leaderTerm","President #"+p.num+"  ·  "+p.years);
  textAt("leaderClue",p.clue);
  textAt("leaderFact",p.fact);
  byId("earlier").disabled=i===0;
  byId("later").disabled=i===presidents.length-1;
  meter(p.num,presidents.length,"entries");
  filterLeaders();
}
function filterLeaders(){
  const term=(byId("leaderFind").value||"").toLowerCase().trim().replace(/^#/,"");
  const matches=presidents.filter(p=>p.name.toLowerCase().includes(term)||String(p.num)===term);
  byId("leaderList").innerHTML=matches.map(p=>'<button data-number="'+p.num+'" aria-current="'+(leaderIndex===p.num-1)+'"><strong>'+p.num+'</strong><span>'+p.name+'<small>'+p.years+'</small></span></button>').join("")||"<p>Try another name or number.</p>";
  const list=byId("leaderList"),active=list.querySelector('[aria-current="true"]');
  if(active)list.scrollTop=active.offsetTop-list.clientHeight/2+active.clientHeight/2;
}
byId("leaderFind").oninput=filterLeaders;
byId("leaderList").onclick=e=>{
  const row=e.target.closest("[data-number]");
  if(row){
    byId("leaderFind").value="";
    showLeader(Number(row.dataset.number)-1);
    byId("leaderName").focus({preventScroll:true});
    revealTop();
  }
};
byId("earlier").onclick=()=>showLeader(leaderIndex-1);
byId("later").onclick=()=>showLeader(leaderIndex+1);
byId("numbering").onclick=()=>modal("Why 47 numbers?", "<p>45 people have served as U.S. president. Two of them left office and later came back, so each has two numbers.</p><p><b>Grover Cleveland</b> was #22 and #24. Benjamin Harrison was #23.</p><p><b>Donald Trump</b> was #45 and #47. Joe Biden was #46.</p><p>Two terms in a row count as just one presidency.</p>");
