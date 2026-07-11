// ── BG ──
const bgC=document.getElementById('bg-canvas'),bgX=bgC.getContext('2d');
function resizeBg(){bgC.width=innerWidth;bgC.height=innerHeight;}
resizeBg();window.addEventListener('resize',resizeBg);
const pts=Array.from({length:50},()=>({x:Math.random(),y:Math.random(),r:Math.random()*.7+.15,vx:(Math.random()-.5)*.12,vy:(Math.random()-.5)*.12,a:Math.random(),da:(Math.random()-.5)*.005,c:Math.random()>.5?'201,168,76':'201,107,138'}));
function drawBg(){const W=bgC.width,H=bgC.height;bgX.clearRect(0,0,W,H);pts.forEach(p=>{p.x+=p.vx/W;p.y+=p.vy/H;p.a+=p.da;if(p.a<.05||p.a>.82)p.da*=-1;if(p.x<0)p.x=1;if(p.x>1)p.x=0;if(p.y<0)p.y=1;if(p.y>1)p.y=0;const px=p.x*W,py=p.y*H,g=bgX.createRadialGradient(px,py,0,px,py,p.r*6);g.addColorStop(0,`rgba(${p.c},${p.a})`);g.addColorStop(1,`rgba(${p.c},0)`);bgX.beginPath();bgX.arc(px,py,p.r*6,0,Math.PI*2);bgX.fillStyle=g;bgX.fill();});requestAnimationFrame(drawBg);}
drawBg();

// ── DATE ──
const now=new Date();
const months=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
document.getElementById('letter-date').textContent=`${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;

// ── LETTER TEXT ──
// Uses special markers: [M]=Mazen [L]=Malak [A]=Abu Leila [O]=Om Leila
const LETTER_PARTS = [
  {text:'يا ملك…\n\nبكتبلك الخطاب ده وأنا مش عارف من فين أبدأ.\n\nبس هبدأ من الأول:\n\nأنا ', type:'text'},
  {text:'مازن', type:'mazen'},
  {text:'… واللي إنتِ عارفاه باسم ', type:'text'},
  {text:'أبو ليلي', type:'abu'},
  {text:'.', type:'text'},
  {text:'\n\nوإنتِ يا ', type:'text'},
  {text:'ملك', type:'malak'},
  {text:'… يا ', type:'text'},
  {text:'أم ليلي', type:'om'},
  {text:'.\n\nإحنا اتنين اللي مالناش ثالث.\n\n', type:'text'},
  {text:'مازن', type:'mazen'},
  {text:' و', type:'text'},
  {text:'ملك', type:'malak'},
  {text:'.\n', type:'text'},
  {text:'أبو ليلي', type:'abu'},
  {text:' و', type:'text'},
  {text:'أم ليلي', type:'om'},
  {text:'.\n\nأنا بحبك يا ', type:'text'},
  {text:'ملك', type:'malak'},
  {text:' بشكل مش قادر أوصفه.\nحبك غير حياتي.\nوأنا ', type:'text'},
  {text:'مازن', type:'mazen'},
  {text:' اللي ممتنن إن ربنا رزقني بيكِ.\n\nكل يوم بصحى وأول حاجة في بالي اسمك:\n', type:'text'},
  {text:'ملك', type:'malak'},
  {text:'.\n\nوكل يوم بنام وآخر فكرة في بالي إنك:\n', type:'text'},
  {text:'أم ليلي', type:'om'},
  {text:' اللي هتكملي حياة ', type:'text'},
  {text:'أبو ليلي', type:'abu'},
  {text:'. 💗\n\nأنا بحبك.\nوهفضل أحبك.\nدايمًا. 🌙', type:'text'},
];

// ── TYPING ──
const bodyEl   = document.getElementById('letter-body');
const cursorEl = document.getElementById('cursor-el');
const signoff  = document.getElementById('letter-signoff');
const actions  = document.getElementById('letter-actions');

const SPEED = 28; // ms per char

function buildSpan(text, type){
  if(type==='text') return document.createTextNode(text);
  const s=document.createElement('span');
  s.textContent=text;
  if(type==='mazen')  s.className='name-mazen';
  if(type==='malak')  s.className='name-malak';
  if(type==='abu')    s.className='name-abu';
  if(type==='om')     s.className='name-om';
  return s;
}

function typeAll(){
  bodyEl.innerHTML='';
  bodyEl.appendChild(cursorEl);
  cursorEl.classList.remove('hidden');
  signoff.hidden=true;
  actions.style.display='none';

  let partIdx=0, charIdx=0;
  const nodes=[];

  function tick(){
    if(partIdx>=LETTER_PARTS.length){
      // done
      cursorEl.classList.add('hidden');
      signoff.hidden=false;
      actions.style.display='flex';
      spawnHearts();
      return;
    }

    const part=LETTER_PARTS[partIdx];
    const text=part.text;

    if(charIdx===0){
      // create new node
      if(part.type==='text'){
        const tn=document.createTextNode('');
        bodyEl.insertBefore(tn, cursorEl);
        nodes.push({node:tn, text, type:'text'});
      } else {
        const s=document.createElement('span');
        s.className = part.type==='mazen'?'name-mazen':part.type==='malak'?'name-malak':part.type==='abu'?'name-abu':'name-om';
        s.textContent='';
        bodyEl.insertBefore(s, cursorEl);
        nodes.push({node:s, text, type:'span'});
      }
    }

    const current=nodes[nodes.length-1];
    const ch=text[charIdx];
    if(current.type==='text') current.node.textContent+=ch;
    else current.node.textContent+=ch;

    charIdx++;
    if(charIdx>=text.length){ charIdx=0; partIdx++; }

    // scroll letter into view
    cursorEl.scrollIntoView({block:'nearest'});

    setTimeout(tick, ch==='\n'?120:SPEED);
  }
  tick();
}

// ── ENVELOPE OPEN ──
const env=document.getElementById('envelope');
const paper=document.getElementById('letter-paper');
const tapHint=document.getElementById('tap-hint');
let envOpened=false;

function openEnvelope(){
  if(envOpened)return;
  envOpened=true;
  env.classList.add('opened');
  tapHint.style.display='none';

  spawnFloats(['💌','💗','✨','🌙'],14);

  setTimeout(()=>{
    env.style.transition='opacity .6s ease, transform .6s ease';
    env.style.opacity='0';
    env.style.transform='scale(.9) translateY(-10px)';
    setTimeout(()=>{
      env.style.display='none';
      paper.style.display='block';
      document.getElementById('letter-actions').style.display='none';
      // slight delay before typing starts
      setTimeout(typeAll, 400);
    },600);
  },800);
}

env.addEventListener('click', openEnvelope);
env.addEventListener('touchstart',e=>{e.preventDefault();openEnvelope();},{passive:false});

// ── AGAIN ──
document.getElementById('btn-again').addEventListener('click',typeAll);

// ── SAVE ──
document.getElementById('btn-save-letter').addEventListener('click',()=>{
  // Simple text download
  let txt='خطاب من مازن إلى ملك\n';
  txt+='—'.repeat(30)+'\n\n';
  txt+='يا ملك… يا أم ليلي،\n\n';
  txt+='بكتبلك الخطاب ده وأنا مش عارف من فين أبدأ.\n';
  txt+='بس هبدأ من الأول:\n\n';
  txt+='أنا مازن… واللي إنتِ عارفاه باسم أبو ليلي.\n';
  txt+='وإنتِ يا ملك… يا أم ليلي.\n\n';
  txt+='إحنا اتنين اللي مالناش ثالث.\n';
  txt+='مازن وملك. أبو ليلي وأم ليلي.\n\n';
  txt+='أنا بحبك يا ملك بشكل مش قادر أوصفه.\n';
  txt+='حبك غير حياتي.\n\n';
  txt+='وأنا مازن اللي ممتنن إن ربنا رزقني بيكِ.\n\n';
  txt+='كل يوم بصحى وأول حاجة في بالي اسمك: ملك.\n';
  txt+='وكل يوم بنام وآخر فكرة في بالي:\n';
  txt+='أم ليلي اللي هتكملي حياة أبو ليلي. 💗\n\n';
  txt+='أنا بحبك.\nوهفضل أحبك.\nدايمًا. 🌙\n\n';
  txt+='—'.repeat(30)+'\n';
  txt+='بكل حب وشوق، مازن — أبو ليلي 🌙';

  const blob=new Blob([txt],{type:'text/plain;charset=utf-8'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download='خطاب-مازن-لملك.txt';
  a.click();
  spawnFloats(['💗','📜','✨'],10);
});

// ── FLOATS ──
function spawnFloats(syms,count){
  for(let i=0;i<count;i++){
    setTimeout(()=>{
      const h=document.createElement('div');h.className='float-p';
      h.textContent=syms[Math.floor(Math.random()*syms.length)];
      h.style.cssText+=`left:${10+Math.random()*80}vw;font-size:${.8+Math.random()*1.1}rem;animation-duration:${2.2+Math.random()*2.2}s;`;
      document.body.appendChild(h);setTimeout(()=>h.remove(),5000);
    },i*150);
  }
}
function spawnHearts(){spawnFloats(['💗','🌙','✨','💌','📜'],20);}