const server=require('http').createServer((req,res)=>res.end('duo'))
const {WebSocketServer}=require('ws')
const wss=new WebSocketServer({server,maxPayload:65536,perMessageDeflate:false})
const rooms=new Map()
wss.on('connection',(ws,req)=>{
 if(req.headers.origin && req.headers.origin!=='https://'+req.headers.host)return ws.close(1008)
 let role,room,key,n=0
 const tick=setInterval(()=>{n=0;if(!ws.alive)return ws.terminate();ws.alive=false;ws.ping()},15000)
 ws.alive=true
 ws.on('pong',()=>ws.alive=true)
 ws.on('error',()=>ws.terminate())
 ws.on('close',()=>{
  clearInterval(tick)
  if(!room||room[role]!==ws)return
  delete room[role]
  if(role===0){rooms.delete(key);room[1]?.close(4001)}
  else room[0]?.send('left')
 })
 ws.on('message',data=>{
  if(++n>700)return ws.close(1008)
  const s=data.toString()
  if(role===undefined){
   if(!/^[01][A-F0-9]{10}$/.test(s))return ws.close(1008)
   role=Number(s[0]);key=s.slice(1);room=rooms.get(key)
   if(!role){
    if(room)return ws.close(4003)
    rooms.set(key,room={})
   }else if(!room||!room[0])return ws.close(4001)
   if(room[role])return ws.close(4002)
   room[role]=ws
   ws.send('ready')
   if(role)room[0].send('joined')
   return
  }
  if(!room||room[role]!==ws||s[0]!=='{'||role&&s.length>800)return ws.close(1008)
  const peer=room[1-role]
  if(peer?.readyState===1&&peer.bufferedAmount<256000)peer.send(s)
 })
})
module.exports=server
