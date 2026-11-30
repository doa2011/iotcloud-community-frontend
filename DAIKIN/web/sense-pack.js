/* Browser-side validation for the first-install-only HTC Sense NOR package. */
(()=>{'use strict';
 const crc32=data=>{let c=0xffffffff;for(const b of data){c^=b;for(let i=0;i<8;i++)c=(c>>>1)^((c&1)?0xedb88320:0);}return(c^0xffffffff)>>>0;};
 function validate(input){
  const data=input instanceof Uint8Array?input:new Uint8Array(input);
  const fail=reason=>{throw new Error('Invalid Sense pack: '+reason);};
  if(data.length<36||data.length>0x100000)fail('size outside 1 MiB bank');
  if(String.fromCharCode(...data.subarray(0,8))!=='IOTSNS01')fail('bad magic');
  const v=new DataView(data.buffer,data.byteOffset,data.byteLength);
  const total=v.getUint32(8,true),count=v.getUint16(12,true),reserved=v.getUint16(14,true);
  if(total!==data.length||reserved||count<1||count>120)fail('invalid header');
  let end=16+count*20,previous=0;
  if(end>total)fail('directory outside pack');
  for(let i=0;i<count;i++){
   const at=16+i*20,id=v.getUint16(at,true),w=v.getUint16(at+2,true),h=v.getUint16(at+4,true),
    codec=v.getUint16(at+6,true),offset=v.getUint32(at+8,true),length=v.getUint32(at+12,true),expected=v.getUint32(at+16,true);
   const rawSize=w*h*3;
   if(id<=previous||id>120||!w||!h||w>480||h>480||codec>1||offset!==end||!length||offset>total||length>total-offset)fail('invalid directory entry '+i);
   let raw;
   if(codec===0){if(length!==rawSize)fail('raw length mismatch '+id);raw=data.subarray(offset,offset+length);}
   else{
    if(length%4||length>=rawSize)fail('invalid RLE length '+id);
    raw=new Uint8Array(rawSize);let out=0;
    for(let j=offset;j<offset+length;j+=4){
     const run=data[j];
     if(!run||out+run*3>rawSize)fail('invalid RLE run '+id);
     const r=data[j+1],g=data[j+2],b=data[j+3];
     for(let k=0;k<run;k++){raw[out++]=r;raw[out++]=g;raw[out++]=b;}
    }
    if(out!==rawSize)fail('RLE output length mismatch '+id);
   }
   if(crc32(raw)!==expected)fail('pixel CRC mismatch '+id);
   previous=id;end=offset+length;
  }
  if(end!==total)fail('trailing data');
  return Object.freeze({size:total,entries:count,crc32:crc32(data)});
 }
 window.SensePack=Object.freeze({validate,crc32});
})();