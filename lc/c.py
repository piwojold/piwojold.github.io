import json,subprocess as s,re,concurrent.futures as c
B='''https://web.archive.org/web/2025/https://conifer.rhizome.org/
https://web.archive.org/web/2024/https://keywordsheeter.com/
https://web.archive.org/web/2022/https://www.sitesleuth.io/
https://web.archive.org/web/2021/https://www.sitesleuth.io/'''.split('\n')
def g(u):
    import time;time.sleep(30)
    for n in range(2):
        a=s.run(['curl','-skL','--http1.1','-m','45','-A','Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0 Safari/537.36','-H','Accept-Language: en','-w','\n@@%{http_code} %{url_effective} %{errormsg}',u],capture_output=True).stdout.decode('utf8','replace')
        if '@@2' in a[-400:]:break
    b,_,e=a.rpartition('@@');t=re.search(r'<title[^>]*>(.*?)</title>',b,re.S|re.I)
    b=re.sub(r'(?s)<(script|style).*?</\1>|<[^>]+>',' ',b)
    return [u,e.strip()[:200],t[1].strip()[:90] if t else '',re.sub(r'\s+',' ',b)[:250]]
A=[u for u in B if 'archive.org' in u]
with c.ThreadPoolExecutor(12) as p, c.ThreadPoolExecutor(1) as q:
    f=[q.submit(g,u) for u in A];o=list(p.map(g,[u for u in B if u not in A]))+[x.result() for x in f]
json.dump(o,open('lc/wynik3.json','w'),ensure_ascii=False,indent=0)
