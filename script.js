const main=document.querySelector('main');
let current='';
const original=new WeakMap();
function layoutDesktop(page,width,height,short){
  const route=current.slice(2);
  const gallery=['works','branding','graphic','web'].includes(route);
  const scale=short?Math.min(width/1512,height/982):width/1512;
  const W=width/scale,H=height/scale;
  const unit=Math.min(width/1910,height/982)/scale;
  const inset=Math.min(width*.023/scale,44*unit);
  if(!original.has(page))original.set(page,parseFloat(page.style.height));
  const total=short?H:Math.max(H,gallery?original.get(page):65+(original.get(page)-65)*(W-304-inset)/1066);
  main.style.height=(short?height:Math.ceil(total*scale))+'px';
  Object.assign(page.style,{width:W+'px',height:total+'px',transform:'scale('+scale+')',left:'0',top:'0'});
  for(const node of page.children){
    if(!original.has(node))original.set(node,[parseFloat(node.style.left),parseFloat(node.style.top),parseFloat(node.style.width)]);
    const [x,y,w]=original.get(node);
    const place=(left,top,k=1)=>{
      node.style.left=left+'px';
      node.style.top=top+'px';
      if(!node.classList.contains('card'))node.style.transform='scale('+k+')';
    };
    const menu=[117,178.23,239.45].findIndex(v=>Math.abs(y-v)<1);
    if(x===41 && y<40)place(inset-3*unit,H*.035,unit);
    else if(x===35 && menu>=0)place(inset-10*unit,H*.12+menu*59*unit,unit);
    else if(x<32 && y>=920)place(inset-20*unit,total-62*unit,unit);
    else if(route==='home'){
      if(y<150)place(W-inset-943,y-10+H*.012);
      else place(W-inset-(1471-x),H-(982-y));
    }else if(route==='contact')place((W-w)/2,(H-388)/2);
    else if(route==='cv'){
      if(x>1200)place(W-inset-w,H-123);
      else place(W*.25,y+(H-982)*.45);
    }else if(gallery){
      place((W-635)/2+(x-295),y);
    }else{
      // One common content column for copy, project images, and video.
      const contentScale=(W-304-inset)/1066;
      place((route==="packit"?252:304)+(x-304)*contentScale,65+(y-65)*contentScale,contentScale);
    }
  }
}

const navigation=document.createElement('section');
navigation.id='navigation';
document.body.insertBefore(navigation,main);
const labels=['hyokyungoh','About','Works','Contact'];
function syncMenu(page){
 const mobile=current.startsWith('1-');
 const links=labels.map(label=>page.querySelector(':scope > a[aria-label="'+label+'"]'));
 if(navigation.dataset.mode!==current[0]){
   navigation.replaceChildren(...links.map(a=>a.cloneNode(true)));
   navigation.dataset.mode=current[0];
 }
 links.forEach(a=>a.hidden=true);
 const w=innerWidth,h=innerHeight;
 const scale=mobile?Math.min(w/402,h/881):Math.min(w/1910,h/982);
 const inset=Math.min(w*.023,44*scale);
 const snap=n=>Math.round(n*devicePixelRatio)/devicePixelRatio;
 Array.from(navigation.children).forEach((a,i)=>{
   const x=mobile?(w-402*scale)/2+(i?20:25)*scale:inset-(i?10:3)*scale;
   const y=mobile?(i?118+(i-1)*41.33:65)*scale:i?h*.12+(i-1)*59*scale:h*.035;
   Object.assign(a.style,{left:snap(x)+'px',top:snap(y)+'px',transform:'scale('+scale+')'});
 });
}
const playback=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
   if(!target.isConnected)continue;
   if(isIntersecting){if(!target.hasAttribute('src') && target.dataset.src)target.src=target.dataset.src;
   target.muted=true;target.play().catch(()=>{})}
   else target.pause();
 }
});

function fit(){
  const page=main.firstElementChild;
  syncMenu(page);
  const about=/-(home|about|cv|contact|branding|web|graphic)$/.test(current);
  document.documentElement.classList.toggle('single-screen',about);
  const w=parseFloat(page.style.width), h=parseFloat(page.style.height);
  const available=Math.floor(Math.min(innerHeight,window.visualViewport?.height||innerHeight));
  if(current==='0-about'){
    layoutAbout(page,main.clientWidth,available);
    return;
  }
  if(current.startsWith('0-')){
    layoutDesktop(page,main.clientWidth,available,about);
    return;
  }
  const scale=Math.min(main.clientWidth/w,about?available/h:Infinity);
  page.style.transform='scale('+scale+')';
  page.style.left=Math.max(0,(main.clientWidth-w*scale)/2)+'px';
  page.style.top=(about?Math.max(0,(available-h*scale)/2):0)+'px';
  main.style.height=(about?available:h*scale)+'px';
}
function show(){
  const prefix=innerWidth<=740?'1-':'0-';
  const template=document.getElementById(prefix+location.hash.slice(1))||document.getElementById(prefix+'home');
  if(current===template.id)return fit();
  current=template.id;
  playback.disconnect();
  main.querySelectorAll("video").forEach(v=>v.pause());
  main.replaceChildren(template.content.cloneNode(true));
  fit();
  scrollTo(0,0);
  main.querySelectorAll("video[data-play]").forEach(v=>playback.observe(v));
  const card=main.querySelector('.card');
  if(!card)return;
  const faces=card.querySelectorAll('.face'),button=card.querySelector('button');
  let side=0, turning=false;
  function swap(){
    faces[side].hidden=true;
    side=1-side;
    faces[side].hidden=false;
    button.setAttribute('aria-pressed',String(!!side));
  }
  button.onclick=async()=>{
    if(turning)return;
    if(!card.animate || matchMedia('(prefers-reduced-motion: reduce)').matches)return swap();
    turning=true;
    const turn=(start,end,easing)=>card.animate(
      [{transform:'rotateY('+start+'deg)'},{transform:'rotateY('+end+'deg)'}],
      {duration:145,easing,fill:'forwards'}
    );
    const direction=side?-1:1;
    const first=turn(0,90*direction,'ease-in');
    let last;
    try{
      await first.finished;
      swap();
      last=turn(-90*direction,0,'ease-out');
      first.cancel();
      await last.finished;
    }finally{
      first.cancel();
      last?.cancel();
      turning=false;
    }
  };
}
addEventListener('resize',show);
addEventListener('hashchange',show);
show();
main.addEventListener('click',event=>{
  const project=event.target.closest('.project');
  if(innerWidth<=740 && project && event.target.closest('.variant') && !project.classList.contains('selected')){
    event.preventDefault();
    main.querySelectorAll('.selected').forEach(item=>item.classList.remove('selected'));
    project.classList.add('selected');
  }
});

window.visualViewport?.addEventListener('resize',fit);

// Desktop About: anchor the navigation to the window, and center each content row independently.
function layoutAbout(page,width,height){
  main.style.height=height+'px';
  Object.assign(page.style,{width:width+'px',height:height+'px',left:'0',top:'0',transform:'none'});
  const [logo,name,photos,description,...menu]=page.children;
  const unit=Math.min(width/1910,height/982);
  const inset=Math.min(width*.023,44*unit);
  const place=(node,x,y,scale)=>{
    Object.assign(node.style,{left:x+'px',top:y+'px',transform:'scale('+scale+')'});
  };
  place(logo,inset-3*unit,height*.035,unit);
  menu.forEach((item,i)=>place(item,inset-10*unit,height*.12+i*59*unit,unit));
  place(name,(width-319*unit)/2,height*.342,unit);
  const rowScale=Math.min(width*.88/1448,height*.278/270);
  place(photos,(width-1448*rowScale)/2,height*.658-135*rowScale,rowScale);
  const textScale=Math.min(width*.86/1405,height*.154/151);
  place(description,(width-1405*textScale)/2,height*.963-151*textScale,textScale);
}
