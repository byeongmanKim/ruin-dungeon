// push.json에 적힌 알림을 보낸다. GitHub Actions에서만 돈다. 열쇠(FCM_SA)와 알림 주소는 절대 찍지 않는다
import fs from 'node:fs';import crypto from 'node:crypto';
const q=JSON.parse(fs.readFileSync('push.json','utf8'));if(!q.id||!q.x||!Array.isArray(q.to)){console.log('보낼 것이 없습니다');process.exit(0)}
if(!process.env.FCM_SA){console.log('FCM_SA가 아직 없습니다');process.exit(1)}
let sa;try{sa=JSON.parse(process.env.FCM_SA)}catch(e){console.log('FCM_SA의 내용이 JSON이 아닙니다. 파일 내용 전체를 넣었는지 봐 주세요');process.exit(1)}
// 글은 이 열쇠를 가진 곳만 풀 수 있게 잠겨 있다 (저장소가 공개라서). 푼 글은 찍지 않는다
let M=null;for(const x of q.x)try{const k=crypto.privateDecrypt({key:sa.private_key,oaepHash:'sha256'},Buffer.from(x.k,'base64')),d=crypto.createDecipheriv('aes-256-gcm',k,Buffer.from(x.i,'base64'));d.setAuthTag(Buffer.from(x.a,'base64'));M=JSON.parse(Buffer.concat([d.update(Buffer.from(x.c,'base64')),d.final()]).toString());break}catch(e){}
if(!M){console.log('글을 풀지 못했습니다');process.exit(1)}
const P=sa.project_id,b64=o=>Buffer.from(typeof o==='string'?o:JSON.stringify(o)).toString('base64url'),n=Math.floor(Date.now()/1e3);
const h=b64({alg:'RS256',typ:'JWT'})+'.'+b64({iss:sa.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore',aud:'https://oauth2.googleapis.com/token',iat:n,exp:n+600});
const jw=h+'.'+crypto.createSign('RSA-SHA256').update(h).sign(sa.private_key,'base64url');
const tr=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jw})});if(!tr.ok){console.log('열쇠 확인 실패',tr.status);process.exit(1)}
const A={authorization:'Bearer '+(await tr.json()).access_token,'content-type':'application/json'},D=`https://firestore.googleapis.com/v1/projects/${P}/databases/(default)/documents`;
const T=[];let miss=0;
if(q.to.includes('*')){let p='';do{const r=await fetch(`${D}/push?pageSize=300${p?'&pageToken='+encodeURIComponent(p):''}`,{headers:A});if(!r.ok){console.log('주소 읽기 실패',r.status);process.exit(1)}const j=await r.json();for(const d of j.documents||[])T.push(d.fields.t.stringValue);p=j.nextPageToken}while(p)}
else for(const u of q.to){const r=await fetch(`${D}/push/${encodeURIComponent(u)}`,{headers:A});if(r.status===404){miss++;continue}if(!r.ok){console.log('주소 읽기 실패',r.status);process.exit(1)}T.push((await r.json()).fields.t.stringValue)}
let ok=0,bad={};for(const t of T){const r=await fetch(`https://fcm.googleapis.com/v1/projects/${P}/messages:send`,{method:'POST',headers:A,body:JSON.stringify({message:{token:t,data:{id:String(q.id),t:String(M.t),b:String(M.b)},webpush:{headers:{Urgency:'high',TTL:'86400'}}}})});if(r.ok)ok++;else{const j=await r.json().catch(()=>({})),k=r.status+' '+(j.error?.details?.find(d=>d.errorCode)?.errorCode||j.error?.status||'');bad[k]=(bad[k]||0)+1}}
console.log(`보냄 ${ok}, 허용하지 않은 사람 ${miss}, 실패 ${Object.entries(bad).map(([k,v])=>k+' '+v+'명').join(', ')||'없음'}`);if(Object.keys(bad).length)process.exitCode=2;
