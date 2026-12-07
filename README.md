# Le Carnet de Pingo

**Les unités** 收錄 A2 主課程與人體健康筆記，**Ressources** 收錄時態時間軸和獨立文法參考頁。

## 本機預覽與自動更新

在專案根目錄啟動本機網站：

```sh
python3 parcours/build.py --serve
```

在瀏覽器開啟 `http://127.0.0.1:8766/`。保持終端機執行，儲存單元資料後重新整理瀏覽器，網站會自動更新頁面與首頁連結。沿用同一瀏覽器、網址和連接埠，可繼續使用在該位址儲存的重點標記與練習進度。若終端機提示資料錯誤，修正後儲存並重新整理。

也可直接開啟 `index.html`。使用此方式時，編輯完執行 `python3 parcours/build.py` 產生頁面，再重新整理瀏覽器。

## 更新主課程

- 每個主課程單元在 `parcours/unit-XX/`，例如 UNIT 18 的編輯檔是 `parcours/unit-18/lesson.json`。其中 `unit` 收錄單字、文法和實用句型，`activity` 收錄首頁中文標題、閱讀與練習。瀏覽頁 `index.html` 由程式產生。
- 閱讀的 `activity.reading.pairs` 依閱讀順序收錄法英對照片段，每項是 `["法文片段", "英文片段"]`。同步編輯兩邊可保留對照高亮。
- 文法例句的 `highlights` 依原文順序列出標色片段，每項包含 `kind` 和 `text`。用 `structure` 標記助動詞、代名詞與句型結構，用 `form` 標記詞尾、過去分詞與其他變位形式。
- 每道練習題依序包含題目、選項陣列、從 0 起算的答案索引。單點練習以同單元的文法 ID 對應。
- 新增單元時，建立下一個編號的 `parcours/unit-XX/lesson.json`，並填入對應的 `unit.id`（例如資料夾 `unit-19` 對應 `unit_19`）。網站會依編號加入首頁，並更新相鄰單元的連結。
- 人體健康筆記和時態時間軸分別在 `units/unit-02/`、`units/unit-01/`，各自使用資料夾內的原有檔案。「Si, quand」的文法資料在 `ressources/si-quand-imperatif/grammar.json`。


## 課本模式

首頁「課本」收錄 Édito A2 的 12 個單元，與原筆記本分開維護。正式資料位於 `manuels/a2/unit-XX/lesson.json`，來源備份為同資料夾的 `source.json`。修改後執行 `python3 parcours/build.py`，或使用 `python3 parcours/build.py --serve` 後重新整理。

新增 B1、B2 時，在 `manuels/catalog.json` 增加等級，並在對應的 `manuels/b1/unit-XX/lesson.json` 放入同格式資料；首頁等級選單與卡片會自動產生。

## 課本閱讀進度

文章標題右上角的勾選圓圈可標記／取消已讀，不會改變文章展開狀態。首頁 Manuel 卡片依該單元已讀篇數／目前文章總數由左至右填色。Atelier 十二色集中於 `manuels/catalog.json` 的 `reading_palette`。

閱讀進度保存在瀏覽器 localStorage，鍵為 `le-carnet-de-pingo.reading.v1:textbook-<level>-unit-XX:<reading-id>`，與單字／文法重點標記分開。請保留單元及文章 ID。新增文章會自動納入分母；B1/B2 使用獨立的等級命名空間。需使用同一瀏覽器及網站位址；清除瀏覽器網站資料會清除進度。


## 課本文章：手動畫筆與精細法英對照

Manuel 頁面右上角提供畫筆與橡皮擦。點畫筆後選橄欖綠或淺灰色，以滑鼠框選法文或英文即可標記；選橡皮擦後點擊高亮可移除當次框選的整筆標記（跨句框選也算一筆）。再次點目前工具或按 Escape 可退出，恢復滑過／點按法文的同步英文高光。

手動畫筆資料存於 `le-carnet-de-pingo.annotations.v1:textbook-<level>-unit-XX`，與已讀、單字及文法 Focus 分開。沿用同一瀏覽器與網站位址；清除網站資料會清除標記。標記依原始段落 ID、字元位置及原文字串還原，內容已變動而不再匹配的標記不會錯畫到其他文字。

課本 `readings[].focus_pairs` 依既有 `pairs` 的順序存放細分對照：每個段落是一組 `[[法文短句, 英文短句], ...]`。每組兩邊分別直接串接必須與原 `pairs` 完全相同（包含空白與標點）；產生器會檢查。請按語意對齊短句、條件／時間片語或清單項目，避免整段高光；不可僅按字數或逗號數硬配。修改文章時同步維護 segments、pairs、focus_pairs，並保留外層段落順序及 ID，保護既有手動畫筆位置。新課本等級沿用相同欄位與工具。


## Édito B1

Manuel 的等級選單現收錄 Édito A2 與 Édito B1。B1 有 12 個單元、141 篇文件／逐字稿、977 段原文，細分為 3,076 組法英精讀對照；另收錄 190 筆單字、36 則文法（134 則例句字色標注）與 51 筆句型。

編輯 `manuels/b1/unit-XX/lesson.json`，然後從網站根目錄執行 `python3 parcours/build.py`。外層 pairs 保留來源段落，focus_pairs 按句子及語意分組。原始 JSON 保存在各單元 `source.json`，完整 ZIP 為 `manuels/sources/Edito_B1_12_units.zip`；備份與學習資料都不依賴 Downloads。來源原有 translation_status 與 text_status 未改寫，包含部分中文輔助內容未完全校對的註記。

B1 首頁為 `index.html?mode=textbooks&level=b1#textbooks-title`；已讀、Focus、畫筆使用 `textbook-b1-unit-XX` 命名空間，與 A2 分開。來源內容及原始 ID 完整保留；數量摘要在 `manuels/b1/import-summary.json`。
