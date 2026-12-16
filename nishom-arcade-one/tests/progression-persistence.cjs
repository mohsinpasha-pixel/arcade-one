// Exercise actual shared progression JS in fresh contexts and both host integrations.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..'),src=fs.readFileSync(path.join(root,'runtime/progression.js'),'utf8');
let count=0;const check=(v,msg)=>{assert.ok(v,msg);count++};
class Element{constructor(){this.children=[];this.listeners={};this.hidden=false;this.textContent=''}append(...els){this.children.push(...els)}replaceChildren(){this.children=[]}setAttribute(){}addEventListener(k,f){this.listeners[k]=f}}
const key='nishomDedicatedChallenge25',data={oldEdition:'unchanged'};
const storage={getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v};
function context(localStorage=storage){const c=vm.createContext({localStorage,document:{createElement:()=>new Element()},choice:0});vm.runInContext(src,c);return expression=>vm.runInContext(expression,c)}
const a=context();
check(a('selectedLevel25("snake")')===1,'fresh starts at Starter');
const panel=a('makeChallengePanel25(n=>choice=n)');panel.show('snake',3);panel.finish(false);
check(a('selectedLevel25("snake")')===3,'selected level remembered after loss');
check(!a('clearedLevel25("snake",3)'),'loss never marks completion');
check(panel.root.children[2].hidden,'loss offers no forced advancement');
panel.show('snake',2);panel.finish(true);
check(a('clearedLevel25("snake",2)'),'verified win marks selected level');
check(!a('clearedLevel25("snake",1)'),'unplayed lower level remains unmarked');
check(panel.root.children[0].children[0].children[1].textContent.includes('Cleared'),'visible accessible completion label');
check(!panel.root.children[2].hidden,'Next level offered voluntarily');
panel.root.children[2].listeners.click();check(a('choice')===3,'normal Next level action');
const b=context();check(b('selectedLevel25("snake")')===2&&b('clearedLevel25("snake",2)'),'fresh app context restores selection and clear');
check(b('selectedLevel25("blocks")')===1,'independent game preference');
b('saveChallenge25("sudoku",3,true)');a('saveChallenge25("snake",3,true)');
const c=context();check(c('clearedLevel25("sudoku",3)')&&c('clearedLevel25("snake",2)')&&c('clearedLevel25("snake",3)'),'two contexts retain different wins');
panel.show('snake',1);check(panel.root.children[0].children[0].children.length===3,'all levels still unlocked');
panel.show('billu',1);panel.finish(false);check(!JSON.parse(data[key]).billu,'Milo persists no challenge data');
check(data.oldEdition==='unchanged','stable edition preferences unaffected');
check(Object.keys(data).length===2,'only one dedicated local key written');
const parsed=JSON.parse(data[key]);check(Object.values(parsed).every(x=>Object.keys(x).sort().join(',')==='cleared,selected'),'minimal stored schema');
const broken={getItem:()=>'{oops',setItem(){throw Error('blocked')}},d=context(broken);
d('saveChallenge25("road",2,true)');check(d('selectedLevel25("road")')===2&&d('clearedLevel25("road",2)'),'blocked storage still plays with in-session progress');
const bad={getItem:()=>JSON.stringify({snake:{selected:9,cleared:-1},billu:{selected:1,cleared:7},unknown:{selected:2,cleared:7}}),setItem(){}};
const e=context(bad);check(e('selectedLevel25("snake")')===3&&!e('clearedLevel25("snake",3)'),'corrupt flags cannot falsely mark success');check(e('Object.keys(progress25).length')===1,'unknown/free-play keys ignored');
const legacy=fs.readFileSync(path.join(root,'runtime/legacy-games.js'),'utf8'),modular=fs.readFileSync(path.join(root,'games/catalog.js'),'utf8');
check(legacy.includes('selectedLevel25(id)')&&modular.includes('selectedLevel25(game.id)'),'both production launchers use shared saved preference');
check(a('Object.keys(howToRules25).length')===25,'25 rule guides');
check(a('Object.keys(challengeTable25).every(id=>typeof howTo25(id)==="string"&&howTo25(id).length>35)'),'every approved title has a game-specific opening guide');
check(legacy.includes('howTo25(id)')&&modular.includes('howTo25(game.id)'),'both hosts display appropriate rules at launch');
console.log('PASS '+count+' progression persistence, reload, isolation, no-lock and corrupt-storage assertions');
