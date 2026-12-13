# 00_INTERFACE_CONTRACT.md（生態系黑盒契約與選擇性讀取索引）

- 專案擁有者：Shainy Hsu（https://github.com/shainyhsu，網站 https://shainyhsu.github.io/）
- 索引核對：2026-12-13 14:46 main：步程試算 PR #43 合併 3068724（V130）；路線剖面比較 PR #8 合併 3553369（V24，含 14:32 只標爬升做功的改動；Shainy 14:42「合併為v24就好」，不另立 V25），與 PR #7 合併版 f5b89ca 相比只改行內文字、行號不變，行號以 acorn 解析函數範圍。上山籌碼評估、總首頁同 2026-12-06 07:08 main（上山籌碼評估 PR #15 9610aed；總首頁 PR #20）。版本：總首頁 V10、步程試算 V130、路線剖面比較 V24、上山籌碼評估 V38；Umami 改動依 Shainy 指示不寫 README、CHANGELOG，也不升版本。
- 短上下文紅線（SSSM）：單次對話峰值 16K–32K tokens。不整檔貼上大型單檔，一律「函數定位＋局部片段（≤150 行／6,000 字元）」。
- 行號會隨改版漂移：以函數名稱為準。改版後用 `grep -n "function 名稱" index.html` 重新定位，再更新本索引。

## 一、Repo 與頁面

| 模組 | Repo | 主檔（行數） | 版本 |
|---|---|---|---|
| 總首頁（工具清單） | shainyhsu.github.io | index.html（34） | V10 |
| Hike Time Estimator & Walk Record Analysis（步程試算 與 實走紀錄分析） | class-hiking-calculator | index.html（6,753） | V130 |
| Multi-Route Profile Comparison（路線剖面比較） | multi-route-profile-comparison | index.html（2,939） | V24 |
| Leverage Check（上山籌碼評估） | Leveraged-Outdoor-Strategy | index.html（2,326）、member.html（361）、apps-script/Code.gs | V38 |
| BTC & Gold Live Rates、Jet A Fuel Calculator、File to Markdown | markets、fuel、file2md | 見各自 repo 的 .ai/00 | V21、V16、V19 |

頁面網址一律為 https://shainyhsu.github.io/<repo>/。

## 二、關鍵函數索引（Manifest）

附件範本中的 parseGPX()、calcSegmentPace() 在程式中不存在，對應的實際函數為 parseTrackText()、runModelV3()。

### 1. 步程試算：class-hiking-calculator/index.html

回歸測試：tests/dirty-gpx.test.js（依函式標記從 index.html 抽出 CORE、vehicleInfo、rideGaps、actGrid–actPick，不依行號）。
核心模組 CORE（L983–2257）：`var CORE = (function () {…})()`，L2257 為 `module.exports = CORE`。抽出 L980–2257 即可用 Node `require` 測試，不需瀏覽器。

- 軌跡解析：parseTrackText() L1034–1094 → buildTrack() L1097–1111、buildTrackRaw() L1145–1180、cleanElevationByDistance() L1116–1123
- 參數：DEFAULTS 物件 L1406 起（Tobler 與 DIN 33466 各半、bodyKg 50）
- 分段：normSections() L1637–1654、secAt() L1655–1658、secTerr() L1635、secHeavy() L1636
- 速度：tobler() L1667、lightHours() L1670–1678（Pandolf 1977 輕裝換算）、kayPace() L1682–1686（跑步）、runHours() L1688–1707、stepHours() L1718–1762、refSpeeds() L1765–1771、stretchHours() L1773–1786
- 主模型：runModelV3() L1789–1841 → applyBuffer() L1859–1869（短休）→ scheduleV3() L1876–1887；clockAtV3() L1888–1896、rainAtV3() L1871–1875
- 分段時間 TrailJSON（V130，§四 v1）：TRAIL_ETA L1899（路況 η）、toTrailJSON() L1900–1925（每 20 m 一段：距離、高度、坡度、路況、η、預計移動與停留分鐘；walk(i) 給實走分鐘），CORE 回傳物件含兩者
- 勞侖茲：extractLorentzSamples() L1494–1528、normLorentzSamples() L1534–1555、fitLorentz() L1557–1594（Gauss-Newton；樣本 <20 回傳 null）
- 過去紀錄校準：countHeightJumps() L1946–1957、settleStart() L1961–1981、timeGrid() L1982–2116、matchRoute() L2130–2183、calibrate() L2188–2239

頁面層（L2260–6453）：

- 載入檔案：handleFile() L5163–5199（V118：中途車程變搭車路段）、vehicleInfo() L2633–2681、rideSecs() L2685–2695、readKmz() L5156–5162、applyInputs() L5119–5135
- 實走紀錄分析：actGrid() L4093–4099、actParts() L4101–4114、actOnRoute() L4115–4123（V121：在路線 80 m 內實際往前走的長度）、actPick() L4124–4142、actWhen() L4143–4146（V119：跨日或多段的實走紀錄自動選和路線對得最好的一段；V120：有一段對得到就不用整份）、rideGaps() L4147–4158（V115：車程當紀錄中斷，V118 起校準也用）、actData() L4172–4277、actView() L4279–4343、renderAct() L4363–4385、handleActFile() L4413–4426
- 單筆校準框：renderCal() L2916–2982、calBrk() L2983–3023（V113：小休、大休改用實走分析單獨讀這筆紀錄；有「只算其中一段」時只算該段）
- 過去 GPX 擬合（bind() 內）：histAdd() L5743–5770、histBrk() L5779–5785、histTeam() L5803–5811、histDone() L5814–5868
- 畫面：renderNow() L3157–3192、renderSections() L3281–3338、renderSummary() L3341–3381、walkStats() L2587–2599（V118：距離、爬升只算步行）、renderProfile() L3495–3669、renderTable() L3681–3705；renderThumb3d() L3421（V126：規劃頁剖面縮圖下的靜態 3D 縮圖，不載入地圖；點一下到匯出頁播放環繞）
- 圖卡與匯出：buildPicDoc0() L4454–4800、makePictures() L4816–4829、sharePicture() L5008–5023、buildGpx() L4930–4976、jpgSize() L5025–5034、pdfOfJpgs() L5035–5059、sharePdf() L5060–5079（V129：同樣的 A4 頁面合成一個 PDF，每頁 JPG 原樣放入、不重新壓縮；手機分享、電腦下載）、walkSteps() L4989–5000（V130：實走紀錄疊在本路線時，每 20 m 的實際移動與停留分鐘，扣掉停留與斷訊）、saveTrail() L5001–5007（V130：按鈕 btnTrail「下載分段時間」存 <路線>.trail.json）
- 儲存：save() L2376–2387、loadSaved() L2451–2475（localStorage）
- 事件綁定：bind() L5275–6105（831 行，只讀需要的片段）、init() L6374–6441
- 3D 地形環繞（V124，L6107–6372）：loadML() L6113（MapLibre 5.24.1，首次播放才載入，SRI）、topoData() L6126（V125：不含整點與每公里點）、topoXY() L6156（點位依時間表高度自行投影，不用 Marker）、topoSides() L6181（V126：標籤分左右兩欄，每欄一段連續編號，每格選連線交叉最少的分段、左右與上下方向；標籤半透明，顯示抵達時間與高度）、topoFit() L6242、topoPlay() L6292、topoBind() L6337、topoAuto() L6366（#3d 連結自動播放）；分享 3D 連結 link3d() 在 L6719、home() L6575（以檔案開啟時改用公開網址）
- 分享短連結（L6454–6750）：seal() L6516–6520、unseal() L6521–6525、shortLink() L6556–6573

### 2. 路線剖面比較：multi-route-profile-comparison/index.html

- 軌跡解析：parseXml() L511–551、readFile() L563–572、loadJSZip() L553–562（讀 KMZ 才載入）
- DEM 補缺：getTile() L626–644、demAt() L645–651、ensureDtm() L2015–2027
- 路線資料：newRoute() L693–704、base() L705–752、prof() L768–860
- 負荷計算（V24，用 prof() 畫圖那條平滑剖面）：bodyKg() L864、BMR_EQ L865–867 與 bmrHour() L871–875（Schofield 1985 基礎代謝）、whoTxt() L876、hrsOf() L877–883、packSegs() L884–900、熱量模型 BLEND L902（坡度 8%／12%）與 santeeW() L903–907（Pandolf 1977＋Santee 2001 下坡修正，末項 25·V² 依 Looney、Santee 等 2018 更正）、lcdaW() L908–912（Looney 2022 LCDA 背負式＋2019 坡度項，坡度夾在 −40%～+45%）、blendW() L913–919（8%→12% 雙曲正切漸變）、modelW() L920、步程試算分段時間 trailParse() L921–937（讀 TrailJSON，實走分鐘涵蓋 ≥95% 才用）、trailTime() L938–951（每段秒數與 η；搭車段回 null）、trailFit() L952–960（高度變化相關係數，判斷是否同一路線或反向）、effortOf() L961–981（上坡正功 w；下坡負功 wn 仍計算，2026-12-13 14:46 起卡與負荷表都不顯示；有分段時間才算活動熱量）、highKm() L982–989、oneWayOf() L990–993、loadData() L995–1009、packLabel() L1012–1016、packSet() L1017、packText() L1018–1021（A4 揹負文字）、packFromText() L1022–1027 與 migratePack() L1028（舊 loadText 轉背重，loadState() 呼叫）、hrsLabel() L1030、totShown() L1034、loadCallout() L1039–1049
- A4 圖卡：buildDoc() L1069–1561、drawPreview() L2033–2049、setDpi() L2389–2397、makeJpgs() L2402–2414、saveBlob() L2424–2434、canSharePdf() L2440–2446、jpgSize() L2447–2456、pdfOfJpgs() L2457–2481（V22：所有頁面合成一個 PDF，與步程試算同碼；按鈕 btnPdf 的 click 在 L2582）
- 負荷比較圖（V24，直式長圖 528 px 排版、寬至多 2,480 px；2026-12-13 14:46 起做功欄只有爬升做功一條）：buildLoadDoc() L1565–1780、packRowsHtml() L2052–2061（調整與負荷表共用，data-pk 連動）、renderPacks() L2062–2074、drawLoad() L2076–2095、packInput() L2107–2115、packAct() L2116–2122、focusAt() L2123、makeLoadJpg() L2128–2134、hmTxt() L2097、trailNote() L2098–2106（負荷表「分段時間」列的說明：檔名、長度、規劃或實走時間；長度差 >10%、高度對不上時提示）；輸入與按鈕的事件在 L2596–2652；路線清單 renderList() L1850–1903、onListInput() L1909–1919、onListClick() L1943–1965
- 剖面編輯：drawEdit() L2149–2214、edWire() L2287–2376
- 儲存：saveState() L2487–2490、loadState() L2491–2501（S.body 體重、S.age 年齡層、S.sex 性別，都是字串；各路線 o.pack、o.hrs、o.cmp 隨專案存）
- 分享短連結（L2670–2925）：與步程試算同構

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

## 四、單向資料流契約（Standard TrailJSON）

- v1 已實作（2026-12-13 14:06 合併上線，步程試算 V130、路線剖面比較 V24）：步程試算 toTrailJSON()／saveTrail() 輸出，路線剖面比較 trailParse() 讀入。檔名 `<路線>.trail.json`，內容 `{ format: "TrailJSON", version: 1, app: "class-hiking-calculator", name, fileName, summary, segments }`。
- segments：模型 20 m 格點的每一步一段 `{ segmentId, fromKm, distKm, elevGainM, elevLossM, gradePct, terrain, terrainFactor, estMinutes, stopMinutes }`。gradePct 以實際距離（xr）算；terrain 為 trail／root／mud／road；terrainFactor η：林道 1.0、一般步道 1.1、樹根岩塊 1.5、泥濘草徑 1.6（TRAIL_ETA，Shainy 2026-12-13 指定）；estMinutes＝模型移動分鐘；stopMinutes＝短休攤在移動時間上，加上落在該段的中途檢查點停留。搭車路段加 `ride: true`。路線上載入實走紀錄時，走過的每段另附 `walkMinutes`、`walkStopMinutes`。
- summary：`{ totalDist, realDist, totalGain, totalLoss, maxSlope, movingMinutes, stopMinutes, estTotalTime }`（km、m、%、分鐘），有實走紀錄時另附 `walkMovingMinutes`、`walkStopMinutes`；estTotalTime＝時間表最後抵達－第一站出發。
- 目標欄位尚未實作：weatherFactor、loadFactor（雨天與背重已折進 estMinutes，未拆出）、fatigueIndex（疲勞池已於 v58 移除，須 Shainy 先定義）。
- 路線剖面比較只用分段時間算每 20 m 步速與 η，不重寫 GPX 解析或步程計算；兩邊長度不同時照比例對應，差 >10% 或高度變化對不上時在負荷表提示。
- 現況差距：路線剖面比較自有 parseXml()，與步程試算 parseTrackText() 重複；籌碼評估目前不讀路線資料，需求軸由使用者評分。
