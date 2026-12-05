"""Render independent textbook levels from manuels/<level>/unit-XX/lesson.json."""
import json
import re
from html import escape as esc

LABELS = {'rules':'規則','pattern':'句型','explanation_zh_tw':'說明','meaning_en':'English','meaning_zh_tw':'意思','auxiliary_conjugations':'助動詞變位','etre_verbs':'Être 組動詞','past_participles':'過去分詞','affirmative_negative_pairs':'肯定／否定','conjugations':'變位','subjects':'主詞','supplement_zh_tw':'補充','grammar_notes':'文法提示','key_expressions':'重點表達','key_grammar':'文法重點','affirmative':'肯定','negative':'否定'}
META = {'id','example_origin','content_origin','translation_status','highlights'}

def rich(value):
    if value is None or value == [] or value == {}: return ''
    if isinstance(value, str): return esc(value)
    if isinstance(value, list): return '<ul class="book-points">'+''.join('<li>'+rich(v)+'</li>' for v in value)+'</ul>'
    if isinstance(value, dict):
        if 'fr' in value:
            return f'<span lang="fr">{esc(value["fr"])}</span><span class="gloss" lang="en">{esc(value.get("en", ""))}</span><span class="gloss">{esc(value.get("zh_tw", ""))}</span>'
        return '<dl class="book-facts">'+''.join(f'<div><dt>{esc(LABELS.get(k,k))}</dt><dd>{rich(v)}</dd></div>' for k,v in value.items() if k not in META and v not in (None,[],{}))+'</dl>'
    return esc(str(value))

def sources(site):
    base=site/'manuels'
    return [base/'catalog.json', *sorted(base.glob('*/unit-*/lesson.json'))] if (base/'catalog.json').exists() else []

def arrow():
    return '<span class="card-action" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none"><path d="M3.25 8h9m-3.5-3.5L12.25 8l-3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'

def progress_attributes(d, level):
    n=f'{int(d["unit_id"]):02d}'
    colors=level.get('reading_colors', ['#D9A6AA'])
    color=colors[(int(n)-1) % len(colors)]
    if not re.fullmatch(r'#[0-9a-fA-F]{6}', color):
        raise ValueError('Invalid reading palette color')
    namespace=f'textbook-{level["id"]}-unit-{n}'
    return f'data-reading-unit="{esc(namespace)}" style="--reading-color: {color}"'


def card(d,level,prefix=''):
    n=f'{int(d["unit_id"]):02d}'
    return f'<li><a class="unit-card" {progress_attributes(d, level)} data-reading-ids="{esc(json.dumps([doc['id'] for doc in d['readings']]))}" href="{prefix}manuels/{level["id"]}/unit-{n}/index.html"><span class="card-top"><span class="unit-icon course-number">{n}</span><span class="unit-number">{esc(level["level"])} · UNIT {n}</span></span><h3 lang="fr">{esc(d["title_fr"])}</h3><p class="unit-description">{esc("、".join(d["learning_objectives"][:2]))}</p>{arrow()}</a></li>'

def dialogue_lines(html, speakers):
    """Break at declared speaker labels without changing text or reading-pair targets."""
    if not speakers:
        return html
    labels = "|".join(re.escape(esc(speaker)) for speaker in sorted(speakers, key=len, reverse=True))
    html = re.sub(r"(?<!\w)(?:" + labels + r")\s*[:：]", lambda match: '<br class="dialogue-turn">' + match.group(0), html)
    # The first turn already starts at the beginning of the paragraph.
    return re.sub(r'^((?:<span[^>]*>)+)<br class="dialogue-turn">', r'\1', html, count=1)


def focused_reading_texts(doc, api):
    groups = doc.get('focus_pairs')
    if not groups:
        return api['reading_texts']({'title': doc['title_fr'], 'pairs': doc['pairs']})
    if len(groups) != len(doc['pairs']):
        raise ValueError(f"Invalid focus pairs in {doc['id']}")
    french, english = [], []
    for i, (original, parts) in enumerate(zip(doc['pairs'], groups)):
        if any(''.join(part[lang] for part in parts) != original[lang] for lang in (0, 1)):
            raise ValueError(f"Focus pairs changed source text: {doc['id']}:{i}")
        fr, en = [], []
        for j, (source, translation) in enumerate(parts):
            target = f'reading-en-{i}-focus-{j}'
            fr.append(f'<span class="reading-focus" role="button" tabindex="0" aria-pressed="false" aria-controls="{target}">{esc(source)}</span>')
            en.append(f'<span id="{target}" data-focus-target>{esc(translation)}</span>')
        # Outer IDs and text offsets stay stable for saved manual annotations.
        french.append(f'<span class="reading-source" aria-controls="reading-en-{i}">'+''.join(fr)+'</span>')
        english.append(f'<span id="reading-en-{i}">'+''.join(en)+'</span>')
    return ' '.join(french), ' '.join(english)


def reading(doc,api,opened):
    fr,en=focused_reading_texts(doc,api)
    prefix=doc['id']+'-en-'
    fr=fr.replace('reading-en-',esc(prefix));en=en.replace('reading-en-',esc(prefix))
    speakers=doc.get('dialogue_speakers', {})
    if not speakers:
        pattern = re.compile(r"(?:^|[.!?…»]\s+)([A-ZÀ-ÖØ-Þ][\wÀ-ÿ’'-]*(?:\s+[\wÀ-ÿ’'-]+){0,4})\s*[:：]")
        candidates = {lang: [m.group(1) for part in doc['segments'] for m in pattern.finditer(part[lang])] for lang in ('fr', 'en')}
        repeated = any(candidates['fr'].count(label) > 1 for label in candidates['fr'])
        if repeated or 'dialogue' in doc.get('type', ''):
            speakers = {lang: list(dict.fromkeys(labels)) for lang, labels in candidates.items()}
    fr=dialogue_lines(fr, speakers.get('fr', []))
    en=dialogue_lines(en, speakers.get('en', []))
    chinese=''.join(f'<p>{esc(x.get("zh_tw", ""))}</p>' for x in doc['segments'])
    notes=''.join(f'<h4>{LABELS[k]}</h4>{rich(doc[k])}' for k in ['grammar_notes','key_expressions','key_grammar'] if doc.get(k))
    return f'''<div class="book-read-document"><details class="book-document" id="{esc(doc['id'])}" {'open' if opened else ''}>
      <summary><span class="word-meta">{esc(doc.get('document_label',''))}</span><strong lang="fr">{esc(doc['title_fr'])}</strong></summary>
      <article class="study-card reading"><div class="reading-pair"><div lang="fr"><p>{fr}</p></div><div class="reading-english" lang="en"><p class="word-meta">English</p><p>{en}</p></div></div><details class="book-translation"><summary>中文翻譯</summary>{chinese}</details>{notes}</article></details><button class="reading-mark" type="button" data-reading-id="{esc(doc['id'])}" aria-controls="{esc(doc['id'])}" aria-pressed="false" aria-label="標記為已閱讀"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path class="reading-check" d="m8 12 3 3 5-6"/></svg></button></div>''' 

def grammar(g,api):
    examples=''.join(f'<li><span lang="fr">{api["highlighted_example"](e)}</span><span class="gloss" lang="en">{esc(e["en"])}</span><span class="gloss">{esc(e.get("zh_tw", ""))}</span></li>' for e in g['examples'])
    extras=''.join(f'<h4>{LABELS.get(k,k)}</h4>{rich(v)}' for k,v in g.items() if k not in META|{'title_fr','title_en','title_zh_tw','explanation_zh_tw','examples','common_mistakes'} and v)
    mistakes=''.join(f'<p class="mistake"><del lang="fr">{esc(x["incorrect"])}</del> → <span lang="fr">{esc(x["correct"])}</span><span class="gloss">{esc(x.get("why_zh_tw", ""))}</span></p>' for x in g.get('common_mistakes',[]))
    return f'<details class="study-card grammar-card" id="{esc(g["id"])}"><summary><strong lang="fr">{esc(g["title_fr"])}</strong><span class="gloss">{esc(g.get("title_zh_tw", ""))}</span></summary><div class="study-content"><p>{esc(g["explanation_zh_tw"])}</p>{extras}<ul class="grammar-examples">{examples}</ul>{mistakes}</div></details>'

def unit_page(d,level,units,index,api):
    n=f'{int(d["unit_id"]):02d}';lid=level['id'];home=f'../../../index.html?mode=textbooks&level={lid}#textbooks-title'
    readings=''.join(reading(x,api,i==0) for i,x in enumerate(d['readings']))
    vocabulary=[]
    for v in d['vocabulary']:
        gender={'feminine':'nom féminin','masculine':'nom masculin'}.get(v.get('gender'),v.get('part_of_speech',''))
        sample=v.get('example') or {};item={**v,'zh_TW':v['zh_tw'],'pos':gender,'example_fr':sample.get('fr'),'example_zh_TW':sample.get('zh_tw')}
        html=api['vocabulary_card'](item)
        if sample.get('en'):html=html.replace('</div>',f'<p class="gloss" lang="en">{esc(sample["en"])}</p></div>',1)
        vocabulary.append(html)
    grammars=''.join(grammar(g,api) for g in d['grammar'])
    expressions=''.join(f'<li class="study-card expression" id="{esc(e["id"])}">{rich(e)}'+(f'<div class="book-example">{rich(e["example"])}</div>' if e.get('example') else '')+'</li>' for e in d['expressions'])
    communication=''.join(f'<article class="study-card" id="{esc(c["id"])}"><h3 lang="fr">{esc(c["function_fr"])}</h3><p class="gloss">{esc(c["function_zh_tw"])}</p>{rich(c["patterns"])}</article>' for c in d['communication'])
    neighbors=[]
    for label,i in [('← 上一單元',index-1),('下一單元 →',index+1)]:
        if 0<=i<len(units):neighbors.append(f'<a class="course-button" href="../unit-{int(units[i]["unit_id"]):02d}/index.html">{label} · {esc(units[i]["title_fr"])}</a>')
    return f'''<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(d['title_fr'])}｜{esc(level['title'])}｜Le Carnet de Pingo</title><link rel="icon" href="../../../assets/pingo.png"><link rel="stylesheet" href="../../../assets/notebook.css"><link rel="stylesheet" href="../../../assets/unit-navigation.css"><link rel="stylesheet" href="../../../assets/course.css"><link rel="stylesheet" href="../../../assets/course-focus.css"><link rel="stylesheet" href="../../../assets/textbooks.css"><script src="../../../assets/course-reading.js?v=20261202-focus" defer></script><script src="../../../assets/course-focus.js" defer></script><script src="../../../assets/reading-progress.js" defer></script><link rel="stylesheet" href="../../../assets/text-annotations.css"><script src="../../../assets/text-annotations.js" defer></script></head><body>
<nav class="notebook-return" aria-label="課本"><a href="{home}" aria-label="返回課本首頁" title="課本首頁"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m7-7-7 7 7 7"/></svg><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9"/></svg></a></nav><main class="page lesson-page" data-focus-unit="textbook-{lid}-unit-{n}" {progress_attributes(d, level)}><header class="lesson-head"><p class="lesson-number">{esc(level['title'])} · UNIT {n}</p><h1 lang="fr">{esc(d['title_fr'])}</h1><p class="lesson-topics">{esc(' ・ '.join(d['learning_objectives']))}</p></header>
<nav class="lesson-nav" aria-label="單元章節"><a href="#lecture">文章</a><a href="#vocabulaire">單字</a><a href="#grammaire">文法</a><a href="#expressions">實用句型</a><a href="#communication">溝通表達</a></nav>
<section class="lesson-section" id="lecture"><h2 class="section-heading">Lectures</h2><div class="book-documents">{readings}</div></section>
<section class="lesson-section" id="vocabulaire"><h2 class="section-heading">單字</h2><div class="study-grid">{''.join(vocabulary)}</div></section>
{api['render_grammar_section'](grammars)}
<section class="lesson-section" id="expressions"><h2 class="section-heading">實用句型</h2><ul class="study-grid">{expressions}</ul></section>
<section class="lesson-section" id="communication"><h2 class="section-heading">溝通表達</h2><div class="study-stack">{communication}</div></section><nav class="lesson-neighbors" aria-label="相鄰單元">{' '.join(neighbors)}</nav></main></body></html>'''

def build_textbooks(site,home,api):
    catalog=site/'manuels/catalog.json'
    if not catalog.exists():return home,{}
    catalog_data=json.loads(catalog.read_text());levels=catalog_data['levels'];panels=[];pages={};options=[]
    for level in levels:
        level={**level, 'reading_colors':catalog_data.get('reading_palette', {}).get('colors') or ['#D9A6AA']}
        lid=level['id']
        if not re.fullmatch(r'[a-z0-9-]+',lid):raise ValueError('Invalid textbook level')
        paths=sorted((site/'manuels'/lid).glob('unit-*/lesson.json'))
        units=[json.loads(p.read_text()) for p in paths]
        if len({d['unit_id'] for d in units})!=len(units):raise ValueError('Duplicate textbook unit')
        for i,(p,d) in enumerate(zip(paths,units)):
            if p.parent.name!=f'unit-{int(d["unit_id"]):02d}':raise ValueError('Textbook unit/folder mismatch')
            pages[p.with_name('index.html')]=unit_page(d,level,units,i,api)
        cards=''.join(card(d,level) for d in units)
        options.append(f'<option value="{esc(lid)}">{esc(level["title"])}</option>')
        panels.append(f'<div data-book-level="{esc(lid)}"><ul class="unit-list">{cards}</ul></div>')
        pages[site/'manuels'/lid/'index.html']=f'<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{esc(level["title"])}｜Le Carnet de Pingo</title><link rel="stylesheet" href="../../assets/notebook.css"><link rel="stylesheet" href="../../assets/textbooks.css"><script src="../../assets/reading-progress.js" defer></script><link rel="stylesheet" href="../../assets/text-annotations.css"><script src="../../assets/text-annotations.js" defer></script></head><body><main class="page"><section class="intro"><h1>{esc(level["title"])}</h1></section><p><a href="../../index.html?mode=textbooks&level={lid}">← Le Carnet de Pingo</a></p><ul class="unit-list">'+''.join(card(d,level,'../../') for d in units)+'</ul></main></body></html>'
    content='<div class="book-level-control"><label for="textbook-level">課本等級</label><select id="textbook-level">'+''.join(options)+'</select></div>'+''.join(panels)
    start,end='<!-- TEXTBOOKS:START -->','<!-- TEXTBOOKS:END -->'
    if home.count(start)!=1 or home.count(end)!=1:raise ValueError('Missing textbook home markers')
    before,rest=home.split(start);_,after=rest.split(end)
    return before+start+content+end+after,pages
