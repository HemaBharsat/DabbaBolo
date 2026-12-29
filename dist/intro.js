// Short illustrated tour. The board is already rendered behind the curtain.
const pace=1.25;
const steps=[
  ['Open for orders',1350],
  ['Taking orders',1500],
  ['The cooker whistles',1500],
  ['Out for delivery',1750],
  ['Dabba delivered',1550],
  ['Welcome to DabbaBolo',1150]
];
function illustration(i){
  const pictures=[
    `<g class="openSign"><path d="M93 99 200 22l107 77"/><circle cx="200" cy="22" r="7" fill="#efae46"/>
      <rect x="70" y="90" width="260" height="116" rx="18" fill="#c57439"/>
      <rect x="70" y="83" width="260" height="116" rx="18" fill="#175443"/>
      <rect x="79" y="92" width="242" height="98" rx="12" stroke="#f9c86b" stroke-width="2"/>
      <text x="200" y="163" fill="#fff4d9" stroke="none" font-family="Georgia,serif" font-weight="bold" font-size="62" text-anchor="middle">OPEN</text></g>
      <path class="twinkle" stroke="currentColor" d="M43 118l-17-6m22-8L35 90m318 16 14-14m-8 29 18-6"/>`,
    `<g transform="rotate(-7 200 120)">
      <rect x="115" y="31" width="158" height="190" rx="11" fill="#70ab94"/>
      <rect x="122" y="24" width="158" height="190" rx="11" fill="#fff9e8"/>
      ${Array.from({length:7},(_,n)=>`<path d="M${141+n*20} 16v18" stroke-width="7"/>`).join('')}
      <path stroke="#ed946a" stroke-width="2" d="M156 44v167"/>
      <path stroke="#bbcbc2" stroke-width="2" d="M124 82h154M124 119h154M124 156h154M124 193h154"/>
      <text x="171" y="70" font-family="Georgia,serif" font-size="24" fill="#214739" stroke="none">Orders</text>
      <path d="m134 102 5 6 10-13m-15 44 5 6 10-13" stroke="#2d8763"/>
      <path d="M166 108q12-21 14-9t11 1q5 10 17 1t14 1h26M166 143q12-18 13-7t12-3q5 12 19 6h23"/>
      <path class="scribble" pathLength="1" d="M166 181q8-17 16-7t12-5q7 17 22 6t13 2h24"/>
      <g class="pencil"><path fill="#ffc456" d="m166 181 8-26 99-94q18-4 19 17l-98 94z"/><path d="m166 181 8-26 20 17z" fill="#fdd6a7"/><path d="m166 181 7-13 6 7z" fill="#193e35"/><path d="m260 74 19 17m-94 69 76-74"/></g>
      </g>`,
    `<path stroke="currentColor" d="M64 211h272M146 207v-16h108v16"/>
      <g class="cooker"><path fill="#79b8a2" d="M112 99h176v46q0 47-41 47h-94q-41 0-41-47z"/>
      <path stroke="#d5f8dc" stroke-width="6" d="M126 126v19q0 28 22 32"/>
      <path fill="#254339" d="M110 109H78q-18 0-18 16h52zm177-3h81q14 0 7 17l-88 5z"/>
      <path fill="#ffca60" d="M102 107q19-35 98-35t98 35z"/><rect x="99" y="101" width="202" height="10" rx="5" fill="#fff3cb"/>
      <path d="M200 73V52"/><g class="valve"><rect x="187" y="47" width="26" height="16" rx="5" fill="#35594d"/><path d="M191 45h18"/></g></g>
      <g class="whistle" stroke="currentColor"><path d="M184 45q-24 1-26-13t-27-10m50 32q-26 7-35-3t-25 0M221 40l9-16m-6 27 25-10m-25 21 20 2"/></g>`,
    `<path d="M15 208h370" stroke="currentColor"/>
      <g class="street" stroke="currentColor" stroke-width="2.5" opacity=".48">
      ${Array.from({length:6},(_,j)=>`<g transform="translate(${j*123} 0)"><path d="M0 207V97h57v110m0-80h44v80M9 97V74h29v23M15 115h10v15H15zM38 115h9v15h-9zM68 145h16v32H68zM9 219h60"/></g>`).join('')}</g>
      <g class="rideBy">
      ${[123,277].map(x=>`<circle cx="${x}" cy="178" r="28" fill="#25483d"/><circle cx="${x}" cy="178" r="17" fill="#fff6d7"/><g transform="translate(${x} 178)"><path class="spokes" d="M-11 0h22M0-11v22"/></g>`).join('')}
      <path fill="#70bfa4" d="M248 115h18l13 52-12 6-10-21-25 33h-68v-12H92q0-42 52-42h30l19 38h31l31-36Z"/>
      <path fill="#ffc458" d="M243 167q25-41 64 0zM248 99h24q13 9 0 19h-24z"/>
      <path d="M257 105 232 96h-11"/><rect x="108" y="123" width="76" height="13" rx="6" fill="#253e37"/>
      <rect x="83" y="75" width="57" height="47" rx="5" fill="#ffc35a"/><path d="M83 96h57m-28-21v47m-12-47v-9h22v9"/>
      <path fill="#3f5361" d="M153 110h39l24 17-9 33h-19l6-24-36-5z"/>
      <path fill="#fbc083" d="m206 157 15 5v6h-31v-11zM170 60v15l17 2 2-14q16 0 12-25h-34Z"/>
      <path fill="#ffb346" d="M160 43q-3-29 22-29 22 0 24 24h-23v15h-19z"/><path d="M185 37h27m-17 9h1"/>
      <path fill="#ef7954" d="M146 116q0-54 26-51l18 7 19 19h22v12h-30l-13-9-1 24z"/>
      <path d="m171 83 17 11"/><path stroke="#fff1c9" d="m159 107 3-21"/>
      </g>`,
    `<g class="courier"><path fill="#eb9660" d="M57 155h62q23-10 48-8h58q8 9-9 14l-59 18H57z"/>
      <path fill="#71b29d" d="M0 141h93v53H0"/><path d="M79 142v52"/>
      <g class="parcel"><rect x="140" y="53" width="120" height="92" rx="8" fill="#ffbf59"/>
      <path fill="#ffdf86" d="M134 49h132v26H134z"/><path d="M188 49v96h24V49" fill="#fff1bd"/>
      <path d="M200 49q-40-2-29-19t29 19q17-36 29-19t-29 19" fill="#f17d54"/>
      <circle cx="200" cy="103" r="20" fill="#19624e"/><path stroke="#fff6da" d="m190 103 7 7 14-16"/></g></g>
      <g class="receiver"><path fill="#d58a5e" d="m335 147-39-2-31-20q-18-10-19 3l22 20-62 8q-11 7 3 14l57 15 69-5z"/>
      <path fill="#aa99e4" d="M400 134h-80v58h80"/><path d="M335 135v57"/></g>
      <path stroke="currentColor" class="twinkle" d="m111 66-17-8m24-3-9-18m175 24 17-15m-12 29 24-5"/>`
  ];
  return `<svg viewBox="0 0 400 236" fill="none" stroke="#1b4037" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${pictures[i]}</svg>`;
}

export function showIntro(replay=false){
  const key='dabbabolo.intro.seen';
  if(!replay){
    try{
      if(localStorage.getItem(key))return;
      localStorage.setItem(key,'1');
    }catch{return}
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  if(reduced.matches||document.documentElement.dataset.motion==='off'||document.querySelector('dialog[open]'))return;
  const stage=document.createElement('dialog');
  stage.className='firstRun';
  stage.style.setProperty('--pace',pace);
  stage.setAttribute('aria-label','Welcome to DabbaBolo');
  stage.innerHTML=`<div class="backcloth"><div class="storyBrand">DabbaBolo</div>
    <div class="storyFrame" role="img"></div><div class="reel" aria-hidden="true">${steps.slice(0,-1).map(()=>'<i></i>').join('')}</div></div>
    <div class="drape"></div><div class="drape right"></div>
    <button type="button" autofocus>Skip intro</button>`;
  document.body.append(stage);
  let timer,index=0;
  const finish=()=>stage.close();
  stage.onclose=()=>{
    clearTimeout(timer);
    reduced.removeEventListener('change',finish);
    stage.remove();
  };
  stage.querySelector('button').onclick=finish;
  reduced.addEventListener('change',finish);
  stage.showModal();
  function advance(){
    if(!stage.open)return;
    const [label,duration]=steps[index];
    if(index===steps.length-1){
      stage.classList.add('unveil');
    }else{
      const frame=stage.querySelector('.storyFrame');
      frame.setAttribute('aria-label',label);
      frame.innerHTML=illustration(index);
      stage.querySelectorAll('i')[index].className='seen';
    }
    index++;
    timer=setTimeout(index===steps.length?finish:advance,duration*pace);
  }
  advance();
}

