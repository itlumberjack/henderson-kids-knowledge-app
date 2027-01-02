import {readFileSync,writeFileSync} from "node:fs";
const source = name => readFileSync("src/"+name,"utf8");
const font=(name,weight)=>"@font-face{font-family:"+name+";font-weight:"+weight+";font-display:swap;src:url(data:font/woff2;base64,"+readFileSync("src/fonts/"+name+".woff2","base64")+") format('woff2')}";
const page=source("page.html")
.replace("/* @fonts */",font("nunito","200 1000")+font("fredoka",600))
.replace("/* @styles */",source("style.css")+source("civics.css")+source("branches.css")+source("study.css")+source("rally.css")+source("course.css"))
.replace("<!-- @map -->",source("map.svg"))
.replace("<!-- @mascot -->",source("eagle.svg"))
.replace("// @history",source("history.js"))
.replace("// @game",source("shapes.js")+source("game.js"))
.replace("<!-- @activities -->",source("activities.html").replace("<!-- @art -->",source("civics.svg")))
.replace("<!-- @branches -->",source("branches.html")+source("study.html")+source("rally.html"))
.replace("<!-- @course -->",source("course.html").replace("<!-- @guideBird -->",source("eagle.svg").replace('class="eagle"','width="146" height="121"')))
.replace("// @civics",source("lessons.js")+source("civics.js")+source("branches.js")+source("study-data.js")+source("study.js")+source("presidents.js")+source("rally.js")+source("course-model.js")+source("course.js")+"\nroute();\n")
.replace("@licenses",source("licenses.txt").replaceAll("--","—"));
writeFileSync("index.html",page);
