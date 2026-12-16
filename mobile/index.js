import Garden,{scenes} from './Garden'
import React,{useState,useEffect,useRef} from 'react'
import {registerRootComponent} from 'expo'
import {View,Text,Pressable as NativePressable,Keyboard,AppState,Animated,TextInput,ScrollView,KeyboardAvoidingView,Platform} from 'react-native'
import {SafeAreaProvider,SafeAreaView} from 'react-native-safe-area-context'
import {useFonts} from 'expo-font'
import {Nunito_800ExtraBold} from '@expo-google-fonts/nunito/800ExtraBold'
import {useAudioPlayer} from 'expo-audio'
import Constants from 'expo-constants'
import * as Crypto from 'expo-crypto'
import storage from '@react-native-async-storage/async-storage'
import Cat,{coats} from './Cat'
const host=Constants.expoConfig?.hostUri?.split(':')[0]||'192.168.1.78'
const uid=()=>Crypto.randomUUID().replace(/-/g,'')
const day=(offset=0)=>{let d=new Date();d.setDate(d.getDate()+offset);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const row={flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:7},ink='#453655',purple='#7451b9'
const font={fontFamily:'round',color:ink,fontSize:16}
function T({children,size=16,c=ink}){return <Text style={{...font,fontSize:size,color:c,textAlign:'center'}}>{children}</Text>}
function Pressable({style,...props}){
 return <NativePressable accessibilityRole="button" {...props} style={state=>[
  {minHeight:48,minWidth:48,justifyContent:'center'},
  typeof style==='function'?style(state):style,
  state.pressed&&{opacity:0.68}
 ]}/>
}
function Button({children,onPress,small,active=true}){return <Pressable onPress={onPress} style={({pressed})=>({backgroundColor:active?purple:'white',padding:small?11:17,borderRadius:22,transform:[{scale:pressed?0.97:1}],borderBottomWidth:pressed?1:3,borderBottomColor:active?'#573794':'#efe4da'})}><T size={small?14:19} c={active?'white':purple}>{children}</T></Pressable>}
let writes=Promise.resolve()

const prizes=[['Classic',0],['Berry bow',1],['Daisy',3],['Shades',5],['Crown',7,true],['Mint hat',12],['Wizard hat',14,true]]
function App(){
const [duration,minutes]=useState('5'),[code,enter]=useState(''),[show,reveal]=useState(false),[busy,loading]=useState(false)
const [clock,refresh]=useState(Date.now),[awake,wake]=useState(false)
const scroll=useRef(),lastTap=useRef(0)
const idle=useRef(new Animated.Value(0)).current
const [purr,petCat]=useState(false),patTimer=useRef()
useEffect(()=>{
 const loop=Animated.loop(Animated.sequence([1,0].map(toValue=>Animated.timing(idle,{toValue,duration:1800,useNativeDriver:true}))))
 loop.start()
 return ()=>{loop.stop();clearTimeout(patTimer.current);clearTimeout(timer.current)}
},[])
const [closet,open]=useState(false),[message,msg]=useState('')
const burst=useRef(new Animated.Value(0)).current
const [ready]=useFonts({round:Nunito_800ExtraBold}),sound=useAudioPlayer(require('./chime.wav'))
const [data,set]=useState(),[color,C]=useState(0),[name,N]=useState(''),[habit,H]=useState(''),[happy,J]=useState(false),[sleep,S]=useState(false),[progress,P]=useState(false),[status,U]=useState(''),[now,tick]=useState(day()),[err,E]=useState('')
const y=useRef(new Animated.Value(0)).current,timer=useRef()
useEffect(()=>{
 storage.getItem('home').then(value=>{
  const saved=value?JSON.parse(value):{key:uid()+uid(),logs:[]}
  saved.created??=saved.logs[0]?.time??Date.now()
  minutes(String(saved.logs.at(-1)?.minutes||5))
  set(saved)
 }).catch(()=>E('Couldn’t open your saved pet. Please reopen the app.'))
 function update(){tick(day());refresh(Date.now())}
 const interval=setInterval(update,15000)
 const listener=AppState.addEventListener('change',state=>{if(state==='active'){update();wake(false)}})
 return ()=>{clearInterval(interval);listener.remove()}
},[])
async function restore(){
 const key=code.toLowerCase().replace(/\s/g,'')
 if(!/^[a-f0-9]{64}$/.test(key))return E('Paste your entire 64-character restore code.')
 loading(true);E('')
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),12000)
 try{
  const r=await fetch('http://'+host+':8081/purr/pet',{headers:{Authorization:key},signal:controller.signal})
  if(r.status===404)return E('No pet found. Check the code and try again.')
  if(!r.ok)throw Error()
  const {pet,logs}=await r.json()
  const {wear,scene,created,...profile}=pet
  const restored={pet:profile,logs,key,wear,scene,created:created??logs[0]?.time??Date.now(),synced:logs.length}
  await storage.setItem('home',JSON.stringify(restored))
  minutes(String(logs.at(-1)?.minutes||5));enter('');reveal(false);set(restored)
  scroll.current?.scrollTo({y:0})
 }catch{E('Couldn’t reach your pet. Check Wi-Fi and try again.')}
 finally{clearTimeout(timeout);loading(false)}
}
useEffect(()=>{
if(!data?.pet)return
let stopped=false,retry
async function sync(){
try{
U('Saving…')
writes=writes.catch(()=>{}).then(()=>storage.setItem('home',JSON.stringify(data)))
await writes
async function post(path,obj){
let controller=new AbortController(),limit=setTimeout(()=>controller.abort(),9000)
try{let r=await fetch('http://'+host+':8081/purr/'+path,{method:'POST',headers:{Authorization:data.key,'Content-Type':'application/json'},body:JSON.stringify(obj),signal:controller.signal});if(!r.ok)throw Error()}finally{clearTimeout(limit)}}
if(stopped)return
await post('pet',{...data.pet,wear:data.wear??0,scene:data.scene??0,created:data.created})
for(let l of data.logs.slice(data.synced||0)){if(stopped)return;await post('practice',l)}
if(!stopped){let next={...data,synced:data.logs.length};writes=writes.then(()=>storage.setItem('home',JSON.stringify(next)));await writes;if(!stopped){data.synced=next.synced;U('Synced ✓')}}
}catch{if(!stopped){U('Sync pending • retrying');retry=setTimeout(sync,15000)}}}
sync();return ()=>{stopped=true;clearTimeout(retry)}
},[data])
if(!ready||!data)return <Text>{err}</Text>
const {pet,logs}=data,days=new Set(logs.map(l=>l.day)),done=days.has(now)
let streak=0;while(days.has(day(-(done?0:1)-streak)))streak++

const count=([,,daily])=>daily?days.size:logs.length
const nextPrize=prizes.find(p=>count(p)<p[1])
function jump(log){
const earned=prizes.map((p,i)=>count(p)+(p[2]&&days.has(log.day)?0:1)===p[1]&&count(p)<p[1]?i:0).filter(Boolean)
set(d=>({...d,logs:[...d.logs,log],wear:earned.at(-1)??d.wear}))
msg(earned.length?earned.map(i=>prizes[i][0]).join(' + ')+' unlocked!':!days.has(log.day)&&[3,7,14,30,60,100].includes(streak+1)?(streak+1)+' days in a row!':['Pawsome work!','Another star for you!','Look at you go!'][logs.length%3])
burst.setValue(0)
Animated.timing(burst,{toValue:1,duration:1450,useNativeDriver:true}).start()
S(false);J(true);clearTimeout(timer.current);timer.current=setTimeout(()=>J(false),3200)
Animated.sequence([-28,0,-13,0].map(toValue=>Animated.timing(y,{toValue,duration:175,useNativeDriver:true}))).start()
sound.seekTo(0).then(()=>sound.play()).catch(()=>{})
}
const level=1+Math.floor(logs.length/5)
const sleepy=sleep||(!awake&&clock-(logs.at(-1)?.time??data.created)>=86400000)
const total=logs.reduce((sum,l)=>sum+(l.minutes||0),0)
const valid=/^[0-9]{1,4}$/.test(duration)&&Number(duration)>0&&Number(duration)<=1440
function logSession(){
 const time=Date.now()
 if(!valid||time-lastTap.current<700)return
 lastTap.current=time
 Keyboard.dismiss();scroll.current?.scrollTo({y:0,animated:true})
 const log={time,minutes:Number(duration),day:day(),id:uid()}
 tick(log.day);refresh(time);wake(false);jump(log)
 if((logs.length+1)%5===0)msg('Level '+(level+1)+'!  ★  '+log.minutes+' min')
}
const scene=sleepy?2:(data.scene??0)
const chip={backgroundColor:'#ffffffed',borderRadius:30,paddingHorizontal:14,paddingVertical:9}
function pat(){
 wake(true);S(false);petCat(true);clearTimeout(patTimer.current)
 patTimer.current=setTimeout(()=>petCat(false),1600)
}
const field={...font,backgroundColor:'white',padding:15,borderRadius:18}
return <SafeAreaProvider><SafeAreaView style={{flex:1,backgroundColor:'#fff8f1'}}><KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}><ScrollView ref={scroll} style={{flex:1}} keyboardShouldPersistTaps="handled" contentContainerStyle={{padding:17,gap:13,maxWidth:540,width:'100%',alignSelf:'center'}}>
<View style={row}>
  <View style={{...row,gap:5}}><View style={{width:37,height:37,borderRadius:15,overflow:'hidden',backgroundColor:'#ffe2c7'}}><Cat mini color={pet?.color??color} height={39}/></View><T size={22} c={purple}>Purractice</T></View>
  {pet&&<Button small active={false} onPress={()=>{reveal(false);P(!progress);scroll.current?.scrollTo({y:0})}}>{progress?'← Home':'History  ↗'}</Button>}
</View>
{!pet&&<Button small active={false} onPress={()=>{if(!busy){reveal(!show);E('')}}}>{show?'← Create a new pet':'Restore a saved pet'}</Button>}
{!pet&&show?<View style={{gap:14}}>
<T size={25}>Welcome back</T><T>Paste the private code you saved from History.</T>
<TextInput style={field} autoCorrect={false} autoCapitalize="none" multiline placeholder="Private restore code" value={code} onChangeText={enter}/>
{!!err&&<T>{err}</T>}<Button onPress={()=>{if(!busy)restore()}}>{busy?'Finding your pet…':'Restore my pet'}</Button>
</View>:<>
{!pet?<T size={26}>Pick your little pal</T>:progress?<View><T size={27}>Your progress</T><T c={purple}>{pet.habit}</T></View>:null}
{!progress&&<View style={{borderRadius:32,overflow:'hidden',paddingTop:10,paddingBottom:9,backgroundColor:'#efe1fb'}}>
  <Garden scene={scene}/>
  <View style={{...chip,alignSelf:'center',maxWidth:'92%',zIndex:2}}>
    <T size={15}>{happy?message:sleepy?'Zzz…':purr?'Prrrr…  ♥':!pet?['Ginger','Lilac','Cream'][color]:done?'We did it, '+pet.name+'!':pet.name+' is ready!'}</T>
  </View>
  <Animated.View style={{transform:[{translateY:y},{scale:idle.interpolate({inputRange:[0,1],outputRange:[0.985,1.015]})}]}}>
    <Pressable accessibilityRole="button" accessibilityLabel="Pet your cat" onPress={pat}>
      <Cat color={pet?.color??color} wear={data.wear} closed={sleepy} happy={happy||purr}/>
    </Pressable>
  </Animated.View>{happy&&Array.from({length:12},(_,i)=><Animated.Text pointerEvents="none" key={i} style={{position:'absolute',left:'48%',top:'55%',fontSize:24,color:['#f59323','#e55480','#7952be'][i%3],opacity:burst.interpolate({inputRange:[0,.65,1],outputRange:[1,1,0]}),transform:[{translateX:Animated.multiply(burst,135*Math.cos(i*Math.PI/6))},{translateY:Animated.multiply(burst,118*Math.sin(i*Math.PI/6)-38)}]}}>{i%2?'♥':'★'}</Animated.Text>)}

{pet?<View style={{...row,paddingHorizontal:13}}>
  <Pressable style={chip} accessibilityLabel="Change scenery" onPress={()=>{wake(true);S(false);set(d=>({...d,scene:(scene+1)%3}))}}><T size={14} c={purple}>{scenes[scene]}  ↻</T></Pressable>
  <Pressable style={chip} onPress={()=>{J(false);petCat(false);wake(true);S(!sleepy)}}><T size={14} c={purple}>{sleepy?'Wake up ☀':'Nap time ☾'}</T></Pressable>
</View>:<View style={{...row,justifyContent:'center',gap:18}}>{coats.map((backgroundColor,i)=><Pressable key={i} accessibilityLabel={['Ginger','Lilac','Cream'][i]} onPress={()=>{C(i);S(false)}} style={{backgroundColor,width:50,height:50,borderRadius:25,borderWidth:3,borderColor:i===color?purple:'white'}}/>)}</View>}
</View>}
{!pet?<><TextInput style={field} placeholder="Your cat’s name" maxLength={18} value={name} onChangeText={N}/>
<View style={{...row,flexWrap:'wrap'}}>{['Read','Stretch','Draw','Walk'].map(h=><Button key={h} small active={habit===h} onPress={()=>H(h)}>{h}</Button>)}</View>
<TextInput style={field} placeholder="Choose above or type your habit" maxLength={42} value={habit} onChangeText={H}/>
{!!err&&<T>{err}</T>}<Button onPress={()=>{if(!name.trim()||!habit.trim())return E('Add a name and a habit first.');Keyboard.dismiss();scroll.current?.scrollTo({y:0});S(false);set({...data,created:Date.now(),pet:{name:name.trim(),habit:habit.trim(),color}})}}>Start together →</Button></>:<>
{progress?null:<View style={{backgroundColor:'white',padding:15,borderRadius:26,gap:10}}>
<View style={row}>
  <View style={{flex:1}}><Text style={{...font,fontSize:12,color:purple,letterSpacing:1.4}}>{done?'TODAY   ✓':'TODAY’S HABIT'}</Text><Text style={{...font,fontSize:23}}>{pet.habit}</Text></View>
  <View style={{...chip,backgroundColor:'#fff0c8'}}><T c="#875115">★ {logs.length}</T></View>
</View>
<View style={row}><T size={15} c={purple}>Level {level}</T><T size={13}>{5-logs.length%5} to level {level+1}</T></View>
<View style={{...row,gap:4}}>{[0,1,2,3,4].map(i=><View key={i} style={{flex:1,height:8,borderRadius:8,backgroundColor:i<logs.length%5?purple:'#eee7fa'}}/>)}</View>
</View>}
{!progress&&<View style={{backgroundColor:'white',padding:15,borderRadius:22,gap:10}}>
<View style={row}>
<View style={{width:54,height:54,overflow:'hidden',borderRadius:18,backgroundColor:'#f1e9fb'}}><Cat mini height={55} color={pet.color} wear={nextPrize?prizes.indexOf(nextPrize):data.wear}/></View>
<View style={{flex:1,gap:5}}><T size={15}>{nextPrize?'Next: '+nextPrize[0]:'All looks unlocked!'}</T>
{nextPrize&&<><View style={{height:9,backgroundColor:'#f3eafa',borderRadius:9}}><View style={{height:9,borderRadius:9,width:100*count(nextPrize)/nextPrize[1]+'%',backgroundColor:'#edaa38'}}/></View><T size={13} c={purple}>{count(nextPrize)} / {nextPrize[1]} {nextPrize[2]?'practice days':'stars'}</T></>}</View>
<Button small onPress={()=>open(!closet)}>{closet?'Close':'Dress up'}</Button></View>
{closet&&<View style={{flexDirection:'row',flexWrap:'wrap',gap:8,justifyContent:'center'}}>
{prizes.map((p,i)=>{
 const unlocked=count(p)>=p[1],selected=(data.wear||0)===i
 return <Pressable key={i} disabled={!unlocked} onPress={()=>{set(d=>({...d,wear:i}));open(false)}}
 style={{width:'31%',paddingVertical:9,backgroundColor:selected?'#eee4ff':'#fff7ee',borderRadius:18,borderWidth:2,borderColor:selected?purple:'transparent'}}>
 <View style={{overflow:'hidden',opacity:unlocked?1:0.55}}><Cat mini height={64} color={pet.color} wear={i}/></View>
 <T size={13}>{p[0]}</T><T size={12} c={purple}>{unlocked?(selected?'Wearing ✓':'Wear'):p[1]+(p[2]?' days':' ★')}</T>
 </Pressable>
})}</View>}</View>}
<View style={row}>{[[streak,'Day streak'],[logs.length,'★ Stars'],[total,'Minutes']].map(([n,label],i)=><View key={label} style={{flex:1,paddingVertical:14,borderRadius:21,backgroundColor:['#ffdfcf','#ffedb8','#d7efdf'][i]}}><T size={25}>{n}</T><T size={13}>{label}</T></View>)}</View>
<View style={{backgroundColor:'white',padding:16,borderRadius:22,gap:12}}><View style={row}><T>Last 7 days</T><T size={13} c={purple}>Today ↓</T></View><View style={row}>{Array.from({length:7},(_,i)=>{let d=day(i-6),ok=days.has(d);return <View key={d} style={{gap:5}}><T size={12}>{'SMTWTFS'[new Date(d+'T12:00').getDay()]}</T><View style={{backgroundColor:ok?purple:'#f4eff9',borderRadius:20,width:26,paddingVertical:5}}><T size={14} c={ok?'white':ink}>{ok?'✓':Number(d.slice(-2))}</T></View></View>})}</View></View>
{progress&&<>
<View style={{backgroundColor:'white',padding:14,borderRadius:22,gap:10}}>
<T>{pet.name}  •  Level {level}</T>
<Button small active={false} onPress={()=>reveal(!show)}>{show?'Hide restore code':'Show private restore code'}</Button>
{show&&<><T size={14}>Save this in a password manager before reinstalling. Anyone with it can access your pet. Wait for Synced before uninstalling.</T>
<Text selectable style={{...font,fontSize:15,padding:14,backgroundColor:'#f6f0ff'}}>{data.key}</Text></>}
<T size={13}>{status}</T></View>
<T size={21}>Recent sessions</T>
{!logs.length&&<T>Your first session will appear here.</T>}
{logs.slice().reverse().map(l=><View key={l.id} style={{...row,...field}}>
<View style={{flex:1}}><Text style={font}>{new Date(l.time).toLocaleDateString()}</Text><Text style={{...font,fontSize:13}}>{new Date(l.time).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}</Text></View>
<T size={14} c={purple}>{l.minutes?l.minutes+' min':'Time not recorded'}  ·  ★</T></View>)}
</>}
{!progress&&<T size={12} c="#77678b">{status}</T>}</>}</>}
</ScrollView>
{pet&&!progress&&<View style={{backgroundColor:'white',paddingHorizontal:16,paddingVertical:10,gap:8,borderTopLeftRadius:24,borderTopRightRadius:24}}>
<View style={{...row,gap:5}}>
{[5,10,15,30].map(n=><Pressable key={n} accessibilityLabel={n+' minutes'} accessibilityState={{selected:duration===String(n)}} onPress={()=>{Keyboard.dismiss();minutes(String(n))}} style={{flex:1,borderRadius:16,backgroundColor:duration===String(n)?'#e1d1ff':'#f6f2fc'}}><T size={15} c={purple}>{n}</T></Pressable>)}
<TextInput accessibilityLabel="Custom minutes" keyboardType="number-pad" selectTextOnFocus maxLength={4} value={duration} placeholder="Min" onChangeText={minutes} style={{...font,width:68,minHeight:48,textAlign:'center',borderWidth:2,borderColor:valid?'#e4d9f8':'#cf6576',borderRadius:16}}/>
</View>
<Button active={valid} onPress={logSession}>{valid?'Log '+Number(duration)+' min   +1 ★':'Enter 1–1440 minutes'}</Button>
</View>}
</KeyboardAvoidingView></SafeAreaView></SafeAreaProvider>}
registerRootComponent(App)



