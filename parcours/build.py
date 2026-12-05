"""Build the static course pages and home cards from the local JSON files."""
import argparse
import json
import re
import sys
from functools import partial
from html import escape
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import NamedTemporaryFile
from threading import Lock
from urllib.parse import urlsplit
from textbook import build_textbooks, sources as textbook_sources

COURSE = Path(__file__).resolve().parent
SITE = COURSE.parent
RESOURCES = SITE / "ressources"
START = "<!-- COURSE:START -->"
END = "<!-- COURSE:END -->"


def read_json(path):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as error:
        raise ValueError(f"{path.relative_to(SITE)}: {error}") from error


def lesson_paths():
    folders = [path for path in COURSE.iterdir()
               if path.is_dir() and re.fullmatch(r"unit-\d{2,}", path.name)]
    return [path / "lesson.json" for path in sorted(folders, key=lambda path: int(path.name[5:]))]


def folder(unit):
    return unit["id"].replace("_", "-")


def number(unit):
    return unit["id"].split("_")[1]


def quiz(questions, label):
    fields = []
    for i, (prompt, options, correct) in enumerate(questions, 1):
        if len(options) < 2 or len(set(options)) != len(options) or not 0 <= correct < len(options):
            raise ValueError(f"Invalid options or answer: {prompt}")
        choices = "\n".join(
            f'<label class="quiz-option"><input type="radio" name="q{i}" value="{j}" required>'
            f'<span lang="fr">{escape(option)}</span></label>'
            for j, option in enumerate(options)
        )
        fields.append(f"""
        <fieldset class="quiz-question" data-correct="{correct}">
          <legend>{i}. {escape(prompt)}</legend>
          {choices}
          <p class="quiz-feedback" hidden></p>
        </fieldset>""")
    return f"""
      <form class="course-quiz" aria-label="{escape(label)}">
        {"".join(fields)}
        <div class="quiz-actions">
          <button class="course-button course-button-primary" type="submit">查看結果</button>
          <button class="course-button" type="reset">重做</button>
        </div>
        <p class="quiz-score" role="status"></p>
      </form>"""


def vocabulary_details(item):
    base_example = (item.get("example_fr"), item.get("example_zh_TW"))
    examples = dict.fromkeys([base_example])
    translations = []
    seen_translations = {item["zh_TW"], item["en"]}
    for origin in item.get("sources", []):
        record = origin["record"]
        examples.setdefault((record.get("example_fr"), record.get("example_zh")))
        for field, lang in (("chinese", "zh-Hant"), ("english", "en")):
            translation = record.get(field)
            if translation and translation not in seen_translations:
                translations.append(f'<p class="gloss" lang="{lang}">{escape(translation)}</p>')
                seen_translations.add(translation)

    paragraphs = []
    for fr, zh in examples:
        if fr:
            paragraphs.append(f'<p lang="fr">{escape(fr)}</p>')
        if zh:
            paragraphs.append(f'<p class="gloss">{escape(zh)}</p>')
    if item.get("usage_notes"):
        paragraphs.append(f'<p class="gloss">{escape(item["usage_notes"])}</p>')
    return "".join(f"\n            {p}" for p in translations + paragraphs)


def vocabulary_card(item):
    part_of_speech = item["pos"]
    noun_gender = " ".join(part_of_speech.casefold().split()[:2])
    gender_class = {
        "nom féminin": "noun-feminine",
        "nom masculin": "noun-masculine",
    }.get(noun_gender)
    gender_attr = f' class="{gender_class}"' if gender_class else ""
    return f"""
        <details class="study-card" id="{escape(item['id'])}">
          <summary><span><strong lang="fr">{escape(item['fr'])}</strong>
            <span class="gloss">{escape(item['zh_TW'])}</span></span></summary>
          <div class="study-content">
            <p class="word-meta"><span lang="fr"{gender_attr}>{escape(part_of_speech)}</span>
              <span lang="en">{escape(item['en'])}</span></p>{vocabulary_details(item)}
          </div>
        </details>"""


def highlighted_example(example):
    sentence = example["fr"]
    chunks = []
    offset = 0
    for highlight in example.get("highlights", []):
        kind = highlight["kind"]
        fragment = highlight["text"]
        start = sentence.find(fragment, offset)
        if not fragment or start == -1 or kind not in {"structure", "form"}:
            raise ValueError(f"Invalid grammar highlight {highlight!r} in {sentence!r}")
        chunks.append(escape(sentence[offset:start]))
        chunks.append(f'<span class="grammar-{kind}">{escape(fragment)}</span>')
        offset = start + len(fragment)
    chunks.append(escape(sentence[offset:]))
    return "".join(chunks)


def gloss(text, lang=""):
    language = f' lang="{lang}"' if lang else ""
    return f'<span class="gloss"{language}>{escape(text)}</span>' if text else ""


def conjugation_tables(tables):
    rendered = []
    for table in tables:
        label = table.get("verb") or table.get("adjective") or "Formes"
        forms = table.get("forms", table)
        rows = []
        for subject, values in forms.items():
            if subject in {"verb", "adjective"}:
                continue
            values = values if isinstance(values, list) else [values]
            cells = "".join(f'<td lang="fr" class="grammar-form">{escape(value)}</td>' for value in values)
            rows.append(f'<tr><th scope="row" lang="fr">{escape(subject.replace("_", " "))}</th>{cells}</tr>')
        rendered.append(f'<div class="lesson-table-scroll" role="region" aria-label="{escape(label)}" tabindex="0">'
                        f'<table class="lesson-forms"><caption lang="fr">{escape(label)}</caption>'
                        f'<tbody>{"".join(rows)}</tbody></table></div>')
    return "".join(rendered)


def grammar_card(item, question, usage_only=False):
    examples = "\n".join(
        f'<li><span lang="fr">{highlighted_example(example)}</span>'
        f'{"" if usage_only else gloss(example["zh_TW"])}{gloss(example.get("en"), "en")}</li>'
        for example in item["examples"]
    )
    details = []
    for label, field in (("句型", "formation"), ("用法", "usage")):
        if item.get(field):
            details.append(f'<p><strong>{label}</strong> {escape(item[field])}</p>')

    for comparison in item.get("comparisons", []):
        if isinstance(comparison, str):
            details.append(f'<p><strong>比較</strong> {escape(comparison)}</p>')
        else:
            details.append(f'<p><strong>{escape(comparison["item"])}</strong> '
                           f'{escape(comparison["difference_zh"])}</p>')

    mistakes = []
    if item.get("common_mistake"):
        mistakes.append(f'<p class="mistake"><strong>常見錯誤</strong> {escape(item["common_mistake"])}</p>')
    for mistake in item.get("common_mistakes", []):
        if isinstance(mistake, str):
            mistakes.append(f'<p class="mistake"><strong>常見錯誤</strong> {escape(mistake)}</p>')
            continue
        mistakes.append(
            f'<p class="mistake"><strong>常見錯誤</strong> <del lang="fr">{escape(mistake["wrong"])}</del> '
            f'→ <span lang="fr">{escape(mistake["correct"])}</span> {escape(mistake["why_zh"])}</p>'
        )

    description = "".join(f"\n            {detail}" for detail in details)
    if item.get("conjugation_tables"):
        description += conjugation_tables(item["conjugation_tables"])
    if item.get("exceptions"):
        description += "".join(f'<p>{escape(text)}</p>' for text in item["exceptions"])
    feedback = "".join(f"\n            {mistake}" for mistake in mistakes)
    if usage_only:
        description = ""
        feedback = ""
    practice = f"\n            <h3>單點練習</h3>\n            {quiz([question], item['name'] + ' 單點練習')}" if question else ""
    return f"""
        <details class="study-card grammar-card" id="{escape(item['id'])}">
          <summary><strong lang="fr">{escape(item['name'])}</strong></summary>
          <div class="study-content">
            <p>{escape(item['explanation_zh_TW'])}</p>{description}
            <ul class="grammar-examples">{examples}</ul>{feedback}{practice}
          </div>
        </details>"""


def vocabulary_reference(ref):
    record = ref["source"]["record"]
    path = escape(ref["unit_id"].replace("_", "-"))
    entry_id = escape(ref["entry_id"])
    label = escape(ref["unit_id"].split("_")[1])
    return f"""
        <div class="study-card expression">
          <a href="../{path}/index.html#{entry_id}"><strong lang="fr">{escape(record["french"])}</strong></a>
          <span class="gloss">{escape(record["chinese"])}</span>
          <span class="word-meta" lang="en">{escape(record["english"])}</span>
          <span class="word-meta">參見 UNIT {label}</span>
        </div>"""


def expression_item(item):
    pattern = f'\n          <span class="word-meta" lang="fr">{escape(item["pattern"])}</span>' if item.get("pattern") else ""
    return f"""
        <li class="study-card expression" id="{escape(item['id'])}">
          <span class="word-meta">{escape(item['context_zh_TW'])}</span>
          <strong lang="fr">{escape(item['fr'])}</strong>
          <span class="gloss">{escape(item['zh_TW'])}</span>{gloss(item.get("en"), "en")}{pattern}
        </li>"""


def imported_examples(unit):
    cards = []
    for origin in unit.get("learning_notes", []):
        record = origin["record"]
        examples = []
        for item in record["examples"]:
            if isinstance(item, str):
                examples.append(f'<li lang="fr">{escape(item)}</li>')
            elif "optional_improvement" in item:
                for field, label in (("original", "原句"), ("optional_improvement", "可選表達")):
                    if item.get(field):
                        examples.append(f'<li><strong>{label}</strong> '
                                        f'<span lang="fr">{escape(item[field])}</span></li>')
            else:
                fr = escape(item.get("fr", item.get("raw", "")))
                examples.append(f'<li><span lang="fr">{fr}</span>'
                                f'{gloss(item.get("zh"))}{gloss(item.get("en"), "en")}</li>')
        example_list = '<ul class="grammar-examples">' + "".join(examples) + "</ul>" if examples else ""
        cards.append(f"""
        <li>
          <details class="study-card">
            <summary><strong>{escape(record['title'])}</strong></summary>
            <div class="study-content">
              <p>{escape(record['content_zh'])}</p>
              {example_list}
            </div>
          </details>
        </li>""")

    for origin in unit.get("corrections", []):
        record = origin["record"]
        cards.append(f"""
        <li class="study-card expression">
          <span class="word-meta">詞語訂正</span>
          <del lang="fr">{escape(record['original'])}</del>
          <strong lang="fr">{escape(record['corrected'])}</strong>
          <span class="gloss">{escape(record['explanation_zh'])}</span>
        </li>""")
    return "".join(cards)


def reading_texts(reading):
    pairs = reading.get("pairs")
    if not pairs:
        return escape(reading["fr"]), escape(reading.get("en", ""))

    french = []
    english = []
    for index, (source, translation) in enumerate(pairs):
        if not source.strip() or not translation.strip():
            raise ValueError(f"Empty reading segment in {reading['title']!r}")
        target_id = f"reading-en-{index}"
        french.append(
            f'<span class="reading-source" role="button" tabindex="0" '
            f'aria-pressed="false" aria-controls="{target_id}">{escape(source)}</span>'
        )
        english.append(f'<span id="{target_id}">{escape(translation)}</span>')
    return " ".join(french), " ".join(english)


def reading_section(reading):
    if not reading:
        return ""
    french_text, english_text = reading_texts(reading)
    english = ""
    if english_text:
        english = f"""
          <div class="reading-english" lang="en">
            <p class="word-meta">English</p>
            <p class="reading-title">{escape(reading.get("title_en", ""))}</p>
            <p>{english_text}</p>
          </div>"""
    return f"""    <section class="lesson-section" id="lecture">
      <h2 class="section-heading">主題文章</h2>
      <article class="study-card reading">
        <div class="reading-pair">
          <div>
            <h3 lang="fr">{escape(reading['title'])}</h3>
            <p lang="fr">{french_text}</p>
          </div>{english}
        </div>
        <details class="translation">
          <summary>中文翻譯</summary>
          <p class="gloss">{escape(reading['zh'])}</p>
        </details>
      </article>
    </section>
"""


def render_grammar_section(cards, navigation=""):
    return f"""    <section class="lesson-section" id="grammaire">
      <h2 class="section-heading">文法</h2>
      <p class="grammar-legend">
        <span><span class="grammar-structure">藍綠</span> 句型結構</span>
        <span><span class="grammar-form">酒紅</span> 字形與變位</span>
      </p>
{navigation}      <div class="study-stack">{cards}
      </div>
    </section>
""" if cards else ""


def unit_page(unit, activity, previous, following):
    title = escape(unit["title_fr"])
    title_zh = escape(activity["title_zh"])
    level = escape(unit["level"])
    reading = reading_section(activity.get("reading"))
    topics = " ・ ".join(map(escape, unit["topics_zh_TW"]))
    vocab = "".join(map(vocabulary_card, unit["vocabulary"]))
    vocab += "".join(map(vocabulary_reference, unit.get("vocabulary_refs", [])))
    grammar_questions = activity["grammar"]
    if not grammar_questions.keys() <= {item["id"] for item in unit["grammar"]}:
        raise ValueError(f"Grammar exercises do not match {unit['id']}")
    grammar = "".join(grammar_card(item, grammar_questions.get(item["id"])) for item in unit["grammar"])
    grammar_section = render_grammar_section(grammar)
    expressions = "".join(map(expression_item, unit["expressions"])) + imported_examples(unit)
    quiz_section = f"""    <section class="lesson-section" id="bilan">
      <h2 class="section-heading">綜合測驗</h2>
      <div class="study-card assessment">
        <p class="word-meta">筆記本補充練習</p>
        <p>{escape(activity['context'])}</p>
        {quiz(activity['quiz'], '單元綜合測驗')}
      </div>
    </section>
""" if activity.get("quiz") else ""
    nav_links = "\n".join(
        f'      <a href="#{anchor}">{label}</a>'
        for anchor, label, content in (
            ("lecture", "文章", reading),
            ("vocabulaire", "單字", vocab),
            ("grammaire", "文法", grammar_section),
            ("expressions", "實用句型", expressions),
            ("bilan", "綜合測驗", quiz_section),
        )
        if content
    )
    neighbors = []
    for label, neighbor in (("← 上一單元", previous), ("下一單元 →", following)):
        if neighbor:
            neighbors.append(f'<a class="course-button" href="../{folder(neighbor)}/index.html">'
                             f'{label} <span lang="fr">{escape(neighbor["title_fr"])}</span></a>')
    return f"""<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f2f2f2">
  <title>{title}｜Le Carnet de Pingo</title>
  <link rel="icon" type="image/png" href="../../assets/pingo.png">
  <link rel="stylesheet" href="../../assets/notebook.css">
  <link rel="stylesheet" href="../../assets/unit-navigation.css">
  <link rel="stylesheet" href="../../assets/course.css">
  <link rel="stylesheet" href="../../assets/course-focus.css">
  <script src="../../assets/course-quiz.js" defer></script>
  <script src="../../assets/course-reading.js" defer></script>
  <script src="../../assets/course-focus.js" defer></script>
</head>
<body>
  <nav class="notebook-return" aria-label="筆記本">
    <a href="../../index.html" aria-label="返回筆記本首頁" title="筆記本首頁"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5m7-7-7 7 7 7"/></svg><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9"/></svg></a>
  </nav>
  <main class="page lesson-page" data-focus-unit="{escape(unit["id"])}">
    <header class="lesson-head">
      <p class="lesson-number" lang="en">UNIT {number(unit)} · {level}</p>
      <h1 lang="fr">{title}</h1>
      <p class="lesson-topics">{topics}</p>
    </header>
    <nav class="lesson-nav" aria-label="單元章節">
{nav_links}
    </nav>
{reading}    <section class="lesson-section" id="vocabulaire">
      <h2 class="section-heading">單字</h2>
      <div class="study-grid">{vocab}
      </div>
    </section>
{grammar_section}    <section class="lesson-section" id="expressions">
      <h2 class="section-heading">實用句型</h2>
      <ul class="study-grid">{expressions}
      </ul>
    </section>
{quiz_section}    <nav class="lesson-neighbors" aria-label="相鄰單元">{" ".join(neighbors)}</nav>
  </main>
</body>
</html>
"""


def home_card(unit, activity):
    return f"""
          <li>
            <a class="unit-card" href="parcours/{folder(unit)}/index.html">
              <span class="card-top">
                <span class="unit-icon course-number" aria-hidden="true">{number(unit)}</span>
                <span class="unit-number" lang="en">UNIT {number(unit)}</span>
              </span>
              <h3 lang="fr">{escape(unit['title_fr'])}</h3>
              <p class="unit-description">{escape(activity['title_zh'])} · {"、".join(map(escape, unit['topics_zh_TW'][:2]))}</p>
              <span class="card-action" aria-hidden="true">
                <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
                  <path d="M3.25 8h9m-3.5-3.5L12.25 8l-3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
            </a>
          </li>"""


def formation_table(table):
    endings = "".join(
        f'<div><span lang="fr">{escape(subject)}</span><strong lang="fr" class="grammar-form">{escape(ending)}</strong></div>'
        for subject, ending in table["endings"]
    )
    rows = "".join(
        f'<tr><th scope="row" lang="fr">{escape(verb)}</th>'
        f'<td lang="fr" class="grammar-form">{escape(form)}</td><td lang="en">{escape(translation)}</td></tr>'
        for verb, form, translation in table["verbs"]
    )
    return f"""    <section class="conditionnel-formation lesson-section" aria-labelledby="formation-title">
      <h2 class="section-heading" id="formation-title">公式</h2>
      <div class="study-card formation-formula">
        <h3>{escape(table["formula_zh"])}</h3>
        <p lang="fr">{escape(table["formula_fr"])}</p>
        <div class="formation-endings">{endings}</div>
      </div>
      <table class="formation-verbs">
        <caption>今天老師提到的動詞</caption>
        <thead><tr><th scope="col">原形</th><th scope="col">Je（條件式）</th><th scope="col" lang="en">English</th></tr></thead>
        <tbody>{rows}</tbody>
      </table>
    </section>
"""


def resource_reference_table(table):
    rows = "".join(
        f'<tr><td lang="fr">{escape(row["prompt"])}</td>'
        f'<td lang="fr">{highlighted_example(row["answer"])}</td>'
        f'<td>{escape(row["zh_TW"])}{gloss(row["en"], "en")}</td></tr>'
        for row in table["rows"]
    )
    formula = highlighted_example(table["example"])
    return f"""    <section class="lesson-section" aria-labelledby="reference-formula-title">
      <h2 class="section-heading" id="reference-formula-title">公式</h2>
      <div class="study-card formation-formula">
        <h3 lang="fr">{escape(table["formula"])}</h3>
        <p>{escape(table["formation"])}</p>
        <p lang="fr">{formula}</p>
      </div>
      <div class="reference-table-scroll" role="region" aria-label="副動詞例句對照" tabindex="0">
        <table class="formation-verbs">
          <thead><tr><th scope="col">題目</th><th scope="col">建議答案</th><th scope="col">中文／English</th></tr></thead>
          <tbody>{rows}</tbody>
        </table>
      </div>
    </section>
"""


def resource_page(resource, slug):
    title = escape(resource["title_fr"])
    title_zh = escape(resource["title_zh_TW"])
    level = escape(resource["level"])
    cards = "".join(
        grammar_card(item, None, usage_only=resource.get("grammar_display") == "usage")
        for item in resource["grammar"]
    )
    topics = "".join(
        f'<button type="button" lang="fr" aria-pressed="false" aria-controls="{escape(item["id"])}">'
        f'{escape(item["name"])}</button>'
        for item in resource["grammar"]
    )
    navigation = f"""      <div class="resource-topics" role="group" aria-label="Choisir un point de grammaire" hidden>
        {topics}
      </div>
"""
    grammar = render_grammar_section(cards, navigation)
    expanded = resource.get("presentation") == "expanded"
    presentation = ' data-resource-presentation="expanded"' if expanded else ""
    if expanded:
        grammar = render_grammar_section(cards.replace('<details class=', '<details open class='))
    formula = formation_table(resource["formation_table"]) if resource.get("formation_table") else ""
    if resource.get("reference_table"):
        formula += resource_reference_table(resource["reference_table"])
    examples = imported_examples(resource)
    references = f"""    <section class="lesson-section" aria-labelledby="grammar-reference">
      <h2 class="section-heading" id="grammar-reference">句型對照</h2>
      <ul class="study-stack">{examples}
      </ul>
    </section>
""" if examples else ""
    return f"""<!doctype html>
<html lang="zh-Hant">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f2f2f2">
  <title>{title}｜Le Carnet de Pingo</title>
  <link rel="icon" type="image/png" href="../../assets/pingo.png">
  <link rel="stylesheet" href="../../assets/notebook.css">
  <link rel="stylesheet" href="../../assets/unit-navigation.css">
  <link rel="stylesheet" href="../../assets/course.css">
  <link rel="stylesheet" href="../../assets/course-focus.css">
  <link rel="stylesheet" href="../../assets/resource-modes.css">
  <script src="../../assets/course-focus.js" defer></script>
  <script src="../../assets/resource-modes.js" defer></script>
</head>
<body>
  <nav class="notebook-return" aria-label="筆記本">
    <a href="../../index.html#resources-title"><span aria-hidden="true">←</span> Ressources</a>
  </nav>
  <main class="page lesson-page resource-page" data-focus-unit="resource-{escape(slug)}" data-focus-filter-label="Marked"{presentation}>
    <div class="resource-mode-header" hidden>
      <div class="resource-mode-toggle" role="group" aria-label="Mode de lecture">
        <button type="button" data-resource-choice="explore" aria-pressed="false">Explore</button>
        <button type="button" data-resource-choice="focus" aria-pressed="true">Focus</button>
      </div>
    </div>
    <header class="lesson-head">
      <p class="lesson-number" lang="fr">GRAMMAIRE · {level}</p>
      <h1 lang="fr">{title}</h1>
    </header>
{formula}{grammar}{references}  </main>
</body>
</html>
"""


def write_page(path, html):
    if path.exists() and path.read_text(encoding="utf-8") == html:
        return
    mode = path.stat().st_mode & 0o777 if path.exists() else 0o644
    with NamedTemporaryFile(dir=path.parent, delete=False, mode="w", encoding="utf-8") as output:
        temporary = Path(output.name)
        try:
            output.write(html)
            output.close()
            temporary.chmod(mode)
            temporary.replace(path)
        finally:
            temporary.unlink(missing_ok=True)


def build():
    default_level = read_json(COURSE / "course.json")["language_level"]
    units = []
    activities = {}
    for path in lesson_paths():
        lesson = read_json(path)
        unit = lesson["unit"]
        expected = f"unit-{int(path.parent.name[5:]):02d}"
        if path.parent.name != expected or unit.get("id") != expected.replace("-", "_"):
            raise ValueError(f"{path.relative_to(SITE)}: unit.id must match its folder")
        unit.setdefault("level", default_level)
        units.append(unit)
        activities[unit["id"]] = lesson["activity"]

    home = SITE / "index.html"
    html = home.read_text(encoding="utf-8")
    if html.count(START) != 1 or html.count(END) != 1:
        raise ValueError("Missing or duplicate course markers in index.html")
    before, course_html = html.split(START, 1)
    _, after = course_html.split(END, 1)
    cards = "".join(home_card(unit, activities[unit["id"]]) for unit in units)
    pages = {
        path.with_name("index.html"): resource_page(read_json(path), path.parent.name)
        for path in sorted(RESOURCES.glob("*/grammar.json"))
    }

    for index, unit in enumerate(units):
        page = COURSE / folder(unit) / "index.html"
        previous = units[index - 1] if index > 0 else None
        following = units[index + 1] if index + 1 < len(units) else None
        pages[page] = unit_page(unit, activities[unit["id"]], previous, following)

    pages[home] = f"{before}{START}{cards}\n        {END}{after}"
    pages[home], textbook_pages = build_textbooks(SITE, pages[home], globals())
    pages.update(textbook_pages)
    for path, html in pages.items():
        write_page(path, html)


def source_signature():
    paths = [COURSE / "course.json", *sorted(RESOURCES.glob("*/grammar.json")), *lesson_paths(), *textbook_sources(SITE)]
    return [(path, path.stat().st_mtime_ns if path.exists() else None) for path in paths]


def serve(port):
    signature = source_signature()
    build()
    lock = Lock()

    class NotebookHandler(SimpleHTTPRequestHandler):
        def send_head(self):
            path = urlsplit(self.path).path
            if path.endswith(("/", ".html")):
                self.refresh_pages()
                # Last-Modified only has second precision; a save can land within that second.
                del self.headers["If-Modified-Since"]
            return super().send_head()

        def refresh_pages(self):
            nonlocal signature
            with lock:
                try:
                    current = source_signature()
                    if current != signature:
                        signature = current
                        build()
                except (OSError, ValueError, KeyError, TypeError, AttributeError) as error:
                    print(f"Notebook update failed: {error}", file=sys.stderr)

    handler = partial(NotebookHandler, directory=str(SITE))
    with ThreadingHTTPServer(("127.0.0.1", port), handler) as server:
        print(f"Le Carnet de Pingo: http://127.0.0.1:{server.server_port}/", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--serve", action="store_true", help="serve and rebuild when saved lessons change")
    parser.add_argument("--port", type=int, default=8766, help="local server port (default: 8766)")
    args = parser.parse_args()
    if args.serve:
        serve(args.port)
    else:
        build()
