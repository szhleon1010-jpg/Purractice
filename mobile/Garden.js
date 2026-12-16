import React from 'react'
import {View,StyleSheet} from 'react-native'
import Svg,{Defs,LinearGradient,Stop,Rect,Path,Circle,Ellipse,G} from 'react-native-svg'

export const scenes=['Meadow','Sunset','Moonlight']
const palettes=[
  ['#a6dfe9','#fff4cf','#90cdb5','#c1e9b8','#fff8de'],
  ['#f6a8b0','#ffe1ad','#cd8eac','#f7bba0','#ffe6cc'],
  ['#484578','#a99bd9','#625989','#8379ad','#d4bee9']
]
export default function Garden({scene}){
  const [top,bottom,far,near,mat]=palettes[scene]
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%" viewBox="0 0 360 305" preserveAspectRatio="none">
      <Defs><LinearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <Stop offset="0" stopColor={top}/><Stop offset="0.75" stopColor={bottom}/>
      </LinearGradient></Defs>
      <Rect width={360} height={305} fill="url(#sky)"/>
      <Circle cx={302} cy={65} r={39} fill="#fff3c2" opacity={0.25}/>
      {scene===2?<Path d="M308 38 A28 28 0 1 0 330 77 Q292 81 308 38" fill="#fff2ba"/>:
        <Circle cx={302} cy={65} r={27} fill="#fff3b0"/>}
      {[[0,81],[268,115],[42,137]].map(([x,y],i)=><Path key={i} transform={'translate('+x+' '+y+')'} d="M-12 0 Q-16 -15 5 -16 C7 -46 49 -45 50 -19 Q78 -24 80 0Z" fill="#fff" opacity={scene===2?0.13:0.72}/>)}
      <Path d="M0 153 Q63 131 167 204 Q304 130 360 151 V305 H0Z" fill={far}/>
      <Path d="M0 195 Q101 154 206 196 Q298 213 360 171 V305 H0Z" fill={near}/>
      <Ellipse cx={180} cy={236} rx={132} ry={27} fill={mat}/>
      <Ellipse cx={180} cy={236} rx={122} ry={21} stroke="#b7757e" strokeDasharray="5 6" opacity={0.38} fill="none"/>
      {[[24,188],[338,213],[51,246],[306,260],[14,272],[350,175]].map(([x,y],i)=><G key={i} transform={'translate('+x+' '+y+')'}>
        <Path d="M0 1 V17 Q-11 15 -11 7 Q-2 7 0 17 Q2 8 11 9 Q11 16 0 18" fill="#528976" stroke="#528976" strokeWidth={2}/>
        {[0,72,144,216,288].map(a=><Circle key={a} cy={-6} r={5} transform={'rotate('+a+')'} fill={i%2?'#ff91a3':'#fffaf1'}/>)}
        <Circle r={4} fill="#ffbf52"/>
      </G>)}
      {[[44,35],[95,86],[244,56],[322,145],[63,164],[266,128]].map(([x,y],i)=><Path key={i} transform={'translate('+x+' '+y+')'} d="M0 -10 Q1 0 8 0 Q1 1 0 10 Q-1 1 -8 0 Q-1 0 0 -10" fill="#fffbe1"/>)}
    </Svg>
  </View>
}
