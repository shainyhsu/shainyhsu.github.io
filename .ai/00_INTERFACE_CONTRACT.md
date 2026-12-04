# 00_INTERFACE_CONTRACT.md（生態系黑盒契約與選擇性讀取索引）

- 專案擁有者：Shainy Hsu（https://github.com/shainyhsu，網站 https://shainyhsu.github.io/）
- 索引核對：2026-12-04，分支 share-pdf（步程試算 V129 PR #40、路線剖面比較 V22 PR #4，待 Shainy 合併；合併後即為 main）。總首頁 V10、步程試算 V129、路線剖面比較 V22、上山籌碼評估 V37。兩頁行號以 acorn 解析函數範圍重算（路線剖面比較 L800 之後原本差 10 行，一併更正）。
- 短上下文紅線（SSSM）：單次對話峰值 16K–32K tokens。不整檔貼上大型單檔，一律「函數定位＋局部片段（≤150 行／6,000 字元）」。
- 行號會隨改版漂移：以函數名稱為準。改版後用 `grep -n "function 名稱" index.html` 重新定位，再更新本索引。

## 一、Repo 與頁面

| 模組 | Repo | 主檔（行數） | 版本 |
|---|---|---|---|
| 總首頁（工具清單） | shainyhsu.github.io | index.html（33） | V10 |
| Hike Time Estimator & Walk Record Analysis（步程試算 與 實走紀錄分析） | class-hiking-calculator | index.html（6,693） | V129 |
| Multi-Route Profile Comparison（路線剖面比較） | multi-route-profile-comparison | index.html（2,302） | V22 |
| Leverage Check（上山籌碼評估） | Leveraged-Outdoor-Strategy | index.html（2,320）、member.html（361）、apps-script/Code.gs | V37 |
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

頁面層（L2225–6394）：

- 載入檔案：handleFile() L5108–5143（V118：中途車程變搭車路段）、vehicleInfo() L2598–2646、rideSecs() L2650–2660、readKmz() L5101–5107、applyInputs() L5064–5080
- 實走紀錄分析：actGrid() L4058–4064、actParts() L4066–4079、actOnRoute() L4080–4088（V121：在路線 80 m 內實際往前走的長度）、actPick() L4089–4107、actWhen() L4108–4111（V119：跨日或多段的實走紀錄自動選和路線對得最好的一段；V120：有一段對得到就不用整份）、rideGaps() L4112–4123（V115：車程當紀錄中斷，V118 起校準也用）、actData() L4137–4242、actView() L4244–4308、renderAct() L4328–4350、handleActFile() L4378–4390
- 單筆校準框：renderCal() L2881–2947、calBrk() L2948–2988（V113：小休、大休改用實走分析單獨讀這筆紀錄；有「只算其中一段」時只算該段）
- 過去 GPX 擬合（bind() 內）：histAdd() L5687–5714、histBrk() L5723–5729、histTeam() L5747–5755、histDone() L5758–5812
- 畫面：renderNow() L3122–3157、renderSections() L3246–3303、renderSummary() L3306–3346、walkStats() L2552–2564（V118：距離、爬升只算步行）、renderProfile() L3460–3634、renderTable() L3646–3670；renderThumb3d() L3386（V126：規劃頁剖面縮圖下的靜態 3D 縮圖，不載入地圖；點一下到匯出頁播放環繞）
- 圖卡與匯出：buildPicDoc0() L4418–4764、makePictures() L4780–4793、sharePicture() L4953–4968、buildGpx() L4894–4940、jpgSize() L4970–4979、pdfOfJpgs() L4980–5004、sharePdf() L5005–5024（V129：同樣的 A4 頁面合成一個 PDF，每頁 JPG 原樣放入、不重新壓縮；手機分享、電腦下載）
- 儲存：save() L2341–2352、loadSaved() L2416–2440（localStorage）
- 事件綁定：bind() L5219–6046（827 行，只讀需要的片段）、init() L6315–6382
- 3D 地形環繞（V124，L6048–6313）：loadML() L6054（MapLibre 5.24.1，首次播放才載入，SRI）、topoData() L6067（V125：不含整點與每公里點）、topoXY() L6097（點位依時間表高度自行投影，不用 Marker）、topoSides() L6122（V126：標籤分左右兩欄，每欄一段連續編號，每格選連線交叉最少的分段、左右與上下方向；標籤半透明，顯示抵達時間與高度）、topoFit() L6183、topoPlay() L6233、topoBind() L6278、topoAuto() L6307（#3d 連結自動播放）；分享 3D 連結 link3d() 在 L6661 附近、home() L6516（以檔案開啟時改用公開網址）
- 分享短連結（L6395–6690）：seal() L6457–6461、unseal() L6462–6466、shortLink() L6497–6514

### 2. 路線剖面比較：multi-route-profile-comparison/index.html

- 軌跡解析：parseXml() L436–476、readFile() L488–497、loadJSZip() L478–487（讀 KMZ 才載入）
- DEM 補缺：getTile() L551–569、demAt() L570–576、ensureDtm() L1524–1536
- 路線資料：newRoute() L618–629、base() L630–677、prof() L693–785
- A4 圖卡：buildDoc() L805–1297、drawPreview() L1542–1557、setDpi() L1812–1820、makeJpgs() L1825–1837、saveBlob() L1846–1856、canSharePdf() L1862–1868、jpgSize() L1869–1878、pdfOfJpgs() L1879–1903（V22：所有頁面合成一個 PDF，與步程試算同碼；按鈕 btnPdf 的 click 在 L2003）
- 剖面編輯：drawEdit() L1572–1637、edWire() L1710–1799
- 儲存：saveState() L1909–1912、loadState() L1913–1923
- 分享短連結（L2034–2288）：與步程試算同構

### 3. 上山籌碼評估：Leveraged-Outdoor-Strategy

- index.html：radarSVG() L1258–1282、radarCards() L1288–1319、renderDemandStatic() L1374–1384、demandRow() L1385–1400、memberCard() L1435–1454、updateMembersDynamic() L1479–1506、renderLevers() L1521–1535、ensureTrip() L1553–1563、pullForm() L1569–1589、printWaiver() L1594–1642、a4Pages() L1655–1967、svgToJpg() L1968–1980、shareA4() L1992–2009、loadState() L1217–1222、saveState() L1223
- member.html：render() L236–261、loadTeam() L304–315、send() L316–348
- apps-script/Code.gs：doPost() L37–47、create() L92–111、submit() L121–148、pull() L166–174、team() L176–186、purgeDaily() L199–202

## 三、核心架構與現代網頁原則（MWG 1.0）

- 純前端運算：所有計算在瀏覽器完成，無自架伺服器。對外連線僅：DEM 圖磚（osmhacktw.github.io）、JSZip（cdnjs）、Umami 計數、分享短連結（瀏覽器端加密後存 Google 表單／試算表，金鑰留在網址 # 之後）、籌碼評估隊員填表（Google Apps Script）。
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
