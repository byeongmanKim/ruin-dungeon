# 운영자 우편 적기: python3 sendmail.py mail.json "제목" "내용" 먹 두루마리 며칠 [닉네임,닉네임]
import sys,json,datetime as D
f,t,b,ink,sc,days=sys.argv[1:7];to=sys.argv[7].split(',') if len(sys.argv)>7 else None
KST=D.timezone(D.timedelta(hours=9));n=D.datetime.now(KST);L=json.load(open(f));assert 0<=int(ink)<=10000 and 0<=int(sc)<=50
m={'id':'op'+n.strftime('%y%m%d%H%M%S'),'t':t,'b':b,'ink':int(ink),'sc':int(sc),'from':n.isoformat(timespec='seconds'),'until':(n+D.timedelta(days=int(days))).isoformat(timespec='seconds')}
if to:m['to']=to
else:m['before']=m['from']  # 보낸 뒤에 새로 온 사람에게는 가지 않는다
L=[x for x in L if D.datetime.fromisoformat(x['until'])>n];L.insert(0,m);json.dump(L,open(f,'w'),ensure_ascii=False,indent=1);print(json.dumps(m,ensure_ascii=False))
