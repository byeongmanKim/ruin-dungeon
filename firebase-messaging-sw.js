// 휴대폰 알림을 받는 곳. 게임이 꺼져 있어도 돈다. 받은 글을 그대로 띄우기만 한다
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>{let d={};try{d=(e.data?.json()||{}).data||{}}catch(x){}
  const t=String(d.t||'LEFT ON THE BOARD').slice(0,60),b=String(d.b||'게임에 새 소식이 있습니다.').slice(0,200);
  e.waitUntil(self.registration.showNotification(t,{body:b,icon:'icon-192.png',badge:'badge-96.png',tag:String(d.id||'pd'),renotify:true,vibrate:[120,60,120],timestamp:Date.now(),lang:'ko',data:{}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=self.registration.scope;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(L=>{const c=L.find(c=>c.url.startsWith(u));return c?c.focus():self.clients.openWindow(u)}))});
