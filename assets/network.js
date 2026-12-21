// Original vector artwork. Each agent instance shares the same visor, shell and dock.
(() => {
  const gradient = (id, colors, axis = 'x2="0" y2="1"') =>
    '<linearGradient id="'+id+'" '+axis+'>'+ colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
  const left = 'x2="1" y2="0"';
  const diag = 'x2=".65" y2="1"';
  const tints = {
    blue:['#99bbff','#536bff','#3445ea','#252abb','#68dafa'],
    red:['#ffac89','#ff7a58','#fe533f','#df333a','#ff6e48']
  };
  const bot = (id) => {
    const [high, mid, main, deep, led] = tints[id];
    const danger = id === 'red';
    return `
    ${gradient(id+'-rim',[deep,mid,high,mid,deep],left)}
    ${gradient(id+'-puck',[high,mid,main,deep],diag)}
    ${gradient(id+'-light',['#fff',high,mid,main],diag)}
    ${gradient(id+'-floor',['white',danger?'#fff1ed':'#eaf3ff',high],diag)}
    <g id="${id}-dock">
      <path id="${id}-tile" d="M-115 7Q-128 0 -115 -8L-17 -57Q0 -65 17 -57L115 -8Q128 0 115 7L17 57Q0 65 -17 57Z"/>
      <use href="#${id}-tile" y="26" fill="${mid}" opacity=".34" filter="url(#cloud)"/>
      <use href="#${id}-tile" y="17" fill="url(#${id}-rim)" stroke="${main}" stroke-width="2" opacity=".7"/>
      <use href="#${id}-tile" y="12" fill="url(#${id}-rim)" stroke="#fff" stroke-width="2"/>
      <path d="M-121 0v10q0 5 7 9l97 49q17 8 34 0l98-49q7-4 7-9V0" fill="url(#edge)" opacity=".94"/>
      <use href="#${id}-tile" fill="url(#${id}-floor)" stroke="white" stroke-width="3"/>
      <use href="#${id}-tile" transform="scale(.885)" fill="none" stroke="${high}" stroke-width="1.5"/>
      <ellipse cy="-2" rx="67" ry="27" fill="${main}" opacity=".28" filter="url(#cloud)"/>
      <path d="M-65 0a65 24 0 0 0 130 0" fill="none" stroke="white" stroke-width="2.5" opacity=".95"/>
      <path d="m-92 23 29 15" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
      <path d="m41 45 4 -2m5 -2.5 4 -2.2m5 -2.5 4 -2.2" stroke="${main}" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <g id="${id}-agent">
      <path d="M-47 -13Q-47 -58 -1 -62T44 -9Q40 13 -5 13T-47 -13" fill="url(#shell)" stroke="white" stroke-width="1"/>
      <path d="M-27 -23Q-4 -15 24 -23" stroke="${high}" stroke-width="2" fill="none"/>
      <rect x="-10" y="-11" width="14" height="5" rx="2.5" fill="url(#${id}-puck)"/>
      <path d="M-1 -111v-26" stroke="url(#${id}-rim)" stroke-width="5"/>
      <circle cx="-1" cy="-139" r="9" fill="url(#${id}-light)" stroke="white" stroke-width="1"/>
      <path d="M-1 -143a4 4 0 0 0-4 4" fill="none" stroke="white" stroke-linecap="round" stroke-width="2.3"/>
      <rect x="-78" y="-91" width="27" height="44" rx="13" fill="url(#${id}-puck)" transform="rotate(-4 -60 -70)"/>
      <path d="M-66 -91C-60 -118 -30 -122 0 -122S61 -117 66 -89Q72 -53 57 -39C34 -21 -37 -20 -57 -41Q-72 -56 -66 -91Z" fill="url(#shell)" stroke="#fff" stroke-width="1.75"/>
      <path d="M-60 -94Q-50 -119 1 -117" fill="none" stroke="white" stroke-width="4" stroke-linecap="round"/>
      <path d="M-60 -84Q-57 -102 -25 -103C-7 -104 31 -104 42 -91Q54 -76 44 -54C32 -35 -31 -32 -51 -47Q-65 -57 -60 -84Z" fill="url(#bezel)" stroke="white" stroke-width="2.1"/>
      <path d="M-57 -82Q-55 -99 -25 -100C-7 -101 29 -101 39 -89Q50 -76 41 -56C29 -38 -30 -36 -49 -50Q-61 -60 -57 -82Z" fill="url(#screen)"/>
      <path d="M-52 -83Q-50 -96 -24 -96Q11 -97 28 -91Q-32 -92 -52 -67Z" fill="#d1e3ff" opacity=".15"/>
      <g fill="${led}" stroke="${led}" stroke-width="2">
        ${danger ? '<path d="M-38 -78q-4 14 8 15q9 1 10 -6zM19 -78q5 13 -6 15q-10 1 -12 -6Z" stroke-linejoin="round"/>' :
        '<rect id="eye" x="-35" y="-81" width="11" height="24" rx="5.5"/><use href="#eye" x="39"/><path d="M-31 -77v13M8 -77v13" stroke="#b2ffff" stroke-linecap="round" stroke-width="2"/>'}
      </g>
      <path d="M58 -93Q67 -84 61 -46" fill="none" stroke="white" stroke-width="2" opacity=".6"/>
      <g transform="rotate(5 66 -69)">
        <rect x="54" y="-94" width="28" height="48" rx="14" fill="url(#${id}-puck)" stroke="#fff" stroke-width="1.25"/>
        <ellipse cx="73" cy="-70" rx="10" ry="20.8" fill="url(#${id}-light)"/>
        <ellipse cx="74" cy="-69" rx="6.5" ry="15.5" fill="url(#${id}-puck)"/>
        <rect x="73" y="-76" width="3.4" height="12" rx="1.7" fill="#fff" opacity=".65"/>
      </g>
    </g>`;
  };
  const agent = (x,y,k,flipped,id='blue') =>
    `<g transform="translate(${x} ${y}) scale(${k})">
       <use href="#${id}-dock"/>
       <g class="hover-agent" style="animation-delay:-${x%7/2}s"><use href="#${id}-agent" transform="scale(${flipped?-1:1} 1)"/></g>
    </g>`;
  const route = (d, color, span=3) =>
   `<path d="${d}" stroke="white" stroke-width="6" fill="none" opacity=".94"/>
    <path d="${d}" stroke="${color}" fill="none" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="6 7" class="wire"/>
    <circle r="6" stroke="white" stroke-width="2" fill="${color}" class="packet" style="offset-path:path('${d}');animation-duration:${span}s"/>`;
  const blue='#5e7cff', red='#ff694b';
  document.getElementById('network').innerHTML = `
  <svg viewBox="0 0 660 500" fill="none" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
   <defs>
     ${gradient('edge',['#c8dcff','#fff','#ced9ff','#a0baff','#ecf4ff'],left)}
     ${gradient('screen',['#31436c','#111e43','#1e3265'],diag)}
     ${gradient('bezel',['#889ecf','#cad7f8','#fbffff'],diag)}
     <radialGradient id="shell" cx=".32" cy=".25" r=".84">
       <stop stop-color="white"/><stop offset=".52" stop-color="#f9fcff"/><stop offset=".8" stop-color="#d6e4ff"/><stop offset="1" stop-color="#9eaee3"/>
     </radialGradient>
     <filter id="cloud" x="-60%" y="-105%" width="220%" height="340%"><feGaussianBlur stdDeviation="10"/></filter>
     <filter id="little-shadow" x="-65%" y="-60%" width="230%" height="240%"><feDropShadow dx="1" dy="6" stdDeviation="6" flood-color="#273a9a" flood-opacity=".23"/></filter>
     ${bot('blue')}${bot('red')}
     <g id="star"><path d="M0 -10Q1 -1 9 0Q1 1 0 10Q-1 1 -9 0Q-1 -1 0 -10Z" fill="#7791ff"/></g>
     <g id="dot"><circle r="7.5" fill="#89acff" opacity=".35"/><circle r="4.5" fill="#6e8bff" stroke="white" stroke-width="1.5"/></g>
   </defs>
   <g stroke="#7c98f6" stroke-width="1.1">
    <ellipse cx="338" cy="282" rx="305" ry="157" transform="rotate(-10 338 282)" stroke-dasharray="5 7" opacity=".55"/>
    <ellipse cx="338" cy="282" rx="330" ry="185" transform="rotate(-10 338 282)" opacity=".18"/>
    <ellipse cx="337" cy="280" rx="244" ry="124" transform="rotate(-10 337 280)" opacity=".26"/>
   </g>
   <use href="#dot" x="44" y="271"/><use href="#dot" x="340" y="437"/><use href="#dot" x="637" y="238"/>
   <use href="#star" x="91" y="70"/><use href="#star" x="588" y="86"/><use href="#star" x="210" y="410"/>
   <circle cx="387" cy="48" r="4" fill="#8da9ff"/><circle cx="35" cy="205" r="3" fill="#c2cfff"/>
   ${route('M465 143 L308 75 Q297 70 283 77 L141 157',red,4.1)}
   ${route('M470 151 L590 214 Q601 221 590 232 L502 321',red,3.8)}
   ${route('M111 158 L44 200 Q34 206 44 214 L306 344',blue,4)}
   ${route('M121 155 L315 255', blue)}
   ${route('M463 148 L319 256', red)}
   ${route('M479 360 L357 420 Q342 427 328 419 L151 337', blue,3.9)}
   ${route('M343 279 L525 365',blue)}
   ${agent(144,165,.75,true)}
   ${agent(469,143,.84,false,'red')}
   ${agent(315,297,1.1,false)}
   ${agent(524,362,.76,false)}
   <g transform="translate(130 342)" filter="url(#little-shadow)">
    <path d="m0 -60 42 14v34Q42 22 0 43Q-42 22 -42 -12v-34Z" fill="url(#blue-light)" stroke="white" stroke-width="4"/>
    <path d="m0 -51 34 11v28Q34 16 0 34Q-34 16 -34 -12v-28Z" fill="url(#blue-puck)" stroke="#bad2ff" stroke-width="1.4"/>
    <path d="m-15 -10 10 10 21 -23" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
   </g>
   <g transform="translate(550 63) rotate(8)" filter="url(#little-shadow)">
     <path d="M-5 -26Q0 -34 6 -26L30 15Q35 25 23 25H-23Q-34 25 -29 15Z" fill="url(#red-puck)" stroke="white" stroke-width="3.2"/>
     <path d="M0 -10v14m0 9v.2" stroke="white" stroke-width="6" stroke-linecap="round"/>
   </g>
   <g transform="translate(308 86) rotate(-10)" filter="url(#little-shadow)">
    <rect x="-25" y="-17" width="50" height="35" rx="7" fill="url(#red-puck)" stroke="#fff" stroke-width="2"/>
    <path d="m-23 -13 19 16q4 3 8 0l19 -16" stroke="white" stroke-width="3"/>
   </g>
   <g transform="translate(600 280) rotate(6)" filter="url(#little-shadow)">
    <path d="M-20 -21h40q10 0 10 10v21q0 10 -10 10H0l-13 11v-11h-7q-10 0 -10 -10v-21q0 -10 10 -10Z" fill="white" stroke="#cad7ff" stroke-width="1.2"/>
    <g fill="#5471ff"><circle cx="-13" r="4"/><circle r="4"/><circle cx="13" r="4"/></g>
   </g>
  </svg>`;
})();
