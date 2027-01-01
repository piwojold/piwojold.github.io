import json,subprocess as s,re,concurrent.futures as c
B='''https://web.archive.org/web/2022/https://citizenevidence.amnestyusa.org/
https://web.archive.org/web/2023/http://spyonweb.com/
https://web.archive.org/web/2023/https://socialgrep.com/
https://web.archive.org/web/2024/https://keywordsheeter.com/
https://web.archive.org/web/2023/https://www.sitesleuth.io/
https://web.archive.org/web/2018/https://followyourworld.appspot.com/
https://web.archive.org/web/2024/https://inspire-geoportal.ec.europa.eu/
https://web.archive.org/web/2023/https://egrp365.ru/map/
https://discordlookup.com/
https://web.archive.org/web/2024/https://search.carrot2.org/
https://web.archive.org/web/2025/https://conifer.rhizome.org/
https://web.archive.org/web/2023/https://attackerkb.com/
https://academy.theosintion.com/
https://beemaps.com/
https://discord.id/
https://dnstwister.com/
https://efile.fara.gov/ords/fara/f?p=1235:10
https://emailable.com/
https://ent.siteintelgroup.com/
https://github.com/Anon-Planet/thgtoa
https://globalnaturewatch.org/map/
https://hindsig.ht/unfurl/
https://i2p.net/en/
https://mappingmilitants.org/
https://robinlinus.com/socialmedia-leak/
https://soaratlas.com/
https://vantor.com/company/open-data-program/
https://www.fortiguard.com/iprep
https://www.simplex3d.com/reals/
https://www.team-cymru.com/ip-asn-mapping
https://www.verisign.com/resources/internationalized-domain-names/idn-conversion-tool/
https://wyszukiwarka-msig.ms.gov.pl/
https://web.archive.org/web/2020/https://followyourworld.appspot.com/
https://web.archive.org/web/2016/http://followyourworld.appspot.com/
https://web.archive.org/web/2022/https://www.sitesleuth.io/
https://web.archive.org/web/2022/http://spyonweb.com/'''.split('\n')
def g(u):
    for n in range(3):
        a=s.run(['curl','-skL','--http1.1','-m','45','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36','-H','Accept-Language: en','-w','\n@@%{http_code} %{url_effective} %{errormsg}',u],capture_output=True).stdout.decode('utf8','replace')
        if '@@2' in a[-400:]:break
    b,_,e=a.rpartition('@@');t=re.search(r'<title[^>]*>(.*?)</title>',b,re.S|re.I)
    b=re.sub(r'(?s)<(script|style).*?</\1>|<[^>]+>',' ',b)
    return [u,e.strip()[:200],t[1].strip()[:90] if t else '',re.sub(r'\s+',' ',b)[:250]]
A=[u for u in B if 'archive.org' in u]
with c.ThreadPoolExecutor(12) as p, c.ThreadPoolExecutor(3) as q:
    f=[q.submit(g,u) for u in A];o=list(p.map(g,[u for u in B if u not in A]))+[x.result() for x in f]
json.dump(o,open('lc/wynik3.json','w'),ensure_ascii=False,indent=0)
