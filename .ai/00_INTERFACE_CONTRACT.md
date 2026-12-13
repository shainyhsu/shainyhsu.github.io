# 00_INTERFACE_CONTRACT.md（生態系黑盒契約與選擇性讀取索引）

- 專案擁有者：Shainy Hsu（https://github.com/shainyhsu，網站 https://shainyhsu.github.io/）
- 索引核對：2026-12-13 20:48：步程試算同 14:06 main（PR #43 合併 3068724，V130）；路線剖面比較同 2026-12-13 20:48 main（PR #11 合併 12f7f89，一張表，併在 V26；先前 V25 f3c83d6、V26 2a389a4；main 內容與 v26-one-table 最後一個 commit 618ced0 相同，行號依 b1f75aa 的核對），行號以 acorn 解析函數範圍，由 V25 以 difflib 對應後逐條改成 acorn 範圍。上山籌碼評估、總首頁同 2026-12-06 07:08 main（上山籌碼評估 PR #15 9610aed；總首頁 PR #20）。版本：總首頁 V10、步程試算 V130、路線剖面比較 V26、上山籌碼評估 V38；Umami 改動依 Shainy 指示不寫 README、CHANGELOG，也不升版本。
- 短上下文紅線（SSSM）：單次對話峰值 16K–32K tokens。不整檔貼上大型單檔，一律「函數定位＋局部片段（≤150 行／6,000 字元）」。
- 行號會隨改版漂移：以函數名稱為準。改版後用 `grep -n "function 名稱" index.html` 重新定位，再更新本索引。

## 一、Repo 與頁面

| 模組 | Repo | 主檔（行數） | 版本 |
|---|---|---|---|
| 總首頁（工具清單） | shainyhsu.github.io | index.html（34） | V10 |
| Hike Time Estimator & Walk Record Analysis（步程試算 與 實走紀錄分析） | class-hiking-calculator | index.html（6,753） | V130 |
| Multi-Route Profile Comparison（路線剖面比較） | multi-route-profile-comparison | index.html（3,079） | V26 |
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

- 軌跡解析：parseXml() L583–623、readFile() L635–644、loadJSZip() L625–634（讀 KMZ 才載入）
- DEM 補缺：getTile() L698–716、demAt() L717–723、ensureDtm() L2122–2134
- 路線資料：newRoute() L765–776、base() L777–824、prof() L840–932
- 負荷計算（V24，用 prof() 畫圖那條平滑剖面）：bodyKg() L936、BMR_EQ L937–939 與 bmrHour() L942–944（Schofield 1985 基礎代謝；V26 起 bmrHour(body, sex) 分男女）、whoTxt() L945、hrsOf() L946–952、packSegs() L953–969、熱量模型 BLEND L971（坡度 8%／12%）與 santeeW() L972–976（Pandolf 1977＋Santee 2001 下坡修正，末項 25·V² 依 Looney、Santee 等 2018 更正）、lcdaW() L977–981（Looney 2022 LCDA 背負式＋2019 坡度項，坡度夾在 −40%～+45%）、blendW() L982–988（8%→12% 雙曲正切漸變）、modelW() L989、步程試算分段時間 trailParse() L1010–1026（讀 TrailJSON，實走分鐘涵蓋 ≥95% 才用）、trailTime() L1027–1040（每段秒數與 η；搭車段回 null）、trailFit() L1041–1049（高度變化相關係數，判斷是否同一路線或反向）、effortOf() L1050–1071（上坡正功 w；下坡負功 wn 仍計算，2026-12-13 14:46 起卡與負荷表都不顯示；V26 起每條路線都算活動熱量：tf 是步速函數，傳入坡度，另回傳移動秒數 t）、highKm() L1072–1079、oneWayOf() L1080–1083、loadData() L1085–1105、packLabel() L1108–1112、packSet() L1113、packText() L1114–1117（A4 揹負文字）、packFromText() L1118–1123 與 migratePack() L1124（舊 loadText 轉背重，loadState() 呼叫）、hrsLabel() L1126、totShown() L1130、loadCallout() L1135–1145
- A4 圖卡：buildDoc() L1165–1657、drawPreview() L2140–2156、setDpi() L2510–2518、makeJpgs() L2523–2535、saveBlob() L2545–2555、canSharePdf() L2561–2567、jpgSize() L2568–2577、pdfOfJpgs() L2578–2602（V22：所有頁面合成一個 PDF，與步程試算同碼；按鈕 btnPdf 的 click 在 L2703）
- 負荷比較圖（V24，直式長圖 528 px 排版、寬至多 2,480 px；2026-12-13 14:46 起做功欄只有爬升做功一條）：buildLoadDoc() L1661–1887、packRowsHtml() L2159–2168（調整與負荷表共用，data-pk 連動）、renderPacks() L2170–2187、drawLoad() L2189–2210、packInput() L2228–2236、packAct() L2237–2243、focusAt() L2244、makeLoadJpg() L2249–2255、hmTxt() L2218、trailNote() L2219–2227（負荷表「分段時間」列的說明：檔名、長度、規劃或實走時間；長度差 >10%、高度對不上時提示）；輸入與按鈕的事件在 L2717–2775；路線清單 renderList() L1957–2010、onListInput() L2016–2026、onListClick() L2050–2072
- 分頁（V25）：HTML #tabBar L278–282（右欄第一個元素，三顆 role=tab：routes／card／load，aria-controls 指 routeCard／prevCard／loadCard）；CSS L117–136（980 px 以上是右欄上方切換、路線鈕隱藏；以下是固定底部分頁列 56 px＋1 px 線，各分頁用 body 的 tab-routes／tab-card／tab-load 隱藏其他區塊）與手機直式 #editCard 停靠在分頁列上（bottom 57 px，L215）；切換程式 L2783–2799（cur 預設 routes，寬螢幕時 routes 對應 card；切換後送 resize 讓預覽與編輯圖依新寬度重畫；手機切換捲回頂端）；負荷頁各路線是 details.pk 一列（renderPacks() 輸出，LDOPEN L2169 記住展開，toggle 監聽 L2750，清空路線時一併清掉），收起時 .pk-v 顯示爬升做功與熱量、.pk-m 顯示背重與時間（drawLoad() 填入）；loadFileName() 的「負荷比較」先換底線，檔名維持 Load_comparison。
- 步速（V26）：TERR_ETA／TERR_KEYS／TERR_TXT L990（路況與 η，同步程試算 TRAIL_ETA）、toblerMs() L991（Tobler 1993，水平速度 m/s）、paceFn() L992–999（每 20 m 依坡度給 Tobler 時間 × k；η 先取分段時間各段，否則路線的 o.terr；分段時間標搭車的段回 null）、calCand() L1000（分段時間帶實走時間的路線）、calOf() L1001–1009（校正：k＝實走移動時間 ÷ 同樣各段的 Tobler 時間，stop＝停留 ÷ 移動；取 o.cal 那條，否則第一條；S.cal＝"none" 關閉；k 不在 0.5–3 不用）；loadData() L1085–1105 的時間順序：手填 → 分段時間總時間 → 估（Tobler 時間 × k ×（1＋stop），hsrc＝"est"）→ 無；回傳 L.cal；calNote() L2212–2217 寫在步速選單下；HTML #ldCal L330、#ldCalNote；路況選單在 renderPacks() 各列（data-terr，change 監聽 L2748），步速選單 change L2749；S.cal 與各路線 o.terr、o.cal 隨專案存。
- 男女（V26，Shainy 18:56）：loadData() 每條路線算男 x.m、女 x.f（活動 e、靜息 rest、合計 tot；做功 w 與時間 hrs 共用，活動只差在扣掉的基礎代謝）；L.bmr＝{ m, f }（每小時大卡）；totShown(q) 的 q 是單一性別；buildLoadDoc() 熱量欄男、女各一塊（合計、長條含靜息斜線與基準刻度、「活動＋靜息」一行），列高至少 78；whoTxt() 寫「男女分列」；負荷表收起列「男 …／女 … 大卡」；性別選單、S.sex、sexKey() 已刪。
- 每公里／每小時（V26，Shainy 19:15）：effortOf() L1050–1071 另回傳 d（有步速的水平公尺數，與 t 同一批步）；loadData() L1085–1105 每性別加 pkm（活動 ÷ 步行 km）與 phr（活動 ÷ 行進小時，不含休息）；buildLoadDoc() 表格第四欄（20:24 起，Shainy「合併成一個版面」：不再另開下方的表）：XM＝[184, 274, 396]、WM＝[80, 112, 90]、W1 134；每個性別的區塊裡，「每公里」與合計同一行、「每小時」與「活動＋靜息」同一行，數值靠右；第一欄放不下時累積爬升／下降自成一行（RL 的 g1／g2／gs／gh）；欄頭「爬升做功／kJ・男女相同」「熱量合計／大卡・活動＋靜息」「活動熱量／大卡・不含靜息」，不用「÷」；圖例加文字項（k＝txt）「每小時：以行進時間計，不含休息」；註腳與說明各一段。loadScale() L2188：超過 1,600 萬像素時整張等比縮小，說明已寫明；七條路線中文長圖 2,243 × 7,133 px（271 dpi）、英文 2,129 × 7,516 px（257 dpi）。
- 剖面編輯：drawEdit() L2270–2335、edWire() L2408–2497
- 儲存：saveState() L2608–2611、loadState() L2612–2622（S.body 體重、S.age 年齡層、S.cal 步速校正（V26），都是字串；性別選項 V26 起取消；各路線 o.pack、o.hrs、o.cmp、o.terr、o.cal 隨專案存）
- 分享短連結（L2810–3065）：與步程試算同構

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
