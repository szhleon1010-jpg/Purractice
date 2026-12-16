const {MongoClient}=require('mongodb')
const db=new MongoClient(process.env.MONGODB_URI,{serverSelectionTimeoutMS:6000}).db()
db.command({ping:1}).then(()=>console.log('Connected')).catch(e=>console.error(e.name,e.code))
require('http').createServer(async(req,res)=>{
 const end=(n,data={})=>{res.writeHead(n,{'Content-Type':'application/json'});res.end(JSON.stringify(data))}
 try{
 if(req.url==='/health'){await db.command({ping:1});return end(200,{ok:true})}
 const owner=req.headers.authorization
 if(!/^[a-f0-9]{64}$/.test(owner||''))return end(401)
 const pets=db.collection('pets'),sessions=db.collection('sessions')
 if(req.method==='GET'&&req.url==='/pet'){
   res.setHeader('Cache-Control','no-store')
   const pet=await pets.findOne({_id:owner},{projection:{_id:0}})
   if(!pet)return end(404)
   const logs=await sessions.find({owner},{projection:{_id:0,owner:0}}).sort({time:1}).toArray()
   return end(200,{pet,logs})
 }
 if(req.method!=='POST')return end(405)
 let body=''
 for await(const chunk of req){body+=chunk;if(body.length>2048)return end(413)}
 const {name,habit,color,id,day,time,minutes,scene,wear,created}=JSON.parse(body)
 if(req.url==='/pet'&&[name,habit].every(s=>typeof s==='string'&&s.trim()&&s.length<=60)&&[0,1,2].includes(color))
 {
   const fields={name,habit,color}
   if([0,1,2].includes(scene))fields.scene=scene
   if(Number.isInteger(wear)&&wear>=0&&wear<=6)fields.wear=wear
   await pets.updateOne({_id:owner},{$set:fields,$setOnInsert:{created:Number.isSafeInteger(created)?created:Date.now()}},{upsert:true})
   if(Number.isSafeInteger(created))await pets.updateOne({_id:owner,created:{$exists:false}},{$set:{created}})
 }
 else if(req.url==='/practice'&&typeof id==='string'&&/^[a-f0-9]{32}$/.test(id)&&typeof day==='string'&&/^\d{4}-\d\d-\d\d$/.test(day)&&Number.isSafeInteger(time)&&
   (minutes===undefined||(Number.isInteger(minutes)&&minutes>=1&&minutes<=1440))&&await pets.findOne({_id:owner}))
 await sessions.updateOne({_id:owner+id},{$setOnInsert:{owner,id,day,time,minutes:minutes??null}},{upsert:true})
 else return end(400)
 end(200,{ok:true})
 }catch(e){console.error(e.name,e.code);end(503)}
}).listen(4398,'127.0.0.1')
