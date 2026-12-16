// The services' AI workspace (assets/js/services.js): what the AI answers to each of a line's requests.
// The requests themselves, the members' names and the documents are in index.html (data-i18n); this file holds the
// answers, in both languages, because they are put together and streamed out by the script.
// Per line, per request (in the order of the requests in index.html):
//   team  the AI team members that take part (positions in the line's member list), in the order they start
//   docs  the documents (positions in the line's cards) this request is about
//   hi    the row of the table the answer comes down to
//   zh / en:
//     notes  what each of those members did, in a few words (same order as team)
//     sum    the conclusion, one sentence (<b> marks the figures it rests on)
//     pts    three to five findings, each with its number
//     tk, th, tr   a small table or ranking: its caption, its column heads (two to four), its rows
//     rec    the recommendation (the team decides; this is what we would do first)
// Development: the figures come from the platform's recorded demo case (marketing's copy for the website, 2026-12-04:
// 內湖區潭美段四小段 369, and for request 6 a site in 中山區正義段). They are the screen at the time of recording and
// platform estimates, not verified, and the page says so under the answer (svc.dev.note): "示範案例為錄影當時的畫面，數字
// 為平台估算，未經查證。" No scores, and no advice to buy: the answers describe what the demo screen ranked or showed.
// Each request's cards are the chapters of its story video (index.html, data-st). The other lines' figures are one
// consistent made-up project: they agree with the documents' captions and the pop-up's steps in index.html (18 rules,
// 23 clashes, 18 mm in 6 places, level 7 four days behind, 62% this period, 312 units of equipment, chiller CH-2 in
// week 3, 12 upgrades). No real company or client is named.
// Their later requests (design 4 and 5, construction 4, operations 4) are the platform's document automation, each with
// a story video of its own like development's (render/doc-stories.py): their figures are the screen recordings of a
// made-up project (濱湖大樓新建工程; the company and person names are blurred in the videos), and the page says so under
// the answer (svc.doc.note).
// scripts/build-fonts.cjs reads every file in assets/js, so the web fonts hold these characters once they are rebuilt.
window.PRISM_SVC = {
  // ---------- 01 development (six requests; members: 0 site search, 1 zoning and floor area, 2 surroundings,
  // 3 massing, 4 financial model, 5 façades, 6 sun and wind, 7 market prices, 8 feng shui, 9 reports) ----------
  dev: [
    // 1 the top sites in Taipei
    { team: [0, 1, 2, 4], docs: [], hi: 0,
      zh: {
        notes: ["全市 53 標，條件內 29 筆，排出前 4 名", "第 1 名可建樓地板 983 m²", "看第 1 名周邊的交通、醫療和綠地", "稅前淨利 3.55 億，投資報酬率 185.6%"],
        sum: "符合條件的地有 <b>29</b> 筆。示範畫面中排名第 1 的是<b>內湖潭美段 369</b>。",
        pts: [
          "全市公開出售／法拍 <b>53</b> 標；限定 20–500 坪、住宅，範圍內 29 筆。",
          "排除法規限制或暫不可開發 <b>7</b> 筆，另有 18 筆未評分，剩 4 筆排名。",
          "示範畫面中第 1 名是潭美 369：第三種住宅區、<b>132 坪</b>，可建樓地板 983 m²。",
          "財務試算稅前淨利 <b>3.55 億</b>，投資報酬率 185.6%。"
        ],
        tk: "篩選過程（示範畫面）", th: ["步驟", "筆數"],
        tr: [["全市公開出售／法拍", "53"], ["符合條件", "29"], ["進入排名", "4"]],
        rec: "排名只是起點：出價前要再確認法拍條件（示範案是不點交、有優先承買權）並重算財務。"
      },
      en: {
        notes: ["53 listings city-wide, 29 within the criteria, top 4 ranked", "No. 1 allows 983 m² of floor area", "Transport, healthcare and green space around No. 1", "Pre-tax profit NT$355M, return on investment 185.6%"],
        sum: "<b>29</b> sites meet the criteria. In the demo, <b>Lot 369, Tanmei, Neihu</b> ranked first.",
        pts: [
          "<b>53</b> sites are listed for sale or auction across Taipei; 29 are 66–1,650 m² (20–500 ping) and zoned for housing.",
          "<b>7</b> are ruled out by zoning or cannot be developed yet, and 18 are not scored, leaving 4 to rank.",
          "In the demo, No. 1 was Lot 369 in Tanmei: Residential Zone 3, <b>437 m²</b> (132 ping), 983 m² of buildable floor area.",
          "The financial model gives a pre-tax profit of <b>NT$355M</b> and a return on investment of 185.6%."
        ],
        tk: "Screening (demo)", th: ["Step", "Sites"],
        tr: [["Listed for sale or auction", "53"], ["Meet the criteria", "29"], ["Ranked", "4"]],
        rec: "A ranking is a starting point. Before bidding, check the auction terms (in the demo: no vacant possession and a right of first refusal) and rerun the financials."
      } },
    // 2 what the site can take, and what is around it
    { team: [1, 2, 8], docs: [], hi: 3,
      zh: {
        notes: ["第三種住宅區，建蔽／容積 45／225%，可建樓地板 983 m²", "250 m 內建物樓高和街區密度、捷運／公園／醫療／學校步行範圍", "明堂、靠山和路沖，供客戶問起時參考"],
        sum: "基地 <b>437 m²</b>（132.2 坪），第三種住宅區，法規上可建樓地板 <b>983 m²</b>（不含獎勵），高度比斜面 1:1.5 檢核符合。",
        pts: [
          "建蔽／容積 <b>45／225%</b>：可建樓地板 983 m²，還沒算容積獎勵。",
          "3D 高度比斜面 1:1.5 檢核符合：最不利點 <b>23.4 m</b>，上限 30.7 m。",
          "沿臨路方向切剖面，對照法規包絡和周邊建物，看可以蓋多高。",
          "周邊：盤點 <b>250 m</b> 內每一棟建物的樓高和街區密度，並標出捷運、公園、醫療和學校的步行範圍。",
          "風險提示：基地有土壤液化潛勢；示範畫面的土地成本 <b>0.40 億</b>（拍賣底價）。"
        ],
        tk: "基地概要（示範畫面）", th: ["項目", "數值"],
        tr: [["基地面積", "437 m²（132.2 坪）"], ["使用分區", "第三種住宅區"], ["建蔽／容積", "45／225%"], ["可建樓地板", "983 m²（不含獎勵）"], ["高度檢核", "23.4 m，上限 30.7 m"]],
        rec: "現勘時對照剖面看臨路和鄰棟高度，並先調地質資料確認液化潛勢；容積獎勵另外試算，983 m² 還沒算進去。"
      },
      en: {
        notes: ["Residential Zone 3, coverage and floor area ratios 45% / 225%, 983 m² of buildable floor area", "Building heights and block density within 250 m; walking distances to the MRT, parks, clinics and schools", "Frontage, backing and road alignment, for when clients ask"],
        sum: "The site is <b>437 m²</b> (132.2 ping) in Residential Zone 3. Zoning allows <b>983 m²</b> of floor area before bonuses, and it passes the 1:1.5 height-plane check.",
        pts: [
          "Site coverage and floor area ratios of <b>45% and 225%</b>: 983 m² of buildable floor area, before any bonus.",
          "The 3D height-plane check (1:1.5) passes: the critical point is at <b>23.4 m</b>, against a limit of 30.7 m.",
          "Sections cut along the street compare the zoning envelope with the neighbours, to show how tall you can build.",
          "Around the site: the height of every building within <b>250 m</b> and the block density, plus the MRT, parks, clinics and schools within walking distance.",
          "Risks flagged: the site lies in a soil-liquefaction potential zone; the land cost in the demo is <b>NT$40M</b> (the auction reserve)."
        ],
        tk: "Site summary (demo)", th: ["Item", "Value"],
        tr: [["Site area", "437 m² (132.2 ping)"], ["Zoning", "Residential Zone 3"], ["Coverage / floor area ratio", "45% / 225%"], ["Buildable floor area", "983 m² (before bonuses)"], ["Height check", "23.4 m, limit 30.7 m"]],
        rec: "On the site visit, compare the street and the neighbours' heights with the sections, and get the ground survey for liquefaction first. Model any floor-area bonus separately: the 983 m² does not include it."
      } },
    // 3 how tall, and which façade
    { team: [3, 5, 6], docs: [], hi: 0,
      zh: {
        notes: ["第一名 7F・23.4 m，計容 980 m²", "評估 9 款立面，三個取向各推一款", "春秋分立面平均直射 4.9 小時"],
        sum: "建議用<b>深陽臺加外緣植栽</b>：可登記陽臺約 <b>31.9 坪</b>，外殼節能 Req 上界 <b>30.9%</b>。",
        pts: [
          "以第一名量體（一般・斜線退台，7F）評估 <b>9</b> 款立面。",
          "法規效益、節能、市場語彙三個取向各推一款。",
          "深陽臺加外緣植栽可登記陽臺約 <b>31.9 坪</b>，免計容積；另外兩款沒有這項效益。",
          "外殼節能 Req 上界 30.9%，水平遮陽格柵是 35.3%（越低越好）。",
          "南向日照最長 <b>9.8 小時</b>，北向最短 1.0 小時。"
        ],
        tk: "立面前三名", th: ["名次", "立面", "取向"],
        tr: [["第一名", "深陽臺加外緣植栽", "法規效益"], ["第二名", "水平遮陽格柵", "節能"], ["第三名", "石材基座加金屬框格", "市場語彙"]],
        rec: "先用深陽臺加外緣植栽。想主打節能的話，第三名的外殼節能比較有餘裕（Req 上界 26.5%），可以再比較。"
      },
      en: {
        notes: ["Top scheme: 7 storeys, 23.4 m, 980 m² counted floor area", "9 façades assessed, one picked for each of three aims", "Façades average 4.9 h of direct sun at the equinox"],
        sum: "Go with <b>deep balconies with planted edges</b>: about <b>105 m²</b> (31.9 ping) of registrable balcony, and an envelope Req upper bound of <b>30.9%</b>.",
        pts: [
          "<b>9</b> façades were assessed on the top massing scheme (standard, stepped back, 7 storeys).",
          "One was picked for each aim: regulatory gain, energy, market appeal.",
          "Deep balconies with planted edges add about <b>105 m²</b> of registrable balcony that does not count toward floor area; the other two do not.",
          "Envelope Req upper bound: 30.9%, against 35.3% for horizontal louvres (lower is better).",
          "South faces get the most sun, <b>9.8 h</b>; north faces the least, 1.0 h."
        ],
        tk: "Top three façades", th: ["Rank", "Façade", "Aim"],
        tr: [["1", "Deep balconies with planted edges", "Regulatory gain"], ["2", "Horizontal louvres", "Energy"], ["3", "Stone base with metal frames", "Market appeal"]],
        rec: "Start with deep balconies with planted edges. If energy is the selling point, compare the third option: its envelope has more margin (Req upper bound 26.5%)."
      } },
    // 4 what it makes, and the bid ceiling
    { team: [7, 3, 4], docs: [], hi: 1,
      zh: {
        notes: ["內湖預售中位 111.4 萬/坪", "可銷售 471 坪", "稅前淨利 3.55 億，投資報酬率 185.6%，出價上限每坪 212 萬"],
        sum: "這案賺錢：稅前淨利 <b>3.55 億</b>，投資報酬率 <b>185.6%</b>，比公司關卡 23.8% 高 161.8 個百分點。",
        pts: [
          "總銷 <b>5.46 億</b>：售價 111.4 萬/坪，加車位 0.22 億。",
          "總成本 <b>1.91 億</b>，最大的是營建（含設計、拆除），占 46.5%。",
          "獲利對售價最敏感：每坪少 1 萬，稅前淨利少 437 萬。",
          "售價跌到 <b>38.6 萬/坪</b>就跌破關卡，30.3 萬/坪不賺錢。",
          "用殘餘法反推，出價上限每坪 <b>212 萬</b>；示範畫面的預估取得成本是每坪 30 萬。"
        ],
        tk: "三種情境", th: ["情境", "投資報酬率"],
        tr: [["保守", "172.2%"], ["基準", "185.6%"], ["樂觀", "199.3%"]],
        rec: "售價守在每坪 38.6 萬以上；開價用內湖預售中位 111.4 萬試算，不宜再拉高。"
      },
      en: {
        notes: ["Neihu pre-sale median NT$1.114M per ping", "471 ping saleable", "Pre-tax profit NT$355M, return on investment 185.6%, bid ceiling NT$2.12M per ping"],
        sum: "The project pays: a pre-tax profit of <b>NT$355M</b> and a return on investment of <b>185.6%</b>, 161.8 points above the 23.8% hurdle.",
        pts: [
          "Sales of <b>NT$546M</b>: NT$1.114M per ping, plus NT$22M of parking.",
          "Costs of <b>NT$191M</b>, the largest being construction (with design and demolition) at 46.5%.",
          "Profit is most sensitive to price: every NT$10,000 per ping less takes NT$4.37M off pre-tax profit.",
          "Below <b>NT$386,000 per ping</b> the project misses the hurdle; at NT$303,000 it makes nothing.",
          "Working back from the residual value, the bid ceiling is <b>NT$2.12M per ping</b>; the estimated acquisition cost in the demo is NT$300,000 per ping."
        ],
        tk: "Three scenarios", th: ["Scenario", "Return on investment"],
        tr: [["Conservative", "172.2%"], ["Base", "185.6%"], ["Optimistic", "199.3%"]],
        rec: "Hold the price above NT$386,000 per ping, and model sales at the Neihu pre-sale median of NT$1.114M; don't push it higher."
      } },
    // 5 the bottom line on one page, and a report
    { team: [4, 3, 9], docs: [], hi: 2,
      zh: {
        notes: ["投資報酬率 185.6%（平台估算，未經查證）", "計容 980 m²，18 戶", "基礎、標準、進階三種報告"],
        sum: "一頁看完四個數字：投資報酬率 <b>185.6%</b>（平台估算，未經查證）、稅前淨利 <b>3.55 億</b>、出價上限每坪 <b>212 萬</b>、計容 980 m²。要不要出價由你們決定，報告已經備好。",
        pts: [
          "投資報酬率 <b>185.6%</b>（平台估算，未經查證），門檻 23.8%。",
          "稅前淨利 <b>3.55 億</b>，毛利率 75.8%。",
          "出價上限每坪 <b>212 萬</b>；示範畫面的預估取得成本是每坪 30 萬。",
          "量體計容 <b>980 m²</b>，18 戶。",
          "<b>土開規劃策略報告</b>一鍵產出三種：基礎版看懂這塊地，標準版算清能蓋多少、賺不賺，進階版看見蓋起來的樣子；另有可互動的 3D 規劃策略報告，可以直接拿去開會。"
        ],
        tk: "一頁決策（示範畫面）", th: ["項目", "數字"],
        tr: [["投資報酬率", "185.6%（平台估算，未經查證）"], ["稅前淨利", "3.55 億"], ["出價上限", "每坪 212 萬"], ["量體", "計容 980 m²，18 戶"]],
        rec: "這一頁是錄影當時的平台估算，不是買或不買的答案。董事會前先確認法拍條件、重算財務；給老闆看標準版（能蓋多少、賺不賺），再附上 3D 報告。"
      },
      en: {
        notes: ["Return on investment 185.6% (platform estimate, not verified)", "980 m² counted floor area, 18 units", "Three reports: Basic, Standard, Advanced"],
        sum: "Four figures on one page: a return on investment of <b>185.6%</b> (platform estimate, not verified), a pre-tax profit of <b>NT$355M</b>, a bid ceiling of <b>NT$2.12M per ping</b> and 980 m² of counted floor area. Whether to bid is your call; the report is ready.",
        pts: [
          "Return on investment: <b>185.6%</b> (platform estimate, not verified), against a hurdle of 23.8%.",
          "Pre-tax profit: <b>NT$355M</b>, a gross margin of 75.8%.",
          "Bid ceiling: <b>NT$2.12M per ping</b>; the estimated acquisition cost in the demo is NT$300,000 per ping.",
          "Massing: <b>980 m²</b> of counted floor area, 18 units.",
          "The <b>land development planning strategy report</b> comes in three versions at one click: Basic explains the land, Standard works out what you can build and whether it pays, Advanced shows what it will look like. The interactive 3D planning strategy report is ready for the meeting room."
        ],
        tk: "One-page decision (demo)", th: ["Item", "Figure"],
        tr: [["Return on investment", "185.6% (platform estimate, not verified)"], ["Pre-tax profit", "NT$355M"], ["Bid ceiling", "NT$2.12M per ping"], ["Massing", "980 m² counted floor area, 18 units"]],
        rec: "This page is the platform's estimate at the time of recording, not an answer to whether to buy. Before the board, check the auction terms and rerun the financials; give the boss the Standard report (what you can build and whether it pays), with the 3D report attached."
      } },
    // 6 off-market sites: redevelopment and senior housing
    { team: [0, 2], docs: [], hi: 2,
      zh: {
        notes: ["海砂屋列管 147 筆，範圍內 107 筆；樂齡快篩優先研究 54 筆", "步行到捷運約 291 m，長者約 5.8 分鐘"],
        sum: "全市海砂屋列管 <b>147</b> 筆，範圍內 <b>107</b> 筆。示範畫面中第 1 名是<b>中山區正義段的一處基地</b>：以都更計、屋齡 50 年以上。",
        pts: [
          "不只看法拍：從全市海砂屋列管的 <b>147</b> 筆找起，範圍內 107 筆，另有 6 筆未評分。",
          "示範畫面中第 1 名是中山區正義段的一處基地，以都更計、屋齡 <b>50 年以上</b>。",
          "樂齡快篩：全市 107 筆，其中 <b>54</b> 筆列為優先研究。",
          "樂齡的示範畫面中，第 1 名也是中山區正義段的一處基地：生活圈適配、可開發，步行到捷運約 <b>291 m</b>，長者約 5.8 分鐘。"
        ],
        tk: "篩選過程（示範畫面）", th: ["步驟", "筆數"],
        tr: [["海砂屋列管", "147"], ["範圍內", "107"], ["樂齡優先研究", "54"]],
        rec: "未上市的地沒有標售，下一步是確認產權、住戶的都更意願和樂齡住宅的相關法規。示範排名是錄影當時的畫面，之後可能已經變動。"
      },
      en: {
        notes: ["147 sea-sand listings, 107 within the criteria; 54 marked for priority senior-housing study", "About 291 m to the MRT, 5.8 min at a senior's pace"],
        sum: "<b>147</b> buildings across Taipei are listed for sea-sand concrete, <b>107</b> of them within the criteria. In the demo, No. 1 was <b>a site in Zhengyi Section, Zhongshan District</b>: counted as urban renewal, with buildings over 50 years old.",
        pts: [
          "Looking beyond auctions: of the <b>147</b> buildings listed for sea-sand concrete across Taipei, 107 are within the criteria and 6 are not scored.",
          "In the demo, No. 1 was a site in Zhengyi Section, Zhongshan District: counted as urban renewal, with buildings <b>over 50 years</b> old.",
          "Senior-housing screen: 107 sites city-wide, <b>54</b> of them marked for priority study.",
          "In the senior-housing demo, No. 1 was also a site in Zhengyi Section, Zhongshan District: a good fit for everyday amenities and developable, about <b>291 m</b> on foot from the MRT, 5.8 minutes at a senior's pace."
        ],
        tk: "Screening (demo)", th: ["Step", "Sites"],
        tr: [["Listed for sea-sand concrete", "147"], ["Within the criteria", "107"], ["Priority study for senior housing", "54"]],
        rec: "Off-market sites are not for sale yet. The next step is the title, the residents' appetite for redevelopment and the rules for senior housing. The demo ranking is the screen at the time of recording and may have changed since."
      } }
  ],

  // ---------- 02 design ----------
  design: [
    { team: [0, 1, 3], docs: [0, 1], hi: 0,
      zh: {
        notes: ["退縮、高度、容積共 18 條", "冬至日 9 至 15 時", "退台、中庭與開口的樓地板面積"],
        sum: "這個方案 <b>18 條</b>法規全數符合，冬至日北側鄰地最少仍有 <b>2.6 小時</b>日照，可以往下發展。",
        pts: [
          "逐條檢討退縮、高度、容積共 <b>18 條</b>，全數符合；最接近上限的是北側臨路的道路高度比，仍有 <b>0.5 m</b> 餘裕。",
          "建築高度 <b>45.6 m</b>，比限高低 4.4 m；建蔽率 <b>18%</b>，總樓地板面積 <b>9,202 m²</b>。",
          "北側最高、往南逐層退台成階梯狀的屋頂花園，冬至日 9 至 15 時北側鄰地最少保有 <b>2.6 小時</b>日照。",
          "退台平台冬至日平均有 <b>5.5 小時</b>日照，適合種植；挖空的中庭和開口讓光和風進到建築內側。"
        ],
        tk: "法規與日照檢討", th: ["項目", "結果", "標準"],
        tr: [["法規 18 條", "全數符合", "18 條"], ["建築高度", "45.6 m", "50 m 以下"], ["北側鄰地冬至日照", "2.6 小時", "2 小時以上"]],
        rec: "可以直接往下發展。北側的道路高度比只剩 0.5 m 餘裕，之後若要加高屋頂設備或女兒牆，要先重新檢討；下一步可以細化退台屋頂花園的植栽與排水。"
      },
      en: {
        notes: ["18 rules on setbacks, height and floor area", "Winter solstice, 9:00 to 15:00", "Floor areas of the terraces, the courtyard and the openings"],
        sum: "The scheme meets all <b>18</b> rules and still leaves the neighbours to the north at least <b>2.6 hours</b> of sun at the winter solstice: it can go forward.",
        pts: [
          "All <b>18 rules</b> on setbacks, height and floor area were checked one by one, and all are met. The closest to its limit is the height-to-road-width ratio on the north street, with <b>0.5 m</b> to spare.",
          "The building is <b>45.6 m</b> high, 4.4 m under the height limit, with <b>18%</b> site coverage and <b>9,202 m²</b> of floor area.",
          "It is highest on the north and steps down floor by floor to the south in planted roof terraces: the neighbours to the north keep at least <b>2.6 hours</b> of sun between 9:00 and 15:00 at the winter solstice.",
          "The terraces get <b>5.5 hours</b> of sun on average at the winter solstice, enough for planting; the hollowed courtyard and openings bring light and air into the building's inner side."
        ],
        tk: "Code and sunlight", th: ["Check", "Result", "Required"],
        tr: [["18 rules", "All met", "18"], ["Height", "45.6 m", "Under 50 m"], ["Solstice sun to the north", "2.6 h", "At least 2 h"]],
        rec: "It can go straight on to the next stage. The road height ratio on the north has only 0.5 m to spare, so raising the roof plant or the parapet later needs checking again first; the next step is to detail the planting and drainage of the roof terraces."
      } },
    { team: [0, 1, 3], docs: [3], hi: 0,
      zh: {
        notes: ["容積樓地板面積", "外牆受熱與空調負荷", "結構、外牆、機電數量"],
        sum: "這個方案每坪造價估計 <b>18.6 萬元</b>，還有大約 <b>4%</b> 可以省，主要在外牆鰭片與逐層退台。",
        pts: [
          "每坪造價概算 <b>18.6 萬元</b>：結構 34%、外牆 22%、機電 27%、其他 17%。",
          "逐層退台，部分柱位需要轉換，每坪鋼筋用量多 <b>5%</b>。",
          "垂直鰭片每 1.5 m 一道，約佔外牆造價 <b>30%</b>；放寬到 1.8 m 外觀差異不大。",
          "弧形樓板邊統一成同一個半徑，帷幕單元和模板就能在各層重複使用。"
        ],
        tk: "造價概算", th: ["項目", "每坪", "可省"],
        tr: [["結構", "6.3 萬", "1.5%"], ["外牆", "4.1 萬", "2%"], ["機電", "5.0 萬", "0.5%"]],
        rec: "鰭片間距從 1.5 m 放寬到 1.8 m、退台柱位對齊下層柱線，估計可以省下大約 <b>4%</b>，每坪約 0.7 萬元，造型幾乎不變。"
      },
      en: {
        notes: ["Floor area", "Heat on the facades, cooling load", "Structure, facade and services quantities"],
        sum: "The scheme is estimated at <b>NT$56,300</b> per m², with about <b>4%</b> still to save, mostly in the facade fins and the floor-by-floor setbacks.",
        pts: [
          "Estimated cost <b>NT$56,300</b> per m²: structure 34%, facade 22%, building services 27%, other 17%.",
          "The floors step back one by one, so some columns need transferring: <b>5%</b> more reinforcement per m².",
          "The vertical fins, one every 1.5 m, are about <b>30%</b> of the facade cost; at 1.8 m the facade would look much the same.",
          "With one radius for every curved slab edge, curtain-wall units and formwork can be reused from floor to floor."
        ],
        tk: "Cost estimate", th: ["Item", "Per m²", "To save"],
        tr: [["Structure", "NT$19,100", "1.5%"], ["Facade", "NT$12,400", "2%"], ["Building services", "NT$15,100", "0.5%"]],
        rec: "Spacing the fins at 1.8 m instead of 1.5 m and lining the setback columns up with those below would save about <b>4%</b>, around NT$2,250 per m², with almost no change to the form."
      } },
    { team: [2, 3, 4], docs: [2], hi: 0,
      zh: {
        notes: ["比對結構、機電、建築 3 個模型", "估算修改影響的數量", "依 BEP 對應負責單位"],
        sum: "有。結構與管線共 <b>23</b> 處衝突，其中 <b>5</b> 處會影響淨高，需要在發包前解決。",
        pts: [
          "<b>23 處</b>衝突包含風管穿梁 9 處、消防管與梁 8 處、排水管與柱 6 處。",
          "最集中的位置在 B1 機房上方與 3F 轉換層，合計 <b>14 處</b>。",
          "有 <b>5 處</b>會讓走道淨高低於 2.4 m，需要調整梁深或管線路徑。",
          "其餘 <b>18 處</b>調整管線高程就能解決，不影響結構。"
        ],
        tk: "衝突清單", th: ["類型", "數量", "影響淨高"],
        tr: [["風管與梁", "9 處", "3 處"], ["消防管與梁", "8 處", "2 處"], ["排水管與柱", "6 處", "0 處"]],
        rec: "建議先開一次協調會處理影響淨高的 5 處；其餘 18 處依 BEP 的分工交給機電顧問修改，改完再檢查一次。"
      },
      en: {
        notes: ["Structure, services and architecture models compared", "Quantities affected by the changes", "Each clash matched to its owner in the BEP"],
        sum: "Yes. There are <b>23</b> clashes between structure and services. <b>5</b> of them affect clear height and need to be resolved before tender.",
        pts: [
          "The <b>23</b> clashes: 9 ducts through beams, 8 sprinkler pipes against beams, 6 drainage pipes against columns.",
          "Most are above the B1 plant room and at the level 3 transfer floor: <b>14</b> between them.",
          "<b>5</b> would bring corridor clear height below 2.4 m. They need a change of beam depth or pipe route.",
          "The other <b>18</b> can be solved by changing pipe levels, with no effect on the structure."
        ],
        tk: "Clashes", th: ["Type", "Count", "Affect clear height"],
        tr: [["Ducts and beams", "9", "3"], ["Sprinkler pipes and beams", "8", "2"], ["Drainage pipes and columns", "6", "0"]],
        rec: "We suggest one coordination meeting for the 5 that affect clear height. The other 18 go to the services consultant, as the BEP assigns them, and are checked again once changed."
      } },
    // 4 the tender documents (story: assets/video/design/design-4.mp4)
    { team: [5, 4, 6], docs: [], hi: 2,
      zh: {
        notes: ["讀取契約、規範與圖說，寫出 EIR", "依 EIR 寫出 BEP，必要規則全部通過", "排出 8 項主要交付成果的時程"],
        sum: "招標要的三份文件都寫好了：<b>EIR</b> 已發行，<b>BEP V2</b> 必要規則全部通過，<b>MIDP</b> 排出 8 項交付成果，正在審查。",
        pts: [
          "<b>EIR</b> 列出建築、結構、機電的發展程度（LOD <b>300／350／300</b>）和交付格式（RVT／IFC），必要規則檢核可發行。",
          "<b>BEP</b> 寫出組織架構、權責分工和 4 項 BIM 應用：設計協同、碰撞檢討、工程數量計算、施工規劃；契約引用、權責分工、交付時程 <b>3 項</b>必要規則全部通過。",
          "<b>MIDP</b> 把 <b>8 項</b>主要交付成果排到 2027 年 4 月：EIR、BEP 已發行，聯合模型、碰撞檢討報告、施工圖說和月報進行中。",
          "每份文件都走同樣的五步：讀取專案文件、產生草稿、品質檢核、審查定稿、發行。"
        ],
        tk: "三份文件", th: ["文件", "版本", "狀態"],
        tr: [["EIR", "V1", "已發行"], ["BEP", "V2", "已發行"], ["MIDP", "V1", "審查中"]],
        rec: "EIR 和 BEP 可以直接放進招標文件，MIDP 審查定稿後一起發出。得標後，承攬團隊的 BEP 依這份 EIR 檢核就好。"
      },
      en: {
        notes: ["EIR written from the contract, specifications and drawings", "BEP written from the EIR; every required rule passed", "8 main deliverables scheduled"],
        sum: "The three tender documents are written: the <b>EIR</b> is issued, the <b>BEP V2</b> passes every required rule, and the <b>MIDP</b> schedules 8 deliverables and is under review.",
        pts: [
          "The <b>EIR</b> sets each discipline's level of development (LOD <b>300/350/300</b> for architecture, structure and MEP) and the delivery formats (RVT/IFC); the required rules say it can be issued.",
          "The <b>BEP</b> sets out the team, who does what and 4 BIM uses: design coordination, clash review, quantity take-off and construction planning. All <b>3</b> required rules pass: the contract references, the roles, and dates that match the MIDP.",
          "The <b>MIDP</b> schedules <b>8</b> main deliverables to April 2027: the EIR and BEP are issued; the federated model, clash report, construction drawings and monthly reports are in progress.",
          "Every document goes through the same five steps: read the project documents, draft, quality check, review, issue."
        ],
        tk: "The three documents", th: ["Document", "Version", "Status"],
        tr: [["EIR", "V1", "Issued"], ["BEP", "V2", "Issued"], ["MIDP", "V1", "Under review"]],
        rec: "The EIR and BEP can go straight into the tender documents, with the MIDP once its review is done. After the award, the contractor's BEP only needs checking against this EIR."
      } },
    // 5 coordinating the models (story: assets/video/design/design-5.mp4)
    { team: [7, 2, 8, 9, 10], docs: [], hi: 0,
      zh: {
        notes: ["建築、結構、機電 3 個模型合成聯合模型", "找出 24 處碰撞，各自寫下處理方案", "依 BEP 檢核 8 項，1 項未通過", "第 3 次協調會議，決議 4 項", "B1 梁下風管淨高，送出釋疑"],
        sum: "三個模型已合成聯合模型，找到 <b>24 處</b>碰撞，其中 <b>1 處</b>高風險；處理方案在第 3 次協調會議決議，要設計單位確認的另開 <b>RFI-007</b>。",
        pts: [
          "聯合模型在三專業共用的基準點上合成，碰撞位置用紅色標出，共 <b>24 處</b>。",
          "最嚴重的是 <b>CL-014</b> 風管與梁碰撞：處理方案是風管下移 <b>75 mm</b>，避開 B1（400×600）梁，更新機電模型後重新檢核。",
          "依 BEP 檢核 <b>8 項</b>：5 項通過、1 項未通過、2 項待處理；未通過的是碰撞檢查（QC-06）。",
          "第 3 次協調會議決議 <b>4 項</b>，每項都有負責人和期限。",
          "風管下移後天花板高度是否仍符合設計，寫成 <b>RFI-007</b>，附 S-103 梁詳圖和碰撞檢討報告，等設計單位回覆。"
        ],
        tk: "碰撞的去向", th: ["項目", "處理", "狀態"],
        tr: [["CL-014 風管與梁碰撞", "風管下移 75 mm", "處理中"], ["RFI-007 B1 梁下風管淨高", "請設計單位確認天花板高度", "待回覆"], ["QC-06 碰撞檢查", "改完重新檢核", "未通過"]],
        rec: "RFI-007 回覆後更新機電模型，再跑一次碰撞檢查；QC-06 通過後，檢核成果報告書就能定稿。"
      },
      en: {
        notes: ["Architecture, structure and MEP combined into one federated model", "24 clashes found, a fix written for each", "8 checks against the BEP, 1 failed", "3rd coordination meeting, 4 decisions", "RFI sent on the duct clearance under a B1 beam"],
        sum: "The three models are federated and <b>24</b> clashes found, <b>1</b> of them high risk. The fixes were decided at the 3rd coordination meeting, and what the designers must confirm has gone out as <b>RFI-007</b>.",
        pts: [
          "The federated model is put together on the base point the three disciplines share, with the <b>24</b> clashes marked in red.",
          "The most serious is <b>CL-014</b>, a duct against a beam: the fix moves the duct down <b>75 mm</b> to clear the B1 (400×600) beam, then the MEP model is updated and checked again.",
          "<b>8</b> checks against the BEP: 5 passed, 1 failed, 2 pending. The one that failed is the clash check (QC-06).",
          "The 3rd coordination meeting made <b>4</b> decisions, each with an owner and a deadline.",
          "Whether the ceiling height still works with the duct lowered went out as <b>RFI-007</b>, with the S-103 beam detail and the clash report attached, awaiting the designers' reply."
        ],
        tk: "Where the clashes went", th: ["Item", "Action", "Status"],
        tr: [["CL-014 duct against beam", "Duct down 75 mm", "In progress"], ["RFI-007 duct clearance under a B1 beam", "Designers to confirm the ceiling height", "Awaiting reply"], ["QC-06 clash check", "Check again once fixed", "Failed"]],
        rec: "Once RFI-007 is answered, update the MEP model and run the clash check again; when QC-06 passes, the check report can be finalised."
      } }
  ],

  // ---------- 03 construction ----------
  build: [
    { team: [0, 1, 3], docs: [1], hi: 0,
      zh: {
        notes: ["核對 7F 樓板的完成範圍", "比對 86 個工項的計畫與實際", "讀取本月 22 份工作日誌"],
        sum: "整體落後 <b>4 天</b>，原因集中在 7F 樓板；其餘 84 個工項如期或提前。",
        pts: [
          "本月 <b>86</b> 個工項中，79 個如期、5 個提前、2 個落後。",
          "7F 樓板原訂 12 日澆置，實際 16 日完成，落後 <b>4 天</b>。",
          "工作日誌顯示，原因是連續 <b>3 天</b>降雨，加上鋼筋晚 1 天進場。",
          "7F 樓板在要徑上，不趕工的話，<b>8F 以上</b>的工項會跟著順延。"
        ],
        tk: "落後與提前的工項", th: ["工項", "計畫", "實際", "差異"],
        tr: [["7F 樓板澆置", "12 日", "16 日", "落後 4 天"], ["7F 機電配管", "14 日", "17 日", "落後 3 天"], ["外牆鷹架", "20 日", "18 日", "提前 2 天"]],
        rec: "建議 8F 的模板與鋼筋增加一組人力，目標在兩週內追回 4 天；下一次現場掃描後，再更新一次進度。"
      },
      en: {
        notes: ["Level 7 slab checked against the scan", "86 work items, planned against actual", "22 daily logs read this month"],
        sum: "The job is <b>4 days</b> behind, and the cause is the level 7 slab. The other 84 work items are on time or ahead.",
        pts: [
          "Of this month's <b>86</b> work items, 79 are on time, 5 ahead and 2 behind.",
          "The level 7 slab was planned for the 12th and poured on the 16th: <b>4 days</b> late.",
          "The daily logs give the cause: <b>3 days</b> of rain in a row, and reinforcement delivered a day late.",
          "The slab is on the critical path. Without catching up, everything from <b>level 8</b> upwards moves back with it."
        ],
        tk: "Late and early items", th: ["Item", "Planned", "Actual", "Difference"],
        tr: [["Level 7 slab pour", "12th", "16th", "4 days late"], ["Level 7 services", "14th", "17th", "3 days late"], ["Facade scaffolding", "20th", "18th", "2 days early"]],
        rec: "We suggest a second crew on the level 8 formwork and reinforcement, aiming to recover the 4 days within two weeks. Progress is updated again after the next site scan."
      } },
    { team: [0, 3, 4], docs: [0], hi: 0,
      zh: {
        notes: ["比對 2,400 萬個掃描點與模型", "對照 7F 的查驗紀錄", "整理 6 處的改善通知"],
        sum: "大致一樣。有 <b>6 處</b>柱位偏移超出容許值，最大 <b>18 mm</b>，都在 7F。",
        pts: [
          "比對 <b>2,400 萬</b>個掃描點與模型，檢查了 7F 的 48 支柱與 62 支梁。",
          "48 支柱有 42 支在容許值 ±10 mm 以內，<b>6 支</b>超出，偏移 12 至 18 mm。",
          "偏移最大的是 C-4 柱，往東 <b>18 mm</b>，會影響帷幕牆預埋件的位置。",
          "樓板高程的誤差都在 <b>±8 mm</b> 以內，全部合格。"
        ],
        tk: "偏移最大的 4 支柱", th: ["柱位", "偏移", "方向"],
        tr: [["C-4", "18 mm", "往東"], ["C-5", "15 mm", "往東"], ["D-4", "14 mm", "往東北"], ["B-7", "12 mm", "往南"]],
        rec: "C-4、C-5 建議在帷幕牆放樣前，請結構技師確認是否需要修正；其餘 4 支調整預埋件位置即可。改善通知的草稿已經整理好。"
      },
      en: {
        notes: ["24 million scan points against the model", "Level 7 inspection records cross-checked", "Correction notices drafted for 6 places"],
        sum: "Mostly, yes. Column offsets are out of tolerance in <b>6 places</b>, <b>18 mm</b> at most, all on level 7.",
        pts: [
          "<b>24 million</b> scan points were compared with the model: 48 columns and 62 beams on level 7.",
          "42 of the 48 columns are within the ±10 mm tolerance. <b>6</b> are outside it, by 12 to 18 mm.",
          "Column C-4 is the furthest out, <b>18 mm</b> to the east, which affects where the curtain-wall embeds go.",
          "Slab levels are all within <b>±8 mm</b> and pass."
        ],
        tk: "The four largest offsets", th: ["Column", "Offset", "Direction"],
        tr: [["C-4", "18 mm", "East"], ["C-5", "15 mm", "East"], ["D-4", "14 mm", "North-east"], ["B-7", "12 mm", "South"]],
        rec: "For C-4 and C-5, ask the structural engineer whether a correction is needed before the curtain wall is set out. For the other 4, moving the embeds is enough. The correction notices are drafted."
      } },
    { team: [0, 1, 2], docs: [2], hi: 0,
      zh: {
        notes: ["以掃描核對完成數量", "確認 37 個計價工項的進度", "依完成比例試算本期計價"],
        sum: "本期預定工項完成 <b>62%</b>，核算可計價 <b>1,860 萬元</b>；承包商申請 2,000 萬元，有 140 萬元的差額需要釐清。",
        pts: [
          "本期預定計價 3,000 萬元，依現場完成數量核算為 <b>62%</b>，也就是 1,860 萬元。",
          "<b>37</b> 個計價工項中，34 個與申請數量相符，3 個有差異。",
          "8F 柱牆申請 100%，掃描顯示完成 70%，差額 <b>90 萬元</b>。",
          "外牆鷹架與 6F 機電配管的申請金額，分別多出 <b>30 萬元</b>與 20 萬元。"
        ],
        tk: "有差異的工項", th: ["工項", "申請", "核算", "差額"],
        tr: [["8F 柱牆", "100%", "70%", "90 萬"], ["外牆鷹架", "100%", "88%", "30 萬"], ["6F 機電配管", "100%", "90%", "20 萬"]],
        rec: "建議先依核算的 1,860 萬元辦理計價；3 個差異工項附上掃描畫面請承包商說明，補做完成後併入下一期。"
      },
      en: {
        notes: ["Completed quantities checked against the scan", "Progress of 37 priced items confirmed", "This period valued by share completed"],
        sum: "<b>62%</b> of this period's planned work is complete, which values it at <b>NT$18.6 million</b>. The contractor has applied for NT$20 million, so NT$1.4 million needs clarifying.",
        pts: [
          "NT$30 million was planned for this period. Measured on site, <b>62%</b> is complete: NT$18.6 million.",
          "34 of the <b>37</b> priced items match the quantities applied for. 3 differ.",
          "Level 8 columns and walls: 100% applied for, 70% complete in the scan, a difference of <b>NT$900,000</b>.",
          "Facade scaffolding and level 6 services are over by <b>NT$300,000</b> and NT$200,000."
        ],
        tk: "Items that differ", th: ["Item", "Applied", "Measured", "Difference"],
        tr: [["Level 8 columns and walls", "100%", "70%", "NT$900k"], ["Facade scaffolding", "100%", "88%", "NT$300k"], ["Level 6 services", "100%", "90%", "NT$200k"]],
        rec: "We suggest paying the measured NT$18.6 million now. Send the contractor the scan views of the 3 items for an explanation, and include them in the next period once the work is done."
      } },
    // 4 the month's documents (story: assets/video/build/build-4.mp4)
    { team: [5, 6, 3, 7], docs: [], hi: 3,
      zh: {
        notes: ["契約需求逐項對照，5 項中 4 項通過", "第 1–5 週日誌合併，碰撞與釋疑一起整理", "11/16～11/22，本週合計 68 人時", "38 項送審，項次 23 修正後再送審"],
        sum: "這個月的四份文件都整理好了：成果報告 <b>5 項中 4 項</b>通過，月報合併了 <b>5 週</b>的日誌，<b>38 項</b>送審中退回的項次 23 已在追蹤。",
        pts: [
          "成果報告依契約逐項對照需求、結果和佐證：<b>4 項</b>通過、<b>1 項</b>待處理（R-03 碰撞改善追蹤）。",
          "月報合併第 1–5 週的工作日誌：碰撞累計 <b>24 項</b>、高風險 1 項、協調會議 3 次、釋疑待回覆 1 件；有 1 份佐證不在報告期間，已排除。",
          "工作日誌記下 11/16～11/22 每天的建模工作、樓層區域、會議和送審，本週合計 <b>68 人時</b>。",
          "送審管制表共 <b>38 項</b>；項次 23 建築帷幕牆系統要修正後再送審，審查意見是補充玻璃規格與性能數據（U 值、SHGC）。"
        ],
        tk: "這個月的文件", th: ["文件", "這個月的重點"],
        tr: [["BIM 成果報告書", "5 項中 4 項通過"], ["工作月報（11 月）", "1 份佐證不在期間，已排除"], ["工作日誌（第 3 週）", "68 人時"], ["送審管制表", "項次 23 修正後再送審"]],
        rec: "這個月要追的是 R-03 和項次 23：請帷幕牆廠商補上玻璃的 U 值與 SHGC 再送審；碰撞改善追蹤補齊後，成果報告就能定稿。"
      },
      en: {
        notes: ["Each contract requirement checked: 4 of 5 passed", "Weeks 1–5 of the daily logs merged, with the clashes and RFIs", "16–22 Nov: 68 hours this week", "38 submittals; item 23 to be revised and resubmitted"],
        sum: "This month's four documents are ready: the deliverables report passes <b>4 of 5</b> requirements, the monthly report merges <b>5 weeks</b> of daily logs, and of <b>38</b> submittals the returned item 23 is being followed up.",
        pts: [
          "The deliverables report checks each contract requirement against its result and evidence: <b>4</b> passed, <b>1</b> open (R-03, the clash follow-up).",
          "The monthly report merges weeks 1–5 of the daily logs: <b>24</b> clashes to date, 1 high risk, 3 coordination meetings, 1 RFI awaiting reply. One piece of evidence fell outside the period and was left out.",
          "The daily log records each day's modelling, floors, meetings and submittals for 16–22 November: <b>68 hours</b> this week.",
          "The submittal register holds <b>38</b> items. Item 23, the curtain wall system, came back to be revised and resubmitted, with a request for the glass specification and performance data (U-value, SHGC)."
        ],
        tk: "This month's documents", th: ["Document", "This month"],
        tr: [["BIM deliverables report", "4 of 5 passed"], ["Monthly report (November)", "1 piece of evidence outside the period, left out"], ["Daily log (week 3)", "68 hours"], ["Submittal register", "Item 23 to be resubmitted"]],
        rec: "The two things to chase this month are R-03 and item 23: ask the curtain wall contractor for the glass U-value and SHGC before resubmitting; once the clash follow-up is complete, the deliverables report can be finalised."
      } }
  ],

  // ---------- 04 operations ----------
  ops: [
    { team: [0, 1, 2, 3], docs: [1], hi: 0,
      zh: {
        notes: ["匯入竣工資料 4,630 份", "建立 312 台設備履歷", "讀取 1,284 筆維修紀錄", "依風險排出先後"],
        sum: "明年的維護計畫排好了：<b>312</b> 台設備、<b>1,460</b> 項保養工作。最近的一項是冰水主機 CH-2，建議第 3 週保養。",
        pts: [
          "從 <b>4,630</b> 份竣工資料建立 312 台設備的履歷，每一台都連到它在建築裡的位置。",
          "依 <b>1,284</b> 筆維修紀錄與原廠建議的週期，排出全年 1,460 項保養工作。",
          "冰水主機 CH-2 已運轉 <b>5,800 小時</b>，接近 6,000 小時的保養週期，所以排在第 3 週。",
          "把同樓層、同廠商的工作排在同一天，廠商進場從 210 次減為 <b>148 次</b>。"
        ],
        tk: "第一季的重點工作", th: ["設備", "工作", "時間"],
        tr: [["冰水主機 CH-2", "年度保養", "第 3 週"], ["電梯 1 至 4 號", "安全檢查", "第 5 週"], ["消防泵", "性能測試", "第 8 週"], ["空調箱 AHU-7", "更換皮帶與濾網", "第 11 週"]],
        rec: "CH-2 的保養排在冬季低負載的時段，不影響空調供應。排程可以匯出到你們現有的物管系統，每個月依新的維修紀錄更新。"
      },
      en: {
        notes: ["4,630 as-built documents imported", "Records for 312 units of equipment", "1,284 maintenance records read", "Ordered by risk"],
        sum: "Next year's plan is drawn up: <b>312</b> units of equipment and <b>1,460</b> maintenance tasks. The first is chiller CH-2, due for service in week 3.",
        pts: [
          "Records for 312 units of equipment were built from <b>4,630</b> as-built documents, each unit linked to its place in the building.",
          "From <b>1,284</b> maintenance records and the makers' recommended intervals, the year comes to 1,460 tasks.",
          "Chiller CH-2 has run <b>5,800 hours</b> and is close to its 6,000-hour service, so it goes in week 3.",
          "Tasks on the same floor for the same contractor share a day, which cuts site visits from 210 to <b>148</b>."
        ],
        tk: "First quarter", th: ["Equipment", "Task", "When"],
        tr: [["Chiller CH-2", "Annual service", "Week 3"], ["Lifts 1 to 4", "Safety inspection", "Week 5"], ["Fire pumps", "Performance test", "Week 8"], ["Air handler AHU-7", "Belts and filters", "Week 11"]],
        rec: "CH-2's service falls in winter, when the load is low, so cooling is not affected. The schedule can be exported to the property management system you already use, and is updated each month from new maintenance records."
      } },
    { team: [0, 1, 3], docs: [0, 2], hi: 0,
      zh: {
        notes: ["查出每台設備的建議使用年限", "312 台設備的年數與故障次數", "依風險與費用排序"],
        sum: "最該先換的有 <b>12</b> 項。排第一的是冰水主機 <b>CH-1</b>：已使用 17 年，近兩年故障 7 次。",
        pts: [
          "312 台設備中，有 <b>41 台</b>已超過原廠建議的使用年限。",
          "把故障次數、停機影響與更換費用一起計算，排出 <b>12 項</b>優先更新。",
          "CH-1 近兩年故障 <b>7 次</b>，平均每次停機 9 小時，影響 6 個樓層的空調。",
          "前 3 項的更換費用約 <b>860 萬元</b>，佔 12 項總額的 54%。"
        ],
        tk: "優先更新的前 4 項", th: ["設備", "使用年數", "近兩年故障", "風險"],
        tr: [["冰水主機 CH-1", "17 年", "7 次", "高"], ["發電機蓄電池組", "9 年", "3 次", "高"], ["冷卻水塔風扇 CT-2", "15 年", "5 次", "中"], ["空調箱 AHU-3", "16 年", "4 次", "中"]],
        rec: "CH-1 建議排在明年第一季更換，可以和 CH-2 的保養安排在同一次進場；其餘 9 項可以分兩年編列預算。"
      },
      en: {
        notes: ["Recommended service life found for each unit", "Age and breakdowns of 312 units", "Ranked by risk and cost"],
        sum: "<b>12</b> items should be replaced first. At the top is chiller <b>CH-1</b>: 17 years in use, with 7 breakdowns in the last two years.",
        pts: [
          "<b>41</b> of the 312 units are past the service life their makers recommend.",
          "Counting breakdowns, the effect of downtime and the cost of replacement together gives <b>12</b> upgrades to do first.",
          "CH-1 has broken down <b>7 times</b> in two years, for 9 hours on average, each time affecting the cooling of 6 floors.",
          "Replacing the first 3 costs about <b>NT$8.6 million</b>, 54% of the total for all 12."
        ],
        tk: "The first four", th: ["Equipment", "Years in use", "Breakdowns, 2 years", "Risk"],
        tr: [["Chiller CH-1", "17", "7", "High"], ["Generator battery bank", "9", "3", "High"], ["Cooling tower fan CT-2", "15", "5", "Medium"], ["Air handler AHU-3", "16", "4", "Medium"]],
        rec: "We suggest replacing CH-1 in the first quarter of next year, on the same visit as CH-2's service. The other 9 can be budgeted over two years."
      } },
    { team: [0, 1, 2, 3], docs: [2], hi: 0,
      zh: {
        notes: ["對照設備規格與 24 個月電費單", "讀取 1,284 筆維修紀錄", "找出可以合併的進場", "依回收年限排序"],
        sum: "找到 <b>5</b> 個做法，估計每年可以省下約 <b>8%</b> 的營運成本，其中 3 個不需要額外投資。",
        pts: [
          "空調佔全棟用電的 <b>46%</b>；夜間低負載時，兩台冰水主機仍然同時運轉。",
          "夜間改成單台運轉，估計每年省電 <b>21 萬度</b>。",
          "緊急維修佔維修費用的 <b>38%</b>；改成預防保養後，估計可以降到 25% 以下。",
          "把廠商進場依樓層合併，全年可以再減少 <b>30 次</b>。"
        ],
        tk: "做法與效益", th: ["做法", "每年可省", "投資"],
        tr: [["冰水主機夜間單台運轉", "63 萬", "不需要"], ["預防保養取代緊急維修", "48 萬", "不需要"], ["合併廠商進場", "15 萬", "不需要"], ["公共區照明改用 LED", "36 萬", "120 萬"], ["更換冰水主機 CH-1", "72 萬", "680 萬"]],
        rec: "建議先做不需要投資的 3 項，三個月後用電費單核對成效；照明與 CH-1 再依回收年限，排入之後兩年的預算。"
      },
      en: {
        notes: ["Equipment specifications against 24 months of electricity bills", "1,284 maintenance records read", "Site visits that can be combined", "Ranked by payback period"],
        sum: "We found <b>5</b> measures that together should save about <b>8%</b> of operating costs a year. 3 of them need no investment.",
        pts: [
          "Cooling is <b>46%</b> of the building's electricity. At night, under low load, both chillers still run together.",
          "Running one chiller at night should save about <b>210,000 kWh</b> a year.",
          "Emergency repairs are <b>38%</b> of maintenance spending. With preventive maintenance that should fall below 25%.",
          "Combining contractors' visits by floor removes another <b>30</b> visits a year."
        ],
        tk: "Measures and savings", th: ["Measure", "Saves a year", "Investment"],
        tr: [["One chiller at night", "NT$630k", "None"], ["Preventive, not emergency, maintenance", "NT$480k", "None"], ["Combined site visits", "NT$150k", "None"], ["LED lighting in common areas", "NT$360k", "NT$1.2M"], ["Replace chiller CH-1", "NT$720k", "NT$6.8M"]],
        rec: "We suggest starting with the 3 that need no investment and checking the result against the electricity bills after three months. The lighting and CH-1 then go into the next two years' budgets by payback period."
      } },
    // 4 the handover package (story: assets/video/ops/ops-4.mp4)
    { team: [4, 5, 1, 0], docs: [], hi: 0,
      zh: {
        notes: ["現場點雲對照竣工模型，4 項變更中 3 項已反映", "12 張結構竣工圖逐張核定", "126 項設備建檔，對到模型元件", "操作維護手冊、保固書、測試報告、型錄 4 類文件"],
        sum: "點交資料備齊了：竣工模型對過現場掃描，<b>4 項</b>變更中 <b>3 項</b>已反映；<b>126 項</b>設備建檔，連同 <b>4 類</b>維運文件一起移交。",
        pts: [
          "竣工模型（RVT／IFC）疊上現場掃描點雲：B1 梁下風管（CL-014 下移 75 mm）、帷幕牆系統（項次 23）、空調設備 A 型都已反映，<b>防火填塞系統</b>待確認。",
          "結構竣工圖說 <b>12 張</b>逐張核定、蓋上竣工章，S-103 梁詳圖還在審查。",
          "設備資產清冊 <b>126 項</b>：每台設備的編號、系統、位置、模型元件和送審紀錄，例如 AHU-3F-01 空調箱資料齊全。",
          "維運移交文件 <b>4 類</b>：操作維護手冊、保固書、測試報告、型錄與規格；消防泵 FP-B1-01 還缺保固書。"
        ],
        tk: "點交前還差的", th: ["項目", "狀態"],
        tr: [["防火填塞系統（竣工模型）", "待確認"], ["S-103 梁詳圖（竣工圖說）", "審查中"], ["FP-B1-01 消防泵", "缺保固書"], ["EP-1F-01 配電盤", "待補"]],
        rec: "點交前先到現場確認防火填塞，補上消防泵的保固書；其餘資料已經可以交給管理單位，之後的維護排程就從這份清冊開始。"
      },
      en: {
        notes: ["Site scan against the as-built model: 3 of 4 changes in", "12 structural as-built drawings approved one by one", "126 assets recorded and tied to model elements", "O&M manuals, warranties, test reports, catalogues: 4 kinds"],
        sum: "The handover package is ready: the as-built model has been checked against the site scan, with <b>3 of 4</b> changes in it; <b>126</b> assets are recorded and go over with <b>4</b> kinds of O&M documents.",
        pts: [
          "The as-built model (RVT/IFC) laid over the site's laser scan: the duct under the B1 beam (CL-014, 75 mm lower), the curtain wall system (item 23) and air-conditioning unit type A are in; the <b>firestopping</b> is still to be confirmed.",
          "The <b>12</b> structural as-built drawings are approved one by one and stamped; the S-103 beam detail is still under review.",
          "The asset register holds <b>126</b> items, each with its tag, system, location, model element and submittal record; air handler AHU-3F-01, for one, is complete.",
          "<b>4</b> kinds of O&M documents go with them: operation and maintenance manuals, warranties, test reports, catalogues and specifications. Fire pump FP-B1-01 still lacks its warranty."
        ],
        tk: "Still open before handover", th: ["Item", "Status"],
        tr: [["Firestopping (as-built model)", "To be confirmed"], ["S-103 beam detail (as-built drawings)", "Under review"], ["Fire pump FP-B1-01", "Warranty missing"], ["Switchboard EP-1F-01", "To be supplied"]],
        rec: "Before handover, confirm the firestopping on site and add the fire pump's warranty; everything else can go to the facility managers now, and the maintenance schedule can start from this register."
      } }
  ]
};
