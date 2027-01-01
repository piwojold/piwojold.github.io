import json,subprocess as s,time,re
W=json.load(open('lc/wynik.json'));B=[x['u'] for x in W if x['s'] not in(200,401,403)]
B+=['https://globalforestwatch.org/map/','https://citizenevidence.org/','https://emm.newsbrief.eu/NewsBrief/clusteredition/en/latest.html','https://emm.newsbrief.eu/NewsBrief/','https://www.theosintion.com/courses/','https://theosintion.com/','https://anonymousplanet.org/guide/','https://anonymousplanet.org/guide.html','https://beemaps.com/','https://beemaps.com/explorer','https://www.fortiguard.com/services/ipge','https://www.fortiguard.com/iprep','https://inspire-geoportal.ec.europa.eu/srv/eng/catalog.search','https://www.mapillary.com/app','https://followyourworld.appspot.com/home']
o=[]
for u in B:
    a=''
    for n in range(4 if 'archive.org' in u else 2):
        p=s.run(['curl','-skL','--http1.1','-m','50','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36','-H','Accept-Language: en','-w','\n@@%{http_code} %{url_effective} %{ssl_verify_result} %{errormsg}',u],capture_output=True);a=p.stdout.decode('utf8','replace')
        if '@@2' in a[-400:]: break
        time.sleep(12)
    b,_,e=a.rpartition('@@');t=re.search(r'<title[^>]*>(.*?)</title>',b,re.S|re.I)
    o.append([u,e.strip()[:220],re.sub(r'\s+',' ',t[1]).strip()[:100] if t else '']);time.sleep(3 if 'archive.org' in u else 0)
json.dump(o,open('lc/wynik2.json','w'),ensure_ascii=False,indent=0)
