"""Bygg länkar och utdrag för riktlinjernas hänvisningar till andra rättskällor.

    python app/lasning/hanvisningar.py IRK-MAPP --cache MAPP [--lista]

Hänvisningarna läses ut med IRK-läsarens tolk, på svenska och engelska. Texten till
CRR och CRD hämtas ur IRK-läsaren och övriga rättsakter ordagrant från EU:s
publikationsbyrå med IRK-läsarens verktyg. Ett mål som inte finns i källan länkas
inte utan skrivs ut. Resultatet är app/lasning/hanvisningar.js.
"""

__version__ = "2026.12.24"

import argparse
import gzip
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import importlib.util
import json
import os
import re
from pathlib import Path
import sys
from threading import Thread

from playwright.sync_api import sync_playwright

HERE = Path(__file__).parent
IRK = "https://intenze1337.github.io/crr-rts-lasare/"
EDITION = {"32013R0575": "2026-06-26", "32013L0036": "2026-07-11"}
LATER = "02013L0036-20270111"
CONSOLIDATED = {"crr": "02013R0575-20260626", "dcrd": "02013L0036-20260711"}
# Riktlinjerna är daterade den 26 juni 2026 och avser rättsakternas lydelse då. Här står utgåvan
# för de akter där IRK-läsarens verktyg annars väljer en annan. CRR och de citerade artiklarna i
# CRD har samma text den dagen som i EDITION.
AS_OF = {
    "32002L0047": "20220812", "32003L0006": "20110104", "32004L0025": "20240109",
    "32005L0056": "20140702", "32007L0036": "20240109", "32009D0716": "20110101",
    "32011L0035": "20140702", "32012L0030": "20140702", "32014R0596": "20260605",
    "32015L0849": "20241230", "32016R0101": "20200626", "32016R1011": "20260101",
}
# Artiklarna om filialer från tredjeland avser lydelsen från den 11 januari 2027 (avdelning 12).
BRANCHES = re.compile(r"dcrd-(4[78](?:-.*)?)$")
# Kapitlet om interna modeller för marknadsrisk (artiklarna 362–377) gällde till och med 2024.
REPEALED = "02013R0575-20240709"
CARDS = set()
# Benämningar som riktlinjerna själva använder för akter utanför IRK-läsaren.
NAMES = r"""
    [/\bDORA(?:-förordningen)?\b/g,'x32022R2554'],
    [/\bBRRD\b|\b[Kk]rishanteringsdirektivet\b/g,'x32014L0059'],
    [/\b[Kk]apitalkravsdirektivet\b/g,'dcrd'],[/\b[Kk]apitalkravsförordningen\b/g,'crr'],
    [/\bEBA(?:-förordningen| Regulation)\b/g,'x32010R1093'],
    [/\bEMIR\b/g,'x32012R0648'],
"""

PARSE = r"""async({records,names})=>{
  await __rl.ensureEN();
  const source=(await (await fetch('app/lasning/hanvisningar.js')).text()).replace('const NAMED=[','const NAMED=['+names);
  const scope={};new Function('window',source)(scope);
  const own=new Set(['crr','dcrd']);
  const get=id=>own.has(id.split('-')[0])?document.getElementById(id):null;
  const codes={'32013R0575':'crr','32013L0036':'dcrd'};
  const lists={};
  const headings=doc=>own.has(doc)?lists[doc]??=[...document.querySelectorAll('#doc-'+doc+' h2.hd[id]')].map(h=>{
    const m=/^\w+-h-((?:prt|tis|cpt|sct|sbs)_.+)$/.exec(h.id);
    return {id:h.id,path:m?Object.fromEntries(m[1].replace('prt_SJUA','prt_VIIA').split(/\.(?=(?:prt|tis|cpt|sct|sbs)_)/).map(x=>[x.slice(0,3),x.slice(4).replace(/_dup.*/,'')])):{}}}):[];
  const tool=scope.irkReferences({get,acts:c=>codes[c]||null,external:(code,key)=>({code,key}),headingOf:()=>({}),headings,ecbPoint:()=>null});
  const out=[],open=[];
  for(const {lang,id,text,split} of records){
    const root=document.createElement('div');let at=0;const starts=new Map();
    for(const part of split?text.split('\n'):[text]){
      const p=document.createElement('p');p.textContent=part.replace(/[\n\u00a0]/g,' ');starts.set(p,at);at+=part.length+1;root.append(p)
    }
    tool.link(root,{lang,doc:'oup',unit:'oup-0',report:x=>{if(!x.hit&&(!x.ext||x.ext.miss)&&x.type!=='local')open.push([lang,id,x.text,x.around.replace(/\s+/g,' ')])}});
    for(const [p,start] of starts){
      const w=document.createTreeWalker(p,NodeFilter.SHOW_TEXT);let n,pos=start;const seen=new Set();
      while(n=w.nextNode()){
        const a=n.parentElement.closest('a[data-auto]');
        if(a&&!seen.has(a)){
          seen.add(a);const d=a.dataset;
          const target=a.matches('.xe')?[d.act,d.ref||'']:a.matches('.xa')?[a.hash.slice(1).replace(/-top$/,''),'']:[a.hash.slice(1),d.to||'',d.miss||''];
          out.push([lang,id,pos,text.slice(pos,pos+a.textContent.length),a.className,...target])
        }
        pos+=n.data.length
      }
    }
  }
  return {out,open}
}"""


def records():
    raw = (HERE.parents[1] / "index.html").read_text("utf-8")
    data = json.JSONDecoder().raw_decode(raw.split("window.OUP_DATA=", 1)[1])[0]
    for lang, source in data.items():
        for r in source["records"]:
            # Tabeller och bilagor har radbrytningar mitt i meningarna.
            split = r["kind"] not in ("visual", "annex")
            yield {"lang": lang, "id": r["id"], "text": r["text"], "split": split}
        for number, note in source["footnotes"].items():
            yield {"lang": lang, "id": "fn" + number, "text": note, "split": False}


def columns(text):
    """Läs en tabell spalt för spalt: [(löpande text, [plats i originaltexten])]."""
    lines, done, live, at = text.split("\n"), [], [], 0
    blank = [{i for i, c in enumerate(line.ljust(240)) if c == " "} for line in lines]
    for n, line in enumerate(lines):
        # Ett mellanrum skiljer spalter åt bara när det går igen på raderna intill.
        near = [blank[i] for i in (n - 1, n + 1) if 0 <= i < len(lines) and lines[i].strip()]
        cells = []
        for m in re.finditer(r"\S+(?: \S+)*", line):
            gap = range(cells[-1][1], m.start()) if cells else ()
            shared = [i for i in gap if all(i in other for other in near)]
            if cells and len(shared) < 2:
                cells[-1][1] = m.end()
            else:
                cells.append([m.start(), m.end()])
        if not cells:
            for column in live:
                column["gap"] += 1
            live = [c for c in live if c["gap"] < 4]
        used = []
        for start, end in cells:
            fits = [c for c in live if c["a"] < end and start < c["b"]]
            if len(fits) == 1 and fits[0] not in used:
                column = fits[0]
            else:
                # Cellen täcker flera spalter eller ingen. Då börjar en ny text.
                live = [c for c in live if c not in fits]
                column = {"rows": [], "text": "", "map": []}
                live.append(column)
                done.append(column)
            used.append(column)
            column["rows"] = [*column["rows"][-3:], (start, end)]
            column["a"] = min(a for a, _ in column["rows"])
            column["b"] = max(b for _, b in column["rows"])
            column["gap"] = 0
            if column["text"]:
                column["text"] += " "
                column["map"].append(None)
            column["text"] += line[start:end]
            column["map"] += range(at + start, at + end)
        at += len(line) + 1
    return [(c["text"], c["map"]) for c in done]


class Quiet(SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


ACT = r"(?:Förordning|förordning|Direktiv|direktiv|Regulation|Directive) (?:\(EU\) )?(?:nr |No )?(?:575/2013|2013/36/EU)"
REF = (
    r"(?:[Aa]rtik(?:el|larna)|Articles?) \d+(?:\.\d+\w?|\(\d+\))*[a-z]{0,3}"
    r"(?:(?:, ?| och | eller | and | or |[–-])\d+[a-z]{0,3}(?![\w.(]))*"
    r"|del tre avdelning [IVX]+(?: kapitel \d+)?|Part Three, Title [IVX]+(?:, Chapter \d+)?"
)
# Svenska artikelnummer med mellanslag före bokstaven: "artikel 104 a".
SPACED = r"(?:(?<=\b48)|(?<=\b104)|(?<=\b429)|(?<=[Aa]rtikel 7)) (?=[a-o]\b)"


def cards(text, places):
    """I bilaga I står rättsakten före kolon och artiklarna efter. Läs dem som en hänvisning."""
    acts = list(re.finditer(ACT + r"(?= ?:)", text))
    stop = [m.start() for m in re.finditer(ACT, text)] + [len(text)]
    for act in acts:
        end = next(i for i in stop if i > act.start())
        for m in re.finditer(REF, text[act.end() : end]):
            at = act.end() + m.start()
            link = " i " if re.search(r"rtik(?:el|lar)|^del", m[0]) else " of "
            suffix = link + act[0][0].lower() + act[0][1:]
            yield m[0] + suffix, places[at : at + len(m[0])] + [None] * len(suffix)


def virtual():
    """Texterna så som de ska tolkas, med vägen tillbaka till originalets platser."""
    for r in records():
        if r["id"].startswith("fn"):
            r["text"] = r["text"]["text"]
        text = r["text"]
        if not r["split"] and re.search(r"\S {4,}\S", text):
            for column, places in columns(text):
                yield {**r, "text": column}, places
                if r["id"] == "ai":
                    for part, spots in cards(column, places):
                        CARDS.add(part)
                        yield {**r, "text": part}, spots
        elif r["lang"] == "sv" and re.search(r"rtik(?:el|larna) [^.;]*" + SPACED, text):
            places = list(range(len(text)))
            for m in reversed(list(re.finditer(SPACED, text))):
                text = text[: m.start()] + text[m.end() :]
                del places[m.start() : m.end()]
            yield {**r, "text": text}, places
        else:
            yield r, None


def place(at, phrase, places, original):
    """En hänvisning kan gå över flera rader i en spalt. Varje rad blir en egen länk."""
    if places is None:
        return [(at, phrase)] if phrase.strip() else []
    out, run = [], []
    for spot in [*places[at : at + len(phrase)], None]:
        near = run and spot is not None and original[run[-1] + 1 : spot]
        if spot is not None and (not run or near == "" or near == " " and spot > run[-1]):
            run.append(spot)
            continue
        if run:
            out.append((run[0], original[run[0] : run[-1] + 1]))
        run = [spot] if spot is not None else []
    return out


TEXTS = r"""async({wanted,packs})=>{
  await __rl.ensureEN();
  const src=await (await fetch('app/reader.js')).text();
  const from=src.indexOf('function externalPart(');
  const part=new Function(src.slice(from,src.indexOf('\n}\n',from)+3)+';return externalPart')();
  const clean=s=>s.replace(/\s+/g,' ').replace(/ ([,.;:])/g,'$1').trim();
  const LINE='p,h2,h3,.pt,.np,tr,li,.ast,.at';
  // Punktens nummer och text står i var sin ruta men hör till samma rad.
  const lines=node=>{
    const box=node.cloneNode(true);
    for(const x of box.querySelectorAll('button,.chips,.mod,.amn,.ph,.fnr,.enside,script,style'))x.remove();
    for(const x of box.querySelectorAll('img'))x.replaceWith(' [bild i originalet] ');
    for(const x of box.querySelectorAll('.pn,.pl'))x.append(' ');
    for(const x of box.querySelectorAll('td,th'))x.append(' ');
    for(const x of box.querySelectorAll(LINE)){
      if(x.matches('p')&&x.matches('.pb>p:first-child,.pc>p:first-child'))continue;
      x.before('\n')
    }
    for(const x of box.querySelectorAll('.pt,.np,.pb>p:first-child'))x.append('\n');
    return box.textContent.replace(/[\u00a0\t ]+/g,' ').split('\n').map(clean).filter(Boolean).join('\n')
  };
  // En upphävd bestämmelse visas i sin sista lydelse och får ett slutdatum.
  const edition=document.querySelector('#ver').value,all=[...document.querySelectorAll('#ver option')].map(o=>o.value);
  const versions=el=>{const v=el?.closest('[data-vn]')?.dataset.vn.split(' ');return v&&!v.includes(edition)?v:null};
  const ended=el=>{
    const v=versions(el),next=v&&all[all.indexOf(v.at(-1))+1];if(!next)return '';
    const d=new Date(next.slice(0,4)+'-'+next.slice(4,6)+'-'+next.slice(6)+'T12:00Z');d.setUTCDate(d.getUTCDate()-1);return d.toISOString().slice(0,10)
  };
  const english=new Map();
  const unitOf=(id,lang)=>{
    const el=document.getElementById(id);if(!el)return null;
    if(lang==='sv')return el;
    const unit=el.closest('.art,.rct');if(!unit)return null;
    if(!english.has(unit.id)){const b=document.createElement('div'),v=versions(unit);b.innerHTML=(v?__rl.enUnitHtml(unit.id,v.at(-1)):__rl.enUnitHtml(unit.id))||'';english.set(unit.id,b)}
    return english.get(unit.id).querySelector('#'+CSS.escape('en_'+id))
  };
  const head=(el,lang)=>{const a=el.closest('.art');return a?clean(a.querySelector('.ast')?.textContent||''):''};
  const own={},units=[...document.querySelectorAll('#doc-crr .art,#doc-dcrd .art,#doc-crr h2.hd,#doc-dcrd h2.hd')];
  const article=id=>id.split('-')[1];
  const word={sv:'Artikel ',en:'Article '};
  const chapter=(id,lang)=>{
    const h=document.getElementById(id),path=id.split('-h-')[1],i=units.indexOf(h),list=[];
    for(const u of units.slice(i+1)){
      if(u.matches('h2')){if(!u.id.split('-h-')[1]?.startsWith(path+'.'))break;continue}
      const a=unitOf(u.id,lang);list.push(word[lang]+article(u.id)+' · '+(a?head(a):''))
    }
    return list
  };
  for(const [key,lang] of wanted.own){
    const [a,b]=key.split('..'),doc=a.split('-')[0];let text='',title='';
    if(a.endsWith('-top')){const e=unitOf(doc+'-1',lang);text=e?word[lang]+'1\n'+lines(e).split('\n').slice(1).join('\n'):''}
    else if(a.includes('-h-')){
      title=lang==='sv'?clean(document.getElementById(a)?.textContent||''):'';text=chapter(a,lang).join('\n')
    }else if(b){
      // Alla delar mellan första och sista målet på samma nivå.
      const first=document.getElementById(a),last=document.getElementById(b);if(!first||!last)continue;
      const all=/^\w+-[^-]+$/.test(a)?units.filter(u=>u.matches('.art')):[...first.parentElement.children].filter(e=>e.id);
      const run=all.slice(all.indexOf(first),all.indexOf(last)+1).map(e=>unitOf(e.id,lang));
      if(run.length<2||run.some(e=>!e))continue;
      title=/^\w+-[^-]+$/.test(a)?'':head(run[0]);
      text=run.map(lines).join(/^\w+-[^-]+$/.test(a)?'\n\n':'\n')
    }else{const e=unitOf(a,lang);if(!e)continue;title=e.matches('.art')?'':head(e);text=lines(e)}
    own[key+'|'+lang]=[title,text,ended(document.getElementById(a))]
  }
  const ext={};
  for(const [code,key,lang] of wanted.ext){
    const pack=packs[code];if(!pack)continue;
    const unit=!key?'1':key.startsWith('h|')?key:key.startsWith('b')?key.split('|')[0]:key.split('-')[0];
    const rows=pack[lang][unit];if(!rows)continue;
    const cut=!key||key.startsWith('h|')?{rows,exact:true}:part(rows,key);
    const name=rows[0][0]===-1&&key&&!key.startsWith('h|')?rows[0][1]:'';
    ext[code+'#'+key+'|'+lang]=[name,(cut.rows[0]===rows[0]&&name?cut.rows.slice(1):cut.rows).map(r=>r[1]).join('\n'),cut.exact,pack.title[lang],pack.source]
  }
  return {own,ext}
}"""

# Granskade hänvisningar som texten inte skriver ut fullständigt eller som originalet
# anger fel. (språk, post, uttryck, mål, upplysning). Grupp 1 blir länken när den finns.
TYPO = {
    "sv": "Originalet anger direktiv 2014/36/EU. Bestämmelsen om tillsynsåtgärder finns i direktiv 2013/36/EU.",
    "en": "The original refers to Directive 2014/36/EU. The provision on supervisory powers is in Directive 2013/36/EU.",
}
MOVED = {
    "sv": "Direktiv (EU) 2024/1619 ändrar direktiv 2013/36/EU. Punkten visas där den har förts in.",
    "en": "Directive (EU) 2024/1619 amends Directive 2013/36/EU. The paragraph is shown as inserted there.",
}
LEVERAGE = {
    "sv": "Bufferten för globala systemviktiga institut finns i artikel 92.1a. Den engelska texten anger Article 92(1a).",
}
MODEL = {
    "sv": "Skyldigheten finns i artikel 97.4a. Den engelska texten anger Article 97(4a).",
}
LETTER = {
    "sv": "Originalet anger ”32.4.4a”. Artikel 32.4 visas.",
    "en": "The original reads ‘32(4)4a’. Article 32(4) is shown.",
}
TRADING = {
    "sv": "Originalet anger inte del. Kapitlet om handelslagret finns i del tre.",
    "en": "The original does not state the Part. The chapter on the trading book is in Part Three.",
}
REPLACED = {
    "sv": "EBA antog den 5 november 2026 nya riktlinjer om intern styrning, EBA/GL/2026/10. De ersätter EBA/GL/2021/05 när de börjar tillämpas.",
    "en": "On 5 November 2026 the EBA adopted new guidelines on internal governance, EBA/GL/2026/10. They replace EBA/GL/2021/05 once they apply.",
}
MISSING = {
    "sv": "Punkt 90 i EBA/GL/2021/05 har inget led g. Substanskravet för filialer från tredjeland finns i punkt 103 i de nya riktlinjerna EBA/GL/2026/10, som ännu inte tillämpas.",
    "en": "Paragraph 90 of EBA/GL/2021/05 has no point (g). The substance requirement for third-country branches is in paragraph 103 of the new guidelines EBA/GL/2026/10, which do not yet apply.",
}
ACCOUNT = {
    "en": "The original reads ‘Article 7(a)’. The provision on active accounts at a CCP is Article 7a, as in the Swedish version.",
}
REVIEWED = [
    ("sv", "intro", r"i enlighet med (artikel 16\.3)\.", "32010R1093#16-3", None),
    ("en", "intro", r"in line with (Article 16\(3\))\.", "32010R1093#16-3", None),
    ("sv", "p1", r"artiklarna 76–87(?= i detta direktiv)", "dcrd-76..dcrd-87", None),
    ("sv", "p1", r"artikel 104a\.7(?= i direktiv \(EU\) 2024/1619)", "dcrd-104a-7", MOVED),
    ("en", "p1", r"Article 104a\(7\)(?= of Directive \(EU\) 2024/1619)", "dcrd-104a-7", MOVED),
    ("sv", "p8", r"artikel 4\.2 i(?= och viii)", "32010R1093#4-2-i", None),
    ("sv", "p8", r"artikel 4\.2 i och (viii)", "32010R1093#4-2-viii", None),
    ("sv", "p9", r"artikel 92\.1 a(?= i förordning \(EU\) nr 575/2013\.)", "crr-92-1a", LEVERAGE),
    ("sv", "p338", r"artikel 92\.1 a", "crr-92-1a", LEVERAGE),
    ("sv", "p354", r"artikel 92\.1 a", "crr-92-1a", LEVERAGE),
    ("sv", "p48", r"artikel 97\.4 a", "dcrd-97-4a", MODEL),
    ("sv", "p180", r"avdelning I i kapitel 3", "crr-h-prt_III.tis_I.cpt_3", TRADING),
    ("en", "p180", r"Title 1 of Chapter 3", "crr-h-prt_III.tis_I.cpt_3", TRADING),
    ("en", "p170", r"Article 7\(a\)(?= of Regulation 648/2012)", "32012R0648#7a", ACCOUNT),
    ("sv", "p339", r"del två(?= i förordning \(EU\) nr 575/2013)", "crr-h-prt_II", None),
    ("en", "p215", r"Article 8\.5", "32022R2554#8-5", None),
    ("sv", "p324", r"artikel 92\.1 a–c", "crr-92-1-a..crr-92-1-c", None),
    ("en", "p324", r"Article 92\(1\), points \(a\) to \(c\)", "crr-92-1-a..crr-92-1-c", None),
    ("sv", "p425", r"artikel 104\.1 a(?= i direktiv 2014/36/EU)", "dcrd-104-1-a", TYPO),
    ("en", "p425", r"Article 104\(1\)\(a\)(?= of Directive 2014/36/EU)", "dcrd-104-1-a", TYPO),
    ("sv", "p425", r"direktiv 2014/36/EU", "dcrd-top", TYPO),
    ("en", "p425", r"Directive 2014/36/EU", "dcrd-top", TYPO),
    ("en", "p448", r"428b\(2\)", "crr-428b-2", None),
    ("sv", "p449", r"artikel 32\.4\.4a", "32014L0059#32-4", LETTER),
    ("en", "p449", r"Article 32\(4\)4a", "32014L0059#32-4", LETTER),
    ("sv", "p503", r"artikel 48i(?= för kriterier)", "32013L0036#48i", None),
    ("en", "p503", r"Article 48i(?= for criteria)", "32013L0036#48i", None),
    ("sv", "ai", r"Artikel 4\.53", "crr-4-1-53", None),
    ("sv", "p283", r"punkt 124", "gl#EBA/GL/2022/14#124", None),
    ("en", "p283", r"paragraph 124", "gl#EBA/GL/2022/14#124", None),
    ("sv", "p357", r"punkterna 41–43", "gl#EBA/GL/2023/06#41-43", None),
    ("en", "p357", r"paragraphs 41 to 43", "gl#EBA/GL/2023/06#41-43", None),
    ("sv", "fn43", r"avsnitt II(?=\.)", "gl#EBA/GL/2023/06#II", None),
    ("en", "fn52", r"Section II(?=\.)", "gl#EBA/GL/2023/06#II", None),
    ("sv", "p423", r"punkterna 41–43", "gl#EBA/GL/2023/06#41-43", None),
    ("en", "p423", r"paragraphs 41-43", "gl#EBA/GL/2023/06#41-43", None),
    ("sv", "p482", r"avdelning 8", "gl#EBA/GL/2021/15#8", None),
    ("en", "p482", r"section 8", "gl#EBA/GL/2021/15#8", None),
    ("sv", "p508", r"avdelning 5", "gl#EBA/GL/2021/05#V", REPLACED),
    ("en", "p508", r"Title 5", "gl#EBA/GL/2021/05#V", REPLACED),
    ("sv", "p508", r"avsnitt 7", "gl#EBA/GL/2021/05#7", REPLACED),
    ("en", "p508", r"section 7", "gl#EBA/GL/2021/05#7", REPLACED),
    ("sv", "p509", r"punkt 90 g", "gl#EBA/GL/2021/05", MISSING),
    ("en", "p509", r"paragraph 90\(g\)", "gl#EBA/GL/2021/05", MISSING),
    ("sv", "p526", r"avdelning III kapitel 1(?= i direktivet)", "dcrd-h-tis_III.cpt_1", None),
    ("en", "p526", r"Title III, Chapter 1(?= of the Directive)", "dcrd-h-tis_III.cpt_1", None),
]
# Uppräkningar av led i artikel 104.1 som bryts av rader eller saknar en parentes.
MEASURES = [("tab5", "bdefgjlmn"), ("tab9", "bdefjlmn"), ("tab16", "achij")]
# Dokument som texten bara nämner med nummer. Rubrikerna är utgivarens. Där riktlinjerna
# själva anger en svensk rubrik används den.
GUIDES = {
    "EBA/GL/2022/03": ("Riktlinjer om gemensamma förfaranden och metoder för översyns- och utvärderingsprocessen (ÖUP) och stresstester för tillsynsändamål", "Guidelines on common procedures and methodologies for the supervisory review and evaluation process (SREP) and supervisory stress testing"),
    "EBA/GL/2017/05": ("Riktlinjer om IKT-riskbedömning inom ramen för ÖUP", "Guidelines on ICT risk assessment under the SREP"),
    "EBA/GL/2020/09": ("", "Guidelines on the treatment of structural FX"),
    "EBA/GL/2018/04": ("Riktlinjer för institutens stresstester", "Guidelines on institutions’ stress testing"),
    "EBA/GL/2021/15": ("Riktlinjer för samarbete för bekämpning av penningtvätt och finansiering av terrorism", "Guidelines on cooperation and information exchange between prudential supervisors, AML/CFT supervisors and financial intelligence units"),
    "EBA/GL/2021/16": ("Riktlinjer om egenskaperna hos en riskbaserad metod för tillsyn på områdena penningtvätt och finansiering av terrorism", "Guidelines on the characteristics of a risk-based approach to anti-money laundering and terrorist financing supervision"),
    "EBA/GL/2015/07": ("Riktlinjer om tolkningen av de omständigheter under vilka ett institut ska anses fallera eller sannolikt komma att fallera enligt artikel 32.6 i direktiv 2014/59/EU", "Guidelines on the interpretation of the different circumstances when an institution shall be considered as failing or likely to fail under Article 32(6) of Directive 2014/59/EU"),
    "EBA/GL/2015/03": ("Riktlinjer om utlösande mekanismer för användning av åtgärder för tidigt ingripande", "Guidelines on triggers for use of early intervention measures"),
    "EBA/GL/2025/04": ("", "Guidelines on environmental scenario analysis"),
    "EBA/GL/2021/05": ("Riktlinjer för intern styrning", "Guidelines on internal governance (second revision)"),
    "EBA/GL/2021/06": ("", "Joint ESMA and EBA Guidelines on the assessment of the suitability of members"),
    "EBA/GL/2021/04": ("", "Guidelines on sound remuneration policies (second revision)"),
    "EBA/GL/2016/10": ("Riktlinjer för information om IKU och ILU (tidigare benämningar för ICAAP och ILAAP) som samlas in inom ramen för ÖUP", "Guidelines on ICAAP and ILAAP information collected for SREP purposes"),
    "EBA/GL/2022/05": ("", "Guidelines on policies and procedures in relation to compliance management and the role and responsibilities of the AML/CFT Compliance Officer"),
    "EBA/GL/2024/14": ("Riktlinjer för interna strategier, förfaranden och kontroller för att säkerställa genomförandet av unionens restriktiva åtgärder och nationella restriktiva åtgärder", "Guidelines on internal policies, procedures and controls to ensure the implementation of Union and national restrictive measures"),
    "EBA/GL/2023/06": ("Riktlinjer för den totala återhämtningskapaciteten vid återhämtningsplanering", "Guidelines on overall recovery capacity in recovery planning"),
    "EBA/GL/2026/03": ("", "Guidelines on instruments for the capital endowment requirement for third-country branches"),
    "EBA/GL/2022/14": ("Riktlinjer utfärdade på grundval av artikel 84.6 i direktiv 2013/36/EU som specificerar kriterier för identifiering, utvärdering, hantering och reducering av risker som uppstår till följd av eventuella ändringar i räntesatser och för bedömning och övervakning av kreditspreadrisk i instituts verksamhet utanför handelslagret", "Guidelines issued on the basis of Article 84 (6) of Directive 2013/36/EU specifying criteria for the identification, evaluation, management and mitigation of the risks arising from potential changes in interest rates and of the assessment and monitoring of credit spread risk, of institutions’ non-trading book activities"),
    "JC/2024/36": ("Gemensamma riktlinjer om tillsynssamarbete och informationsutbyte mellan de europeiska tillsynsmyndigheterna och de behöriga myndigheterna enligt förordning (EU) 2022/2554", "Joint Guidelines on the oversight cooperation and information exchange between the ESAs and the competent authorities under Regulation (EU) 2022/2554"),
    "EBA/REP/2021/07": ("Övervakning av likviditetstäckningsgradens genomförande i EU – Andra rapporten", "Monitoring of liquidity coverage ratio implementation in the EU – Second report"),
    "EBA/REP/2023/29": ("", "Supervisory handbook on the validation of rating systems under the internal ratings based approach"),
}
GUIDE = re.compile(r"(?:EBA/(?:GL|REP)|JC|EBA)/\d{4}/\d{2}(?!\d)")
# Hela punkter och avsnitt i andra EBA-riktlinjer, ordagrant ur EBA:s svenska och engelska
# dokument. Rubriklistan för avdelning V och ordet före kolon i definitionerna är hämtade därifrån.
POINTS = json.loads((HERE / "eba.json").read_text("utf-8"))
ADDRESSES = POINTS.pop("adresser")

WIDE = re.compile("[\U00010000-\U0010ffff]")
SHORT = [
    (r"\bDORA(?:-förordningen)?\b", "32022R2554#"),
    (r"\bBRRD\b", "32014L0059#"),
    (r"\bCRR\b|\b[Kk]apitalkravsförordningen\b", "crr-top"),
    (r"\bCRD\b|\b[Kk]apitalkravsdirektivet\b", "dcrd-top"),
    (r"\b2013/36/EU\b", "dcrd-top"),
    (r"\b2014/59/EU\b", "32014L0059#"),
    (r"\b2004/109/E[GC]\b", "32004L0109#"),
]


def reviewed(texts):
    for lang, record, pattern, key, note in REVIEWED:
        found = list(re.finditer(pattern, texts[lang, record]))
        if not found:
            raise SystemExit(f"Granskad hänvisning saknas: {lang} {record} {pattern}")
        for m in found:
            group = 1 if m.re.groups else 0
            yield lang, record, m.start(group), m[group], key, note
    for record, letters in MEASURES:
        text = texts["en", record]
        start = text.index("Article 104(1)")
        at = start
        for letter in letters:
            m = re.compile(rf"\({letter}\)?").search(text, at)
            begin = start if letter == letters[0] else m.start()
            yield "en", record, begin, text[begin : m.end()], "dcrd-104-1-" + letter, None
            at = m.end()


ORDER = ["första", "andra", "tredje", "fjärde", "femte", "sjätte", "sjunde", "åttonde", "nionde"]


def number(key, lang):
    """"104-1-a" blir "Artikel 104.1 a" eller "Article 104(1)(a)"."""
    # Den tekniska nivån 0 står för artiklar utan numrerade punkter.
    first, *rest = [x for i, x in enumerate(key.split("-")) if not (i == 1 and x == "0")]
    if lang == "sv":
        text = first
        for part in rest:
            if re.fullmatch(r"st\d", part):
                part = ORDER[int(part[2]) - 1] + " stycket"
            text += ("." if part[0].isdigit() else " ") + part
        return "Artikel " + text
    return "Article " + first + "".join(f"({part})" for part in rest)


def act_name(code, lang):
    m = re.fullmatch(r"[03](\d{4})([RLD])(\d{4})(?:-\d+)?", code)
    year, kind, nr = m[1], m[2], str(int(m[3]))
    word = {"R": ("förordning", "Regulation"), "L": ("direktiv", "Directive"), "D": ("beslut", "Decision")}
    name = word[kind][lang == "en"]
    if kind == "R":
        if int(year) < 2015:
            middle = ("(EG) nr", "(EC) No") if int(year) < 2010 else ("(EU) nr", "(EU) No")
            return f"{name} {middle[lang == 'en']} {nr}/{year}"
        return f"{name} (EU) {year}/{nr}"
    if int(year) >= 2015:
        return f"{name} (EU) {year}/{nr}"
    union = "EU" if int(year) >= 2010 else ("EG", "EC")[lang == "en"]
    if int(year) < 1993:
        return f"{name} {year[2:]}/{nr}/" + ("EEG", "EEC")[lang == "en"]
    return f"{name} {year}/{nr}/{union}"


def opening(text, limit=2500):
    """Början av en lång text, tydligt avkortad. Länken går till hela texten."""
    if len(text) <= limit:
        return text
    return text[: max(text.rfind("\n", 0, limit), text.rfind(". ", 0, limit) + 1)] + "\n[…]"


def day(source):
    m = re.search(r"-(\d{4})(\d\d)(\d\d)$", source)
    return "-".join(m.groups()) if m else ""


def edition(code):
    if code == "32013L0036":
        return LATER
    return f"{code}@{AS_OF[code]}" if code in AS_OF else code


def packs(irk, needs, cache):
    """Hämta de citerade akterna med IRK-läsarens verktyg."""
    spec = importlib.util.spec_from_file_location("externa", irk / "tools/externa.py")
    tool = importlib.util.module_from_spec(spec)
    sys.path.insert(0, str(irk / "tools"))
    spec.loader.exec_module(tool)
    tool.ROOT = cache / "oup"
    (tool.ROOT / "app/lasning").mkdir(parents=True, exist_ok=True)
    need = cache / "oup-behov.json"
    need.write_text(json.dumps({k: sorted(v) for k, v in needs.items()}), "utf-8")
    sys.argv = ["externa.py", str(need), "--cache", str(cache)]
    tool.main()
    folder = tool.ROOT / "data/externa"
    return {
        code: json.loads(gzip.decompress((folder / f"{code}.json.gz").read_bytes()))
        for code in needs
        if (folder / f"{code}.json.gz").is_file()
    }


def build(irk, cache, show):
    originals = {}
    for r in records():
        text = r["text"]["text"] if r["id"].startswith("fn") else r["text"]
        originals[r["lang"], r["id"]] = text
    sources = list(virtual())
    server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Quiet, directory=irk))
    Thread(target=server.serve_forever, daemon=True).start()
    with sync_playwright() as pw:
        binary = os.getenv("CHROME")
        launch = {"executable_path": binary} if binary else {"channel": "chrome"}
        browser = pw.chromium.launch(**launch)
        page = browser.new_page()
        page.goto(f"http://127.0.0.1:{server.server_port}/")
        page.wait_for_function('!!window.__rl && !document.querySelector("#loading")', timeout=60000)
        # Matematiska tecken räknas som två i JavaScript. Ett ersättningstecken håller lägena lika.
        rows = [{**r, "id": i, "text": WIDE.sub("\ufffd", r["text"])} for i, (r, _) in enumerate(sources)]
        parsed = page.evaluate(PARSE, {"records": rows, "names": NAMES})
        links = {key: [] for key in originals}

        def add(lang, record, at, phrase, key, note=None):
            here = links[lang, record]
            if not any(a < at + len(phrase) and at < a + len(p) for a, p, *_ in here):
                here.append((at, phrase, key, note and note.get(lang)))

        for lang, record, at, phrase, key, note in reviewed(originals):
            add(lang, record, at, phrase, key, note)
        dropped = []
        # Bilagans egna rättsaktsrubriker före den löpande texten.
        order = sorted(parsed["out"], key=lambda x: sources[x[1]][0]["text"] not in CARDS)
        for lang, i, at, phrase, kind, target, *extra in order:
            r, places = sources[i]
            extra += [""] * (2 - len(extra))
            if target.startswith("EBA-"):
                # EBA:s egna riktlinjer har texten i eba.json och länkas nedan.
                continue
            if kind == "xe" or target.startswith("x3"):
                key = target.lstrip("x") + "#" + (extra[0] if kind == "xe" else "")
            elif target == "hval":
                continue
            elif kind == "xa":
                key = target + "-top"
            elif extra[1]:
                dropped.append((lang, r["id"], phrase, "närmaste nivå " + target))
                continue
            elif branch := BRANCHES.match(target):
                key = "32013L0036#" + branch[1]
            else:
                key = target + (".." + extra[0] if extra[0] else "")
            for spot, piece in place(at, phrase, places, originals[lang, r["id"]]):
                add(lang, r["id"], spot, piece, key)
        # Tolken hoppar över stycken utan siffror. Rättsakternas namn länkas även där.
        for (lang, record), text in originals.items():
            for pattern, key in SHORT:
                for m in re.finditer(pattern, text):
                    add(lang, record, m.start(), m[0], key)
        for (lang, record), text in originals.items():
            for m in GUIDE.finditer(text):
                name = m[0].replace("EBA/20", "EBA/GL/20")
                if name == "EBA/GL/2026/06":
                    continue
                more = re.match(r"\s*\((?:punkt|paragraph)\s*7", text[m.end() :])
                phrase = m[0] + (more[0] if more and "\n" not in more[0] else "")
                add(lang, record, m.start(), phrase, "gl#" + name + ("#7" if more else ""))
        # Reglerna om filialer från tredjeland gäller från den 11 januari 2027.
        keys = {(lang, key) for (lang, _), rows in links.items() for _, _, key, _ in rows}
        # Den engelska texten saknar ibland styckets egen adress. Då visas hela punkten.
        keys |= {(lang, re.sub(r"-st\d+$", "", key)) for lang, key in keys}
        own = [[k, lang] for lang, k in keys if re.match("d?crr-|dcrd-", k)]
        needs, external = {}, []
        for lang, key in keys:
            if key[0].isdigit():
                code, ref = key.split("#")
                pack = edition(code)
                needs.setdefault(pack, set()).add(ref or "1")
                external.append([pack, ref, lang])
            elif "-h-" in key and lang == "en" and key != "crr-h-prt_VII":
                # IRK-läsaren har rubriker på svenska. De engelska hämtas ur samma lydelse.
                doc, ref = key.split("-h-")
                pack = REPEALED if "tis_IV.cpt_5" in ref else CONSOLIDATED[doc]
                needs.setdefault(pack, set()).add("h|" + ref)
        content = packs(irk, needs, cache)
        got = page.evaluate(TEXTS, {"wanted": {"own": own, "ext": external}, "packs": content})
        browser.close()
    server.shutdown()
    texts = {}
    for lang, key in sorted(keys):
        if key in POINTS:
            texts.setdefault(key, {})[lang] = POINTS[key][lang]
        elif key.startswith("gl#"):
            name = key.split("#")[1]
            sv, en = GUIDES[name]
            body = (sv if lang == "sv" and sv else en) + "."
            url = "https://www.eba.europa.eu/publications-and-media/publications?text=" + name
            if name in ADDRESSES:
                url = ADDRESSES[name][lang == "en"]
            texts.setdefault(key, {})[lang] = [name, "", body, url]
        elif key[0].isdigit():
            code, ref = key.split("#")
            pack = edition(code)
            hit = got["ext"].get(f"{pack}#{ref}|{lang}")
            if not hit:
                dropped.append((lang, key, "", "saknas i källan"))
                continue
            head, body, exact, title, source = hit
            name = act_name(code, lang)
            link = f"https://eur-lex.europa.eu/legal-content/{lang.upper()}/TXT/?uri=CELEX:{source}"
            if not ref:
                label = title
                body = number("1", lang) + (" · " + head if head else "") + "\n" + opening(body)
            elif ref.startswith("h|"):
                label, _, body = body.partition("\n")
                label += " · " + name
            else:
                shown = ref if exact else ref.split("-")[0]
                label = number(shown, lang) + (" i " if lang == "sv" else " of ") + name
                body = (head + "\n" if head else "") + body
            texts.setdefault(key, {})[lang] = [label, day(source), body, link]
        else:
            hit = got["own"].get(f"{key}|{lang}")
            if not hit or not hit[1]:
                dropped.append((lang, key, "", "saknas i IRK-läsaren"))
                continue
            head, body, ended = hit
            first, _, last = key.partition("..")
            code = "32013R0575" if first.startswith("crr") else "32013L0036"
            name = act_name(code, lang)
            if first.endswith("-top"):
                label, body = name, opening(body)
            elif "-h-" in first:
                if lang == "en":
                    doc, ref = first.split("-h-")
                    pack = REPEALED if "tis_IV.cpt_5" in ref else CONSOLIDATED[doc]
                    # Verktyget skiljer inte PART SEVEN från PART SEVEN A.
                    seven = [[0, "PART SEVEN. LEVERAGE"]] if ref == "prt_VII" else None
                    head = (seven or content[pack]["en"]["h|" + ref])[0][1]
                label = head + " · " + name
            else:
                label = number(first.split("-", 1)[1], lang)
                if last:
                    label += "–" + number(last.split("-", 1)[1], lang).split(" ", 1)[1]
                label += (" i " if lang == "sv" else " of ") + name
                body = (head + "\n" if head else "") + body
            texts.setdefault(key, {})[lang] = [label, "till " + ended if ended else EDITION[code], body, IRK + "#" + first]
    out, used = {"sv": {}, "en": {}}, set()
    for (lang, record), rows in links.items():
        found = []
        for at, phrase, key, note in sorted(rows, key=lambda x: x[0]):
            if lang not in texts.get(key, {}):
                key = re.sub(r"-st\d+$", "", key)
            if lang not in texts.get(key, {}):
                raise SystemExit(f"Text saknas: {lang} {record} {phrase} {key}")
            used.add((lang, key))
            at += len(WIDE.findall(originals[lang, record][:at]))
            found.append([at, phrase, key] + ([note] if note else []))
        if found:
            out[lang][record] = found
    texts = {k: {g: x for g, x in v.items() if (g, k) in used} for k, v in texts.items()}
    texts = {k: v for k, v in texts.items() if v}
    script = "// Skapad av hanvisningar.py. Texterna är ordagranna utdrag ur källorna.\n"
    script += "const externalRefs=" + json.dumps(out, ensure_ascii=False, separators=(",", ":")) + ";\n"
    script += "const externalTexts=" + json.dumps(texts, ensure_ascii=False, separators=(",", ":"), sort_keys=True) + ";\n"
    (HERE / "hanvisningar.js").write_text(script.replace("</", "<\\/"), "utf-8", newline="\n")
    print({k: sum(map(len, v.values())) for k, v in out.items()}, "länkar", len(texts), "mål", len(script) // 1024, "kB")
    for row in dropped:
        print("Olänkad:", *row)
    for lang, i, phrase, around in parsed["open"]:
        r = sources[i][0]
        if not re.match(r"(?i)avd|avsn|title|sect|bilag|annex|\d+(?:\.\d)?$|kapitel 8", phrase):
            at = originals[lang, r["id"]].find(phrase)
            if not any(a <= at < a + len(p) for a, p, *_ in links[lang, r["id"]]):
                print("Utan mål:", lang, r["id"], phrase, "|", around[-110:])
    if show:
        for lang, record in links:
            for a, p, k, n in sorted(links[lang, record], key=lambda x: x[0]):
                print(lang, record, repr(p), k, n or "")


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    cli.add_argument("irk", type=Path)
    cli.add_argument("--cache", type=Path, required=True)
    cli.add_argument("--lista", action="store_true")
    options = cli.parse_args()
    options.cache.mkdir(parents=True, exist_ok=True)
    build(options.irk.resolve(), options.cache.resolve(), options.lista)
