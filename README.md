# State Quest

A U.S. history and geography course with eight activities in one offline-capable HTML file. Open `index.html` in a modern browser or serve it from a static host. The app requires no installation, tracking scripts or player accounts. Source links open external sites only when selected.

## My course

The default screen (`#course`) groups 12 skills into geography, the Constitution, government and presidents. Each skill has study notes, a link to a related activity and a five-question practice round. Any unit or skill is open from the start. The suggested next step resumes the current round, recommends practice for the first skill below Proficient, then recommends a unit test to reach Mastered.

- With five practice questions, three correct earns Familiar and four or five earns Proficient. A lower score moves down one level, with Attempted as the floor.
- A unit test asks two questions per skill. The course challenge asks one per skill. Getting all questions for a skill right moves it to Familiar, from Familiar to Proficient or from Proficient to Mastered. Getting none right drops it one level, with Attempted as the floor. One of two earns at least Familiar and at most Proficient.
- Unit and course percentages count skills at Proficient or Mastered. Missed questions come back in later rounds. Game results with retries can give credit up to Familiar. Matching solo race answers can start a skill. Two-player results do not affect mastery.
- The browser stores skill levels, review items, one unfinished round and the most recent result under `statequest-course-v1`. Progress is local to the browser and site. Starting over in a game leaves course levels intact.

## Activities

- **State map** (`#map`). Place all 50 states to collect history stories. Drag a state, tap a name and its location, or use Tab and Enter. Hints first give clues, then show the location. Zoom and pan to reach smaller states. The dates for the first 13 states indicate Constitution ratification.
- **State capitals** (`#capitals`). Tap a state in Explore to learn its capital and read a history fact. Use State list for small states. In Quiz, pick the capital of the highlighted state. Hints and misses add states to Review. Get them right on the first try without a hint to clear them.
- **U.S. Presidents** (`#presidents`). Search by name or number and step through 47 presidencies. The same person can appear twice if the terms were separated. Launch Presidents Cup from a lesson to include its clue.
- **Game Room** (`#games`). Pick Presidents Cup, State Sprint, Civic Challenge or Road Trip Rally. Each race has six questions. Solo players can earn a trophy for each perfect race. Two players can take turns on one device. Earn two points for the first try or one on a retry, then practice missed questions without changing the score. Leaving a race ends that round.
- **Constitution** (`#constitution`). Try 20 questions in four chapters. Every answer gives an explanation. Replay completed chapters without losing credit.
- **Constitution study guide** (`#study`). Flip 35 cards covering the Preamble, seven articles and 27 amendments. Pick a set, shuffle it or jump to any topic. Choose Test yourself for a practice question. Corrected answers earn credit and stay in Review until answered correctly on the first try.
- **Three Branches Challenge** (`#branches`). Deliver 18 letters by dragging each job to a building or selecting the branch with a tap or keyboard. Explore everyday duties, a fictional sea turtle law, and checks and balances. Select a completed round to practice without losing progress.
- **Bill to law** (`#bill-to-law`). Put seven events in order for each of three fictional bills. Drag, tap a card and its destination, or use the move buttons. Check the order and use hints to correct mistakes. Each story follows a particular route, including one with two different versions and one with a veto override. The examples simplify committee and floor procedures.

Progress stays in this browser, when available, under `stateQuest-v1`, `civics-progress-v1`, `branch-mail-v1`, `constitution-cards-v1`, `capitals-v1` and `statequest-races-v1` (solo best scores). Start over resets only the current activity. Local file storage behavior varies by browser.

## Development

Use Node.js 18 or later. Course questions and grading are in `src/course-model.js`, with navigation and reports in `src/course.js`. No packages are required. Edit `src/presidents.js` for the timeline, `src/rally.js` for the races, `src/study-data.js` for capital names and card exercises, `src/lessons.js` for the Constitution and bill activities, `src/branches.js` for the mail game, `src/history.js` for state stories, and the associated CSS, HTML, SVG and JavaScript files for the game and interface. The first answer in each source question is correct. The app shuffles choices and bill steps for play.

Run `node build.mjs` to regenerate the standalone page, then `node test.mjs` to run game logic tests. The tests use a small simulated DOM and cover all eight activities, independent resets, completion, incorrect answers and saved progress. Test drag, tap, keyboard and layout changes in a browser as well.

## Sources and credits

- [Khan Academy overview of course and unit mastery](https://support.khanacademy.org/hc/en-us/articles/115002552631-What-are-Course-and-Unit-Mastery). State Quest uses its own scoring thresholds.

- [Miller Center presidential biographies](https://millercenter.org/president), [Library of Congress chronology](https://guides.loc.gov/presidents-portraits/chronological) and [White House](https://www.whitehouse.gov/administration/donald-j-trump/)
- [National parks by state](https://www.nps.gov/aboutus/national-park-system.htm) and [state and local elections](https://www.usa.gov/state-local-elections)

- [Branches of the U.S. government](https://www.usa.gov/branches-of-government) and [House guide to the branches](https://www.house.gov/the-house-explained/branches-of-government)
- [U.S. Constitution](https://www.archives.gov/founding-docs/constitution-transcript), especially Article I, Section 7
- [Bill of Rights](https://www.archives.gov/founding-docs/bill-of-rights-transcript) and [Amendments 11–27](https://www.archives.gov/founding-docs/amendments-11-27)
- [House of Representatives guide to the legislative process](https://www.house.gov/the-house-explained/the-legislative-process)
- [U.S. Atlas](https://github.com/topojson/us-atlas), 2017 Census Bureau boundaries projected in Albers and converted to SVG paths. Alaska and Hawaii are insets. Coastlines and islands are simplified.
- [States and capitals](https://gardenpark.ggusd.us/media/1032/states-and-capitals-list.pdf) and [50states.com](https://www.50states.com/tools/thelist.htm)
- [Statehood dates](https://statesymbolsusa.org/symbol-official-item/national-us/statehood-date/date-statehood), [state history](https://www.history.com/topics/us-states) and [historical parks](https://www.nps.gov/subjects/heritagetravel/national-parks.htm)
- Nunito and Fredoka via Fontsource. Font and map license notices are included in the page.
