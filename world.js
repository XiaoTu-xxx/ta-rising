const hunts=[
 ['封豨','青篱岔口',9,'破障 · 开府 · 土炉',0,-13],
 ['夫诸','白泽滩',12,'踏水 · 药台',-24,-18],
 ['毕方','烬木坡',12,'赤炉 · 火羽',24,-21],
 ['赤鬃幼豨','泥栈',13,'兽皮 · 油脂',-21,8],
 ['夔','天鼓峰',19,'府心二阶 · 皮架',0,-39]]
const plans={
 地板:[0,{木:1}],墙:[0,{石:1}],门:[0,{木:1}],粗制台:[0,{木:4,石:4}],仓箱:[0,{木:3}],药台:[1,{板:2}],土炉:[0,{砖:2,木:4}],熔炉:[2,{砖:2}],皮架:[4,{板:2,砖:2}],石纹板:[4,{砖:1}]}
const recipes={
 木板:['粗制台',{木:6},{板:2}],石砖:['粗制台',{石:8},{砖:2}],猎刀:['粗制台',{板:2,石:4},{猎刀:1}],赤锭:['熔炉',{矿:8},{锭:2}],赤铁刀:['粗制台',{锭:6,板:4,皮:4},{赤铁刀:1}],止创散:['药台',{草:3,油:1},{药:3}],精皮:['皮架',{硬皮:2,油:1},{精皮:1}],岭行甲:['皮架',{精皮:2,锭:2,砂:2},{岭行甲:1}]}
const sites=[[0,5],[18,2]],dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),clamp=(n,l,h)=>Math.max(l,Math.min(h,n))
const trees=[[-4,-13],[4,-13],[0,-18],[0,-8]]
const canCast=p=>p.kills.includes(1)&&p.kills.includes(2)
const gridSize=w=>w.region?14:w.mobile||w.expanded?8:6
const plotAt=p=>sites.findIndex((_,i)=>inRidge(i,p.x,p.z))
const limitFor=p=>contours[0]?.large?(p.kills.includes(4)?196:p.kills.includes(0)?96:48):p.kills.includes(4)?64:p.kills.includes(0)?36:16
function placeCheck(w,p,id,k){
 if(!Number.isInteger(id)||id<0||id>=gridSize(w)**2||plotAt(p)<0)return '超出领地边界'
 if(w.region&&!contours[plotAt(p)].cells.includes(id))return '坡边无法铺设'
 if(k==='营火'){
 if(w.site>=0)return '已拥有领地'
 if((p.bag.木||0)<6||(p.bag.石||0)<6)return '需木 6、石 6'
 return ''}
 if(plotAt(p)!==w.site)return '只能在自己的领地内建造'
 let u=w.tiles[id]
 if(k==='拆除')return !u?'这里没有建筑':u.obj==='营火'?'不能拆除核心':u.job?'请先领取产物':''
 if(k==='查看')return u?'':'请选择设施'
 if(!Object.hasOwn(plans,k))return '无效建筑'
 const [need,cost]=plans[k]
 if(k==='土炉'&&!p.kills.includes(0))return '击败封豨解锁土炉'
 if(need!==0&&!p.kills.includes(need))return '需击败'+hunts[need][0]
 if(k==='地板'||k==='石纹板'){
 if(u)return '这里已有地板'
 if(Object.keys(w.tiles).length>=limitFor(p))return '已达地板上限，继续追猎'
 }else if(!u||u.obj)return '需要空地板'
 if(k==='墙'&&w.people.some(q=>Math.abs(q.x-sites[w.site][0]-(id%14-6.5)*1.7)<.9&&Math.abs(q.z-sites[w.site][1]-(Math.floor(id/14)-6.5)*1.7)<.9))return '请先离开墙体位置'
 return Object.entries(cost).some(([i,n])=>(p.bag[i]||0)+(w.stock[i]||0)<n)?'材料不足':''
}
const ridgeH=2.35,slopeLen=4.6;let halfPlot=6.8
let contours=[]
const bigSpawns=[[0,-44],[-73,-82],[73,-76],[-80,-36],[0,-141]]
const mainRoads=[
 [[0,16],[0,-16],[-15,-31],[-18,-53],[-5,-70],[0,-100],[0,-122],[0,-141]],
 [[-83,-6],[-55,-7],[-23,-13],[0,-16],[23,-13],[53,-7],[83,-8]],
 [[-73,-82],[-49,-62],[-18,-53],[0,-44],[21,-52],[49,-60],[73,-76]],
 [[-55,-7],[-52,-36],[-49,-62],[-48,-98],[-38,-113],[0,-122],[37,-110],[47,-95],[49,-60],[51,-30],[53,-7]],
 [[-73,-82],[-71,-109],[-38,-113]],[[73,-76],[72,-107],[37,-110]]
]
function initLarge(w){
 bigSpawns.forEach(([x,z],j)=>{hunts[j][4]=x;hunts[j][5]=z})
 trees.splice(0,4,[-4,-44],[4,-44],[0,-49],[0,-39])
 ;[[-56,-66],[57,-61],[0,-121]].forEach(([x,z],j)=>Object.assign(trailPosts[j],{x,z}))
 if(w.region===19)return
 let keep=w.layout?.[w.site]
 if(keep){keep.original=true;w.site=0}
 w.legacyPlot=keep
 delete w.layout;delete w.terrain;delete w.provisioned
 w.region=19
 let prior=w.mobs
 w.mobs=bigSpawns.map(([x,z],i)=>({i,x,z,X:x,Z:z,h:0,resp:prior.find(m=>m.i===i)?.resp||0,cd:w.t+25}))
 for(let [x,z] of [[-11,-10],[11,-14],[23,-28],[-26,-29],[44,-42],[-42,-49],[-36,-58],[0,-74],[41,-83],[-48,-95],[4,-108],[42,-119],[-38,-126],[73,-108],[-79,-109],[66,-21],[-69,-17]]){
 w.mobs.push({x,z,X:x,Z:z,i:w.mobs.length%2?5:6,h:0,resp:0,cd:w.t+20})
 }
}
function regionLayout(w,seed){
 halfPlot=11.9
 initLarge(w)
 if(w.layout?.length===3&&w.bands===3)return
 const old=w.layout?.[w.site]||w.legacyPlot
 let n=seed>>>0||1,r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const mid=r()<.5?-1:1
 const slots=[[0,-4,'溪湾'],[mid*26,-80,mid<0?'星砂岭':'铜叶台'],[-mid*61,-130,mid<0?'赤霞谷':'白松崖']]
 w.layout=slots.map(([cx,cz,name],i)=>{
 if(old&&(old.z>-49?0:old.z>-105?1:2)===i){w.site=i;return old}
 const x=cx+(r()-.5)*(i?14:9),z=cz+(r()-.5)*(i?12:1.5)
 const signs=i===0?[1,-1]:i===1&&r()<.4?[1,-1]:[1]
 return {x,z,name,phase:r()*6.283,rough:r(),ramps:signs.map(sign=>({sign,dx:r()*4-2}))}
 })
 w.bands=3
 if(!old)w.site=-1
 delete w.legacyPlot
 if(w.terrain){w.nodes=[];w.marks={};delete w.terrain;delete w.provisioned}
 w.mapSeed=seed
}
function shapeRadius(q,index,a,c,s,d){
 if(q.original)return d+.52*Math.abs(c)
 let t=a+q.phase,phase=q.rough*6.28
 let base=7.42+.92*Math.sin(2*t)+.91*Math.sin(3*t+phase)+.52*Math.cos(5*t-phase)+.21*Math.sin(9*t+phase)
 if(index%3===1)base+=.78*Math.cos(t*2+1.7)
 if(index%3===2)base+=.76*Math.sin(t*4+.6)
 base=clamp(base,5.28,9.54)*1.75
 for(let g of q.ramps)if(s*g.sign>0){
 let f=clamp((Math.abs(c*halfPlot/Math.abs(s)-g.dx)-1.43)/3.6,0,1)
 base=base*f+(halfPlot/Math.abs(s))*(1-f)
 }
 return base
}
function cellsFor(i){
 const q=contours[i]
 if(!q||q.original)return Array.from({length:64},(_,j)=>j)
 return Array.from({length:196},(_,j)=>j).filter(j=>{
 const x=q.x+(j%14-6.5)*1.7,z=q.z+(Math.floor(j/14)-6.5)*1.7
 return [-.82,0,.82].every(dx=>[-.82,0,.82].every(dz=>inRidge(i,x+dx,z+dz,.005)))
 })
}
function nearNodes(w,x,z,r=4){
 if(!w.region)return w.nodes
 if(!w.spatial||w.spatial.src!==w.nodes){
 let blocks=new Map()
 w.nodes.forEach((q,i)=>{const id=Math.floor(q.x/12)*1000+Math.floor(q.z/12)
 if(!blocks.has(id))blocks.set(id,[])
 blocks.get(id).push(q)})
 Object.defineProperty(w,'spatial',{configurable:true,value:{src:w.nodes,blocks}})
 }
 let out=[]
 for(let a=Math.floor((x-r)/12);a<=Math.floor((x+r)/12);a++)for(let b=Math.floor((z-r)/12);b<=Math.floor((z+r)/12);b++){
 let group=w.spatial.blocks.get(a*1000+b);if(group)out.push(...group)}
 return out
}

function fillRegion(w){
 Object.assign(recipes,extraPlans)
 if(w.terrain&&w.nodes?.length)return
 w.terrain=1;w.drops??=[];w.nodes=[]
 let state=w.mapSeed||1,rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const occupied=new Map()
 function place(x,z,k,s=1,style=0,force=false){
 if(!force&&(!naturalSite(x,z)||trailPosts.some(q=>Math.hypot(q.x-x,q.z-z)<3)||bigSpawns.some(([a,b])=>Math.hypot(a-x,b-z)<6.7)))return
 let a=Math.floor(x/3),b=Math.floor(z/3)
 if(!force)for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)if(occupied.get(i*1000+j)?.some(n=>Math.hypot(x-n.x,z-n.z)<2.14))return
 let hp=k==='木'||k==='石'?3:k==='矿'?4:k==='灵芝'||k==='草'?1:2
 let node={x,z,k,s,style,hp,hits:hp,rad:(({木:.72,矿:.91,石:.84,箱:.72,桶:.62})[k]||0)*s,angle:rand()*6.28,ready:0}
 if(!occupied.has(a*1000+b))occupied.set(a*1000+b,[])
 occupied.get(a*1000+b).push(node);w.nodes.push(node);return node
 }
 for(let [x,z] of trees)place(x,z,'木',.68,1,true).brace=true
 for(let road of mainRoads)for(let [x,z] of road.slice(1,-1)){
 place(x+3,z+3,'箱');place(x+5,z+1,'桶')
 }
 let paths=mainRoads.flatMap(path=>path.slice(1).map(([x,z],i)=>[...path[i],x,z]))
 for(let j=0;j<7400;j++){
 let x=rand()*182-91,z=rand()*171-154
 if(z>12&&Math.abs(x)<12)continue
 if(paths.some(([a,b,c,d])=>{let u=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1);return Math.hypot(x-a-u*(c-a),z-b-u*(d-b))<2.15}))continue
 let v=rand(),k=v<.47?'木':v<.63?'草':v<.67?'灵芝':z<-105?'砂':x>23&&z<-27?'矿':'石'
 place(x,z,k,.64+rand()*.56,k==='木'?(z<-100?1:x>18?2:rand()<.7?0:1):0)
 }
 w.provisioned=false
 settleMap(w)
 for(let [i,n] of w.nodes.entries())if(w.marks?.[i])Object.assign(n,w.marks[i])
 delete w.marks
}
function compactSave(w){
 let marks={}
 w.nodes.forEach((n,i)=>{if(n.hits!==n.hp||n.ready>w.t)marks[i]={hits:n.hits,ready:n.ready}})
 return JSON.stringify({...w,nodes:[],marks})
}

function setupValley(w,seed){
 if(!w.layout){
 const legacy=w.site>=0
 let n=seed>>>0||1,r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)
 const north=r()<.5?-1:1
 let raw=legacy?[[0,5,[1,-1]],[18,2,[-1]]]:[
 [-6+10*r(),2.4+r()*1.4,[1,-1]],
 [22.5+1.6*r(),3.6+r()*1.25,[r()<.5?-1:1]]]
 raw.push([north*(16+6*r()),-37+4*r(),[1]])
 if(r()<.6)raw.push([-north*(16+6*r()),-37+4*r(),[1]])
 w.layout=raw.map(([x,z,signs],i)=>({x,z,phase:r()*6.28,rough:.85+r()*.52,ramps:signs.map(sign=>({sign,dx:legacy&&i<2?0:(r()-.5)*4.9})),name:i===0?'溪湾':i===1?'橡林':x<0?'风崖':'赤松岭'}))
 w.mapSeed=seed
 }
 sites.splice(0,sites.length,...w.layout.map(q=>[q.x,q.z]))
 contours=w.layout.map((q,index)=>{
 let ring=[]
 for(let i=0;i<160;i++){
 let a=i*Math.PI/80,c=Math.cos(a),s=Math.sin(a),d=6.8/Math.max(Math.abs(c),Math.abs(s))
 let more=(.94+.36*Math.sin(a*3+q.phase)+.26*Math.sin(a*7-q.phase)+.14*Math.sin(a*15+q.phase))*q.rough
 let round=[3.3,4.1,2.95,4.6][index]
 let rx=[1.02,1.24,1.04,1.13][index],rz=[1.06,1.01,1.03,1.08][index]
 let curved=6.82*Math.pow((1/rx)**round+(1/rz)**round,1/round)/Math.pow((Math.abs(c)/rx)**round+(Math.abs(s)/rz)**round,1/round)
 let spur=(.5+.5*Math.cos(a*2+q.phase))**3
 more=.69*more+Math.max(0,curved-d)*(.88+.3*spur)+.54*spur
 if(index===0&&s>0)more=Math.min(more,1.93)
 if(index===0&&s<0)more=Math.min(more,1.75)
 if(index>1&&s<0)more=Math.min(more,1.87)
 for(let gate of q.ramps)if(s*gate.sign>0)more*=clamp((Math.abs(c*d-gate.dx)-2.16)/1.52,0,1)
 ring.push(w.region?shapeRadius(q,index,a,c,s,d):Math.min(11.4,d+more))
 }
 return {...q,ring,large:!!w.region}
 })
 contours.forEach((q,i)=>q.cells=q.large?cellsFor(i):Array.from({length:64},(_,j)=>j))
}
function inRidge(i,x,z,pad=0){
 let q=contours[i]
 if(!q)return Math.max(Math.abs(x-sites[i][0]),Math.abs(z-sites[i][1]))<6.8+pad
 x-=q.x;z-=q.z
 if(Math.max(Math.abs(x),Math.abs(z))>(q.large?19:12)+pad)return false
 if(Math.max(Math.abs(x),Math.abs(z))<(q.large?3.5:6.8))return true
 let a=(Math.atan2(z,x)*80/Math.PI+160)%160,j=Math.floor(a)
 return Math.hypot(x,z)<q.ring[j]+(a-j)*(q.ring[(j+1)%160]-q.ring[j])+pad
}
function gateList(i){
 return contours[i]?.ramps||(!i?[{dx:0,sign:1},{dx:0,sign:-1}]:[{dx:0,sign:-1}])
}
function slope(x,z,margin=0){
 for(let i=0;i<sites.length;i++){
 let [a,b]=sites[i]
 for(let g of gateList(i)){
 let d=(z-b)*g.sign-halfPlot
 if(Math.abs(a+g.dx-x)<=(contours[i]?.large?1.09:1.94)+margin&&d>=0&&d<=slopeLen+margin)return (1-clamp(d/slopeLen,0,1))*ridgeH
 }}
 return 0
}
function elevation(x,z){return plotAt({x,z})>=0?ridgeH:slope(x,z)}
function naturalSite(x,z){
 return sites.every((_,i)=>!inRidge(i,x,z,1.13))&&!slope(x,z,1.18)&&!blockedApproach(x,z)
}

function blockedApproach(x,z){
 return contours.some(q=>q.ramps.some(g=>{
 let d=g.sign*(z-q.z)
 return d>halfPlot-1&&d<halfPlot+7.1&&Math.abs(x-q.x-g.dx)<2.82
 }))
}
function settleMap(w){
 w.nodes=w.nodes.filter(n=>trailPosts.every(q=>dist(q,n)>2.7)&&naturalSite(n.x,n.z))
 if(!w.provisioned){
 let x=-4.15,z=16.55
 w.nodes=w.nodes.filter(n=>Math.hypot(n.x-x,n.z-z)>3.8)
 let A=contours[0],gate=A.ramps.find(g=>g.sign>0),opening=A.x+gate.dx
 const candidates=[-6.3,-2.2,-8.3,.25,-10.5,2.4].filter(X=>Math.abs(X-opening)>2.25)
 for(let [k,X] of [['木',candidates[0]],['石',candidates[1]]]){
 const Z=17.15
 w.nodes=w.nodes.filter(n=>Math.hypot(n.x-X,n.z-Z)>1.72)
 w.nodes.push({k,x:X,z:Z,style:k==='木'?1:0,hp:3,hits:3,rad:.63,angle:0,ready:0,s:.79})
 }
 w.provisioned=true
 }
}
const kits={
 猎刀:{skill:'回旋',range:3,hit:16,delay:7,cd:50,desc:'回旋斩击周围，短暂避伤'},
 岩锤:{skill:'震地',range:3.15,hit:29,delay:12,cd:82,desc:'震地打断蓄力，开采岩矿更快'},
 风矛:{skill:'穿风',range:4.45,hit:18,delay:8,cd:55,desc:'前方直线穿刺，最远 7 米'},
 赤铁刀:{skill:'突斩',range:3.25,hit:21,delay:7,cd:38,desc:'向前突进，穿过敌群'}
}
const trailPosts=[{i:1,x:-20,z:-7.5,name:'白鹿浅滩'},{i:2,x:23,z:-9.8,name:'红岩坡'},{i:4,x:0,z:-28,name:'雷峰脚下'}]
const extraPlans={岩锤:['粗制台',{板:2,石:12,皮:2},{岩锤:1}],风矛:['粗制台',{板:3,皮:2,草:4},{风矛:1}]}
function stockpile(w){
 if(!w.terrain)return
 for(let u of Object.values(w.tiles)){
 while(u.job&&u.end<=w.t){
 let end=u.end
 u.readyGoods??={}
 for(let j=0;j<(u.batch||1);j++)add(u.readyGoods,recipes[u.job][2])
 let next=u.orders?.shift()
 if(next){u.job=next.k;u.batch=next.n;u.end=end+next.duration}
 else{delete u.job;delete u.batch;delete u.end}
 }
 }
}
function catchUp(w,ms){
 if(!w.terrain||!Number.isFinite(ms)||ms<50)return
 for(let u of Object.values(w.tiles))if(u.job)u.end-=Math.min(72000,Math.floor(ms/50))
 stockpile(w)
}
function signpost(w,p){
 return trailPosts.find(q=>p.kills.includes(q.i)&&dist(q,p)<2.4)
}
function alertNear(w,p){return w.mobs.some(m=>m.h>0&&m.eng&&dist(m,p)<9)}

function populate(w){
 Object.assign(recipes,extraPlans)
 if(w.terrain)return
 w.terrain=1;w.drops=[];w.nodes=[]
 let seed=w.mapSeed?1+w.mapSeed%2147483645:9419,r=()=>((seed=seed*16807%2147483647)/2147483647)
 function put(x,z,k,s=1,style=0){
 let hp=k==='木'?3:k==='矿'?4:k==='石'?3:k==='草'||k==='灵芝'?1:2
 let radius=({木:.74,矿:.92,石:.86,箱:.72,桶:.62})[k]||0
 w.nodes.push({x,z,k,s,style,hp,hits:hp,rad:radius*s,ready:0,angle:r()*6.28})}
 for(let [x,z,k,s,v] of [[-5.9,15.9,"木",.84],[-2.45,15.7,"石"],[3.2,15.9,"木",1,1],[5.5,15.1,"石"],[-5.9,-4.1,'木',.83],[-2.45,-4.15,'石'],[-6.4,-6.8,'木',1,1],[-3.4,-6.6,'石'],[-7.9,-3.6,'草'],[3.6,-4.5,'木'],[5.6,-3.8,'石'],[8.9,1,'木'],[9.1,4,'石'],[15,-6.8,'木'],[21,-6.5,'石'],[13,-12,'矿'],[16,-14,'矿'],[23,-14,'矿'],[-17,-12,'草'],[-19,-14,'草']])put(x,z,k,s,v)
 for(let [x,z] of [[9,-16],[-10,-17],[16,-30],[-15,-31],[-26,1],[27,6],[-5,-26]]){
 put(x,z,'箱');put(x+1.3,z+.35,'桶');put(x-.55,z-1.48,'桶');put(x+.8,z-1.3,'箱',.8)}
 for(let [x,z] of trees){put(x,z,'木',.68,1);w.nodes.at(-1).brace=true}
 let roads=[[-21,8],[0,5],[18,2],[24,-21],[0,-39],[-24,-18],[-21,8]]
 function onRoad(x,z){
 if(Math.abs(x)<2.6)return true
 for(let [a,b,c,d] of [...roads.slice(1).map(([c,d],i)=>[...roads[i],c,d]),[-24,-18,0,-13],[0,-13,24,-21]]){
 let t=clamp(((x-a)*(c-a)+(z-b)*(d-b))/((c-a)**2+(d-b)**2),0,1)
 if(Math.hypot(x-a-t*(c-a),z-b-t*(d-b))<2.1)return true}
 return false}
 for(let j=0;j<1650&&w.nodes.length<360;j++){
 let x=r()*65-32.5,z=r()*64-47
 if((Math.abs(x)<7&&z>12)||!naturalSite(x,z)||onRoad(x,z)||w.nodes.some(n=>Math.hypot(n.x-x,n.z-z)<2.1)||hunts.some(q=>Math.hypot(x-q[4],z-q[5])<5.2))continue
 let a=r(),k=a<.39?'木':a<.66?'草':a<.7?'灵芝':z<-30?'砂':x>11&&z<-6?'矿':'石'
 put(x,z,k,.67+.53*r(),k==="木"?(x>10&&z<-10?2:z<-24?1:r()<.72?0:1):Math.floor(r()*3))
 }
}
function walkable(w,p,x,z){
 let before=plotAt(p),after=plotAt({x,z})
 if(before!==after){
 const i=Math.max(before,after),[cx,cz]=sites[i]
 if(!gateList(i).some(g=>Math.abs(x-cx-g.dx)<(w.region?.91:1.7)&&Math.abs((z-cz)*g.sign-halfPlot)<1.1))return false
 }
 if(Math.abs(elevation(x,z)-elevation(p.x,p.z))>.52)return false
 if(after<0&&sites.some((_,i)=>inRidge(i,x,z,.28))&&!slope(x,z))return false
 return !nearNodes(w,x,z).some(n=>n.rad&&n.ready<=w.t&&Math.abs(x-n.x)<1.6&&Math.hypot(x-n.x,z-n.z)<n.rad+.27&&Math.hypot(x-n.x,z-n.z)<dist(n,p))
}
function strikeScenery(w,p,ax,az,aoe){
 for(let n of nearNodes(w,p.x,p.z)){
 if(n.ready>w.t||Math.abs(n.x-p.x)>3.3||dist(n,p)>3.25||Math.abs(elevation(p.x,p.z))>1.15)continue
 if(!aoe&&(n.x-p.x)*ax+(n.z-p.z)*az<dist(n,p)*.37)continue
 n.shake=w.t+5;w.lastCut=w.nodes.indexOf(n);w.cutAt=w.t
 n.hits-=p.weapon==='岩锤'&&['石','矿','砂'].includes(n.k)?2:1;if(n.hits>0)continue
 n.ready=w.t+(n.k==='木'?950:720);n.hits=n.hp
 const reward=({箱:['板',2],桶:['油',2],砂:['砂',3],灵芝:['药',1],矿:['矿',8],草:['草',4]})[n.k]||[n.k,12]
 const count=Math.min(reward[1],3)
 for(let j=0;j<count;j++){
 let angle=6.283*j/count+n.angle
 w.drops.push({k:reward[0],amount:Math.floor((j+1)*reward[1]/count)-Math.floor(j*reward[1]/count),x:n.x+Math.cos(angle)*.79,z:n.z+Math.sin(angle)*.79,born:w.t})
 }
 }
}
function lootNearby(w,p){
 let got={}
 w.drops=w.drops.filter(n=>{
 if(w.t-n.born>1800)return false
 if(w.t-n.born<10||dist(n,p)>2.5||elevation(p.x,p.z)>1)return true
 add(got,{[n.k]:n.amount});return false})
 if(Object.keys(got).length){add(p.bag,got);p.msg=Object.entries(got).map(([k,n])=>k+' +'+n).join('　')}
}

function create(){
 let w={t:0,people:[],stock:{},tiles:{},nodes:[],mobs:[],bags:[],site:-1,share:true}
 function mob(i,x,z){w.mobs.push({i,x,z,X:x,Z:z,h:0,resp:0,cd:25})}
 hunts.forEach((a,i)=>mob(i,a[4],a[5]))
 for(let [x,z] of [[-12,-9],[12,-9],[-14,-27],[13,-28],[-21,-32],[22,-34]])mob(5,x,z)
 for(let j=0;j<49;j++){
 let x=Math.round(30*Math.sin(j*37)),z=12-(j*17%56)
 if(sites.some(([a,b])=>Math.abs(x-a)<7&&Math.abs(z-b)<7))continue
 if(Math.hypot(x,z+13)<6||Math.hypot(x,z+39)<5)continue
 w.nodes.push({x,z,k:z<-31?'砂':x>12?'矿':x<-15?'草':j%2?'木':'石',ready:0})}
 for(let [x,z,k] of [[-1.4,1,"木"],[1.2,-1,"石"],[15,-13,"矿"],[19,-13,"矿"],[23,-13,"矿"],[-7,3,'木'],[7,3,'石'],[-7,0,'石'],[7,0,'木'],[9,-9,'灵芝']])w.nodes.push({x,z,k,ready:0})
 return w
}
function join(w,skin){let p={skin,x:0,z:5,hub:true,h:100,mp:100,lv:9,bag:{},kills:[],cd:{},seq:0,msg:'向北追猎 · 挥刀采木石',dx:0,dz:1};w.people.push(p);return p}
function add(a,b){for(let k in b)a[k]=(a[k]||0)+b[k]}
function room(w,id){
 let size=gridSize(w),seen=new Set,stack=[+id]
 while(stack.length){let n=stack.pop();if(seen.has(n))continue
 let t=w.tiles[n];if(!t)return false
 if(['门','墙'].includes(t.obj))continue
 if(n%size===0||n%size===size-1||n<size||n>=size*(size-1))return false
 seen.add(n);stack.push(n-1,n+1,n-size,n+size)}
 return true
}
function home(w){let [x,z]=sites[Math.max(0,w.site)];return {x,z}}
function action(w,p,a){
 let [op,id,k,r]=a,t=w.t,b=p.bag,u=w.tiles[id],near=w.mobile?plotAt(p)===w.site:p.hub||dist(home(w),p)<8,access=w.share||p===w.people[0]
 function pay(cost){let s=access?w.stock:{}
 for(let i in cost)if((b[i]||0)+(s[i]||0)<cost[i])return false
 for(let i in cost){let n=Math.min(b[i]||0,cost[i]);b[i]=(b[i]||0)-n;if(n<cost[i])s[i]-=cost[i]-n}return true}
 if(w.terrain){
 stockpile(w)
 if(op==='驿路'){
 if(w.site<0)return '先建立营地'
 const post=trailPosts.find(q=>q.i===id&&p.kills.includes(q.i))
 let point=signpost(w,p)
 if(!point&&!(near&&post)||point&&id!==-1)return '需要靠近已点亮的路标或营火'
 if(alertNear(w,p))return '脱离战斗后才能赶路'
 if(point&&['矿','砂','锭'].some(k=>b[k]>0))return '携带矿砂或金属时须步行返营'
 if(!point&& !Object.entries(w.tiles).some(([j,u])=>u.obj==='营火'&&dist(p,{x:home(w).x+(j%14-6.5)*1.7,z:home(w).z+(Math.floor(j/14)-6.5)*1.7})<2.5))return '走到营火旁再出发'
 let j=+Object.keys(w.tiles).find(k=>w.tiles[k].obj==='营火')
 let destination=post||{x:home(w).x+(j%14-6.5)*1.7,z:home(w).z+(Math.floor(j/14)-6.5)*1.7}
 p.x=destination.x;p.z=destination.z;p.safe=0;p.swing=0;p.buffer={};return post?'抵达 '+post.name:'回到营地'
 }
 if(op==='取'&&near&&u?.readyGoods){add(b,u.readyGoods);delete u.readyGoods;return '已收取成品'}
 if(op==='拆'&&u?.readyGoods)return '先领取成品'
 if(op==='做'&&near&&access&&u?.obj&&Object.hasOwn(recipes,k)&&(recipes[k][0]===u.obj||u.obj==='土炉'&&k==='赤锭')){
 if((u.orders?.length||0)>=3)return '队列已满'
 if(Object.hasOwn(extraPlans,k)&&!p.kills.includes(0))return '先击败封豨'
 let cost={...recipes[k][1]}
 if(u.floor==='石纹板')for(let i in cost)cost[i]=Math.ceil(cost[i]*.8)
 if(!pay(cost))return '材料不足'
 let n=1;while(r===3&&n<3&&pay(cost))n++
 let duration=n*(k==='赤锭'?(u.obj==='土炉'?900:480):100)*(room(w,id)?.8:1)
 if(u.job){(u.orders??=[]).push({k,n,duration});return '已加入队列'}
 u.job=k;u.batch=n;u.end=t+duration;return '加工中'}
 }
 if(w.mobile){
 if(op==='契约'){
 let m=w.mobs[id]
 if(!m||m.bound||m.h<=0||m.h>m.max*.3||dist(p,m)>3)return '靠近生命低于 30% 的猎物'
 p.trait=[1,4,5].includes(m.i)?'守护':[2,6].includes(m.i)?'迅捷':'猛攻'
 p.traitEnd=t+2400;p.h=Math.min(100,p.h+15);m.freeze=t+22;m.bound=true
 return p.trait+' · 持续 120 秒'}
 if(op==='开府')return '请在固定地块放置营火'
 if(op==='认领'){
 let err=placeCheck(w,p,id,'营火');if(err)return err
 pay({木:6,石:6});w.site=plotAt(p);w.tiles[id]={floor:'地板',obj:'营火'};return '整块领地已认领'}
 if(op==='建'||op==='拆'){let err=placeCheck(w,p,id,op==='拆'?'拆除':k);if(err)return err}
 if(op==='移'&&u?.obj==='营火')return '不能移动核心'
 }
 if(op==='出发'&&p.hub){p.hub=false;Object.assign(p,home(w));return '向北追猎封豨 · 挥刀采木石'}
 if(op==='入谷'&&near&&!p.hub){p.hub=true;p.x=0;p.z=5;return '回到溪台'}
 if(op==='神通'&&canCast(p)){p.magic=p.magic==='水幕'?'火羽':'水幕';return '已切换 '+p.magic}
 if(op==='修桥'&&!w.bridge&&dist(p,{x:11,z:-23})<4){
 if(!access||!pay({锭:2,板:4}))return '需赤锭 2、木板 4 和共享权限'
 w.bridge=true;return '索桥已通 · 靠近桥头快速过桥'}
 if(op==='过桥'&&w.bridge&&Math.abs(p.x-11)<4&&Math.min(Math.abs(p.z+23),Math.abs(p.z+34))<4){
 p.z=p.z<-28?-23:-34;return '已过桥'}
 if(op==='采'&&!p.hub){
 let pack=w.bags.find(q=>dist(p,q)<3)
 if(pack){add(b,pack.bag);w.bags.splice(w.bags.indexOf(pack),1);return '拾回行囊'}
 if(w.terrain)return '挥刀砍伐或开采'
 let n=(w.mobile?[...w.nodes].sort((a,b)=>dist(p,a)-dist(p,b)):w.nodes).find(q=>q.ready<=t&&!(q.mined?.[w.people.indexOf(p)]>t)&&dist(q,p)<3)
 if(!n)return '靠近发光的物资再采集'
 if(w.mobile&&n.k!=='灵芝'&&(n.struck=(n.struck||0)+1)<2){n.shake=t+4;return '再挥一刀'} n.struck=0; if(n.k==='矿'){
 n.mined??={}
 n.mined[w.people.indexOf(p)]=t+500
 }else n.ready=t+500;p.swing=t+6
 if(n.k==='灵芝'){p.h=100;return '灵芝恢复全部生命'}
 let count=n.k==='矿'?8:n.k==='砂'?3:12;add(b,{[n.k]:count});return n.k+' +'+count}
 if(op==='药'&&b.药){b.药--;p.h=Math.min(100,p.h+55);return '恢复气血'}
 if(op==='装备'&&['猎刀','赤铁刀','岭行甲','风矛','岩锤'].includes(id)&&b[id]){
 if(id==='岭行甲')p.armor=true;else p.weapon=id
 p.lv=9+(p.weapon==='赤铁刀'?10:p.weapon==='岩锤'||p.weapon==='风矛'?5:p.weapon?3:0)+(p.armor?6:0);return '已穿戴 '+id}
 if(op==='开府'&&!p.hub&&w.site<0&&p.kills.includes(0)&&sites[id]&&dist(p,{x:sites[id][0],z:sites[id][1]})<8){w.site=id;return '府心已立'}
 if(op==='休'&&p.hub){p.h=p.mp=100;return '休整完毕'}
 if(!near||w.site<0)return '请到领地开府或返回山府'
 if(op==='休'){p.h=p.mp=100;return '休整完毕'}
 if(op==='权限'&&p===w.people[0]){w.share=!w.share;return '已更新权限'}
 if(!access)return '房主已关闭共享'
 if(op==='存'&&Object.values(w.tiles).some(q=>q.obj==='仓箱')){for(let i of ['木','石','板','砖','矿','锭','草','皮','油','砂','硬皮','精皮']){add(w.stock,{[i]:b[i]||0});b[i]=0}return '材料已归仓'}
 if(!Number.isInteger(id)||id<0||id>=gridSize(w)**2)return '需先建仓箱或准备药品'
 if(op==='建'&&Object.hasOwn(plans,k)){
 let [need,cost]=plans[k],floor=k==='地板'||k==='石纹板'
 if(!(w.mobile&&need===0)&&!p.kills.includes(need))return '需击败'+hunts[need][0]
 if(floor?u:!u||u.obj)return floor?'已有地板':'请选择空地板'
 if(!pay(cost))return '材料不足'
 if(floor)w.tiles[id]={floor:k};else Object.assign(u,{obj:k,r:r&3})
 return '建成 '+k}
 if(!u)return '请选择建筑'
 if(op==='移'&&u.obj&&Number.isInteger(k)&&w.tiles[k]&&!w.tiles[k].obj){let f=u.floor;w.tiles[id]={floor:f};u.floor=w.tiles[k].floor;w.tiles[k]=u;return '移动完成'}
 if(op==='拆'){if(u.job)return '先领产物'
 add(b,plans[u.obj||u.floor][1]);if(u.obj)delete u.obj;else delete w.tiles[id];return '全额返还行囊'}
 if(op==='取'&&u.job&&u.end<=t){for(let j=0;j<(u.batch||1);j++)add(b,recipes[u.job][2]);delete u.batch;delete u.job;return '产物已入袋'}
 if(op==='改炉'&&u.obj==='土炉'&&p.kills.includes(2)){u.obj='熔炉';return '已改为赤炉'}
 if(op==='做'&&!u.job&&Object.hasOwn(recipes,k)&&(recipes[k][0]===u.obj||u.obj==='土炉'&&k==='赤锭')){
 let cost={...recipes[k][1]};if(u.floor==='石纹板')for(let i in cost)cost[i]=Math.ceil(cost[i]*.8)
 if(!pay(cost))return '材料不足'
 u.job=k;u.batch=1;if(w.mobile&&r===3)while(u.batch<3&&pay(cost))u.batch++;u.end=t+u.batch*(k==='赤锭'?(u.obj==='土炉'?900:480):100)*(room(w,id)?.8:1);return '加工中'}
 return '当前无法操作'
}
function step(w,inputs){
 stockpile(w);let t=++w.t,active=w.people.filter((p,i)=>inputs[i])
 for(let p of active){
 let a=inputs[w.people.indexOf(p)],x=+a.x||0,z=+a.z||0,d=Math.max(1,Math.hypot(x,z))
 if(!Number.isFinite(d))continue
 if(a.seq>p.seq&&Array.isArray(a.op)){p.seq=a.seq;p.msg=action(w,p,a.op)}
 p.mp=Math.min(100,p.mp+(t%24000<9600?.19:.32))
 if(p.hub){
 p.walk=!!(x||z)
 if(p.walk){p.dx=x/d;p.dz=z/d;p.x=clamp(p.x+p.dx*.26,-8,8);p.z=clamp(p.z+p.dz*.26,-1,10)}
 if(p.z<=-.96){p.hub=false;Object.assign(p,home(w))}
 continue
 }
 let size=gridSize(w)
 let speed=dist(p,{x:hunts[1][4],z:hunts[1][5]})<8&&!p.kills.includes(1)?.165:.29
 if(w.mobile&&p.lock>t)speed*=.52; if(a.dash&&!(p.cd.dash>t)){p.cd.dash=t+(p.traitEnd>t&&p.trait==="迅捷"?32:48);p.safe=t+5;p.swing=0;p.vx=x||z?x/d:-p.dx;p.vz=x||z?z/d:-p.dz}
 if(p.safe>t){x=p.vx;z=p.vz;d=1;speed=.82}
 p.walk=!!(x||z)
 if(p.walk){p.dx=x/d;p.dz=z/d}
 let bound=w.region?92:32,X=clamp(p.x+x/d*speed,-bound,bound),Z=clamp(p.z+z/d*speed,w.region?-156:-47,w.terrain?18:15),h=home(w)
 if(w.terrain){
 lootNearby(w,p)
 if(!walkable(w,p,X,Z)){
 if(walkable(w,p,X,p.z))Z=p.z
 else if(walkable(w,p,p.x,Z))X=p.x
 else {X=p.x;Z=p.z}}
 }
 if(!Object.entries(w.tiles).some(([i,u])=>u.obj==='墙'&&Math.abs(X-h.x-(i%size-(size-1)/2)*1.7)<.87&&Math.abs(Z-h.z-(Math.floor(i/size)-(size-1)/2)*1.7)<.87)){p.x=X;p.z=Z}
 if(w.bags.some(b=>dist(b,p)<1.4))p.msg=action(w,p,['采'])
 let aim=Math.hypot(a.ax,a.az),manual=Number.isFinite(aim)&&aim>.1
 p.buffer??={}
 for(let key of ['hit','spin','spell'])if(a[key])p.buffer[key]=t+3
 let ax=manual?a.ax/aim:p.dx,az=manual?a.az/aim:p.dz
 let dot=m=>((m.x-p.x)*ax+(m.z-p.z)*az)/(dist(m,p)||1)
 let enemies=w.mobs.filter(m=>m.h>0).sort((a,b)=>dist(a,p)-dist(b,p)+(manual?5*(dot(b)-dot(a)):0))
 for(let [key,range,power,delay] of [['spell',11,32,42],['spin',3.9,38,38],['hit',3,14,7]]){
 const kit=w.terrain?kits[p.weapon]:null
 if(key==='hit'&&kit){range=kit.range;power=kit.hit;delay=kit.delay}
 if(key==='spin'&&kit){delay=kit.cd;range=p.weapon==='风矛'?7:4}
 if(key==='spin'&&!kit&&p.weapon!=='赤铁刀'||key==='spell'&&!canCast(p))continue
 if(p.lock>t||!(p.buffer[key]>=t)||p.cd[key]>t||p.safe>t||key==='spell'&&p.mp<25)continue
 p.buffer[key]=0
 let target=enemies.find(m=>m.h>0&&dist(m,p)<=range&&(!manual||key==='spin'||dot(m)>.26))
 if(w.terrain&&key!=='spell'){
 let node=nearNodes(w,p.x,p.z).filter(n=>n.ready<=t&&dist(n,p)<3.25&&(!manual||dot(n)>.37)).sort((a,b)=>dist(p,a)-dist(p,b))[0]
 if(!target&&node&&!manual)target=node
 let d=target?dist(target,p):0
 strikeScenery(w,p,d?(target.x-p.x)/d:ax,d?(target.z-p.z)/d:az,key==='spin')
 }
 if(!w.terrain&&!target&&key!=='spell'&&key==='hit'&&w.nodes.some(n=>n.ready<=t&&!(n.mined?.[w.people.indexOf(p)]>t)&&dist(n,p)<3))p.msg=action(w,p,['采'])
 if(target){let l=dist(target,p)||1;ax=(target.x-p.x)/l;az=(target.z-p.z)/l}
 else target={x:p.x+ax*range,z:p.z+az*range}
 p.dx=p.faceX=ax;p.dz=p.faceZ=az;p.lock=t+4
 if(key==='hit'){
 p.combo=p.lastHit>t-17?p.combo%3+1:1;p.lastHit=t
 if(p.combo===3){power=kit?Math.ceil(power*1.68):27;delay+=3;range+=.45}
 }
 p.swing=t+6;p.skill=key;p.cd[key]=t+delay
 if(key==='spell'){p.mp-=25;p.tx=target.x;p.tz=target.z;if(p.magic==='水幕'){p.shield=t+32;continue}power=55}
 if(key==='spin'){
 if(p.weapon==='岩锤'){power=46;range=4.3}
 else if(p.weapon==='风矛'){power=58;range=7}
 else if(p.weapon==='猎刀'){p.safe=t+4;p.vx=p.vz=0;range=3.9;power=39}
 else {p.safe=t+4;p.vx=ax;p.vz=az;range=5.4;power=62}
 }
 for(let m of enemies){
 if(w.terrain&&Math.abs(elevation(m.x,m.z)-elevation(p.x,p.z))>1.1)continue; if(m.h<=0||dist(m,p)>range||key==='spell'&&m!==target||key==='hit'&&dot(m)<(p.combo===3?-.3:.18)&&dist(m,p)>.75)continue
 if(w.terrain&&p.weapon==='风矛'&&key!=='spell'&&(dot(m)<0||Math.abs((m.x-p.x)*az-(m.z-p.z)*ax)>(key==='spin'?1.12:.88)))continue
 if(key==='spin'&&p.weapon==='岩锤'&&m.warn&&!(m.resist>t)){delete m.warn;m.cd=t+27;m.resist=t+150;m.stun=t+14;p.msg='震地打断'}
 m.h-=Math.round(power*(p.traitEnd>t&&p.trait==="猛攻"?1.2:1)*(m.stun>t?1.7:1)*clamp(1+.03*(p.lv-(hunts[m.i]?.[2]||10)),.75,1.25))
 m.impact=t;m.crit=key==='hit'&&p.combo===3
 if(m.h<=0){
 if(m.i===0)w.fallen=true
 if(m.i===4&&!w.expanded&&!w.mobile){
 w.tiles=Object.fromEntries(Object.entries(w.tiles).map(([id,u])=>[(Math.floor(id/6)+1)*8+id%6+1,u]))
 w.expanded=true}
 m.resp=t+(m.i<5?1100:450);delete m.warn
 for(let q of active)if(!q.hub&&dist(q,m)<16){add(q.bag,m.i===6?{草:3,油:2}:m.i===5?(m.Z<-105?{硬皮:3,石:4}:{皮:3,石:4}):m.i===4||m.Z<-30?{硬皮:4,油:2}:{皮:4,油:2})
 if(m.i<5&&!q.kills.includes(m.i)){q.kills.push(m.i);q.msg='解锁 '+hunts[m.i][3]}else q.msg='猎获材料'}}
 }}}
 let outside=active.filter(q=>!q.hub&&(w.mobile?plotAt(q)<0:!sites.some(([x,z])=>Math.hypot(q.x-x,q.z-z)<6)))
 for(let m of w.mobs){
 if(m.h<=0){if(m.resp>t)continue;m.bound=false;m.h=m.max=[230,350,430,128,670,68,90][m.i];m.x=m.X;m.z=m.Z;m.cd=t+23;m.eng=false}
 if(m.freeze>t||m.stun>t||!active.length)continue
 let p=outside.sort((a,b)=>dist(a,m)-dist(b,m))[0],d=p?dist(p,m):Infinity,line=[0,3,5].includes(m.i)
 if(d>(m.eng?12:m.i<5?(w.region?6.6:9):m.i===6?7:5)||Math.hypot(m.x-m.X,m.z-m.Z)>14){
 let x=m.X+([3,5,6].includes(m.i)?(m.i===6?2.6:4)*Math.sin(t/65+m.X):0)
 if(w.region&&m.i>=5&&elevation(x,m.Z)>.2)x=m.X
 m.x+=(x-m.x)*.06;m.z+=(m.Z+(m.i===6&&elevation(x,m.Z+2*Math.cos(t/65+m.X))<.2?2*Math.cos(t/65+m.X):0)-m.z)*.06;m.h=m.max;m.eng=false;delete m.warn;continue}
 if(!m.eng){m.eng=true;m.h=m.max=[230,350,430,128,670,68,90][m.i]*(outside.length===2?1.55:1)}
 if(d<.97&&!(p.safe>t)&&!m.warn&&Math.hypot(m.x-m.X,m.z-m.Z)<9){
 let push=(.97-d)*.39
 m.x+=d?(m.x-p.x)*push/d:0;m.z+=d?(m.z-p.z)*push/d:-push
 }
 if(m.warn){
 if(t<m.warn.end)continue
 let v=m.warn
 for(let q of outside){
 let x=q.x-v.x,z=q.z-v.z,s=x*v.dx+z*v.dz
 let hit=line?s>=-.6&&s<=v.len&&Math.abs(x*v.dz-z*v.dx)<1.15:dist(q,v)<v.len
 if(v.extra)hit ||=v.extra.some(a=>dist(q,a)<v.len)
 if(q.safe>t||q.shield>t||!hit)continue
 q.h-=([19,23,31,25,38,10,12][m.i]-(q.armor?8:0)-(q.traitEnd>t&&q.trait==="守护"?5:0));q.hurt=t+7
 if(q.h<=0){if(q.kills.includes(0)){let bag={};for(let k in q.bag)if(!['猎刀','赤铁刀','岭行甲','风矛','岩锤'].includes(k)){bag[k]=q.bag[k];q.bag[k]=0}w.bags.push({x:q.x,z:q.z,bag})}
 Object.assign(q,home(w),{h:100,msg:'负伤回府 · 金袋可拾回'})}}
 if(line&&m.i===0&&!w.fallen){
 for(let [X,Z] of trees){let brace=w.terrain?w.nodes.find(n=>n.brace&&n.x===X&&n.z===Z):null;if(brace&&brace.ready>t)continue;
 let x=X-v.x,z=Z-v.z,s=x*v.dx+z*v.dz
 if(s>0&&s<v.len+1&&Math.abs(x*v.dz-z*v.dx)<1.48){
 m.stun=t+48;w.fallen=true;if(brace){brace.ready=t+950;brace.hits=brace.hp;w.drops.push({x:X,z:Z,k:'木',amount:12,born:t})}v.len=s;p.msg='撞树破甲！贴身连击';break}}}
 if(line&&w.terrain){for(let i=0;i<v.len;i+=.22)if(elevation(m.x+v.dx*i,m.z+v.dz*i)>.6){v.len=Math.max(0,i-.3);break}}
 if(line){let b=w.region?92:32;m.x=clamp(m.x+v.dx*v.len,-b,b);m.z=clamp(m.z+v.dz*v.len,w.region?-156:-47,15)}
 if(m.i===1&&v.len<4){v.len+=1.25;v.end=t+14;continue}
 delete m.warn;m.cd=t+(m.h<m.max*.45?8:23);continue}
 let dx=(p.x-m.x)/(d||1),dz=(p.z-m.z)/(d||1),far=[1,2,6].includes(m.i)
 if(d>(far?8:line?5:2.5)){if(!w.terrain||elevation(m.x+dx*.115,m.z+dz*.115)<.6){m.x+=dx*.115;m.z+=dz*.115}}
 else if(t>=m.cd){m.warn={x:far?p.x:m.x,z:far?p.z:m.z,dx,dz,line,len:line?6:m.i===6?1.65:far?2.2:3.6,end:t+(m.i===3?14:19)}
 if(m.i===2||m.i===4){
 let v=m.warn
 if(m.i===4){v.len=2.5;v.x=p.x;v.z=p.z}
 v.extra=[-1,1].map(sign=>({x:v.x+sign*4*dz,z:v.z-sign*4*dx}))
 }
 }
 }}
if(typeof module!=='undefined')module.exports={regionLayout,fillRegion,compactSave,nearNodes,placeCheck,contoursNow:()=>contours,settleMap,sites,setupValley,plotAt,gateList,stockpile,catchUp,populate,walkable,elevation,create,step,join,action,room}
