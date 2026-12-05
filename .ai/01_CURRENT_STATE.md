# 01_CURRENT_STATE.md（SSSM 語義狀態空間快照）

- 最後更新：2026-12-06 07:15（台灣時間）
- 標記：〔Node 實測〕＝抽出步程試算 CORE（index.html L936–2145）以 Node 22 執行確認；〔程式碼核對〕＝讀 main 分支原始碼確認。兩者都不是瀏覽器實機測試。

## 1. 逐字任務目標（Verbatim Objective & Done Criteria）

- 當前唯一原子任務：Umami 事件、排除自己的紀錄、逐按鈕風險評估（三個工具 2026-12-06 07:08 合併上線；總首頁 PR #20）。Shainy 2026-12-06 05:54 逐字：「先做：避開統計到我自己的紀錄。在幾個關鍵按鈕加 Umami 事件。步程試算：選檔、匯出、分享、載入實走紀錄；剖面比較：加入第 2 條路線、匯出；籌碼：建立行程、匯出。風險評估：也評估在哪些按鈕要做。」07:00 逐字：「・領隊頁載入 Umami，這頁抓回隊員回覆後會顯示健康資料。合併 #15 ，接受這個取捨。其他都照建議修正與合併。但關於umami的部分，都不要在readme.md和changelog.md裡說明，版本也不用更新. 籌碼頁的表單說明寫了「LINE、訊息都可以」，違反「不要寫 LINE」的規則，一併修改。」
- 完成驗收條件：四個 repo 各一個分支 umami-events、一個 PR（步程試算 #42、路線剖面比較 #6、上山籌碼評估 #15、總首頁 #20），GitHub 上 CI 通過；本機攔截測試：指定的動作與建議加的動作各送一筆事件，只有名稱與 as／of，網址不含 ? 與 #，不含檔名、路線名、行程名；?notrack=1 後 0 筆、?notrack=0 後恢復；127.0.0.1 副本 0 筆；member.html 不載入 Umami；README.md、CHANGELOG.md 不提 Umami，Umami 改動不加版本行；上山籌碼評估與路線剖面比較的頁面文字不寫 LINE；Shainy 說合併才合併（07:00 已說）。
- 前一任務（2026-12-05 21:47 合併上線）：20:31 盤點的三個弱點逐一修正。Shainy 2026-12-05 20:31 逐字：「直接列出這幾repo最大的三個弱點,每個給一個具體修正方法」；20:53 逐字：「逐一排序修正。」(1) 上山籌碼評估完整連結帶出健康資料：查證不成立，撤回，不改；(2) 7 個 repo 沒有自動檢查：加 CI；(3) file2md 的 SheetJS 0.18.5 有 CVE-2023-30533、CVE-2024-22363：換 0.20.3。Shainy 21:24 選 A（從 cdn.sheetjs.com 載，不放進 repo）、21:26 選 1（只有 file2md 加 V20）。2026-12-05 21:47 合併上線（Shainy 21:36 逐字「合併」）。
- 前一任務驗收條件：7 個 repo 各一個分支、一個 PR（總首頁 #19、步程試算 #41、路線剖面比較 #5、上山籌碼評估 #14、markets #4、fuel #4、file2md #4），GitHub 上 CI 通過；file2md 的 SheetJS 0.20.3 在 CI 從 cdn.sheetjs.com 實際載入、SRI 通過，xlsx、xls、合併儲存格測試檔新舊版輸出逐字相同；Shainy 說合併才合併。
- 前一任務：分享 PDF，步程試算 V129＋路線剖面比較 V22（2026-12-04 23:12 合併上線，PR #40 ede1720、PR #4 5319fd9；Shainy 23:11 逐字「合併上線」）。Shainy 2026-12-04 22:20 逐字：「我要步程試算和路線剖面比較這兩個repo，新增分享pdf，已避免辛苦做的高解析圖，卻因低品質的line，被Line強迫別人只能看到低解析度圖而體驗不佳。」
- 前一任務驗收條件：兩頁各有「分享 PDF」（瀏覽器不能分享 PDF 時顯示「下載 PDF」），和分享／下載圖片放在同一組；一個 PDF 檔含全部 A4 頁，每頁內嵌的 JPG 與下載的 JPG 逐位元組相同，頁面為 A4；圖片按鈕、JPG 檔與計算結果不變；每個 repo 一個分支、一個 PR，Shainy 說合併才合併；Shainy 用手機實際分享到訊息 App，對方打開是 300 dpi 原圖。
- 前一任務：V122（2026-11-26 19:11 合併上線，PR #27＋#28，Shainy 19:11 逐字「合併」）：刪除 bind() 內 mainBodyKg／pBody 死碼；JSZip 改讀 KMZ／ZIP 時才載入（loadJSZip()，鎖 3.10.1＋SRI）。前一任務：再修正選段（V121，2026-11-26 14:34 合併上線）。Shainy 2026-11-26 14:24 逐字（附第三天計畫 json）：「太奇怪了，第三天本來0490出發，現在變成1002出發，抵達時間也延後到2032」。前一修正（V120，14:16 合併上線）Shainy 13:58 逐字：「8B的第一天和第五天沒問題，但第三天有問題 - 它把第二天的停留全算起點休息了（1337出發）！應該是第三天0400出發。終點也會多算，直到第五天出發為止。」原任務（V119，2026-11-26 13:23 合併上線）Shainy 12:45 逐字：「實走紀錄跨好幾天或分成多段時，自動用和路線對得最好的那一天那一段。」
- 前一任務驗收條件：Shainy 的第三天計畫 json（新武呂溪營地－嘉明湖往返）選 8B 11/18 那段（03:44 出發、17:14 抵達），不再選 11/19 那段；第一天計畫仍選 11/16 那段（出發 13:58、抵達 18:30）、第五天選 11/20 那段；路線本身就是同一份多日檔時保留整份；單段紀錄、上傳歷史 GPX 行為不變（固定基準 46 筆 0 變動）；每個 repo 一個分支、一個 PR，Shainy 說合併才合併。
- 前一任務（MWG 修正，Shainy 2026-11-25 08:04）已完成並合併上線。
- 其他候選（Claude 2026-11-24 盤點時提出，未經 Shainy 確認）：
  1. TrailJSON 轉換器：在 CORE 內新增 toTrailJSON()，由 normSections()＋runModelV3() 換算 00 第四節欄位（fatigueIndex 先留空）。驗收：Node 載入 CORE 對測試 GPX 印出符合契約的陣列，頁面計算結果完全不變。
  2. 〔已完成 V122〕刪除 bind() 內體重綁定死碼：mainBodyKg 兩段重複（L5597–5615）與 pBody（L5624–5631），兩個元素已不存在；中間的 pLightKg（L5616–5623）仍在使用，保留。驗收：行為不變，grep 無 mainBodyKg／pBody 殘留。
  3. 〔已完成 V122〕JSZip 改為讀 KMZ 時才載入（比照路線剖面比較 loadJSZip()），移除 L64 的同步 `<script>`。驗收：只讀 GPX／KML 時不請求 cdnjs，KMZ 仍可讀。

## 2. 已驗證事實（Verified Facts）

- Umami 追蹤碼（umami-software/umami main 71b7be5，2026-12-02，src/tracker/index.ts、src/app/api/send/route.ts）：預設送完整網址（含 ? 與 #），伺服器把路徑連同 # 存成頁面路徑；data-exclude-search、data-exclude-hash 各自拿掉；data-domains 比對 location.hostname；localStorage 有 umami.disabled 就不送開頁計數也不送事件；data-umami-event 在點擊的捕捉階段送出，按鈕原本動作照常（沒有 data-before-send 時不攔連結）。〔原始碼核對＋攔截實測〕
- 2026-12-06 攔截實測（Chrome headless、自建開源追蹤碼、所有請求留在本機）：V129／V22 開短連結 …/?lang=zh#k=ID.KEY 時，開頁計數網址含 #k=ID.KEY，頁面清掉 # 後再送一筆、來源欄含同一串；127.0.0.1 副本也計數。合併版同樣情境 1 筆、網址不含 ? 與 #；步程試算 13 筆（開頁、hike-file、hike-export 計畫 4、hike-share 3d 與 link、hike-walk、hike-export 實走 3、hike-fit team）、路線剖面比較 6 筆（開頁、profile-file、profile-route2、JPG、PDF、profile-share）、上山籌碼評估 6 筆（開頁、leverage-start、leverage-trip、JPG、文字、leverage-form）；?notrack=1 後 0 筆，?notrack=0 後恢復；127.0.0.1 副本 0 筆；測試 GPX 的路線名與檔名、行程名都不在任何一筆；籌碼表單說明顯示「訊息 App」、無 LINE。〔Chromium 攔截實測；Umami Cloud 的 script.js 此環境連不到〕
- 合併上線（2026-12-06 07:08）：步程試算 PR #42 182ec96（無版本行）、路線剖面比較 PR #6 6bf62ac（V23 只記長連結提示不寫 LINE）、上山籌碼評估 PR #15 9610aed（V38 只記表單說明不寫 LINE）；三個 repo 的 README.md、CHANGELOG.md 都不提 Umami。GitHub Actions 三個都通過。〔GitHub 核對〕
- CI 的 smoke.mjs 擋掉 cloud.umami.is，CI 不計數。〔程式碼核對〕
- 自動檢查 CI（2026-12-05 21:47 合併上線）：每個 repo 加相同的 .github/workflows/check.yml、.github/scripts/syntax.mjs、smoke.mjs。開 PR 與推 main 時跑：內嵌 <script>、JSON-LD、.gs 語法編譯（不執行）；tests/*.test.js；Playwright 1.63.0 的 Chromium 開每頁，淺色、深色各一次，按頁面自己的語言與深淺色鈕，出現未攔截錯誤、本機或 CDN 檔案載不到、SRI 不符、畫面出現 undefined／NaN／[object Object] 就失敗。測試時只連頁面本身與 jsDelivr、cdnjs、cdn.sheetjs.com、Google Fonts，Umami、Binance、Apps Script、地圖圖磚、WebSocket 一律擋掉；頁面改用新的 CDN 網域，要先把網域加進 7 個 repo 的 smoke.mjs。Actions 以 commit SHA 鎖版（checkout v7.0.1、setup-node v7.2.0），token 唯讀。〔本機 7/7＋GitHub Actions 7/7；故意放 7 種錯都會失敗〕
- 上山籌碼評估的分享連結（短連結 #k=、完整連結 #s=）都不含健康資料：packState() 打包前先呼叫 shareCopy()，刪掉 flags、notes、lflags、minor、guardian、guardianRel，只留旗標數 fc（最多 5）。2026-12-05 20:31 曾誤判完整連結會帶出健康資料，已撤回。〔Chromium 實測：完整連結解回來沒有健康欄位〕
- 分享 PDF（步程試算 V129、路線剖面比較 V22，2026-12-04 23:12 合併上線，PR #40 ede1720、PR #4 5319fd9）：jpgSize() 讀 JPEG 的 SOF 取寬高與色版；pdfOfJpgs() 把每頁 JPG 原樣（DCTDecode）寫成 PDF 1.4，頁面 A4（595.28 × 841.89 pt），比 JPG 合計多約 1–2 KB。範例路線（1 頁）與路線剖面比較範例（2 頁），直式、橫式：PDF 內每頁 JPEG 與下載的 JPG 逐位元組相同，qpdf --check 無錯；實走分析圖 PDF 同樣通過；手機模擬（Pixel 7、Web Share 以 stub 代替）分享出 1 個 application/pdf 檔。〔Chromium 實測，非真機〕
- 路線剖面比較沒有全域 [hidden]{display:none}，.btn{display:inline-flex} 蓋過 hidden 屬性：沒有 Web Share 的瀏覽器（桌機 Firefox、Linux Chrome）仍顯示「分享圖片」，按了沒反應（V22 之前就如此，V22 未改）。〔Chromium 實測 2026-12-04〕
- 步程試算現行 V128（2026-12-01 21:46 合併上線，PR #39，feffdb2；Shainy 21:45「合併」）：3D 環繞時每 20 格重讀地圖中心的地面高度（TOPO.ce），換路線後 1.5 秒與 5 秒再對焦，修正換路線或細地形圖磚晚到時點位浮在空中。沙箱 work/topo3d/t13.py（桃山後換聖母山莊）：修前 ce 卡在 338 m、點位離航跡；修後 ce 540 m、點位貼航跡。〔Chromium 實測；手機 Unverified〕
- 步程試算前一版 V127（2026-11-30 18:44 合併上線，PR #37，4552600；Shainy 18:43「要」）：分享連結載入時，put() 先以 H.hold() 停止本頁寫入（同清空資料的 CLEARED），避免重新載入前畫面上的舊路線被 save() 存回、蓋掉連結的路線（第二條連結顯示第一條路線的原因）；savekit 的 load 計時器在 PUT 後不動。沙箱模擬 Google 表單：修前每輪 8 次錯 3–4 次，修後 16/16 正確。〔Chromium 實測；手機 Unverified〕
- 前一版 V126（2026-11-30 11:25 合併上線，PR #35 c33078c＋PR #34 8a2f1d3＋PR #36 c96c125 把 V127 併入 V126；Shainy 11:13「好」、11:14「要」、11:20「要，但合併為v126」）：3D 標籤改成左右兩欄、每欄一段連續編號，每格選連線交叉最少的分段、左右與方向；標籤半透明，第二行改為抵達時間與高度；規劃頁剖面縮圖下加靜態 3D 縮圖，點一下到匯出頁播放。沙箱 24 方位：真實 5 點 0 交叉、21 點人工測試隱藏 0、重疊 0、平均每格約 10 處交叉（來回路線同位置）。〔Chromium 實測；手機 Unverified〕
- 前一版 V125（2026-11-30 10:41 合併上線，PR #33，0edbf84；Shainy 10:39 逐字「合併」，需求 10:33：「標籤太多資訊爆量，改成無論點位不顯示整點點位與每公里標示點位，無論A4分享圖有沒有選用。」）：topoData() 濾掉 kind hour、km；序號沿用時間表。開整點的測試路線 26→15 個點位。〔Chromium 實測；手機 Unverified〕
- 前一版 V124（2026-11-30 10:15 合併上線，PR #32，9028a7d；Shainy 10:13 逐字「你先合併上線我再看看」）：A4 預覽下方新增 3D 地形環繞（OpenTopoMap＋內政部 20 m DEM，OsmHackTW terrain-rgb，z7–12），鏡頭以航跡中心為軸每 40 秒一圈，整圈固定縮放；點位標名稱、距離、高度，依時間表高度自行投影（Marker 會因 DEM 圖磚未載入掉到海平面），重疊標籤以細線拉高或下掛；「分享3D影片」按鈕複製開啟計畫並播放的連結（以檔案開啟時改用公開網址）。產出是網頁內即時 3D，不是 MP4。沙箱：36 方位 0 航跡點出框；15 點位 24 方位 360 標籤中 6 個隱藏。〔Chromium 實測；手機、短連結 Unverified〕
- 步程試算現行 V123（2026-11-30 05:28 合併上線，PR #30，582cb94）：cleanElevationByDistance 規則不變（40 m 窗中位數＋MAD），改用數值排序、MAD 由中位數往外取，並快取最近 4 條軌跡（開頁時同一軌跡原本去噪 6 次）。68 檔 133,092 點與 main 0 差異；Chromium 存有桃山路線重開 1.7→0.8 秒；兩條路線畫面文字與 main 相同。第二部分（PR #31，8b1a439，05:56 合併）：開頁時先畫計畫，校準卡（renderCal）與實走分析（renderAct）延後一格（renderLate）；首次繪製 0.8→約 0.5 秒，DOM 與 main 相同。〔Node 實測＋Chromium 實測；實機 Unverified〕
- 髒資料回歸測試（2026-11-28 09:05 合併，PR #29，b15b26f；只給開發者，無版本行）：`node tests/dirty-gpx.test.js`，10 項合成軌跡測試（車行、營地漂移、多日切段、GPS 斷訊），不需套件；AGENTS.md 規則 6：改速度、停下、車行、斷訊或選段規則前必須全部通過。〔Node 實測 10/10；故意改壞規則會失敗〕
- 步程試算現行 V122（2026-11-26 19:11，main 3e0aae4，PR #27 1f6e04d＋PR #28 ca49b20）：刪體重死碼 28 行、JSZip 延後載入；開範例頁 0 個頁面錯誤、不請求 jszip，grep 無 mainBodyKg／pBody。〔Chromium 實測〕前一版 V121（2026-11-26 14:34，commit 357774b，PR #26；版本行寫 14:32）：各段以在路線 80 m 內實際往前走的長度（actOnRoute()）選段；Shainy 的第三天計畫選 8B 11/18 段（03:44–17:14）。〔程式碼核對＋Chromium 實測〕前一版 V120（2026-11-26 14:16，commit 5af2fa5，PR #25；版本行寫 14:12）：有一段對得到路線就不用整份紀錄（第三天路線不再從前一天的停留算起）。〔程式碼核對＋Chromium 實測〕前一版 V119（2026-11-26 13:23，commit fe836df，PR #24；版本行寫 13:15）：載入的實走紀錄相隔 3 小時以上就分段，有路線時自動用和路線對得最好的整份或一段（actPick()，演算法 [Unverified] 待 Shainy 實機確認）；8B 五天檔對戒茂斯－溪邊營地計畫選中 11/16 段（出發 13:58、抵達 18:30）；固定基準 46 筆 0 變動。〔程式碼核對＋Chromium 實測〕前一版 V118（2026-11-25 12:55，commit 84a9610，PR #23；版本行寫 12:54，比合併早 1 分鐘）：含車程的路線保留第一段到最後一段步行（15 分鐘且 800 m 以上），頭尾車程照舊裁掉，兩段步行之間成一段搭車路段（路段新增「搭車」，不算步行時間與小休，車程時間填在起點大休）；摘要、計畫圖、複製全文的距離與爬升只算步行。固定基準 46 筆 0 變動、chk110 17 個情境全過；含車程的 10 筆基準紀錄當路線載入，計畫移動對實際步行的誤差中位數 42%（V117）→ 15%。〔程式碼核對＋Chromium 實測〕V115（2026-11-24 21:32，commit 5abe905，PR #20）：實走分析載入紀錄時，車程（每小時 15 km 以上、合計 500 m 以上，和上傳歷史 GPX 同一判斷）當紀錄中斷；跑步仍算移動。固定基準 46 筆 0 變動；單獨載入與上傳歷史 GPX 的小休 46 筆逐筆相同（13.38／5.64）。〔程式碼核對＋Chromium 實測〕前一版 V114（2026-11-24 19:34，commit 97533e4，PR #19）：C.timeGrid 的陡坡慢爬規則之前，規則前停下群裡連續 10 分鐘以上、30 m 內、高度來回（淨高度差不到範圍一半）的一段維持停下，大休不再被高度漂移切碎；高度單向變化仍算走路。〔程式碼核對＋Chromium 實測〕前一版 V113（2026-11-24 16:21，commit b038208，PR #18）：單筆校準框的小休、大休改用實走分析讀法，和 V112 上傳歷史 GPX 相同。〔程式碼核對＋Chromium 實測〕前一版 V112（2026-11-24 09:31，commit 4a95c9f）；附件寫的「穩定版 v109」已過時（V109 為 2026-11-23 19:52）。〔程式碼核對〕
- 速度基準 Tobler 與 DIN 33466 各半：wTob 0.5；Tobler 倍率 F 0.734；DIN 平地 3.62 km/h、上坡 468 m/h、下坡 791 m/h；300 m 以上每升高 1,000 m 上坡慢 6.3%。〔Node 實測〕
- 基準體重 bodyKg 50、校準負重 calKg 13、輕裝 lightKg 2；applyInputs() 每次重設 bodyKg = 50（L4750）。〔Node 實測＋程式碼核對〕
- 分段可調：normSections() 每段獨立 terr／heavy／rain／run，未設定區間補「一般步道・重裝・晴」。〔Node 實測〕
- 勞侖茲擬合：有效紀錄 ≥3 筆且樣本 ≥20 才呼叫 fitLorentz()（histDone() 內 L5783）；樣本 19 個時 fitLorentz() 回傳 null。〔Node 實測＋程式碼核對〕
- 時間餘裕 MARGIN 1.1，畫面勾選框 marginOn 預設勾選。〔Node 實測＋程式碼核對〕
- 實走紀錄分析區分移動與停留（actData() 的 stop／gap）；V112 起上傳過去 GPX 會量測隊伍每小時短休，可套用到計畫。〔程式碼核對〕
- 路線剖面比較 V19（2026-11-13）、上山籌碼評估 V35（2026-11-17）、總首頁 V9（2026-11-17）已上線。〔程式碼核對〕
- 三頁皆無 Service Worker、manifest；未用 IndexedDB／OPFS、`<dialog>`、Popover；狀態存 localStorage。〔程式碼核對〕

## 3. 未驗證想法與待確認假設（Unverified，不得當作已實作）

- [Unverified] Umami Cloud 實際提供的 script.js 與開源 main 行為相同（data-domains、data-exclude-search、data-exclude-hash 官方文件有列）；事件在 Umami 後台出現，待合併後確認。
- [Unverified] Umami 後台過去的頁面路徑可能含短連結 #k=…（解密金鑰在內）與完整連結 #s=…：依伺服器原始碼與 V129／V22 攔截結果推定，未看後台。
- [Unverified] ?notrack=1 要在每個瀏覽器各開一次：訊息 App 的內建瀏覽器、無痕視窗、清除網站資料後都要重設。
- [Unverified] hike-fit 的 as=lorentz 分支沒有跑到（三筆合成紀錄仍走隊伍倍數）；只有程式碼核對。
- [Unverified] 三工具合併為單一離線 App；未測大於 5 MB GPX 在手機 IndexedDB 的讀寫延遲。
- [Unverified] TrailJSON 單向資料流（00 第四節）尚未實作；fatigueIndex 需 Shainy 定義。
- [Unverified] V119 選段規則：相鄰兩點相隔 3 小時以上才分段（手錶暫停等短中斷不切）；在整份與各段中，取對到路線長度在最長者 5% 或 100 m 內、偏離中位數最小者。只用 8B 等少數檔驗證；整夜連續記錄、沒有時間空檔的多日紀錄不會分段。
- [Unverified] 步程試算跑步 5.7–14 km/h（2026-11-26 Shainy 決定）加漂移檢查（段內 30 秒直線速度中位數 ≥ 5.7）與點密度檢查（平均點距 ≤ 30 秒）：測試副本 R57aD4 完成，6 筆紀錄變動超過 2 分鐘待 Shainy 核准，2026-09-24_18-07 兩段 6.2 km/h 是走是跑待判斷，未進網頁。大休門檻維持 10 分鐘（Shainy 2026-11-26 07:55）。詳見 claude.ai 專案文件「跑步5.7-14與GPS漂移報告-20261126」。
- [Unverified] 分享 PDF 在真手機的分享面板（Android Chrome、iPhone Safari）與各訊息 App 的顯示方式未實測；製作 PDF 超過瀏覽器容許的使用者操作時限時，程式改為下載（與分享圖片同一備援）。
- [Unverified] SSSM 能省 token 費用：arXiv:2611.05306 證實短上下文下準確率大致不降，未證實總費用下降。第三方分析：論文主實驗（上下文滿額才壓縮）的名目費用，GPT 22 組設定有 21 組、Opus 22 組有 7 組高於不壓縮，主因提示快取失效；單一動作壓縮的費用未量測。

## 4. 已套用變更與下一步唯一動作（Applied Changes & Immediate Next Action）

- 已修改檔案（2026-11-24）：shainyhsu.github.io 新增 .ai/00–03、AGENTS.md、CLAUDE.md；另 6 個公開工具 repo 與 1 個私人 repo 新增 AGENTS.md、CLAUDE.md 入口檔；網頁與程式碼未動。
- 已修改檔案（2026-11-24 16:21）：class-hiking-calculator index.html（calBrk() 新增、renderCal() 小休段改寫、EN 一句）、README.md、CHANGELOG.md（V113）；00 的步程試算行號同步。
- 已修改檔案（2026-11-24 19:34）：class-hiking-calculator index.html（timeGrid 新增 keep 保護與常數 ZSTAY 30、ZBACK 0.5）、README.md、CHANGELOG.md（V114；版本行寫 19:33，實際合併 19:34:04，差 1 分鐘）；00 的步程試算行號同步。Q5、Q6 報告已出（claude.ai 專案文件）。
- 前一任務（46 筆固定基準以 V114 重算）：claude.ai 專案文件已有「固定基準測試-V114基準-46筆-20261124.md」。
- 已修改檔案（2026-11-25，09:01 合併上線）：步程試算 V116（JSZip 加 SRI；10 處 innerHTML = '' 改 replaceChildren()；?lang= 改用 URLSearchParams；螢幕閱讀器隱藏字改 clip-path）、路線剖面比較 V20（動態載入的 JSZip 加 SRI；2 處 replaceChildren()）、上山籌碼評估 V36（clip-path；列印改 break-after）、markets V20（Chart.js 鎖 4.6.2 並加 SRI；clip-path）、file2md V18（5 個函式庫加 SRI；1 處 replaceChildren()）；7 個 AGENTS.md 與本 repo .ai 的 Popover 說明更正；markets、file2md 新建 .ai/；00 步程試算行號依 V115 位移更新。
- 不改的項目與理由：toSorted()／toReversed()（需 Safari 16）；structuredClone()（需 Safari 15.4）；light-dark() 與 :has(meta) 對應（需 Safari 17.5／15.4）；word-break: break-word（替代需 Safari 15.4）；pdf.js 的 SRI（需 import map integrity）；document.write（見 02 Dead End 5；Shainy 09:32 確認不接受頁尾網址變亂碼）。
- 已修改檔案（2026-11-25，09:35 合併上線）：7 頁開頁腳本與切換鈕同步 `<meta name="color-scheme">`（總首頁 V10、步程試算 V117、路線剖面比較 V21、上山籌碼評估 V37、markets V21、fuel V16、file2md V19）；fuel 新建 .ai/。
- 已修改檔案（2026-11-25，12:55 合併上線）：class-hiking-calculator index.html（V118：normSections／runModelV3 帶 ride、handleFile 搭車路段、rideSecs()、walkStats()、rideGaps() 抽出共用、路段表「搭車」、剖面灰底、EN 字串）、README.md、CHANGELOG.md；00 的步程試算行號重算（6,235 行）。Shainy 2026-11-25 10:01 選 A（搭車路段）、車程時間用大休、距離只算步行、頭尾裁掉；12:54 同意合併。
- 已修改檔案（2026-11-26，13:23 合併上線，commit fe836df，PR #24）：class-hiking-calculator index.html（V119：actParts()、actPick()、actWhen() 新增；actData() 只在載入實走紀錄且有路線時選段；renderAct() 狀態列說明用了哪一段；EN 一句；共新增 38 行、原有行不動）、README.md、CHANGELOG.md；00 的步程試算行號依 V119 重算（6,273 行）。〔Chromium 實測〕8B 五天檔＋戒茂斯－溪邊營地 json：V118 抵達算成隔天 13:38，V119 自動選 11/16 13:48–19:46，出發 13:58、抵達 18:30、偏離中位數 5 m；路線為同一份五天檔時與 V118 逐字相同；範例路線＋7 份紀錄與 V118 逐字相同；固定基準 46 筆 0 變動。
- 已修改檔案（2026-11-26，14:16 合併上線，commit 5af2fa5，PR #25）：class-hiking-calculator index.html（V120：actPick() 改 2 行、加 3 行，有一段對得到就不用整份；各段先比偏離 100 m 以上的時間比例再比偏離中位數）、README.md、CHANGELOG.md；00 的步程試算行號依 V120 重算（6,276 行）。〔Chromium 實測〕第三天路線（起終點在營地、步道畫偏 70 m）：V119 選整份（11/16 18:03 出發、+2 天 17:10 抵達），V120 選 11/18 段（03:44–17:09）；第一天、第五天、多日路線、範例＋7 份紀錄與固定基準 46 筆結果不變。
- 已修改檔案（2026-11-26，14:34 合併上線，commit 357774b，PR #26）：class-hiking-calculator index.html（V121：新增 actOnRoute() 9 行；actPick() 改 4 行，以在路線 80 m 內實際往前走的長度排序）、README.md、CHANGELOG.md；00 的步程試算行號依 V121 重算（6,285 行）。〔Chromium 實測〕第三天 json＋8B：V120 選 11/19 段（10:02–20:32），V121 選 11/18 段（03:44–17:14）；各段在路線上走的長度：第三天 8,198 m、第四天 816 m、整份 8,321 m；第一天、第五天、多日路線、範例＋7 份紀錄與固定基準 46 筆結果不變。
- 已修改檔案（2026-12-01，21:46 合併上線）：class-hiking-calculator index.html（V128，6,633 行）、README.md、CHANGELOG.md；00 的步程試算行號：topoTick 之後 +5。
- 已修改檔案（2026-11-30，11:25 合併上線）：class-hiking-calculator index.html（V126，6,625 行）、README.md、CHANGELOG.md；00 的步程試算行號依 V126 以 difflib 重算。
- 已修改檔案（2026-11-30，10:15 合併上線）：class-hiking-calculator index.html（V124，6,554 行）、README.md、CHANGELOG.md；00 的步程試算行號依 V124 以 difflib 重算。
- 已修改檔案（2026-11-26，19:11 合併上線）：class-hiking-calculator index.html（V122）、README.md、CHANGELOG.md；00 的步程試算行號依 V122 重算（6,268 行）。
- 已修改檔案（2026-12-04 23:12 合併上線，版本行 23:12）：class-hiking-calculator index.html（V129：jpgSize()、pdfOfJpgs()、sharePdf() 新增；匯出卡 btnPdf、實走列 btnActPdf；.picbtns 讓圖片與 PDF 按鈕一起換行；EN；說明一行）、README.md、CHANGELOG.md，PR #40；multi-route-profile-comparison index.html（V22：canSharePdf()、jpgSize()、pdfOfJpgs() 新增；btnPdf；.picbtns；EN；說明一段）、README.md（步驟 4）、CHANGELOG.md，PR #4；00 兩頁行號以 acorn 解析函數範圍重算。dirty-gpx 10/10。
- 已修改檔案（2026-12-05 21:47 合併上線，版本行 21:47）：7 個 repo 新增 .github/workflows/check.yml、.github/scripts/syntax.mjs、smoke.mjs（只給開發者，無版本行）；file2md index.html L28 改載 cdn.sheetjs.com 的 xlsx 0.20.3、README.md、CHANGELOG.md（V20）；markets、fuel、file2md 各自的 .ai/01–02 同步；00 行號不變（L28 原行替換）。
- 已修改檔案（2026-12-06 07:08 合併上線）：步程試算 index.html（btnPic、btnPdf、btnGpx、btnCopy、btn3d、btnActPic、btnActPdf、btnActSave 加 data-umami-event；handleFile()、handleActFile()、分享短連結 link(mode).then、btnOptimizeLorentz 的兩個套用分支各加一行 umami.track；Umami 標籤加三個屬性），PR #42 182ec96，無版本行；路線剖面比較 index.html（btnSave、btnShare、btnPdf 加 data-umami-event；addFiles() 加 n0、profile-file、profile-route2；分享短連結加 profile-share；Umami 標籤加三個屬性；longNote() 不寫 LINE）、README.md、CHANGELOG.md（V23 只記 LINE），PR #6 6bf62ac；上山籌碼評估 index.html（領隊頁新增 Umami 標籤；ensureTrip() 首次登記成功送 leverage-trip；點擊總管加 leverage-export、leverage-start、leverage-form；renderIntake() 不寫 LINE）、README.md、CHANGELOG.md（V38 只記 LINE），PR #15 9610aed；總首頁 index.html（?notrack=1／0 開關與狀態列，無版本行），PR #20；00（三頁函數行號以 acorn 核對）、01、02。dirty-gpx 10/10；四個 repo 的 syntax.mjs、smoke.mjs 本機與 GitHub Actions 通過。
- 下一步唯一動作：待 Shainy 指定。他需在每個瀏覽器開一次 https://shainyhsu.github.io/?notrack=1（含訊息 App 內建瀏覽器），再到 Umami 後台確認事件。其他候選照舊：分享 PDF 真機確認 300 dpi；V121 選段實機確認；跑步 5.7–14 的 6 筆核准與 2026-09-24 判斷。
