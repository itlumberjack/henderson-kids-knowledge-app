# State Quest

Four U.S. history and civics activities in one offline-capable HTML file. Open `index.html` in a modern browser or serve it from a static host. The app requires no installation, tracking scripts or player accounts. Source links open external sites only when selected.

## Activities

- **State map** (`#map`). Place all 50 states to collect history stories. Drag a state, tap a name and its location, or use Tab and Enter. Hints first give clues, then show the location. Zoom and pan to reach smaller states. The dates for the first 13 states indicate Constitution ratification.
- **Constitution** (`#constitution`). Try 20 questions in four chapters. Every answer gives an explanation. The study guide summarizes the Preamble, all seven articles and 27 amendments. Replay completed chapters without losing credit.
- **Three Branches Challenge** (`#branches`). Deliver 18 letters by dragging each job to a building or selecting the branch with a tap or keyboard. Explore everyday duties, a fictional sea turtle law, and checks and balances. Select a completed round to practice without losing progress.
- **Bill to law** (`#bill-to-law`). Put seven events in order for each of three fictional bills. Drag, tap a card and its destination, or use the move buttons. Check the order and use hints to correct mistakes. Each story follows a particular route, including one with two different versions and one with a veto override. The examples simplify committee and floor procedures.

Progress stays in this browser, when available, under `stateQuest-v1`, `civics-progress-v1` and `branch-mail-v1`. Start over resets only the current activity. Local file storage behavior varies by browser.

## Development

Use Node.js 18 or later. No packages are required. Edit `src/lessons.js` for the Constitution and bill activities, `src/branches.js` for the mail game, `src/history.js` for state stories, and the associated CSS, HTML, SVG and JavaScript files for the game and interface. The first answer in each source question is correct. The app shuffles choices and bill steps for play.

Run `node build.mjs` to regenerate the standalone page, then `node test.mjs` to run game logic tests. The tests use a small simulated DOM and cover all four activities, independent resets, completion, incorrect answers and saved progress. Test drag, tap, keyboard and layout changes in a browser as well.

## Sources and credits

- [Branches of the U.S. government](https://www.usa.gov/branches-of-government) and [House guide to the branches](https://www.house.gov/the-house-explained/branches-of-government)
- [U.S. Constitution](https://www.archives.gov/founding-docs/constitution-transcript), especially Article I, Section 7
- [Bill of Rights](https://www.archives.gov/founding-docs/bill-of-rights-transcript) and [Amendments 11–27](https://www.archives.gov/founding-docs/amendments-11-27)
- [House of Representatives guide to the legislative process](https://www.house.gov/the-house-explained/the-legislative-process)
- [U.S. Atlas](https://github.com/topojson/us-atlas), 2017 Census Bureau boundaries projected in Albers and converted to SVG paths. Alaska and Hawaii are insets. Coastlines and islands are simplified.
- [Statehood dates](https://statesymbolsusa.org/symbol-official-item/national-us/statehood-date/date-statehood), [state history](https://www.history.com/topics/us-states) and [historical parks](https://www.nps.gov/subjects/heritagetravel/national-parks.htm)
- Nunito and Fredoka via Fontsource. Font and map license notices are included in the page.
