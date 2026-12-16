import React from 'react'
import Svg,{Path,Ellipse,Circle,G} from 'react-native-svg'
export const coats=['#ffbd79','#afa4dc','#f7f2eb']
export default function Cat({color,closed,happy,wear,height=210,mini=false}){
const ink='#573e49',fur=coats[color]
return <Svg width="100%" height={height} viewBox={mini?"54 0 212 176":"0 0 320 245"}>
{!mini&&<Ellipse cx={160} cy={218} rx={108} ry={13} fill="#61365e" opacity={0.16}/>}
<G stroke={ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round" fill={fur}>
<Path d="M198 196 Q247 206 246 170 C244 147 273 147 272 174 Q270 224 195 214Z"/>
<Path d="M113 135 Q70 224 132 216 H191 Q248 222 207 135Z"/>
<Ellipse cx={160} cy={187} rx={36} ry={28} fill="#fff6e6" stroke="none"/>
<Path d="M122 198 C103 224 149 224 148 207 M172 207 C171 225 217 222 198 198" fill="#fff6e6"/>
<Path d="M76 81 L81 27 Q83 13 96 21 L134 45 Q160 39 186 45 L224 21 Q237 13 239 27 L244 81 C279 145 222 164 160 164 S41 145 76 81Z"/>
<Path d="M91 62 L94 35 L116 50Z M229 62 L226 35 L204 50Z" fill="#ff938e" stroke="none"/>
<Path d="M142 48 l3 12 M160 46 v19 M178 48 l-3 12" stroke="#573e49" opacity={.25} strokeWidth={8}/>
{[119,201].map(x=><G key={x}>
<Ellipse cx={x+(x<160?-14:14)} cy={123} rx={14} ry={8} fill="#ff9189" stroke="none"/>
{closed||happy?<Path d={'M'+(x-10)+' 103 q10 '+(happy?-15:13)+' 20 0'} fill="none"/>:<><Ellipse cx={x} cy={101} rx={7} ry={10} fill={ink}/><Circle cx={x-2} cy={97} r={3} fill="white" stroke="none"/></>}
</G>)}
<Path d="M155 110 h10 l-5 5Z" fill={ink}/>
<Path d="M144 119 q8 9 16 -4 q8 13 16 4 M80 113 l-25 -4 M81 125 l-23 6 M240 113 l25 -4 M239 125 l23 6" fill="none" strokeWidth={3}/>
<Path d="M130 165 Q160 175 190 165" stroke="#ef727d" strokeWidth={8}/>
<Circle cx={160} cy={174} r={8} fill="#ffdb64" strokeWidth={3}/>

{wear===1&&<G fill="#ff809b" transform="translate(207 60) rotate(18)"><Path d="M0 0 Q-34 -34 -26 1 Q-32 32 0 6 Q32 32 26 1 Q34 -34 0 0Z"/><Circle r={8} fill="#ffe1ad"/></G>}
{wear===2&&<G transform="translate(111 56)">{[0,60,120,180,240,300].map(a=><Ellipse key={a} cy={-14} rx={8} ry={12} transform={'rotate('+a+')'} fill="#fffaf2" strokeWidth={2}/>)}<Circle r={10} fill="#ffcb46"/></G>}
{wear===3&&<G fill="#704c94"><Path d="M87 90 H148 Q146 137 117 125 Q91 124 87 90Z M172 90 H233 Q229 124 203 125 Q174 137 172 90Z M148 96 Q160 89 172 96"/><Path d="M103 107 l10 -10 M187 107 l10 -10" stroke="white"/></G>}
{wear===4&&<G fill="#ffdb60"><Path d="M127 51 L118 16 L145 30 L160 5 L175 30 L202 16 L193 51Z"/><Circle cx={160} cy={35} r={7} fill="#ff809b"/></G>}
{wear===5&&<G fill="#95dcb7"><Path d="M106 53 Q110 8 160 8 Q210 8 214 53Z"/><Path d="M102 49 Q160 39 218 49 L220 65 Q160 56 100 65Z"/><Circle cx={160} cy={11} r={10} fill="#fff"/></G>}
{wear===6&&<G fill="#8460cb"><Path d="M110 52 L174 4 L201 53Z"/><Ellipse cx={157} cy={54} rx={69} ry={10}/><Path fill="#ffdf65" strokeWidth={1} d="M162 17 l4 9 10 1 -8 7 2 10 -9 -5 -9 4 2 -10 -7 -7 10 -1Z"/></G>}
</G></Svg>}
