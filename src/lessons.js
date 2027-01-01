// A question includes the correct choice, two distractors and a teaching note.
// Answers are shuffled for each new question.
const chapters = [
  {name:"We the People",art:"scroll",questions:[
    ["Why does the Constitution begin with “We the People”?","The people give the government its power","Only presidents can make new rules","The states all have the same population","The opening says the people give the government its power. That idea is called popular sovereignty."],
    ["What job does the Preamble do?","Explains the goals of the Constitution","Lists the names of all the states","Tells us who won an election","A preamble is an introduction. It explains why the people wanted a government and what they wanted it to do."],
    ["Your soccer league has a rulebook. What does the Constitution do for the United States?","Sets up the government and limits its power","Names the winner of each election","Lists every law ever passed","It sets the ground rules. It gives different jobs to different branches and protects people’s rights."],
    ["Which goal of the Preamble fits a court giving both sides a fair hearing?","Establish justice","Provide for the common defense","Form a more perfect union","Justice means fairness. Common defense means protecting the country, and a stronger union means working together."],
    ["Delegates signed the Constitution in Philadelphia in 1787. What still had to happen?","State conventions had to approve it","A king had to approve it","The Supreme Court had to sign it","To ratify means to approve officially. Article VII said nine states had to ratify the Constitution for it to take effect among those states."]
  ]},
  {name:"Three branches",art:"capitol",questions:[
    ["Congress debates a plan to protect national parks. Which branch is doing this work?","Legislative","Executive","Judicial","Article I gives lawmaking powers to Congress. Its two chambers are the House of Representatives and the Senate."],
    ["Which two groups must pass the same version of a federal bill?","The House and the Senate","The Senate and the Supreme Court","The President and the governors","The House and Senate make up Congress. Both must agree on the exact wording before a bill goes to the President."],
    ["Congress passed a law to clean up rivers. Which branch carries it out?","Executive","Legislative","Judicial","Article II gives executive power to the President. Federal departments and agencies help carry out laws."],
    ["Two sides disagree about what a federal law means. Which branch decides the case in federal court?","Judicial","Executive","Legislative","Article III sets up the Supreme Court and lets Congress create other federal courts. Judges interpret laws when deciding cases."],
    ["A President vetoes a bill and Congress votes to override the veto. What does that show?","Checks and balances","A change to the Constitution","An election","Each branch has ways to limit the others. Congress can override a veto with a two-thirds vote in each chamber."]
  ]},
  {name:"Bill of Rights",art:"shield",questions:[
    ["You turn to the Bill of Rights. Which part of the Constitution are you reading?","The first ten amendments","The seven articles","The Preamble","The first ten amendments were ratified in 1791. They protect freedoms and set limits on government."],
    ["People sign a letter asking city leaders to build a playground. Which First Amendment right are they using?","The right to petition","The right to a jury","The right to bear arms","A petition asks the government to do something. The First Amendment also protects speech, religion, the press and peaceful gatherings."],
    ["Which amendment protects people from unreasonable government searches?","Fourth","First","Eighth","The Fourth Amendment protects people and their belongings. A search warrant must be backed by a good legal reason called probable cause."],
    ["The government wants private land for a public road. Which protection applies?","Fair payment for the land","A vote by every neighbor","A presidential election","The Fifth Amendment requires just compensation. That means the government must pay fairly when it takes private property for public use."],
    ["A person accused of a crime needs help in court. Which amendment protects the right to a lawyer?","Sixth","Second","Tenth","The Sixth Amendment protects people facing criminal charges. It also promises a speedy, public trial by an impartial jury."]
  ]},
  {name:"Making changes",art:"ballot",questions:[
    ["What do we call an official change to the Constitution?","An amendment","A veto","A petition","Article V explains how amendments are proposed and ratified. Three-fourths of the states must approve a proposed change."],
    ["Which amendment abolished slavery, except as punishment after a criminal conviction?","Thirteenth","First","Twenty-sixth","The Thirteenth Amendment was ratified in 1865, the year the Civil War ended. Its text includes an exception for punishment after conviction."],
    ["Which amendment says states must give people equal protection under the law?","Fourteenth","Second","Twelfth","The Fourteenth Amendment was ratified in 1868. It protects equal treatment under the law and defines U.S. citizenship."],
    ["In 1920, which amendment barred governments from denying citizens a vote because of their sex?","Nineteenth","Fifteenth","Twenty-second","The Nineteenth Amendment protected women’s voting rights. Many women of color still faced unfair barriers at the polls."],
    ["A U.S. citizen turns 18. Which amendment says their age can’t keep them from voting?","Twenty-sixth","Tenth","Fourth","The Twenty-sixth Amendment took effect in 1971. A citizen who is 18 or older cannot be turned away from voting just because of age."]
  ]}
];
const guide = [
  ["The Preamble","The opening explains the people’s goals. Work together, be fair, keep peace at home, defend the country, help people thrive and keep future generations free."],
  ["Article I","Congress makes federal laws. Each state has two senators. Seats in the House depend on population."],
  ["Article II","The President leads the executive branch and is responsible for carrying out federal laws."],
  ["Article III","The Supreme Court and other federal courts decide cases about federal law and the Constitution."],
  ["Article IV","States have duties to one another. Congress can admit new states."],
  ["Article V","An amendment changes the Constitution. Congress can propose one by a two-thirds vote in each chamber. A convention can also propose changes. Three-fourths of the states must ratify."],
  ["Article VI","The Constitution, federal laws made under it and U.S. treaties are the supreme law of the land. They take priority over conflicting state laws."],
  ["Article VII","Conventions in nine states had to ratify the Constitution to put it into effect among the states that approved it."]
];
const amendments = [
  "Protects religion, speech, the press, peaceful gatherings and petitions to the government.",
  "Protects the right to keep and bear arms.",
  "In peacetime, the government cannot make owners house soldiers without permission.",
  "Protects against unreasonable searches and seizures by the government.",
  "Includes fair legal procedures, protection against forced self-incrimination and fair payment for private property taken for public use.",
  "Protects rights in criminal cases, including a speedy public trial, an impartial jury and a lawyer.",
  "Protects jury trials in certain federal civil cases, such as disputes over money.",
  "Bans excessive bail, excessive fines and cruel and unusual punishments.",
  "Listing some rights does not mean people have no other rights.",
  "Powers the Constitution neither gives to the federal government nor forbids to the states stay with the states or the people.",
  "Limits certain lawsuits against states in federal court.",
  "Electors vote separately for President and Vice President.",
  "Abolishes slavery and forced labor, with an exception for punishment after a criminal conviction.",
  "Defines citizenship and requires states to respect due process and equal protection.",
  "Protects citizens from being denied the vote because of race, color or past enslavement.",
  "Allows Congress to tax income without dividing the tax among states by population.",
  "Voters in each state elect their U.S. senators directly.",
  "Banned making, selling and transporting alcoholic drinks. Amendment 21 ended that ban.",
  "Protects citizens from being denied the vote because of sex.",
  "Sets start dates for new congressional and presidential terms in January.",
  "Repeals the nationwide alcohol ban in Amendment 18.",
  "Limits how many times someone can be elected President, usually to two elections.",
  "Gives Washington, D.C., a role in choosing the President through the Electoral College.",
  "Bans requiring payment of a poll tax or other tax to vote in federal elections.",
  "Explains how a Vice President takes over if the President dies, resigns, is removed or cannot serve, and how to fill a Vice President vacancy.",
  "Protects citizens age 18 and older from being denied the vote because of age.",
  "A law changing congressional pay must wait until after an election for the House to take effect."
];
const bills = [
  {
    name:"Park Pass Bill", route:"Presidential signature", art:"capitol",
    story:"Students want free national park passes for kids. Their bill starts in the House and the President signs it.",
    steps:[
      ["Students suggest free park passes","Start with a problem and an idea. Anyone can suggest a law."],
      ["A representative introduces the bill","A member of the House turns the idea into a formal proposal."],
      ["A House committee studies the bill","A smaller group studies the proposal and recommends it to the full House."],
      ["The House votes to pass it","The full chamber votes after its committee reviews the bill."],
      ["The Senate passes the same wording","The other chamber must agree to the exact text the House passed."],
      ["Congress sends the bill to the President","Only after both chambers agree can Congress send the final version."],
      ["The President signs it into law","A signature makes the bill a law. The new law can set a later start date."]
    ],
    finish:"The President signed the Park Pass Bill! Both chambers passed the same text first. In real life, many bills stop in committee or never get enough votes."
  },
  {
    name:"River Cleanup Bill",route:"Two versions",art:"scroll",
    story:"A bill starts in the Senate. The House adds a plan to clean up streams, too. Both chambers must agree on every word.",
    steps:[
      ["A senator introduces a river cleanup bill","This time a member of the Senate starts the process."],
      ["A Senate committee reviews the plan","A smaller group in the starting chamber studies the bill."],
      ["The Senate passes its original bill","The full Senate votes before the bill moves to the House."],
      ["The House adds streams and passes its version","The second chamber changes the text, so the two versions are different."],
      ["The Senate approves the House changes","Since the House added streams, the Senate must agree to the new wording."],
      ["Congress sends the agreed bill to the President","Once both chambers approve identical wording, the bill can leave Congress."],
      ["The President signs the bill into law","The President signs the version that includes rivers and streams."]
    ],
    finish:"The law now covers rivers and streams. The Senate accepted the House changes. Sometimes a group from both chambers works out a compromise and each chamber votes again."
  },
  {
    name:"Library Bus Bill",route:"Veto override",art:"ballot",
    story:"A bill for traveling libraries begins in the House. The President vetoes it. Can Congress still make it law?",
    steps:[
      ["A representative introduces the library bill","A representative proposes the bill in the House."],
      ["The House passes the bill","The chamber where the bill began votes first in this example."],
      ["The Senate passes the same text","The Senate must agree to the House wording before the bill goes to the President."],
      ["Congress sends the bill to the President","The President needs the finished bill before deciding what to do."],
      ["The President vetoes it and returns it to the House","The President objects and sends the bill back to the chamber where it began."],
      ["Two-thirds in the House vote to override","The original chamber votes first to pass the bill over the President’s objection."],
      ["Two-thirds in the Senate agree, making it law","The second chamber must also reach a two-thirds vote for the override to succeed."]
    ],
    finish:"Both chambers reached two-thirds, so the Library Bus Bill became law without the President’s signature. If either chamber fell short, the veto would stand."
  }
];
