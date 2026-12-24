import React from 'react'
const ink='#38251e', red='#b82b31', skin='#ffcb9d', cream='#fff2d9', green='#175b47', gold='#efb949'
export function WalkingSanta({gift=false}:{gift?:boolean}){
 return <svg className="santa-walker" viewBox="0 0 210 233" fill={red} stroke={ink} strokeWidth="3.8" strokeLinejoin="round" strokeLinecap="round">
 <ellipse cx="106" cy="222" rx="65" ry="8" fill="#052e352f" stroke="none"/>
 <g className="walk-sack" style={{opacity:gift?0:1}}><path d="M73 61Q24 41 13 82Q-6 115 16 166Q36 198 82 169Q109 154 99 112L84 82Q109 60 90 52L75 61Z" fill="#a87443"/><path d="M73 59L86 69" stroke="#e8c17c" strokeWidth="8"/><path d="M31 91Q6 132 34 160M29 81Q54 72 65 97" stroke="#d0a46a" fill="none"/><path fill={green} d="M26 62l-4-23 34-7 17 27Z"/><path d="M39 37l9 23M25 49l35-8" stroke={gold} strokeWidth="6"/></g>
 <g className="walk-leg back"><path d="M95 173l-7 34 31 0 5-37Z"/><path d="M84 196h36v26H75q-17-7-3-16l12-4Z" fill="#3c3030"/><rect x="83" y="193" width="38" height="10" rx="4" fill={cream}/></g>
 <g className="walk-leg fore"><path d="M118 170l4 39h29l-6-40Z"/><path d="M119 197h34l6 13 20 0q12 9-2 13h-57Z" fill="#3c3030"/><rect x="118" y="193" width="37" height="11" rx="4" fill={cream}/></g>
 <g className="walk-body"><path d="M78 101Q55 115 64 149L56 180Q103 201 161 180L155 149Q172 127 147 105Z"/><path d="M57 175Q108 193 161 176l3 10Q108 204 55 186Z" fill={cream}/><path d="M64 163Q109 176 158 160l1 13Q110 190 62 175Z" fill="#352b28"/><rect x="106" y="164" width="22" height="15" rx="2" fill={gold}/>
 <g className="walker-arm"><path d="M147 115q19 19 34 40l-23 15-27-30Z"/><rect x="151" y="151" width="30" height="12" rx="4" transform="rotate(-30 165 157)" fill={cream}/><path d="M172 151q24-11 28 3t-27 15Z" fill={green}/></g>
 <path d="M82 111Q62 126 48 117L38 103 55 92 100 107Z"/><path d="M30 93q-1-13 17-13l10 16-18 11Z" fill={green}/><path d="M47 91l10 19" stroke={cream} strokeWidth="9"/>
 <g><path d="M88 58Q62 72 78 100Q75 125 104 135Q134 150 149 121Q184 121 183 93Q179 69 158 60Z" fill={cream}/><path d="M95 58Q84 101 125 107Q157 108 168 76Q162 55 139 47Z" fill={skin}/><circle cx="145" cy="73" r="3.8" fill={ink} stroke="none"/><path d="M153 84q25-6 17 9l-17 1" fill="#ef9c71"/><path d="M144 89Q128 85 116 100Q135 106 145 98Q155 109 173 99Q162 85 144 89Z" fill={cream}/><path d="M79 56Q76 14 121 9Q158 5 180 39L156 54 140 30 107 58Z"/><path d="M81 52Q115 43 160 46l4 15Q123 60 81 67Z" fill={cream}/><circle cx="180" cy="40" r="12" fill={cream}/><ellipse cx="112" cy="88" rx="8" ry="5" fill="#ef936f" stroke="none"/></g>
 {gift&&<g className="santa-parcel" transform="translate(156 103)"><rect x="0" y="12" width="47" height="48" rx="2" fill={red}/><rect x="-4" y="5" width="55" height="15" rx="2" fill="#e24d3e"/><path d="M20 5h10v55H20ZM25 5Q1 2 8-9Q17-17 25 5Q37-17 45-6Q49 2 25 5Z" fill={gold}/></g>}</g>
 </svg>
}
export function Reindeer(){
 return <svg viewBox="0 0 234 173" fill="#95502d" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" strokeLinecap="round">
 <ellipse cx="115" cy="161" rx="80" ry="7" fill="#073d4640" stroke="none"/>
 <g className="deer-leg dl1"><path d="M50 96l-8 45-14 11 23 4 13-13 6-45Z"/><path d="M29 151l22 4 0-9-16-4Z" fill={ink}/></g>
 <g className="deer-leg dl2"><path d="M88 96l12 42-10 17h21l7-17-9-42Z"/><path d="M90 155h22l2-9H97Z" fill={ink}/></g>
 <g className="deer-leg dl3"><path d="M145 92l3 47-10 15 22 2 5-18-5-46Z"/><path fill={ink} d="M138 154l23 2 0-10-18-1Z"/></g>
 <g className="deer-leg dl4"><path d="M169 86l11 46 21 15-1 10-24-3-13-16-14-47Z"/><path fill={ink} d="M181 145l19 2v10l-24-3Z"/></g>
 <g className="deer-body"><path d="M45 68Q18 42 11 58Q12 78 42 84Z" fill="#a96640"/><path d="M32 83Q38 54 93 62Q136 71 148 52L165 40 187 76Q176 110 121 112L54 110Q30 107 32 83Z"/>
 <path d="M53 102Q97 119 144 103" stroke="#e4ab72" strokeWidth="10"/>
 <path d="M139 53Q140 33 162 28L179 38L191 49Q221 47 229 63Q234 80 209 85L181 84 164 104Z" fill="#ab693b"/>
 <path d="M150 43Q125 28 132 23Q151 20 159 38M179 40Q188 14 200 14Q206 24 188 43" fill="#ba7c4c"/>
 <path d="M157 34l-5-18-11-12M152 20l-15-2m25 11 7-16-2-10m2 10 11-5M179 34l13-12 4-16m-5 17 15-4" fill="none" stroke="#ecb97a" strokeWidth="5"/>
 <path d="M180 58q6-7 13 0" fill="none"/><ellipse cx="225" cy="65" rx="8" ry="10" fill={red}/>
 <path d="M145 75l26 15" stroke={red} strokeWidth="10"/><circle cx="158" cy="91" r="8" fill={gold}/>
 <path d="M65 76q20-11 35 2m-31 6q13-5 19 0" fill="none" stroke="#de9c63" strokeDasharray="3 7" strokeWidth="4"/></g>
 </svg>
}
export function Hearth({active}:{active:boolean}){
 return <div className={'hearth'+(active?' lit':'')} aria-hidden="true"><svg viewBox="0 0 190 210" stroke={ink} strokeWidth="4" strokeLinejoin="round">
 <path d="M39 15H151V157H39Z" fill="#8d493c"/><path d="M29 10h131v17H29z" fill="#e1bb80"/><path d="M20 80h150v105H20z" fill="#a85b40"/><path d="M11 186h169v17H11Z" fill="#5c3e32"/>
 {Array.from({length:5},(_,i)=><path key={i} d={'M40 '+(32+i*12)+'h110'} stroke="#d79570" strokeWidth="2"/>)}{[48,99,147].map(x=><path key={x} d={'M'+x+' 32v47m0 12v91'} stroke="#734132" strokeWidth="2"/>)}
 <path d="M47 185v-57a48 48 0 0 1 96 0v57Z" fill="#39261f"/>
 <g className="fire"><path d="M61 176Q39 148 65 128Q62 148 77 150Q73 115 98 100Q93 129 111 137Q120 118 128 141Q155 175 123 183Z" fill="#e2782a"/><path d="M83 180Q63 158 91 148Q88 130 102 121Q99 150 117 158Q127 176 112 183Z" fill="#ffcf60"/><path d="M99 180Q82 167 104 157L114 179Z" fill="#fff0c7"/></g>
 <path d="M55 181l73-12m-65-1 67 13" stroke="#754831" strokeWidth="10" strokeLinecap="round"/>
 <path d="M18 81h154v15H18Z" fill="#d3a461"/><path d="M18 76Q54 67 95 77Q132 68 173 74l-1 9H18Z" stroke="#b1d5df" fill="#fff7dc"/><path d="M40 8q12-30 42-18Q113 26 155 6" fill="none" stroke="#fff1d9" strokeWidth="9"/>
 </svg><div className="hearth-smoke"><i/><i/><i/></div></div>
}
