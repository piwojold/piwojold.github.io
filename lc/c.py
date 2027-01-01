import json,re,ssl,socket,urllib.request as r,urllib.error as e,concurrent.futures as c,time
H={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36','Accept':'text/html,application/xhtml+xml,*/*;q=0.8','Accept-Language':'en,pl;q=0.8'}
def one(u):
    o={'u':u}
    for n in range(3):
        try:
            with r.urlopen(r.Request(u,headers=H),timeout=25) as x:
                b=x.read(200000).decode('utf8','replace');m=re.search(r'<title[^>]*>(.*?)</title>',b,re.S|re.I)
                t=re.sub(r'<(script|style).*?</\1>|<[^>]+>',' ',b,flags=re.S|re.I)
                return {**o,'s':x.status,'f':x.geturl(),'t':re.sub(r'\s+',' ',m[1]).strip()[:120] if m else '','p':bool(re.search(r'domain (is |may be )?for sale|buy this domain|domain has expired|parkingcrew|sedoparking|hugedomains|expired domain|domain name is parked|dan\.com/buy',b,re.I)),'x':re.sub(r'\s+',' ',t).strip()[:160]}
        except e.HTTPError as z: o.update(s=z.code,f=z.geturl(),t='')
        except Exception as z: o.update(s=0,t='',err=(type(z).__name__+': '+str(z))[:140])
        if o.get('s') in(401,403,404,410): break
        time.sleep(4)
    return o
with c.ThreadPoolExecutor(24) as p: R=list(p.map(one,open('lc/u.txt').read().split()))
json.dump(R,open('lc/wynik.json','w'),ensure_ascii=False,indent=0)
