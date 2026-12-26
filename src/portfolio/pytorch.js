import patches from './patches.json';
const root=document.querySelector('.lab');
const q=s=>root.querySelector(s);
const choices=[...root.querySelectorAll('.cases button')];
const demos=[
 {id:202783, area:'NCCL2 / barrier', question:'Why does the GPU stream hang?',inputs:['Block current stream','Wait on host'],
 run(fixed,input){
 const hang=!fixed&&!input;
 return {tracks:[
 ['Host',fixed?'async = true':'async = false',input?'Wait for work':fixed?'Register release':'Sync stream',hang?'Blocked':input?'Returns':'Callback ready'],
 ['GPU',input?'Barrier':'Spin kernel',input?'Work done':hang?'Needs release':'Release',hang?'Spinning':'Continues']],
 bad:hang,title:hang?'Deadlock':input?'Host wait completes':'Stream released',
 text:hang?'The barrier ignored async_op=True. The host waited for a spinning stream before it could register the callback that would release it.':input?'Waiting on the host alone skips the spinning kernel. This case does not trigger the deadlock.':'Passing opts.asyncOp lets the host register the release callback without first waiting for the stream.'};
 }},
 {id:200585,area:'NCCL2 / all_gather',question:'Do two empty tensors share storage?',inputs:['Sizes [0, 0, 4]','Sizes [4, 4, 4]'],
 run(fixed,input){
 const sizes=input?[4,4,4]:[0,0,4],ptr=sizes.map((n,i)=>n?'buffer '+String.fromCharCode(65+i):null);
 const alias=ptr[0]===ptr[1]&&(!fixed||Boolean(sizes[0]&&sizes[1]&&ptr[0]));
 return {tracks:sizes.map((n,i)=>['Rank '+i,n+' elements',ptr[i]||'nullptr',i===2?'4 values':alias?'Aliased?':n?'4 values':'Empty ✓']),
 bad:alias,title:alias?'False alias detected':'Distinct outputs recognized',
 text:alias?'Both empty outputs have null data pointers. Comparing those pointers alone sent the gather down the shared-buffer path.':input?'Each tensor has its own data buffer. Both versions choose the list-based gather.':'The fix checks for nonempty tensors and a non-null pointer before comparing addresses. Empty outputs stay separate.'};
 }},
 {id:191092,area:'Core / unravel_index',question:'What happens when a dimension is zero?',inputs:['Shape (2, 0, 3, 1)','Empty indices','Shape (2, 3)'],
 run(fixed,input){
 const shape=input===2?[2,3]:[2,0,3,1],count=input===1?0:1;
 const badShape=count>0&&shape.includes(0),crash=badShape&&!fixed;
 return {tracks:[['Input',count?'Index 0':'No indices',shape.join(' × '),badShape?'Zero axis':'Valid'],
 ['PyTorch',fixed?'Check shape':'No guard',badShape?(fixed?'Reject':'Modulo 0'):'Unravel',badShape?(fixed?'ValueError':'RuntimeError'):count?'(0, 0)':'4 empty outputs']],
 bad:crash,title:crash?'Division by zero':badShape?'Invalid shape caught early':count?'Coordinates returned':'Empty input preserved',
 text:crash?'A nonempty index reached a modulo operation with a zero dimension. It failed with a low-level runtime error.':badShape?'The fix raises a clear ValueError before any arithmetic. The shape is invalid because there is an index to convert.':count?'Index 0 maps to row 0, column 0 in a 2 × 3 tensor. Both versions agree.':'With no indices to convert, a zero dimension is allowed. The function returns one empty tensor per dimension.'};
 }}
];
let active=0, input=0, fixed=false;
function el(tag,text,style){
 const e=document.createElement(tag);e.textContent=text;if(style)e.className=style;return e;
}
function renderCode(){
 const {sha,files}=patches[active],body=q('.patchbody');
 body.replaceChildren();
 files.forEach(({filename,patch},i)=>{
  const pre=el('pre',''),code=el('code','');pre.tabIndex=0;
  pre.setAttribute('aria-label',filename+' diff');
  for(const line of patch.split('\n'))code.append(el('span',line,line[0]==='+'?'add':line[0]==='-'?'del':''));
  pre.append(code);
  body.append(el('b',i?'Regression test':'Implementation'),el('div',filename),pre)
 });
 const a=el('a','View commit '+sha.slice(0,7)+' on GitHub ↗');
 a.href='https://github.com/pytorch/pytorch/commit/'+sha;a.target='_blank';a.rel='noreferrer';body.append(a)
}
function render(){
 const d=demos[active],state=d.run(fixed,input);
 const box=q('.tracebox');box.replaceChildren();
 state.tracks.forEach(([label,...steps],i)=>{
   const row=el('div','','track');row.append(el('label',label));
   steps.forEach((t,j)=>{
     const node=el('span',t,j!==2?'':state.bad&&t!=='4 values'?'bad':'ok');
     node.style.setProperty('--n',i+2*j);row.append(node)
   });
   box.append(row)
 });
 q('.verdict').replaceChildren(el('strong',(state.bad?'×  ':'✓  ')+state.title,state.bad?'bad':'ok'),document.createTextNode(state.text));
 q('#apply').textContent=fixed?'Undo fix':'Apply fix →';
 q('.component').textContent=d.area+' · '+(fixed?'After':'Before');
 [...q('.inputs').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(input===i)))
}
function select(i){
 active=i;input=0;fixed=false;
 const d=demos[i];
 choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(j===active)));
 q('#question').textContent=d.question;
 q('#pull').href='https://github.com/pytorch/pytorch/pull/'+d.id;
 q('#pull').textContent='#'+d.id+' ↗';
 q('.inputs').replaceChildren(...d.inputs.map((name,j)=>{
 const b=el('button',name);b.onclick=()=>{input=j;render()};return b
 }));
 q('.changes').open=false;renderCode();render()
}
choices.forEach((b,i)=>b.onclick=()=>select(i));
q('#apply').onclick=()=>{fixed=!fixed;render()};
q('#replay').onclick=render;
select(0);
