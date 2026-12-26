'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),os=require('node:os'),net=require('node:net');
const {startCompanion,privateIp,validLink,sign,verify,seal,unseal}=require('../companion.cjs');
test('encrypted cast, challenge binding, URL policy',()=>{const key='1234567890abcdef1234567890abcdef',nonce='abcdef1234567890abcdef1234567890',url='https://example.com/a.m3u8?key=example';
 const frame=seal(key,nonce,'CAST_URL',url);assert.equal(unseal(key,nonce,'CAST_URL',frame),url);assert.throws(()=>unseal(key,nonce,'LIST_0',frame));assert.throws(()=>unseal(key,'0'.repeat(32),'CAST_URL',frame));assert.equal(verify(key,nonce,'CAST_URL',sign(key,nonce,'CAST_URL','cmd')),true);
 for(const value of ['file:///private','javascript:alert(1)','https://user:pass@example.com/a'])assert.equal(validLink(value),false);assert.equal(validLink(url),true);assert.equal(privateIp('8.8.8.8'),false);});
test('authenticated LAN command and browser cast',async t=>{const ip=Object.values(os.networkInterfaces()).flat().find(x=>x&&!x.internal&&privateIp(x.address))?.address;if(!ip){t.skip('No private IPv4');return;}
 const cmds=[],casts=[],s=await startCompanion(ip,c=>cmds.push(c),v=>casts.push(v));t.after(()=>s.close());const key=s.payload.split(':').at(-1);
 const call=cmd=>new Promise((resolve,reject)=>{const sock=net.connect(38741,ip),timeout=setTimeout(()=>{sock.destroy();reject(Error('timeout'));},4000);let phase=0,buffer='';sock.on('error',e=>{clearTimeout(timeout);reject(e);});sock.on('data',b=>{buffer+=b.toString('ascii');let n;while((n=buffer.indexOf('\n'))>=0){const line=buffer.slice(0,n);buffer=buffer.slice(n+1);if(!phase){phase=1;sock.write(cmd+' '+sign(key,line,cmd,'cmd')+'\n');}else{clearTimeout(timeout);sock.end();resolve(line);}}});});
 await call('PING');await call('NAV_TV');assert.deepEqual(cmds,['NAV_TV']);
 const base='http://'+ip+':38742',n=await(await fetch(base+'/challenge')).text(),cmd='CAST_URL',url='https://example.com/demo.m3u8',body=n+' '+sign(key,n,cmd,'cmd')+' '+seal(key,n,cmd,url);
 const response=await fetch(base+'/cast',{method:'POST',body});assert.equal(response.status,200);assert.equal(await response.text(),sign(key,n,cmd,'ack'));assert.deepEqual(casts,[url]);assert.equal((await fetch(base+'/cast',{method:'POST',body})).status,403);
});
