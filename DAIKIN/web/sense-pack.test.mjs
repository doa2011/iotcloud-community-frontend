import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import test from 'node:test';
const source=await readFile(new URL('./sense-pack.js',import.meta.url),'utf8');
const sandbox={window:{},Uint8Array,DataView,ArrayBuffer,Error,Object,String};
vm.runInNewContext(source,sandbox);
const {validate,crc32}=sandbox.window.SensePack;
function fixture(){
 const raw=Uint8Array.from([1,2,3,4,5,6,7,8,9,10,11,12]);
 const rle=Uint8Array.from([4,20,30,40]);
 const total=16+40+raw.length+rle.length,data=new Uint8Array(total),v=new DataView(data.buffer);
 data.set(new TextEncoder().encode('IOTSNS01'),0);v.setUint32(8,total,true);v.setUint16(12,2,true);
 v.setUint16(16,1,true);v.setUint16(18,2,true);v.setUint16(20,2,true);v.setUint16(22,0,true);
 v.setUint32(24,56,true);v.setUint32(28,raw.length,true);v.setUint32(32,crc32(raw),true);
 v.setUint16(36,2,true);v.setUint16(38,2,true);v.setUint16(40,2,true);v.setUint16(42,1,true);
 v.setUint32(44,68,true);v.setUint32(48,rle.length,true);v.setUint32(52,crc32(Uint8Array.from([20,30,40,20,30,40,20,30,40,20,30,40])),true);
 data.set(raw,56);data.set(rle,68);return data;
}
test('validates raw and RLE sprites and whole-pack CRC',()=>{
 const data=fixture(),result=validate(data);assert.equal(result.size,data.length);assert.equal(result.entries,2);assert.equal(result.crc32,crc32(data));
});
test('rejects truncated data, wrong pixel CRC and invalid offsets',()=>{
 const data=fixture();assert.throws(()=>validate(data.subarray(0,data.length-1)),/Invalid Sense pack/);
 const badCrc=fixture();badCrc[32]^=1;assert.throws(()=>validate(badCrc),/pixel CRC/);
 const badOffset=fixture();new DataView(badOffset.buffer).setUint32(24,57,true);assert.throws(()=>validate(badOffset),/directory entry/);
});
test('rejects malformed RLE runs',()=>{
 const data=fixture();data[68]=0;assert.throws(()=>validate(data),/RLE run/);
});