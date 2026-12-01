const {chromium}=require('@playwright/test');
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),cp=require('node:child_process'),path=require('node:path');
const html=cp.execFileSync('python3',['common/web/page.py','DAIKIN/web/index.html','--minify']);
const codec=import('../frontend/src/wireCodec.js');
const initial=cp.execFileSync(process.env.SCREEN_SCENE_CODEC,['default']);
let scene=Buffer.from(initial),upload,meta,writes=[],weatherConfig,display,brightnessRequest,brightnessPending,policy,moduleState,media,streamConfig,linkConfig,mediaUpload,mediaMeta,albumSettings,albumMode,sense,sensePending;
const brightness=()=>({supported:true,available:true,requested_percent:display.luminance,ceiling_percent:10,applied_percent:Math.min(10,display.luminance),asleep:false,age_ms:0});
function crc(data){let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return (c^0xffffffff)>>>0;}
function senseSnapshot(){return {supported:true,available:true,session:88,request:sense.request,state:sense.state,code:sense.code,resource_state:sense.resource_state,active:sense.active,received:sense.received,total:sense.total,crc:sense.crc,scanned:sense.scanned};}
function senseStart(op,params={}){sense.request++;sense.state='pending';sensePending={op,params};return senseSnapshot();}
function senseAck(){
 assert(sensePending);const {op,params}=sensePending;
 if(op==='begin'){const header=Buffer.from(params.header,'base64');sense.total=header.readUInt32LE(8);sense.expectedCrc=params.crc32;sense.crc=params.crc32;sense.received=16;sense.resource_state=7;sense.active=true;sense.scanned=0;}
 else if(op==='query'){if(sense.resource_state===7){sense.scanned=0x100000;sense.resource_state=6;sense.active=true;}}
 else if(op==='chunk'){const bytes=Buffer.from(params.bytes,'base64');assert.equal(params.offset,sense.received);sense.received+=bytes.length;}
 else if(op==='commit'){sense.resource_state=1;sense.active=false;sense.crc=sense.expectedCrc;}
 sense.state='complete';sense.code=0;sensePending=null;return senseSnapshot();
}
function sensePackFixture(){
 const raw=Buffer.alloc(1200);for(let i=0;i<raw.length;i++)raw[i]=i%251;const total=36+raw.length,pack=Buffer.alloc(total);
 pack.write('IOTSNS01',0,'ascii');pack.writeUInt32LE(total,8);pack.writeUInt16LE(1,12);
 pack.writeUInt16LE(1,16);pack.writeUInt16LE(2,18);pack.writeUInt16LE(2,20);pack.writeUInt16LE(0,22);
 pack.writeUInt32LE(36,24);pack.writeUInt32LE(raw.length,28);pack.writeUInt32LE(crc(raw),32);raw.copy(pack,36);return pack;
}
const status=()=>({model:'daikin',hardware_model:'BRY88BBA15G',device_id:'aabbccddeeff',name:'Room air',version:'dev-dirty',wifi_connected:true,sensors:{co2:{valid:true,value:641,age_ms:0}},screen:{extension_supported:true,capabilities:1533|8192|4194304|8388608|16777216|33554432|67108864|268435456|536870912|1073741824,module:moduleState,settings:{display},settings_request:brightnessRequest,brightness:brightness(),layout_revision:scene.readUInt32LE(4),mcu_layout_revision:scene.readUInt32LE(4),storage:'owned',ota:{state:'empty',installable:false,gate:'bootloader_unverified'}}});
const actions=['status.get','config.get','capabilities.get','binding.status.get','screen.settings.get','screen.settings.set','screen.display.get','screen.display.set','screen.layout.get','screen.layout.begin','screen.layout.chunk','screen.layout.commit','screen.reminders.get','screen.reminders.set','screen.reminders.configure','screen.reminders.push','screen.weather.get','screen.weather.set','screen.module.get','screen.module.set','screen.album.mode.get','screen.album.mode.policy','screen.sense.get','screen.sense.receipt.get','screen.sense.begin','screen.sense.chunk','screen.sense.commit',...['link.get','link.set','media.begin','media.chunk','media.commit','media.cancel','media.get','push.send','push.update','push.get','push.dismiss','push.select','stream.get','stream.set','stream.start','stream.stop'].map(a=>'screen.'+a)];
const server=http.createServer(async(req,res)=>{
 try{
 const {encodeWire,decodeWire}=await codec,reply=(code,data={},n=200)=>res.writeHead(n,{'Content-Type':'application/msgpack'}).end(encodeWire({code,data}));
 if(req.url==='/api/v1/info')return reply('ok',{api_version:1,device_id:'aabbccddeeff',model:'daikin',firmware_version:'dev-dirty',variant:'full',wire_version:1,wire_formats:['msgpack'],default_wire_format:'msgpack',password_set:false});
 if(req.method==='GET'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(html);return;}
 const chunks=[];for await(const p of req)chunks.push(p);const request=decodeWire(Buffer.concat(chunks),'msgpack');assert.equal(req.headers['content-type'],'application/msgpack');
 if(req.url==='/api/v1/auth/login')return reply('ok',{token:'a'.repeat(32)});
 const {action,params={}}=request;writes.push({action,params});let data={};
 if(action==='status.get'||action==='config.get')data=status();
 else if(action==='capabilities.get')data={device_id:'aabbccddeeff',model:'daikin',firmware_version:'dev-dirty',variant:'full',actions,business_status:true};
 else if(action==='binding.status.get')data={peers:[],max_sessions:4};
 else if(action==='screen.settings.get'){
  if(brightnessPending){if(brightnessPending.wait--){}else{display=brightnessPending.display;brightnessRequest={token:brightnessPending.token,code:0,state:'confirmed'};brightnessPending=null;}}
  data={settings:{display},saved_settings:{display},snapshot_age_ms:0,request:brightnessRequest,brightness:brightness()};
 }
 else if(action==='screen.settings.set'){const token='brightness-'+writes.length;brightnessRequest={token,code:-1,state:'pending'};brightnessPending={token,display:params.display,wait:1};data={token};}
 else if(action==='screen.display.get')data=policy;
 else if(action==='screen.display.set'){policy={...policy,...params,revision:policy.revision+1};policy.applied_revision=policy.revision;data=policy;}
 else if(action==='screen.layout.get')data={revision:scene.readUInt32LE(4),crc:crc(scene),total:scene.length,offset:params.offset,bytes:scene.subarray(params.offset,params.offset+params.limit).toString('base64')};
 else if(action==='screen.layout.begin'){meta=params;upload=Buffer.alloc(params.total);}
 else if(action==='screen.layout.chunk')Buffer.from(params.bytes,'base64').copy(upload,params.offset);
 else if(action==='screen.layout.commit'){assert.equal(crc(upload),meta.crc);scene=upload;data={revision:meta.revision};}
 else if(action==='screen.media.get'||action==='screen.push.get')data=media;
  else if(action==='screen.album.mode.get')data={...media,dedicated_album_supported:true,album_settings:albumSettings,album_mode:albumMode,album_settings_applied:true};
  else if(action==='screen.album.mode.policy'){
   const sequence=media.request.sequence+1;data={request:sequence,id:0,state:'pending'};
   albumSettings={...params};albumMode={...albumMode,...params};
   media.request={sequence,id:0,state:'complete',result:0};media.album_settings=albumSettings;media.album_mode=albumMode;media.album_settings_applied=true;
  }
 else if(action.startsWith('screen.media.')||action==='screen.push.send'||action==='screen.push.update'||action==='screen.push.dismiss'||action==='screen.push.select'||['screen.stream.set','screen.stream.start','screen.stream.stop'].includes(action)){
  const sequence=media.request.sequence+1;data={request:sequence,id:params.id||0,state:'pending'};
  media.request={sequence,id:params.id||0,state:'complete',result:0};
  if(action==='screen.media.begin'){mediaMeta=params;mediaUpload=Buffer.alloc(params.total);}
  if(action==='screen.media.chunk'){assert(params.offset<mediaUpload.length);assert(Buffer.from(params.bytes,'base64').length<=512);Buffer.from(params.bytes,'base64').copy(mediaUpload,params.offset);}
  if(action==='screen.media.commit'){assert.equal(crc(mediaUpload),mediaMeta.crc32);assert.equal(mediaUpload.readUInt16BE(0),0xffd8);assert.equal(mediaUpload.readUInt16BE(mediaUpload.length-2),0xffd9);const sof=mediaUpload.indexOf(Buffer.from([0xff,0xc0]));assert(sof>0);assert.equal(mediaUpload.readUInt16BE(sof+5),240);assert.equal(mediaUpload.readUInt16BE(sof+7),320);assert.equal(mediaUpload.indexOf(Buffer.from([0xff,0xc2])),-1);}
  if(action==='screen.push.select')media.view_index=params.index;
  if(action==='screen.push.send'){media.last_push_id=params.url?424242:params.id;if(!media.messages.some(m=>m.id===media.last_push_id))media.messages.push({id:media.last_push_id,state:'displayed'});media.queue=media.messages.filter(m=>m.state==='displayed');}
  if(action==='screen.push.update'){assert(media.queue.some(m=>m.id===params.id));media.last_push_id=987654;/* Another send may be newer than the updated notice. */}
  if(action==='screen.push.dismiss')media.messages.find(m=>m.id===params.id).state='dismissed';
  if(action==='screen.stream.set')streamConfig={...streamConfig,...params,password_set:true};
  if(action==='screen.stream.start')streamConfig.enabled=true;
  if(action==='screen.stream.stop')streamConfig.enabled=false;
 }
 else if(action==='screen.stream.get'){data={...streamConfig};delete data.password;}
 else if(action==='screen.link.get')data=linkConfig;
 else if(action==='screen.link.set')linkConfig={...linkConfig,...params};
 else if(action==='screen.reminders.get')data={timezone:480,wake:0,rules:[],notices:[]};
 else if(action==='screen.module.get')data=moduleState;
 else if(action==='screen.module.set'){moduleState={...moduleState,state:'complete',request:moduleState.request+1,set_high:params.set_high,remaining_ms:params.duration_ms};data={request:moduleState.request,state:'pending'};}
 else if(action==='screen.weather.get')data={config:weatherConfig};
 else if(action==='screen.weather.set')weatherConfig={...weatherConfig,...params,key_set:params.provider!=='openmeteo'};
 else if(action==='screen.sense.get')data=senseStart('query');
 else if(action==='screen.sense.receipt.get')data=senseAck();
 else if(action==='screen.sense.begin')data=senseStart('begin',params);
 else if(action==='screen.sense.chunk')data=senseStart('chunk',params);
 else if(action==='screen.sense.commit')data=senseStart('commit',params);
 return reply(action.endsWith('.commit')?'accepted':'ok',data);
 }catch(e){console.error(e);res.writeHead(500).end();}
});
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const browser=await chromium.launch({headless:true});
 try{for(const width of [390,1280])for(const lang of ['en','zh-CN']){
  scene=Buffer.from(initial);writes=[];sense={request:0,state:'idle',code:0,resource_state:0,active:false,received:0,total:0,crc:0,scanned:0,expectedCrc:0};sensePending=null;albumSettings={priority:'high',brightness:30,external_minutes:0,battery_minutes:5,exit_single:false,exit_double:true,exit_manual:true};albumMode={...albumSettings,session:123,image_id:0,view:0,active:false,page:7,applied_brightness:0};media={request:{sequence:0,id:0,state:'idle'},messages:[],queue:[],update_supported:true,policy_supported:true,queue_capacity:16,image_capacity:4,stack_capacity:4,queued:0,view_index:0,dedicated_album_supported:true,album_settings:albumSettings,album_mode:albumMode,album_settings_applied:true};streamConfig={url:'http://camera/mjpeg',username:'viewer',password_set:true,width:320,height:240,fps:1,verify_tls:true,enabled:false,state:'paused'};linkConfig={mode:'fixed',rate:115200,max_rate:921600,actual_rate:115200,state:'ready',crc_errors:0,fallbacks:0};moduleState={supported:true,available:true,initialized:true,set_high:true,remaining_ms:0,valid_frames:50,request:0,state:'idle'};policy={supported:true,revision:1,applied_revision:1,ceiling:40,external_minutes:2,battery_minutes:1,idle_brightness:0,idle_page:255,plans:[],page_policy_supported:true,home_page_id:0,page_overrides:[]};display={luminance:60,data_type:1,power_screen_time:2,battery_screen_time:1};brightnessRequest={token:'',code:-1,state:'idle'};brightnessPending=null;weatherConfig={enabled:true,provider:'openweather',key_set:true,latitude:31.2,longitude:121.4,label:'Shanghai',interval:900};const errors=[],page=await browser.newPage({viewport:{width,height:900}});page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port+'/#settings/screen');await page.waitForFunction(()=>document.querySelector('#screenEditor')?.hidden===false,null,{timeout:10000}).catch(async e=>{console.error({errors,writes,debug:await page.evaluate(()=>({text:document.body.textContent.slice(-1800),state:UI.state,caps:UI.caps}))});throw e;});
  await page.evaluate(lang=>{I18N.set(lang);document.querySelectorAll('#screenEditor details').forEach(d=>d.open=true);},lang);
  // The five-item Sense home must preview at the MCU's native fixed geometry.
  await page.locator('#screenTab_layout').click();
  await page.waitForFunction(()=>document.querySelector('#screenGrid [data-component="1"]')&&document.querySelector('#screenGrid [data-component="5"]'));
  const homeGeometry=await page.evaluate(()=>{
   const g=document.querySelector('#screenGrid').getBoundingClientRect(),box=id=>{const r=document.querySelector('#screenGrid [data-component="'+id+'"]').getBoundingClientRect();return {x:(r.x-g.x)*480/g.width,y:(r.y-g.y)*854/g.height,w:r.width*480/g.width,h:r.height*854/g.height};};
   return {clock:box(1),weather:box(5),sensorA:box(2),sensorB:box(4),sensorC:box(3)};
  });
  for(const [name,expected] of Object.entries({clock:{x:16,y:66,w:448,h:206},weather:{x:16,y:280,w:448,h:404},sensorA:{x:16,y:692,w:149,h:146},sensorB:{x:165,y:692,w:149,h:146},sensorC:{x:314,y:692,w:150,h:146}}))
   for(const [key,value] of Object.entries(expected))assert(Math.abs(homeGeometry[name][key]-value)<0.3,name+'.'+key+': '+homeGeometry[name][key]+' != '+value);
  assert.equal(await page.locator('.screen-sense-weather-preview').count(),1);
  assert.equal(await page.locator('.screen-sense-home-sensor').count(),3);
  assert.equal(await page.locator('.screen-flip-unit').count(),3);
  assert.equal(await page.locator('.screen-flip-separator').count(),0);
  const clockParts=await page.evaluate(()=>{
   const g=document.querySelector('#screenGrid').getBoundingClientRect();
   return Object.fromEntries([...document.querySelectorAll('#screenGrid .screen-flip-unit')].map(el=>{
    const r=el.getBoundingClientRect(),key=el.classList.contains('screen-flip-hour')?'hour':el.classList.contains('screen-flip-minute')?'minute':'seconds';
    return [key,{x:(r.x-g.x)*480/g.width,y:(r.y-g.y)*854/g.height,w:r.width*480/g.width,h:r.height*854/g.height}];
   }));
  });
  for(const [name,expected] of Object.entries({hour:{x:39,y:94,w:195,h:150},minute:{x:246,y:94,w:195,h:150},seconds:{x:383,y:199,w:58,h:45}}))
   for(const [key,value] of Object.entries(expected))assert(Math.abs(clockParts[name][key]-value)<0.3,'clock '+name+'.'+key+': '+clockParts[name][key]+' != '+value);
  const weatherParts=await page.evaluate(()=>{
   const g=document.querySelector('#screenGrid').getBoundingClientRect(),root=document.querySelector('#screenGrid [data-component="5"] .screen-sense-weather-preview');
   const box=selector=>{const r=root.querySelector(selector).getBoundingClientRect();return {x:(r.x-g.x)*480/g.width,y:(r.y-g.y)*854/g.height,w:r.width*480/g.width,h:r.height*854/g.height};};
   return {icon:box('.screen-weather-icon'),location:box('.screen-widget-label'),temperature:box('.screen-weather-temperature'),condition:box('.screen-weather-condition')};
  });
  for(const [name,expected] of Object.entries({icon:{x:130,y:300,w:220,h:220},location:{x:28,y:562,w:212,h:42},temperature:{x:240,y:562,w:212},condition:{x:28,y:610,w:212,h:42}}))
   for(const [key,value] of Object.entries(expected))assert(Math.abs(weatherParts[name][key]-value)<0.3,'weather '+name+'.'+key+': '+weatherParts[name][key]+' != '+value);
  assert.equal(await page.locator('#screenHomeLayoutHint').isVisible(),true);
  await page.locator('#screenGrid [data-component="2"]').click();
  assert.equal(await page.locator('[data-component-field="binding"]').isDisabled(),true);
  await page.locator('#screenEdit').click();await page.locator('#screenGrid [data-component="2"]').click();
  assert.equal(await page.locator('#screenAddType').isDisabled(),true);
  assert.equal(await page.locator('#screenAddItem').isDisabled(),true);
  assert.equal(await page.locator('#screenDeletePage').isDisabled(),true);
  assert.equal(await page.locator('#screenPageTitle').isDisabled(),true);
  assert.equal(await page.locator('#screenPageEnabled').isDisabled(),true);
  assert.equal(await page.locator('.screen-resize').count(),0);
  assert.equal(await page.locator('[data-component-field="binding"]').isDisabled(),false);
  assert.deepEqual(await page.locator('[data-component-field="binding"] option').evaluateAll(xs=>xs.map(x=>x.value)),['0','1','2','3','4']);
  for(const key of ['title','unit','hide_title','x','y','w','h'])assert.equal(await page.locator('[data-component-field="'+key+'"]').isDisabled(),true,key+' should be locked');
  const originalBinding=await page.locator('[data-component-field="binding"]').inputValue();
  await page.locator('[data-component-field="binding"]').selectOption('1');
  assert.equal(await page.locator('[data-component-field="title"]').inputValue(),lang==='en'?'Humidity':'湿度');
  assert.equal(await page.locator('[data-component-field="unit"]').inputValue(),'%');
  assert.equal(await page.locator('#screenGrid [data-component="2"] .screen-sense-home-sensor').getAttribute('data-home-binding'),'1');
  await page.locator('#screenTab_resources').click();
  await page.close();console.log('PASS fixed Sense home preview, binding-only editor and MCU pixel geometry '+width+' '+lang);
 }}finally{await browser.close();server.close();}
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
