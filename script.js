const main=document.querySelector('main');
let current='';
const original=new WeakMap();
function layoutDesktop(page,width,height,short){
  const route=current.slice(2);
  const gallery=['works','branding','graphic','web'].includes(route);
  const scale=gallery?width/1440:short?Math.min(width/1512,height/982):width/1512;
  const W=width/scale,H=height/scale;
  const navScale=width/1440/scale;
  const unit=Math.min(width/1910,height/982)/scale;
  const inset=Math.min(width*.023/scale,44*unit);
  if(!original.has(page))original.set(page,parseFloat(page.style.height));
  const total=short?H:Math.max(H,original.get(page));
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
    if(x===41 && y<40)place(31.9*navScale,29.8*navScale,navScale*.745);
    else if(x===35 && menu>=0)place(25.02*navScale,(92.7+43.6*menu)*navScale,navScale*.79);
    else if(x<32 && y>=920)place(inset-20*unit,total-62*unit,unit);
    else if(route==='home'){
      if(y<150)place(W-inset-943,y-10+H*.012);
      else place(W-inset-(1471-x),H-(982-y));
    }else if(route==='contact')place((W-w)/2,(H-388)/2);
    else if(route==='cv'){
      if(x>1200)place(W-inset-w,H-123);
      else place(W*.25,y+(H-982)*.45);
    }else if(gallery){
      place(x,y);
    }else{
      place(x,y);
    }
  }
}

function fit(){
  const page=main.firstElementChild;
  const about=(current.startsWith('1-') || !['0-branding','0-web','0-graphic'].includes(current)) && /-(home|about|cv|contact|branding|web|graphic)$/.test(current);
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
  const base=main.clientWidth/w;
  const compact=/^1-(home|about|cv|contact)$/.test(current) && available>=h*base*.84;
  const scale=compact?Math.min(base,available/h):base;
  document.documentElement.classList.toggle('single-screen',compact);
  const offset=Math.max(0,(main.clientWidth-w*scale)/2);
  // Keep the four mobile header links in Packit's coordinate system.
  for(const link of page.children){
    const x=parseFloat(link.style.left), y=parseFloat(link.style.top);
    if(![65,118,159.33,200.66].includes(y)||![20,25].includes(x))continue;
    link.style.transform='translate('+((x*(base-scale)-offset)/scale)+'px,'+(y*(base-scale)/scale)+'px) scale('+(base/scale)+')';
  }
  page.style.transform='scale('+scale+')';
  page.style.left=Math.max(0,(main.clientWidth-w*scale)/2)+'px';
  page.style.top='0px';
  main.style.height=(compact?available:Math.ceil(h*scale))+'px';
}
function show(){
  const prefix=innerWidth<=740?'1-':'0-';
  const template=document.getElementById(prefix+location.hash.slice(1))||document.getElementById(prefix+'home');
  if(current===template.id)return fit();
  current=template.id;
  main.replaceChildren(template.content.cloneNode(true));
  if(current==='1-packit'){
    const grid=main.querySelector('img[src$="93d7c9203b5fd.png"]');
    const frame=grid?.closest('.crop')?.parentElement?.parentElement;
    const dots=frame?.nextElementSibling;
    if(frame && dots && parseFloat(dots.style.width)===334.02){
      const ratio=334/1060;
      grid.style.transform='matrix(1.20415,0,0,1.536,-34.16,-39.47)';
      frame.style.height=(467.43*ratio)+'px';
      frame.firstElementChild.style.height='100%';
      Object.assign(dots.style,{left:(22+12*ratio)+'px',top:(784+441.71*ratio)+'px',
        transform:'scale('+(1036*ratio/334.02)+')'});
    }
  }
  if(current==='0-packit'){
    const grid=main.querySelector('img[src$="93d7c9203b5fd.png"]');
    const panel=grid?.closest('.crop')?.parentElement?.parentElement?.parentElement;
    const dots=panel && Array.from(panel.children).find(el=>parseFloat(el.style.width)===1119.03);
    if(dots){
      const k=(panel.clientWidth-24)/1119.03;
      Object.assign(dots.style,{left:'12px',top:'2801px',transform:'scale('+k+')'});
    }
  }
  fit();
  scrollTo(0,0);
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
  const copyright=menu.pop();
  const unit=Math.min(width/1910,height/982);
  const inset=Math.min(width*.023,44*unit);
  const place=(node,x,y,scale)=>{
    Object.assign(node.style,{left:x+'px',top:y+'px',transform:'scale('+scale+')'});
  };
  const navScale=width/1440;
  place(logo,31.9*navScale,29.8*navScale,navScale*.745);
  menu.forEach((item,i)=>place(item,25.02*navScale,(92.7+43.6*i)*navScale,navScale*.79));
  place(name,(width-319*unit)/2,height*.342,unit);
  const rowScale=Math.min(width*.88/1448,height*.278/270);
  place(photos,(width-1448*rowScale)/2,height*.658-135*rowScale,rowScale);
  const textScale=Math.min(width*.86/1405,height*.154/151);
  const left=(width-1405*textScale)/2;
  const separate=left<inset+155*unit;
  const lift=separate?Math.max(0,54*unit-height*.037):0;
  place(description,left,height*.963-151*textScale-lift,textScale);
  if(lift)place(photos,(width-1448*rowScale)/2,height*.658-135*rowScale-lift,rowScale);
  place(copyright,inset-20*unit,height-62*unit,unit);
}
