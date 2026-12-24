import React from 'react'
const red='#c62c32',green='#18654b',ink='#38251e',gold='#f8bd43',skin='#ffca94',cream='#fff2ce'
export const Star=({size=32}:{size?:number})=><svg width={size} height={size} viewBox="0 0 40 40"><path fill="currentColor" d="M20 0Q22 18 40 20Q22 22 20 40Q18 22 0 20Q18 18 20 0"/></svg>
export type ElfExpr='neutral'|'sad'|'proud'|'concerned'|'panicked'|'smug'|'win'
export function Elf({mood,helmet,win,expr,spray=false,spraying=false}:{mood:number,helmet:boolean,win:boolean,expr?:ElfExpr,spray?:boolean,spraying?:boolean}){
const effective:ElfExpr=expr??(win?'win':[1,5,7,8,9,10,11].includes(mood)?'sad':'neutral')
const sad=effective==='sad'
const concerned=effective==='concerned'
const panicked=effective==='panicked'
const proud=effective==='proud'||effective==='smug'
const isWin=effective==='win'
const eyeRy=panicked?12.5:concerned?10.5:sad?11:proud?6.5:9
const browL=panicked?'M67 107l18 -8':concerned?'M68 111l16 -5':sad?'M69 110l14 -5':proud?'M68 116q9 -5 20 1':'M69 120h21'
const browR=panicked?'M123 99l18 8':concerned?'M123 106l16 5':sad?'M121 110l14 -5':proud?'M120 117q11 -6 20 -1':'M121 120h21'
const mouthPath=isWin?'M86 154Q107 190 128 151Z':panicked?'M95 162a11 10 0 1 0 22 0a11 10 0 1 0 -22 0':concerned?'M93 163q14 -8 28 2':sad?'M94 162q9 -9 23 -2':proud?'M89 156q19 16 36 -5':'M93 156q14 11 29 -3'
return <svg viewBox="0 0 230 320" fill={green} stroke={ink} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round" className={spraying?'elf-spraying':''}>
<g className="boots">{[74,132].map((x,i)=><g key={x} transform={'translate('+x+' 248)'}><g className="leg"><rect width="23" height="49" fill={cream}/><path stroke={red} strokeWidth="8" d="M2 15h19M2 31h19"/><path transform={i?'translate(23) scale(-1 1)':''} fill="#77402c" d="M-5 31h32v25Q16 68-19 61Q-42 53-28 34Q-23 49-5 39Z"/></g></g>)}</g>
<path d="M84 170Q46 177 34 229L68 237 54 261Q105 276 170 258L161 226 198 223Q188 177 144 166Z"/>
<path fill="#683a26" d="M65 226Q109 235 167 223L170 240Q111 252 61 243Z"/><rect x="103" y="227" width="25" height="20" rx="2" fill={gold}/><circle cx="115" cy="211" r="5" fill={gold}/>
<path fill={red} d="M152 183Q174 212 219 192L210 217Q169 233 139 193Z"/><path fill={red} d="M65 164Q102 188 161 161Q185 170 161 192Q107 211 63 184Q54 179 65 164Z"/>
<g className="head">
<path fill={skin} d="M57 112Q15 92 8 100Q17 152 55 148M171 113Q196 95 217 96Q211 145 178 146"/>
<path fill={skin} d="M48 86Q27 115 48 154Q81 196 151 173Q191 157 179 105L161 80Z"/>
<path fill="#8c4122" d="M43 140Q20 101 54 76L167 64Q203 79 181 132L165 101Q123 105 116 89Q93 111 77 99Q52 120 43 102Z"/>
<g fill="#ef8059" stroke="none"><ellipse cx="61" cy="145" rx="14" ry="8"/><ellipse cx="151" cy="143" rx="14" ry="8"/></g>
<g className="eyes" fill={ink} stroke="none"><g><ellipse className="pupil" cx="79" cy="128" rx={panicked?7.5:6} ry={eyeRy}/>{panicked&&<circle cx="81" cy="124" r="2.3" fill="#fff"/>}<path d={browL} stroke={ink} strokeWidth="4" fill="none"/></g><g><ellipse className="pupil" cx="131" cy="128" rx={panicked?7.5:6} ry={eyeRy}/>{panicked&&<circle cx="133" cy="124" r="2.3" fill="#fff"/>}<path d={browR} stroke={ink} strokeWidth="4" fill="none"/></g></g>
<ellipse cx="103" cy="143" rx="11" ry="8" fill="#ff9967" strokeWidth="2.5"/>
<path d={mouthPath} fill={isWin||panicked?ink:'none'}/>
{panicked&&<g fill="#bfe9ff" stroke="#2c6f8c" strokeWidth="2"><path d="M167 109q6 10 0 16t-6 -16Z"/></g>}
<path d="M39 94Q33 42 111 14Q164 -3 207 57L194 67Q164 45 159 64L182 89Z"/>
<path d="M44 88Q77 53 111 44" fill="none" stroke="#3e9466"/>
<path fill="#318057" d="M31 85Q104 58 185 74L188 100Q104 85 34 111Z"/>
<path d="M46 94Q111 76 175 86" stroke={gold} strokeWidth="2" strokeDasharray="5 6" fill="none"/>
<g className="bell"><circle cx="202" cy="66" r="14" fill={gold}/><path d="M189 68l24 -6M203 67l2 10"/><circle cx="205" cy="76" r="3"/></g>
{helmet&&<g className="gary-helmet"><path fill={gold} d="M18 91H199L190 74Q176 -4 119 15L116 59 108 16Q41 13 31 75Z"/><path d="M26 83H191" stroke="#fff2ce" strokeWidth="4" opacity=".65"/></g>}
</g>
<g className="board" transform="rotate(14 172 226)"><rect x="143" y="191" width="59" height="76" rx="4" fill="#ab6235"/><path d="M151 200h43v60h-43z" fill={cream} strokeWidth="2"/><path d="M162 189h22v15h-22z" fill={gold}/><path strokeWidth="2" d="M159 220h27m-27 8h24m-24 8h20"/></g>
{spray&&<g className="spray-can" transform="translate(-26 178) rotate(-18 42 52)">
<rect x="20" y="22" width="38" height="62" rx="7" fill="#bfe9f7" stroke={ink} strokeWidth="3.5"/>
<rect x="22" y="39" width="34" height="24" fill="#217896" stroke="none"/>
<path d="M39 43v16M31 51h16M33 45l12 12M45 45l-12 12" stroke="#fff6df" strokeWidth="2.4"/>
<rect x="24" y="13" width="30" height="10" rx="3" fill={red} stroke={ink} strokeWidth="3"/>
<path d="M29 13V4h12v9" fill="#d9eef5" stroke={ink} strokeWidth="3"/>
<circle cx="25" cy="7" r="3.5" fill={ink} stroke="none"/>
{spraying&&<g className="spray-plume" stroke="none">
<ellipse cx="-2" cy="4" rx="22" ry="12" fill="#e6f9ff" opacity=".9"/>
<ellipse cx="-26" cy="-2" rx="30" ry="18" fill="#ffffff" opacity=".78"/>
<ellipse cx="-52" cy="2" rx="24" ry="14" fill="#c6eeff" opacity=".72"/>
<circle cx="-18" cy="-14" r="5" fill="#fff"/>
<circle cx="-40" cy="14" r="4" fill="#dff6ff"/>
</g>}
</g>}
{[50,195].map((x,i)=><g className="hand" key={i} transform={'translate('+x+' 230)'}><path fill={red} d="M-14 0q-7 27 15 26q16 -1 16 -16q13 -14 -3 -12L11 -9Z"/><rect x="-17" y="-10" width="31" height="12" fill={cream} rx="4"/></g>)}
</svg>}
export const Cookie=()=> <svg viewBox="0 0 80 80"><circle cx="40" cy="41" r="36" fill="#a34c1d" stroke={ink} strokeWidth="4"/><circle cx="40" cy="37" r="33" fill="#f5b355"/>{[20,47,32,51,15,63,32].map((x,i)=><circle key={i} cx={x} cy={[22,16,37,42,48,29,59][i]} r={i%2?6:4.5} fill="#5a301e"/>)}</svg>
export function Gift({blue=false}){
return <svg viewBox="0 0 100 100" stroke={ink} strokeWidth="3" strokeLinejoin="round" fill={blue?'#298270':red}>
<path d="M8 35h84v60H8z"/><path fill="#381711" opacity=".3" d="M9 39h82v15H9z"/><path d="M3 25h94v21H3z"/><path fill={gold} d="M42 25V95H58V25Q111 -1 72 4Q58 5 50 25Q23 -14 17 13Q14 23 42 25Z"/>
{[22,77].map(x=><path key={x} stroke={cream} strokeDasharray="1 12" strokeWidth="5" strokeLinecap="round" d={'M'+x+' 60v30'}/>)}</svg>}
export const Santa=()=> <svg viewBox="0 0 200 200" stroke={ink} strokeWidth="4" fill="#fff9e5">
<path d="M38 64Q2 62 24 102Q-2 136 39 146Q42 177 68 172Q106 213 138 168Q172 175 173 140Q208 119 175 94Q187 47 140 55Z"/>
<ellipse fill={skin} cx="100" cy="87" rx="66" ry="44"/><path d="M35 59Q84 -37 179 38L151 69Z" fill={red}/><circle cx="175" cy="40" r="15"/><rect x="26" y="42" width="137" height="27" rx="13"/>
<path strokeWidth="9" strokeLinecap="round" d="M70 84v6m59 -6v6"/>
<ellipse className="mouth" fill={ink} cx="100" cy="134" rx="26" ry="21"/><path d="M100 103Q53 91 37 126Q80 138 100 115Q126 137 164 125Q149 98 100 103"/><ellipse fill="#ee8566" cx="100" cy="104" rx="18" ry="12"/></svg>
export function Garland(){
return <svg className="garland" viewBox="0 0 820 147" fill="none" preserveAspectRatio="none">
<path d="M-5 -6Q189 147 410 20Q625 145 825 -6" stroke="#261e18" strokeWidth="6"/>
{Array.from({length:18},(_,i)=>{let t=(i%9+.5)/9;if(i>=9)t=1-t;let y=-6*(1-t)**2+294*t*(1-t)+20*t*t;let c=[red,gold,'#58a987','#ffebac'][i%4]
return <g key={i} transform={'translate('+(i+.5)*820/18+' '+y+') rotate('+(i%2?13:-12)+')'}><g className="bulb"><rect x="-6" y="-3" width="12" height="14" rx="2" fill="#38251E"/><path fill={c} stroke="#402e1d" strokeWidth="2" d="M-6 10C-24 42 24 42 6 10Z"/><path stroke="white" strokeWidth="3" d="M-5 16l-1 7"/></g></g>})}
</svg>}
export const Holly=()=> <svg width="88" viewBox="0 0 100 55" fill={green} stroke="#174d3a" strokeWidth="2"><path d="M50 35Q23 46 19 33Q21 24 1 20Q17 17 14 5Q32 16 35 7Q34 25 50 35Q58 16 69 8Q77 22 99 5Q87 28 98 31Q75 30 79 44Q64 35 50 35"/>{[43,57,50].map((x,i)=><circle key={i} cx={x} cy={i===2?43:31} r="8" fill={red}/>)}</svg>

