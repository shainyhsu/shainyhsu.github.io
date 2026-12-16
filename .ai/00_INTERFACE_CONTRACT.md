# 00_INTERFACE_CONTRACT.md（生態系黑盒契約與選擇性讀取索引）

- 專案擁有者：Shainy Hsu（https://github.com/shainyhsu，網站 https://shainyhsu.github.io/）
- 步程試算 rudymap/（V132）：regions.json（各區 fit 框、reach_km 每級縮放要涵蓋的距離、minzoom 10–maxzoom 14）、<區>.pmtiles（官方 MOI_OSM_Taiwan_TOPO_Rudy.pmtiles 依框逐張照抄）、style-3d.json（官方 PMTiles 樣式的地面圖層；去掉文字與圖示；每層的 minzoom/maxzoom 改寫進 filter 的 ["zoom"]）、sprite/、manifest.json（來源版本、各區框、大小、SHA-256）、LICENSE.txt（魯地圖 BSD 式授權全文與資料來源；style-3d.json 與 sprite/ 依官方樣式附的 Elevate theme 授權 CC BY-NC-SA 3.0）。頁面上這張圖叫「步程試算 3D 底圖」（改作自魯地圖；V133 起只用在導航圖，3D 環繞圖回到 OpenTopoMap），授權要求改作品用不同圖名。產生：.github/workflows/rudymap.yml（V133 起只在分支跑，推到 main 不跑，合併不會再下載一次；在分支改 regions.json、workflow 或 .github/scripts/rudymap.py 時自動跑；只經 https://rudymap.tw 下載，User-Agent 帶工具名，先 HEAD、每檔每次只 GET 一次；結果 commit 回同一分支，只有 build 時間變就不 commit）。
- 步程試算 sw.js（V132，離線）：repo 根目錄唯一的另一個檔（Shainy 2026-12-16 10:29 准）。導覽到本頁：網路 4 秒內有回應用網路並存一份（page-v1），否則用存的；rudymap/manifest.json：網路優先，斷網用存的；其他 rudymap/ 檔、MapLibre、pmtiles、JSZip、OsmHackTW 地形圖磚：有存就用存的（.pmtiles 的 Range 請求從存的整檔切片回 206），沒有才上網；Google 字型樣式 4 秒沒回就給空樣式；cache: 'no-store' 的請求（下載本身、檢查新版）一律直接上網；收到 'drop' 訊息就丟掉切片用的檔案暫存。
- 索引核對：2026-12-16 22:45：步程試算 main f3fcef4（PR #47 於 22:30 合併上線，V133 修正；index.html 7,477 行），行號由 888de25 以 difflib 對應（新增 rmMem() 等 18 行），有函數名的改 acorn 範圍，124 條函數行號逐條核對 0 錯；線上頁與 main 逐位元組相同。2026-12-16 21:15：步程試算 main 888de25（PR #46 於 19:01 合併上線，V133；index.html 7,459 行），行號由 61847db 以 difflib 對應（下載日期 offDay() 多一行），有函數名的改 acorn 範圍，123 條函數行號逐條核對 0 錯；線上頁與 main 逐位元組相同。2026-12-16 17:00：步程試算 main 6357ff2（PR #45 2026-12-16 17:00 squash 合併，V132；index.html 與分支 4232c7d 相同，行號依此），行號由 5133517 以 difflib 對應，有函數名的改 acorn 範圍。2026-12-14 08:52：路線剖面比較 main 9b5ed0d（PR #13 2026-12-14 08:49 合併，V28；index.html 與 4dcd72c 相同，行號依此），行號由 dfdbae0 以 difflib 對應後逐條改成 acorn 範圍。上山籌碼評估、總首頁同 2026-12-06 07:08 main（上山籌碼評估 PR #15 9610aed；總首頁 PR #20）。版本：總首頁 V10、步程試算 V132、路線剖面比較 V28、上山籌碼評估 V38；Umami 改動依 Shainy 指示不寫 README、CHANGELOG，也不升版本。
- 短上下文紅線（SSSM）：單次對話峰值 16K–32K tokens。不整檔貼上大型單檔，一律「函數定位＋局部片段（≤150 行／6,000 字元）」。
- 行號會隨改版漂移：以函數名稱為準。改版後用 `grep -n "function 名稱" index.html` 重新定位，再更新本索引。

## 一、Repo 與頁面

| 模組 | Repo | 主檔（行數） | 版本 |
|---|---|---|---|
| 總首頁（工具清單） | shainyhsu.github.io | index.html（34） | V10 |
| Hike Time Estimator & Walk Record Analysis（步程試算 與 實走紀錄分析） | class-hiking-calculator | index.html（7,477）＋sw.js＋rudymap/ | V133 |
| Multi-Route Profile Comparison（路線剖面比較） | multi-route-profile-comparison | index.html（3,109） | V28 |
| Leverage Check（上山籌碼評估） | Leveraged-Outdoor-Strategy | index.html（2,326）、member.html（361）、apps-script/Code.gs | V38 |
| BTC & Gold Live Rates、Jet A Fuel Calculator、File to Markdown | markets、fuel、file2md | 見各自 repo 的 .ai/00 | V21、V16、V20 |

頁面網址一律為 https://shainyhsu.github.io/<repo>/。

## 二、關鍵函數索引（Manifest）

附件範本中的 parseGPX()、calcSegmentPace() 在程式中不存在，對應的實際函數為 parseTrackText()、runModelV3()。

### 1. 步程試算：class-hiking-calculator/index.html

回歸測試：tests/dirty-gpx.test.js（依函式標記從 index.html 抽出 CORE、vehicleInfo、rideGaps、actGrid–actPick，不依行號）。
核心模組 CORE（L1031–2305）：`var CORE = (function () {…})()`，L2305 為 `module.exports = CORE`。抽出 L1028–2305 即可用 Node `require` 測試，不需瀏覽器。

- 軌跡解析：parseTrackText() L1082–1142 → buildTrack() L1145–1159、buildTrackRaw() L1193–1228、cleanElevationByDistance() L1164–1171
- 參數：DEFAULTS 物件 L1454 起（Tobler 與 DIN 33466 各半、bodyKg 50）
- 分段：normSections() L1685–1702、secAt() L1703–1706、secTerr() L1683、secHeavy() L1684
- 速度：tobler() L1715、lightHours() L1718–1726（Pandolf 1977 輕裝換算）、kayPace() L1730–1734（跑步）、runHours() L1736–1755、stepHours() L1766–1810、refSpeeds() L1813–1819、stretchHours() L1821–1834
- 主模型：runModelV3() L1837–1889 → applyBuffer() L1907–1917（短休）→ scheduleV3() L1924–1935；clockAtV3() L1936–1944、rainAtV3() L1919–1923
- 分段時間 TrailJSON（V130，§四 v1）：TRAIL_ETA L1947（路況 η）、toTrailJSON() L1948–1973（每 20 m 一段：距離、高度、坡度、路況、η、預計移動與停留分鐘；walk(i) 給實走分鐘），CORE 回傳物件含兩者
- 勞侖茲：extractLorentzSamples() L1542–1576、normLorentzSamples() L1582–1603、fitLorentz() L1605–1642（Gauss-Newton；樣本 <20 回傳 null）
- 過去紀錄校準：countHeightJumps() L1994–2005、settleStart() L2009–2029、timeGrid() L2030–2164、matchRoute() L2178–2231、calibrate() L2236–2287

頁面層（L2308–7154）：

- 載入檔案：handleFile() L5258–5294（V118：中途車程變搭車路段）、vehicleInfo() L2727–2775、rideSecs() L2779–2789、readKmz() L5251–5257、applyInputs() L5214–5230
- 實走紀錄分析：actGrid() L4187–4193、actParts() L4195–4208、actOnRoute() L4209–4217（V121：在路線 80 m 內實際往前走的長度）、actPick() L4218–4236、actWhen() L4237–4240（V119：跨日或多段的實走紀錄自動選和路線對得最好的一段；V120：有一段對得到就不用整份）、rideGaps() L4241–4252（V115：車程當紀錄中斷，V118 起校準也用）、actData() L4266–4371、actView() L4373–4437、renderAct() L4457–4480、handleActFile() L4508–4521
- 單筆校準框：renderCal() L3010–3076、calBrk() L3077–3117（V113：小休、大休改用實走分析單獨讀這筆紀錄；有「只算其中一段」時只算該段）
- 過去 GPX 擬合（bind() 內）：histAdd() L5838–5865、histBrk() L5874–5880、histTeam() L5898–5906、histDone() L5909–5963
- 畫面：renderNow() L3251–3286、renderSections() L3375–3432、renderSummary() L3435–3475、walkStats() L2681–2693（V118：距離、爬升只算步行）、renderProfile() L3589–3763、renderTable() L3775–3799；renderThumb3d() L3515（V126：規劃頁剖面縮圖下的靜態 3D 縮圖，不載入地圖；點一下到匯出頁播放環繞）
- 圖卡與匯出：buildPicDoc0() L4549–4895、makePictures() L4911–4924、sharePicture() L5103–5118、buildGpx() L5025–5071、jpgSize() L5120–5129、pdfOfJpgs() L5130–5154、sharePdf() L5155–5174（V129：同樣的 A4 頁面合成一個 PDF，每頁 JPG 原樣放入、不重新壓縮；手機分享、電腦下載）、walkSteps() L5084–5095（V130：實走紀錄疊在本路線時，每 20 m 的實際移動與停留分鐘，扣掉停留與斷訊）、saveTrail() L5096–5102（V130：按鈕 btnTrail「下載分段時間」存 <路線>.trail.json）
- 儲存：save() L2424–2443、packAct() L2446–2456、unpackAct() L2457–2465、keepAct() L2466–2477、actKeep() L2478–2481、loadSaved() L2545–2569（localStorage；V131：實走紀錄另存 ctp.v45.act，只在紀錄換了才寫，主狀態記 actRef、actTitle；存不下時計畫優先、狀態列明說；init() 內還原，連結或檔案帶來的只留一份）
- 事件綁定：bind() L5370–6200（831 行，只讀需要的片段）、init() L7066–7142
- 3D 地形環繞（V124，L6202–6698）：loadML() L6210（MapLibre 5.24.1，首次播放才載入，SRI）、loadPM() L6226（V132：pmtiles 4.5.0，jsdelivr＋SRI，註冊 pmtiles:// 協定；V133 修正：Protocol 留在 RM.pp）、rmFind() L6237（航跡每一點都在某區 fit 框內才用該區）、rmPrep() L6245（讀 rudymap/manifest.json 與 style-3d.json；任何一步失敗回 null，退回 OpenTopoMap；V133 修正：等 rmMem() 完成才回傳）、rmMem() L6256–6268（V133 修正：下載過的區域檔從 Cache Storage 一次讀進記憶體，以同一網址登記給 pmtiles，圖磚在頁面內切；之前每張圖磚都是一次位元組範圍請求，由 sw.js 再查一次 13.6 MB 的存檔。沒下載時照舊走網路；offSave() 下載完重讀，offDel() 刪除後退回網路）、離線（V132）：DEM_REACH L6272（各縮放級的地形圖磚要涵蓋到區域 fit 框外幾 km：z7–12 取 3D 環繞實測最遠值加餘裕，z11–13 含日照射線 40／10／3 km）、OFF L6273（狀態；OFF_PAGE＝sw.js 讀頁面的快取名）、offOK() L6274（有 caches、serviceWorker 且安全來源）、offAbs() L6275、demList() L6276–6287（fit 框外擴 DEM_REACH 的地形圖磚網址，只取 DEM_BOX 內有資料的；嘉明湖 195 張、加羅湖 174 張）、offFiles() L6288–6291（rudymap 七個檔＋MapLibre JS／CSS、pmtiles、JSZip＋地形圖磚）、offCaches() L6292–6294（該區的 rm-<區>-<時間> 快取，舊到新）、offMeta() L6295–6300（最新一份下載紀錄 rudymap/_saved/<區>.json）、offSync() L6301–6314（topoSync() 每次呼叫；路線起終點與點數變了才重查區域與是否已下載）、offDay() L6315（V133：下載日期用裝置本地日期；存的時間是 UTC，台灣早上 8 點前下載曾顯示前一天）、offShow() L6316–6330（V133：這一列在導航圖最下面的摺疊列 details#topoSave「離線地圖」，摺起來時顯示（還沒下載）／（已存在這台裝置）／（下載中…），說明改成「開導航地圖」；按鈕與說明：區外列出現有區域；未下載顯示地圖 MB 與地形圖塊張數；已下載顯示大小、魯地圖版本、下載日期，manifest 的 built 不同時提示有新版）、offSave() L6331–6365（先存頁面到 page-v1，再四路並行下載到新的 rm-<區>-<時間>，海上地形圖磚 404 可略過，最後寫下載紀錄、刪掉同區舊份；失敗就刪掉這次的部分，舊份保留）、offDel() L6366–6374（按兩下才刪，第一下 4 秒內有效）、topoData() L6375（V125：不含整點與每公里點）、topoStyle(d, rm) L6388（V133 起只有導航圖傳 rm，環繞圖一律 OpenTopoMap；V132：rm 有值時用 rudymap/ 的「步程試算 3D 底圖」：向量來源 pmtiles://rudymap/<區>.pmtiles＋官方地面圖層＋sprite，背景改成樹林色（area-15 的 rgba(165,203,165,1)），區域最低縮放以下沒有圖磚的遠處不會是灰色；山影讀另一份同樣的 DEM 來源 demHs；版權列寫改作自魯地圖、Elevate theme、OpenStreetMap 與 rudymap/README.md 授權連結；否則 OpenTopoMap；地形都是 OsmHackTW）、topoXY() L6420（點位依時間表高度自行投影，不用 Marker；V133：多兩個參數 mm、ex，給導航圖用）、topoSides() L6446（V126：標籤分左右兩欄，每欄一段連續編號，每格選連線交叉最少的分段、左右與上下方向；標籤半透明，顯示抵達時間與高度）、topoRose() L6516–6554（V133：羅盤花圖案放在 ROSE L6426，環繞圖與導航圖共用；V132：羅盤花（棕色復古八方位花樣、只標 N，原創繪製）置中置頂；方向取地圖中心水平面的投影，含傾斜；N 字在花外、保持直立；roseSize() L6515 手機 52 px、較寬 60 px，花連 N 的半徑是邊長的 39/72；topoFit() 讓羅盤下方的路線與圖釘留在它的帶狀區以下，topoSides() 會伸到羅盤下方的那一欄標籤從帶狀區下緣排起（排不下才照 V131 從頂端排），其他欄照 V131 從頂端排，穿過羅盤的連線算一次交叉；仍有東西伸進來就淡到 35%；路線高度＝GPX 高度＋約 120 個錨點的地形差，每幀讀 8 個）、topoFit() L6562、topoPlay() L6614（V133：不再呼叫 rmPrep，環繞圖只用 OpenTopoMap；topoSync() 也拿掉換區換圖）、topoBind() L6660（V132：也綁下載與刪除鈕、註冊 sw.js）、topoAuto() L6692（#3d 連結自動播放）；分享 3D 連結 link3d() 在 L7438、home() L7281（以檔案開啟時改用公開網址）
- 導航圖（V133，L6700–7065；Shainy 2026-12-16 17:18「……新增一個可供實際導航的離線3d路線地圖」）：markup：分頁列 nav.tabbar 內 div.tabset（role=tablist，三個分頁）＋button#navTab「導航」（L902–909，寬 1200 px 以下）、路線檔案卡 button#navFile（L648，寬 1200 px 以上才顯示）、<dialog id="navDlg">（L910–929：#navTop 四行 navL1–4、#navMap、#navBot 圖例與 #navSun、北方朝上／回到我的位置／全覽／關閉、details#topoSave 離線地圖）；CSS L340–360。常數 L6706：NAV_OFF 80 m（離路線多遠算偏離，同 matchRoute）、NAV_WIN 30 m（離有停留的點多近算在點上）、NAV_ACC 100 m（精度比這差不比對）、NAV_COL 天亮 #9b1c1c／曙光暮光 #d97706／天黑 #3b2a73（虛線）、NAV_ME #1565c0；NAV 狀態 L6707（window.__nav 給測試讀）。navData() L6715–6732（LAST 的路線依每 20 m 計畫時刻的 lightState 分段：天亮、曙光暮光、天黑；點位同環繞圖不含整點與每公里）、navStyle() L6739–6753（topoStyle 的地面＋三色路線、精度圈、回路線虛線；地形倍率 1）、navLag() L6759–6764（現在減這個位置的計畫時刻；離有停留的點 30 m 內，抵達到出發之間算準時；計畫日期不是今天只比時刻，差距限 ±12 小時）、navMatch() L6765–6784（80 m 內每一段取最近點；10 分鐘內接續上一點，否則取計畫時刻最接近現在的一段；都沒有就是偏離，給最近點的距離與方位）、navInfo() L6794–6827（四行：比計畫早晚；下一點；終點與天黑；已走、精度與註記）、navPlace() L6877–6932（每幀：羅盤花置中置頂（地圖中心水平面的投影）、你的位置與朝向錐、圖釘與標籤；標籤不壓圖釘、別的標籤與你，下一點優先；圖釘與標籤畫在羅盤花上面，壓到就淡到 35%；圖釘高度讀地形，每幀 6 個）、navCam() L6934–6939／navFly() L6943–6953（跟著你：朝向朝上或北方朝上、傾斜 60°、縮放 15.5、你在約七成高；每幀 jumpTo 朝目標走約 0.5 秒，elevation 用你腳下的 queryTerrainElevation；地圖 centerClampedToGround:false，見 Dead End 27）、navTurn() L6962–6969（deviceorientationabsolute 的 alpha 或 iOS 的 webkitCompassHeading，加螢幕旋轉角）、navFix() L6974–6980（watchPosition；GPS 航向只在走動、3 秒沒有羅盤時用）、navBuild() L7003–7043（第一次打開才建地圖，換路線重建；rmPrep 找到區域就用步程試算 3D 底圖）、navOpen() L7044–7050（iOS 在這一下要方位權限）、navSync() L7051–7055（topoSync 每次呼叫：有路線才顯示導航鈕）、navBind() L7056–7065。[Unverified] 對路線與重算的規則沒有實地走過。
- 分享短連結（L7155–7474）：packPts() L7166–7179、unpackPts() L7180–7193（V131：連結座標 0.0000001°、高度 0.01 m，多的一位另存 _pf，V131 前的頁面只讀 _pk）、seal() L7219–7223、unseal() L7224–7228、postPart() L7255–7261（V131：斷線重送，共 3 次）、shortLink() L7262–7279（V131：核對 10 次＋每多一段 3 次）、stHash() L7291–7297（V131：案號雜湊，實走紀錄每筆只算一次）、link() L7416–7431、longOf() L7433–7437、longNote() L7441–7446（V131：完整連結放進實走紀錄會超過 4,800 字就不帶紀錄並說明）

### 2. 路線剖面比較：multi-route-profile-comparison/index.html

- 軌跡解析：parseXml() L609–649、readFile() L661–670、loadJSZip() L651–660（讀 KMZ 才載入）
- DEM 補缺：getTile() L724–742、demAt() L743–749、ensureDtm() L2151–2163
- 路線資料：newRoute() L791–802、base() L803–850、prof() L866–958
- 負荷計算（V24，用 prof() 畫圖那條平滑剖面）：bodyKg() L962、BMR_EQ L963–965、AGE_TXT L966（Schofield 年齡層名稱，靜息註腳用）、AGE_F L967（V28 年齡係數，每列四點：下坡 5%、平地、上坡 5%、上坡 15%；6–17 歲逐歲（平地 Morgan 2002，11 歲起 1.0；上坡 Montoye 1985，6–9 歲外推；下坡＝平地）、18＝18–59 歲 1.0、60＝60–69 歲 1.22／1.01／1.03／1.03、70＝70 歲以上 1.47／1.17／1.09／1.09，3–5 歲用 6 歲那列〔Unverified〕）、AGE_OLD L968（V24–V27 存的年齡層 → 6／13／24／45／65 歲）、ageYears() L969（S.ageY 整數年齡，夾在 3–99，空白＝13）、ageRow() L970（該年齡的係數列）、ageFac() L971（四點直線內插，超過照端點）、facTxt() L972（係數印法，1 印 1.0）、AGE_NOTE L973 與 ageNote() L974（圖卡的年齡註記，依 3–5、6–9、10–17、18–29、30–59、60–69、70 歲以上七種文字，代入年齡與係數）、ageKey() L975（年齡所屬的 Schofield 年齡層）與 bmrHour() L976–978（Schofield 1985 基礎代謝；V27 起取男女兩式的平均）、bmrSpread() L979–981（男、女與平均各差幾 %）、actRest() L982–984（V27 年齡，2026-12-14 05:22：活動熱量一律扣 18–29 歲成人的基礎代謝，男女平均、每公斤上限 1.31 W）、whoTxt() L985（「13 歲・男女平均」，係數不是 1 時加「・活動依坡度 ×1.0–1.09」）、hrsOf() L986–992、packSegs() L993–1009、熱量模型 BLEND L1011（坡度 8%／12%）與 santeeW() L1012–1016（Pandolf 1977＋Santee 2001 下坡修正，末項 25·V² 依 Looney、Santee 等 2018 更正）、lcdaW() L1017–1021（Looney 2022 LCDA 背負式＋2019 坡度項，坡度夾在 −40%～+45%）、blendW() L1022–1028（8%→12% 雙曲正切漸變）、modelW() L1029、步程試算分段時間 trailParse() L1050–1066（讀 TrailJSON，實走分鐘涵蓋 ≥95% 才用）、trailTime() L1067–1080（每段秒數與 η；搭車段回 null）、trailFit() L1081–1089（高度變化相關係數，判斷是否同一路線或反向）、effortOf() L1090–1112（上坡正功 w、下坡負功 wn 仍計算，只供檢查：wn 自 2026-12-13 14:46、w 自 V27 起都不顯示；V26 起每條路線都算活動熱量：tf 是步速函數，傳入坡度，另回傳移動秒數 t）、highKm() L1113–1120、loadData() L1122–1137、packLabel() L1140–1144、packSet() L1145、packText() L1146–1149（A4 揹負文字）、packFromText() L1150–1155 與 migratePack() L1156（舊 loadText 轉背重，loadState() 呼叫）、hrsLabel() L1158、totShown() L1161、loadCallout() L1166–1177（V27：對照路線比基準路線的活動熱量、熱量合計各多或少幾 %；不再用做功）
- A4 圖卡：buildDoc() L1198–1690、drawPreview() L2169–2185、setDpi() L2538–2546、makeJpgs() L2551–2563、saveBlob() L2573–2583、canSharePdf() L2589–2595、jpgSize() L2596–2605、pdfOfJpgs() L2606–2630（V22：所有頁面合成一個 PDF，與步程試算同碼；按鈕 btnPdf 的 click 在 L2732）
- 負荷比較圖（V24，直式長圖 528 px 排版、寬至多 2,480 px；V27 起不列做功，表格三欄：路線、熱量合計、活動熱量每公里／每小時）：buildLoadDoc() L1694–1916、packRowsHtml() L2188–2197（調整與負荷表共用，data-pk 連動）、renderPacks() L2199–2216、drawLoad() L2218–2238、packInput() L2256–2264、packAct() L2265–2271、focusAt() L2272、makeLoadJpg() L2277–2283、hmTxt() L2246、trailNote() L2247–2255（負荷表「分段時間」列的說明：檔名、長度、規劃或實走時間；長度差 >10%、高度對不上時提示）；輸入與按鈕的事件在 L2746–2805；路線清單 renderList() L1986–2039、onListInput() L2045–2055、onListClick() L2079–2101
- 分頁（V25）：HTML #tabBar L278–282（右欄第一個元素，三顆 role=tab：routes／card／load，aria-controls 指 routeCard／prevCard／loadCard）；CSS L117–136（980 px 以上是右欄上方切換、路線鈕隱藏；以下是固定底部分頁列 56 px＋1 px 線，各分頁用 body 的 tab-routes／tab-card／tab-load 隱藏其他區塊）與手機直式 #editCard 停靠在分頁列上（bottom 57 px，L215）；切換程式 L2813–2780（cur 預設 routes，寬螢幕時 routes 對應 card；切換後送 resize 讓預覽與編輯圖依新寬度重畫；手機切換捲回頂端）；負荷頁各路線是 details.pk 一列（renderPacks() 輸出，LDOPEN L2198 記住展開，toggle 監聽 L2780，清空路線時一併清掉），收起時 .pk-v 顯示爬升做功與熱量、.pk-m 顯示背重與時間（drawLoad() 填入）；loadFileName() 的「負荷比較」先換底線，檔名維持 Load_comparison。
- 步速（V26）：TERR_ETA／TERR_KEYS／TERR_TXT L1030（路況與 η，同步程試算 TRAIL_ETA）、toblerMs() L1031（Tobler 1993，水平速度 m/s）、paceFn() L1032–1039（每 20 m 依坡度給 Tobler 時間 × k；η 先取分段時間各段，否則路線的 o.terr；分段時間標搭車的段回 null）、calCand() L1040（分段時間帶實走時間的路線）、calOf() L1041–1049（校正：k＝實走移動時間 ÷ 同樣各段的 Tobler 時間，stop＝停留 ÷ 移動；取 o.cal 那條，否則第一條；S.cal＝"none" 關閉；k 不在 0.5–3 不用）；loadData() L1122–1137 的時間順序：手填 → 分段時間總時間 → 估（Tobler 時間 × k ×（1＋stop），hsrc＝"est"）→ 無；回傳 L.cal；calNote() L2240–2245 寫在步速選單下；HTML #ldCal L330、#ldCalNote；路況選單在 renderPacks() 各列（data-terr，change 監聽 L2778），步速選單 change L2779；S.cal 與各路線 o.terr、o.cal 隨專案存。
- 不分男女（V27，Shainy 2026-12-13 21:04「1+2，且目前男女差異極微，調查正確性，若正確，也不再分男女」）：行走耗能公式（Santee／Pandolf、LCDA）沒有性別項，只有 Schofield 基礎代謝分男女（50 kg、10–17 歲女低 11.7%）；V26 的活動熱量男女差（女 +0.3–1.7%）是 Santee 毛代謝扣掉各自基礎代謝的副作用（LCDA 段互相抵消），合計差 3.0–4.3%。改為一個值：bmrHour(body) 取兩式平均、bmrSpread() 給男、女與平均的差（50 kg 時 6.2%）；loadData() 每條路線 e、rest、tot、pkm、phr（沒有 x.m／x.f）；L.bmr 一個數、L.bmrPm 差 %；whoTxt() 寫「男女平均」；負荷表收起列只有熱量合計（「… 大卡」）；V26 18:56 的男女分列取消。
- 每公里／每小時（V26，Shainy 19:15）：effortOf() L1090–1112 另回傳 d（有步速的水平公尺數，與 t 同一批步）；loadData() L1122–1137 加 pkm（活動 ÷ 步行 km）與 phr（活動 ÷ 行進小時，不含休息）；buildLoadDoc() 表格第三欄（20:24 起與主表同一列；V27 起不列做功、不分男女）：XM＝[222, 378]、WM＝[146, 108]、W1 172；「每公里」與合計同一行、「每小時」與「活動＋靜息」同一行，數值靠右；第一欄放不下時累積爬升／下降自成一行（RL 的 g1／g2／gs／gh）；欄頭「熱量合計／大卡・活動＋靜息」「活動熱量／大卡・不含靜息」，不用「÷」；圖例加文字項（k＝txt）「每小時：以行進時間計，不含休息」；註腳與說明各一段。loadScale() L2217：超過 1,600 萬像素時整張等比縮小，說明已寫明；七條路線中文長圖 2,419 × 6,613 px（293 dpi）、英文 2,269 × 7,052 px（274 dpi）。
- 剖面編輯：drawEdit() L2298–2363、edWire() L2436–2525
- 儲存：saveState() L2636–2639、loadState() L2640–2651（S.body 體重、S.ageY 整數年齡（V28，取代 S.age 年齡層；舊專案只有 S.age 時依 AGE_OLD 換成年齡）、S.cal 步速校正（V26），都是字串；性別選項 V26 起取消；各路線 o.pack、o.hrs、o.cmp、o.terr、o.cal 隨專案存）
- 分享短連結（L2840–3095）：與步程試算同構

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
