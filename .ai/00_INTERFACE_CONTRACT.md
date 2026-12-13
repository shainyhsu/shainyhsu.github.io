# 00_INTERFACE_CONTRACT.md（生態系黑盒契約與選擇性讀取索引）

- 專案擁有者：Shainy Hsu（https://github.com/shainyhsu，網站 https://shainyhsu.github.io/）
- 索引核對：2026-12-13 09:43，路線剖面比較分支 load-card（V24，PR #7 commit 39f361b，待 Shainy 合併；合併後即為 main），行號以 acorn 解析函數範圍；其他三頁同 2026-12-06 07:08 main（步程試算 PR #42 182ec96、上山籌碼評估 PR #15 9610aed；總首頁 PR #20）。版本：總首頁 V10、步程試算 V129、路線剖面比較 V24（待合併）、上山籌碼評估 V38；Umami 改動依 Shainy 指示不寫 README、CHANGELOG，也不升版本。
- 短上下文紅線（SSSM）：單次對話峰值 16K–32K tokens。不整檔貼上大型單檔，一律「函數定位＋局部片段（≤150 行／6,000 字元）」。
- 行號會隨改版漂移：以函數名稱為準。改版後用 `grep -n "function 名稱" index.html` 重新定位，再更新本索引。

## 一、Repo 與頁面

| 模組 | Repo | 主檔（行數） | 版本 |
|---|---|---|---|
| 總首頁（工具清單） | shainyhsu.github.io | index.html（34） | V10 |
| Hike Time Estimator & Walk Record Analysis（步程試算 與 實走紀錄分析） | class-hiking-calculator | index.html（6,698） | V129 |
| Multi-Route Profile Comparison（路線剖面比較） | multi-route-profile-comparison | index.html（2,838） | V24 |
| Leverage Check（上山籌碼評估） | Leveraged-Outdoor-Strategy | index.html（2,326）、member.html（361）、apps-script/Code.gs | V38 |
| BTC & Gold Live Rates、Jet A Fuel Calculator、File to Markdown | markets、fuel、file2md | 見各自 repo 的 .ai/00 | V21、V16、V19 |

頁面網址一律為 https://shainyhsu.github.io/<repo>/。

## 二、關鍵函數索引（Manifest）

附件範本中的 parseGPX()、calcSegmentPace() 在程式中不存在，對應的實際函數為 parseTrackText()、runModelV3()。

### 1. 步程試算：class-hiking-calculator/index.html

回歸測試：tests/dirty-gpx.test.js（依函式標記從 index.html 抽出 CORE、vehicleInfo、rideGaps、actGrid–actPick，不依行號）。
核心模組 CORE（L978–2222）：`var CORE = (function () {…})()`，L2222 為 `module.exports = CORE`。抽出 L975–2222 即可用 Node `require` 測試，不需瀏覽器。

- 軌跡解析：parseTrackText() L1029–1089 → buildTrack() L1092–1106、buildTrackRaw() L1140–1175、cleanElevationByDistance() L1111–1118
- 參數：DEFAULTS 物件 L1401 起（Tobler 與 DIN 33466 各半、bodyKg 50）
- 分段：normSections() L1632–1649、secAt() L1650–1653、secTerr() L1630、secHeavy() L1631
- 速度：tobler() L1662、lightHours() L1665–1673（Pandolf 1977 輕裝換算）、kayPace() L1677–1681（跑步）、runHours() L1683–1702、stepHours() L1713–1757、refSpeeds() L1760–1766、stretchHours() L1768–1781
- 主模型：runModelV3() L1784–1836 → applyBuffer() L1854–1864（短休）→ scheduleV3() L1871–1882；clockAtV3() L1883–1891、rainAtV3() L1866–1870
- 勞侖茲：extractLorentzSamples() L1489–1523、normLorentzSamples() L1529–1550、fitLorentz() L1552–1589（Gauss-Newton；樣本 <20 回傳 null）
- 過去紀錄校準：countHeightJumps() L1912–1923、settleStart() L1927–1947、timeGrid() L1948–2082、matchRoute() L2096–2149、calibrate() L2154–2205

頁面層（L2225–6398）：

- 載入檔案：handleFile() L5109–5145（V118：中途車程變搭車路段）、vehicleInfo() L2598–2646、rideSecs() L2650–2660、readKmz() L5102–5108、applyInputs() L5065–5081
- 實走紀錄分析：actGrid() L4058–4064、actParts() L4066–4079、actOnRoute() L4080–4088（V121：在路線 80 m 內實際往前走的長度）、actPick() L4089–4107、actWhen() L4108–4111（V119：跨日或多段的實走紀錄自動選和路線對得最好的一段；V120：有一段對得到就不用整份）、rideGaps() L4112–4123（V115：車程當紀錄中斷，V118 起校準也用）、actData() L4137–4242、actView() L4244–4308、renderAct() L4328–4350、handleActFile() L4378–4391
- 單筆校準框：renderCal() L2881–2947、calBrk() L2948–2988（V113：小休、大休改用實走分析單獨讀這筆紀錄；有「只算其中一段」時只算該段）
- 過去 GPX 擬合（bind() 內）：histAdd() L5689–5716、histBrk() L5725–5731、histTeam() L5749–5757、histDone() L5760–5814
- 畫面：renderNow() L3122–3157、renderSections() L3246–3303、renderSummary() L3306–3346、walkStats() L2552–2564（V118：距離、爬升只算步行）、renderProfile() L3460–3634、renderTable() L3646–3670；renderThumb3d() L3386（V126：規劃頁剖面縮圖下的靜態 3D 縮圖，不載入地圖；點一下到匯出頁播放環繞）
- 圖卡與匯出：buildPicDoc0() L4419–4765、makePictures() L4781–4794、sharePicture() L4954–4969、buildGpx() L4895–4941、jpgSize() L4971–4980、pdfOfJpgs() L4981–5005、sharePdf() L5006–5025（V129：同樣的 A4 頁面合成一個 PDF，每頁 JPG 原樣放入、不重新壓縮；手機分享、電腦下載）
- 儲存：save() L2341–2352、loadSaved() L2416–2440（localStorage）
- 事件綁定：bind() L5221–6050（827 行，只讀需要的片段）、init() L6319–6386
- 3D 地形環繞（V124，L6052–6317）：loadML() L6058（MapLibre 5.24.1，首次播放才載入，SRI）、topoData() L6071（V125：不含整點與每公里點）、topoXY() L6101（點位依時間表高度自行投影，不用 Marker）、topoSides() L6126（V126：標籤分左右兩欄，每欄一段連續編號，每格選連線交叉最少的分段、左右與上下方向；標籤半透明，顯示抵達時間與高度）、topoFit() L6187、topoPlay() L6237、topoBind() L6282、topoAuto() L6311（#3d 連結自動播放）；分享 3D 連結 link3d() 在 L6664、home() L6520（以檔案開啟時改用公開網址）
- 分享短連結（L6399–6695）：seal() L6461–6465、unseal() L6466–6470、shortLink() L6501–6518

### 2. 路線剖面比較：multi-route-profile-comparison/index.html

- 軌跡解析：parseXml() L512–552、readFile() L564–573、loadJSZip() L554–563（讀 KMZ 才載入）
- DEM 補缺：getTile() L627–645、demAt() L646–652、ensureDtm() L1943–1955
- 路線資料：newRoute() L694–705、base() L706–753、prof() L769–861
- 負荷計算（V24，用 prof() 畫圖那條平滑剖面）：bodyKg() L865、BMR_EQ L866–868 與 bmrHour() L872–876（Schofield 1985 基礎代謝）、whoTxt() L877、hrsOf() L878–884、packSegs() L885–901、effortOf() L902–920（上坡正功、下坡負功、活動熱量）、highKm() L921–928、oneWayOf() L929–932、loadData() L934–945、packLabel() L948–952、packSet() L953、packText() L954–957（A4 揹負文字）、packFromText() L958–963 與 migratePack() L964（舊 loadText 轉背重，loadState() 呼叫）、hrsLabel() L966、totShown() L970、loadCallout() L975–985
- A4 圖卡：buildDoc() L1005–1497、drawPreview() L1961–1977、setDpi() L2304–2312、makeJpgs() L2317–2329、saveBlob() L2339–2349、canSharePdf() L2355–2361、jpgSize() L2362–2371、pdfOfJpgs() L2372–2396（V22：所有頁面合成一個 PDF，與步程試算同碼；按鈕 btnPdf 的 click 在 L2497）
- 負荷比較圖（V24，直式長圖 528 px 排版、寬至多 2,480 px）：buildLoadDoc() L1501–1708、packRowsHtml() L1980–1989（調整與負荷表共用，data-pk 連動）、renderPacks() L1990–2000、drawLoad() L2002–2020、packInput() L2022–2030、packAct() L2031–2037、focusAt() L2038、makeLoadJpg() L2043–2049；輸入與按鈕的事件在 L2511–2551；路線清單 renderList() L1778–1831、onListInput() L1837–1847、onListClick() L1871–1893
- 剖面編輯：drawEdit() L2064–2129、edWire() L2202–2291
- 儲存：saveState() L2402–2405、loadState() L2406–2416（S.body 體重、S.age 年齡層、S.sex 性別，都是字串；各路線 o.pack、o.hrs、o.cmp 隨專案存）
- 分享短連結（L2569–2824）：與步程試算同構

### 3. 上山籌碼評估：Leveraged-Outdoor-Strategy

- index.html：radarSVG() L1248–1272、radarCards() L1278–1309、renderDemandStatic() L1364–1374、demandRow() L1375–1390、memberCard() L1425–1444、updateMembersDynamic() L1469–1496、renderLevers() L1511–1525、ensureTrip() L1543–1554、pullForm() L1560–1580、printWaiver() L1585–1633、a4Pages() L1646–1958、svgToJpg() L1959–1971、shareA4() L1983–2000、loadState() L1207–1212、saveState() L1213
- member.html：render() L236–261、loadTeam() L304–315、send() L316–348
- apps-script/Code.gs：doPost() L37–47、create() L92–111、submit() L121–148、pull() L166–174、team() L176–186、purgeDaily() L199–202

## 三、核心架構與現代網頁原則（MWG 1.0）

- 純前端運算：所有計算在瀏覽器完成，無自架伺服器。對外連線僅：DEM 圖磚（osmhacktw.github.io）、JSZip（cdnjs）、Umami 計數、分享短連結（瀏覽器端加密後存 Google 表單／試算表，金鑰留在網址 # 之後）、籌碼評估隊員填表（Google Apps Script）。
- Umami 計數（2026-12-06 起，三個戶外工具，共用網站 ID 63c8bf83…，以網址區分工具）：標籤一律 data-domains="shainyhsu.github.io"、data-exclude-search="true"、data-exclude-hash="true"；事件 hike-file、hike-export（as、of）、hike-share（as）、hike-walk、hike-fit（as）、profile-file、profile-route2、profile-export（as）、profile-share（as）、leverage-start、leverage-trip、leverage-form、leverage-export（as），只帶固定代號；Umami 改動不寫進 README.md、CHANGELOG.md，也不加版本行；上山籌碼評估只在領隊頁 index.html，member.html 不載入。瀏覽器 localStorage 有 umami.disabled 就不送（總首頁 ?notrack=1 設定、?notrack=0 移除，同網域所有工具生效）。
- 離線優先：〔目標，未實作〕目前無 Service Worker、無 manifest；狀態存 localStorage，未用 IndexedDB／OPFS。
- Baseline 目標：Baseline Widely Available（MWG 1.0 預設）。新 UI 優先用 `<dialog>`、CSS Grid／Subgrid；Popover API 2025-01-27 才進入 Newly available、2027-07-27 才進入 Widely，採用時須照 MWG 指南附備援；目前三頁都還沒用到 `<dialog>`／Popover。
- 外部腳本：一律鎖版本並加 SRI（integrity＋crossorigin="anonymous"＋referrerpolicy="no-referrer"），雜湊須與 npm 套件原檔逐位元一致。2026-11-25 起：步程試算 JSZip（靜態）、路線剖面比較 JSZip（讀 KMZ 才動態載入）、markets Chart.js 4.6.2、file2md 五個函式庫。
- 深淺色：`<meta name="color-scheme">` 預設 dark，開頁腳本與切換鈕同步更新；CSS 仍以 data-theme 決定顏色。改用 :has(meta) 對應與 light-dark()，要等各頁 Safari 最低版本到 15.4／17.5。

## 四、單向資料流契約（Standard TrailJSON）〔目標契約，尚未實作〕

- 步程試算解析 GPX 後輸出分段陣列：`{ segmentId, distKm, elevGainM, elevLossM, gradePct, terrainFactor, weatherFactor, loadFactor, estMinutes, stopMinutes }`，與摘要 `{ totalDist, totalGain, maxSlope, estTotalTime, fatigueIndex }`。
- 路線剖面比較與籌碼評估只消費上述陣列或摘要，不得在各自 repo 重寫 GPX 解析或步程計算。
- 現況差距（2026-11-24）：
  - 路線剖面比較自有 parseXml()，與步程試算 parseTrackText() 重複。
  - 籌碼評估目前不讀路線資料，需求軸由使用者評分。
  - 步程試算現有分段為 normSections() 輸出 `{ a, b, real, terr, heavy, rain, run, scale, off }`（a、b 為 GPX 距離 m）；runModelV3() 回傳 `{ x, cum, xr, rs, rn, bd, total, realTotal, … }`。TrailJSON 欄位由這兩者換算。
  - fatigueIndex 無現成對應（疲勞池已於 v58 移除），須 Shainy 先定義。
