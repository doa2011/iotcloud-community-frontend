/* BRY88BBA15G screen editor; shared authentication, command owner and UI. */
(()=>{
'use strict';
const {h,fieldRow,run}=UI,{t}=I18N,encoder=new TextEncoder(),decoder=new TextDecoder('utf-8',{fatal:true});
const types=['clock','value','text','line','bar','pie','weather','reminders','image'];
const {encode,decode,crc,txt,requiresCompact,minimumHeight}=window.ScreenLayout;
const isChart=it=>[3,4,5].includes(it.type),num=v=>Number.isInteger(v),copy=o=>UI.clone(o);
const b64=data=>btoa(String.fromCharCode(...data)),unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const root=document.querySelector('#screenEditor');if(!root)return;
const A=window.ScreenAppearance;let appearance=A.defaults(),appearanceDirty=false,appearanceBase=0,appearanceBusy=false,customPreview=null,savedSceneCrc=0,savedAppearanceCrc=crc(A.encode(appearance));
const appearanceSupported=()=>!!(lastStatus?.capabilities&512);
const hasMultiUnits=it=>isChart(it)&&it.binding!==6&&(it.binding===4||([1,2].includes(it.chart)&&new Set([it.binding,it.binding2,...(it.series_count===3?[it.binding3]:[])]).size>1));
let scene=null,page=0,selected=null,lastStatus=null,dirty=false,loading=false,history=[],editing=false,baseRevision=0,deviceKey=location.host;
const info=h('p',{class:'help',id:'screenSync'}),draft=h('p',{class:'help',id:'screenDraft','aria-live':'polite'});
const button=(key,fn,props={})=>h('button',{type:'button',class:'btn',i18n:key,onclick:e=>run(e.currentTarget,fn),...props});
const quietButton=(key,fn,props={})=>button(key,fn,{...props,onclick:e=>run(e.currentTarget,fn,null)});
const input=(value,type='text',props={})=>h('input',{type,value,...props});
const select=(items,value)=>h('select',{},items.map(([v,key])=>h('option',{value:String(v),selected:String(v)===String(value),i18n:key})));
const section=(key,...kids)=>h('details',{class:'card stack'},h('summary',{},h('b',{i18n:key})),...kids);
const displayFields=['luminance','data_type','power_screen_time','battery_screen_time'];
const validDisplay=d=>d&&displayFields.every((k,i)=>num(d[k])&&d[k]>=0&&d[k]<=[100,1,2,2][i]);
let brightnessData=null,brightnessDirty=false,brightnessSaving=false,brightnessLoading=false,brightnessMessage='',brightnessTimer;
const brightnessInput=input(10,'range',{id:'screenBrightness',min:0,max:100,step:1,disabled:true}),brightnessValue=h('output',{id:'screenBrightnessValue',for:'screenBrightness'},'10%'),brightnessReadback=h('p',{class:'help',id:'screenBrightnessReadback','aria-live':'polite'}),brightnessLimit=h('p',{class:'help',id:'screenBrightnessLimit'}),brightnessNotice=h('p',{class:'help',id:'screenBrightnessState',role:'status'});
function renderBrightness(){
 const d=brightnessData?.settings?.display,b=brightnessData?.brightness;
 brightnessInput.disabled=brightnessLoading||!validDisplay(d);brightnessSave.disabled=brightnessInput.disabled||brightnessSaving;
 if(validDisplay(d)&&!brightnessDirty&&!brightnessSaving)brightnessInput.value=d.luminance;
 brightnessValue.textContent=brightnessInput.value+'%';
 brightnessReadback.textContent=b?.available?t('screen.brightness_actual',{requested:b.requested_percent,target:b.target_percent??b.requested_percent,applied:b.applied_percent,state:t(b.asleep?'screen.brightness_asleep':'screen.brightness_awake')}):t('screen.brightness_unreported');
 brightnessLimit.textContent=b?.available?t('screen.brightness_ceiling',{value:b.ceiling_percent}):'';
 const state=brightnessData?.request?.state;
 brightnessNotice.textContent=brightnessMessage?t(brightnessMessage):brightnessDirty?t('screen.unsaved'):['pending','rejected','timeout'].includes(state)?t('screen.brightness_'+state):'';
}
function applyBrightnessData(data){brightnessData=data;renderBrightness();}
async function loadBrightness(){
 if(brightnessLoading||brightnessSaving)return;clearTimeout(brightnessTimer);brightnessLoading=true;renderBrightness();
 try{const data=await command('screen.settings.get');brightnessDirty=false;brightnessMessage='';applyBrightnessData(data);}
 finally{brightnessLoading=false;renderBrightness();}
}
async function saveBrightness(){
 clearTimeout(brightnessTimer);if(brightnessSaving||brightnessLoading||!brightnessDirty)return;
 brightnessSaving=true;let failed=false;brightnessMessage='screen.brightness_pending';renderBrightness();
 try{
  // Coalesce input while a controller acknowledgement is pending.
  do{
   const value=Number(brightnessInput.value);if(!num(value)||value<0||value>100)throw Error(t('screen.invalid'));
   const before=await command('screen.settings.get'),current=before.settings?.display;
   if(!validDisplay(current))throw Error(t('screen.brightness_load_first'));
   const display=Object.fromEntries(displayFields.map(k=>[k,k==='luminance'?value:current[k]]));
   const receipt=await command('screen.settings.set',{display});if(!receipt.token)throw Error(t('screen.brightness_unconfirmed'));
   const until=Date.now()+12000;let confirmed=false;
   while(Date.now()<until){
    const result=await command('screen.settings.get'),request=result.request||{};applyBrightnessData(result);
    if(request.token&&request.token!==receipt.token)throw Error(t('screen.brightness_changed'));
    if(request.state==='rejected'||request.code>0)throw Error(t('screen.brightness_rejected'));
    if(request.state==='timeout')throw Error(t('screen.brightness_timeout'));
    const actual=result.settings?.display,b=result.brightness;
    if(request.code===0&&displayFields.every(k=>actual?.[k]===display[k])&&result.snapshot_age_ms<15000&&(!b?.supported||(b.available&&b.requested_percent===value))){confirmed=true;break;}
    await new Promise(resolve=>setTimeout(resolve,300));
   }
   if(!confirmed)throw Error(t('screen.brightness_timeout'));
   brightnessDirty=Number(brightnessInput.value)!==value;
  }while(brightnessDirty);
  brightnessMessage='screen.brightness_confirmed';
 }catch(error){failed=true;brightnessMessage='screen.brightness_unconfirmed';throw error;}
 finally{brightnessSaving=false;if(failed)clearTimeout(brightnessTimer);renderBrightness();}
}
const brightnessSave=button('common.save',saveBrightness,{id:'screenBrightnessSave',class:'btn primary',disabled:true,onclick:e=>run(e.currentTarget,saveBrightness).finally(renderBrightness)});
const queueBrightness=()=>{brightnessDirty=true;brightnessMessage='';renderBrightness();clearTimeout(brightnessTimer);brightnessTimer=setTimeout(()=>run(null,saveBrightness),350);};
brightnessInput.oninput=queueBrightness;brightnessInput.onchange=()=>run(null,saveBrightness);
const brightness=section('screen.brightness',fieldRow('screen.brightness_level',h('div',{class:'row'},brightnessInput,brightnessValue)),brightnessReadback,brightnessLimit,h('div',{class:'row'},button('screen.load',loadBrightness,{id:'screenBrightnessLoad'}),brightnessSave),brightnessNotice);
brightness.id='screenBrightnessSettings';
I18N.onChange(renderBrightness);
let calibrationData=null,calibrationBusy=false;
const calibrationChannel=select([['co2','screen.cal_co2'],['tvoc','screen.cal_tvoc']],'co2');calibrationChannel.id='screenCalibrationChannel';
const calibrationConfirmed=input('','checkbox',{id:'screenCalibrationConfirmed'}),calibrationHelp=h('p',{class:'help',id:'screenCalibrationHelp'}),calibrationState=h('p',{id:'screenCalibrationState',role:'status'});
function renderCalibration(data){
 if(data)calibrationData=data;
 const d=calibrationData||{},channel=calibrationChannel.value,job=d[channel]||{},pending=d.pending||0;
 calibrationHelp.textContent=t('screen.cal_help_'+channel);
 calibrationStart.disabled=calibrationBusy||!d.available||pending!==0||d.request?.state==='pending'||!job.ready||!calibrationConfirmed.checked;
 calibrationCancel.disabled=calibrationBusy||!d.available||!pending||['co2','tvoc'].some(key=>(pending&(key==='co2'?1:2))&&['command_sent','acknowledged'].includes(d[key]?.state))||d.request?.state==='pending';
 calibrationState.textContent=!d.supported?t('screen.cal_upgrade'):!d.available?t('screen.cal_offline'):
  ['pending','timeout','rejected'].includes(d.request?.state)?t('screen.cal_request_'+d.request.state):
  ['co2','tvoc'].map(key=>{const j=d[key]||{};return t('screen.cal_'+key)+' · '+t('screen.cal_state_'+(j.state||'idle'),{seconds:j.warmup_seconds||0,samples:j.samples||0});}).join('；');
}
calibrationChannel.onchange=()=>{calibrationConfirmed.checked=false;renderCalibration();};
calibrationConfirmed.onchange=()=>renderCalibration();
async function calibrationAction(start){
 if(calibrationBusy)return;
 if(start&&!await UI.confirm({title:t('screen.cal_start'),body:t('screen.cal_help_'+calibrationChannel.value),ok:t('screen.cal_start')}))return;
 calibrationBusy=true;renderCalibration();
 try{await command('screen.calibration.'+(start?'start':'cancel'),start?{channel:calibrationChannel.value,environment_confirmed:calibrationConfirmed.checked}:{});
  renderCalibration(await command('screen.calibration.get'));
 }finally{calibrationConfirmed.checked=false;calibrationBusy=false;renderCalibration();}
}
const calibrationStart=button('screen.cal_start',()=>calibrationAction(true),{id:'screenCalibrationStart',disabled:true}),calibrationCancel=button('screen.cal_cancel',()=>calibrationAction(false),{id:'screenCalibrationCancel',disabled:true});
const calibrationSection=section('screen.calibration',fieldRow('screen.cal_sensor',calibrationChannel),calibrationHelp,h('label',{class:'check'},calibrationConfirmed,h('span',{i18n:'screen.cal_confirmed'})),h('div',{class:'row'},calibrationStart,calibrationCancel,button('screen.refresh',async()=>renderCalibration(await command('screen.calibration.get')))),calibrationState);
calibrationSection.id='screenCalibration';
I18N.onChange(()=>renderCalibration());
let remotePageData=null,remotePageBusy=false,remotePageChosen=false;
const remotePageSelect=h('select',{id:'screenRemotePage'}),remotePageInfo=h('p',{id:'screenRemotePageInfo',role:'status'});
function renderRemotePage(){
 const d=remotePageData,supported=!!(lastStatus?.capabilities&1048576),ready=supported&&d?.available;
 remotePagePrevious.disabled=remotePageNext.disabled=remotePageGo.disabled=remotePageSelect.disabled=remotePageBusy||!ready;
 remotePageLoad.disabled=remotePageBusy||!supported;
 const mask=ready?d.enabled_mask:0,count=ready?d.count:0,key=mask+':'+count;
 if(remotePageSelect.dataset.pages!==key){
  const chosen=remotePageSelect.value;remotePageSelect.replaceChildren();
  for(let i=1;i<=count;i++)if(mask&(1<<(i-1)))remotePageSelect.append(h('option',{value:String(i)},String(i)));
  remotePageSelect.dataset.pages=key;if(chosen)remotePageSelect.value=chosen;
 }
 if(ready&&(!remotePageChosen||!remotePageSelect.value))remotePageSelect.value=String(d.current);
 remotePageInfo.textContent=remotePageBusy?t('screen.remote_pending'):ready?t('screen.remote_current',{page:d.current}):t(supported?'screen.remote_unavailable':'screen.remote_unsupported');
}
async function loadRemotePage(){remotePageData=await command('screen.page.get');renderRemotePage();}
async function changeRemotePage(params){
 if(remotePageBusy)return;remotePageBusy=true;renderRemotePage();
 try{
  const receipt=await command('screen.page.set',params),until=Date.now()+6000;
  if(!receipt.request)throw Error(t('screen.remote_timeout'));
  while(Date.now()<until){
   await new Promise(resolve=>setTimeout(resolve,150));remotePageData=await command('screen.page.get');
   if(remotePageData.request!==receipt.request)throw Error(t('screen.remote_changed'));
   if(remotePageData.state==='complete'&&remotePageData.available){remotePageChosen=false;return;}
   if(['timeout','invalid_page','mcu_busy'].includes(remotePageData.state))throw Error(t('screen.remote_'+remotePageData.state));
  }
  throw Error(t('screen.remote_timeout'));
 }finally{remotePageBusy=false;renderRemotePage();}
}
remotePageSelect.onchange=()=>remotePageChosen=true;
const remotePagePrevious=quietButton('screen.remote_previous',()=>changeRemotePage({direction:'previous'}),{id:'screenRemotePrevious',disabled:true}),
 remotePageNext=quietButton('screen.remote_next',()=>changeRemotePage({direction:'next'}),{id:'screenRemoteNext',disabled:true}),
 remotePageGo=quietButton('screen.remote_go',()=>changeRemotePage({page:Number(remotePageSelect.value)}),{id:'screenRemoteGo',disabled:true}),
 remotePageLoad=quietButton('screen.load',loadRemotePage,{id:'screenRemoteLoad',disabled:true});
const remotePageSection=section('screen.remote_title',remotePageInfo,h('div',{class:'row'},remotePagePrevious,remotePageNext,remotePageSelect,remotePageGo,remotePageLoad));
I18N.onChange(renderRemotePage);
let moduleData=null,moduleBusy=false;
const moduleSeconds=input(10,'number',{id:'screenModuleSeconds',min:1,max:60,step:1}),moduleReadback=h('p',{class:'help',id:'screenModuleReadback','aria-live':'polite'});
function renderModule(){
 moduleControl.hidden=!moduleData?.supported;
 moduleHigh.disabled=moduleLow.disabled=moduleBusy||!moduleData?.available;
 moduleReadback.textContent=moduleBusy?t('screen.module_pending'):moduleData?.available?t('screen.module_status',{level:t(moduleData.set_high?'screen.module_high':'screen.module_low'),seconds:Math.ceil(moduleData.remaining_ms/1000),frames:moduleData.valid_frames}):t('screen.module_no_report');
}
async function setModule(high){
 const seconds=Number(moduleSeconds.value);if(!num(seconds)||seconds<1||seconds>60)throw Error(t('screen.invalid'));
 moduleBusy=true;renderModule();
 try{
  const receipt=await command('screen.module.set',{set_high:high,duration_ms:high?0:seconds*1000});
  if(!receipt.request)throw Error(t('screen.module_timeout'));
  let confirmed=false;
  for(let i=0;i<12;i++){
   await new Promise(r=>setTimeout(r,300));const data=await command('screen.module.get');moduleData=data;
   if(data.request!==receipt.request)throw Error(t('screen.module_timeout'));
   if(data.state==='complete'&&data.available&&data.set_high===high){confirmed=true;break;}
   if(['timeout','mcu_rejected'].includes(data.state))break;
  }
  if(!confirmed)throw Error(t('screen.module_timeout'));
 }finally{moduleBusy=false;renderModule();}
}
const moduleHigh=button('screen.module_high',()=>setModule(true),{id:'screenModuleHigh',disabled:true}),moduleLow=button('screen.module_low',()=>setModule(false),{id:'screenModuleLow',disabled:true});
const moduleControl=section('screen.module_control',fieldRow('screen.module_duration',moduleSeconds),h('div',{class:'row'},moduleHigh,moduleLow),moduleReadback);
moduleControl.id='screenModuleControl';moduleControl.hidden=true;I18N.onChange(renderModule);
const pageSelect=h('select',{id:'screenPage'}),pageTitle=input('','text',{id:'screenPageTitle',maxLength:31}),pageEnabled=input('','checkbox',{id:'screenPageEnabled'});
const screenBox=(x,y,w,hh)=>`left:${x/480*100}%;top:${y/854*100}%;width:${w/480*100}%;height:${hh/854*100}%`;
// Matched to the current MCU include/ui_layout.h and the LVGL design preview.
const screenGeometry={margin:16,top:66,column:114,row:130,gap:8};
const componentBox=it=>screenBox(screenGeometry.margin+it.x*screenGeometry.column,screenGeometry.top+it.y*screenGeometry.row,it.w*screenGeometry.column-screenGeometry.gap,it.h*screenGeometry.row-screenGeometry.gap);
/* Keep the fixed Sense home preview/editor aligned with src/ui.c and ui_layout.h. */
function senseHomeSlots(source=scene){
 /* SCREEN_CAP_WEATHER_ICON (bit 29) ships with the fixed Sense home renderer.
  * Older MCU builds can use the same scene bytes but still render free layout. */
 if(!source||!((lastStatus?.capabilities||0)&536870912))return null;
 const items=source.items.filter(it=>it.page===0);
 if(items.length!==5)return null;
 const common=it=>it.x===0&&it.w===4&&it.source===0&&!it.hide_title;
 const clock=items.find(it=>it.id===1&&it.type===0&&it.y===0&&it.h===2&&common(it));
 const weather=items.find(it=>it.id===5&&it.type===6&&it.y===2&&it.h===1&&common(it));
 const sensors=[{id:2,y:3},{id:4,y:4},{id:3,y:5}].map(slot=>items.find(it=>
  it.id===slot.id&&it.type===1&&it.y===slot.y&&it.h===1&&it.value_mode===0&&
  Number.isInteger(it.binding)&&it.binding<=4&&common(it)));
 return clock&&weather&&sensors.every(Boolean)?{clock,weather,sensors}:null;
}
function senseHomeBox(it){
 const width=480-2*screenGeometry.margin,height=854-screenGeometry.top-screenGeometry.margin;
 const clockHeight=206,sensorHeight=146,gap=8,weatherHeight=height-clockHeight-sensorHeight-2*gap;
 if(it.type===0)return screenBox(screenGeometry.margin,screenGeometry.top,width,clockHeight);
 if(it.type===6)return screenBox(screenGeometry.margin,screenGeometry.top+clockHeight+gap,width,weatherHeight);
 const pitch=Math.floor(width/3),col=it.y-3;
 const sensorWidth=col===2?width-2*pitch:pitch;
 return screenBox(screenGeometry.margin+col*pitch,screenGeometry.top+clockHeight+gap+weatherHeight+gap,sensorWidth,sensorHeight);
}
const grid=h('div',{class:'screen-grid',id:'screenGrid',role:'group','aria-label':t('screen.preview')}),itemForm=h('div',{class:'stack',id:'screenComponent'});
const layoutKey=()=>`iotcloud.screen.layout.v3.${deviceKey}`;
function storeDraft(){try{localStorage.setItem(layoutKey(),JSON.stringify({v:3,base:baseRevision,scene,appearance,appearanceBase,appearanceDirty}));draft.textContent=t(dirty||appearanceDirty?'screen.local_saved':'screen.saved');}catch{draft.textContent=t('screen.storage_error');}}
function localDraft(){try{const raw=localStorage.getItem(layoutKey());if(!raw)return null;const d=JSON.parse(raw);if(d.v!==3||!num(d.base))throw Error();encode(d.scene);if(d.appearance)A.validate(d.appearance);return d;}catch{draft.textContent=t('screen.storage_error');return null;}}

let layoutRestoreBusy=false;
const layoutRestoreState=h('p',{class:'help',id:'screenLayoutRestoreState','aria-live':'polite'});
const layoutBackupKey=()=>`iotcloud.screen.layout.preset-backup.v1.${deviceKey}`;
function getLayoutBackup(){
 try{
  const raw=localStorage.getItem(layoutBackupKey());if(!raw)return null;
  const record=JSON.parse(raw);
  if(record.schema!==1||record.model!=='BRY88BBA15G'||record.device!==deviceKey||
     !num(record.revision)||!num(record.crc)||typeof record.bytes!=='string')return {invalid:true};
  const bytes=unb64(record.bytes);
  if(bytes.length!==9520||crc(bytes)!==record.crc)return {invalid:true};
  const savedScene=decode(bytes);
  if(savedScene.revision!==record.revision)return {invalid:true};
  return {record,bytes,scene:savedScene};
 }catch{return {invalid:true};}
}
function saveLayoutBackup(){
 if(!scene||!num(baseRevision))throw Error(t('screen.layout_not_loaded'));
 const snapshot=copy(scene);snapshot.revision=baseRevision;
 const bytes=encode(snapshot);
 const record={schema:1,model:'BRY88BBA15G',device:deviceKey,revision:baseRevision,
  created_at:new Date().toISOString(),crc:crc(bytes),bytes:b64(bytes),
  source:dirty?'browser_draft':'device'};
 localStorage.setItem(layoutBackupKey(),JSON.stringify(record));
 return record;
}
function layoutRestoreMessage(key,vars){layoutRestoreState.dataset.message='1';layoutRestoreState.textContent=t(key,vars);}
function renderLayoutRecovery(){
 const backup=getLayoutBackup();
 restoreDefaultsButton.disabled=layoutRestoreBusy||loading||appearanceBusy||!scene||lastStatus?.layout_defaults_restore_supported!==true;
 restoreCustomButton.disabled=layoutRestoreBusy||loading||appearanceBusy||!scene||!backup?.record||!!senseHomeSlots(scene);
 exportLayoutBackupButton.disabled=layoutRestoreBusy||!backup?.record;
 if(!layoutRestoreState.dataset.message){
  layoutRestoreState.textContent=backup?.record
   ?t('screen.layout_backup_available',{date:new Date(backup.record.created_at).toLocaleString()})
   :backup?.invalid?t('screen.layout_backup_corrupt'):t('screen.layout_backup_none');
 }
}
async function currentLayoutStatus(){
 const result=await command('status.get'),status=result.screen||result;
 if(!status||!num(status.layout_revision))throw Error(t('screen.layout_status_unavailable'));
 return status;
}
async function waitLayoutApplied(revision){
 const deadline=Date.now()+15000;
 while(Date.now()<deadline){
  const status=await currentLayoutStatus();
  if(status.layout_revision===revision&&status.mcu_layout_revision===revision&&status.layout_sync==='applied')return status;
  if(num(status.layout_revision)&&status.layout_revision>revision)throw Error(t('screen.layout_changed'));
  if(status.layout_revision===revision&&status.layout_error)throw Error(t('screen.layout_sync_failed'));
  await new Promise(resolve=>setTimeout(resolve,200));
 }
 throw Error(t('screen.layout_sync_timeout'));
}
async function restoreFirmwareDefaults(){
 if(layoutRestoreBusy||!scene)return;
 const status=await currentLayoutStatus();
 if(status.layout_defaults_restore_supported!==true)throw Error(t('screen.layout_restore_unsupported'));
 if(status.layout_revision!==baseRevision)throw Error(t('screen.layout_changed_reload'));
 if(!await UI.confirm({title:t('screen.layout_restore_defaults_title'),
  body:t('screen.layout_restore_defaults_body',{pages:scene.pages.length,draft:dirty?t('screen.layout_restore_includes_draft'):''}),
  ok:t('screen.restore_firmware_defaults')}))return;
 layoutRestoreBusy=true;layoutRestoreMessage('screen.layout_backup_saving');renderLayoutRecovery();
 try{
  try{saveLayoutBackup();}catch{throw Error(t('screen.layout_backup_save_failed'));}
  layoutRestoreMessage('screen.layout_restore_syncing');
  const receipt=await command('screen.layout.defaults.restore',{revision:baseRevision});
  const revision=receipt?.revision;
  if(!num(revision)||revision!==baseRevision+1)throw Error(t('screen.layout_restore_rejected'));
  await waitLayoutApplied(revision);
  await loadLayout(true);
  layoutRestoreMessage('screen.layout_defaults_restored',{revision});
 }catch(error){
  layoutRestoreMessage('screen.layout_restore_failed',{message:error.message});
  throw error;
 }finally{layoutRestoreBusy=false;renderLayoutRecovery();}
}
async function restoreCustomLayout(){
 if(layoutRestoreBusy)return;
 const backup=getLayoutBackup();if(!backup?.record)throw Error(t('screen.layout_backup_corrupt'));
 const status=await currentLayoutStatus();
 if(status.layout_revision!==baseRevision)throw Error(t('screen.layout_changed_reload'));
 if(!await UI.confirm({title:t('screen.layout_restore_custom_title'),
  body:t('screen.layout_restore_custom_body',{date:new Date(backup.record.created_at).toLocaleString()}),
  ok:t('screen.restore_custom_layout')}))return;
 layoutRestoreBusy=true;layoutRestoreMessage('screen.layout_custom_uploading');renderLayoutRecovery();
 try{
  const candidate=copy(backup.scene);
  candidate.revision=Math.max(baseRevision,status.layout_revision)+1;
  const wire=encode(candidate);
  await command('screen.layout.begin',{revision:candidate.revision,total:wire.length,crc:crc(wire)});
  for(let offset=0;offset<wire.length;offset+=512)
   await command('screen.layout.chunk',{offset,bytes:b64(wire.slice(offset,offset+512))});
  await command('screen.layout.commit',{revision:candidate.revision});
  await waitLayoutApplied(candidate.revision);
  await loadLayout(true);
  layoutRestoreMessage('screen.layout_custom_restored',{revision:candidate.revision});
 }catch(error){
  layoutRestoreMessage('screen.layout_restore_failed',{message:error.message});
  throw error;
 }finally{layoutRestoreBusy=false;renderLayoutRecovery();}
}
function exportLayoutBackup(){
 const backup=getLayoutBackup();if(!backup?.record)throw Error(t('screen.layout_backup_corrupt'));
 const blob=new Blob([JSON.stringify(backup.record,null,2)],{type:'application/json'});
 const url=URL.createObjectURL(blob),link=document.createElement('a');
 link.href=url;link.download=`g3-screen-layout-${deviceKey.replace(/[^A-Za-z0-9_.-]/g,'_')}-${backup.record.revision}.json`;
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
const restoreDefaultsButton=button('screen.restore_firmware_defaults',restoreFirmwareDefaults,{id:'screenRestoreDefaults',disabled:true});
const restoreCustomButton=button('screen.restore_custom_layout',restoreCustomLayout,{id:'screenRestoreCustom',disabled:true});
const exportLayoutBackupButton=button('screen.export_layout_backup',exportLayoutBackup,{id:'screenExportLayoutBackup',disabled:true});
function change(mutator){
 if(!scene||appearanceBusy)return false;const before={scene:copy(scene),appearance:copy(appearance),dirty,appearanceDirty},id=selected?.id;
 try{mutator();encode(scene);A.validate(appearance);}catch(e){scene=before.scene;appearance=before.appearance;selected=scene.items.find(it=>it.id===id)||null;UI.toast(e.message,true);draw();return false;}
 dirty=crc(encode(scene))!==savedSceneCrc;appearanceDirty=appearanceSupported()&&crc(A.encode(appearance))!==savedAppearanceCrc;
 history.push(before);if(history.length>20)history.shift();selected=scene.items.find(it=>it.id===(selected?.id??id))||null;storeDraft();draw();return true;
}
function undo(){if(!history.length||appearanceBusy)return;const before=history.pop();scene=before.scene;appearance=before.appearance;dirty=crc(encode(scene))!==savedSceneCrc;appearanceDirty=appearanceSupported()&&crc(A.encode(appearance))!==savedAppearanceCrc;page=Math.min(page,scene.pages.length-1);selected=null;storeDraft();draw();}
const undoButton=button('screen.undo',undo,{id:'screenUndo'});
const save=button('screen.save_device',async()=>{
 if(!scene||appearanceBusy)return;const candidate=copy(scene);candidate.revision=Math.max(scene.revision,lastStatus?.layout_revision||0)+1;const wire=encode(candidate);
 if(candidate.items.some(it=>it.type===8)&&!(lastStatus?.capabilities&8388608))throw Error(t('screen.media_upgrade'));
 if(candidate.items.some(it=>it.points)&&!(lastStatus?.capabilities&65536))throw Error(t('screen.points_unsupported'));
 if(candidate.items.some(it=>it.hide_title)&&!(lastStatus?.capabilities&8192))throw Error(t('screen.hide_title_unsupported'));
 if(candidate.items.some(it=>(isChart(it)&&it.h<4)||(it.type===1&&it.h===1))&&!(lastStatus?.capabilities&256))throw Error(t('screen.responsive_unsupported'));
 if(candidate.items.some(requiresCompact)&&!(lastStatus?.capabilities&2097152))throw Error(t('screen.responsive_unsupported'));
 if(candidate.items.some(hasMultiUnits)&&!(lastStatus?.capabilities&4096))throw Error(t('screen.chart_upgrade'));
 if(candidate.items.some(it=>it.value_mode)&&!(lastStatus?.capabilities&128))throw Error(t('screen.value_mode_unsupported'));
 await command('screen.layout.begin',{revision:candidate.revision,total:wire.length,crc:crc(wire)});
 for(let a=0;a<wire.length;a+=512)await command('screen.layout.chunk',{offset:a,bytes:b64(wire.slice(a,a+512))});
 await command('screen.layout.commit',{revision:candidate.revision});const selectedId=selected?.id;scene=candidate;selected=scene.items.find(it=>it.id===selectedId)||null;baseRevision=candidate.revision;savedSceneCrc=crc(wire);dirty=false;if(appearanceDirty)await saveAppearance();storeDraft();draw();
},{id:'screenSave',class:'btn primary'});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let palette=['#b7dca5','#8ebfcd','#dcb981'];const readings=['23.6','48','628','12','优','--','36'];
const unitNames=['°C','%','ppm','µg/m³','ppb','','W'];
const stockLabels={'时钟':'Clock','空气数据':'Air quality','变化趋势':'Trends','户外天气':'Outdoor weather','提醒事项':'Reminders','外部数据':'External data','外部统计':'External statistics','组合概览':'Overview','温度':'Temperature','湿度':'Humidity','甲醛':'HCHO','优':'Good','良':'Fair','差':'Poor'};
const screenText=s=>appearance.language==='en'?(stockLabels[s]||s):s;
const bindingName=b=>b===6?t('screen.external'):t('m.'+['temperature','humidity','co2','pm25','tvoc','formaldehyde'][b]);
function previewChart(it){
 const pc=A.resolve(appearance),wc=A.widgetColors(appearance,it);palette=[pc.chartA,pc.chartB,pc.chartC];
 const mode=it.chart??0,count=[0,3].includes(mode)?1:Math.max(2,it.series_count||2),w=it.w*screenGeometry.column-screenGeometry.gap,hh=it.h*screenGeometry.row-screenGeometry.gap,compact=it.h<4,x0=compact?119:94,y0=compact?20:it.hide_title?20:72,x1=w-12,y1=compact?hh-48:hh-140;
 const vals=Array.from({length:count},(_,k)=>Array.from({length:it.binding!==6?(it.points||32):12},(_,i)=>Math.round(30+k*18+15*Math.sin(i*.7+k)))),max=[4,5].includes(mode)?220:100;
 const xx=i=>x0+(x1-x0)*i/(vals[0].length-1),yy=v=>y1-(y1-y0)*v/max,base=Array(vals[0].length).fill(0);let shapes='';
 if(mode===6){let a=-90;const total=vals.reduce((s,v)=>s+v.at(-1),0);for(let k=0;k<count;k++){const b=a+vals[k].at(-1)/total*359.999,point=angle=>[(compact?(x0+x1)/2:w/2)+(compact?68:95)*Math.cos(angle*Math.PI/180),(compact?y0+80:y0+105)+(compact?68:95)*Math.sin(angle*Math.PI/180)],p=point(a),q=point(b);shapes+=`<path d="M${p} A${compact?68:95} ${compact?68:95} 0 ${b-a>180?1:0} 1 ${q}" fill="none" stroke="${palette[k]}" stroke-width="${compact?24:38}"/>`;a=b;}}
 else for(let k=0;k<count;k++){
  const v=vals[k],top=v.map((n,i)=>n+base[i]);
  if(mode===3||mode===4){for(let i=0;i<vals[0].length;i++)shapes+=`<rect x="${xx(i)-7}" y="${yy(mode===4?top[i]:v[i])}" width="14" height="${yy(mode===4?base[i]:0)-yy(mode===4?top[i]:v[i])}" fill="${palette[k]}"/>`;}
  else if(mode===5)shapes+=`<polygon points="${top.map((n,i)=>`${xx(i)},${yy(n)}`).join(' ')} ${base.map((n,i)=>`${xx(i)},${yy(n)}`).reverse().join(' ')}" fill="${palette[k]}" fill-opacity=".65"/>`;
  else shapes+=`<polyline points="${v.map((n,i)=>`${xx(i)},${yy(n)}`).join(' ')}" fill="none" stroke="${palette[k]}" stroke-width="4" ${mode===2&&k?'stroke-dasharray="8 6"':''}/>`;
  if([4,5].includes(mode))v.forEach((n,i)=>base[i]+=n);
 }
 const labels=vals.map((v,k)=>[4,5,6].includes(mode)?[t('screen.lighting'),t('screen.cooling'),t('screen.appliances')][k]:bindingName([it.binding,it.binding2??0,it.binding3??0][k]));
 const unit=k=>[4,5,6].includes(mode)?'W':unitNames[[it.binding,it.binding2??0,it.binding3??0][k]];
 const axes=new Set(Array.from({length:count},(_,k)=>unit(k))).size;
 const legendColor=k=>appearance.items[it.id]?.body||palette[k],valueColor=k=>appearance.items[it.id]?.value||palette[k];
 const legend=compact?(count===1?`<text x="12" y="116" font-size="48" fill="${valueColor(0)}">${vals[0].at(-1)}</text><text x="12" y="162" font-size="24" fill="${wc.unit}">${esc(unit(0))}</text>`:vals.map((v,k)=>`<text x="12" y="${70+k*(hh-62)/count}" font-size="20" fill="${legendColor(k)}">${esc(labels[k])}</text><text x="12" y="${96+k*(hh-62)/count}" font-size="20" fill="${wc.value}">${v.at(-1)} ${esc(unit(k))}</text>`).join('')):vals.map((v,k)=>`<text x="12" y="${hh-86+k*32}" font-size="${axes>2?24:28}" fill="${legendColor(k)}">${esc(labels[k])} ${v.at(-1)} ${esc(unit(k))}${axes>2?' [0–'+max+']':''}</text>`).join('');
 return `<svg data-unit-axes="${axes}" viewBox="0 0 ${w} ${hh}" aria-hidden="true" data-chart-layout="${compact?'strip':'full'}"><text x="12" y="38" fill="${wc.title}" font-size="${compact?28:32}">${esc(it.hide_title?'':compact?screenText(it.title).slice(0,12):screenText(it.title))}</text>${mode!==6?`<path d="M${x0} ${y0}V${y1}H${x1}" stroke="${pc.line}" fill="none"/>${compact?'':`<text x="12" y="${y0+20}" font-size="28" fill="${wc.unit}">${max}</text><text x="12" y="${y1}" font-size="28" fill="${wc.unit}">0</text>`}`:''}${shapes}${legend}<text x="${x1}" y="${compact?hh-12:hh-112}" text-anchor="end" font-size="24" fill="${wc.unit}">${it.hours||24}h</text></svg>`;
}
const fontContext=document.createElement('canvas').getContext('2d');
function textWidth(text,size){if(!fontContext)return text.length*size*.65;fontContext.font=`${size}px "DejaVu Sans",sans-serif`;return fontContext.measureText(text).width;}
function numberPreview(it,title,unit,value){
 const ow=it.w*screenGeometry.column-screenGeometry.gap,oh=it.h*screenGeometry.row-screenGeometry.gap,w=ow-24,hh=oh-24,row=it.w>it.h,scale=Math.min(it.w,it.h),ts=row?32:Math.min(64,16*scale),us=row?24:Math.min(48,12*scale);
 const node=h('div',{class:'screen-number-content','data-value-layout':row?'row':'square'});
 const part=(cls,text,x,y,width,height,size,align='left')=>h('span',{class:cls,style:`position:absolute;left:${(x+12)/ow*100}%;top:${(y+12)/oh*100}%;width:${width/ow*100}%;height:${height/oh*100}%;font-size:${size/480*100}cqw;line-height:1.12;text-align:${align};margin:0;letter-spacing:0`},text);
 const fit=(target,width,height)=>{while(target>24&&(textWidth(value,target)>width||target*1.12>height))target-=4;return target;};
 const accent=[2,3,4].includes(it.binding)?' accent':'';
 if(row){const left=it.hide_title?(unit?w/4:0):Math.floor(w*2/5),gap=left?12:0,fs=fit(it.h===1?80:144,w-left-gap,hh);node.append(part('screen-widget-label',title,0,0,left,40,ts),part('screen-widget-unit',unit,0,it.hide_title?(hh-32)/2:48,left,32,us),part('screen-widget-value'+accent,value,left+gap,(hh-fs*1.12)/2,w-left-gap,fs*1.12,fs,'right'));}
 else {const uw=unit?Math.min(w/2,textWidth(unit,us)):0,gap=uw?4*scale:0,header=it.hide_title?(unit?us*1.12:0):ts*1.25,fs=fit(Math.min(192,48*scale),w,hh-header-12);node.append(part('screen-widget-label',title,0,0,w-uw-gap,header,ts),part('screen-widget-unit',unit,w-uw,header-us*1.12,uw,us*1.12,us),part('screen-widget-value'+accent,value,0,header+(hh-header-fs*1.12)/2,w,fs*1.12,fs,'center'));}
 return node;
}
function weatherIcon(){const p=A.resolve(appearance);return `<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke-width="4" stroke-linecap="round"><circle cx="30" cy="30" r="19" stroke="${p.chartC}"/><path d="M32 77a20 20 0 1 1 5-39 25 25 0 0 1 48 12 14 14 0 0 1-7 27Z" stroke="${p.value}"/></g></svg>`;}
function compactPreview(it,clock=false){
 const ow=it.w*screenGeometry.column-screenGeometry.gap,oh=it.h*screenGeometry.row-screenGeometry.gap,pad=clock?0:12,w=ow-pad*2,hh=oh-24;
 const node=h('div',{class:'screen-compact-content','data-compact-layout':clock?'clock-row':it.h===1?'weather-row':'weather-wide'});
 const part=(cls,text,x,y,width,height,size,align='left')=>h('span',{class:cls,style:`position:absolute;left:${(x+pad)/ow*100}%;top:${(y+12)/oh*100}%;width:${width/ow*100}%;height:${height/oh*100}%;font-size:${size/480*100}cqw;line-height:1.12;text-align:${align};margin:0;letter-spacing:0;overflow:hidden`},text);
 const icon=(x,y,size)=>{const el=part('screen-weather-icon','',x,y,size,size,0);el.innerHTML=weatherIcon();node.append(el);};
 const condition=appearance.language==='en'?'Mainly clear':'晴间多云';
 if(clock){
  const tw=Math.floor(w*3/5),date=appearance.language==='en'?'Nov 6 · Fri':'11月6日 · 周五',dw=w-tw-12;let size=28;while(size>24&&textWidth(date,size)>dw)size-=4;
  node.append(part('screen-widget-clock','18:42',0,(hh-84)/2,tw,84,72,'center'),part('screen-widget-date',date,tw+12,(hh-40)/2,dw,40,size,'center'));
 }else if(it.h===1){
  node.append(part('screen-widget-label',it.hide_title?'':screenText(it.title),0,4,130,36,28),part('screen-weather-condition',condition,0,it.hide_title?32:56,130,36,24));icon(142,(hh-64)/2,64);
  node.append(part('screen-weather-temperature','26°',220,(hh-84)/2,w-220,84,72,'right'));
 }else{
  node.classList.add('weather-wide');
  const top=it.hide_title?0:48;
  node.append(part('screen-widget-label',it.hide_title?'':screenText(it.title),0,0,w,40,32));icon(0,top+8,88);
  node.append(part('screen-weather-temperature','26°',108,top,150,96,80),part('screen-weather-condition',condition,270,top+12,w-270,72,28));
  const names=appearance.language==='en'?['Feels like','Humidity','Wind m/s']:['体感','湿度','风速 m/s'];
  ['27°','62%','2.4'].forEach((value,i)=>node.append(part('screen-widget-unit',names[i],Math.floor(i*w/3),top+100,Math.floor(w/3),32,24,'center'),part('screen-widget-value',value,Math.floor(i*w/3),top+132,Math.floor(w/3),40,32,'center')));
 }
 return node;
}
function weatherPreview(it){
 if(it.w===4&&it.h<=2&&(lastStatus?.capabilities&2097152))return compactPreview(it);
 const full=it.w===4&&it.h===6,icon=h('div',{class:'screen-weather-icon'});icon.innerHTML=weatherIcon();
 const body=h('div',{class:'screen-weather'+(full?' full':'')},h('div',{class:'screen-weather-heading'},h('span',{class:'screen-widget-label'},it.hide_title?'':screenText(it.title)),...(!full?[icon]:[])),...(full?[icon]:[]),h('strong',{class:'screen-weather-temperature'},'26°'),h('span',{class:'screen-weather-condition'},appearance.language==='en'?'Partly cloudy':'晴间多云'));
 if(full){body.append(h('div',{class:'screen-weather-summary'},...[['screen.feels','27°'],['m.humidity','62%'],['screen.wind','2.4']].map(([key,value])=>h('div',{},h('span',{},appearance.language==='en'?({'screen.feels':'Feels like','m.humidity':'Humidity','screen.wind':'Wind'}[key]):({'screen.feels':'体感','m.humidity':'湿度','screen.wind':'风速'}[key])),h('b',{},value)))));for(const [day,value] of [['11-07','23 / 28°'],['11-08','21 / 25°']]){const symbol=h('i',{});symbol.innerHTML=weatherIcon();body.append(h('div',{class:'screen-weather-day'},h('span',{},day),symbol,h('span',{},value)));}}
 else if(it.h>=4)body.append(h('div',{class:'screen-weather-extra'},h('span',{},'11-07'),h('span',{},'23 / 28°')));
 if(it.hide_title){body.classList.add('titleless');const heading=body.querySelector('.screen-weather-heading');if(full)heading?.remove();else heading?.querySelector('.screen-widget-label')?.remove();}
 return body;
}
function senseFlipClockPreview(){
 const unit=(value,part)=>h('div',{class:'screen-flip-unit '+part},h('span',{class:'screen-flip-value'},value));
 return h('div',{class:'screen-sense-clock'},unit('18','screen-flip-hour'),unit('42','screen-flip-minute'),unit('36','screen-flip-seconds'));
}
function senseHomeWeatherPreview(){
 const node=h('div',{class:'screen-sense-weather-preview',style:'position:absolute;inset:0'});
 const weather=lastStatus?.weather||{},good=weather.valid&&!weather.expired;
 const icon=h('div',{class:'screen-weather-icon',style:'position:absolute;left:25.4464%;top:1.9802%;width:49.1071%;height:54.4554%'});
 icon.innerHTML=weatherIcon();
 // Mirror sense_home_weather() in MCU ui.c: icon y=8, location/temperature
 // y=h-110, condition y=h-62. Reset generic weather-card margins because
 // these absolute coordinates already include the complete MCU placement.
 const part=(cls,value,left,top,width,height,size)=>h('span',{class:cls,style:'position:absolute;left:'+left+'%;top:'+top+'%;width:'+width+'%;height:'+height+'%;font-size:'+size/480*100+'cqw;line-height:1.12;text-align:center;margin:0;overflow:hidden'},value);
 const location=weather.location||'成都',temperature=good&&(weather.fields&1)?Math.round(weather.temperature)+'°':'26°';
 const condition=good&&weather.text?weather.text:'晴间多云';
 node.append(icon,part('screen-widget-label',location,0,72.7723,50,10.396,32),
  part('screen-weather-temperature',temperature,50,72.7723,50,25.7426,88),
  part('screen-weather-condition',condition,0,84.6535,50,10.396,32));
 return node;
}
function senseHomeSensorPreview(it){
 const gridWidth=480-2*screenGeometry.margin,col=it.y-3,pitch=Math.floor(gridWidth/3),ow=col===2?gridWidth-2*pitch:pitch,oh=146,pad=5,contentW=ow-pad*2,contentH=oh-24;
 const title=screenText(it.title),grade=it.binding===4&&it.value_mode===0;
 const value=grade?screenText('优'):readings[it.binding]||'--',unit=grade?'':unitNames[it.binding]||'';
 const node=h('div',{class:'screen-sense-home-sensor','data-home-binding':it.binding});
 const part=(cls,value,x,y,width,height,size)=>h('span',{class:cls,style:'position:absolute;left:'+(x+pad)/ow*100+'%;top:'+(y+12)/oh*100+'%;width:'+width/ow*100+'%;height:'+height/oh*100+'%;font-size:'+size/480*100+'cqw;line-height:1.12;text-align:center;overflow:hidden'},value);
 const valueSize=54,valueY=32+(contentH-62-valueSize)/2;
 node.append(part('screen-widget-label',title,0,0,contentW,30,28),
  part('screen-widget-value',value,0,valueY,contentW,valueSize,valueSize),
  part('screen-widget-unit',unit,0,contentH-29,contentW,28,20));
 return node;
}
function preview(it){
 const home=page===0?senseHomeSlots(scene):null;
 if(home&&it.type===6)return [senseHomeWeatherPreview()];
 if(home&&it.type===1&&home.sensors.some(sensor=>sensor.id===it.id))return [senseHomeSensorPreview(it)];
 const tvocNumber=it.binding===4&&it.value_mode===1,grade=it.value_mode===2||(it.binding===4&&!tvocNumber),full=it.w===4&&it.h===6,label=h('span',{class:'screen-widget-label'},it.hide_title||(full&&it.title===scene.pages[page].title)?'':screenText(it.title)),value=h('strong',{class:'screen-widget-value'+([2,3,4].includes(it.binding)?' accent':'')},tvocNumber?'375':grade?screenText('优'):readings[it.binding]||'--'),unit=h('span',{class:'screen-widget-unit'},grade?'':tvocNumber?'ppb':it.unit||unitNames[it.binding]||'');
 if(isChart(it)){const svg=h('div',{class:'screen-widget-chart'});svg.innerHTML=previewChart(it);return [svg];}
 if(it.type===0){if(page===0&&it.w===4&&it.h>=2)return [senseFlipClockPreview()];return it.h===1?[compactPreview(it,true)]:[h('strong',{class:'screen-widget-clock'+(it.w<4?' half':'')},'18:42'),h('span',{class:'screen-widget-date'},appearance.language==='en'?'Nov 6 · Fri':'11月6日  周五')];}
 if(it.type===1)return [numberPreview(it,it.hide_title?'':screenText(it.title),unit.textContent,value.textContent)];
 if(it.type===2)return [...(it.hide_title?[]:[label]),h('span',{class:'screen-widget-body'},it.text||'--')];
 if(it.type===6)return [weatherPreview(it)];
 if(it.type===8){const edge=it.x===0&&it.w===4,pad=edge&&it.h===6?0:12,hpad=edge?0:12;const content=h('div',{class:'screen-camera-preview',style:'position:absolute;inset:'+((pad+(it.hide_title?0:48))/(it.h*screenGeometry.row-screenGeometry.gap)*100)+'% '+(hpad/(edge?480:it.w*screenGeometry.column-screenGeometry.gap)*100)+'% '+(pad/(it.h*screenGeometry.row-screenGeometry.gap)*100)+'%'}),image=h('img',{alt:t('screen.type.image'),style:'width:100%;height:100%;object-fit:'+(it.image_fit?'cover':'contain')+';object-position:'+(it.image_fit?'center':'center top')});image.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240"><path fill="#365f69" d="M0 0h320v240H0z"/><path fill="#89ad84" d="M0 0h160v120H0zM160 120h160v120H160z"/></svg>');content.append(image);return [...(it.hide_title?[]:[label]),content];}
 return [...(it.hide_title?[]:[label]),h('span',{class:'screen-widget-body'},appearance.language==='en'?'Water the plants':'给植物浇水')];
}
function setGeometry(it,values){const id=it.id;return change(()=>{Object.assign(it,values);selected=scene.items.find(x=>x.id===id);});}
function pointerStart(e,it,resize){
 if(!editing||e.button!==0||(senseHomeSlots(scene)&&it.page===0))return;e.preventDefault();e.stopPropagation();selected=it;
 const el=e.currentTarget.closest('[data-component]'),bounds=grid.getBoundingClientRect(),start={x:it.x,y:it.y,w:it.w,h:it.h},px=e.clientX,py=e.clientY;
 try{el.setPointerCapture(e.pointerId);}catch{}
 el.classList.add('selected');
 const geometry=event=>{const dx=Math.round((event.clientX-px)/bounds.width*480/screenGeometry.column),dy=Math.round((event.clientY-py)/bounds.height*854/screenGeometry.row);return resize?{w:start.w+dx,h:start.h+dy}:{x:start.x+dx,y:start.y+dy};};
 const move=event=>{const candidate={...it,...geometry(event)};el.style.cssText=componentStyle(candidate);};
 const stop=event=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',stop);document.removeEventListener('pointercancel',cancel);setGeometry(it,geometry(event));};
 const cancel=()=>{document.removeEventListener('pointermove',move);document.removeEventListener('pointerup',stop);document.removeEventListener('pointercancel',cancel);draw();};
 document.addEventListener('pointermove',move);document.addEventListener('pointerup',stop);document.addEventListener('pointercancel',cancel);
}
function batteryPreview(){
 const node=h('span',{class:'screen-chrome screen-battery',style:screenBox(386,22,72,27),'aria-hidden':'true'});
 node.innerHTML='<svg viewBox="0 0 78 27" style="width:108.333%;height:100%;overflow:visible"><rect width="72" height="27" rx="5" fill="var(--screen-line)"/><rect x="3" y="3" width="51" height="21" rx="2" fill="var(--screen-accent)"/><rect x="73" y="7" width="5" height="13" rx="1" fill="var(--screen-line)"/><path class="screen-charging" d="M38 5L32 14L39 12L33 21" fill="none" stroke="var(--screen-ink)" stroke-width="3" stroke-linecap="round"/></svg>';
 return node;
}
function draw(){
 if(!scene)return;page=Math.max(0,Math.min(page,scene.pages.length-1));const home=page===0?senseHomeSlots(scene):null;undoButton.disabled=!history.length;
 pageSelect.replaceChildren(...scene.pages.map((p,i)=>h('option',{value:i,selected:i===page},`${i+1} · ${p.title}`)));pageTitle.value=scene.pages[page].title;pageEnabled.checked=scene.pages[page].enabled;pageTitle.disabled=pageEnabled.disabled=!!home;addType.disabled=addItemButton.disabled=deletePage.disabled=!!home;homeHint.hidden=!home;const editLabel=editButton.querySelector('[data-i18n]')||editButton.querySelector('span')||editButton;editLabel.textContent=t(home?'screen.edit_home_sensors':'screen.edit_layout');editButton.setAttribute('aria-pressed',editing);grid.classList.toggle('editing',editing);
 const clockTop=scene.items.some(it=>it.page===page&&it.type===0&&it.y===0);
 renderAppearance();applyAppearancePreview();
 const enabled=scene.pages.filter(p=>p.enabled).length,railHeight=lastStatus?.capabilities&131072?A.railHeight(appearance):6;
 const topLabel=page===0&&clockTop?(appearance.language==='en'?new Date().toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'}):new Date().toLocaleDateString('zh-CN',{month:'numeric',day:'numeric',weekday:'short'})):screenText(scene.pages[page].title);
 grid.replaceChildren(h('span',{class:'screen-chrome screen-page-title',style:screenBox(16,Math.max(16,railHeight+2),314,40)},topLabel),h('span',{class:'screen-chrome screen-status',style:screenBox(336,18,32,32),'aria-hidden':'true'},'◔'),batteryPreview());
 let segment=0;scene.pages.forEach((p,i)=>{if(p.enabled){const left=Math.floor(480*segment/enabled),right=Math.floor(480*(++segment)/enabled);grid.append(h('span',{class:'screen-page-dot'+(i===page?' active':''),style:screenBox(left,0,right-left,railHeight)+';opacity:'+(i===page?.9:.2),'aria-hidden':'true'}));}});
 if(editing)for(let i=0;i<24;i++){const cell=h('div',{class:'screen-cell','data-cell':i,style:componentBox({x:i%4,y:Math.floor(i/4),w:1,h:1})});cell.ondragover=e=>e.preventDefault();cell.ondrop=e=>{e.preventDefault();const it=scene.items.find(x=>x.id===Number(e.dataTransfer.getData('text/plain')));if(it)setGeometry(it,{x:i%4,y:Math.floor(i/4)});};grid.append(cell);}
 const pageItems=scene.items.filter(it=>it.page===page).sort((a,b)=>a.y-b.y||a.x-b.x||a.id-b.id);
 for(const it of pageItems){
  const tile=h('div',{role:'button',tabIndex:0,class:'screen-tile'+(it.type===0?' clock-tile':'')+(selected?.id===it.id?' selected':''),draggable:editing&&!home,'data-component':it.id,style:componentStyle(it),'aria-label':it.title},...preview(it));
  tile.ondragstart=e=>{if(!editing){e.preventDefault();return;}e.dataTransfer.setData('text/plain',String(it.id));};
  tile.onclick=()=>{selected=it;componentForm();grid.querySelectorAll('.screen-tile').forEach(c=>c.classList.toggle('selected',Number(c.dataset.component)===it.id));};
  tile.onpointerdown=e=>pointerStart(e,it,false);
  tile.onkeydown=e=>{if(!editing||home||!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;e.preventDefault();const dx=+(e.key==='ArrowRight')-+(e.key==='ArrowLeft'),dy=+(e.key==='ArrowDown')-+(e.key==='ArrowUp');setGeometry(it,e.shiftKey?{w:it.w+dx,h:it.h+dy}:{x:it.x+dx,y:it.y+dy});grid.querySelector(`[data-component="${it.id}"]`)?.focus();};
  if(editing&&!home){const handle=h('span',{class:'screen-resize',role:'img','aria-label':t('screen.resize')},'↘');handle.onpointerdown=e=>pointerStart(e,it,true);tile.append(handle);}grid.append(tile);
 }
 if(page===0&&clockTop&&pageItems.some(it=>it.type===6))grid.append(h('div',{class:'screen-sense-weather-layer','aria-hidden':'true'},h('span',{class:'screen-sense-cloud cloud-a'}),h('span',{class:'screen-sense-cloud cloud-b'}),h('span',{class:'screen-sense-cloud cloud-c'})));
 componentForm();renderPolicyPageOptions();
}
function componentForm(){
 itemForm.replaceChildren();if(!selected||selected.page!==page)return;const it=selected,home=page===0?senseHomeSlots(scene):null,homeSensor=!!home&&home.sensors.some(sensor=>sensor.id===it.id);
 const bindings=['temperature','humidity','co2','pm25','tvoc','formaldehyde'];
 const bindingOptions=(homeSensor?bindings.slice(0,5):bindings).map((v,i)=>[i,'m.'+v]);
 const fields={title:input(it.title),unit:input(it.unit),binding:select(bindingOptions,it.binding)};
 if(it.type!==0){fields.hide_title=input('','checkbox',{checked:!!it.hide_title});}
 if(it.type===1&&[4,6].includes(it.binding))fields.value_mode=select([[0,'screen.mode_auto'],[1,'screen.mode_number'],[2,'screen.mode_grade']],it.value_mode||0);
 for(const k of ['x','y','w','h'])fields[k]=input(it[k],'number',{min:k==='w'?(isChart(it)?4:2):k==='h'?((lastStatus?.capabilities&2097152)?minimumHeight(it):it.type===1&&it.w===4?1:2):0,max:['x','w'].includes(k)?4:6,step:1});
 if(it.type===8)fields.image_fit=select([[0,'screen.fit_contain'],[1,'screen.fit_cover']],it.image_fit||0);
 if(it.type===2){fields.text=h('textarea',{},it.text||'');}
 if(isChart(it)){
  fields.chart=select(Array.from({length:7},(_,i)=>[i,'screen.chart'+i]),it.chart??0);
  if(it.binding!==6)fields.points=select([0,32,64,128,256].map(n=>[n,n?'screen.points'+n:'screen.points_default']),it.points||0);
  fields.hours=select([1,6,24].map(v=>[v,'screen.hours'+v]),it.hours||24);
  fields.series_count=input(it.series_count||1,'number',{min:1,max:3,step:1});
  fields.binding2=select(['temperature','humidity','co2','pm25','tvoc','formaldehyde'].map((v,i)=>[i,'m.'+v]),it.binding2||0);
  fields.binding3=select(['temperature','humidity','co2','pm25','tvoc','formaldehyde'].map((v,i)=>[i,'m.'+v]),it.binding3||0);
 }
 for(const [key,control] of Object.entries(fields)){
  control.dataset.componentField=key;control.disabled=home?(!editing||!homeSensor||key!=='binding'):!editing||(key==='points'&&!(lastStatus?.capabilities&65536))||(key==='hide_title'&&!(lastStatus?.capabilities&8192))||(key==='value_mode'&&!(lastStatus?.capabilities&128));
  control.onchange=()=>change(()=>{it[key]=key==='hide_title'?+control.checked:['title','unit','text'].includes(key)?control.value:Number(control.value);if(key==='binding'&&![4,6].includes(it.binding))it.value_mode=0;if(homeSensor&&key==='binding'){it.title=bindingName(it.binding);it.unit=unitNames[it.binding]||'';it.value_mode=0;}if(key==='chart'){it.type=it.chart===3?4:it.chart===6?5:3;if([4,5,6].includes(it.chart)){it.binding=6;it.additive=1;it.series_count=3;it.unit='W';}else{it.additive=0;it.series_count=[1,2].includes(it.chart)?2:1;}}});
  itemForm.append(fieldRow('screen.'+key,control));
 }
 if(it.binding===6)itemForm.append(h('details',{class:'screen-technical'},h('summary',{i18n:'screen.api_details'}),h('p',{class:'help'},t('screen.api_hint',{id:it.id})),isChart(it)?h('p',{class:'help',i18n:'screen.chart_hint'}):''));
 if(appearanceSupported()&&!home)itemForm.append(componentColors(it));
 itemForm.append(button('common.delete',()=>change(()=>{scene.items=scene.items.filter(x=>x.id!==it.id);delete appearance.items[it.id];selected=null;}),{id:'screenDelete',disabled:!editing||!!home}));
}
pageSelect.onchange=()=>{page=Number(pageSelect.value);selected=null;draw();};
pageTitle.onchange=()=>{if(page===0&&senseHomeSlots(scene))return;change(()=>{scene.pages[page].title=pageTitle.value;});};
pageEnabled.onchange=()=>{if(page===0&&senseHomeSlots(scene))return;const enabled=pageEnabled.checked;if(change(()=>{scene.pages[page].enabled=enabled;}))invalidatePolicyPage(page,false);};
async function loadLayout(skipLocalDraft=false){
 if(loading)return;loading=true;try{
  let data=null,revision,expectedCrc;
  for(let a=0;!data||a<data.length;a+=512){const part=await command('screen.layout.get',{offset:a,limit:512});if(!a){if(part.total!==9520)throw Error(t('screen.invalid'));data=new Uint8Array(part.total);revision=part.revision;expectedCrc=part.crc;}
   if(part.revision!==revision||part.total!==data.length||part.crc!==expectedCrc||part.offset!==a)throw Error(t('screen.changed'));const chunk=unb64(part.bytes);if(chunk.length!==Math.min(512,data.length-a))throw Error(t('screen.invalid'));data.set(chunk,a);
  }
  if(crc(data)!==expectedCrc)throw Error(t('screen.invalid'));scene=decode(data);baseRevision=revision;savedSceneCrc=crc(data);
  if(appearanceSupported()){const ap=await command('screen.appearance.get');appearance=A.decode(unb64(ap.bytes));appearanceBase=ap.revision;savedAppearanceCrc=crc(A.encode(appearance));}
  appearanceDirty=false;
  page=0;selected=null;dirty=false;history=[];draft.textContent='';const saved=skipLocalDraft?null:localDraft();
  if(saved&&saved.base===baseRevision){scene=saved.scene;dirty=crc(encode(scene))!==crc(data);if(appearanceSupported()&&saved.appearance&&saved.appearanceBase===appearanceBase){appearance=saved.appearance;appearanceDirty=crc(A.encode(appearance))!==savedAppearanceCrc;}draft.textContent=t('screen.local_restored');}else if(saved)draft.textContent=t('screen.local_changed');else if(skipLocalDraft){try{localStorage.removeItem(layoutKey());}catch{}storeDraft();draft.textContent=t('screen.layout_reloaded');}draw();renderLayoutRecovery();
 }finally{loading=false;renderLayoutRecovery();}
}
function addItem(type){
 if(page===0&&senseHomeSlots(scene))throw Error(t('screen.invalid'));
 if(type===8&&!(lastStatus?.capabilities&8388608))throw Error(t('screen.media_upgrade'));
 if(!scene||scene.items.length>=32)throw Error(t('screen.overlap'));
 const chart=[3,4,5].includes(type),minimum=2,id=Math.max(0,...scene.items.map(x=>x.id))+1;
 for(let y=0;y<=6-minimum;y++)for(let x=0;x<=4-(chart?4:minimum);x++){
  const it={id,page,type,binding:type===1?2:6,x,y,w:type===0||chart?4:minimum,h:chart&&!(lastStatus?.capabilities&256)?4:minimum,source:0,title:t('screen.type.'+types[type]),unit:type===1?'ppm':'',chart:type===4?3:type===5?6:0,hours:24,series_count:type===5?3:1,binding2:0,binding3:0,additive:type===5?1:0,text:''};
  const next=copy(scene);next.schema=3;next.items.push(it);try{encode(next);}catch{continue;}
  change(()=>{scene=next;selected=scene.items.at(-1);editing=true;});return;
 }throw Error(t('screen.overlap'));
}
const editButton=button('screen.edit_layout',()=>{editing=!editing;draw();},{id:'screenEdit','aria-pressed':'false'}),addType=select([[0,'screen.type.clock'],[1,'screen.type.value'],[2,'screen.type.text'],[3,'screen.type.line'],[6,'screen.type.weather'],[7,'screen.type.reminders'],[8,'screen.type.image']],0),addItemButton=button('screen.add',()=>addItem(Number(addType.value)),{id:'screenAddItem'});
addType.id='screenAddType';
const addPage=button('screen.add_page',()=>{
 if(!scene||scene.pages.length>=8)throw Error(t('screen.overlap'));change(()=>{scene.schema=3;scene.pages.push({id:Math.max(0,...scene.pages.map(p=>p.id))+1,enabled:true,title:t('screen.new_page')});page=scene.pages.length-1;selected=null;editing=true;});
},{id:'screenAddPage'});
const deletePage=button('screen.delete_page',()=>{if(page===0&&senseHomeSlots(scene))throw Error(t('screen.invalid'));if(!scene||scene.pages.length===1)throw Error(t('screen.invalid'));const removed=page;if(change(()=>{const ids=scene.items.filter(it=>it.page===page).map(it=>it.id);ids.forEach(id=>delete appearance.items[id]);scene.pages.splice(page,1);scene.items=scene.items.filter(it=>it.page!==page);scene.items.forEach(it=>{if(it.page>page)it.page--;});page=Math.min(page,scene.pages.length-1);selected=null;}))invalidatePolicyPage(removed,true);},{id:'screenDeletePage'});
const homeHint=h('p',{class:'help',id:'screenHomeLayoutHint',hidden:true,i18n:'screen.home_layout_locked'});
const layout=section('screen.layout',h('div',{class:'row screen-toolbar'},button('screen.load',async()=>{if((dirty||appearanceDirty)&&!await UI.confirm({title:t('screen.load'),body:t('screen.discard'),ok:t('screen.load')}))return;await loadLayout();},{id:'screenLoad'}),save,editButton,undoButton),homeHint,h('div',{class:'stack screen-layout-recovery'},h('div',{class:'row'},restoreDefaultsButton,restoreCustomButton,exportLayoutBackupButton),layoutRestoreState),h('div',{class:'screen-workspace'},h('div',{class:'screen-stage'},h('span',{class:'screen-preview-meta',i18n:'screen.preview_size'}),grid),h('div',{class:'screen-inspector stack'},fieldRow('screen.page',pageSelect),h('div',{class:'row'},addPage,deletePage),fieldRow('screen.title',pageTitle),fieldRow('screen.enabled',pageEnabled),h('div',{class:'row'},addType,addItemButton),itemForm)),draft,h('details',{class:'screen-technical'},h('summary',{i18n:'screen.details'}),info,button('screen.local_load',()=>{const saved=localDraft();if(saved)change(()=>{scene=saved.scene;if(saved.appearance&&saved.appearanceBase===appearanceBase)appearance=saved.appearance;selected=null;page=0;});},{id:'screenLocalLoad'})));
layout.open=true;
// Appearance is a separate, capability-negotiated document. Layout bytes stay SCN3.
const appearanceState=h('p',{class:'help',id:'screenAppearanceState',role:'status'}),themeChoices=h('div',{class:'screen-theme-choices'}),paletteFields=h('div',{class:'screen-color-fields'});
const pageRailHeight=select([[6,'screen.rail_thin'],[12,'screen.rail_standard'],[20,'screen.rail_wide']],12);pageRailHeight.id='screenPageRailHeight';
pageRailHeight.onchange=()=>change(()=>{appearance.pageRailHeight=Number(pageRailHeight.value)===12?0:Number(pageRailHeight.value);});
const wallpaperChoice=select(A.wallpapers.map(k=>[k,'screen.wallpaper_'+k]),'none'),cardOpacity=input(80,'range',{min:0,max:100,step:1}),wallpaperDim=input(24,'range',{min:0,max:70,step:1}),opacityValue=h('output'),dimValue=h('output');
wallpaperChoice.id='screenWallpaper';cardOpacity.id='screenCardOpacity';wallpaperDim.id='screenWallpaperDim';
const wallpaperFile=input('','file',{id:'screenWallpaperFile',accept:'.bwp,image/png,image/jpeg,image/webp'}),wallpaperProgress=h('progress',{id:'screenWallpaperProgress',max:204960,value:0,hidden:true});let uploadCancelled=false;
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function componentStyle(it){
 const colors=A.widgetColors(appearance,it),p=A.resolve(appearance),image=appearance.wallpaper!=='none'&&(appearance.wallpaper!=='custom'||customPreview?.crc===appearance.custom_crc),hex=colors.background;
 const home=senseHomeSlots(scene),fixed=!!home&&it.page===0;
 const alpha=fixed?0:A.surface(appearance,it,image)/100,rgb=[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)).join(',');
 const geometry=fixed?senseHomeBox(it):(it.type===8&&it.x===0&&it.w===4?screenBox(0,screenGeometry.top+it.y*screenGeometry.row,480,it.h*screenGeometry.row-screenGeometry.gap):componentBox(it));
 const border=fixed?(it.type===1&&it.y<5?'border:0;border-right:1px solid '+colors.unit+'80':'border:0'):'border:'+(it.type===8?0:1)+'px solid '+(image&&it.type!==8?p.line+'66':'transparent');
 return geometry+';'+Object.entries(colors).map(([k,v])=>'--component-'+k+':'+v).join(';')+';background:rgba('+rgb+','+alpha+');'+border;
}
function applyAppearancePreview(){
 const p=A.resolve(appearance);for(const [k,v]of Object.entries(p))grid.style.setProperty('--appearance-'+k,v);
 for(const [k,v]of Object.entries({ink:p.value,muted:p.unit,accent:p.accent,card:p.background,bg:p.canvas}))grid.style.setProperty('--screen-'+k,v);
 if(!customPreview)try{const raw=localStorage.getItem('iotcloud.screen.wallpaper.'+deviceKey);if(raw){const cache=JSON.parse(raw);if(cache.crc===appearance.custom_crc&&/^data:image\/png;base64,/.test(cache.url)&&cache.url.length<2000000)customPreview=cache;}}catch{}
 const image=appearance.wallpaper==='custom'?(customPreview?.crc===appearance.custom_crc?customPreview.url:null):A.presetURL(appearance.wallpaper);
 grid.style.backgroundColor=p.canvas;grid.style.backgroundImage=image?`linear-gradient(rgba(0,0,0,${appearance.wallpaperDim/100}),rgba(0,0,0,${appearance.wallpaperDim/100})),url("${image}")`:'none';grid.style.backgroundSize='100% 100%';
}
function colorRow(key,value,overridden,onSet,onReset){
 const control=input(value,'color',{'aria-label':t('screen.color_'+key)});control.onchange=()=>change(()=>onSet(control.value));
 const reset=button('screen.inherit',()=>change(onReset),{class:'btn small',disabled:!overridden});control.disabled=appearanceBusy;
 return fieldRow('screen.color_'+key,h('div',{class:'row'},control,reset));
}
function componentColors(it){
 const p=A.widgetColors(appearance,it),c=appearance.items[it.id]||{},rows=A.widgetRoles.map(k=>colorRow(k,p[k],!!c[k],v=>{(appearance.items[it.id]??={})[k]=v;},()=>{delete appearance.items[it.id]?.[k];pruneColors(it.id);}));
 const inherit=input('','checkbox',{checked:c.opacity===undefined}),level=input(c.opacity??appearance.cardOpacity,'range',{min:0,max:100,step:1,disabled:c.opacity===undefined||appearanceBusy}),out=h('output',{},level.value+'%');
 inherit.onchange=()=>change(()=>{if(inherit.checked){delete appearance.items[it.id]?.opacity;pruneColors(it.id);}else (appearance.items[it.id]??={}).opacity=Number(level.value);});
 level.oninput=()=>out.textContent=level.value+'%';level.onchange=()=>change(()=>{(appearance.items[it.id]??={}).opacity=Number(level.value);});
 const body=section('screen.component_colors',...rows,fieldRow('screen.opacity',h('div',{class:'row'},level,out)),fieldRow('screen.inherit',inherit),button('screen.reset_colors',()=>change(()=>{delete appearance.items[it.id];})));body.id='screenComponentColors';return body;
}
function pruneColors(id){if(!Object.keys(appearance.items[id]||{}).length)delete appearance.items[id];}
function renderAppearance(){
 const supported=appearanceSupported();appearanceSection.hidden=!supported;
 save.disabled=appearanceBusy||save.getAttribute('aria-busy')==='true';
 screenLanguage.value=appearance.language||'zh-CN';screenLanguage.disabled=languageSave.disabled=!scene||appearanceBusy||!(lastStatus?.capabilities&32768);
 if(!supported)return;const p=A.resolve(appearance);
 pageRailHeight.value=A.railHeight(appearance);pageRailHeight.disabled=appearanceBusy||!(lastStatus?.capabilities&131072);
 themeChoices.replaceChildren(...A.themes.map((name,i)=>button('screen.theme_'+name,()=>change(()=>{appearance.theme=name;appearance.colors={};}),{'data-theme':name,'aria-pressed':appearance.theme===name,class:'screen-theme btn',disabled:appearanceBusy,style:`--swatch-bg:${A.palettes[i].canvas};--swatch-accent:${A.palettes[i].accent}`})));
 paletteFields.replaceChildren(...A.roles.map(k=>colorRow(k,p[k],!!appearance.colors[k],v=>appearance.colors[k]=v,()=>delete appearance.colors[k])));
 wallpaperChoice.value=appearance.wallpaper;cardOpacity.value=appearance.cardOpacity;wallpaperDim.value=appearance.wallpaperDim;opacityValue.textContent=appearance.cardOpacity+'%';dimValue.textContent=appearance.wallpaperDim+'%';
 for(const el of [wallpaperChoice,cardOpacity,wallpaperDim,wallpaperFile,appearanceSave,wallpaperUpload])el.disabled=appearanceBusy;
 if(!appearanceBusy)appearanceState.textContent=t(appearanceDirty?'screen.unsaved':'screen.saved');
}
async function saveAppearance(){
 if(appearance.language==='en'&&!(lastStatus?.capabilities&32768))throw Error(t('screen.language_unsupported'));
 if(appearance.pageRailHeight&&!(lastStatus?.capabilities&131072))throw Error(t('screen.rail_unsupported'));
 if(!appearanceSupported()||!appearanceDirty)return;
 const ownsBusy=!appearanceBusy;if(ownsBusy){appearanceBusy=true;renderAppearance();}try{
 const candidate=copy(appearance),before=await command('screen.appearance.get');candidate.revision=Math.max(before.revision,appearanceBase)+1;
 const receipt=await command('screen.appearance.set',{bytes:b64(A.encode(candidate))});if(receipt.revision!==candidate.revision)throw Error(t('screen.appearance_failed'));
 for(let i=0;i<50;i++){
  const state=await command('screen.appearance.get');if(state.revision!==candidate.revision)throw Error(t('screen.changed'));
  if(state.applied_revision===candidate.revision){appearance=candidate;appearanceBase=candidate.revision;savedAppearanceCrc=crc(A.encode(appearance));appearanceDirty=false;storeDraft();draw();return;}
  if(state.error)throw Error(t('screen.appearance_failed'));await pause(250);
 }throw Error(t('screen.appearance_failed'));
 }finally{if(ownsBusy){appearanceBusy=false;draw();}}
}
async function wallpaperOperation(action,params={}){
 const receipt=await command('screen.wallpaper.'+action,params),until=Date.now()+22000;
 while(Date.now()<until){
  const state=await command('screen.wallpaper.get');if(state.request!==receipt.request)throw Error(t('screen.changed'));
  if(state.state==='complete'&&state.code===0)return state;
  if(['timeout','mcu_rejected'].includes(state.state))throw Error(t('screen.wallpaper_failed'));
  await pause(120);
 }throw Error(t('screen.wallpaper_failed'));
}
async function uploadWallpaper(){
 const f=wallpaperFile.files?.[0];if(!f||f.size>5*1024*1024)throw Error(t('screen.wallpaper_format'));
 if(appearanceBusy)return;appearanceBusy=true;uploadCancelled=false;wallpaperProgress.hidden=false;wallpaperProgress.value=0;renderAppearance();let started=false;
 try{
  const bytes=/\.bwp$/i.test(f.name)?new Uint8Array(await f.arrayBuffer()):await A.convertFile(f),image=A.parseWallpaper(bytes),url=A.imageURL(bytes);
  appearanceState.textContent=t('screen.wallpaper_preparing');await wallpaperOperation('begin',{header:b64(bytes.slice(0,32))});started=true;
  const prepareUntil=Date.now()+65000;
  while(true){const state=await command('screen.wallpaper.get');if(state.state==='complete'&&state.code===0&&state.active&&state.resource_state!==7)break;if(['timeout','mcu_rejected'].includes(state.state)||Date.now()>prepareUntil||(!state.active&&state.state==='complete'))throw Error(t('screen.wallpaper_failed'));await pause(200);}
  appearanceState.textContent=t('screen.wallpaper_uploading');
  for(let offset=0;offset<204960;offset+=512){
   if(uploadCancelled)throw Error(t('screen.wallpaper_cancelled'));
   await wallpaperOperation('chunk',{offset,bytes:b64(bytes.slice(32+offset,32+Math.min(offset+512,204960)))});wallpaperProgress.value=Math.min(offset+512,204960);
  }
  const done=await wallpaperOperation('commit');started=false;if(done.crc!==image.crc)throw Error(t('screen.wallpaper_failed'));
  customPreview={crc:image.crc,url};try{localStorage.setItem('iotcloud.screen.wallpaper.'+deviceKey,JSON.stringify(customPreview));}catch{}
  const before={scene:copy(scene),appearance:copy(appearance),dirty,appearanceDirty};history.push(before);appearance.wallpaper='custom';appearance.custom_crc=image.crc;appearanceDirty=true;storeDraft();await saveAppearance();
 }catch(e){if(started)try{await wallpaperOperation('cancel');}catch{}throw e;}
 finally{appearanceBusy=false;wallpaperProgress.hidden=true;renderAppearance();draw();}
}
const appearanceSave=button('screen.apply_appearance',saveAppearance,{id:'screenAppearanceSave',class:'btn primary'}),wallpaperUpload=button('screen.wallpaper_upload',uploadWallpaper,{id:'screenWallpaperUpload'});
wallpaperChoice.onchange=()=>change(()=>{appearance.wallpaper=wallpaperChoice.value;});
cardOpacity.oninput=()=>opacityValue.textContent=cardOpacity.value+'%';cardOpacity.onchange=()=>change(()=>{appearance.cardOpacity=Number(cardOpacity.value);});
wallpaperDim.oninput=()=>dimValue.textContent=wallpaperDim.value+'%';wallpaperDim.onchange=()=>change(()=>{appearance.wallpaperDim=Number(wallpaperDim.value);});
const appearanceSection=section('screen.appearance',fieldRow('screen.page_rail',pageRailHeight),themeChoices,section('screen.custom_palette',paletteFields,button('screen.reset_colors',()=>change(()=>{appearance.colors={};}))),fieldRow('screen.wallpaper',wallpaperChoice),fieldRow('screen.opacity',h('div',{class:'row'},cardOpacity,opacityValue)),fieldRow('screen.wallpaper_dim',h('div',{class:'row'},wallpaperDim,dimValue)),h('p',{class:'help',i18n:'screen.wallpaper_format'}),h('div',{class:'row'},wallpaperUpload,button('common.cancel',()=>{uploadCancelled=true;}),h('a',{href:'https://phicomm-io.github.io/tools/screen-wallpaper/',target:'_blank',rel:'noopener',i18n:'screen.wallpaper_converter'})),wallpaperProgress,appearanceSave,appearanceState);
appearanceSection.id='screenAppearance';appearanceSection.hidden=true;I18N.onChange(()=>{if(scene){draw();renderAppearance();}});

// Sleep policy is a separate persistent device configuration, never part of undo.
let policy=null,policyDirty=false,policySupported=false,policyPending=0,pagePolicySupported=false,policyLoading=false;
const screenLanguage=select([['zh-CN','screen.language_zh'],['en','screen.language_en']],'zh-CN');screenLanguage.id='screenLanguage';
screenLanguage.disabled=true;screenLanguage.onchange=()=>change(()=>{appearance.language=screenLanguage.value;});
const languageSave=button('common.save',saveAppearance,{id:'screenLanguageSave',disabled:true});
const languageSection=section('screen.language',fieldRow('screen.language',screenLanguage),languageSave);
languageSection.open=true;
const policyState=h('p',{class:'help',id:'screenPolicyState',role:'status'}),planList=h('div',{class:'stack',id:'screenPlans'});
const policyFields={ceiling:input(100,'number',{min:1,max:100,step:1}),external_minutes:input(2,'number',{min:0,max:1440,step:1}),battery_minutes:input(1,'number',{min:0,max:1440,step:1}),idle_brightness:input(0,'number',{min:0,max:100,step:1}),idle_page:h('select')};
const homePage=h('select',{id:'screenPolicyHome'}),idlePolicyPage=h('select',{id:'screenPolicyPage'}),idleInherit=input('','checkbox',{id:'screenPolicyInherit',checked:true});
const pageIdleFields={external_minutes:input(2,'number',{id:'screenPageExternalMinutes',min:0,max:1440,step:1}),battery_minutes:input(1,'number',{id:'screenPageBatteryMinutes',min:0,max:1440,step:1}),idle_brightness:input(0,'number',{id:'screenPageIdleBrightness',min:0,max:100,step:1})};
const pagePolicyHelp=h('p',{class:'help',id:'screenPagePolicyHelp'});
const pagePolicySection=section('screen.page_idle',fieldRow('screen.home_page',homePage),fieldRow('screen.page',idlePolicyPage),fieldRow('screen.page_idle_inherit',idleInherit),...Object.entries(pageIdleFields).map(([k,el])=>fieldRow('screen.'+k,el)),pagePolicyHelp);pagePolicySection.id='screenPagePolicy';
function renderPagePolicy(){
 if(!policy)return;
 const id=Number(idlePolicyPage.value),override=(policy.page_overrides||[]).find(r=>r.page_id===id);idleInherit.checked=!override;
 homePage.disabled=idlePolicyPage.disabled=idleInherit.disabled=!pagePolicySupported||policyLoading;
 for(const [key,el]of Object.entries(pageIdleFields)){el.value=(override||policy)[key];el.disabled=!pagePolicySupported||policyLoading||!override;}
 pagePolicyHelp.textContent=t(pagePolicySupported?'screen.page_idle_hint':'screen.page_policy_upgrade');
}
function policyStableOptions(){
 if(!policy)return;
 homePage.replaceChildren(h('option',{value:0,selected:!policy.home_page_id,i18n:'screen.home_default'}),...(scene?.pages||[]).flatMap(p=>p.enabled?[h('option',{value:p.id,selected:p.id===policy.home_page_id},p.title)]:[]));
 const selected=Number(idlePolicyPage.value);idlePolicyPage.replaceChildren(...(scene?.pages||[]).map(p=>h('option',{value:p.id,selected:p.id===selected},p.title)));renderPagePolicy();
}
homePage.onchange=()=>{if(policy){policy.home_page_id=Number(homePage.value);policyChanged();}};
idlePolicyPage.onchange=renderPagePolicy;
idleInherit.onchange=()=>{if(!policy||!pagePolicySupported)return;const id=Number(idlePolicyPage.value);policy.page_overrides=policy.page_overrides.filter(r=>r.page_id!==id);if(!idleInherit.checked)policy.page_overrides.push({page_id:id,...Object.fromEntries(Object.keys(pageIdleFields).map(k=>[k,policy[k]]))});policyChanged();renderPagePolicy();};
for(const [key,el]of Object.entries(pageIdleFields))el.onchange=()=>{const r=policy?.page_overrides.find(r=>r.page_id===Number(idlePolicyPage.value));if(r){r[key]=Number(el.value);policyChanged();}};
function pageOptions(control,value){control.replaceChildren(h('option',{value:255,selected:Number(value)===255,i18n:'screen.keep_page'}),...(scene?.pages||[]).flatMap((p,i)=>p.enabled?[h('option',{value:i,selected:Number(value)===i},`${i+1} · ${p.title}`)]:[]));}
function renderPolicyPageOptions(){if(!policy)return;pageOptions(policyFields.idle_page,policy.idle_page);planList.querySelectorAll('[data-plan-page]').forEach(el=>pageOptions(el,policy.plans[Number(el.dataset.planPage)]?.page??255));policyStableOptions();}
function policyChanged(){policyDirty=true;policyState.textContent=t('screen.policy_unsaved');}
function invalidatePolicyPage(index,removed){
 if(!policy)return;let changed=false;
 const remap=p=>{if(p===index){changed=true;return 255;}if(removed&&p!==255&&p>index){changed=true;return p-1;}return p;};
 policy.idle_page=remap(policy.idle_page);policy.plans.forEach(p=>p.page=remap(p.page));
 if(pagePolicySupported){if(policy.home_page_id&&!scene.pages.some(p=>p.id===policy.home_page_id&&p.enabled)){policy.home_page_id=0;changed=true;}const keep=policy.page_overrides.filter(r=>scene.pages.some(p=>p.id===r.page_id));if(keep.length!==policy.page_overrides.length){policy.page_overrides=keep;changed=true;}}
 if(changed){policyChanged();renderPolicy();}
}
function renderPolicy(){
 if(!policy){for(const el of Object.values(policyFields))el.disabled=true;homePage.disabled=idlePolicyPage.disabled=idleInherit.disabled=true;for(const el of Object.values(pageIdleFields))el.disabled=true;policyAdd.disabled=policySave.disabled=true;return;}
 for(const [key,el]of Object.entries(policyFields)){if(key==='idle_page')pageOptions(el,policy[key]);else el.value=policy[key];el.disabled=!policySupported||policyLoading;}
 policyStableOptions();
 planList.replaceChildren(...policy.plans.map((p,i)=>{
  const enabled=input('','checkbox',{checked:p.enabled}),name=input(p.name),days=UI.daysPicker('screenPlanDays'+i,p.days),start=input(UI.hhmm(p.start),'time'),end=input(UI.hhmm(p.end),'time'),level=input(p.brightness,'number',{min:0,max:100,step:1}),dest=h('select',{'data-plan-page':i});pageOptions(dest,p.page);
  const update=()=>{Object.assign(p,{enabled:enabled.checked,name:name.value,days:days.mask(),start:UI.toMinutes(start.value),end:UI.toMinutes(end.value),brightness:Number(level.value),page:Number(dest.value)});policyChanged();};
  const row=h('div',{class:'screen-plan stack','data-plan':i},fieldRow('screen.enabled',enabled),fieldRow('screen.title',name),days,fieldRow('screen.start',start),fieldRow('screen.end',end),fieldRow('screen.sleep_brightness',level),fieldRow('screen.sleep_page',dest),h('div',{class:'row'},button('screen.up',()=>{if(i){[policy.plans[i-1],policy.plans[i]]=[p,policy.plans[i-1]];policyChanged();renderPolicy();}},{disabled:!i}),button('screen.down',()=>{if(i<policy.plans.length-1){[policy.plans[i],policy.plans[i+1]]=[policy.plans[i+1],p];policyChanged();renderPolicy();}},{disabled:i===policy.plans.length-1}),button('common.delete',()=>{policy.plans.splice(i,1);policyChanged();renderPolicy();})));
  row.onchange=update;return row;
 }));policySave.disabled=!policySupported||policyLoading;policyAdd.disabled=!policySupported||policyLoading||policy.plans.length>=8;
}
for(const [key,el]of Object.entries(policyFields)){el.id='screenPolicy_'+key;el.onchange=()=>{if(!policy)return;policy[key]=Number(el.value);policyChanged();renderPagePolicy();};}
async function loadPolicy(force=false){
 if(policyLoading||(policyDirty&&!force))return;
 policyLoading=true;renderPolicy();
 try{
  const p=await command('screen.display.get');policySupported=!!p.supported;pagePolicySupported=p.page_policy_supported===true;
  policy={ceiling:p.ceiling,external_minutes:p.external_minutes,battery_minutes:p.battery_minutes,idle_brightness:p.idle_brightness,idle_page:p.idle_page,plans:copy(p.plans||[]),...(pagePolicySupported?{home_page_id:p.home_page_id||0,page_overrides:copy(p.page_overrides||[])}:{})};
  policyDirty=false;policyPending=0;policyState.textContent=t(policySupported?'screen.policy_loaded':'screen.policy_unsupported');
 }finally{policyLoading=false;renderPolicy();}
}
function validatePolicy(){
 const p=policy,validPage=n=>n===255||(scene?.pages[n]?.enabled===true);
 if(!p||![p.ceiling,p.external_minutes,p.battery_minutes,p.idle_brightness,p.idle_page].every(num)||p.ceiling<1||p.ceiling>100||p.external_minutes<0||p.external_minutes>1440||p.battery_minutes<0||p.battery_minutes>1440||p.idle_brightness<0||p.idle_brightness>100||!validPage(p.idle_page)||p.plans.length>8)throw Error(t('screen.invalid'));
 if(pagePolicySupported){if(!num(p.home_page_id)||p.home_page_id<0||(p.home_page_id&&!scene.pages.some(x=>x.id===p.home_page_id&&x.enabled))||p.page_overrides.length>8)throw Error(t('screen.invalid'));const ids=new Set();for(const r of p.page_overrides){if(![r.page_id,r.external_minutes,r.battery_minutes,r.idle_brightness].every(num)||!scene.pages.some(x=>x.id===r.page_id)||ids.has(r.page_id)||r.external_minutes<0||r.external_minutes>1440||r.battery_minutes<0||r.battery_minutes>1440||r.idle_brightness<0||r.idle_brightness>100)throw Error(t('screen.invalid'));ids.add(r.page_id);}}
 for(const r of p.plans){if(![r.days,r.start,r.end,r.brightness,r.page].every(num)||r.days<0||r.days>127||(r.enabled&&!r.days)||r.start<0||r.start>=1440||r.end<0||r.end>=1440||r.start===r.end||r.brightness<0||r.brightness>100||!validPage(r.page)||encoder.encode(r.name).length>31||/[\x00-\x1f\x7f]/.test(r.name))throw Error(t('screen.invalid'));}
}
const policySave=button('screen.save_policy',async()=>{
 validatePolicy();if(dirty)throw Error(t('screen.layout_first'));
 const result=await command('screen.display.set',copy(policy));policyDirty=false;policyPending=result.revision;policyState.textContent=t('screen.policy_pending',{revision:result.revision});
},{id:'screenPolicySave',class:'btn primary',disabled:true});
const policyAdd=button('screen.add_plan',()=>{if(!policy||policy.plans.length>=8)return;policy.plans.push({name:t('screen.night'),enabled:true,days:127,start:23*60,end:7*60,brightness:8,page:255});policyChanged();renderPolicy();},{id:'screenAddPlan',disabled:true});
const displayPolicy=section('screen.display_policy',button('screen.load',()=>loadPolicy(true),{id:'screenPolicyLoad'}),...Object.entries(policyFields).map(([k,el])=>fieldRow('screen.'+k,el)),pagePolicySection,planList,h('div',{class:'row'},policyAdd,policySave),policyState);
displayPolicy.id='screenDisplayPolicy';renderPolicy();
const rules=h('div',{class:'list',id:'screenRules'}),notices=h('div',{class:'list',id:'screenNotices'});
const kind=select([[0,'screen.once'],[1,'screen.daily'],[2,'screen.weekly']],0),when=input('','datetime-local'),at=input('09:00','time'),week=UI.daysPicker('screenWeek',31),remTitle=input(''),remText=h('textarea',{maxLength:127}),wake=select([[255,'screen.inherit'],[0,'screen.dnd'],[1,'screen.always'],[2,'screen.unread']],255),defaultWake=select([[0,'screen.dnd'],[1,'screen.always'],[2,'screen.unread']],0),ruleEnabled=input('','checkbox',{checked:true}),timezone=input(480,'number',{min:-720,max:840,step:15});
let ruleId=0;
async function loadReminders(){
 const allRules=[],allNotices=[];for(let offset=0;offset<32;offset+=8){const d=await command('screen.reminders.get',{offset});allRules.push(...d.rules);allNotices.push(...d.notices);if(!offset){timezone.value=d.timezone;defaultWake.value=d.wake;}}
 rules.replaceChildren(...allRules.map(r=>h('div',{class:'row'},h('span',{class:'grow'},r.title+' · '+t(['screen.once','screen.daily','screen.weekly'][r.kind])),button('screen.edit',()=>{ruleId=r.id;ruleEnabled.checked=r.enabled;kind.value=r.kind;remTitle.value=r.title;remText.value=r.text;at.value=UI.hhmm(r.minute);wake.value=r.wake;if(r.epoch){const d=new Date((r.epoch+Number(timezone.value)*60)*1000);when.value=d.toISOString().slice(0,16);}week.setMask(r.days);}),button('common.delete',async()=>{await command('screen.reminders.delete',{id:r.id});await loadReminders();}))));
 notices.replaceChildren(...allNotices.filter(r=>r.unread).map(r=>h('div',{class:'row'},h('span',{class:'grow'},r.title+' · '+r.text),button('screen.read',async()=>{await command('screen.reminders.ack',{id:r.id});await loadReminders();}))));
}
Object.entries({screenReminderKind:kind,screenReminderWhen:when,screenReminderAt:at,screenReminderTitle:remTitle,screenReminderText:remText,screenReminderWake:wake,screenTimezone:timezone,screenDefaultWake:defaultWake,screenRuleEnabled:ruleEnabled}).forEach(([id,el])=>el.id=id);
const reminder=section('screen.reminders',button('screen.load',loadReminders),rules,h('details',{class:'screen-technical'},h('summary',{i18n:'screen.advanced'}),fieldRow('screen.timezone',timezone),fieldRow('screen.wake',defaultWake),button('screen.save_timezone',()=>command('screen.reminders.configure',{timezone:Number(timezone.value),wake:Number(defaultWake.value)}))),fieldRow('screen.kind',kind),fieldRow('screen.enabled',ruleEnabled),fieldRow('screen.when',when),fieldRow('screen.at',at),week,fieldRow('screen.title',remTitle),fieldRow('screen.text',remText),fieldRow('screen.wake',wake),h('div',{class:'row'},button('common.save',async()=>{
 const local=new Date(when.value+'Z').getTime()/1000,days=week.mask();
 await command('screen.reminders.set',{id:ruleId||Math.floor(Date.now()/1000)%0x7fffffff||1,kind:Number(kind.value),epoch:Number(kind.value)===0?Math.floor(local-Number(timezone.value)*60):0,minute:UI.toMinutes(at.value),days,wake:Number(wake.value),enabled:ruleEnabled.checked,title:remTitle.value,text:remText.value});ruleId=0;await loadReminders();
}),button('screen.push',async()=>{await command('screen.reminders.push',{title:remTitle.value,text:remText.value,wake:Number(wake.value)===255?0:Number(wake.value)});await loadReminders();})),notices);
const provider=select([['openmeteo','screen.openmeteo'],['qweather','screen.qweather'],['seniverse','screen.seniverse'],['openweather','screen.openweather']],'openmeteo'),weatherEnabled=input('','checkbox'),host=input('','text',{placeholder:'abc.qweatherapi.com'}),key=input('','password',{autoComplete:'new-password',maxLength:256}),clearKey=input('','checkbox'),lat=input(0,'number',{min:-90,max:90,step:.0001}),lon=input(0,'number',{min:-180,max:180,step:.0001}),place=input(''),interval=input(900,'number',{min:300,max:86400,step:1}),weatherState=h('p',{class:'help',id:'screenWeatherState'});
const hostRow=fieldRow('screen.host',host),keyRow=fieldRow('screen.key',key),clearKeyRow=fieldRow('screen.clear_key',clearKey);
function weatherProviderFields(){const free=provider.value==='openmeteo';hostRow.hidden=provider.value!=='qweather';keyRow.hidden=clearKeyRow.hidden=free;host.disabled=hostRow.hidden;key.disabled=clearKey.disabled=free;}
provider.addEventListener('change',weatherProviderFields);weatherProviderFields();
const verifyTls=input('','checkbox',{id:'screenWeatherVerifyTls'});
async function loadWeather(){const r=await command('screen.weather.get'),c=r.config||{};provider.value=c.provider||'openmeteo';weatherEnabled.checked=!!c.enabled;verifyTls.checked=c.verify_tls===true;host.value=c.host||'';key.value='';key.placeholder=c.key_set?t('screen.key_saved'):'';clearKey.checked=false;lat.value=c.latitude??0;lon.value=c.longitude??0;place.value=c.label||'';interval.value=c.interval||900;weatherProviderFields();weatherState.textContent=[r.provider,r.location,r.text,r.temperature==null?'':r.temperature+' °C',r.error].filter(Boolean).join(' · ');await loadWeatherPerformance();}
Object.entries({screenWeatherProvider:provider,screenWeatherEnabled:weatherEnabled,screenWeatherHost:host,screenWeatherKey:key,screenWeatherClear:clearKey,screenWeatherLat:lat,screenWeatherLon:lon,screenWeatherPlace:place,screenWeatherInterval:interval}).forEach(([id,el])=>el.id=id);

const previewMode=h('select',{id:'screenSensePreviewMode'},...['sun','partly','cloud','rain','storm','snow','night','fog'].map((kind,i)=>h('option',{value:String(i+1)},t('screen.sense_'+kind))));
const previewState=h('p',{class:'help',id:'screenSensePreviewState',role:'status'});
const previewDiag=h('pre',{class:'help',id:'screenSensePreviewDiag',style:'white-space:pre-wrap;overflow-wrap:anywhere'});
let previewBusy=false,previewTimer=0,previewLast=null;
function renderSensePreview(r){
 const banks=['off','header','directory','ready','failed'];
 const pct=r.hits+r.misses?Math.round(r.hits*100/(r.hits+r.misses)):0;
 const fps=previewLast&&previewLast.session===r.session&&r.draw_calls>=previewLast.draw_calls&&Date.now()>previewLast.at
  ?((r.draw_calls-previewLast.draw_calls)*1000/(Date.now()-previewLast.at)).toFixed(1):'—';
 previewState.textContent=r.mode&&r.remaining_ms?t('screen.sense_running',{seconds:Math.ceil(r.remaining_ms/1000)}):t('screen.sense_idle');
 previewDiag.textContent=t('screen.sense_diag',{bank:banks[r.bank_state]||'?',entries:r.entries,used:r.cache_bytes,capacity:r.cache_capacity,hits:r.hits,misses:r.misses,pct,errors:r.errors,tracks:r.tracks,fps});
 previewLast={session:r.session,draw_calls:r.draw_calls,at:Date.now()};
}
async function sensePreviewRequest(op,params={}){
 const first=await command('screen.sense.preview.'+op,params);let r=first;
 const deadline=Date.now()+6500;
 while(r.state==='pending'&&Date.now()<deadline){
  await new Promise(resolve=>setTimeout(resolve,120));
  r=await command('screen.sense.preview.receipt.get');
  if(r.request!==first.request||r.session!==first.session)throw Error(t('screen.sense_receipt_changed'));
 }
 if(!r.supported||r.state!=='complete'||r.code!==0)throw Error(t('screen.sense_not_confirmed')+' · '+(r.state||'unknown'));
 return r;
}
async function runSensePreview(op){
 if(previewBusy)return;previewBusy=true;clearTimeout(previewTimer);
 previewStart.disabled=previewStop.disabled=previewRead.disabled=true;
 try{
  let r=await sensePreviewRequest('get');
  if(op==='start'||op==='stop')r=await sensePreviewRequest(op,op==='start'?{mode:Number(previewMode.value)}:{});
  renderSensePreview(r);
  if(r.mode&&r.remaining_ms)previewTimer=setTimeout(()=>{if(!document.hidden&&!UI.identityChanged)runSensePreview('get').catch(()=>{});},2000);
 }catch(e){previewState.textContent=e.message;throw e;}
 finally{previewBusy=false;previewStart.disabled=previewStop.disabled=previewRead.disabled=false;}
}
const previewStart=button('screen.sense_start',()=>runSensePreview('start'),{id:'screenSensePreviewStart'});
const previewStop=button('screen.sense_stop',()=>runSensePreview('stop'),{id:'screenSensePreviewStop'});
const previewRead=button('screen.sense_read',()=>runSensePreview('get'),{id:'screenSensePreviewRead'});
const previewPanel=h('div',{class:'stack',id:'screenSensePreviewPanel'},h('h3',{},t('screen.sense_preview')),h('p',{class:'help'},t('screen.sense_hint')),fieldRow('screen.sense_type',previewMode),h('div',{class:'row'},previewStart,previewStop,previewRead),previewState,previewDiag);

const sensePackFile=input('','file',{id:'screenSensePackFile',accept:'.pack,application/octet-stream'});
const sensePackState=h('p',{class:'help',id:'screenSensePackState',role:'status'});
const sensePackInfo=h('p',{class:'help',id:'screenSensePackInfo'});
const sensePackProgress=h('progress',{id:'screenSensePackProgress',max:100,value:0,hidden:true});
let sensePackBusy=false,sensePackLastStatus=null,sensePackNeedsRefresh=true;
const sensePause=ms=>new Promise(resolve=>setTimeout(resolve,ms));
function renderSensePack(){
 sensePackFile.disabled=sensePackBusy;
 const resume=!!sensePackLastStatus?.active&&[6,7].includes(sensePackLastStatus.resource_state);
 const key=resume?'screen.sense_pack_resume':'screen.sense_pack_install';
 sensePackInstall.setAttribute('i18n',key);sensePackInstall.textContent=t(key);
 sensePackInstall.disabled=sensePackBusy||sensePackNeedsRefresh||!sensePackLastStatus?.supported||
  (!resume&&sensePackLastStatus.resource_state!==0);
 sensePackRead.disabled=sensePackBusy;
}
async function waitSenseReceipt(first,timeout=25000){
 let r=first;
 if(!r?.request||!r?.session)throw Error(t('screen.sense_receipt_changed'));
 const until=Date.now()+timeout;
 while(r.state==='pending'&&Date.now()<until){
  await sensePause(120);r=await command('screen.sense.receipt.get');
  if(r.request!==first.request||r.session!==first.session)throw Error(t('screen.sense_receipt_changed'));
 }
 if(r.request!==first.request||r.session!==first.session)throw Error(t('screen.sense_receipt_changed'));
 if(r.state!=='complete'||r.code!==0)throw Error(t('screen.sense_not_confirmed')+' · '+(r.state||'unknown'));
 return r;
}
async function sensePackCommand(op,params={}){
 const first=await command('screen.sense.'+op,params);
 return waitSenseReceipt(first);
}
async function sensePackStatus(){
 const first=await command('screen.sense.get');
 return first.state==='pending'?waitSenseReceipt(first):first;
}
function renderSensePackStatus(r){
 sensePackLastStatus=r;sensePackNeedsRefresh=false;
 const states=['idle','ready','occupied','io','timeout','invalid','transfer','scan'];
 sensePackState.textContent=t('screen.sense_pack_status',{state:states[r.resource_state]||'unknown',
  received:r.received||0,total:r.total||0,scanned:r.scanned||0});
 renderSensePack();
}
async function refreshSensePack(){
 const r=await sensePackStatus();
 if(!r.supported)throw Error(t('screen.sense_pack_unsupported'));
 renderSensePackStatus(r);return r;
}
function sameSenseTransfer(r,meta,session){
 if(!r?.supported||!r.available||!r.session||(session!==undefined&&r.session!==session)||r.total!==meta.size||r.crc!==meta.crc32||!Number.isInteger(r.received)||r.received<16||r.received>meta.size)throw Error(t('screen.sense_pack_identity'));
 return r.received;
}
async function freshSenseStatus(){
 /* First settle/read the current request, then issue a new screen.sense.get.
  * receipt.get is passive and must never be used as a request by itself. */
 const prior=await sensePackStatus();
 if(!prior.available||prior.state!=='complete'||prior.code!==0)throw Error(t('screen.sense_not_confirmed'));
 await sensePause(650);
 const r=await sensePackStatus();
 if(!r.available||r.state!=='complete'||r.code!==0||r.session!==prior.session||r.request===prior.request)throw Error(t('screen.sense_not_confirmed'));
 return r;
}
async function installSensePack(){
 if(sensePackBusy)return;
 const file=sensePackFile.files?.[0];if(!file)throw Error(t('screen.sense_pack_choose'));
 const bytes=new Uint8Array(await file.arrayBuffer()),meta=window.SensePack?.validate(bytes);
 if(!meta)throw Error(t('screen.sense_pack_unsupported'));
 sensePackInfo.textContent=t('screen.sense_pack_valid',{entries:meta.entries,size:meta.size,crc:meta.crc32.toString(16).padStart(8,'0')});
 const resume=!!sensePackLastStatus?.active;
 const actionKey=resume?'screen.sense_pack_resume':'screen.sense_pack_install';
 if(!await UI.confirm({title:t(actionKey),body:t(resume?'screen.sense_pack_resume_confirm':'screen.sense_pack_install_confirm'),ok:t(actionKey)}))return;
 sensePackBusy=true;sensePackProgress.hidden=false;sensePackProgress.max=100;sensePackProgress.value=0;renderSensePack();
 try{
  let status=await sensePackStatus();
  if(!status.supported)throw Error(t('screen.sense_pack_unsupported'));
  renderSensePackStatus(status);
  if(resume){status=await freshSenseStatus();if(!status.active||![6,7].includes(status.resource_state))throw Error(t('screen.sense_pack_identity'));sameSenseTransfer(status,meta);}
  else{
   if(status.active)throw Error(t('screen.sense_pack_busy'));
   if(status.resource_state!==0)throw Error(t('screen.sense_pack_occupied'));
   sensePackState.textContent=t('screen.sense_pack_scanning');sensePackProgress.value=0;
   status=await sensePackCommand('begin',{header:b64(bytes.subarray(0,16)),crc32:meta.crc32});
  }
  const session=status.session;sameSenseTransfer(status,meta,session);
  renderSensePackStatus(status);
  const scanUntil=Date.now()+320000;
  while(status.resource_state===7&&Date.now()<scanUntil){
   sensePackProgress.value=Math.min(15,Math.round((status.scanned||0)*15/0x100000));
   sensePackState.textContent=t('screen.sense_pack_scan_progress',{scanned:status.scanned||0,total:0x100000});
   await sensePause(650);status=await sensePackStatus();sameSenseTransfer(status,meta,session);renderSensePackStatus(status);
  }
  if(status.resource_state!==6)throw Error(status.resource_state===2?t('screen.sense_pack_occupied'):t('screen.sense_pack_scan_failed'));
  sensePackProgress.value=15;
  for(let offset=sameSenseTransfer(status,meta,session);offset<bytes.length;){
   const chunk=bytes.subarray(offset,Math.min(bytes.length,offset+512));
   const expected=offset+chunk.length;let receipt;
   try{receipt=await sensePackCommand('chunk',{offset,bytes:b64(chunk)});}catch(error){receipt=await freshSenseStatus();if(sameSenseTransfer(receipt,meta,session)!==expected||!receipt.active||receipt.resource_state!==6)throw error;}
   if(sameSenseTransfer(receipt,meta,session)!==expected||!receipt.active||receipt.resource_state!==6)throw Error(t('screen.sense_pack_receipt_mismatch'));
   offset=expected;
   sensePackProgress.value=15+Math.round((expected-16)*80/(bytes.length-16));
   sensePackState.textContent=t('screen.sense_pack_upload_progress',{loaded:expected,total:bytes.length});
  }
  let committed;try{committed=await sensePackCommand('commit');}catch{committed=await freshSenseStatus();}
  if(sameSenseTransfer(committed,meta,session)!==bytes.length||committed.resource_state!==1||committed.active)
   throw Error(t('screen.sense_pack_commit_failed'));
  renderSensePackStatus(committed);
  sensePackProgress.value=100;sensePackState.textContent=t('screen.sense_pack_done',{size:bytes.length,crc:meta.crc32.toString(16).padStart(8,'0')});
  sensePackFile.value='';
 }catch(error){
  sensePackNeedsRefresh=true;renderSensePack();
  sensePackState.textContent=t('screen.sense_pack_failed',{message:error.message||String(error)});
  throw error;
 }finally{sensePackBusy=false;renderSensePack();}
}
/* The installer owns its disabled state. Do not attach button()'s generic
 * listener: h() uses addEventListener, so assigning onclick would add a second
 * handler rather than replacing it. UI.run(null, ...) only handles feedback. */
const sensePackInstall=h('button',{type:'button',class:'btn',i18n:'screen.sense_pack_install',id:'screenSensePackInstall',disabled:true,onclick:async()=>{
 if(sensePackInstall.disabled||sensePackBusy)return;
 sensePackInstall.disabled=true;sensePackInstall.setAttribute('aria-busy','true');
 try{await run(null,installSensePack,null);}finally{renderSensePack();sensePackInstall.removeAttribute('aria-busy');}
}});
const sensePackRead=button('screen.sense_pack_read',async()=>{const r=await refreshSensePack();sensePackInfo.textContent=t('screen.sense_pack_read_ok',{session:r.session,request:r.request});},{id:'screenSensePackRead'});
const sensePackSection=section('screen.sense_assets',h('p',{class:'help',i18n:'screen.sense_pack_help'}),
 fieldRow('screen.sense_pack_file',sensePackFile),h('div',{class:'row'},sensePackInstall,sensePackRead),
 sensePackProgress,sensePackInfo,sensePackState);sensePackSection.id='screenSenseAssets';
const weatherPerfMode=select([[0,'screen.weather_perf_auto'],[1,'screen.weather_perf_manual']],0),
 weatherPerfComplexity=select([[0,'screen.weather_perf_high'],[1,'screen.weather_perf_balanced'],[2,'screen.weather_perf_light']],1),
 weatherPerfInterval=input(50,'range',{id:'screenWeatherPerfInterval',min:33,max:100,step:1}),
 weatherPerfIntervalValue=h('output',{id:'screenWeatherPerfIntervalValue'},'50 ms'),
 weatherPerfState=h('p',{class:'help',id:'screenWeatherPerfState',role:'status'});
const playSeconds=input(15,'number',{id:'sensePlaySeconds',min:1,max:255,step:1}),
 quietMinutes=input(5,'number',{id:'senseQuietMinutes',min:0,max:255,step:1}),
 cycleHelp=h('p',{class:'help'});
for(const control of [playSeconds,quietMinutes])control.addEventListener('input',()=>{weatherPerfDirty=true;});
let weatherPerfData=null,weatherPerfBusy=false,weatherPerfDirty=false,weatherPerfLoadPromise=null,weatherPerfGeneration=0;
function renderWeatherPerf(data,syncControls=!weatherPerfDirty){
 const refreshValues=!!data&&syncControls;if(data)weatherPerfData=data;
 const d=weatherPerfData||{supported:false,state:'unsupported',mode:0,complexity:1,interval_ms:50};
 playSeconds.disabled=quietMinutes.disabled=weatherPerfBusy||!d.cycle_supported;
 cycleHelp.textContent=t(d.cycle_supported?'screen.cycle_help':'screen.cycle_update');
 if(refreshValues){playSeconds.value=String(d.play_seconds??15);quietMinutes.value=String(d.quiet_minutes??5);weatherPerfMode.value=String(d.mode??0);weatherPerfComplexity.value=String(d.complexity??1);weatherPerfInterval.value=String(d.interval_ms??50);}
 weatherPerfIntervalValue.textContent=weatherPerfInterval.value+' ms';
 const supported=!!d.supported;
 weatherPerfMode.disabled=weatherPerfComplexity.disabled=weatherPerfBusy||!supported;
 weatherPerfInterval.disabled=weatherPerfBusy||!supported||Number(weatherPerfMode.value)===0;
 weatherPerfSave.disabled=weatherPerfBusy||!supported;
 const state=d.state||'idle';
 weatherPerfState.textContent=!supported?t('screen.weather_perf_unsupported'):
  weatherPerfDirty&&!weatherPerfBusy?t('screen.unsaved'):
  state==='complete'&&d.available&&d.applied===true?t('screen.weather_perf_status',{state:t('screen.weather_perf_complete'),interval:d.effective_interval_ms||d.interval_ms,fps:((d.actual_fps_x10||0)/10).toFixed(1),particles:d.active_particles||0,draws:d.draw_calls||0,max:d.draw_max_us||0}):
  t('screen.weather_perf_'+(state==='pending'?'pending':state==='timeout'?'timeout':state==='mcu_rejected'?'mcu_rejected':state==='queued'?'queued':(state==='syncing'||state==='complete')?'syncing':'idle'));
}
async function loadWeatherPerformance(){
 if(weatherPerfBusy)return weatherPerfData;
 if(weatherPerfLoadPromise)return weatherPerfLoadPromise;
 const generation=weatherPerfGeneration;
 weatherPerfLoadPromise=(async()=>{const d=await command('screen.weather.performance.get');if(generation===weatherPerfGeneration)renderWeatherPerf(d,!weatherPerfDirty);return d;})();
 try{return await weatherPerfLoadPromise;}finally{weatherPerfLoadPromise=null;}
}
async function saveWeatherPerformance(){
 if(weatherPerfBusy)return;
 const params={mode:Number(weatherPerfMode.value),complexity:Number(weatherPerfComplexity.value),interval_ms:Number(weatherPerfInterval.value)};
 if(!Number.isInteger(params.mode)||params.mode<0||params.mode>1||!Number.isInteger(params.complexity)||params.complexity<0||params.complexity>2||!Number.isInteger(params.interval_ms)||params.interval_ms<33||params.interval_ms>100)throw Error(t('screen.invalid'));
 if(weatherPerfData?.cycle_supported){
  params.play_seconds=Number(playSeconds.value);params.quiet_minutes=Number(quietMinutes.value);
  if(!quietMinutes.value||!Number.isInteger(params.play_seconds)||params.play_seconds<1||params.play_seconds>255||!Number.isInteger(params.quiet_minutes)||params.quiet_minutes<0||params.quiet_minutes>255)throw Error(t('screen.invalid'));
 }
 weatherPerfGeneration++; // Ignore any telemetry read that began before this save.
 weatherPerfBusy=true;renderWeatherPerf();weatherPerfState.textContent=t('screen.weather_perf_pending');
 try{
  await command('screen.weather.performance.set',params);
  const deadline=Date.now()+8000;
  while(Date.now()<deadline){
   const d=await command('screen.weather.performance.get');renderWeatherPerf(d,false);
   if(d.available&&d.applied===true&&d.state==='complete'&&d.mode===params.mode&&d.complexity===params.complexity&&d.interval_ms===params.interval_ms&&(!params.play_seconds||(d.cycle_supported&&d.play_seconds===params.play_seconds&&d.quiet_minutes===params.quiet_minutes))){
    weatherPerfDirty=false;renderWeatherPerf(d,true);return;
   }
   if(d.state==='mcu_rejected')throw Error(t('screen.weather_perf_'+d.state));
   await new Promise(resolve=>setTimeout(resolve,250));
  }
  throw Error(t('screen.weather_perf_timeout'));
 }finally{weatherPerfBusy=false;renderWeatherPerf();}
}
weatherPerfMode.addEventListener('change',()=>{weatherPerfDirty=true;weatherPerfInterval.disabled=weatherPerfBusy||!weatherPerfData?.supported||Number(weatherPerfMode.value)===0;});
weatherPerfComplexity.addEventListener('change',()=>{weatherPerfDirty=true;});
weatherPerfInterval.addEventListener('input',()=>{weatherPerfDirty=true;weatherPerfIntervalValue.textContent=weatherPerfInterval.value+' ms';});
weatherPerfMode.id='screenWeatherPerfMode';weatherPerfComplexity.id='screenWeatherPerfComplexity';
const weatherPerfSave=button('screen.weather_perf_save',saveWeatherPerformance,{id:'screenWeatherPerfSave',disabled:true});
const weatherPerfSection=section('screen.weather_performance',h('p',{class:'help',i18n:'screen.weather_perf_help'}),fieldRow('screen.weather_perf_mode',weatherPerfMode),fieldRow('screen.weather_perf_complexity',weatherPerfComplexity),fieldRow('screen.weather_perf_interval',h('div',{class:'stack'},weatherPerfInterval,weatherPerfIntervalValue)),fieldRow('screen.cycle_play',playSeconds),fieldRow('screen.cycle_quiet',quietMinutes),cycleHelp,weatherPerfSave,weatherPerfState);
weatherPerfSection.open=true;I18N.onChange(()=>renderWeatherPerf());
window.setInterval(()=>{if(!weatherPerfBusy&&document.visibilityState!=='hidden')loadWeatherPerformance().catch(()=>{});},3000);
const weather=section('screen.weather',button('screen.load',loadWeather),fieldRow('screen.enabled',weatherEnabled),fieldRow('screen.provider',provider),hostRow,keyRow,clearKeyRow,fieldRow('screen.latitude',lat),fieldRow('screen.longitude',lon),fieldRow('screen.location',place),fieldRow('screen.interval',interval),fieldRow('screen.verify_tls',verifyTls),h('div',{class:'row'},button('common.save',async()=>{const free=provider.value==='openmeteo',c={enabled:weatherEnabled.checked,provider:provider.value,latitude:Number(lat.value),longitude:Number(lon.value),label:place.value,interval:Number(interval.value),verify_tls:verifyTls.checked,clear_key:free||clearKey.checked};if(provider.value==='qweather')c.host=host.value;if(!free&&key.value)c.key=key.value;await command('screen.weather.set',c);await loadWeather();}),button('screen.refresh',async()=>{await command('screen.weather.refresh');await loadWeather();})),weatherState,weatherPerfSection,previewPanel,h('p',{class:'help'},h('a',{href:'https://open-meteo.com/',target:'_blank',rel:'noopener'},'Open-Meteo · CC BY 4.0'),' · ',h('a',{href:'https://www.qweather.com/',target:'_blank',rel:'noopener'},'QWeather'),' · ',h('a',{href:'https://www.seniverse.com/',target:'_blank',rel:'noopener'},'Seniverse'),' · ',h('a',{href:'https://openweathermap.org/',target:'_blank',rel:'noopener'},'OpenWeather')));
const file=input('','file',{accept:'.bin',id:'screenFirmwareFile'}),otaState=h('p',{class:'help',id:'screenOtaState',role:'status'});
const otaProgress=h('progress',{max:100,value:0,id:'screenOtaProgress','aria-label':t('fw.g3_screen')});
const uploadHash=h('p',{class:'help',id:'screenUploadHash'});
let firmwareBusy=false,firmwareMessage=false;
function firmwareButtons(){uploadFirmware.disabled=file.disabled=firmwareBusy;}
async function installFirmware(load,{title=t('fw.g3_screen'),body=t('screen.online_confirm'),guard=()=>true,report=()=>{}}={}){
 if(firmwareBusy||UI.identityChanged)return false;
 firmwareBusy=true;firmwareButtons();
 const update=(message,progress=null)=>{
  otaState.textContent=message;report(message);
  if(progress===null)otaProgress.removeAttribute('value');else otaProgress.value=progress;
 };
 try{
  if(!await UI.confirm({title,body,ok:t('fw.upload')}))return false;
  if(!guard()||UI.identityChanged)return false;
  firmwareMessage=true;uploadHash.textContent='';update(t('screen.firmware_uploading'));

  const current=(await command('status.get')).screen||{},before=current.recovery||{};
  // Stock MCU firmware may not report a version before first UART OTA.
  // The recovery capability, rather than an SV.* version string, selects
  // the first-install path (matching tools/daikin_g3_migrate).
  const factory=!before.available&&!current.extension_supported;
  if(!before.available&&!factory)throw Error(t('screen.recovery_unavailable'));
  console.info('[screen OTA] selected installation path',{
   mode:factory?'factory-bootstrap':'stage',
   mcu_version:current.mcu_version||'',
   extension_supported:!!current.extension_supported,
   recovery_available:!!before.available
  });
  const {bytes,sha256}=await load();
  if(!guard()||UI.identityChanged)throw Error(t('screen.changed'));
  update(t('screen.firmware_uploading'));
  const response=await deviceFetch('/api/v1/screen/ota/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream','X-IotCloud-Target':'BRY88BBA15G-screen'},body:bytes});
  const reply=await DeviceAuth.decodeResponse(response),image=reply.data;
  if(!response.ok||reply.code!=='ok')throw Error([reply.code,reply.message].filter(Boolean).join(' · ')||'HTTP '+response.status);
  if(!/^[a-f0-9]{64}$/.test(image?.sha256)||!/^[a-f0-9]{32}$/.test(image?.md5)||(sha256&&image.sha256!==sha256))throw Error(t('screen.invalid'));
  uploadHash.textContent=image.sha256;
  await command('screen.update.start',factory?{mode:'factory-bootstrap',sha256:image.sha256}:{mode:'stage'});
  update(t('screen.online_installing'));
  const until=Date.now()+600000;let installing=factory;
  while(Date.now()<until){
   const r=await command('screen.update.get'),s=r.ota,recovery=r.recovery||{};
   if(!s||s.sha256!==image.sha256)throw Error(t('screen.changed'));
   if(['failed','timeout','cancelled','upload_failed','read_error','write_error','install_failed'].includes(s.state))throw Error([s.state,s.error].filter(Boolean).join(' · '));
   if(!installing&&s.state==='staged_verified'){await command('screen.update.install',{sha256:image.sha256});installing=true;}
   if(!installing&&Number.isFinite(s.sent)&&Number.isFinite(s.size)&&s.size>0){
    const percent=Math.max(0,Math.min(99,Math.floor(s.sent*100/s.size)));
    update(t('fw.g3_mcu_transfer',{p:percent}),percent);
   }else update(t('screen.online_installing'));
   if(installing&&recovery.available&&recovery.session!==before.session&&recovery.image_md5===image.md5){
    if(recovery.mode==='fault_recovery')throw Error(t('screen.recovery_fault_recovery'));
    if(s.state==='installed'&&recovery.mode==='normal'){update(t('screen.firmware_installed'),100);return true;}
   }
   await pause(1000);
  }throw Error(t('screen.online_timeout'));
 }catch(error){update(t('screen.firmware_failed')+' · '+error.message,0);throw error;}
 finally{firmwareBusy=false;firmwareButtons();}
}
let recoveryBusy=false,recoveryData=null;
const recoveryState=h('p',{class:'help',id:'screenRecoveryState',role:'status'});
function renderRecovery(r){
 if(r)recoveryData=r;const d=recoveryData||{},mode=d.available?d.mode:'unavailable';
 recoveryResume.disabled=recoveryHold.disabled=recoveryBusy||!['window','held'].includes(mode)||!!lastStatus?.ota?.active;
 recoveryState.textContent=t('screen.recovery_'+(['normal','window','held','fault_recovery'].includes(mode)?mode:'unavailable'),{seconds:Math.ceil((d.window_ms||0)/1000)});
}
async function recoveryAction(action){
 if(recoveryBusy)return;recoveryBusy=true;renderRecovery();
 try{const r=await command('screen.recovery.get');renderRecovery(r);if(!r.available||!['window','held'].includes(r.mode))throw Error(t('screen.recovery_unavailable'));
  const receipt=await command('screen.recovery.'+action),until=Date.now()+22000;
  while(Date.now()<until){const s=await command('screen.recovery.get');renderRecovery(s);
   if(s.session!==receipt.session||s.request!==receipt.request)throw Error(t('screen.recovery_changed'));
   if(['timeout','mcu_rejected','invalid_response'].includes(s.state))throw Error(t('screen.recovery_failed'));
   if(s.state==='complete'&&s.result===0&&s.mode===(action==='resume'?'normal':'held'))return;
   await pause(150);
  }throw Error(t('screen.recovery_failed'));
 }finally{recoveryBusy=false;renderRecovery();}
}
function recoveryButton(action,id,key){return button(key,null,{id,disabled:true,onclick:async e=>{await run(e.currentTarget,()=>recoveryAction(action));renderRecovery();}});}
const recoveryResume=recoveryButton('resume','screenRecoveryResume','screen.recovery_resume'),recoveryHold=recoveryButton('hold','screenRecoveryHold','screen.recovery_hold');
let startupData=null,startupDirty=false,startupBusy=false;
const startupAuto=input('','checkbox',{id:'screenStartupAuto',disabled:true}),startupState=h('p',{class:'help',id:'screenStartupState',role:'status'});
function renderStartup(data){
 if(data&&typeof data.auto_resume==='boolean')startupData=data;
 startupAuto.disabled=startupBusy||!startupData;
 startupSave.disabled=startupBusy||!startupData||!startupDirty;
 if(!startupDirty&&startupData)startupAuto.checked=startupData.auto_resume;
 if(startupData&&!startupDirty)startupState.textContent=t('screen.startup_'+(startupData.auto_resume?'fast':'full'));
}
startupAuto.onchange=()=>{startupDirty=true;startupState.textContent='';renderStartup();};
async function loadStartup(){renderStartup(await command('screen.startup.get'));}
async function saveStartup(){
 if(startupBusy||!startupDirty||!startupData)return;
 const auto_resume=startupAuto.checked;startupBusy=true;renderStartup();
 try{await command('screen.startup.set',{auto_resume});const saved=await command('screen.startup.get');
  if(saved.auto_resume!==auto_resume)throw Error(t('screen.startup_failed'));
  startupDirty=false;renderStartup(saved);
 }finally{startupBusy=false;renderStartup();}
}
const startupSave=button('common.save',null,{id:'screenStartupSave',disabled:true,onclick:async e=>{await run(e.currentTarget,saveStartup);renderStartup();}});
const recoverySection=section('screen.recovery',button('screen.refresh',async()=>{renderRecovery(await command('screen.recovery.get'));await loadStartup();}),fieldRow('screen.startup_auto',startupAuto),startupSave,startupState,h('div',{class:'row'},recoveryResume,recoveryHold),recoveryState);
// Same flat file/form/actions/progress structure as the ESP32 local installer.
const uploadFirmware=h('button',{class:'btn primary',type:'submit',id:'screenFirmwareInstall'},h('span',{i18n:'fw.upload'}));
const otaForm=h('form',{class:'stack',id:'screenFirmwareForm'},
 h('label',{class:'field'},h('span',{i18n:'fw.g3_mcu_file'}),file),
 h('p',{class:'help',i18n:'fw.g3_mcu_hint'}),
 h('div',{class:'form-actions'},uploadFirmware));
otaForm.addEventListener('submit',e=>{
 e.preventDefault();
 if(firmwareBusy||UI.identityChanged)return;
 const f=file.files?.[0];if(!f||f.size!==421888){UI.toast(t('screen.invalid'),true);return;}
 run(uploadFirmware,()=>installFirmware(async()=>({bytes:f})));
});
const ota=h('div',{class:'stack',id:'screenOta'},
 h('div',{style:'margin-top:16px'},otaForm),
 h('div',{class:'stack',style:'margin-top:20px'},otaProgress,otaState,uploadHash));
const fontFile=input('','file',{accept:'.iotfnt',id:'screenFontFile'}),fontProgress=h('progress',{max:1,value:0,id:'screenFontProgress',hidden:true}),fontState=h('p',{class:'help',id:'screenFontState',role:'status'});
async function fontOperation(action,params={}){
 const receipt=await command('screen.font.'+action,params),until=Date.now()+22000;
 while(Date.now()<until){const state=await command('screen.font.get');if(state.request!==receipt.request)throw Error(t('screen.changed'));
  if(state.state==='complete'&&state.code===0)return state;if(['timeout','mcu_rejected'].includes(state.state))throw Error(t('screen.font_failed'));await pause(120);}
 throw Error(t('screen.font_failed'));
}
async function uploadFont(f=fontFile.files?.[0]){
 if(!f||f.size<32||f.size>0x1fe000||!(lastStatus?.capabilities&16384))throw Error(t('screen.invalid'));
 if(appearanceBusy)return;
 const data=new Uint8Array(await f.arrayBuffer()),v=new DataView(data.buffer);
 if(txt(data,0,8)!=='IOTFNT02'||v.getUint32(8,true)!==data.length||crc(data.slice(32))!==v.getUint32(12,true)||crc(data.slice(0,28))!==v.getUint32(28,true))throw Error(t('screen.invalid'));
 appearanceBusy=true;fontUpload.disabled=true;fontProgress.hidden=false;fontProgress.max=data.length;let started=false;
 try{await fontOperation('begin',{header:b64(data.slice(0,32))});started=true;const until=Date.now()+315000;
  while(true){const r=await command('screen.font.get');if(r.state==='complete'&&r.active&&r.resource_state===6)break;if(['timeout','mcu_rejected'].includes(r.state)||(r.state==='complete'&&!r.active)||Date.now()>until)throw Error(t('screen.font_failed'));await pause(250);}
  for(let offset=0;offset<data.length;offset+=512){await fontOperation('chunk',{offset,bytes:b64(data.slice(offset,offset+512))});fontProgress.value=Math.min(offset+512,data.length);}
  const r=await fontOperation('commit');started=false;if(r.crc!==crc(data))throw Error(t('screen.font_failed'));fontState.textContent=t('screen.font_ready');
 }catch(e){if(started)try{await fontOperation('cancel');}catch{}throw e;}
 finally{appearanceBusy=false;fontUpload.disabled=!(lastStatus?.capabilities&16384);fontProgress.hidden=true;renderAppearance();}
}
const fontUpload=button('screen.font_upload',uploadFont,{id:'screenFontUpload',disabled:true});
const fontSection=section('screen.font',fontFile,fontUpload,fontProgress,fontState);fontSection.open=true;
// Diagnostic trace is paged over the existing negotiated UART extension.
let diagBusy=false,diagReport=null,diagWaiting=false;
const diagMode=select([['current','screen.diag_current'],['next','screen.diag_next'],['page','screen.diag_page']],'current'),
 diagPage=input(1,'number',{id:'screenDiagPage',min:1,max:8,step:1}),
 diagInfo=h('p',{class:'help',id:'screenDiagInfo',role:'status'}),diagBody=h('tbody',{id:'screenDiagRows'});
diagMode.id='screenDiagMode';diagPage.hidden=true;diagMode.onchange=()=>diagPage.hidden=diagMode.value!=='page';
const diagTable=h('table',{},h('thead',{},h('tr',{},...['screen.diag_kind','screen.diag_area','screen.diag_at','screen.diag_duration','screen.diag_gap'].map(key=>h('th',{i18n:key})))),diagBody);
function renderDiag(r){
 diagWaiting=false;
 diagInfo.textContent=t('screen.diag_summary',{period:(r.frame_period_us/1000).toFixed(2),fps:r.frame_period_us?(1e6/r.frame_period_us).toFixed(1):'—',count:r.flush_count,flush:(r.flush_total_us/1000).toFixed(2),elapsed:(r.elapsed_us/1000).toFixed(2),rounds:r.monitor_count,render:r.monitor_total_ms});
 diagBody.replaceChildren();let end=0;
 for(const v of r.records){const gap=v.kind===1?Math.max(0,v.at_us-end):null;if(v.kind===1)end=v.at_us+v.duration_us;
  diagBody.append(h('tr',{},...[(v.kind===1?'flush':'monitor')+(v.last?' *':''),v.kind===1?v.area.join(', '):v.pixels+' px',(v.at_us/1000).toFixed(3),(v.duration_us/1000).toFixed(3),gap===null?'—':(gap/1000).toFixed(3)].map(value=>h('td',{},value))));
 }
 diagExport.disabled=false;
}
async function diagRequest(action,params={}){
 const receipt=await command(action,params),until=Date.now()+6500;
 while(Date.now()<until){
  const r=await command('screen.diagnostics.get');
  if(r.timeout)throw Error(t('screen.diag_timeout'));
  if(r.available&&!r.pending&&r.reply_request===receipt.request){
   if(r.status)throw Error(t('screen.diag_unavailable'));return r;
  }
  await new Promise(resolve=>setTimeout(resolve,200));
 }
 throw Error(t('screen.diag_timeout'));
}
async function loadDiag(){
 let r=await diagRequest('screen.diagnostics.read');
 if(r.waiting){diagWaiting=true;diagInfo.textContent=t('screen.diag_wait');return;}
 const until=Date.now()+5000;
 while(r.active&&Date.now()<until){await new Promise(resolve=>setTimeout(resolve,200));r=await diagRequest('screen.diagnostics.read');}
 if(r.active)throw Error(t('screen.diag_timeout'));
 const records=[],generation=r.generation;
 for(let offset=0;offset<r.stored;offset+=8){
  const page=await diagRequest('screen.diagnostics.read',{offset,limit:8});
  if(page.generation!==generation)throw Error(t('screen.diag_changed'));
  records.push(...page.records);
 }
 diagReport={...r,records,scan_source:'lcd_frame_end_irq'};renderDiag(diagReport);
}
async function diagRun(action){
 if(diagBusy)return;diagBusy=true;diagStart.disabled=diagRead.disabled=true;
 try{await action();}finally{diagBusy=false;diagStart.disabled=diagRead.disabled=!(lastStatus?.capabilities&524288);}
}
const diagStart=quietButton('screen.diag_capture',()=>diagRun(async()=>{
 const mode=diagMode.value,params={mode};if(mode==='page')params.page=Number(diagPage.value);
 diagReport=null;diagWaiting=false;diagBody.replaceChildren();diagInfo.textContent='';diagExport.disabled=true;
 await diagRequest('screen.diagnostics.start',params);
 if(mode==='next'){diagWaiting=true;diagInfo.textContent=t('screen.diag_wait');return;}
 await new Promise(resolve=>setTimeout(resolve,250));await loadDiag();
}),{id:'screenDiagStart',disabled:true}),
 diagRead=quietButton('screen.diag_read',()=>diagRun(loadDiag),{id:'screenDiagRead',disabled:true}),
 diagExport=quietButton('screen.diag_export',()=>{
 const url=URL.createObjectURL(new Blob([JSON.stringify(diagReport,null,2)],{type:'application/json'})),link=h('a',{href:url,download:'bry88-screen-diagnostics.json'});link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
 },{id:'screenDiagExport',disabled:true});
I18N.onChange(()=>{if(diagWaiting)diagInfo.textContent=t('screen.diag_wait');else if(diagReport)renderDiag(diagReport);});
const diagnosticSection=section('screen.diag_title',h('div',{class:'row'},diagMode,diagPage,diagStart,diagRead,diagExport),diagInfo,h('p',{class:'help',i18n:'screen.diag_source'}),h('div',{style:'overflow:auto'},diagTable));
// G3 ESP32 runtime diagnostics; separate from the screen MCU frame-timing trace.
const runtimeLogInfo=h('p',{class:'help',id:'screenRuntimeLogInfo',role:'status'},'可查看最近事件，或下载完整诊断日志。');
const runtimeLogRows=h('pre',{id:'screenRuntimeLogRows',style:'white-space:pre-wrap;max-height:260px;overflow:auto'});
async function readRuntimeLog(){
 const data=await command('screen.log.get');
 runtimeLogRows.textContent=JSON.stringify(data,null,2);
 runtimeLogInfo.textContent='已读取最近诊断事件；完整日志请使用下载功能。';
}
async function downloadRuntimeLog(){
 if(!window.DeviceSession?.fetch)throw Error('当前会话不支持直接下载，请在设备本地 WebUI 打开。');
 const response=await window.DeviceSession.fetch('/api/v1/diagnostics/logs/download');
 if(!response.ok)throw Error('日志下载失败：HTTP '+response.status);
 const blob=await response.blob(),url=URL.createObjectURL(blob),link=h('a',{href:url,download:'g3-diagnostics.jsonl'});
 document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 runtimeLogInfo.textContent='日志文件已生成。';
}
const runtimeLogSection=h('details',{class:'card stack'},h('summary',{},h('b',{},'G3 运行日志')),h('p',{class:'help'},'记录 ESP32 启动、UART 通信、传感器失联及 MCU OTA 异常。'),h('div',{class:'row'},h('button',{type:'button',class:'btn',id:'screenRuntimeLogRead',onclick:e=>run(e.currentTarget,readRuntimeLog)},'读取日志'),h('button',{type:'button',class:'btn',id:'screenRuntimeLogDownload',onclick:e=>run(e.currentTarget,downloadRuntimeLog)},'下载日志')),runtimeLogInfo,runtimeLogRows);
runtimeLogSection.id='screenRuntimeLog';
const mediaState=h('p',{class:'help',id:'screenPushState',role:'status'}),mediaProgress=h('progress',{max:1,value:0,hidden:true,id:'screenPushProgress'});
const pushTitle=input('','text',{id:'screenPushTitle',maxLength:64}),pushText=h('textarea',{id:'screenPushText',maxLength:512}),pushFile=input('','file',{id:'screenPushFile',accept:'image/png,image/jpeg,image/webp'});
const pushWidth=input(320,'number',{id:'screenPushWidth',min:1,max:480}),pushHeight=input(240,'number',{id:'screenPushHeight',min:1,max:854}),pushMode=select([['timed','screen.push_timed'],['confirm','screen.push_confirm']],'timed'),pushSeconds=input(10,'number',{id:'screenPushSeconds',min:1,max:3600}),pushWake=input('','checkbox',{id:'screenPushWake',checked:true});
pushMode.id='screenPushMode';
const pushUrl=input('','url',{id:'screenPushUrl',placeholder:'http://camera/image.jpg'}),pushUser=input('','text',{id:'screenPushUser',autocomplete:'off'}),pushPassword=input('','password',{id:'screenPushPassword',autocomplete:'new-password'}),pushFps=input(1,'number',{id:'screenPushFps',min:1,max:10}),pushTls=input('','checkbox',{id:'screenPushTls',checked:true});
const pushSource=h('details',{id:'screenPushSource'},h('summary',{i18n:'screen.push_source'}),h('p',{class:'help',i18n:'screen.push_source_help'}),fieldRow('screen.push_source_url',pushUrl),fieldRow('screen.camera_user',pushUser),fieldRow('screen.push_source_password',pushPassword),fieldRow('screen.camera_fps',pushFps),fieldRow('screen.camera_tls',pushTls));
const pushView=select(Array.from({length:5},(_,i)=>[i,i?'screen.push_view_'+i:'screen.push_view_0']),0);pushView.id='screenPushView';
const pushId=input('','number',{id:'screenPushId',min:1,max:4294967295,placeholder:'1…4294967295'});
const pushQueue=select([],0);pushQueue.id='screenPushQueue';
const pushClear=input('','checkbox',{id:'screenPushClear'});
const pushTtl=input('','number',{id:'screenPushTtl',min:0,max:86400,placeholder:'0…86400',disabled:true}),pushOverflow=select([['reject','screen.push_overflow_reject'],['drop_newest','screen.push_overflow_drop_newest'],['drop_oldest','screen.push_overflow_drop_oldest']],'reject');pushOverflow.id='screenPushOverflow';pushOverflow.disabled=true;
let pushPolicySupported=false;
pushQueue.addEventListener('change',()=>{if(pushQueue.value)pushId.value=pushQueue.value;});
async function mediaOperation(action,params={}){
 const receipt=await command(action,params),until=Date.now()+10000;
 if(!receipt.request)throw Error(t('screen.media_unconfirmed'));
 while(Date.now()<until){const state=await command('screen.media.get'),request=state.request||{};
  if(request.sequence!==receipt.request)throw Error(t('screen.changed'));
  if(request.state==='complete'&&request.result===0)return state;
  if(['rejected','uncertain'].includes(request.state))throw Error(t('screen.media_failed',{code:request.result}));
  await pause(100);
 }throw Error(t('screen.media_unconfirmed'));
}
async function preparePushImage(file,w,h){
 if(!file||file.size>5*1024*1024||!num(w)||!num(h)||w<1||w>480||h<1||h>854)throw Error(t('screen.invalid'));
 const source=await createImageBitmap(file);
 try{
  const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;const context=canvas.getContext('2d');context.fillStyle='#000';context.fillRect(0,0,w,h);
  const scale=Math.min(w/source.width,h/source.height);context.drawImage(source,(w-source.width*scale)/2,(h-source.height*scale)/2,source.width*scale,source.height*scale);
  for(const quality of [.85,.7,.55,.4,.25]){const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',quality));if(blob&&blob.size<=131072)return new Uint8Array(await blob.arrayBuffer());}
  throw Error(t('screen.media_too_large'));
 }finally{source.close();}
}
async function sendPush(update=false){
 const entered=pushId.value.trim(),id=entered?Number(entered):(crypto.getRandomValues(new Uint32Array(1))[0]||1),file=pushFile.files?.[0],url=pushUrl.value.trim(),w=Number(pushWidth.value),h=Number(pushHeight.value),duration=Number(pushSeconds.value)*1000;
 if(!num(id)||id<1||id>4294967295||(update&&!entered)||(pushClear.checked&&(file||url)))throw Error(t('screen.invalid'));
 if(encoder.encode(pushTitle.value).length>64||encoder.encode(pushText.value).length>512||(!update&&!file&&!url&&!pushTitle.value&&!pushText.value)||(file&&url)||(url&&(!num(w)||!num(h)||w<1||w>480||h<1||h>854||!num(Number(pushFps.value))||Number(pushFps.value)<1||Number(pushFps.value)>10))||!num(duration)||duration<1000||duration>3600000)throw Error(t('screen.invalid'));
 let imageId=0;
 try{
  if(file){const bytes=await preparePushImage(file,w,h);imageId=update?(crypto.getRandomValues(new Uint32Array(1))[0]||1):id;mediaProgress.hidden=false;mediaProgress.max=bytes.length;
   await mediaOperation('screen.media.begin',{id:imageId,total:bytes.length,crc32:crc(bytes),width:w,height:h});
   for(let offset=0;offset<bytes.length;offset+=512){await mediaOperation('screen.media.chunk',{id:imageId,offset,bytes:b64(bytes.slice(offset,offset+512))});mediaProgress.value=Math.min(offset+512,bytes.length);}
   await mediaOperation('screen.media.commit',{id:imageId});
  }
  if(pushTtl.value!==''&&(!num(Number(pushTtl.value))||Number(pushTtl.value)<0||Number(pushTtl.value)>86400))throw Error(t('screen.invalid'));
  const params={id,title:pushTitle.value,text:pushText.value,mode:pushMode.value,duration_ms:duration,wake:pushWake.checked};
  if(pushPolicySupported){if(pushTtl.value!=='')params.ttl_ms=Number(pushTtl.value)*1000;if(!update)params.overflow=pushOverflow.value;}
  if(imageId||!update&&!url||pushClear.checked)params.image_id=imageId;
  if(url)Object.assign(params,{url,username:pushUser.value,...(pushPassword.value||!update?{password:pushPassword.value}:{}),width:w,height:h,fps:Number(pushFps.value),verify_tls:pushTls.checked});
  const state=await mediaOperation(update?'screen.push.update':'screen.push.send',params);
  pushPassword.value='';pushId.value=String(update?id:(state.last_push_id||id));pushClear.checked=false;await refreshPush();
 }catch(error){if(imageId)try{await mediaOperation('screen.media.cancel',{id:imageId});}catch{}throw error;}
 finally{mediaProgress.hidden=true;}
}
async function refreshPush(){
 const state=await command('screen.push.get');pushView.value=state.view_index||0;
 const selected=pushId.value;
 pushQueue.replaceChildren(h('option',{value:'',i18n:'screen.push_choose'}),...(state.queue||[]).map(m=>h('option',{value:m.id},m.id+' · '+t('screen.push_state_'+m.state))));
 pushQueue.value=selected;
 document.querySelector('#screenPushUpdate').disabled=state.update_supported!==true;
 pushPolicySupported=state.policy_supported===true;pushTtl.disabled=pushOverflow.disabled=!pushPolicySupported;
 mediaState.textContent=t('screen.push_capacity',{count:state.queued||0,total:state.queue_capacity||0,images:state.image_capacity||0})+' · '+(state.messages||[]).map(m=>m.id+' · '+t('screen.push_state_'+m.state)).join(' / ');
}
const pushSection=section('screen.external_push',h('p',{class:'help',i18n:'screen.push_help'}),
 fieldRow('screen.push_id',pushId),fieldRow('screen.push_queue',pushQueue),h('p',{class:'help',i18n:'screen.push_update_help'}),
 fieldRow('screen.title',pushTitle),fieldRow('screen.text',pushText),fieldRow('screen.push_file',pushFile),pushSource,
 fieldRow('screen.push_clear_media',pushClear),
 h('div',{class:'row'},fieldRow('screen.media_width',pushWidth),fieldRow('screen.media_height',pushHeight)),
 fieldRow('screen.push_mode',pushMode),fieldRow('screen.push_seconds',pushSeconds),fieldRow('screen.push_wake',pushWake),
 fieldRow('screen.push_ttl',pushTtl),h('p',{class:'help',i18n:'screen.push_ttl_help'}),fieldRow('screen.push_overflow',pushOverflow),
 h('div',{class:'row'},button('screen.push',()=>sendPush(false),{id:'screenPushSend'}),
 button('screen.push_update',()=>sendPush(true),{id:'screenPushUpdate',disabled:true}),
 button('screen.media_refresh',refreshPush,{id:'screenPushRefresh'}),
 button('screen.push_dismiss',async()=>{const id=Number(pushId.value);if(!num(id)||id<1||id>4294967295)throw Error(t('screen.invalid'));await mediaOperation('screen.push.dismiss',{id});await refreshPush();},{id:'screenPushDismiss'})),
 fieldRow('screen.push_view',pushView),button('screen.push_show',async()=>{await mediaOperation('screen.push.select',{index:Number(pushView.value)});await refreshPush();},{id:'screenPushShow'}),mediaProgress,mediaState);pushSection.id='screenExternalPush';
const albumPriority=select([['high','screen.album_priority_high'],['low','screen.album_priority_low']],'high');albumPriority.id='screenAlbumPriority';
const albumBrightness=input(30,'range',{id:'screenAlbumBrightness',min:1,max:100,step:1}),albumBrightnessValue=h('output',{id:'screenAlbumBrightnessValue'},'30%');
const albumExternal=input(0,'number',{id:'screenAlbumExternalMinutes',min:0,max:1440,step:1}),albumBattery=input(5,'number',{id:'screenAlbumBatteryMinutes',min:0,max:1440,step:1});
const albumExitSingle=input('','checkbox',{id:'screenAlbumExitSingle',checked:false}),albumExitDouble=input('','checkbox',{id:'screenAlbumExitDouble',checked:true}),albumExitManual=input('','checkbox',{id:'screenAlbumExitManual',checked:true});
const albumTransition=select([
 ['none','screen.album_transition_none'],['fade','screen.album_transition_fade'],
 ['slide_left','screen.album_transition_slide_left'],['slide_up','screen.album_transition_slide_up'],
 ['wipe_left','screen.album_transition_wipe_left'],['wipe_down','screen.album_transition_wipe_down'],
 ['blinds','screen.album_transition_blinds'],['checkerboard','screen.album_transition_checkerboard'],
 ['center_out','screen.album_transition_center_out'],['edge_in','screen.album_transition_edge_in'],
 ['zoom_fade','screen.album_transition_zoom_fade'],['random','screen.album_transition_random']
],'fade');albumTransition.id='screenAlbumTransition';
const albumDuration=input(300,'range',{id:'screenAlbumDuration',min:100,max:1500,step:50}),albumDurationValue=h('output',{id:'screenAlbumDurationValue'},'300 ms');
const albumState=h('p',{class:'help',id:'screenAlbumState',role:'status'});let albumData=null,albumDirty=false,albumBusy=false;
const albumControls=[albumPriority,albumBrightness,albumExternal,albumBattery,albumExitSingle,albumExitDouble,albumExitManual,albumTransition,albumDuration];
function albumValues(){const p={priority:albumPriority.value,brightness:Number(albumBrightness.value),external_minutes:Number(albumExternal.value),battery_minutes:Number(albumBattery.value),exit_single:albumExitSingle.checked,exit_double:albumExitDouble.checked,exit_manual:albumExitManual.checked};if(albumData?.album_transition_supported===true){p.transition=albumTransition.value;p.duration_ms=Number(albumDuration.value);}return p;}
function albumFill(p){albumPriority.value=p.priority;albumBrightness.value=p.brightness;albumBrightnessValue.textContent=p.brightness+'%';albumExternal.value=p.external_minutes;albumBattery.value=p.battery_minutes;albumExitSingle.checked=p.exit_single;albumExitDouble.checked=p.exit_double;albumExitManual.checked=p.exit_manual;albumTransition.value=p.transition||'fade';albumDuration.value=p.duration_ms||300;albumDurationValue.textContent=albumDuration.value+' ms';}
function albumMatches(actual,expected){return !!actual&&actual.priority===expected.priority&&actual.brightness===expected.brightness&&actual.external_minutes===expected.external_minutes&&actual.battery_minutes===expected.battery_minutes&&actual.exit_single===expected.exit_single&&actual.exit_double===expected.exit_double&&actual.exit_manual===expected.exit_manual&&(!('transition'in expected)||(actual.transition===expected.transition&&actual.duration_ms===expected.duration_ms));}
function renderAlbum(){albumBrightnessValue.textContent=albumBrightness.value+'%';albumDurationValue.textContent=albumDuration.value+' ms';albumControls.forEach(el=>el.disabled=albumBusy);const transitionEnabled=albumData?.album_transition_supported===true;albumTransition.disabled=albumBusy||!transitionEnabled;albumDuration.disabled=albumBusy||!transitionEnabled;document.querySelector('#screenAlbumLoad').disabled=albumBusy;document.querySelector('#screenAlbumSave').disabled=albumBusy||!albumDirty||albumData?.dedicated_album_supported!==true;}
function markAlbumDirty(){albumDirty=true;renderAlbum();}
albumControls.forEach(el=>el.addEventListener(el===albumBrightness||el===albumDuration?'input':'change',()=>{if(el===albumBrightness)albumBrightnessValue.textContent=albumBrightness.value+'%';if(el===albumDuration)albumDurationValue.textContent=albumDuration.value+' ms';markAlbumDirty();}));
async function loadAlbumPolicy(){if(albumBusy)return;albumBusy=true;renderAlbum();albumState.textContent=t('screen.album_loading');try{const d=await command('screen.album.mode.get');if(!d.album_settings)throw Error(t('screen.album_unavailable'));albumData=d;albumFill(d.album_settings);albumDirty=false;albumState.textContent=d.dedicated_album_supported?(d.album_settings_applied?t('screen.album_confirmed'):t('screen.album_syncing')):t('screen.album_waiting');}catch(error){albumState.textContent=String(error?.message||error);}finally{albumBusy=false;renderAlbum();}}
async function saveAlbumPolicy(){if(albumBusy||!albumDirty)return;const params=albumValues();if(!['high','low'].includes(params.priority)||!num(params.brightness)||params.brightness<1||params.brightness>100||!num(params.external_minutes)||params.external_minutes<0||params.external_minutes>1440||!num(params.battery_minutes)||params.battery_minutes<0||params.battery_minutes>1440||(params.transition!==undefined&&!['none','fade','slide_left','slide_up','wipe_left','wipe_down','blinds','checkerboard','center_out','edge_in','zoom_fade','random'].includes(params.transition))||(params.duration_ms!==undefined&&(!num(params.duration_ms)||params.duration_ms<100||params.duration_ms>1500)))throw Error(t('screen.invalid'));albumBusy=true;renderAlbum();albumState.textContent=t('screen.album_saving');try{await mediaOperation('screen.album.mode.policy',params);const until=Date.now()+8000;while(Date.now()<until){const d=await command('screen.album.mode.get');albumData=d;if(d.album_settings_applied&&albumMatches(d.album_mode,params)){albumFill(d.album_settings);albumDirty=false;albumState.textContent=t('screen.album_confirmed');return;}await pause(200);}throw Error(t('screen.album_unconfirmed'));}catch(error){albumState.textContent=String(error?.message||error);throw error;}finally{albumBusy=false;renderAlbum();}}
const albumSection=section('screen.album_settings',h('p',{class:'help',i18n:'screen.album_help'}),fieldRow('screen.album_priority',albumPriority),h('div',{class:'stack'},fieldRow('screen.album_brightness',albumBrightness),albumBrightnessValue),h('div',{class:'row'},fieldRow('screen.album_external_minutes',albumExternal),fieldRow('screen.album_battery_minutes',albumBattery)),fieldRow('screen.album_transition',albumTransition),h('div',{class:'stack'},fieldRow('screen.album_duration',albumDuration),albumDurationValue),h('p',{class:'help',i18n:'screen.album_transition_help'}),fieldRow('screen.album_exit_single',albumExitSingle),fieldRow('screen.album_exit_double',albumExitDouble),fieldRow('screen.album_exit_manual',albumExitManual),h('div',{class:'row'},button('screen.album_reload',loadAlbumPolicy,{id:'screenAlbumLoad'}),button('screen.album_save',saveAlbumPolicy,{id:'screenAlbumSave',disabled:true})),albumState);albumSection.id='screenAlbumSettings';
const cameraUrl=input('','url',{id:'screenCameraUrl',placeholder:'http://camera/mjpeg?width={width}&height={height}'}),cameraUser=input('','text',{id:'screenCameraUser',autocomplete:'off'}),cameraPassword=input('','password',{id:'screenCameraPassword',autocomplete:'new-password'}),cameraWidth=input(320,'number',{id:'screenCameraWidth',min:1,max:480}),cameraHeight=input(240,'number',{id:'screenCameraHeight',min:1,max:854}),cameraFps=input(1,'number',{id:'screenCameraFps',min:1,max:10}),cameraTls=input('','checkbox',{id:'screenCameraTls',checked:true}),cameraState=h('p',{class:'help',id:'screenCameraState',role:'status'});
async function cameraRefresh(load=false){const d=await command('screen.stream.get');if(load){cameraUrl.value=d.url||'';cameraUser.value=d.username||'';cameraPassword.value='';cameraWidth.value=d.width;cameraHeight.value=d.height;cameraFps.value=d.fps;cameraTls.checked=d.verify_tls;}
 cameraState.textContent=t('screen.camera_status',{state:t('screen.camera_'+d.state),frames:d.frames||0,width:d.actual_width||0,height:d.actual_height||0,fps:((d.actual_millifps||0)/1000).toFixed(1),error:d.error||0});}
async function editCameraLayout(){
 if(!scene)await loadLayout();
 const cameras=scene.items.filter(it=>it.type===8);
 const item=cameras.find(it=>it.page===remotePageData?.current)||cameras.find(it=>it.page===page)||cameras[0];
 if(!item)throw Error(t('screen.camera_add_page'));
 page=item.page;selected=item;editing=true;draw();showScreenTab('layout');
 grid.querySelector(`[data-component="${item.id}"]`)?.focus();
}
function addCameraPage(){
 if(!scene||scene.pages.length>=8||!(lastStatus?.capabilities&8388608))throw Error(t('screen.media_upgrade'));
 change(()=>{page=scene.pages.length;scene.pages.push({id:Math.max(...scene.pages.map(p=>p.id))+1,enabled:true,title:t('screen.type.image')});const item={id:Math.max(0,...scene.items.map(i=>i.id))+1,page,type:8,binding:6,x:0,y:0,w:4,h:6,source:0,title:t('screen.type.image'),unit:'',hide_title:1,image_source:0,image_fit:0};scene.items.push(item);selected=item;editing=true;});showScreenTab('layout');
}
const cameraSection=section('screen.camera',h('p',{class:'help',i18n:'screen.camera_help'}),h('p',{class:'help',i18n:'screen.camera_layout_help'}),fieldRow('screen.camera_url',cameraUrl),fieldRow('screen.camera_user',cameraUser),fieldRow('screen.camera_password',cameraPassword),h('div',{class:'row'},fieldRow('screen.media_width',cameraWidth),fieldRow('screen.media_height',cameraHeight),fieldRow('screen.camera_fps',cameraFps)),fieldRow('screen.camera_tls',cameraTls),h('div',{class:'row'},button('screen.load',()=>cameraRefresh(true),{id:'screenCameraLoad'}),button('common.save',async()=>{const params={url:cameraUrl.value,username:cameraUser.value,width:Number(cameraWidth.value),height:Number(cameraHeight.value),fps:Number(cameraFps.value),verify_tls:cameraTls.checked,enabled:true};if(cameraPassword.value)params.password=cameraPassword.value;await mediaOperation('screen.stream.set',params);cameraPassword.value='';await cameraRefresh();},{id:'screenCameraSave'}),button('screen.camera_start',async()=>{await mediaOperation('screen.stream.start');await cameraRefresh();},{id:'screenCameraStart'}),button('screen.camera_stop',async()=>{await mediaOperation('screen.stream.stop');await cameraRefresh();},{id:'screenCameraStop'}),button('screen.refresh',()=>cameraRefresh(),{id:'screenCameraRefresh'}),button('screen.edit_layout',editCameraLayout,{id:'screenCameraEditLayout'}),button('screen.camera_add_page',addCameraPage,{id:'screenCameraAddPage'})),cameraState);cameraSection.id='screenCamera';
const linkMode=select([['fixed','screen.link_fixed'],['auto','screen.link_auto']],'fixed'),linkRate=select([115200,230400,460800,921600].map(n=>[n,'screen.rate_'+n]),115200),linkMaximum=select([115200,230400,460800,921600].map(n=>[n,'screen.rate_'+n]),921600),linkApply=input('','checkbox',{id:'screenLinkApply'}),linkState=h('p',{class:'help',id:'screenLinkState',role:'status'});
linkMode.id='screenLinkMode';linkRate.id='screenLinkRate';linkMaximum.id='screenLinkMaximum';
async function linkRefresh(load=false){const d=await command('screen.link.get');if(load){linkMode.value=d.mode;linkRate.value=d.rate;linkMaximum.value=d.max_rate;}linkState.textContent=t('screen.link_status',{rate:d.actual_rate,state:d.state,errors:d.crc_errors,fallbacks:d.fallbacks});}
const linkSection=section('screen.link',h('p',{class:'help',i18n:'screen.link_help'}),fieldRow('screen.link_mode',linkMode),fieldRow('screen.link_rate',linkRate),fieldRow('screen.link_maximum',linkMaximum),fieldRow('screen.link_apply',linkApply),h('div',{class:'row'},button('screen.load',()=>linkRefresh(true),{id:'screenLinkLoad'}),button('common.save',async()=>{await command('screen.link.set',{mode:linkMode.value,rate:Number(linkRate.value),max_rate:Number(linkMaximum.value),apply_now:linkApply.checked});await linkRefresh();},{id:'screenLinkSave'})),linkState);linkSection.id='screenLink';
layout.id='screenLayout';reminder.id='screenReminders';weather.id='screenWeather';ota.id='screenOta';
const tabBar=h('div',{class:'screen-tabs',role:'tablist','aria-label':t('screen.title_main')}),tabPanels=h('div',{class:'screen-tab-panels'});
const screenTabs={layout:[layout],appearance:[appearanceSection],display:[remotePageSection,languageSection,brightness,displayPolicy],album:[albumSection],services:[pushSection,cameraSection,weather,reminder,calibrationSection],resources:[recoverySection,fontSection,sensePackSection],advanced:[linkSection,moduleControl],diagnostics:[diagnosticSection]};
function showScreenTab(key,focus=false){
 for(const [k]of Object.entries(screenTabs)){const active=k===key,button=document.querySelector('#screenTab_'+k),panel=document.querySelector('#screenPanel_'+k);button.setAttribute('aria-selected',String(active));button.tabIndex=active?0:-1;panel.hidden=!active;if(active&&focus)button.focus();}
 // Load the persisted sleep policy automatically when its tab is opened.
 // Never replace an in-progress user edit with a background refresh.
 if(key==='display'&&!policyDirty)loadPolicy().catch(error=>{policyState.textContent=String(error?.message||error);});
 if(key==='album'&&!albumDirty)loadAlbumPolicy();
}
for(const [key,sections]of Object.entries(screenTabs)){
 const panel=h('section',{class:'stack',id:'screenPanel_'+key,role:'tabpanel','aria-labelledby':'screenTab_'+key,hidden:key!=='layout'},...sections);
 tabPanels.append(panel);sections[0].open=true;
 const b=h('button',{type:'button',class:'btn',id:'screenTab_'+key,role:'tab','aria-controls':panel.id,'aria-selected':String(key==='layout'),tabIndex:key==='layout'?0:-1,i18n:'screen.tab_'+key});
 b.onclick=()=>showScreenTab(key);b.onkeydown=e=>{const keys=Object.keys(screenTabs),i=keys.indexOf(key);if(['ArrowLeft','ArrowRight','Home','End'].includes(e.key)){e.preventDefault();showScreenTab(keys[e.key==='Home'?0:e.key==='End'?keys.length-1:(i+(e.key==='ArrowRight'?1:keys.length-1))%keys.length],true);}};tabBar.append(b);
}
root.append(h('h2',{i18n:'screen.title_main'}),tabBar,tabPanels);

/* Custom G3 catalog: browser fetches a bounded manifest and immutable assets.
 * No credentials are sent to the catalog host. Never invoke unsigned OTA. */
const g3AssetLimits={esp32:0x1e0000+192,mcu:421888,sense:0x100000,font:0x1fe000};
function g3ManifestUrl(base,channel){
 const u=new URL(base);
 if(!['https:','http:'].includes(u.protocol)||u.username||u.password||u.search||u.hash||!['stable','beta','dev'].includes(channel))throw Error('Invalid OTA source URL / channel');
 if(!u.pathname.endsWith('.json'))u.pathname=u.pathname.replace(/\/+$/,'')+'/g3/'+channel+'/manifest.json';
 return u;
}
function g3Manifest(value,url,channel){
 if(!value||value.schema!==1||value.model!=='BRY88BBA15G'||value.channel!==channel||!Number.isSafeInteger(value.build)||value.build<1||
    !value.components||typeof value.components!=='object'||Array.isArray(value.components))throw Error('Invalid G3 manifest identity');
 const components={};
 for(const [kind,a] of Object.entries(value.components)){
  if(!Object.hasOwn(g3AssetLimits,kind)||!a||typeof a.version!=='string'||!/^[A-Za-z0-9._+-]{1,64}$/.test(a.version)||
     !Number.isSafeInteger(a.size)||a.size<32||a.size>g3AssetLimits[kind]||(kind==='mcu'&&a.size!==421888)||
     typeof a.sha256!=='string'||!/^[a-f0-9]{64}$/.test(a.sha256)||
     typeof a.url!=='string'||!/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(a.url)||a.url.split('/').some(p=>p==='.'||p==='..')||
     (kind==='esp32'&&!['signed','raw'].includes(a.format))||
     (kind==='esp32'&&a.format==='signed'&&!a.url.endsWith('.signed')))throw Error('Invalid component: '+kind);
  components[kind]={version:a.version,size:a.size,sha256:a.sha256,url:new URL(a.url,url).href,format:a.format||''};
 }
 if(!Object.keys(components).length)throw Error('Empty G3 manifest');
 return {build:value.build,components,changelog:Array.isArray(value.changelog)?value.changelog.filter(s=>typeof s==='string').slice(0,20).map(s=>s.slice(0,300)):[]};
}
async function g3Read(url,max,onProgress){
 const controller=new AbortController();let timer,expired=false,reader,finished=false;
 const arm=()=>{clearTimeout(timer);timer=setTimeout(()=>{expired=true;controller.abort();},30000);};
 arm();
 try{
  const response=await fetch(url,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:controller.signal});
  if(!response.ok)throw Error('HTTP '+response.status);
  if(!response.body?.getReader)throw Error('Streaming fetch unavailable');
  arm();reader=response.body.getReader();const chunks=[];let size=0;
  while(true){
   const {done,value}=await reader.read();
   if(expired)throw Error('OTA download stalled: no data for 30 seconds');
   if(done){finished=true;break;}
   if(!value.length)continue;
   size+=value.length;if(size>max)throw Error('Response too large');
   chunks.push(value);arm();onProgress?.(size,max);
  }
  const out=new Uint8Array(size);let at=0;for(const chunk of chunks){out.set(chunk,at);at+=chunk.length;}return out;
 }catch(error){
  if(expired)throw Error('OTA download stalled: no data for 30 seconds');
  throw error;
 }finally{
  clearTimeout(timer);
  if(reader&&!finished){try{Promise.resolve(reader.cancel()).catch(()=>{});}catch{}}
 }
}

/* Native Web Crypto is unavailable on a device's plain HTTP LAN WebUI.
 * SHA-256 fallback covers that context; the ESP still authenticates signatures. */
async function g3Sha256(bytes){
 if(globalThis.crypto?.subtle)return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
 const K=[0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
 const H=new Uint32Array([0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19]);
 const padded=new Uint8Array(Math.ceil((bytes.length+9)/64)*64);padded.set(bytes);padded[bytes.length]=128;
 const view=new DataView(padded.buffer);view.setUint32(padded.length-4,bytes.length*8,false);
 const w=new Uint32Array(64),rr=(x,n)=>(x>>>n)|(x<<(32-n));
 for(let off=0;off<padded.length;off+=64){
  for(let i=0;i<16;i++)w[i]=view.getUint32(off+i*4,false);
  for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];w[i]=(w[i-16]+(rr(x,7)^rr(x,18)^(x>>>3))+w[i-7]+(rr(y,17)^rr(y,19)^(y>>>10)))>>>0;}
  let [a,b,c,d,e,f,g,h]=H;
  for(let i=0;i<64;i++){const t1=(h+(rr(e,6)^rr(e,11)^rr(e,25))+((e&f)^(~e&g))+K[i]+w[i])>>>0,t2=((rr(a,2)^rr(a,13)^rr(a,22))+((a&b)^(a&c)^(b&c)))>>>0;h=g;g=f;f=e;e=(d+t1)>>>0;d=c;c=b;b=a;a=(t1+t2)>>>0;}
  const v=[a,b,c,d,e,f,g,h];for(let i=0;i<8;i++)H[i]=(H[i]+v[i])>>>0;
 }
 return Array.from(H,x=>x.toString(16).padStart(8,'0')).join('');
}
async function g3VerifiedAsset(a,onProgress){
 const bytes=await g3Read(a.url,a.size,onProgress);
 if(bytes.length!==a.size||await g3Sha256(bytes)!==a.sha256)throw Error('Asset size or SHA256 mismatch');
 return bytes;
}
function customUpdatePanel(){
 const zh=()=>I18N.lang!=='en',tr=(en,cn)=>zh()?cn:en;
 const officialBase='https://phicomm-io.github.io',senseBase='https://doa2011.github.io/g3-ota/';
 const preset=h('select',{id:'g3UpdateSource'},h('option',{value:'official'},tr('Official screen resources','官方屏幕资源')),h('option',{value:'sense'},tr('Sense HD / G3 OTA Pages','Sense HD / G3 OTA Pages')),h('option',{value:'custom'},tr('Custom source','自定义升级源')));
 const source=input(senseBase,'url',{id:'g3CustomOtaSource',placeholder:'https://example.com/',maxLength:400});
 const channel=h('select',{id:'g3CustomOtaChannel'},...['stable','beta','dev'].map(v=>h('option',{value:v},v)));channel.value='dev';
 let saved={preset:'sense',source:senseBase,channel:'dev'};
 try{saved={...saved,...JSON.parse(localStorage.getItem('g3.custom.ota')||'{}')};}catch{}
 preset.value=['official','sense','custom'].includes(saved.preset)?saved.preset:'sense';
 source.value=saved.source||senseBase;channel.value=['stable','beta','dev'].includes(saved.channel)?saved.channel:'dev';
 const sourceRow=h('label',{class:'field'},h('span',{},tr('Source URL','升级源地址')),source);
 const channelRow=h('label',{class:'field'},h('span',{},tr('Channel','升级通道')),channel);
 const state=h('p',{class:'help',id:'g3CustomOtaState',role:'status'}),rows=h('div',{class:'stack',id:'g3CustomOtaRows'});
 let current={},generation=0,busy=false;
 function syncPreset(){
  const mode=preset.value;
  sourceRow.hidden=mode==='official';source.readOnly=mode!=='custom';
  if(mode==='official')source.value=officialBase;
  if(mode==='sense'){source.value=senseBase;channel.value='dev';}
  channelRow.hidden=mode!=='custom';
 }
 function invalidate(){generation++;rows.replaceChildren();state.textContent='';}
 preset.onchange=()=>{syncPreset();invalidate();};
 source.oninput=channel.onchange=invalidate;syncPreset();
 const check=h('button',{class:'btn',type:'button',id:'g3CustomOtaCheck'},tr('Check source','检查升级源'));
 const panel=h('section',{class:'card stack',hidden:true,id:'g3CustomOta'},
  h('h2',{},tr('G3 update sources','G3 升级源')),
  h('label',{class:'field'},h('span',{},tr('Source','升级来源')),preset),sourceRow,channelRow,check,state,rows,
  h('p',{class:'help'},tr('Verify downloads here. Signed ESP32 updates can also be installed directly; screen MCU updates can also be installed directly.','在此校验并下载固件。签名 ESP32 支持直接安装，屏幕 MCU 也支持直接安装。')));
 function versionFor(kind){return kind==='esp32'?current.version:['mcu','firmware'].includes(kind)?(current.screen?.mcu_version||current.mcu_version||'').replace(/^iotcloud-screen-/,''):null;}
 function saveDownload(bytes,name){
  const url=URL.createObjectURL(new Blob([bytes],{type:'application/octet-stream'})),a=h('a',{href:url,download:name});
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 }
 async function officialAssets(){
  const catalogs=await Promise.allSettled(['index','candidates'].map(async kind=>{
   const u=new URL('/releases/'+kind+'.json',officialBase),bytes=await g3Read(u.href,32768);
   return JSON.parse(new TextDecoder().decode(bytes));
  }));
  const rank=v=>{const m=/^(\d+)\.(\d+)\.(\d+)(?:-rc(?:\.(\d+))?)?$/.exec(v);return m?[+m[1],+m[2],+m[3],v.includes('-rc')?0:1,+(m[4]||0)]:[];};
  const releases=catalogs.flatMap(r=>r.status==='fulfilled'?(r.value.releases||[]):[])
   .filter(r=>r.screen?.target==='BRY88BBA15G-screen'&&rank(r.version).length);
  releases.sort((a,b)=>{const x=rank(a.version),y=rank(b.version);for(let i=0;i<x.length;i++)if(x[i]!==y[i])return y[i]-x[i];return 0;});
  const release=releases[0],screen=release?.screen;if(!screen)throw Error(tr('No compatible official screen release is available','暂无兼容的官方屏幕固件发布'));
  const assets=[];
  for(const kind of ['firmware','font']){
   const a=screen[kind];if(!a)continue;
   if(!/^\/releases\/v\d+\.\d+\.\d+(?:-rc(?:\.\d+)?)?\/[A-Za-z0-9_.-]+$/.test(a.path)||
      !Number.isSafeInteger(a.size)||a.size<32||a.size>(kind==='firmware'?421888:0x1fe000)||
      typeof a.sha256!=='string'||!/^[a-f0-9]{64}$/.test(a.sha256))throw Error('Invalid official asset metadata');
   assets.push({kind,version:screen.version||release.version,size:a.size,sha256:a.sha256,url:new URL(a.path,officialBase).href});
  }
  if(!assets.length)throw Error(tr('The official catalog has no compatible assets','官方清单没有兼容资源'));
  return assets;
 }
 function renderAsset(asset,displayName){
  const {kind,version,size,sha256,url,format}=asset,generationAtRender=generation;
  const downloadProgress=(received,total)=>{if(generationAtRender===generation&&!UI.identityChanged)state.textContent=tr('Downloading: ','正在下载：')+Math.floor(received*100/total)+'% ('+received.toLocaleString()+' / '+total.toLocaleString()+' bytes)';};
  const installed=versionFor(kind),detail=h('p',{class:'help'},version+' · '+size.toLocaleString()+' bytes'+(installed?' · '+tr('installed ','当前 ')+installed:''));
  const hash=h('p',{class:'help',style:'overflow-wrap:anywhere'},'SHA256: '+sha256);
  const ext=({esp32:format==='signed'?'.signed':'.bin',mcu:'.bin',sense:'.pack',font:'.iotfnt',firmware:'.bin'}[kind]||'.bin');
  const filename=(kind==='firmware'?'screen-mcu-':kind==='font'?'screen-font-':kind+'-')+version+ext;
  const download=h('button',{class:'btn',type:'button'},tr('Verify & download','校验并下载'));
  download.onclick=()=>UI.run(download,async()=>{
   if(busy||generationAtRender!==generation||UI.identityChanged)return;
   busy=true;check.disabled=true;download.disabled=true;
   try{
    const bytes=await g3Read(url,size,downloadProgress);
    if(bytes.length!==size||await g3Sha256(bytes)!==sha256)throw Error(tr('Asset size or SHA256 mismatch','资源大小或 SHA256 校验失败'));
    if(generationAtRender!==generation||UI.identityChanged)return;
    saveDownload(bytes,filename);state.textContent=tr('Download verified.','下载校验完成。');
   }catch(error){if(generationAtRender===generation)state.textContent=error.message;throw error;}finally{busy=false;check.disabled=false;download.disabled=false;}
  });
  const controls=h('div',{class:'row'},download);
  if(kind==='esp32'&&format==='signed'&&installed!==version){
   const install=h('button',{class:'btn',type:'button','data-g3-install-esp32':version},tr('Install signed ESP32','安装签名 ESP32'));
   install.onclick=()=>UI.run(install,async()=>{
    if(busy||generationAtRender!==generation||UI.identityChanged||versionFor(kind)===version)return;
    if(!await UI.confirm({title:tr('Install signed ESP32','安装签名 ESP32'),body:version+' · '+tr('Keep power connected. Device signature validation is required.','保持供电，设备将强制验证签名。'),ok:tr('Install','安装')}))return;
    if(busy||generationAtRender!==generation||UI.identityChanged||versionFor(kind)===version)return;
    busy=true;check.disabled=true;download.disabled=true;
    try{
     const bytes=await g3Read(url,size,downloadProgress);
     if(bytes.length!==size||await g3Sha256(bytes)!==sha256)throw Error(tr('Asset size or SHA256 mismatch','资源大小或 SHA256 校验失败'));
     if(generationAtRender!==generation||UI.identityChanged||versionFor(kind)===version)return;
     const r=await deviceFetch('/api/v1/ota/upload',{method:'POST',headers:{'Content-Type':'application/octet-stream'},body:bytes});
     if(r.status!==202){let detail='';try{const reply=await DeviceAuth.decodeResponse(r);detail=[reply.code,reply.message].filter(Boolean).join(' · ');}catch{}throw Error('OTA HTTP '+r.status+(detail?' · '+detail:''));}
     state.textContent=tr('ESP32 accepted; reconnect after reboot.','ESP32 已接受升级，请重启后重新连接。');
    }catch(error){state.textContent=error.message;throw error;}finally{busy=false;check.disabled=false;download.disabled=false;}
   });controls.append(install);
  }
  if((kind==='mcu'||kind==='firmware')&&size===421888&&installed!==version){
   const install=h('button',{class:'btn',type:'button','data-g3-install-mcu':version},tr('Install MCU','安装 MCU'));
   install.onclick=()=>UI.run(install,async()=>{
    if(busy||firmwareBusy||generationAtRender!==generation||UI.identityChanged||versionFor(kind)===version)return;
    busy=true;check.disabled=true;download.disabled=true;
    const guard=()=>generationAtRender===generation&&!UI.identityChanged&&versionFor(kind)!==version;
    try{
     await installFirmware(async()=>{
      const bytes=await g3VerifiedAsset(asset,downloadProgress);
      if(!guard())throw Error(t('screen.changed'));
      return {bytes,sha256};
     },{title:tr('Install MCU','安装 MCU'),
        body:version+' · '+t('screen.online_confirm'),
        guard,report:message=>{if(generationAtRender===generation&&!UI.identityChanged)state.textContent=message;}});
    }catch(error){if(guard())state.textContent=otaState.textContent||error.message;throw error;}
    finally{busy=false;check.disabled=false;download.disabled=false;}
   });controls.append(install);
  }
  const label=displayName||({esp32:tr('ESP32 firmware','ESP32 固件'),mcu:tr('Screen MCU firmware','屏幕 MCU 固件'),sense:tr('Sense HD resources','Sense HD 资源'),font:tr('Font resource','字库资源'),firmware:tr('Screen MCU firmware','屏幕 MCU 固件')}[kind]||kind);
  rows.append(h('div',{class:'stack'},h('b',{},label),detail,hash,controls));
 }
 check.onclick=()=>UI.run(check,async()=>{
  const token=++generation;rows.replaceChildren();state.textContent=tr('Checking…','检查中…');
  const mode=preset.value;
  try{
   if(mode==='official'){
    const assets=await officialAssets();
    if(token!==generation||UI.identityChanged)return;
    state.textContent=tr('Official release ','官方发布版本 ')+(assets[0]?.version||'');
    for(const a of assets)renderAsset(a,a.kind==='firmware'?tr('Screen MCU firmware','屏幕 MCU 固件'):tr('Matching font resource','配套字库'));
   }else{
    const base=mode==='sense'?senseBase:source.value.trim(),channelValue=mode==='sense'?'dev':channel.value;
    const url=g3ManifestUrl(base,channelValue);
    const manifest=g3Manifest(JSON.parse(new TextDecoder().decode(await g3Read(url.href,16384))),url,channelValue);
    if(token!==generation||UI.identityChanged)return;
    try{localStorage.setItem('g3.custom.ota',JSON.stringify({preset:mode,source:source.value.trim(),channel:channelValue}));}catch{}
    state.textContent=tr('Catalog build ','清单构建 ')+manifest.build;
    for(const [kind,a] of Object.entries(manifest.components))renderAsset({...a,kind},null);
    if(mode==='sense'&&!manifest.components.sense)rows.append(h('p',{class:'help'},tr('The current GitHub Pages dev catalog does not publish a Sense HD pack yet. Upload a local .pack in Resources.','当前 GitHub Pages 的 dev 清单尚未发布 Sense HD 资源包；可在“资源”页上传本地 .pack。')));
   }
  }catch(e){if(token===generation){state.textContent=tr('Check failed: ','检测失败：')+e.message;throw e;}}
 });
 return {el:panel,status(s){current=s;panel.hidden=s.hardware_model!=='BRY88BBA15G';}};
}
function screenRebootItem(){
 const status=h('p',{class:'help',role:'status'});
 const action=button('screen.reboot',async()=>{
  if(!await UI.confirm({title:t('screen.reboot'),body:t('screen.reboot_confirm'),ok:t('screen.reboot')}))return;
  // Use the MCU Guard restart request. PD12 is the AM1008L sensor enable,
  // not an MCU reset pin, so the module-power lease must never be used here.
  const receipt=await command('screen.recovery.restart');
  if(!receipt?.request)throw Error(t('screen.recovery_failed'));
  status.textContent=t('screen.reboot_sent');
 });
 return h('div',{class:'item'},h('div',{class:'grow'},h('b',{i18n:'screen.reboot'},t('screen.reboot')),h('span',{i18n:'screen.reboot_help'},t('screen.reboot_help'))),h('div',{class:'stack'},action,status));
}
window.ScreenUI={customUpdatePanel,localFirmwarePanel:()=>ota,runtimeLogPanel:()=>runtimeLogSection,screenRebootItem,customManifest:g3Manifest,customManifestUrl:g3ManifestUrl,customSha256:g3Sha256,status(s){root.hidden=s.hardware_model!=='BRY88BBA15G';if(root.hidden)return;deviceKey=s.device_id||s.id||deviceKey;const capsBefore=lastStatus?.capabilities;lastStatus=s.screen||{};previewPanel.hidden=!(lastStatus.capabilities&1073741824);sensePackSection.hidden=!(lastStatus.capabilities&1073741824);sensePackRead.disabled=!(lastStatus.capabilities&1073741824)||sensePackBusy;renderLayoutRecovery();if(!remotePageBusy)remotePageData=lastStatus.page;renderRemotePage();if(!diagBusy)diagStart.disabled=diagRead.disabled=!(lastStatus.capabilities&524288);pushSection.hidden=cameraSection.hidden=!(lastStatus.capabilities&4194304);albumSection.hidden=!(lastStatus.capabilities&4194304);const albumTab=document.querySelector("#screenTab_album");if(albumTab)albumTab.hidden=albumSection.hidden;linkSection.hidden=!(lastStatus.capabilities&16777216);pushSource.hidden=!(lastStatus.capabilities&33554432);addType.querySelector('option[value="8"]').disabled=!(lastStatus.capabilities&8388608);if(capsBefore!==lastStatus.capabilities){componentForm();renderAppearance();}fontUpload.disabled=appearanceBusy||!(lastStatus.capabilities&16384);if(appearanceSection.hidden===appearanceSupported())renderAppearance();moduleData=lastStatus.module;renderModule();renderCalibration(lastStatus.calibration);if(policyPending&&!policyDirty&&lastStatus.display?.applied_revision===policyPending){policyState.textContent=t('screen.policy_applied',{revision:policyPending});policyPending=0;}info.textContent=t(lastStatus.extension_supported?'screen.extension':'screen.factory')+' · '+t('screen.revisions',{saved:lastStatus.layout_revision||0,applied:lastStatus.mcu_layout_revision||0});if(!firmwareBusy&&!firmwareMessage){otaState.textContent='';otaProgress.value=0;}renderRecovery(lastStatus.recovery);renderStartup(lastStatus.startup);applyBrightnessData({settings:lastStatus.settings,request:lastStatus.settings_request,brightness:lastStatus.brightness});},load:loadLayout,enter:async()=>{if(!scene&&!loading)await loadLayout();},loadBrightness,loadPolicy,loadStartup,undo};
})();
