/* Pictures: sign faces come from img/signs, everything else is drawn here. */
const svg=(w,h,b,alt)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${alt}">${b}</svg>`;
const CAR=(x,y,dir,fill)=>`<g transform="translate(${x} ${y})${dir<0?' rotate(180)':''}"><rect x="-26" y="-12" width="52" height="24" rx="8" fill="${fill}"/><rect x="4" y="-9" width="11" height="18" rx="3" fill="#dff0f6"/><rect x="-20" y="-8" width="8" height="16" rx="2" fill="#dff0f6" opacity=".75"/></g>`;
const RAYS=(x,y,r,c)=>[0,45,90,135,180,225,270,315].map(a=>`<path d="M0 ${-r-5}v-7" stroke="${c}" stroke-width="3" stroke-linecap="round" transform="translate(${x} ${y}) rotate(${a})"/>`).join('');
const LIGHTS={
 red:['Traffic signal showing a steady red light',0],yellow:['Traffic signal showing a steady yellow light',1],green:['Traffic signal showing a steady green light',2],
 flashred:['Traffic signal with a flashing red light',0,1],flashyellow:['Traffic signal with a flashing yellow light',1,1],
 fya:['Traffic signal with a flashing yellow left arrow',1,1,1],dark:['Traffic signal with no lights on',-1]};
const HEX=['#e3262e','#ffc72c','#22b573'];
function light(k){
 if(k==='yellowx')return svg(120,120,`<rect x="10" y="10" width="100" height="100" rx="8" fill="#171a1b"/><path d="M34 34l52 52M86 34l-52 52" stroke="#ffc72c" stroke-width="13" stroke-linecap="round"/>`,'Lane signal showing a steady yellow X');
 if(k==='downarrow')return svg(120,120,`<rect x="10" y="10" width="100" height="100" rx="8" fill="#171a1b"/><path d="M60 28v56M36 62l24 26 24-26" fill="none" stroke="#22b573" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>`,'Lane signal showing a green arrow pointing down');
 if(k==='rr')return svg(200,130,`<rect x="94" y="20" width="12" height="110" fill="#8b9296"/><g transform="translate(100 34)"><rect x="-52" y="-8" width="104" height="16" fill="#fff" stroke="#333" transform="rotate(28)"/><rect x="-52" y="-8" width="104" height="16" fill="#fff" stroke="#333" transform="rotate(-28)"/></g><circle cx="58" cy="88" r="22" fill="#171a1b"/><circle cx="142" cy="88" r="22" fill="#171a1b"/><circle class="flash" cx="58" cy="88" r="15" fill="#e3262e"/><circle cx="142" cy="88" r="15" fill="#5b1a1d"/>`,'Railroad crossing with flashing red lights');
 const [alt,on,fl,arrow]=LIGHTS[k];
 let b='<rect x="35" y="8" width="70" height="184" rx="14" fill="#171a1b" stroke="#7c878b" stroke-width="2"/>';
 [0,1,2].forEach(i=>{const y=40+i*60,lit=i===on;
  if(arrow){b+=`<circle cx="70" cy="${y}" r="24" fill="#2a2f31"/>`;if(lit)b+=`<path class="flash" d="M85 ${y}H57M67 ${y-12}l-12 12 12 12" fill="none" stroke="${HEX[i]}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`}
  else b+=`<circle ${lit&&fl?'class="flash"':''} cx="70" cy="${y}" r="24" fill="${lit?HEX[i]:'#2f3537'}"/>`;
  if(lit&&fl)b+=`<g opacity=".9"><path d="M22 ${y-14}l-10-6M20 ${y}H7M22 ${y+14}l-10 6M118 ${y-14}l10-6M120 ${y}h13M118 ${y+14}l10 6" stroke="${HEX[i]}" stroke-width="4" stroke-linecap="round"/></g>`});
 return svg(140,200,b,alt);}
function lane(k){
 const Y='#ffc72c',W='#fff',sol=(y,c)=>`<path d="M0 ${y}H340" stroke="${c}" stroke-width="4"/>`,brk=(y,c)=>`<path d="M8 ${y}H340" stroke="${c}" stroke-width="4" stroke-dasharray="30 22"/>`;
 const you=(y)=>CAR(80,y,1,'#2f9fd0')+`<text x="116" y="${y+6}" fill="#fff" font-size="16" font-weight="700">YOU</text><path d="M160 ${y}h34m-9-7 9 7-9 7" stroke="#fff" stroke-width="3" fill="none"/>`;
 const opp=(y,d=-1)=>CAR(268,y,d,'#c9ced0')+(d<0?`<path d="M226 ${y}h-34m9-7-9 7 9 7" stroke="#fff" stroke-width="3" fill="none"/>`:'');
 const road=(h,b,alt)=>svg(340,h,`<rect width="340" height="${h}" rx="6" fill="#3d4346"/>${b}`,alt);
 if(k==='center')return road(190,sol(8,W)+sol(182,W)+sol(62,Y)+brk(70,Y)+brk(120,Y)+sol(128,Y)+opp(35)+you(155)+`<path d="M150 106v-6q0-12-14-12h-8m8-7-8 7 8 7M210 84v6q0 12 14 12h8m-8-7 8 7-8 7" stroke="#fff" stroke-width="4" fill="none"/>`,'Road with a center lane marked by solid and broken yellow lines on both sides');
 const m={brokenyellow:[brk(70,Y),'Two-way road with one broken yellow centerline'],double:[sol(66,Y)+sol(75,Y),'Two-way road with a double solid yellow centerline'],
  combomine:[sol(65,Y)+brk(76,Y),'Two-way road. The line on your side is broken yellow, the line on the far side is solid yellow'],
  combotheirs:[brk(65,Y)+sol(76,Y),'Two-way road. The line on your side is solid yellow, the line on the far side is broken yellow'],
  white:[brk(70,W),'Road with a broken white line beside your lane']}[k];
 return road(140,sol(8,k==='white'?'#3d4346':W)+sol(132,W)+m[0]+(k==='white'?'':opp(38))+you(103),m[1]);}
function hand(k){
 const arm={left:'M62 78H14',right:'M62 78H26V34',stop:'M62 78H26v44'}[k],tip={left:[12,78],right:[26,32],stop:[26,124]}[k];
 return svg(220,160,`<path d="${arm}" stroke="#2f7fae" stroke-width="13" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${tip[0]}" cy="${tip[1]}" r="8.5" fill="#d9a27c"/>
 <path d="M78 66q6-34 24-36h52q18 2 24 36z" fill="#a4262c"/><path d="M90 62q5-22 16-23h44q11 1 16 23z" fill="#cfe5ee"/><rect x="62" y="62" width="132" height="58" rx="14" fill="#c8323a"/><rect x="70" y="80" width="24" height="13" rx="4" fill="#ffd9d0"/><rect x="162" y="80" width="24" height="13" rx="4" fill="#ffd9d0"/><rect x="106" y="90" width="44" height="17" rx="3" fill="#fff"/><rect x="72" y="118" width="22" height="20" rx="4" fill="#22282a"/><rect x="162" y="118" width="22" height="20" rx="4" fill="#22282a"/>`,'Car seen from behind. The driver\'s left arm is '+{left:'straight out',right:'bent upward',stop:'bent downward'}[k]);}
const DRAWN={
 bus:()=>svg(300,150,`<rect y="126" width="300" height="24" fill="#3d4346"/><path d="M30 34h190q22 0 26 24l6 22q14 2 14 14v24H30z" fill="#ffc72c"/><path d="M30 92h236" stroke="#22282a" stroke-width="4"/>${[42,78,114,150].map(x=>`<rect x="${x}" y="48" width="28" height="24" rx="3" fill="#cfe5ee"/>`).join('')}<path d="M190 48h26q12 0 16 28h-42z" fill="#cfe5ee"/><circle cx="76" cy="120" r="16" fill="#22282a"/><circle cx="222" cy="120" r="16" fill="#22282a"/><circle cx="76" cy="120" r="6" fill="#8b9296"/><circle cx="222" cy="120" r="6" fill="#8b9296"/><circle class="flash" cx="44" cy="34" r="7" fill="#e3262e"/><circle class="flash" cx="214" cy="34" r="7" fill="#e3262e"/><path d="M184 98h-16" stroke="#22282a" stroke-width="4"/><path d="M142 88h16l11 11v16l-11 11h-16l-11-11V99z" transform="translate(0 -10)" fill="#d8232b" stroke="#fff" stroke-width="2"/><text x="150" y="101" text-anchor="middle" font-size="11" font-weight="700" fill="#fff">STOP</text>`,'School bus with red lights flashing and stop arm out'),
 smv:()=>svg(150,130,`<path d="M75 8l66 110H9z" fill="#c4202a" stroke="#c4202a" stroke-width="10" stroke-linejoin="round"/><path d="M75 34l42 70H33z" fill="#ff7a1a"/>`,'Orange triangle with a red border'),
 skid:()=>svg(260,170,`<rect width="260" height="170" rx="6" fill="#4a5357"/><path d="M130 6v158" stroke="#fff" stroke-width="3" stroke-dasharray="18 14" opacity=".5"/><g transform="translate(156 80) rotate(24)"><rect x="-19" y="-40" width="38" height="80" rx="11" fill="#2f9fd0"/><rect x="-14" y="-22" width="28" height="15" rx="4" fill="#dff0f6"/><rect x="-13" y="18" width="26" height="11" rx="3" fill="#dff0f6" opacity=".8"/></g><path d="M108 128H52m14-11-14 11 14 11" stroke="#ffc72c" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><text x="10" y="108" fill="#fff" font-size="15" font-weight="700">rear slides left</text><text x="190" y="36" fill="#fff" font-size="15">front</text>`,'Car from above. The rear is sliding to the left'),
 hill:()=>svg(300,160,`<path d="M0 150L300 60V160H0z" fill="#3d4346"/><path d="M0 146L300 56" stroke="#c9ced0" stroke-width="9"/><g transform="translate(150 84) rotate(-16.7)"><path d="M-46-8q3-6 14-8l12-16q3-3 8-3h22q6 0 10 5l12 14q14 2 16 12v8h-94z" fill="#c8323a"/><path d="M-14-18l8-11h12v11zM11-29h7l9 11H11z" fill="#cfe5ee"/><circle cx="-24" cy="6" r="10" fill="#22282a"/><circle cx="26" cy="6" r="10" fill="#22282a"/></g><text x="22" y="40" font-size="16" fill="currentColor">facing uphill, beside a curb</text>`,'Car parked facing uphill beside a curb'),
 'shape:yield':()=>svg(150,132,`<path d="M12 12h126L75 122z" fill="#fff" stroke="#c8202f" stroke-width="20" stroke-linejoin="round"/>`,'Red and white triangle pointing down, no words'),
 'shape:nopass':()=>svg(190,120,`<path d="M8 8l172 52L8 112z" fill="#f2b51d" stroke="#22282a" stroke-width="5" stroke-linejoin="round"/>`,'Yellow pennant shape, no words')
};
const signSrc=n=>(window.SIGN_DATA&&SIGN_DATA[n])||`img/signs/${n}.png`;   // SIGN_DATA exists only in the single-file build
function pic(img){
 if(!img)return '';
 const [k,v]=img.split(':');
 if(k==='sign'){const s=SIGNS.find(x=>x[0]===v);return `<img src="${signSrc(v)}" alt="Road sign" data-n="${s?s[1]:''}">`}
 if(k==='light')return light(v); if(k==='lane')return lane(v); if(k==='hand')return hand(v);
 return DRAWN[img]?DRAWN[img]():'';}
