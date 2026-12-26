// Checks every answer in the sample game against a second calculation. Run: node demo/check.js
const fs=require('fs'),path=require('path'),assert=require('assert');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n');
const html=read('index.html');
const src=html.split('// ==== DATA AND MATHS')[1].split('// ==== END DATA ====')[0];
const {FRESH,BANK,GLOSS,FORMULAS,SAME_NUMBER,EQUAL,EXPR,GATE,TOPIC,halve,places}=new Function('//'+src+'\nreturn{FRESH,BANK,GLOSS,FORMULAS,SAME_NUMBER,EQUAL,EXPR,GATE,TOPIC,halve,places}')();

// Reference truth tables for rows 00, 01, 10, 11, written by hand
const REF={AND:'0001',OR:'0111',XOR:'0110',NAND:'1110',NOR:'1000'};
const ref=(g,a,b)=>+REF[g][a*2+b],b2=s=>parseInt(s,2),same=(a,b,m)=>assert.strictEqual(a,b,m);
for(const g in REF)for(const a of[0,1])for(const b of[0,1])same(GATE[g](a,b),ref(g,a,b),g);
same(GATE.NOT(0),1);same(GATE.NOT(1),0);
for(let n=1;n<256;n++){same(halve(n).map(s=>s[1]).reverse().join(''),n.toString(2));same(places(n).split(' + ').reduce((s,x)=>s+ +x,0),n)}

// Generated questions: work the answer out again from the question text alone
const SOLVE=[
 [/^Write ([01]+)₂ in decimal/,m=>b2(m[1])],
 [/^Write (\d+) in binary/,m=>+BigInt(m[1]).toString(2)],
 [/^Write ([\dA-F]+)₁₆ in decimal/,m=>parseInt(m[1],16)],
 [/^How many different values can (\d+) bits/,m=>1<<m[1]],
 [/^([01]+)₂ \+ ([01]+)₂ = \?/,(m,s)=>{s.sum=b2(m[1])+b2(m[2]);return+s.sum.toString(2)}],
 [/^A = (\d), B = (\d)\. What is A (\w+) B/,(m,s)=>s.prev=ref(m[3],+m[1],+m[2])],
 [/^Same A and B, and C = (\d)\. What is \(A \w+ B\) (\w+) C/,(m,s)=>ref(m[2],s.prev,+m[1])],
 [/^On how many .* does (\w+) give 1/,m=>[...REF[m[1]]].filter(x=>x==='1').length],
 [/^How many rows does a truth table with (\d+) inputs/,m=>1<<m[1]],
 [/^Full adder: A = (\d), B = (\d), carry in = (\d)/,(m,s)=>{s.ones=[m[1],m[2],m[3]].filter(x=>x==='1').length;return[0,1,0,1][s.ones]}],
 [/^Same full adder\. Carry out/,(m,s)=>[0,0,1,1][s.ones]],
 [/^Does that answer fit in 4 bits/,(m,s)=>s.sum>15?0:1]];
const solve=(q,s)=>{for(const[re,f]of SOLVE){const m=q.match(re);if(m)return f(m,s)}throw Error('No second calculation for: '+q)};
let made=0;
for(const[id,F]of Object.entries(FRESH))for(let i=0;i<5000;i++){const v=F.make(),s={},work=[...F.work(v).matchAll(/<b>([\w]+)₂?<\/b>/g)].map(m=>m[1]);
 F.rows(v).forEach(([q,a,tol,hint],k)=>{const want=solve(q,s);same(a,want,`${id}: ${q}`);same(tol,0);assert(hint,q);same(+work[k],want,`${id} worked solution: ${q}`);made++})}

// Drag games
const value=t=>/₁₆$/.test(t)?parseInt(t,16):/₂$/.test(t)?b2(t):t.split('+').reduce((s,x)=>s+ +x,0);
for(const[k,a]of Object.entries(SAME_NUMBER))for(const t of a)k==='none'?assert(!(value(t)in SAME_NUMBER)):same(value(t),+k,t);
// expressions: turn the text into JavaScript and compare all four rows
const js=t=>t.replace(/^A NAND B$/,'!(A&&B)').replace(/^A NOR B$/,'!(A||B)').replace(/⊕/g,'^').replace(/·/g,'&&').replace(/\+/g,'||').replace(/¬/g,'!');
const row4=t=>{const f=Function('A','B',`return+!!(${js(t)})`);return[f(false,false),f(false,true),f(true,false),f(true,true)].join('')};
const boxes=Object.keys(EQUAL).filter(k=>k!=='none').map(row4);same(new Set(boxes).size,boxes.length);
for(const[k,a]of Object.entries(EQUAL)){if(k!=='none')same(row4(k),[0,1,2,3].map(i=>+!!EXPR[k](i>>1,i&1)).join(''));
 for(const t of a){k==='none'?assert(!boxes.includes(row4(t))):same(row4(t),row4(k),t);same(row4(t),[0,1,2,3].map(i=>+!!EXPR[t](i>>1,i&1)).join(''),t)}}

// Quiz: expected answers worked out separately, in the same order as BANK
const QUIZ=[0b10110,+(45).toString(2),'0111₂',2**8-1,'Last to first','1111₂','XOR','OR',2**4,'NOT A',1,'¬A · ¬B','AND','1 and 1',+(0b1011+0b0110).toString(2),'Their truth tables match on every row'];
same(BANK.length,QUIZ.length);
BANK.forEach(([t,q,o,a,ex,hint],i)=>{same(Array.isArray(o)?o[a]:o,QUIZ[i],q);assert(TOPIC[t]&&ex&&hint,q);if(Array.isArray(o)){same(new Set(o).size,4);assert(a<4)}});
assert(GLOSS.every(g=>g[0]&&g[1]&&TOPIC[g[2]]));same(new Set(GLOSS.map(g=>g[0])).size,GLOSS.length);same(new Set(GLOSS.map(g=>g[1])).size,GLOSS.length);assert(FORMULAS.every(f=>f.length===4));

// The page shows the same notes as notes.md and loads nothing from another site
same(html.split('id="syllabus">\n')[1].split('</script>')[0].replaceAll('\\u003c','<'),read('notes.md'),'index.html and notes.md differ');
assert(!/https?:\/\/(?!www\.w3\.org\/2000\/svg)/.test(html),'external address in index.html');
// Engine, in the sample and in the template it was made from
for(const f of['index.html','../skill/template/game-template.html']){const page=read(f),fmt=new Function(page.match(/^const fmt=.*$/m)[0]+'\nreturn fmt')();
 for(const[v,t]of[[101100,'101100'],[-101100,'-101100'],[1011001110001111,'1011001110001111'],[123456.789,'123456.789'],[0.123456,'0.1235'],[0,'0'],[6.022e23,'6.022e+23'],[1.6e-19,'1.600e-19']])same(fmt(v),t,f);
 // a game restored before it is on the page must wait for its card, or it gets a second Done tag
 let tags=0;const el={isConnected:false,closest:()=>null,classList:{toggle(){}},querySelector:()=>tags||null,prepend(){tags++}};
 const upd=new Function('DONE','P','h',page.match(/^function updDone[^]*?tag\.remove\(\)}/m)[0]+'}\nreturn updDone')([[el,'x']],{x:1},()=>0);
 upd();same(tags,0,f);el.isConnected=true;upd();upd();same(tags,1,f)}
console.log(`all demo checks passed (${made} generated questions)`);
