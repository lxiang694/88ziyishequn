import type { Nutrient } from './nutrients'

// Read-only initial encyclopedia; the database becomes authoritative after migration.
export const NUTRIENT_SEEDS: Nutrient[] = [
  {
    "slug": "magnesium",
    "name": "鎂",
    "english_name": "Magnesium",
    "symbol": "Mg",
    "category": "minerals",
    "functions": [
      "能量代謝",
      "神經與肌肉",
      "骨骼健康"
    ],
    "aliases": [
      "甘胺酸鎂",
      "檸檬酸鎂"
    ],
    "summary": "參與能量利用、肌肉與神經正常運作。",
    "roles": [
      "參與多種酵素反應與 ATP 利用",
      "維持神經傳導與肌肉功能",
      "參與骨骼形成"
    ],
    "mechanism": [
      "攝取：從食物獲得並由腸道吸收",
      "細胞利用：參與 ATP 相關酵素反應",
      "平衡：腎臟調節鎂的排出量"
    ],
    "deficiency": [
      "食慾不振、疲倦或無力",
      "較嚴重時可能有肌肉痙攣或麻木"
    ],
    "risk_groups": "高齡、部分腸胃吸收障礙、長期使用特定藥物者",
    "food_sources": [
      "南瓜子",
      "豆類",
      "全穀",
      "深綠色蔬菜"
    ],
    "intake_info": "31–50 歲男性 380 毫克、女性 320 毫克；51–70 歲男性 360 毫克、女性 310 毫克。",
    "precautions": "腎功能不佳或用藥者，補充前請先諮詢專業人員；補充品可能造成腹瀉。",
    "synergy": "鎂、鈣與鉀共同參與神經及肌肉功能。",
    "references": [
      {
        "label": "NIH ODS｜Magnesium",
        "url": "https://ods.od.nih.gov/factsheets/Magnesium-Consumer/"
      }
    ],
    "related_slugs": [
      "calcium",
      "potassium",
      "vitamin-d"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 0,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-d",
    "name": "維生素 D",
    "english_name": "Vitamin D",
    "symbol": "D",
    "category": "vitamins",
    "functions": [
      "骨骼健康",
      "神經與肌肉",
      "免疫與修復"
    ],
    "aliases": [
      "D2",
      "D3",
      "維他命D",
      "Vitamin D",
      "D"
    ],
    "summary": "促進鈣質吸收，維持骨骼正常礦化。",
    "roles": [
      "協助腸道吸收鈣",
      "參與鈣磷平衡",
      "維持肌肉與免疫系統正常功能"
    ],
    "mechanism": [
      "來源：皮膚經日照合成或由食物攝取",
      "活化：經肝臟與腎臟轉換",
      "利用：支持鈣吸收及骨骼礦化"
    ],
    "deficiency": [
      "成人長期缺乏可能出現骨軟化、骨痛或肌肉無力",
      "兒童嚴重缺乏可造成佝僂病"
    ],
    "risk_groups": "高齡、日照較少或脂肪吸收不良者",
    "food_sources": [
      "鮭魚",
      "鯖魚",
      "蛋黃",
      "維生素 D 強化食品"
    ],
    "intake_info": "31–50 歲每日 10 微克；51 歲以上每日 15 微克。",
    "precautions": "不宜自行長期高劑量補充，過量可能造成高血鈣。",
    "synergy": "與鈣共同維持骨骼礦化。",
    "references": [
      {
        "label": "NIH ODS｜Vitamin D",
        "url": "https://ods.od.nih.gov/factsheets/VitaminD-Consumer/"
      }
    ],
    "related_slugs": [
      "calcium",
      "magnesium",
      "vitamin-k"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 1,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-b12",
    "name": "維生素 B12",
    "english_name": "Cobalamin",
    "symbol": "B12",
    "category": "vitamins",
    "functions": [
      "造血與攜氧",
      "神經與肌肉"
    ],
    "aliases": [
      "B群",
      "鈷胺素",
      "維他命B12",
      "Vitamin B12",
      "B12"
    ],
    "summary": "支持紅血球形成、DNA 合成與神經功能。",
    "roles": [
      "參與 DNA 合成與紅血球形成",
      "維持神經細胞健康"
    ],
    "mechanism": [
      "攝取：由動物性或強化食品攝取",
      "吸收：透過胃內在因子協助腸道吸收",
      "利用：參與 DNA 合成與神經功能"
    ],
    "deficiency": [
      "缺乏可能造成巨球性貧血、疲倦或無力",
      "可能有手腳麻木、刺痛等神經症狀"
    ],
    "risk_groups": "純素飲食、高齡、胃腸吸收困難及使用某些藥物者",
    "food_sources": [
      "魚貝類",
      "肉類",
      "蛋",
      "乳品",
      "B12 強化食品"
    ],
    "intake_info": "成人每日 2.4 微克。",
    "precautions": "若有貧血或持續麻木應查明原因；只補葉酸不能取代 B12。",
    "synergy": "與葉酸共同參與 DNA 合成及正常造血。",
    "references": [
      {
        "label": "NIH ODS｜Cobalamin",
        "url": "https://ods.od.nih.gov/factsheets/VitaminB12-Consumer/"
      }
    ],
    "related_slugs": [
      "folate",
      "iron"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 2,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "iron",
    "name": "鐵",
    "english_name": "Iron",
    "symbol": "Fe",
    "category": "minerals",
    "functions": [
      "造血與攜氧",
      "能量代謝"
    ],
    "aliases": [
      "鐵質",
      "血紅素"
    ],
    "summary": "形成血紅素，協助氧氣運送到組織。",
    "roles": [
      "是血紅素和肌紅蛋白的成分",
      "參與多種酵素的正常功能"
    ],
    "mechanism": [
      "攝取：食物含血基質與非血基質鐵",
      "吸收：腸道吸收後由運輸蛋白攜帶",
      "利用：形成紅血球血紅素以攜氧"
    ],
    "deficiency": [
      "缺鐵性貧血可能造成疲倦、無力及注意力下降"
    ],
    "risk_groups": "月經量多、懷孕、慢性失血或鐵攝取不足者",
    "food_sources": [
      "瘦肉",
      "海鮮",
      "豆類",
      "深綠色蔬菜"
    ],
    "intake_info": "31–50 歲男性 10 毫克、女性 15 毫克；51 歲以上男女皆 10 毫克。",
    "precautions": "鐵過量有害，補充前先確認是否缺鐵並查明原因。",
    "synergy": "含維生素 C 的食物有助植物性鐵吸收。",
    "references": [
      {
        "label": "NIH ODS｜Iron",
        "url": "https://ods.od.nih.gov/factsheets/Iron-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-c",
      "folate",
      "vitamin-b12"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 3,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "omega-3",
    "name": "Omega-3 脂肪酸",
    "english_name": "ALA / EPA / DHA",
    "symbol": "ω3",
    "category": "fatty-acids",
    "functions": [
      "心血管",
      "神經與肌肉",
      "眼睛健康"
    ],
    "aliases": [
      "魚油",
      "DHA",
      "EPA",
      "ALA",
      "次亞麻油酸",
      "Omega 3"
    ],
    "summary": "細胞膜的重要成分；ALA 是必需脂肪酸。",
    "roles": [
      "屬於細胞膜構成成分",
      "DHA 在腦與視網膜組織中特別重要"
    ],
    "mechanism": [
      "來源：由魚類或部分種子、植物油攝取",
      "吸收：脂肪經消化後吸收",
      "利用：脂肪酸進入細胞膜並參與生理過程"
    ],
    "deficiency": [
      "嚴重必需脂肪酸缺乏可能造成粗糙、脫屑皮膚；一般健康人少見"
    ],
    "risk_groups": "飲食脂肪極度受限或脂肪吸收障礙者",
    "food_sources": [
      "鯖魚",
      "鮭魚",
      "亞麻籽",
      "核桃",
      "奇亞籽"
    ],
    "intake_info": "國健署第八版：n-3 多元不飽和脂肪酸占總熱量 0.6–1.2%。",
    "precautions": "不是魚油補充劑的個人劑量；有用藥者請先諮詢專業人員。",
    "synergy": "Omega-3 與 Omega-6 同為重要多元不飽和脂肪酸。",
    "references": [
      {
        "label": "NIH ODS｜ALA / EPA / DHA",
        "url": "https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/"
      }
    ],
    "related_slugs": [
      "omega-6",
      "vitamin-e"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 4,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-c",
    "name": "維生素 C",
    "english_name": "Ascorbic acid",
    "symbol": "C",
    "category": "vitamins",
    "functions": [
      "免疫與修復",
      "造血與攜氧"
    ],
    "aliases": [
      "抗壞血酸",
      "維他命C",
      "Vitamin C",
      "C"
    ],
    "summary": "參與膠原蛋白形成、抗氧化反應及鐵吸收。",
    "roles": [
      "參與膠原蛋白合成",
      "維持免疫系統正常功能",
      "促進植物性鐵吸收"
    ],
    "mechanism": [
      "攝取：由蔬果攝取",
      "吸收：經腸道吸收送往組織",
      "利用：參與膠原蛋白形成與抗氧化反應"
    ],
    "deficiency": [
      "長期嚴重缺乏可能有牙齦出血、傷口癒合不良與疲倦",
      "極端缺乏可造成壞血病"
    ],
    "risk_groups": "蔬果攝取極少、吸收障礙或吸菸者",
    "food_sources": [
      "芭樂",
      "奇異果",
      "柑橘",
      "甜椒",
      "花椰菜"
    ],
    "intake_info": "成人每日 100 毫克。",
    "precautions": "高量補充可能造成腸胃不適；腎臟疾病者先諮詢醫療人員。",
    "synergy": "維生素 C 有助植物性鐵吸收。",
    "references": [
      {
        "label": "NIH ODS｜Ascorbic acid",
        "url": "https://ods.od.nih.gov/factsheets/VitaminC-Consumer/"
      }
    ],
    "related_slugs": [
      "iron",
      "vitamin-e"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 5,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "calcium",
    "name": "鈣",
    "english_name": "Calcium",
    "symbol": "Ca",
    "category": "minerals",
    "functions": [
      "骨骼健康",
      "神經與肌肉"
    ],
    "aliases": [
      "鈣質"
    ],
    "summary": "骨骼與牙齒的主要礦物質，也參與肌肉功能。",
    "roles": [
      "構成骨骼與牙齒",
      "參與肌肉收縮、神經傳導及凝血"
    ],
    "mechanism": [
      "攝取：由食物攝取",
      "吸收：維生素 D 參與腸道吸收",
      "平衡：骨骼儲存與血液鈣濃度受到調節"
    ],
    "deficiency": [
      "長期攝取不足可影響骨量維持",
      "低血鈣時可能出現麻木或肌肉痙攣，但不等同飲食缺鈣"
    ],
    "risk_groups": "乳品攝取少、高齡及吸收障礙者",
    "food_sources": [
      "乳品",
      "豆腐（含鈣凝固劑）",
      "小魚乾",
      "深綠色蔬菜"
    ],
    "intake_info": "成人每日 1000 毫克。",
    "precautions": "補充品與藥物可能交互作用；避免超過上限，腎病患者先評估。",
    "synergy": "維生素 D 協助鈣吸收；鎂也參與骨骼維持。",
    "references": [
      {
        "label": "NIH ODS｜Calcium",
        "url": "https://ods.od.nih.gov/factsheets/Calcium-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-d",
      "magnesium",
      "phosphorus"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 6,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "zinc",
    "name": "鋅",
    "english_name": "Zinc",
    "symbol": "Zn",
    "category": "minerals",
    "functions": [
      "免疫與修復"
    ],
    "aliases": [
      "鋅質"
    ],
    "summary": "多種酵素必需成分，參與蛋白質合成與免疫功能。",
    "roles": [
      "參與 DNA 與蛋白質合成",
      "維持正常味覺、嗅覺及免疫功能"
    ],
    "mechanism": [
      "攝取：由肉、海鮮及豆類等攝取",
      "吸收：在小腸吸收",
      "利用：參與酵素及細胞生長反應"
    ],
    "deficiency": [
      "缺乏可能造成味覺改變、食慾不振或傷口癒合不良"
    ],
    "risk_groups": "飲食不均衡、腸胃吸收不良者",
    "food_sources": [
      "牡蠣",
      "肉類",
      "豆類",
      "堅果"
    ],
    "intake_info": "成人男性每日 15 毫克、女性 12 毫克。",
    "precautions": "長期高量鋅可能干擾銅吸收，不能自行高劑量補充。",
    "synergy": "鋅與銅的攝取需要維持平衡。",
    "references": [
      {
        "label": "NIH ODS｜Zinc",
        "url": "https://ods.od.nih.gov/factsheets/Zinc-Consumer/"
      }
    ],
    "related_slugs": [
      "copper",
      "vitamin-c"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 7,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "selenium",
    "name": "硒",
    "english_name": "Selenium",
    "symbol": "Se",
    "category": "minerals",
    "functions": [
      "免疫與修復",
      "能量代謝"
    ],
    "aliases": [
      "硒元素"
    ],
    "summary": "參與含硒蛋白與甲狀腺荷爾蒙代謝。",
    "roles": [
      "含硒蛋白參與抗氧化反應",
      "參與甲狀腺荷爾蒙代謝"
    ],
    "mechanism": [
      "攝取：由食物獲得",
      "吸收：經腸道吸收",
      "利用：納入含硒蛋白並參與酵素反應"
    ],
    "deficiency": [
      "嚴重不足可能影響含硒酵素功能；單一症狀不能判定"
    ],
    "risk_groups": "長期攝取不足、部分特殊吸收狀況者",
    "food_sources": [
      "海鮮",
      "蛋",
      "肉類",
      "穀類"
    ],
    "intake_info": "成人每日 55 微克。",
    "precautions": "硒過量可能造成掉髮、指甲異常等；勿疊加多種高硒補充品。",
    "synergy": "與碘一同參與甲狀腺相關生理過程。",
    "references": [
      {
        "label": "NIH ODS｜Selenium",
        "url": "https://ods.od.nih.gov/factsheets/Selenium-Consumer/"
      }
    ],
    "related_slugs": [
      "iodine",
      "vitamin-e"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 8,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-a",
    "name": "維生素 A",
    "english_name": "Retinol",
    "symbol": "A",
    "category": "vitamins",
    "functions": [
      "眼睛健康",
      "免疫與修復"
    ],
    "aliases": [
      "視網醇",
      "β-胡蘿蔔素",
      "Vitamin A",
      "A"
    ],
    "summary": "維持視覺、上皮組織與免疫功能。",
    "roles": [
      "參與視覺感光過程",
      "支持細胞分化與上皮組織維持"
    ],
    "mechanism": [
      "來源：食物提供維生素 A 或可轉換的類胡蘿蔔素",
      "吸收：脂溶性成分經消化吸收",
      "利用：轉換為不同活性型態參與視覺與細胞功能"
    ],
    "deficiency": [
      "缺乏可能出現夜間視力不佳",
      "嚴重時可造成眼部乾燥與視力損傷"
    ],
    "risk_groups": "脂肪吸收不良、長期飲食極度受限者",
    "food_sources": [
      "蛋",
      "乳品",
      "胡蘿蔔",
      "深綠色蔬菜"
    ],
    "intake_info": "成人男性 600 微克 RE、女性 500 微克 RE。",
    "precautions": "孕期尤其避免自行高量補充預成型維生素 A；過量有害。",
    "synergy": "脂肪有助脂溶性維生素 A 吸收。",
    "references": [
      {
        "label": "NIH ODS｜Retinol",
        "url": "https://ods.od.nih.gov/factsheets/VitaminA-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-d",
      "vitamin-e"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 9,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-b1",
    "name": "維生素 B1",
    "english_name": "Thiamin",
    "symbol": "B1",
    "category": "vitamins",
    "functions": [
      "能量代謝",
      "神經與肌肉"
    ],
    "aliases": [
      "硫胺素",
      "B群",
      "Vitamin B1",
      "B1"
    ],
    "summary": "協助碳水化合物能量代謝與神經功能。",
    "roles": [
      "作為輔酵素參與葡萄糖代謝",
      "維持神經與心臟正常功能"
    ],
    "mechanism": [
      "攝取：由全穀與肉類等獲得",
      "轉換：形成活性輔酵素",
      "利用：參與能量代謝反應"
    ],
    "deficiency": [
      "缺乏可能出現無力、食慾下降或神經症狀",
      "嚴重可發生腳氣病等"
    ],
    "risk_groups": "長期飲食不足、酒精依賴、吸收障礙者",
    "food_sources": [
      "豬肉",
      "全穀",
      "豆類"
    ],
    "intake_info": "成人男性 1.2 毫克、女性 0.9 毫克。",
    "precautions": "有明顯神經或心臟相關症狀時應就醫，不宜自行判定。",
    "synergy": "與其他 B 群分別參與不同能量代謝步驟。",
    "references": [
      {
        "label": "NIH ODS｜Thiamin",
        "url": "https://ods.od.nih.gov/factsheets/Thiamin-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-b2",
      "vitamin-b3",
      "magnesium"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 10,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-b2",
    "name": "維生素 B2",
    "english_name": "Riboflavin",
    "symbol": "B2",
    "category": "vitamins",
    "functions": [
      "能量代謝",
      "免疫與修復"
    ],
    "aliases": [
      "核黃素",
      "B群",
      "Vitamin B2",
      "B2"
    ],
    "summary": "參與能量代謝及多種氧化還原反應。",
    "roles": [
      "形成 FMN、FAD 等輔酵素",
      "參與營養素利用及細胞正常功能"
    ],
    "mechanism": [
      "攝取：由乳品、蛋與肉類等取得",
      "轉換：形成輔酵素 FMN、FAD",
      "利用：參與電子轉移及代謝反應"
    ],
    "deficiency": [
      "不足可能造成嘴角裂、口腔或舌部發炎",
      "症狀亦有多種其他原因"
    ],
    "risk_groups": "飲食種類受限、較少乳品與其他來源者",
    "food_sources": [
      "牛奶",
      "雞蛋",
      "瘦肉",
      "杏仁"
    ],
    "intake_info": "成人男性 1.3 毫克、女性 1.0 毫克。",
    "precautions": "尿液顏色可能因補充 B2 變黃，不代表缺乏或吸收不良。",
    "synergy": "與 B1、B3 同為能量代謝所需營養素。",
    "references": [
      {
        "label": "NIH ODS｜Riboflavin",
        "url": "https://ods.od.nih.gov/factsheets/Riboflavin-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-b1",
      "vitamin-b3"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 11,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-b3",
    "name": "維生素 B3",
    "english_name": "Niacin",
    "symbol": "B3",
    "category": "vitamins",
    "functions": [
      "能量代謝",
      "神經與肌肉"
    ],
    "aliases": [
      "菸鹼素",
      "菸鹼酸",
      "B群",
      "Vitamin B3",
      "B3"
    ],
    "summary": "組成 NAD、NADP，參與細胞氧化還原反應。",
    "roles": [
      "參與能量代謝",
      "支持細胞正常反應"
    ],
    "mechanism": [
      "來源：食物提供菸鹼素，身體也可由色胺酸轉換",
      "轉換：形成 NAD 與 NADP",
      "利用：參與細胞氧化還原反應"
    ],
    "deficiency": [
      "嚴重缺乏可造成糙皮病，包括皮膚、消化道與神經症狀"
    ],
    "risk_groups": "飲食極度受限、部分吸收或代謝疾病者",
    "food_sources": [
      "肉類",
      "魚類",
      "堅果",
      "全穀"
    ],
    "intake_info": "成人男性 16 毫克 NE、女性 14 毫克 NE。",
    "precautions": "高量菸鹼酸可能引起潮紅及其他不良反應，不宜自行高劑量補充。",
    "synergy": "色胺酸可參與菸鹼素合成。",
    "references": [
      {
        "label": "NIH ODS｜Niacin",
        "url": "https://ods.od.nih.gov/factsheets/Niacin-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-b2",
      "protein"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 12,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-b5",
    "name": "維生素 B5",
    "english_name": "Pantothenic acid",
    "symbol": "B5",
    "category": "vitamins",
    "functions": [
      "能量代謝"
    ],
    "aliases": [
      "泛酸",
      "B群",
      "Vitamin B5",
      "B5"
    ],
    "summary": "輔酶 A 的構成成分，參與能量與脂質代謝。",
    "roles": [
      "支持脂肪酸與其他營養素代謝",
      "參與輔酶 A 相關反應"
    ],
    "mechanism": [
      "攝取：廣泛存在於食物",
      "轉換：參與輔酶 A 合成",
      "利用：協助多種代謝反應"
    ],
    "deficiency": [
      "明顯缺乏罕見，嚴重缺乏可能有疲倦或手腳灼熱感"
    ],
    "risk_groups": "極端營養不足者",
    "food_sources": [
      "肉類",
      "蛋",
      "菇類",
      "全穀"
    ],
    "intake_info": "成人每日 5 毫克。",
    "precautions": "缺乏罕見，不宜以疲倦直接推斷缺乏。",
    "synergy": "與其他 B 群參與不同代謝途徑。",
    "references": [
      {
        "label": "NIH ODS｜Pantothenic acid",
        "url": "https://ods.od.nih.gov/factsheets/PantothenicAcid-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-b1",
      "vitamin-b2"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 13,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-b6",
    "name": "維生素 B6",
    "english_name": "Pyridoxine",
    "symbol": "B6",
    "category": "vitamins",
    "functions": [
      "能量代謝",
      "神經與肌肉",
      "造血與攜氧"
    ],
    "aliases": [
      "吡哆醇",
      "B群",
      "Vitamin B6",
      "B6"
    ],
    "summary": "參與胺基酸代謝、神經傳導物質及血紅素形成。",
    "roles": [
      "參與蛋白質及胺基酸代謝",
      "支持神經傳導物質與血紅素合成"
    ],
    "mechanism": [
      "攝取：由魚、肉與植物性食物取得",
      "轉換：形成活性 PLP",
      "利用：作為多種酵素的輔因子"
    ],
    "deficiency": [
      "缺乏可能出現貧血、口角裂或皮膚異常"
    ],
    "risk_groups": "部分腎臟疾病、吸收障礙及使用特定藥物者",
    "food_sources": [
      "魚",
      "雞肉",
      "鷹嘴豆",
      "馬鈴薯"
    ],
    "intake_info": "31–50 歲每日 1.5 毫克；51 歲以上每日 1.6 毫克。",
    "precautions": "長期高劑量補充 B6 可能造成神經損傷。",
    "synergy": "B6、葉酸及 B12 都參與胺基酸相關代謝。",
    "references": [
      {
        "label": "NIH ODS｜Pyridoxine",
        "url": "https://ods.od.nih.gov/factsheets/VitaminB6-Consumer/"
      }
    ],
    "related_slugs": [
      "folate",
      "vitamin-b12"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 14,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "biotin",
    "name": "維生素 B7（生物素）",
    "english_name": "Biotin",
    "symbol": "B7",
    "category": "vitamins",
    "functions": [
      "能量代謝"
    ],
    "aliases": [
      "生物素",
      "B群",
      "Vitamin B7",
      "B7"
    ],
    "summary": "參與脂肪酸、葡萄糖及胺基酸代謝。",
    "roles": [
      "作為多種羧化酵素的輔因子",
      "參與正常能量代謝"
    ],
    "mechanism": [
      "攝取：由蛋、堅果等食物取得",
      "吸收：腸道吸收",
      "利用：參與羧化酵素反應"
    ],
    "deficiency": [
      "嚴重缺乏可能有掉髮、皮疹或神經症狀；一般人少見"
    ],
    "risk_groups": "長期吃大量生蛋白、部分罕見代謝疾病者",
    "food_sources": [
      "熟蛋",
      "堅果",
      "種子",
      "魚類"
    ],
    "intake_info": "成人每日 30 微克。",
    "precautions": "高量生物素可能干擾甲狀腺及心臟等檢驗，檢查前告知醫護人員。",
    "synergy": "與其他 B 群分別參與代謝。",
    "references": [
      {
        "label": "NIH ODS｜Biotin",
        "url": "https://ods.od.nih.gov/factsheets/Biotin-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-b5",
      "vitamin-b6"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 15,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "folate",
    "name": "維生素 B9（葉酸）",
    "english_name": "Folate",
    "symbol": "B9",
    "category": "vitamins",
    "functions": [
      "造血與攜氧",
      "免疫與修復"
    ],
    "aliases": [
      "葉酸",
      "B群",
      "Vitamin B9",
      "B9"
    ],
    "summary": "參與 DNA 合成、細胞分裂與紅血球形成。",
    "roles": [
      "參與單碳代謝與 DNA 合成",
      "對正常造血與細胞分裂重要"
    ],
    "mechanism": [
      "攝取：食物提供天然葉酸或強化食品葉酸",
      "轉換：形成活性葉酸型態",
      "利用：支持 DNA 合成與細胞分裂"
    ],
    "deficiency": [
      "缺乏可能造成巨球性貧血與疲倦",
      "孕期需求增加，攝取不足需特別留意"
    ],
    "risk_groups": "孕前及孕期、吸收不良或飲食不足者",
    "food_sources": [
      "深綠色蔬菜",
      "豆類",
      "柑橘",
      "強化穀類"
    ],
    "intake_info": "成人每日 400 微克；孕期與哺乳期需求另外評估。",
    "precautions": "大量葉酸可能掩蓋 B12 缺乏的貧血表現；備孕及孕期請依專業指引。",
    "synergy": "與維生素 B12 共同參與 DNA 合成。",
    "references": [
      {
        "label": "NIH ODS｜Folate",
        "url": "https://ods.od.nih.gov/factsheets/Folate-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-b12",
      "vitamin-b6",
      "iron"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 16,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-e",
    "name": "維生素 E",
    "english_name": "Alpha-tocopherol",
    "symbol": "E",
    "category": "vitamins",
    "functions": [
      "免疫與修復",
      "神經與肌肉"
    ],
    "aliases": [
      "生育醇",
      "維他命E",
      "Vitamin E",
      "E"
    ],
    "summary": "脂溶性抗氧化營養素，協助保護細胞膜。",
    "roles": [
      "參與細胞的抗氧化防護",
      "支持正常免疫功能"
    ],
    "mechanism": [
      "攝取：植物油、種子及堅果提供",
      "吸收：隨脂肪消化吸收",
      "利用：在脂質環境參與抗氧化反應"
    ],
    "deficiency": [
      "缺乏少見，嚴重時可能有神經與肌肉功能異常"
    ],
    "risk_groups": "脂肪吸收障礙或特殊遺傳疾病者",
    "food_sources": [
      "堅果",
      "種子",
      "植物油",
      "深綠色蔬菜"
    ],
    "intake_info": "成人每日 12 毫克 α-TE。",
    "precautions": "高量補充可能增加出血風險；服用抗凝血藥物者先詢問醫師。",
    "synergy": "脂肪協助維生素 E 吸收。",
    "references": [
      {
        "label": "NIH ODS｜Alpha-tocopherol",
        "url": "https://ods.od.nih.gov/factsheets/VitaminE-Consumer/"
      }
    ],
    "related_slugs": [
      "omega-3",
      "vitamin-c"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 17,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "vitamin-k",
    "name": "維生素 K",
    "english_name": "Vitamin K",
    "symbol": "K",
    "category": "vitamins",
    "functions": [
      "骨骼健康",
      "造血與攜氧"
    ],
    "aliases": [
      "K1",
      "K2",
      "維他命K",
      "Vitamin K",
      "K"
    ],
    "summary": "參與凝血蛋白與部分骨骼蛋白的活化。",
    "roles": [
      "參與正常凝血",
      "參與部分骨骼蛋白質功能"
    ],
    "mechanism": [
      "攝取：由蔬菜及部分發酵食物攝取",
      "吸收：隨脂肪吸收",
      "利用：協助特定蛋白質進行修飾"
    ],
    "deficiency": [
      "嚴重缺乏可能出現容易出血或瘀青"
    ],
    "risk_groups": "脂肪吸收障礙、部分用藥情況者",
    "food_sources": [
      "菠菜",
      "芥藍",
      "花椰菜",
      "納豆"
    ],
    "intake_info": "成人男性 120 微克、女性 90 微克。",
    "precautions": "使用華法林等抗凝血藥物者，不宜自行大幅改變維生素 K 攝取。",
    "synergy": "與鈣、維生素 D 分別參與骨骼維持。",
    "references": [
      {
        "label": "NIH ODS｜Vitamin K",
        "url": "https://ods.od.nih.gov/factsheets/VitaminK-Consumer/"
      }
    ],
    "related_slugs": [
      "vitamin-d",
      "calcium"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 18,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "iodine",
    "name": "碘",
    "english_name": "Iodine",
    "symbol": "I",
    "category": "minerals",
    "functions": [
      "能量代謝"
    ],
    "aliases": [
      "碘質"
    ],
    "summary": "是甲狀腺荷爾蒙合成所需元素。",
    "roles": [
      "參與甲狀腺荷爾蒙合成",
      "支援正常能量代謝與生長發育"
    ],
    "mechanism": [
      "攝取：食物中碘經腸道吸收",
      "運送：甲狀腺攝取碘",
      "利用：合成甲狀腺荷爾蒙"
    ],
    "deficiency": [
      "缺乏可能造成甲狀腺腫或功能異常",
      "孕期嚴重缺乏可影響胎兒發育"
    ],
    "risk_groups": "碘來源不足、孕期需求增加者",
    "food_sources": [
      "加碘鹽",
      "海鮮",
      "蛋",
      "乳品"
    ],
    "intake_info": "成人每日 150 微克。",
    "precautions": "海藻碘含量差異大；甲狀腺疾病者不宜自行高量補碘。",
    "synergy": "硒參與甲狀腺荷爾蒙代謝。",
    "references": [
      {
        "label": "NIH ODS｜Iodine",
        "url": "https://ods.od.nih.gov/factsheets/Iodine-Consumer/"
      }
    ],
    "related_slugs": [
      "selenium"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 19,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "potassium",
    "name": "鉀",
    "english_name": "Potassium",
    "symbol": "K+",
    "category": "minerals",
    "functions": [
      "神經與肌肉",
      "心血管"
    ],
    "aliases": [
      "電解質",
      "鉀離子"
    ],
    "summary": "維持細胞液體平衡、神經訊號及肌肉功能。",
    "roles": [
      "參與細胞膜電位",
      "維持正常肌肉與神經功能"
    ],
    "mechanism": [
      "攝取：蔬果、豆類等提供",
      "吸收：進入體液與細胞",
      "調節：腎臟調節鉀排出"
    ],
    "deficiency": [
      "低血鉀可能有無力、痙攣或心律異常，不等同飲食鉀不足"
    ],
    "risk_groups": "長期嘔吐腹瀉、特定利尿劑使用者",
    "food_sources": [
      "香蕉",
      "馬鈴薯",
      "豆類",
      "深綠色蔬菜"
    ],
    "intake_info": "成人男性 2800 毫克、女性 2500 毫克。",
    "precautions": "腎臟疾病與部分降血壓藥可能使血鉀過高；勿自行補充鉀鹽。",
    "synergy": "鈉、鉀與鎂共同參與電解質平衡。",
    "references": [
      {
        "label": "NIH ODS｜Potassium",
        "url": "https://ods.od.nih.gov/factsheets/Potassium-Consumer/"
      }
    ],
    "related_slugs": [
      "sodium",
      "magnesium"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 20,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "sodium",
    "name": "鈉",
    "english_name": "Sodium",
    "symbol": "Na",
    "category": "minerals",
    "functions": [
      "神經與肌肉",
      "心血管"
    ],
    "aliases": [
      "電解質",
      "食鹽"
    ],
    "summary": "體液平衡及神經、肌肉訊號的重要電解質。",
    "roles": [
      "維持細胞外液體平衡",
      "參與神經傳導及肌肉運作"
    ],
    "mechanism": [
      "攝取：鹽及各種食物提供鈉",
      "利用：參與跨膜電位及體液平衡",
      "調節：腎臟與荷爾蒙調節鈉及水分"
    ],
    "deficiency": [
      "低血鈉可能出現噁心、頭痛或意識改變，常與水分及疾病相關",
      "不是自行多吃鹽的理由"
    ],
    "risk_groups": "大量流汗、嘔吐、某些疾病或用藥者需由專業人員評估",
    "food_sources": [
      "食鹽",
      "調味品",
      "天然食物中的鈉"
    ],
    "intake_info": "國健署第八版成人參考值為每日 2300 毫克；非鼓勵增加鹽分。",
    "precautions": "多數日常鈉來源來自食鹽與加工食品；疾病或用藥者依個別建議。",
    "synergy": "鉀和鈉都參與電解質平衡。",
    "references": [
      {
        "label": "MedlinePlus｜Sodium",
        "url": "https://medlineplus.gov/ency/article/002415.htm"
      }
    ],
    "related_slugs": [
      "potassium",
      "magnesium"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 21,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "phosphorus",
    "name": "磷",
    "english_name": "Phosphorus",
    "symbol": "P",
    "category": "minerals",
    "functions": [
      "骨骼健康",
      "能量代謝"
    ],
    "aliases": [
      "磷酸鹽"
    ],
    "summary": "構成骨骼、細胞膜與 ATP 的重要成分。",
    "roles": [
      "支持骨骼與牙齒結構",
      "參與 ATP、DNA 及磷脂組成"
    ],
    "mechanism": [
      "攝取：蛋白質食物等提供",
      "吸收：腸道吸收磷",
      "利用：形成骨骼礦物與各類含磷分子"
    ],
    "deficiency": [
      "缺乏少見，嚴重低血磷可能造成肌肉無力及骨骼問題"
    ],
    "risk_groups": "嚴重營養不足、部分疾病或用藥者",
    "food_sources": [
      "乳品",
      "肉類",
      "魚",
      "豆類"
    ],
    "intake_info": "成人每日 800 毫克。",
    "precautions": "腎臟病患者需特別依專業指引管理磷攝取。",
    "synergy": "鈣與磷共同構成骨骼礦物。",
    "references": [
      {
        "label": "NIH ODS｜Phosphorus",
        "url": "https://ods.od.nih.gov/factsheets/Phosphorus-Consumer/"
      }
    ],
    "related_slugs": [
      "calcium",
      "vitamin-d"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 22,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "copper",
    "name": "銅",
    "english_name": "Copper",
    "symbol": "Cu",
    "category": "minerals",
    "functions": [
      "造血與攜氧",
      "能量代謝",
      "免疫與修復"
    ],
    "aliases": [
      "銅元素"
    ],
    "summary": "參與能量生成、鐵代謝與結締組織形成。",
    "roles": [
      "作為多種酵素的輔因子",
      "參與鐵利用及結締組織代謝"
    ],
    "mechanism": [
      "攝取：由海鮮、堅果等取得",
      "吸收：腸道吸收並由蛋白質運送",
      "利用：參與含銅酵素反應"
    ],
    "deficiency": [
      "缺乏可能有貧血或神經功能異常"
    ],
    "risk_groups": "吸收不良、長期過量補充鋅者",
    "food_sources": [
      "貝類",
      "堅果",
      "種子",
      "全穀"
    ],
    "intake_info": "國健署第八版總表未列銅的統一數值；需依個別飲食與專業建議。",
    "precautions": "不宜自行高量補銅；特定銅代謝疾病需專業管理。",
    "synergy": "長期高量鋅可能降低銅吸收。",
    "references": [
      {
        "label": "NIH ODS｜Copper",
        "url": "https://ods.od.nih.gov/factsheets/Copper-Consumer/"
      }
    ],
    "related_slugs": [
      "zinc",
      "iron"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 23,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "manganese",
    "name": "錳",
    "english_name": "Manganese",
    "symbol": "Mn",
    "category": "minerals",
    "functions": [
      "骨骼健康",
      "能量代謝"
    ],
    "aliases": [
      "錳元素"
    ],
    "summary": "作為多種酵素輔因子，參與代謝與骨骼形成。",
    "roles": [
      "參與碳水、胺基酸及脂質代謝",
      "參與抗氧化相關酵素功能"
    ],
    "mechanism": [
      "攝取：全穀、豆類及堅果提供",
      "吸收：由腸道吸收",
      "利用：參與含錳酵素反應"
    ],
    "deficiency": [
      "人體明顯缺乏非常罕見，不能以單一症狀判定"
    ],
    "risk_groups": "極端飲食受限或特殊代謝疾病者",
    "food_sources": [
      "全穀",
      "豆類",
      "堅果",
      "綠葉菜"
    ],
    "intake_info": "國健署第八版總表未列錳的統一數值；以均衡飲食為原則。",
    "precautions": "過量暴露可能有害神經系統，避免自行高量補充。",
    "synergy": "多種礦物質分別參與不同酵素功能。",
    "references": [
      {
        "label": "NIH ODS｜Manganese",
        "url": "https://ods.od.nih.gov/factsheets/Manganese-Consumer/"
      }
    ],
    "related_slugs": [
      "magnesium",
      "zinc"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 24,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "omega-6",
    "name": "Omega-6 脂肪酸",
    "english_name": "Linoleic acid",
    "symbol": "ω6",
    "category": "fatty-acids",
    "functions": [
      "心血管",
      "免疫與修復"
    ],
    "aliases": [
      "亞麻油酸",
      "Omega 6"
    ],
    "summary": "亞麻油酸屬人體必需脂肪酸，是細胞膜成分。",
    "roles": [
      "參與細胞膜結構",
      "提供必需脂肪酸供生理過程利用"
    ],
    "mechanism": [
      "攝取：由植物油、種子等獲取",
      "吸收：與膳食脂肪一同吸收",
      "利用：進入細胞膜並參與脂質代謝"
    ],
    "deficiency": [
      "嚴重必需脂肪酸缺乏可能造成皮膚粗糙脫屑，健康人罕見"
    ],
    "risk_groups": "脂肪吸收不良或飲食極度受限者",
    "food_sources": [
      "大豆油",
      "葵花油",
      "堅果",
      "種子"
    ],
    "intake_info": "國健署第八版：n-6 多元不飽和脂肪酸占總熱量 4–8%。",
    "precautions": "無須單憑症狀自行加量；以均衡油脂來源為原則。",
    "synergy": "Omega-3 與 Omega-6 都是重要多元不飽和脂肪酸。",
    "references": [
      {
        "label": "NIH ODS｜Omega-3 Fatty Acids（必需脂肪酸）",
        "url": "https://ods.od.nih.gov/factsheets/Omega3FattyAcids-HealthProfessional/"
      }
    ],
    "related_slugs": [
      "omega-3",
      "vitamin-e"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 25,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "protein",
    "name": "蛋白質與胺基酸",
    "english_name": "Protein & amino acids",
    "symbol": "AA",
    "category": "protein",
    "functions": [
      "神經與肌肉",
      "免疫與修復"
    ],
    "aliases": [
      "必需胺基酸",
      "蛋白"
    ],
    "summary": "提供組織建構與修補所需的胺基酸。",
    "roles": [
      "提供人體合成蛋白質的原料",
      "維持肌肉、細胞與酵素等正常功能"
    ],
    "mechanism": [
      "攝取：由豆、魚、蛋、肉類獲得",
      "消化：蛋白質分解為小分子",
      "利用：胺基酸供組織合成蛋白質"
    ],
    "deficiency": [
      "長期攝取不足可能影響肌肉與組織維持"
    ],
    "risk_groups": "長期進食不足、高齡或吸收障礙者",
    "food_sources": [
      "豆腐",
      "魚",
      "蛋",
      "肉類",
      "乳品"
    ],
    "intake_info": "需求因體重、年齡及活動狀況而異，見國健署蛋白質建議表。",
    "precautions": "腎病等特殊疾病患者需依個別專業建議調整。",
    "synergy": "B6 參與胺基酸代謝。",
    "references": [
      {
        "label": "MedlinePlus｜Protein & amino acids",
        "url": "https://medlineplus.gov/ency/article/002467.htm"
      }
    ],
    "related_slugs": [
      "tryptophan",
      "vitamin-b6",
      "magnesium"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 26,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "fiber",
    "name": "膳食纖維",
    "english_name": "Dietary fiber",
    "symbol": "纖",
    "category": "carbs-fiber",
    "functions": [
      "腸道健康",
      "心血管"
    ],
    "aliases": [
      "水溶性纖維",
      "非水溶性纖維",
      "益生元"
    ],
    "summary": "植物食物中的纖維，支持消化與正常排便。",
    "roles": [
      "增加糞便體積",
      "部分水溶性纖維可吸水形成凝膠"
    ],
    "mechanism": [
      "攝取：由穀豆蔬果攝取",
      "腸道作用：依種類吸水或被腸道菌發酵",
      "利用：支持排便及腸道功能"
    ],
    "deficiency": [
      "攝取不足可能增加排便不順風險；排便異常亦有其他原因"
    ],
    "risk_groups": "蔬果、全穀及豆類攝取少者",
    "food_sources": [
      "燕麥",
      "糙米",
      "豆類",
      "蔬菜",
      "水果"
    ],
    "intake_info": "需求依總熱量及年齡而異，參考國健署第八版膳食纖維欄。",
    "precautions": "逐步增加攝取並搭配適量水分，避免突然大量增加。",
    "synergy": "部分可發酵纖維為腸道微生物提供利用的基質。",
    "references": [
      {
        "label": "MedlinePlus｜Dietary fiber",
        "url": "https://medlineplus.gov/ency/article/002470.htm"
      }
    ],
    "related_slugs": [
      "probiotics",
      "carbohydrates"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 27,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "carbohydrates",
    "name": "碳水化合物",
    "english_name": "Carbohydrates",
    "symbol": "CHO",
    "category": "carbs-fiber",
    "functions": [
      "能量代謝"
    ],
    "aliases": [
      "醣類",
      "澱粉",
      "碳水"
    ],
    "summary": "是人體日常能量來源之一；包含醣類、澱粉及纖維。",
    "roles": [
      "可消化碳水化合物提供能量",
      "葡萄糖是多種組織可利用的燃料"
    ],
    "mechanism": [
      "攝取：全穀、根莖、水果等含碳水",
      "消化：可消化部分分解為單醣",
      "利用：葡萄糖供細胞利用或儲存為肝醣"
    ],
    "deficiency": [
      "總能量攝取不足可能造成疲倦與無力；不能僅憑症狀判定碳水不足"
    ],
    "risk_groups": "進食不足或有特殊代謝疾病者需個別評估",
    "food_sources": [
      "糙米",
      "燕麥",
      "地瓜",
      "水果",
      "豆類"
    ],
    "intake_info": "國健署第八版：碳水化合物占總熱量 50–65%，依個人需求調整。",
    "precautions": "有血糖管理需求時請與醫療團隊討論食物種類及份量。",
    "synergy": "B1、B2 等參與能量代謝，纖維屬碳水化合物的一類。",
    "references": [
      {
        "label": "MedlinePlus｜Carbohydrates",
        "url": "https://medlineplus.gov/carbohydrates.html"
      }
    ],
    "related_slugs": [
      "fiber",
      "vitamin-b1"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 28,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "q10",
    "name": "輔酶 Q10",
    "english_name": "Coenzyme Q10",
    "symbol": "Q10",
    "category": "other",
    "functions": [
      "能量代謝"
    ],
    "aliases": [
      "CoQ10",
      "泛醌"
    ],
    "summary": "人體可自行合成，參與粒線體能量生成。",
    "roles": [
      "參與粒線體電子傳遞",
      "其還原型具抗氧化功能"
    ],
    "mechanism": [
      "來源：人體合成，食物也含少量",
      "傳遞：參與粒線體電子傳遞",
      "利用：協助細胞形成 ATP"
    ],
    "deficiency": [
      "非一般必需膳食營養素，沒有通用的日常缺乏判定標準"
    ],
    "risk_groups": "若懷疑特定代謝病或用藥相關問題，應由醫療人員評估",
    "food_sources": [
      "魚",
      "肉類",
      "全穀"
    ],
    "intake_info": "沒有一般健康人的統一膳食參考攝取量。",
    "precautions": "不能因疲倦判定缺乏；服藥者先諮詢專業人員。",
    "synergy": "鎂、B 群分別參與其他能量代謝反應。",
    "references": [
      {
        "label": "NIH ODS｜Coenzyme Q10",
        "url": "https://ods.od.nih.gov/factsheets/primarymitochondrialdisorders-healthprofessional/"
      }
    ],
    "related_slugs": [
      "magnesium",
      "vitamin-b2"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 29,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "probiotics",
    "name": "益生菌",
    "english_name": "Probiotics",
    "symbol": "菌",
    "category": "other",
    "functions": [
      "腸道健康"
    ],
    "aliases": [
      "菌株",
      "乳酸菌",
      "雙歧桿菌"
    ],
    "summary": "特定種類及用量的活微生物；作用與菌株有關。",
    "roles": [
      "不同菌株的特性與研究證據不同",
      "部分菌株可在消化道與宿主或微生物互動"
    ],
    "mechanism": [
      "來源：含特定活菌的食物或製品",
      "經消化道：存活情形依菌株及環境而異",
      "作用：是否產生特定效果需看菌株、用量及研究"
    ],
    "deficiency": [
      "益生菌不是必需營養素，沒有通用的缺乏症判定"
    ],
    "risk_groups": "有嚴重疾病或免疫功能低下者使用前應由醫療人員評估",
    "food_sources": [
      "含活菌優格",
      "部分含活菌發酵食品"
    ],
    "intake_info": "沒有適用所有健康人的統一攝取建議；菌種、菌株與用量不能混為一談。",
    "precautions": "不能只以菌數或菌株多寡判定效果；重病及免疫功能低下者需慎重。",
    "synergy": "部分膳食纖維可供腸道微生物利用，但各成分作用不同。",
    "references": [
      {
        "label": "NIH ODS｜Probiotics",
        "url": "https://ods.od.nih.gov/factsheets/Probiotics-Consumer/"
      }
    ],
    "related_slugs": [
      "fiber"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 30,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "lutein",
    "name": "葉黃素",
    "english_name": "Lutein",
    "symbol": "Lu",
    "category": "other",
    "functions": [
      "眼睛健康"
    ],
    "aliases": [
      "玉米黃素",
      "類胡蘿蔔素"
    ],
    "summary": "類胡蘿蔔素之一，是眼睛黃斑色素的成分。",
    "roles": [
      "與玉米黃素共同分布在黃斑部",
      "參與光線過濾等生理功能"
    ],
    "mechanism": [
      "攝取：由綠葉蔬菜及蛋等取得",
      "吸收：隨膳食脂肪吸收",
      "利用：部分分布在視網膜黃斑部"
    ],
    "deficiency": [
      "沒有通用的葉黃素缺乏症或每日必需攝取標準"
    ],
    "risk_groups": "有視力變化者應由眼科醫師評估，不宜自行診斷",
    "food_sources": [
      "菠菜",
      "芥藍",
      "羽衣甘藍",
      "蛋黃"
    ],
    "intake_info": "沒有一般健康人的統一膳食參考攝取量。",
    "precautions": "研究結果與特定配方、研究族群相關，不能視為治療或普遍預防效果。",
    "synergy": "玉米黃素也是黃斑色素成分。",
    "references": [
      {
        "label": "NEI｜AREDS / AREDS2",
        "url": "https://www.nei.nih.gov/eye-health-information/eye-conditions-and-diseases/age-related-macular-degeneration/nutritional-supplements-age-related-macular-degeneration"
      }
    ],
    "related_slugs": [
      "vitamin-a",
      "omega-3"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 31,
    "updated_at": "2026-12-20T00:00:00Z"
  },
  {
    "slug": "tryptophan",
    "name": "色胺酸",
    "english_name": "Tryptophan",
    "symbol": "Trp",
    "category": "protein",
    "functions": [
      "神經與肌肉",
      "睡眠與節律"
    ],
    "aliases": [
      "L-色胺酸",
      "色胺酸"
    ],
    "summary": "必需胺基酸，參與蛋白質、血清素與褪黑激素合成。",
    "roles": [
      "提供蛋白質合成所需的必需胺基酸",
      "是血清素及褪黑激素的合成原料"
    ],
    "mechanism": [
      "攝取：由含蛋白質的食物獲得",
      "利用：部分參與蛋白質合成",
      "轉換：部分可轉換成血清素等物質，參與睡眠與清醒節律"
    ],
    "deficiency": [
      "長期必需胺基酸攝取不足可能影響蛋白質合成；睡不著不能直接判定缺乏色胺酸"
    ],
    "risk_groups": "長期飲食蛋白質不足或有特殊吸收、代謝疾病者。",
    "food_sources": [
      "魚類",
      "雞蛋",
      "乳品",
      "黃豆",
      "南瓜子"
    ],
    "intake_info": "作為必需胺基酸，應由均衡蛋白質食物提供；個別需求需評估。",
    "precautions": "不是治療失眠的建議。使用抗憂鬱藥等影響血清素的藥物者，不宜自行加用色胺酸補充品。",
    "synergy": "由色胺酸轉換菸鹼素的過程需要鐵、維生素 B2 及 B6。",
    "references": [
      {
        "label": "MedlinePlus｜Tryptophan",
        "url": "https://medlineplus.gov/ency/article/002332.htm"
      }
    ],
    "related_slugs": [
      "protein",
      "vitamin-b3",
      "vitamin-b6"
    ],
    "product_slugs": [],
    "is_published": true,
    "sort_order": 32,
    "updated_at": "2026-12-20T00:00:00Z"
  }
]
