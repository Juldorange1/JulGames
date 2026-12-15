/* Compare les quatre sortes de gardes (un robot expert qui n'en achète qu'une) */
const {play}=require('./robots.js');
for(const only of ['garde','archer','mage','givre',null]){let w=[],p=[];for(let i=0;i<14;i++){const r=play('gameplay1','expert',500+i,{},only?{only}:{});w.push(r.w);p.push(r.pts);}
  w.sort((a,b)=>a-b);p.sort((a,b)=>a-b);console.log(only||'mélange','vague',w[7],'min',w[0],'points',Math.round(p[7]));}
