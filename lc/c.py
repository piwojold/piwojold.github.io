import json,subprocess as s,re,concurrent.futures as c
B='''https://github.com/Anon-Planet/thgtoa
https://anonymousplanet.org/guide.pdf
https://academy.theosintion.com/
https://tidbit.theosintion.com/
https://efile.fara.gov/ords/fara/f?p=1235:10
https://www.justice.gov/nsd-fara
https://efile.fara.gov/ords/r/fara/efile/home
https://beemaps.com/map
https://data.europa.eu/data/datasets?locale=pl
https://data.europa.eu/data/datasets?isLive=false
https://medisys.newsbrief.eu/
https://emm.newsbrief.eu/overview.html
https://www.verisign.com/en_US/channel-resources/domain-registry-products/idn/idn-conversion-tool/index.xhtml
https://www.sitesleuth.io/
https://sitesleuth.io/
http://spyonweb.com/
https://spyonweb.com/
https://socialgrep.com/
https://keywordsheeter.com/
https://www.aihitdata.com/
https://www.dfir.training/
https://siteintelgroup.com/
https://ent.siteintelgroup.com/
https://followyourworld.appspot.com/
https://reestr.gov.by/
https://gzk.nca.by/
https://nca.by/
https://discordlookup.com/
https://discord.id/
https://web.archive.org/web/2023/https://followyourworld.appspot.com/
https://web.archive.org/web/2023/https://egrp365.ru/map/
https://web.archive.org/web/2024/https://discordlookup.com/
https://web.archive.org/web/2023/https://socialgrep.com/
https://web.archive.org/web/2024/https://search.carrot2.org/
https://web.archive.org/web/2024/https://emm.newsbrief.eu/NewsBrief/clusteredition/en/latest.html
https://web.archive.org/web/2024/https://inspire-geoportal.ec.europa.eu/
https://web.archive.org/web/2023/https://attackerkb.com/
https://web.archive.org/web/2024/https://www.sitesleuth.io/
https://web.archive.org/web/2024/https://www.theosintion.com/
https://web.archive.org/web/2022/https://citizenevidence.amnestyusa.org/
https://web.archive.org/web/2026/https://socialgrep.com/
https://web.archive.org/web/2026/https://spyonweb.com/
https://web.archive.org/web/2026/https://www.sitesleuth.io/
https://web.archive.org/web/2026/https://keywordsheeter.com/
https://web.archive.org/web/2026/https://www.aihitdata.com/
https://web.archive.org/web/2026/https://www.dfir.training/
https://web.archive.org/web/2026/https://siteintelgroup.com/'''.split('\n')
def g(u):
    for n in range(2):
        a=s.run(['curl','-skL','--http1.1','-m','45','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36','-H','Accept-Language: en','-w','\n@@%{http_code} %{url_effective} %{errormsg}',u],capture_output=True).stdout.decode('utf8','replace')
        if '@@2' in a[-400:]:break
    b,_,e=a.rpartition('@@');t=re.search(r'<title[^>]*>(.*?)</title>',b,re.S|re.I)
    b=re.sub(r'(?s)<(script|style).*?</\1>|<[^>]+>',' ',b)
    return [u,e.strip()[:200],t[1].strip()[:90] if t else '',re.sub(r'\s+',' ',b)[:250]]
A=[u for u in B if 'archive.org' in u]
with c.ThreadPoolExecutor(12) as p, c.ThreadPoolExecutor(3) as q:
    f=[q.submit(g,u) for u in A];o=list(p.map(g,[u for u in B if u not in A]))+[x.result() for x in f]
json.dump(o,open('lc/wynik3.json','w'),ensure_ascii=False,indent=0)
