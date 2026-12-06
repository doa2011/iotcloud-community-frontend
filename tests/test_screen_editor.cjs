const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),os=require('node:os'),path=require('node:path'),cp=require('node:child_process');
const {JSDOM}=require('jsdom'),vm=require('node:vm');
const codec=process.env.SCREEN_SCENE_CODEC;
function fixture({appearanceEnabled=false,capabilities=appearanceEnabled?8189:0}={}){
 const html=require('./render_page.cjs')('DAIKIN/web/index.html'),dom=new JSDOM(html,{runScripts:'outside-only',url:'http://device.local/#settings/device'}),w=dom.window;
 w.HTMLCanvasElement.prototype.getContext=()=>({font:'',measureText(text){return {width:text.length*parseFloat(this.font)*.64};}});w.TextEncoder=TextEncoder;w.TextDecoder=TextDecoder;w.scrollTo=()=>{};w.setTimeout=()=>0;w.setInterval=()=>0;require('./legacy_device_fixture.cjs')(w);
 const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);scripts.forEach((s,i)=>{if(i===scripts.length-1)w.UI.start=dev=>w.UI.device=dev;vm.runInContext(s,dom.getInternalVMContext());});
 w.I18N.set('en');w.UI.confirm=async()=>true;
 w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{extension_supported:true,layout_revision:1,mcu_layout_revision:0,layout_defaults_restore_supported:true,capabilities}});
 let current=codec?cp.execFileSync(codec,['default']):Buffer.from(w.ScreenLayout.encode({revision:1,pages:[{enabled:true,title:'Room'}],items:[{id:1,page:0,type:1,binding:6,x:0,y:0,w:2,h:2,source:1,title:'CO2',unit:'ppm'}]}));
const firmwarePreset=()=>({schema:3,revision:1,
  pages:['时钟','空气数据','变化趋势','户外天气','提醒事项','外部数据'].map((title,i)=>({id:i+1,enabled:true,title})),
  items:[
   {id:1,page:0,type:0,binding:0,x:0,y:0,w:4,h:2,source:0,title:'时钟',unit:''},
   {id:2,page:0,type:1,binding:2,x:0,y:3,w:4,h:1,source:0,title:'CO2',unit:'ppm'},
   {id:3,page:0,type:1,binding:3,x:0,y:5,w:4,h:1,source:0,title:'PM2.5',unit:'ug/m3'},
   {id:4,page:0,type:1,binding:0,x:0,y:4,w:4,h:1,source:0,title:'温度',unit:'C'},
   {id:5,page:0,type:6,binding:0,x:0,y:2,w:4,h:1,source:0,title:'户外天气',unit:''},
   {id:6,page:1,type:1,binding:2,x:0,y:0,w:2,h:2,source:0,title:'CO2',unit:'ppm'},
   {id:7,page:1,type:1,binding:3,x:2,y:0,w:2,h:2,source:0,title:'PM2.5',unit:'ug/m3'},
   {id:8,page:1,type:1,binding:0,x:0,y:2,w:2,h:2,source:0,title:'温度',unit:'C'},
   {id:9,page:1,type:1,binding:1,x:2,y:2,w:2,h:2,source:0,title:'湿度',unit:'%'},
   {id:10,page:1,type:1,binding:4,x:0,y:4,w:2,h:2,source:0,title:'TVOC',unit:''},
   {id:11,page:1,type:1,binding:5,x:2,y:4,w:2,h:2,source:0,title:'甲醛',unit:'raw'},
   {id:12,page:2,type:3,binding:2,x:0,y:0,w:4,h:6,source:0,title:'CO2',unit:'ppm'},
   {id:14,page:3,type:6,binding:0,x:0,y:0,w:4,h:6,source:0,title:'户外天气',unit:''},
   {id:15,page:4,type:7,binding:0,x:0,y:0,w:4,h:6,source:0,title:'提醒事项',unit:''},
   {id:16,page:5,type:2,binding:6,x:0,y:0,w:4,h:6,source:0,title:'外部数据',unit:''}
  ].map(it=>({...it,hours:24,series_count:1,text:''}))});
 const writes=[];let preview=0;let staged,meta;let ap=w.ScreenAppearance.defaults(),rejectAppearance=false;
 const brightness={settings:{display:{luminance:60,data_type:1,power_screen_time:2,battery_screen_time:1}},saved_settings:{},snapshot_age_ms:0,request:{token:'',code:-1,state:'idle'},brightness:{available:true,supported:true,requested_percent:60,ceiling_percent:10,applied_percent:10,asleep:false}};
 let rejectBrightness=false;let policy={supported:true,page_policy_supported:!!(capabilities&268435456),home_page_id:0,page_overrides:[],revision:1,applied_revision:1,max_plans:8,ceiling:40,external_minutes:2,battery_minutes:1,idle_brightness:0,idle_page:255,plans:[]};
 w.command=async(action,params={})=>{
  writes.push({action,params:JSON.parse(JSON.stringify(params))});
  if(action==='screen.appearance.get')return {supported:true,revision:ap.revision,applied_revision:ap.revision,bytes:Buffer.from(w.ScreenAppearance.encode(ap)).toString('base64')};
  if(action==='screen.appearance.set'){if(rejectAppearance)throw Error('storage_error');const candidate=w.ScreenAppearance.decode(Buffer.from(params.bytes,'base64'));assert(candidate.revision>ap.revision);ap=candidate;return {revision:ap.revision};}
  if(action==='screen.display.get')return JSON.parse(JSON.stringify(policy));
  if(action==='screen.display.set'){policy={...policy,...params,revision:policy.revision+1};return {...policy};}
  if(action==='screen.settings.get')return JSON.parse(JSON.stringify(brightness));
  if(action==='screen.settings.set'){
   const token='brightness-test';brightness.request={token,code:rejectBrightness?1:0,state:rejectBrightness?'rejected':'confirmed'};
   if(!rejectBrightness){brightness.settings.display={...params.display};Object.assign(brightness.brightness,{requested_percent:params.display.luminance,applied_percent:Math.min(10,params.display.luminance)});}
   return {token};
  }
  if(action==='status.get'){const revision=current.readUInt32LE(4);return {screen:{layout_defaults_restore_supported:true,layout_revision:revision,mcu_layout_revision:revision,layout_sync:'applied',layout_error:''}};}
  if(action==='screen.layout.defaults.restore'){assert.equal(params.revision,current.readUInt32LE(4));const next=firmwarePreset();next.revision=params.revision+1;current=Buffer.from(w.ScreenLayout.encode(next));return {revision:next.revision};}
  if(action==='screen.layout.get')return {revision:current.readUInt32LE(4),offset:params.offset,total:current.length,crc:w.ScreenLayout.crc(current),bytes:current.subarray(params.offset,params.offset+params.limit).toString('base64')};
  if(action==='screen.layout.begin'){meta=params;staged=Buffer.alloc(params.total);return {};}
  if(action==='screen.layout.chunk'){Buffer.from(params.bytes,'base64').copy(staged,params.offset);return {};}
  if(action==='screen.layout.commit'){assert.equal(w.ScreenLayout.crc(staged),meta.crc);current=staged;return {revision:meta.revision};}
  if(action==='screen.reminders.get')return {timezone:480,wake:2,rules:[],notices:[]};
  if(action.startsWith('screen.sense.preview.')){
   if(action.endsWith('.start'))preview=params.mode;
   if(action.endsWith('.stop'))preview=0;
   return {supported:true,state:'complete',code:0,session:1,request:2,mode:preview,remaining_ms:preview?60000:0,bank_state:3,entries:120,cache_bytes:1000,cache_capacity:16384,hits:10,misses:2,errors:0,draw_calls:20,tracks:preview?3:0};
  }
  if(action==='screen.weather.get')return {config:{provider:'qweather',host:'test.qweatherapi.com',enabled:true,key_set:true,latitude:31.2,longitude:121.4,label:'Shanghai',interval:900}};
  return {};
 };
 return {dom,w,writes,brightness,appearance:()=>ap,rejectAppearance:()=>rejectAppearance=true,rejectBrightness:()=>rejectBrightness=true,current:()=>current,flush:()=>new Promise(setImmediate),click:key=>w.document.querySelector(key).click()};
}
test('brightness reports the actual ceiling, preserves drafts and changes only luminance after a fresh read',async()=>{
 const {dom,w,writes,brightness,flush,click}=fixture();try{
  const d=w.document,slider=d.querySelector('#screenBrightness');assert.equal(slider.disabled,true);
  await w.ScreenUI.loadBrightness();assert.equal(slider.value,'60');assert.match(d.querySelector('#screenBrightnessReadback').textContent,/10%/);assert.match(d.querySelector('#screenBrightnessLimit').textContent,/10%/);
  slider.value='5';slider.dispatchEvent(new w.Event('input'));
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{settings:brightness.settings,brightness:brightness.brightness}});w.I18N.set('zh-CN');assert.equal(slider.value,'5');
  Object.assign(brightness.settings.display,{data_type:0,power_screen_time:1,battery_screen_time:2});
  click('#screenBrightnessSave');await flush();assert.deepEqual(writes.find(x=>x.action==='screen.settings.set').params,{display:{luminance:5,data_type:0,power_screen_time:1,battery_screen_time:2}});
  assert.equal(writes.filter(x=>x.action==='screen.settings.set').length,1);
  assert.match(d.querySelector('#screenBrightnessState').textContent,/确认/);assert.equal(slider.disabled,false);
  slider.value='0';slider.dispatchEvent(new w.Event('input'));click('#screenBrightnessSave');await flush();assert.equal(brightness.settings.display.luminance,0);assert.equal(brightness.brightness.applied_percent,0);assert.equal(slider.value,'0');
  assert.equal(writes.filter(x=>x.action==='screen.settings.set').length,2);
 }finally{dom.window.close();}
});
test('brightness never claims confirmation on rejection or invents stale PWM readings',async()=>{
 const {dom,w,brightness,rejectBrightness,flush,click}=fixture();try{
  const d=w.document;await w.ScreenUI.loadBrightness();rejectBrightness();d.querySelector('#screenBrightness').value='3';d.querySelector('#screenBrightness').dispatchEvent(new w.Event('input'));click('#screenBrightnessSave');await flush();
  assert.match(d.querySelector('#screenBrightnessState').textContent,/not been confirmed/i);assert.equal(brightness.settings.display.luminance,60);assert.equal(d.querySelector('#screenBrightness').value,'3');
  brightness.brightness={available:false,supported:true,requested_percent:null,ceiling_percent:null,applied_percent:null,asleep:null};await w.ScreenUI.loadBrightness();assert.match(d.querySelector('#screenBrightnessReadback').textContent,/No fresh brightness report/i);assert.equal(d.querySelector('#screenBrightnessLimit').textContent,'');
  delete brightness.settings.display;await w.ScreenUI.loadBrightness();assert.equal(d.querySelector('#screenBrightnessSave').disabled,true);
 }finally{dom.window.close();}
});
test('brightness reload blocks edits until the received setting is installed',async()=>{
 const {dom,w}=fixture();try{
  await w.ScreenUI.loadBrightness();const command=w.command;let resolve;
  w.command=()=>new Promise(r=>resolve=r);const loading=w.ScreenUI.loadBrightness();
  assert.equal(w.document.querySelector('#screenBrightness').disabled,true);assert.equal(w.document.querySelector('#screenBrightnessSave').disabled,true);
  resolve(await command('screen.settings.get'));await loading;assert.equal(w.document.querySelector('#screenBrightness').disabled,false);assert.equal(w.document.querySelector('#screenBrightness').value,'60');
 }finally{dom.window.close();}
});
test('screen layout uses the actual MCU SCN3 ABI and preserves edits after save',async()=>{
 const {dom,w,writes,current,flush,click}=fixture();try{
  await w.ScreenUI.load();const d=w.document;click('#screenEdit');assert.equal(d.querySelector('#screenEditor').hidden,false);
  const original=Buffer.from(current());assert.deepEqual(Buffer.from(w.ScreenLayout.encode(w.ScreenLayout.decode(original))),original);
  d.querySelector('[data-component]').click();let title=d.querySelector('[data-component-field="title"]');title.value='室内空气';title.dispatchEvent(new w.Event('change'));
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{extension_supported:true,layout_revision:1,mcu_layout_revision:0}});assert.match(d.querySelector('#screenDraft').textContent,/Draft|browser/);
  click('#screenSave');await flush();assert.equal(current().readUInt32LE(4),2);assert.equal(writes.filter(x=>x.action==='screen.layout.chunk').length,Math.ceil(current().length/512));
  assert.equal(w.ScreenLayout.decode(current()).items[0].title,'室内空气');
  let unit=d.querySelector('[data-component-field="unit"]');unit.value='API';unit.dispatchEvent(new w.Event('change'));click('#screenSave');await flush();assert.equal(w.ScreenLayout.decode(current()).items[0].unit,'API');assert.equal(current().readUInt32LE(4),3);
  if(codec){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'screen-abi-'));try{const p=path.join(tmp,'scene.bin');fs.writeFileSync(p,current());assert.equal(cp.execFileSync(codec,[p],{encoding:'utf8'}).trim(),`3 ${w.ScreenLayout.crc(current())}`);}finally{fs.rmSync(tmp,{recursive:true});}}
  assert.equal(d.querySelector('#screenSync').textContent.includes('undefined'),false);
 }finally{dom.window.close();}
});
test('firmware preset restore backs up the edited layout and can restore that custom backup',async()=>{
 const {dom,w,writes,current,flush,click}=fixture();try{
  await w.ScreenUI.load();const d=w.document;click('#screenEdit');
  d.querySelector('[data-component]').click();
  const title=d.querySelector('[data-component-field="title"]');title.value='My custom layout';title.dispatchEvent(new w.Event('change'));
  const draft=JSON.parse(w.localStorage.getItem('iotcloud.screen.layout.v3.device.local'));
  assert.equal(draft.scene.items[0].title,'My custom layout');
  click('#screenRestoreDefaults');await flush();
  const request=writes.findLast(x=>x.action==='screen.layout.defaults.restore');
  assert.deepEqual(request.params,{revision:1});
  const key='iotcloud.screen.layout.preset-backup.v1.device.local',record=JSON.parse(w.localStorage.getItem(key));
  assert.equal(record.source,'browser_draft');
  const backup=Buffer.from(record.bytes,'base64');assert.equal(w.ScreenLayout.crc(backup),record.crc);
  const preset=w.ScreenLayout.decode(current());assert.equal(preset.revision,2);assert.equal(preset.pages.length,6);assert.equal(preset.items.length,15);
  assert.equal(preset.items.find(it=>it.id===5).type,6);
  assert.match(d.querySelector('#screenLayoutRestoreState').textContent,/acknowledged by MCU/i);
  click('#screenRestoreCustom');await flush();
  const restored=w.ScreenLayout.decode(current());assert.equal(restored.revision,3);assert.equal(restored.items[0].title,'My custom layout');
  assert.ok(writes.some(x=>x.action==='screen.layout.begin'));assert.ok(writes.some(x=>x.action==='screen.layout.commit'));
  assert.ok(w.localStorage.getItem(key));
 }finally{dom.window.close();}
});
test('TVOC number and grade persist per component and require the negotiated capability',async()=>{
 const {dom,w,current,flush,click}=fixture();try{
  await w.ScreenUI.load();const d=w.document;
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{capabilities:253,extension_supported:true,layout_revision:1,mcu_layout_revision:1}});
  click('#screenEdit');d.querySelector('#screenPage').value='1';d.querySelector('#screenPage').dispatchEvent(new w.Event('change'));click('[data-component="10"]');
  const choose=mode=>{const el=d.querySelector('[data-component-field="value_mode"]');el.value=String(mode);el.dispatchEvent(new w.Event('change'));};
  choose(1);assert.match(d.querySelector('[data-component="10"]').textContent,/ppb.*375/);click('#screenSave');await flush();
  const saved=w.ScreenLayout.decode(current());assert.equal(saved.items.find(it=>it.id===10).value_mode,1);
  if(codec){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'screen-value-mode-'));try{const p=path.join(tmp,'scene.bin');fs.writeFileSync(p,current());cp.execFileSync(codec,[p]);}finally{fs.rmSync(tmp,{recursive:true});}}
  choose(2);assert.match(d.querySelector('[data-component="10"]').textContent,/优/);assert.doesNotMatch(d.querySelector('[data-component="10"]').textContent,/ppb/);
  const bytes=w.ScreenLayout.encode({...saved,revision:3});assert.equal(w.ScreenLayout.decode(bytes).items.find(it=>it.id===10).value_mode,1);
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{capabilities:125,extension_supported:true}});click('[data-component="10"]');assert.equal(d.querySelector('[data-component-field="value_mode"]').disabled,true);
 }finally{dom.window.close();}
});
test('one-row readouts and 4x2 charts round-trip with the MCU and require responsive capability',async()=>{
 const {dom,w,writes,current,flush,click}=fixture();try{
  await w.ScreenUI.load();w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{capabilities:509,extension_supported:true}});
  const d=w.document;click('#screenEdit');click('#screenAddPage');
  d.querySelector('#screenAddType').value='1';click('#screenAddItem');d.querySelector('[data-component]').click();
  const field=(k,v)=>{const el=d.querySelector(`[data-component-field="${k}"]`);el.value=String(v);el.dispatchEvent(new w.Event('change'));};
  field('w',4);field('h',1);assert.equal(d.querySelector('[data-value-layout]').dataset.valueLayout,'row');
  click('#screenSave');await flush();let s=w.ScreenLayout.decode(current());assert.equal(s.items.at(-1).h,1);
  d.querySelector('#screenAddType').value='3';click('#screenAddItem');
  const tiles=d.querySelectorAll('[data-component]');tiles[tiles.length-1].click();
  field('chart',5);assert.equal(d.querySelector('[data-chart-layout]').dataset.chartLayout,'strip');
  click('#screenSave');await flush();s=w.ScreenLayout.decode(current());assert.equal(s.items.at(-1).w,4);assert.equal(s.items.at(-1).h,2);assert.equal(s.items.at(-1).chart,5);
  if(codec){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'screen-responsive-'));try{const p=path.join(tmp,'scene.bin');fs.writeFileSync(p,current());cp.execFileSync(codec,[p]);}finally{fs.rmSync(tmp,{recursive:true});}}
  const before=writes.filter(x=>x.action==='screen.layout.begin').length;
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{capabilities:253,extension_supported:true}});click('#screenSave');await flush();
  assert.equal(writes.filter(x=>x.action==='screen.layout.begin').length,before);
  const it=s.items.at(-1);it.h=1;assert.throws(()=>w.ScreenLayout.encode(s));
 }finally{dom.window.close();}
});
test('compact weather, clock and readings round-trip only with the negotiated MCU capability',async()=>{
 const {dom,w,writes,current,flush,click}=fixture({capabilities:2097152|509});try{
  await w.ScreenUI.load();w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{capabilities:2097152|509,extension_supported:true}});const d=w.document;click('#screenEdit');click('#screenAddPage');
  const field=(k,v)=>{const el=d.querySelector(`[data-component-field="${k}"]`);el.value=String(v);el.dispatchEvent(new w.Event('change'));};
  const add=async(type,width,height)=>{d.querySelector('#screenAddType').value=String(type);click('#screenAddItem');await flush();[...d.querySelectorAll('[data-component]')].at(-1).click();field('w',width);field('h',height);};
  await add(0,4,1);assert.equal(d.querySelector('[data-compact-layout]').dataset.compactLayout,'clock-row');
  await add(6,4,1);assert.equal(d.querySelector('[data-compact-layout="weather-row"]')!==null,true);
  await add(6,4,2);assert.equal(d.querySelector('[data-compact-layout="weather-wide"]')!==null,true);
  await add(1,2,1);assert.equal(d.querySelector('[data-component-field="h"]').min,'1');
  assert.equal([...d.querySelectorAll('[data-value-layout]')].at(-1).dataset.valueLayout,'row');
  click('#screenSave');await flush();const saved=w.ScreenLayout.decode(current());
  assert.deepEqual(JSON.parse(JSON.stringify(saved.items.filter(it=>it.page===saved.pages.length-1).map(it=>[it.type,it.w,it.h]))),[[0,4,1],[6,4,1],[6,4,2],[1,2,1]]);
  if(codec){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'screen-compact-'));try{const p=path.join(tmp,'scene.bin');fs.writeFileSync(p,current());cp.execFileSync(codec,[p]);}finally{fs.rmSync(tmp,{recursive:true});}}
  const before=writes.filter(x=>x.action==='screen.layout.begin').length;
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{capabilities:509,extension_supported:true}});click('#screenSave');await flush();
  assert.equal(writes.filter(x=>x.action==='screen.layout.begin').length,before);
  assert.equal(d.querySelector('[data-component-field="h"]').min,'2');
 }finally{dom.window.close();}
});
test('screen rejects overlapping and invalid UTF-8 sized layouts; load respects cancellation',async()=>{
 const {dom,w,writes,current,flush,click}=fixture();try{
  await w.ScreenUI.load();const scene=w.ScreenLayout.decode(current());
  scene.items.push({...scene.items[0],id:123});assert.throws(()=>w.ScreenLayout.encode(scene));scene.items.pop();scene.pages[0].title='中'.repeat(11);assert.throws(()=>w.ScreenLayout.encode(scene));
  const title=w.document.querySelector('#screenPageTitle');title.value='Draft';title.dispatchEvent(new w.Event('change'));const before=writes.length;w.UI.confirm=async opts=>{assert.ok(opts.body);return false;};click('#screenLoad');await flush();assert.equal(writes.length,before);assert.equal(title.value,'Draft');
  w.ScreenUI.status({hardware_model:'BRY88AX151K'});assert.equal(w.document.querySelector('#screenEditor').hidden,true);
 }finally{dom.window.close();}
});
test('reminders configure wake policy, weekly weekdays, API notices and timezone',async()=>{
 const {dom,w,writes,flush}=fixture();try{
  const d=w.document,buttons=[...d.querySelectorAll('#screenReminders button')];buttons.find(b=>b.dataset.i18n==='screen.load').click();await flush();assert.equal(d.querySelector('#screenDefaultWake').value,'2');
  d.querySelector('#screenReminderKind').value='2';d.querySelector('#screenReminderTitle').value='Ventilate';d.querySelector('#screenReminderText').value='Open a window';d.querySelector('#screenReminderAt').value='09:30';d.querySelector('#screenRuleEnabled').checked=false;
  buttons.find(b=>b.dataset.i18n==='common.save').click();await flush();const request=writes.find(r=>r.action==='screen.reminders.set');assert.equal(request.params.minute,570);assert.equal(request.params.days,31);assert.equal(request.params.kind,2);assert.equal(request.params.enabled,false);assert.equal(request.params.epoch,0);
  buttons.find(b=>b.dataset.i18n==='screen.save_timezone').click();await flush();assert.equal(writes.find(r=>r.action==='screen.reminders.configure').params.wake,2);
  buttons.find(b=>b.dataset.i18n==='screen.push').click();await flush();assert.equal(writes.find(r=>r.action==='screen.reminders.push').params.title,'Ventilate');
 }finally{dom.window.close();}
});
test('weather editor keeps saved API keys private and supports four providers',async()=>{
 const {dom,w,writes,flush}=fixture();try{
  const d=w.document,buttons=[...d.querySelectorAll('#screenWeather button')];buttons.find(b=>b.dataset.i18n==='screen.load').click();await flush();
  assert.equal(d.querySelector('#screenWeatherKey').value,'');assert.match(d.querySelector('#screenWeatherKey').placeholder,/saved/i);assert.equal(d.querySelector('#screenWeatherProvider').options.length,4);
  buttons.find(b=>b.dataset.i18n==='common.save').click();await flush();const saved=writes.find(r=>r.action==='screen.weather.set').params;assert.equal('key' in saved,false);assert.equal(saved.latitude,31.2);assert.equal(saved.clear_key,false);
  w.I18N.set('zh-CN');assert.match(d.querySelector('#screenWeather').textContent,/天气/);assert.ok(d.querySelector('#screenWeatherKey').placeholder.length);
 }finally{dom.window.close();}
});
test('Open-Meteo hides credential fields and saves coordinates without a stale key or host',async()=>{
 const {dom,w,writes,flush}=fixture();try{
  const d=w.document,buttons=[...d.querySelectorAll('#screenWeather button')];buttons.find(b=>b.dataset.i18n==='screen.load').click();await flush();
  const provider=d.querySelector('#screenWeatherProvider'),key=d.querySelector('#screenWeatherKey');key.value='previous-private-key';
  provider.value='openmeteo';provider.dispatchEvent(new w.Event('change'));
  assert.equal(key.closest('label').hidden,true);assert.equal(key.disabled,true);
  assert.equal(d.querySelector('#screenWeatherHost').closest('label').hidden,true);
  d.querySelector('#screenWeatherLat').value='23.1291';d.querySelector('#screenWeatherLon').value='113.2644';d.querySelector('#screenWeatherPlace').value='Guangzhou, Guangdong';
  buttons.find(b=>b.dataset.i18n==='common.save').click();await flush();const saved=writes.find(r=>r.action==='screen.weather.set').params;
  assert.equal(saved.provider,'openmeteo');assert.equal(saved.latitude,23.1291);assert.equal(saved.longitude,113.2644);assert.equal(saved.clear_key,true);assert.equal('key' in saved,false);assert.equal('host' in saved,false);
 }finally{dom.window.close();}
});

test('composed pages support geometry, undo, browser persistence and separate sleep references',async()=>{
 const {dom,w,writes,flush,click}=fixture();try{
  await w.ScreenUI.load();await w.ScreenUI.loadPolicy();const d=w.document;
  click('#screenAddPage');click('#screenAddItem');const tile=d.querySelector('[data-component]');assert.ok(tile);tile.click();
  const height=d.querySelector('[data-component-field="h"]');height.value='4';height.dispatchEvent(new w.Event('change'));
  assert.ok(d.querySelector('.screen-widget-clock'));click('#screenUndo');assert.equal(d.querySelector('[data-component-field="h"]'),null);
  d.querySelector('[data-component]').click();assert.equal(d.querySelector('[data-component-field="h"]').value,'2');
  click('#screenSave');await flush();
  const dest=d.querySelector('#screenPolicy_idle_page');dest.value=String(d.querySelector('#screenPage').value);dest.dispatchEvent(new w.Event('change'));
  click('#screenDeletePage');assert.equal(dest.value,'255');click('#screenUndo');assert.equal(dest.value,'255','Undo must not restore deleted sleep references');
  click('#screenSave');await flush();click('#screenPolicySave');await flush();assert.equal(writes.find(x=>x.action==='screen.display.set').params.idle_page,255);
  assert.ok(w.localStorage.getItem('iotcloud.screen.layout.v3.device.local'));
  const prior=writes.filter(x=>x.action==='screen.layout.begin').length;await w.ScreenUI.load();assert.equal(writes.filter(x=>x.action==='screen.layout.begin').length,prior);
 }finally{dom.window.close();}
});
test('display tab automatically loads saved weekly sleep plans and preserves dirty edits',async()=>{
 const {dom,w,writes,click,flush}=fixture();try{
  const command=w.command;let reads=0;
  w.command=async(action,params)=>{const result=await command(action,params);if(action==='screen.display.get'){reads++;return {...result,ceiling:85,external_minutes:3,battery_minutes:2,idle_brightness:4,plans:[
   {name:'夜间',enabled:true,days:127,start:1380,end:420,brightness:0,page:255},
   {name:'白天-工作日',enabled:true,days:31,start:540,end:1380,brightness:0,page:255},
   {name:'白天-周末',enabled:true,days:96,start:420,end:1380,brightness:50,page:255}
  ]};}return result;};
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{extension_supported:true,capabilities:32}});
  click('#screenTab_display');await flush();
  assert.equal(reads,1);assert.equal(writes.filter(x=>x.action==='screen.display.get').length,1);
  assert.equal(w.document.querySelectorAll('#screenPlans .screen-plan').length,3);
  assert.equal(w.document.querySelector('#screenPolicy_ceiling').value,'85');
  assert.equal(w.document.querySelector('#screenAddPlan').disabled,false);
  assert.equal(w.document.querySelector('#screenPolicySave').disabled,false);
  const ceiling=w.document.querySelector('#screenPolicy_ceiling');ceiling.value='75';ceiling.dispatchEvent(new w.Event('change'));
  click('#screenTab_layout');click('#screenTab_display');await flush();
  assert.equal(reads,1,'re-entering display tab must not overwrite unsaved edits');
  assert.equal(ceiling.value,'75');
 }finally{dom.window.close();}
});
test('weekly sleep rejects an empty weekday set and layout sizes protect readability',async()=>{
 const {dom,w,writes,flush,click,current}=fixture();try{
  await w.ScreenUI.load();await w.ScreenUI.loadPolicy();const d=w.document;click('#screenAddPlan');
  d.querySelectorAll('#screenPlans .days input').forEach(el=>el.checked=false);d.querySelector('#screenPlans .days input').dispatchEvent(new w.Event('change',{bubbles:true}));
  click('#screenPolicySave');await flush();assert.equal(writes.some(x=>x.action==='screen.display.set'),false);
  const s=w.ScreenLayout.decode(current());s.items[0].w=1;assert.throws(()=>w.ScreenLayout.encode(s));
  const obsolete=w.ScreenLayout.decode(current());obsolete.schema=2;assert.throws(()=>w.ScreenLayout.encode(obsolete));const old=current();old.set(new TextEncoder().encode('SCN2'));assert.throws(()=>w.ScreenLayout.decode(old));
 }finally{dom.window.close();}
});

test('six appearance palettes, independent component roles, undo and saved settings leave SCN3 untouched',async()=>{
 const {dom,w,writes,current,flush,click,appearance}=fixture({appearanceEnabled:true});try{
  await w.ScreenUI.load();const d=w.document,initial=Buffer.from(current());assert.equal(d.querySelector('#screenAppearance').hidden,false);
  click('[data-theme="ocean"]');assert.equal(d.querySelector('#screenGrid').style.getPropertyValue('--screen-bg'),'#0c1721');
  click('#screenUndo');assert.equal(d.querySelector('#screenGrid').style.getPropertyValue('--screen-bg'),'#101611');
  click('[data-theme="paper"]');click('[data-component="2"]');
  const component=d.querySelector('#screenComponentColors');assert(component);
  const color=component.querySelectorAll('input[type=color]')[2];color.value='#123456';color.dispatchEvent(new w.Event('change'));
  assert.equal(d.querySelector('[data-component="2"]').style.getPropertyValue('--component-value'),'#123456');
  click('#screenAppearanceSave');await flush();assert.equal(appearance().theme,'paper');assert.equal(appearance().items['2'].value,'#123456');
  assert.equal(writes.filter(x=>x.action==='screen.layout.begin').length,0);assert.deepEqual(Buffer.from(current()),initial);
  await w.ScreenUI.load();assert.equal(d.querySelector('#screenGrid').style.getPropertyValue('--screen-bg'),'#eeeee6');
  click('[data-component="2"]');d.querySelector('#screenComponentColors [data-i18n="screen.reset_colors"]').click();
  click('#screenAppearanceSave');await flush();assert.equal(Object.keys(appearance().items).length,0);
 }finally{dom.window.close();}
});
test('appearance drafts survive reload and errors preserve edits without claiming a save',async()=>{
 const {dom,w,flush,click,rejectAppearance}=fixture({appearanceEnabled:true});try{
  await w.ScreenUI.load();click('[data-theme="plum"]');await w.ScreenUI.load();
  assert.equal(w.document.querySelector('#screenGrid').style.getPropertyValue('--screen-bg'),'#1b1523');
  rejectAppearance();click('#screenAppearanceSave');await flush();assert.match(w.document.querySelector('#screenAppearanceState').textContent,/Unsaved/i);
  assert.equal(w.document.querySelector('#screenAppearanceSave').disabled,false);
 }finally{dom.window.close();}
});
test('the disabled sixth page accepts CO2, numeric TVOC and PM2.5 and rejects unsupported bindings',async()=>{
 const {dom,w,current}=fixture();try{
  await w.ScreenUI.load();let scene=w.ScreenLayout.decode(current());scene.pages.push({id:100,enabled:false,title:'Air quality'});
  const it={id:106,page:6,type:3,binding:2,x:0,y:0,w:4,h:6,source:0,title:'Air quality',unit:'',chart:1,hours:1,series_count:3,binding2:4,binding3:3,additive:0,text:''};scene.items.push(it);
  const bytes=w.ScreenLayout.encode(scene),decoded=w.ScreenLayout.decode(bytes);assert.equal(decoded.pages[6].enabled,false);assert.equal(decoded.items.at(-1).binding2,4);
  if(codec){const temp=fs.mkdtempSync(path.join(os.tmpdir(),'screen-multi-'));try{const file=path.join(temp,'scene.bin');fs.writeFileSync(file,bytes);cp.execFileSync(codec,[file]);}finally{fs.rmSync(temp,{recursive:true});}}
  it.binding2=5;assert.throws(()=>w.ScreenLayout.encode(scene));it.binding2=4;it.chart=2;assert.throws(()=>w.ScreenLayout.encode(scene));
 }finally{dom.window.close();}
});

test('screen controls have independent accessible tabs and preserve the layout draft',async()=>{
 const {dom,w,click}=fixture({appearanceEnabled:true,capabilities:131069});try{
  await w.ScreenUI.load();const d=w.document;
  assert.equal(d.querySelector('[data-settings-page="device"] #screenEditor'),null);
  assert(d.querySelector('[data-settings-page="screen"] #screenEditor'));
  assert.equal(d.querySelectorAll('[role=tab]').length,8);
  click('#screenTab_appearance');assert.equal(d.querySelector('#screenPanel_layout').hidden,true);
  const tab=d.querySelector('#screenTab_appearance');tab.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  assert.equal(d.querySelector('#screenTab_display').getAttribute('aria-selected'),'true');
  assert.equal(d.querySelector('#screenPanel_display').hidden,false);
  d.querySelector('#screenTab_display').dispatchEvent(new w.KeyboardEvent('keydown',{key:'Home',bubbles:true}));
  assert.equal(d.querySelector('#screenPanel_layout').hidden,false);
 }finally{dom.window.close();}
});
test('hidden component headings reclaim value space and configurable 256-point charts round trip',async()=>{
 const {dom,w,click,current,flush}=fixture({appearanceEnabled:true,capabilities:131069});try{
  await w.ScreenUI.load();click('#screenEdit');const d=w.document;click('[data-component="2"]');
  const value=()=>d.querySelector('[data-component="2"] .screen-widget-value');const oldTop=parseFloat(value().style.top);
  let hide=d.querySelector('[data-component-field="hide_title"]');assert.equal(hide.disabled,false);hide.checked=true;hide.dispatchEvent(new w.Event('change'));
  assert.equal(d.querySelector('[data-component="2"] .screen-widget-label').textContent,'');assert(parseFloat(value().style.top)<oldTop);
  click('#screenSave');await flush();assert.equal(w.ScreenLayout.decode(current()).items.find(it=>it.id===2).hide_title,1);
  const chart=w.ScreenLayout.decode(current()).items.find(it=>[3,4,5].includes(it.type));
  d.querySelector('#screenPage').value=String(chart.page);d.querySelector('#screenPage').dispatchEvent(new w.Event('change'));click(`[data-component="${chart.id}"]`);
  const points=d.querySelector('[data-component-field="points"]');points.value='256';points.dispatchEvent(new w.Event('change'));
  click('#screenSave');await flush();assert.equal(w.ScreenLayout.decode(current()).items.find(it=>it.id===chart.id).points,256);
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{extension_supported:true,capabilities:8189}});
  assert.equal(d.querySelector('[data-component-field="points"]').disabled,true);assert.equal(d.querySelector('[data-component-field="hide_title"]').disabled,true);
 }finally{dom.window.close();}
});
test('screen language persists independently of browser locale and layout',async()=>{
 const {dom,w,click,current,appearance,flush}=fixture({appearanceEnabled:true,capabilities:131069});try{
  await w.ScreenUI.load();const before=Buffer.from(current()),d=w.document;w.I18N.set('zh-CN');click('#screenTab_display');
  const language=d.querySelector('#screenLanguage');assert.equal(language.disabled,false);language.value='en';language.dispatchEvent(new w.Event('change'));click('#screenLanguageSave');await flush();
  assert.equal(appearance().language,'en');assert.deepEqual(current(),before);
  click('#screenTab_layout');const weather=w.ScreenLayout.decode(current()).items.find(it=>it.type===6);
  d.querySelector('#screenPage').value=String(weather.page);d.querySelector('#screenPage').dispatchEvent(new w.Event('change'));
  assert.equal(d.querySelector('.screen-weather-condition').textContent,'Partly cloudy');assert.match(d.querySelector('.screen-weather-summary').textContent,/Feels like.*Humidity.*Wind/);
  assert.equal(d.querySelector('.screen-page-title').textContent,'Outdoor weather');
 }finally{dom.window.close();}
});

test('layout save waits for a language acknowledgement across tabs and does not save appearance twice',async()=>{
 const {dom,w,writes,click,appearance,flush}=fixture({appearanceEnabled:true,capabilities:131069});try{
  await w.ScreenUI.load();const d=w.document,command=w.command;let submitted=false,release;
  w.command=async(action,params)=>{const result=await command(action,params);
   if(action==='screen.appearance.set')submitted=true;
   else if(action==='screen.appearance.get'&&submitted&&!release)await new Promise(resolve=>release=resolve);
   return result;
  };
  click('#screenEdit');const title=d.querySelector('#screenPageTitle');title.value+=' edited';title.dispatchEvent(new w.Event('change'));
  click('#screenTab_display');const language=d.querySelector('#screenLanguage');language.value='en';language.dispatchEvent(new w.Event('change'));click('#screenLanguageSave');await flush();
  assert.equal(typeof release,'function');const revision=appearance().revision;
  click('#screenTab_layout');assert.equal(d.querySelector('#screenSave').disabled,true);click('#screenSave');await flush();
  assert.equal(writes.filter(x=>x.action==='screen.layout.begin').length,0);assert.equal(writes.filter(x=>x.action==='screen.appearance.set').length,1);
  release();await flush();assert.equal(d.querySelector('#screenSave').disabled,false);
  const previous=w.command;let releaseLayout;
  w.command=async(action,params)=>{const result=await previous(action,params);if(action==='screen.layout.begin')await new Promise(resolve=>releaseLayout=resolve);return result;};
  click('#screenSave');await flush();assert.equal(typeof releaseLayout,'function');w.I18N.set('en');assert.equal(d.querySelector('#screenSave').disabled,true);
  releaseLayout();await flush();
  assert.equal(writes.filter(x=>x.action==='screen.layout.begin').length,1);assert.equal(writes.filter(x=>x.action==='screen.appearance.set').length,1);assert.equal(appearance().revision,revision);
 }finally{dom.window.close();}
});

test('font preparation failure cancels once and releases the resource controls',async()=>{
 const {dom,w,writes,click,flush}=fixture({appearanceEnabled:true,capabilities:131069});try{
  await w.ScreenUI.load();const d=w.document,bytes=Buffer.alloc(57);bytes.write('IOTFNT02');bytes.writeUInt32LE(57,8);bytes.writeUInt32LE(w.ScreenLayout.crc(bytes.subarray(32)),12);bytes.writeUInt32LE(w.ScreenLayout.crc(bytes.subarray(0,28)),28);
  Object.defineProperty(d.querySelector('#screenFontFile'),'files',{value:[{size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}]});
  const command=w.command;let query=0;
  w.command=async(action,params)=>{
   if(!action.startsWith('screen.font.'))return command(action,params);
   writes.push({action,params});
   if(action==='screen.font.begin')return {request:1};
   if(action==='screen.font.cancel')return {request:2};
   query++;return {request:query<=2?1:2,state:'complete',code:0,active:query===1,resource_state:query===1?7:5};
  };
  click('#screenFontUpload');for(let i=0;i<8;i++)await flush();
  assert.equal(writes.filter(x=>x.action==='screen.font.cancel').length,1);
  assert.equal(writes.filter(x=>x.action==='screen.font.chunk').length,0);
  assert.equal(d.querySelector('#screenFontUpload').disabled,false);
  assert.equal(d.querySelector('#screenFontProgress').hidden,true);
 }finally{dom.window.close();}
});

test('startup auto-resume preserves drafts, saves the switch and keeps failed writes editable',async()=>{
 const {dom,w,click,flush}=fixture();try{
  const d=w.document,original=w.command;let saved=true,reject=false;
  w.command=async(action,params)=>{
   if(action==='screen.startup.get')return {auto_resume:saved,delay_seconds:5,window_seconds:30};
   if(action==='screen.startup.set'){if(reject)throw Error('storage_error');saved=params.auto_resume;return {auto_resume:saved};}
   return original(action,params);
  };
  await w.ScreenUI.loadStartup();const checkbox=d.querySelector('#screenStartupAuto');
  assert(checkbox.checked&&!checkbox.disabled);checkbox.checked=false;checkbox.dispatchEvent(new w.Event('change'));
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{startup:{auto_resume:true}}});assert.equal(checkbox.checked,false);
  click('#screenStartupSave');await flush();assert.equal(saved,false);assert.match(d.querySelector('#screenStartupState').textContent,/30/);
  await w.ScreenUI.loadStartup();assert.equal(checkbox.checked,false);
  checkbox.checked=true;checkbox.dispatchEvent(new w.Event('change'));reject=true;
  click('#screenStartupSave');await flush();assert.equal(saved,false);assert.equal(checkbox.checked,true);assert.equal(d.querySelector('#screenStartupSave').disabled,false);
  reject=false;click('#screenStartupSave');await flush();assert(saved);assert.match(d.querySelector('#screenStartupState').textContent,/5/);
 }finally{dom.window.close();}
});
test('layout preview follows the current LVGL geometry and full-width page rail',async()=>{
 const {dom,w,current}=fixture();try{
  await w.ScreenUI.load();const d=w.document;
  const tile=d.querySelector('[data-component]');const actual=w.ScreenLayout.decode(current());
  const it=actual.items.find(it=>it.id===Number(tile.dataset.component));
  assert(Math.abs(parseFloat(tile.style.left)-(16+114*it.x)/480*100)<1e-8);
  assert(Math.abs(parseFloat(tile.style.top)-(66+130*it.y)/854*100)<1e-8);
  assert(Math.abs(parseFloat(tile.style.width)-(114*it.w-8)/480*100)<1e-8);
  assert(Math.abs(parseFloat(tile.style.height)-(130*it.h-8)/854*100)<1e-8);
  const rail=[...d.querySelectorAll('.screen-page-dot')];assert(rail.length>0);
  assert.equal(parseFloat(rail[0].style.left),0);assert.equal(parseFloat(rail[0].style.top),0);
  assert(Math.abs(rail.reduce((n,o)=>n+parseFloat(o.style.width),0)-100)<1e-8);
  assert.equal(rail.filter(o=>o.style.opacity==='0.9').length,1);
 }finally{dom.window.close();}
});
test('page rail thickness previews, undo, save and reload without changing layout bytes',async()=>{
 const {dom,w,current,appearance,click,flush}=fixture({appearanceEnabled:true,capabilities:262141});try{
  await w.ScreenUI.load();const d=w.document,before=Buffer.from(current());
  const height=()=>parseFloat(d.querySelector('.screen-page-dot').style.height)*854/100;
  assert(Math.abs(height()-12)<1e-8);click('#screenTab_appearance');
  let control=d.querySelector('#screenPageRailHeight');assert(!control.disabled);control.value='20';control.dispatchEvent(new w.Event('change'));
  assert(Math.abs(height()-20)<1e-8);click('#screenUndo');assert(Math.abs(height()-12)<1e-8);
  control=d.querySelector('#screenPageRailHeight');control.value='6';control.dispatchEvent(new w.Event('change'));
  click('#screenAppearanceSave');await flush();assert.equal(appearance().pageRailHeight,6);assert.deepEqual(Buffer.from(current()),before);
  await w.ScreenUI.load();assert.equal(d.querySelector('#screenPageRailHeight').value,'6');assert(Math.abs(height()-6)<1e-8);
 }finally{dom.window.close();}
});
test('startup control waits for the MCU acknowledgement and normal mode before completing',async()=>{
 const {dom,w,click,flush}=fixture();try{
  const d=w.document,original=w.command;let release,requested=false,gets=0;
  const recovery={available:true,mode:'window',window_ms:27000,session:19,request:0,state:'ready'};
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{recovery}});
  assert.equal(d.querySelector('#screenRecoveryResume').disabled,false);
  assert.match(d.querySelector('#screenRecoveryState').textContent,/27/);
  w.command=async(action,params)=>{
   if(action==='screen.recovery.get'){
    gets++;if(requested)return await new Promise(resolve=>release=()=>resolve({...recovery,mode:'normal',request:4,state:'complete',result:0}));
    return recovery;
   }
   if(action==='screen.recovery.resume'){requested=true;return {session:19,request:4};}
   return original(action,params);
  };
  click('#screenRecoveryResume');await flush();assert(requested&&gets===2);
  assert.equal(d.querySelector('#screenRecoveryResume').disabled,true);assert.equal(d.querySelector('#screenRecoveryHold').disabled,true);
  assert.match(d.querySelector('#screenRecoveryState').textContent,/Minimal/);
  release();await flush();assert.equal(d.querySelector('#screenRecoveryState').textContent,'Running');
  assert.equal(d.querySelector('#screenRecoveryResume').disabled,true);
 }finally{dom.window.close();}
});
test('startup control protects fault recovery, offline MCU and active OTA, and rechecks stale window state',async()=>{
 const {dom,w,click,flush}=fixture();try{
  const d=w.document,original=w.command;let resumes=0;
  w.command=async(action,params)=>{
   if(action==='screen.recovery.get')return {available:true,mode:'fault_recovery'};
   if(action==='screen.recovery.resume')resumes++;
   return original(action,params);
  };
  for(const recovery of [{available:false},{available:true,mode:'fault_recovery'},{available:true,mode:'normal'}]){
   w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{recovery}});assert.equal(d.querySelector('#screenRecoveryResume').disabled,true);
  }
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{recovery:{available:true,mode:'window'},ota:{active:true}}});
  assert.equal(d.querySelector('#screenRecoveryResume').disabled,true);
  w.ScreenUI.status({hardware_model:'BRY88BBA15G',screen:{recovery:{available:true,mode:'window'}}});
  click('#screenRecoveryResume');await flush();assert.equal(resumes,0);
 }finally{dom.window.close();}
});

test('G3 clock preview shows one numeral per split-flap card',async()=>{
 const {dom,w}=fixture();try{
  await w.ScreenUI.load();
  const preset=w.document.querySelector('#screenRestoreDefaults');assert.ok(preset);
  preset.click();for(let i=0;i<8;i++)await new Promise(setImmediate);
  const clock=w.document.querySelector('.screen-sense-clock');assert.ok(clock);
  assert.deepEqual([...clock.querySelectorAll('.screen-flip-unit')].map(el=>el.textContent),['18','42','36']);
 }finally{dom.window.close();}
});
test('G3 firmware page owns the local screen-MCU installer, not the Screen > Resources tab',()=>{
 const {dom,w}=fixture();try{
  assert.equal(w.document.querySelector('#screenPanel_resources #screenOta'),null);
  const panel=w.ScreenUI.localFirmwarePanel();
  assert.equal(panel.id,'screenOta');
  assert.ok(panel.querySelector('#screenFirmwareFile'));
  assert.ok(panel.querySelector('#screenFirmwareInstall'));
  assert.equal(panel.tagName,'DIV');assert.equal(panel.querySelector('details'),null);
  assert.equal(panel.querySelector('#screenFirmwareInstall').className,'btn primary');
  assert.equal(panel.querySelector('#screenFirmwareInstall').type,'submit');
  assert.ok(panel.querySelector('form.stack .field [data-i18n="fw.g3_mcu_file"]'));
  assert.ok(panel.querySelector('progress#screenOtaProgress'));
 }finally{dom.window.close();}
});
test('G3 custom update source checks GitHub Pages manifests and downloads SHA256-verified assets',async()=>{
 const {dom,w,writes,flush,click}=fixture();try{
  const panel=w.ScreenUI.customUpdatePanel();panel.status({hardware_model:'BRY88BBA15G',version:'1.0.0',screen:{mcu_version:'iotcloud-screen-0.9.0'}});
  w.document.body.append(panel.el);assert.equal(panel.el.hidden,false);
  const payload=Buffer.alloc(421888,7),sha=require('node:crypto').createHash('sha256').update(payload).digest('hex'),urls=[];
  let channel='dev';
  const manifest=()=>({schema:1,model:'BRY88BBA15G',channel,build:17,components:{mcu:{version:'1.0.0',size:payload.length,sha256:sha,url:'screen.bin'}}});
  w.fetch=async(url,options)=>{
   urls.push({url:String(url),options});
   if(String(url).endsWith('/manifest.json'))return new Response(JSON.stringify(manifest()),{status:200,headers:{'Content-Type':'application/json'}});
   if(String(url).endsWith('/screen.bin'))return new Response(payload,{status:200});
   throw Error('unexpected catalog URL '+url);
  };
  w.URL.createObjectURL=()=> 'blob:verified-screen';w.URL.revokeObjectURL=()=>{};w.HTMLAnchorElement.prototype.click=()=>{};
  let pending;w.UI.run=(_button,fn)=>{pending=fn();return pending;};
  click('#g3CustomOtaCheck');await pending;
  assert.match(w.document.querySelector('#g3CustomOtaState').textContent,/17/);
  assert.match(w.document.querySelector('#g3CustomOtaRows').textContent,/Screen MCU firmware/);
  assert.match(w.document.querySelector('#g3CustomOtaRows').textContent,/installed 0.9.0|当前 0.9.0/);
  assert.equal(urls[0].url,'https://doa2011.github.io/g3-ota/g3/dev/manifest.json');
  assert.equal(urls[0].options.credentials,'omit');
  const preset=w.document.querySelector('#g3UpdateSource'),source=w.document.querySelector('#g3CustomOtaSource'),channelInput=w.document.querySelector('#g3CustomOtaChannel');
  preset.value='custom';preset.dispatchEvent(new w.Event('change'));
  source.value='https://example.com/g3-ota';source.dispatchEvent(new w.Event('input'));
  channel='beta';channelInput.value='beta';channelInput.dispatchEvent(new w.Event('change'));
  click('#g3CustomOtaCheck');await pending;
  assert.equal(urls.at(-1).url,'https://example.com/g3-ota/g3/beta/manifest.json');
  assert.equal(urls.at(-1).options.credentials,'omit');
  const controls=w.document.querySelectorAll('#g3CustomOtaRows button');assert.equal(controls.length,2,'different-version MCU has download and direct install');
  const download=controls[0];assert.ok(download);
  download.click();await pending;
  assert.equal(urls.at(-1).url,'https://example.com/g3-ota/g3/beta/screen.bin');
  assert.equal(urls.at(-1).options.credentials,'omit');
  assert.equal(writes.some(x=>x.action==='screen.update.start'||x.action==='ota.start'),false,'source checks and downloads do not install');
  // Both firmware types must hide same-version online install.
  panel.status({hardware_model:'BRY88BBA15G',version:'1.0.0',screen:{mcu_version:'iotcloud-screen-1.0.0'}});
  click('#g3CustomOtaCheck');await pending;
  assert.equal(w.document.querySelector('[data-g3-install-mcu]'),null);
  assert.equal(w.document.querySelectorAll('#g3CustomOtaRows button').length,1);
  panel.status({hardware_model:'BRY88BBA15G',version:'1.0.0',screen:{mcu_version:'iotcloud-screen-0.9.0'}});
  click('#g3CustomOtaCheck');await pending;
  const install=w.document.querySelector('[data-g3-install-mcu]');
  assert.equal(install.textContent,'Install MCU');
  let uploads=0,polls=0,confirmed=false;
  const md5=require('node:crypto').createHash('md5').update(payload).digest('hex');
  w.UI.confirm=async options=>{assert.match(options.body,/1\.0\.0/);return confirmed;};
  w.DeviceSession.fetch=async(url,options)=>{uploads++;assert.equal(url,'/api/v1/screen/ota/upload');assert.equal(options.body.length,payload.length);return {ok:true,json:async()=>({code:'ok',data:{sha256:sha,md5}})};};
  w.command=async(action,params={})=>{
   if(action==='status.get')return {screen:{extension_supported:true,recovery:{available:true,session:11}}};
   writes.push({action,params});
   if(action==='screen.update.get'){polls++;return {ota:{sha256:sha,state:polls===1?'staged_verified':'installed'},recovery:{available:true,session:polls===1?11:42,image_md5:md5,mode:'normal'}};}
   return {};
  };
  install.click();await pending;assert.equal(uploads,0,'cancel must not upload');
  confirmed=true;w.setTimeout=(fn,ms)=>{if(ms===1000)setImmediate(fn);return 0;};
  install.click();await pending;
  assert.equal(uploads,1);assert.equal(writes.filter(x=>x.action==='screen.update.start').length,1);
  assert.equal(writes.filter(x=>x.action==='screen.update.install').length,1);
  assert.match(w.document.querySelector('#g3CustomOtaState').textContent,/installed and running/);
  assert.equal(w.ScreenUI.localFirmwarePanel().querySelector('#screenOtaProgress').value,100);
  // A stale rendered button must not install once the current version matches.
  panel.status({hardware_model:'BRY88BBA15G',version:'1.0.0',screen:{mcu_version:'iotcloud-screen-1.0.0'}});
  install.click();await pending;assert.equal(uploads,1);
 }finally{dom.window.close();}
});
for(const [mcu,mode] of [
 ['community','verified'],['factory','verified'],['community','read-error'],['unknown','verified']
])test('screen installation: local upload / '+mcu+' / '+mode,async()=>{
 const {dom,w,writes,flush,click}=fixture({capabilities:0x1ffffd});try{
  const panel=w.ScreenUI.localFirmwarePanel();w.document.body.append(panel);
  const crypto=require('node:crypto'),data=Buffer.alloc(421888,7),sha=crypto.createHash('sha256').update(data).digest('hex'),md5=crypto.createHash('md5').update(data).digest('hex');
  let uploads=0,gets=0;w.UI.confirm=async()=>true;
  // The fixture disables background timers. Drive only the installer's 1 s poll
  // so this test exercises the unchanged OTA state machine after the menu move.
  w.setTimeout=(fn,ms)=>{if(ms===1000)setImmediate(fn);return 0;};
  w.DeviceSession.fetch=async(url,options)=>{uploads++;assert.equal(url,'/api/v1/screen/ota/upload');assert.equal(options.body.length||options.body.size,data.length);return {ok:true,json:async()=>({code:'ok',data:{sha256:sha,md5}})};};
  w.command=async(action,params)=>{
   if(action==='status.get')return {screen:{mcu_version:mcu==='factory'?'SV.04.00.04.00':mcu==='community'?'iotcloud-screen-1.0.0-rc.6':'',extension_supported:mcu==='community',recovery:{available:mcu==='community',session:mcu==='community'?11:0}}};
   if(action==='screen.update.get'){
    writes.push({action,params});gets++;
    return {ota:{sha256:sha,state:mode==='read-error'?'read_error':gets===1?(mcu==='community'?'staged_verified':'factory_installing'):'installed'},recovery:{available:true,session:gets===1?11:42,image_md5:md5,mode:gets===1?'window':'normal'}};
   }
   writes.push({action,params});return {};
  };
  Object.defineProperty(w.document.querySelector('#screenFirmwareFile'),'files',{value:[new w.File([data],'screen.bin')]});
  click('#screenFirmwareInstall');for(let i=0;i<12;i++)await flush();
  const failed=mode==='read-error',starts=writes.filter(v=>v.action==='screen.update.start'),installs=writes.filter(v=>v.action==='screen.update.install');
  assert.equal(uploads,1);assert.equal(starts.length,failed?1:1);
  assert.deepEqual(JSON.parse(JSON.stringify(starts[0].params)),mcu==='community'?{mode:'stage'}:{mode:'factory-bootstrap',sha256:sha});
  assert.equal(installs.length,mcu==='community'&&!failed?1:0);
  if(installs.length)assert.equal(installs[0].params.sha256,sha);
  assert.match(w.document.querySelector('#screenOtaState').textContent,failed?/failed/:/installed and running/);
  assert.equal(w.document.querySelector('#screenFirmwareInstall').disabled,false);
 }finally{dom.window.close();}
});
test('screen installation waits for a fresh matching MCU image before reporting success',async()=>{
 const {dom,w,click,flush}=fixture();try{
  w.document.body.append(w.ScreenUI.localFirmwarePanel());
  const sha='a'.repeat(64),md5='b'.repeat(32);let resume,polls=0;
  w.UI.confirm=async()=>true;w.setTimeout=fn=>{resume=fn;return 0;};
  Object.defineProperty(w.document.querySelector('#screenFirmwareFile'),'files',{value:[new w.File([new Uint8Array(421888)],'screen.bin')]});
  w.DeviceSession.fetch=async()=>({ok:true,json:async()=>({code:'ok',data:{sha256:sha,md5}})});
  w.command=async action=>{
   if(action==='status.get')return {screen:{recovery:{available:true,session:11}}};
   if(action==='screen.update.get'){
    polls++;return {ota:{state:polls===1?'staged_verified':'installed',sha256:sha},recovery:{available:true,session:polls<=2?11:42,image_md5:polls===3?'c'.repeat(32):md5,mode:'normal'}};
   }return {};
  };
  click('#screenFirmwareInstall');await flush();
  for(let i=0;i<3;i++){
   assert.equal(w.document.querySelector('#screenFirmwareInstall').disabled,true);
   assert.doesNotMatch(w.document.querySelector('#screenOtaState').textContent,/installed and running/);
   resume();await flush();
  }
  assert.equal(polls,4);assert.match(w.document.querySelector('#screenOtaState').textContent,/installed and running/);
 }finally{dom.window.close();}
});
test('screen MCU reboot uses the authenticated Guard restart command, never the AM1008L power pin',async()=>{
 const {dom,w,writes,flush,click}=fixture();try{
  const item=w.ScreenUI.screenRebootItem();w.document.body.append(item);
  w.UI.confirm=async()=>true;
  const original=w.command;w.command=async(action,params={})=>{writes.push({action,params});if(action==='screen.recovery.restart')return {request:42,session:7};return original(action,params);};
  click('button[data-i18n="screen.reboot"]');await flush();
  assert.deepEqual(JSON.parse(JSON.stringify(writes.at(-1))),{action:'screen.recovery.restart',params:{}});
  assert.match(item.textContent,/Restart accepted|重启命令已接受/);
  assert.equal(writes.some(x=>x.action==='screen.module.set'),false);
 }finally{dom.window.close();}
});
test('camera edit opens the existing widget and saves geometry and fit on the same page',async()=>{
 const {dom,w,current,flush,click,writes}=fixture({capabilities:8388608|2097152|8192});try{
  await w.ScreenUI.load();click('#screenCameraAddPage');click('#screenSave');await flush();
  const before=w.ScreenLayout.decode(current()),camera=before.items.find(it=>it.type===8),d=w.document;
  d.querySelector('#screenPage').value='0';d.querySelector('#screenPage').dispatchEvent(new w.Event('change'));
  click('#screenCameraEditLayout');await flush();
  assert.equal(d.querySelector('#screenPage').value,String(camera.page));
  assert.equal(d.querySelector('#screenTab_layout').getAttribute('aria-selected'),'true');
  assert.equal(d.querySelector('.screen-tile.selected').dataset.component,String(camera.id));
  const field=(k,v)=>{const el=d.querySelector(`[data-component-field="${k}"]`);el.value=String(v);el.dispatchEvent(new w.Event('change'));};
  field('w',2);field('h',2);
  d.querySelector(`[data-component="${camera.id}"]`).dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
  d.querySelector(`[data-component="${camera.id}"]`).dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowDown',shiftKey:true,bubbles:true}));
  field('image_fit',1);assert.equal(d.querySelector('.screen-camera-preview img').style.objectFit,'cover');
  click('#screenSave');await flush();await w.ScreenUI.load();click('#screenCameraEditLayout');await flush();
  const saved=w.ScreenLayout.decode(current()),item=saved.items.find(it=>it.id===camera.id);
  assert.equal(saved.pages.length,before.pages.length);assert.equal(saved.items.length,before.items.length);
  assert.deepEqual([item.x,item.y,item.w,item.h,item.image_fit],[1,0,2,3,1]);
  field('image_fit',0);assert.equal(d.querySelector('.screen-camera-preview img').style.objectFit,'contain');click('#screenSave');await flush();
  assert.equal(w.ScreenLayout.decode(current()).items.find(it=>it.id===camera.id).image_fit,0);
  assert.equal(writes.filter(it=>it.action.startsWith('screen.stream.')).length,0);
  if(codec){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'screen-camera-layout-'));try{const p=path.join(tmp,'scene.bin');fs.writeFileSync(p,current());cp.execFileSync(codec,[p]);}finally{fs.rmSync(tmp,{recursive:true});}}
 }finally{dom.window.close();}
});

test('home and per-page standby bind stable page IDs, preserve inheritance and gate old MCUs',async()=>{
 const {dom,w,current,writes,flush,click}=fixture({capabilities:268435456});try{
  await w.ScreenUI.load();await w.ScreenUI.loadPolicy();const d=w.document,scene=w.ScreenLayout.decode(current()),[a,b]=scene.pages;
  const field=(id,value)=>{const el=d.getElementById(id);el.value=String(value);el.dispatchEvent(new w.Event('change'));};
  field('screenPolicyHome',b.id);field('screenPolicyPage',a.id);const inherit=d.getElementById('screenPolicyInherit');inherit.checked=false;inherit.dispatchEvent(new w.Event('change'));
  field('screenPageExternalMinutes',0);field('screenPageBatteryMinutes',7);field('screenPageIdleBrightness',5);
  field('screenPolicyPage',b.id);assert.equal(inherit.checked,true);assert.equal(d.getElementById('screenPageBatteryMinutes').disabled,true);
  field('screenPolicyPage',a.id);assert.equal(inherit.checked,false);assert.equal(d.getElementById('screenPageBatteryMinutes').value,'7');
  click('#screenPolicySave');await flush();const sent=writes.findLast(x=>x.action==='screen.display.set').params;
  assert.equal(sent.home_page_id,b.id);assert.deepEqual(sent.page_overrides,[{page_id:a.id,external_minutes:0,battery_minutes:7,idle_brightness:5}]);
  await w.ScreenUI.loadPolicy();assert.equal(d.getElementById('screenPolicyHome').value,String(b.id));
  field('screenPage',0);click('#screenDeletePage');assert.equal(d.getElementById('screenPolicyHome').value,String(b.id));assert.equal(d.querySelector(`#screenPolicyPage option[value="${a.id}"]`),null);
  field('screenPolicyPage',b.id);assert.equal(inherit.checked,true);
  field('screenPage',0);d.getElementById('screenPageEnabled').checked=false;d.getElementById('screenPageEnabled').dispatchEvent(new w.Event('change'));
  assert.equal(d.getElementById('screenPolicyHome').value,'0');
 }finally{dom.window.close();}
 const legacy=fixture();try{await legacy.w.ScreenUI.load();await legacy.w.ScreenUI.loadPolicy();assert.equal(legacy.w.document.getElementById('screenPolicyHome').disabled,true);legacy.click('#screenPolicySave');await legacy.flush();assert.equal('home_page_id' in legacy.writes.findLast(x=>x.action==='screen.display.set').params,false);}finally{legacy.dom.window.close();}
});

test('Sense preview selects cloudy weather, reports diagnostics and restores real weather',async()=>{
 const {dom,w,writes,flush,click}=fixture({capabilities:1073741824});try{
  const d=w.document;d.querySelector('#screenSensePreviewMode').value='3';
  click('#screenSensePreviewStart');await flush();
  assert.deepEqual(writes.find(x=>x.action==='screen.sense.preview.start').params,{mode:3});
  assert.match(d.querySelector('#screenSensePreviewState').textContent,/60/);
  assert.match(d.querySelector('#screenSensePreviewDiag').textContent,/120/);
  click('#screenSensePreviewStop');await flush();
  assert.ok(writes.some(x=>x.action==='screen.sense.preview.stop'));
  assert.match(d.querySelector('#screenSensePreviewState').textContent,/inactive/i);
  assert.ok(!writes.some(x=>x.action==='screen.weather.set'));
 }finally{dom.window.close();}
});


test('G3 OTA reader resets idle timeout on each nonempty chunk and reports a stalled connection',async()=>{
 const source=fs.readFileSync(path.resolve(__dirname,'../DAIKIN/web/screen.js'),'utf8');
 const code=source.slice(source.indexOf('async function g3Read('),source.indexOf('/* Native Web Crypto'));
 assert.ok(code.startsWith('async function g3Read('));
 function fakeReader(parts){
  let now=0,next=0,signal,canceled=false;const timers=new Map(),progress=[];
  function advance(ms){
   now+=ms;
   for(const [id,t] of [...timers])if(t.at<=now&&timers.has(id)){timers.delete(id);t.fn();}
  }
  const ctx={AbortController,Uint8Array,Promise,Error,
   setTimeout(fn,ms){const id=++next;timers.set(id,{at:now+ms,fn});return id;},
   clearTimeout(id){timers.delete(id);},
   fetch:async(_url,opts)=>{signal=opts.signal;return {ok:true,body:{getReader(){return {
    async read(){const part=parts.shift();if(!part)return {done:true};advance(part.ms);
     if(signal.aborted)throw Error('signal is aborted without reason');
     return {done:false,value:Uint8Array.from(part.bytes)};},
    async cancel(){canceled=true;}
   };}}};}
  };
  const run=vm.runInNewContext(code+'\ng3Read',ctx);
  return {run:()=>run('https://example.com/file',6,(n,max)=>progress.push([n,max])),
   progress,timers,aborted:()=>signal.aborted,canceled:()=>canceled};
 }
 const active=fakeReader([{ms:25000,bytes:[1,2]},{ms:25000,bytes:[3,4]},{ms:25000,bytes:[5,6]}]);
 assert.deepEqual(Array.from(await active.run()),[1,2,3,4,5,6]);assert.deepEqual(active.progress,[[2,6],[4,6],[6,6]]);
 assert.equal(active.aborted(),false);assert.equal(active.timers.size,0);
 const stalled=fakeReader([{ms:20000,bytes:[1]},{ms:31000,bytes:[2]}]);
 await assert.rejects(stalled.run(),/no data for 30 seconds/);assert.equal(stalled.aborted(),true);assert.equal(stalled.canceled(),true);assert.equal(stalled.timers.size,0);
 const oversized=fakeReader([{ms:1,bytes:[1,2,3,4,5,6,7]}]);
 await assert.rejects(oversized.run(),/Response too large/);assert.equal(oversized.canceled(),true);assert.equal(oversized.timers.size,0);
});
