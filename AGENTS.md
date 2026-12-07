# Ping - FR 專案規範

《Le Carnet de Pingo》的共用網站位於 `/Users/wangszuping/Desktop/Tool/French-Notebook`。編輯主課程時，各單元對話使用這個目錄。每個主課程單元只編輯自己資料夾內的 `parcours/unit-XX/lesson.json`。`unit` 收錄單字、文法與句型，`activity` 收錄閱讀與練習。`parcours/build.py` 產生單元頁和首頁卡片。新增單元時，讓資料夾 `unit-XX` 對應 JSON 裡的 `unit.id`（`unit_XX`）。

## 每個主課程單元的閱讀與文法

1. 主題短文附完整英文對照，放在法文下方。有中文譯文時也保留。
2. 將法文和英文依意思拆成對應的句子或固定片語，存入 `activity.reading.pairs`。每項依序放法文與英文。沿用同步螢光筆，滑過或點按法文時，原文和對應的英文一起亮起。
3. 每則文法例句都要在 `examples[].highlights` 標記當節要學的法文字詞，僅用字色區分。助動詞、代名詞和句型結構使用 `structure`（藍綠）。詞尾、過去分詞和其他變位形式使用 `form`（酒紅）。每筆標記包含 `kind` 和 `text`，照法文例句中的出現順序填寫原文字串。

每次新增或編輯單元時，保留其他單元的最新資料。完成後在網站根目錄執行 `python3 parcours/build.py`，檢查該單元的法英對照、同步螢光筆、文法例句標色，以及首頁卡片和連結。

自動預覽可用 `python3 parcours/build.py --serve`。儲存資料後，重新整理本機網站即可更新頁面。請保留穩定的單元 ID 和卡片 ID，讓既有的重點標記可以沿用。

## 新增單元與專屬對話

使用者已授權以下流程。每次新增主課程單元或 Ressources 文法資源，都在本 Codex 專案中建立該單元的專屬對話，供使用者日後修改內容與呈現方式。

1. 先檢查專案與現有對話，已有該單元的專屬對話時沿用。新對話以單元編號和名稱命名，Ressources 使用資源名稱。
2. 使用本機共用專案。對話中的編輯目標是同一個 `/Users/wangszuping/Desktop/Tool/French-Notebook`，直接修改該單元的正式資料。主課程使用 `parcours/unit-XX/lesson.json`，Ressources 使用 `ressources/<資源資料夾>/grammar.json`。
3. 建立對話時附上單元名稱、正式資料路徑、網站路徑、本專案規範與本次新增內容的摘要，並說明這是供後續單元編輯的對話。只有使用者提出編輯需求時才修改內容。
4. 各單元對話完成修改後，從網站根目錄執行 `python3 parcours/build.py`，確認產生的單元頁、首頁入口及返回連結正確。多人或多個對話編輯時，依最新檔案局部修改各自負責的資料。
5. 各對話的完成回覆提供該單元頁面及主要網站的連結。主要網站是 `/Users/wangszuping/Desktop/Tool/French-Notebook/index.html`，Ressources 入口為 `file:///Users/wangszuping/Desktop/Tool/French-Notebook/index.html#resources-title`。使用者重新整理網頁即可看到已產生的更新。
6. 新增 Ressources 時，同時建立首頁 Ressources 卡片並確認可開啟。新增主課程時，確認產生器已加入首頁及相鄰單元導覽。

如果建立對話的工具不可用或建立失敗，先完成單元和網站更新，並明確回報專屬對話尚待建立。

## 課本模式（Manuels）

課本資料與原筆記本主課程獨立，不合併或覆蓋 `parcours/unit-XX`。首頁使用「筆記本／課本」切換，課本等級清單為 `manuels/catalog.json`，目前收錄 Édito A2。

- 課本專屬對話命名為 `Édito A2 · UNIT XX · 單元名稱`，與筆記本的同號單元區分；新增課本單元時同樣建立或沿用專屬對話。
- 每個課本單元只修改 `manuels/a2/unit-XX/lesson.json`。此檔保留來源 schema，`unit_id` 為 `01` 至 `12`，必須對應資料夾；不要改成筆記本的 `unit_XX` 格式。
- `source.json` 與 `manuels/sources/` 內的原壓縮檔是來源備份，不覆寫。保留所有原始 ID、段落、翻譯及來源狀態欄位。
- 每篇閱讀使用 `readings[].segments` 保留完整法英中文內容，並在 `readings[].pairs` 維護相同順序的法英對照。編輯 segments 時同步更新 pairs，供滑鼠／鍵盤／觸控同步螢光筆使用。
- 文法例句在 `grammar[].examples[].highlights` 使用既有 structure（藍綠）／form（酒紅）字色規則，保留英文與中文。
- 修改後從正式網站根目錄執行 `python3 parcours/build.py`。此指令會一併產生筆記本、Ressources、課本單元與首頁。`--serve` 同樣偵測課本檔案更新。
- 課本 Focus 命名空間為 `textbook-a2-unit-XX`；新增等級時使用其自身等級名稱，避免與筆記本或其他等級衝突。
- 新增 B1／B2：在 `manuels/catalog.json` 的 levels 增加 `{ "id": "b1", "title": "Édito B1", "level": "B1" }`（或 b2），建立 `manuels/b1/unit-XX/lesson.json`，沿用課本 schema；產生器自動建立等級選項、首頁卡片及相鄰導覽。
- 課本首頁連結為 `/Users/wangszuping/Desktop/Tool/French-Notebook/index.html?mode=textbooks&level=a2#textbooks-title`；各單元為 `manuels/a2/unit-XX/index.html`。完成後提供單元和主網站連結，使用者重新整理即可看到 build 後的更新。


## 課本文章標記與短句對照

- 課本閱讀新增／修改時維護 `readings[].focus_pairs`：每個原始 `pairs` 段落對應一組 `[[法文短句, 英文短句], ...]`，按語意逐句或固定片語對齊，不使用整段高光。每組各語言直接串接須與原 pairs 的文字、空白、標點完全一致；build 會驗證。
- 保留原段落與文章 ID、順序，並同步更新 segments、pairs、focus_pairs。手動畫筆依外層段落及字元位置儲存，不要因細分高光而重新編號原段落。法英原文及中文譯文完整保留。
- 畫筆／橡皮擦為課本共用功能，橄欖綠及淺灰色，儲存於獨立的 annotations.v1 命名空間。閱讀同步高光、已讀進度與單字／文法 Focus 各自獨立；新增 B1/B2 同樣沿用。


## Édito B1

- B1 已收錄 12 個單元。專屬對話命名為 `Édito B1 · UNIT XX · 單元名稱`，只編輯對應的 `manuels/b1/unit-XX/lesson.json`，`unit_id` 沿用 "01" 至 "12"；不要修改 A2 同號單元。
- 沿用既有短句精讀規則，同時維護 segments、pairs、focus_pairs；完整保留法英原文、中文輔助資料、來源 ID、translation_status、text_status。來源中中文可能是註解，不能冒稱已完整校對的全文譯文。
- `source.json` 與 `manuels/sources/Edito_B1_12_units.zip` 是來源備份，不覆寫。修改後執行根目錄 `python3 parcours/build.py`，確認 B1 首頁入口、相鄰導覽、法英同步高光與文法字色。
- 課本 B1 首頁是 `index.html?mode=textbooks&level=b1#textbooks-title`；標記命名空間為 `textbook-b1-unit-XX`。
