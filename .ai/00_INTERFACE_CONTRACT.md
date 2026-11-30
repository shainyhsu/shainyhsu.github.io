# 00_INTERFACE_CONTRACT.md（生態系黑盒契約與選擇性讀取索引）

- 專案擁有者：Shainy Hsu（https://github.com/shainyhsu，網站 https://shainyhsu.github.io/）
- 索引核對：2026-11-30，main（步程試算 V126 於 11:25 合併）。總首頁 V10、步程試算 V126（c96c125，2026-11-30 11:25，行號以 difflib 由 V125 重算）、路線剖面比較 V21、上山籌碼評估 V37。
- 短上下文紅線（SSSM）：單次對話峰值 16K–32K tokens。不整檔貼上大型單檔，一律「函數定位＋局部片段（≤150 行／6,000 字元）」。
- 行號會隨改版漂移：以函數名稱為準。改版後用 `grep -n "function 名稱" index.html` 重新定位，再更新本索引。

## 一、Repo 與頁面

| 模組 | Repo | 主檔（行數） | 版本 |
|---|---|---|---|
| 總首頁（工具清單） | shainyhsu.github.io | index.html（33） | V10 |
| Hike Time Estimator & Walk Record Analysis（步程試算 與 實走紀錄分析） | class-hiking-calculator | index.html（6,625） | V126 |
| Multi-Route Profile Comparison（路線剖面比較） | multi-route-profile-comparison | index.html（2,239） | V21 |
| Leverage Check（上山籌碼評估） | Leveraged-Outdoor-Strategy | index.html（2,320）、member.html（361）、apps-script/Code.gs | V37 |
| BTC & Gold Live Rates、Jet A Fuel Calculator、File to Markdown | markets、fuel、file2md | 見各自 repo 的 .ai/00 | V21、V16、V19 |

頁面網址一律為 https://shainyhsu.github.io/<repo>/。

## 二、關鍵函數索引（Manifest）

附件範本中的 parseGPX()、calcSegmentPace() 在程式中不存在，對應的實際函數為 parseTrackText()、runModelV3()。

### 1. 步程試算：class-hiking-calculator/index.html

回歸測試：tests/dirty-gpx.test.js（依函式標記從 index.html 抽出 CORE、vehicleInfo、rideGaps、actGrid–actPick，不依行號）。
核心模組 CORE（L976–2220）：`var CORE = (function () {…})()`，L2220 為 `module.exports = CORE`。抽出 L973–2220 即可用 Node `require` 測試，不需瀏覽器。

- 軌跡解析：parseTrackText() L1027–1087 → buildTrack() L1090–1104、buildTrackRaw() L1138–1173、cleanElevationByDistance() L1109–1137
- 參數：DEFAULTS 物件 L1399 起（Tobler 與 DIN 33466 各半、bodyKg 50）
- 分段：normSections() L1630–1647、secAt() L1648–1651、secTerr() L1628、secHeavy() L1629
- 速度：tobler() L1660、lightHours() L1663–1671（Pandolf 1977 輕裝換算）、kayPace() L1675–1679（跑步）、runHours() L1681–1700、stepHours() L1711–1755、refSpeeds() L1758–1764、stretchHours() L1766–1779
- 主模型：runModelV3() L1782–1834 → applyBuffer() L1852–1862（短休）→ scheduleV3() L1869–1880；clockAtV3() L1881–1889、rainAtV3() L1864–1868
- 勞侖茲：extractLorentzSamples() L1487–1521、normLorentzSamples() L1527–1548、fitLorentz() L1550–1587（Gauss-Newton；樣本 <20 回傳 null）
- 過去紀錄校準：countHeightJumps() L1910–1921、settleStart() L1925–1945、timeGrid() L1946–2080、matchRoute() L2094–2147、calibrate() L2152–2203

頁面層（L2223–6327）：

- 載入檔案：handleFile() L5050–5085（V118：中途車程變搭車路段）、vehicleInfo() L2595–2643、rideSecs() L2647–2657、readKmz() L5043–5049、applyInputs() L5006–5022
- 實走紀錄分析：actGrid() L4055–4061、actParts() L4063–4076、actOnRoute() L4077–4085（V121：在路線 80 m 內實際往前走的長度）、actPick() L4086–4104、actWhen() L4105–4108（V119：跨日或多段的實走紀錄自動選和路線對得最好的一段；V120：有一段對得到就不用整份）、rideGaps() L4109–4120（V115：車程當紀錄中斷，V118 起校準也用）、actData() L4134–4239、actView() L4241–4305、renderAct() L4325–4347、handleActFile() L4375–4387
- 單筆校準框：renderCal() L2878–2944、calBrk() L2945–2985（V113：小休、大休改用實走分析單獨讀這筆紀錄；有「只算其中一段」時只算該段）
- 過去 GPX 擬合（bind() 內）：histAdd() L5627–5654、histBrk() L5663–5669、histTeam() L5687–5695、histDone() L5698–5752
- 畫面：renderNow() L3119–3153、renderSections() L3243–3300、renderSummary() L3303–3343、walkStats() L2549–2561（V118：距離、爬升只算步行）、renderProfile() L3457–3631、renderTable() L3643–3667；renderThumb3d() L3383（V126：規劃頁剖面縮圖下的靜態 3D 縮圖，不載入地圖；點一下到匯出頁播放環繞）
- 圖卡與匯出：buildPicDoc0() L4415–4761、makePictures() L4777–4790、sharePicture() L4950–4965、buildGpx() L4891–4937
- 儲存：save() L2339–2350、loadSaved() L2413–2437（localStorage）
- 事件綁定：bind() L5159–5984（825 行，只讀需要的片段）、init() L6248–6315
- 3D 地形環繞（V124，L5986–6246）：loadML() L5992（MapLibre 5.24.1，首次播放才載入，SRI）、topoData() L6005（V125：不含整點與每公里點）、topoXY() L6035（點位依時間表高度自行投影，不用 Marker）、topoSides() L6060（V126：標籤分左右兩欄，每欄一段連續編號，每格選連線交叉最少的分段、左右與上下方向；標籤半透明，顯示抵達時間與高度）、topoFit() L6121、topoPlay() L6167、topoBind() L6211、topoAuto() L6240（#3d 連結自動播放）；分享 3D 連結 link3d() 在 L6592 附近、home() L6449（以檔案開啟時改用公開網址）
- 分享短連結（L6328–6621）：seal() L6390–6394、unseal() L6395–6399、shortLink() L6430–6447

### 2. 路線剖面比較：multi-route-profile-comparison/index.html

- 軌跡解析：parseXml() L431–471、readFile() L483–492、loadJSZip() L473–482（讀 KMZ 才載入）
- DEM 補缺：getTile() L546–564、demAt() L565–571、ensureDtm() L1529–1541
- 路線資料：newRoute() L613–624、base() L625–672、prof() L688–780
- A4 圖卡：buildDoc() L800–1302、drawPreview() L1547–1561、setDpi() L1816–1824、makeJpgs() L1829–1841、saveBlob() L1850–1860
- 剖面編輯：drawEdit() L1576–1641、edWire() L1714–1803
- 儲存：saveState() L1870–1873、loadState() L1874–1884
- 分享短連結（L1981–2235）：與步程試算同構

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
