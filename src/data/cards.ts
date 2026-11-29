export type Zone = 'red' | 'yellow' | 'blue' | 'green'
export type Color = Zone | 'neutral'
export type Category = 'body' | 'emotion' | 'tool'

export interface Card {
  id: number
  category: Category
  color: Color
  title: string
  description: string
}

export const zones: Zone[] = ['red', 'yellow', 'blue', 'green']

export const palette = {
  neutral: { symbol: '◎', label: '身體訊號', name: '身體雷達', metaphor: '', hint: '' },
  red: { symbol: '▲', label: '紅區・高分貝', name: '紅區', metaphor: '高分貝過載', hint: '雜訊太大，引擎過熱' },
  yellow: { symbol: '◆', label: '黃區・干擾', name: '黃區', metaphor: '訊號不穩', hint: '有點緊繃，腦袋轉不停' },
  blue: { symbol: '▼', label: '藍區・低電量', name: '藍區', metaphor: '低電量休眠', hint: '沒電當機，想切飛航模式' },
  green: { symbol: '●', label: '綠區・穩定', name: '綠區', metaphor: '順暢播放中', hint: '節奏剛好，可以按自己的步調' },
} satisfies Record<Color, object>

export const cards: Card[] = [
  { id: 1, category: "body", color: "neutral", title: "心跳像在打鼓", description: "心跳好像快了一點。這比較像緊張、期待、剛動過，還是別的感覺？" },
  { id: 2, category: "body", color: "neutral", title: "胸口緊緊的、悶悶的", description: "這裡好像壓著一塊石頭。可能是有很多話說不出口，或是覺得現在的環境不太安全。" },
  { id: 3, category: "body", color: "neutral", title: "牙關緊咬、握緊拳頭", description: "身體正在幫你「撐住」或準備反擊。試著感覺一下，這份力氣是在保護你免受什麼傷害？" },
  { id: 4, category: "body", color: "neutral", title: "全身發熱、快冒煙", description: "系統溫度過高了！這不是你的錯，而是大腦偵測到不公平、被侵犯，或資訊量爆表。" },
  { id: 5, category: "body", color: "neutral", title: "坐不住、腳一直抖", description: "體內有多餘的焦躁或能量需要出口。對大腦來說，動一動比硬撐著坐好更能幫你穩定。" },
  { id: 6, category: "body", color: "neutral", title: "聲音或光線太刺耳", description: "你的感官過濾器累了。現在周遭的刺激太大，身體正在提醒你：需要降噪或離開一下。" },
  { id: 7, category: "body", color: "neutral", title: "喉嚨卡住、說不出話", description: "壓力太大時，負責說話的大腦區域會暫時離線。現在不想說沒關係，用指的或點頭就好。" },
  { id: 8, category: "body", color: "neutral", title: "肚子怪怪的、想吐", description: "腸胃是身體的第二個大腦。當我們很緊張、害怕或擔心做錯事時，肚子常常會先抗議。" },
  { id: 9, category: "body", color: "neutral", title: "腦袋打結、一片混亂", description: "同時有太多視窗開著，記憶體不足了。我們先不急著解決，試著把事情一件一件分開看。" },
  { id: 10, category: "body", color: "neutral", title: "身體重到動不了", description: "系統進入省電或「當機」模式。這不是懶惰，而是你已經消耗太多能量，需要低壓休息。" },
  { id: 11, category: "body", color: "neutral", title: "覺得冷、微微發抖", description: "身體在經歷驚嚇、壓力或極度疲憊時會發冷。找件外套、抱枕，或喝口溫水來幫自己保暖。" },
  { id: 12, category: "body", color: "neutral", title: "眼神放空、靈魂飄走", description: "當現實太讓人喘不過氣，大腦會開啟「自動導航」保護你。準備好時，可以試著感覺腳踩在地板上。" },
  { id: 13, category: "body", color: "neutral", title: "想咬東西、想抓東西", description: "這是身體在尋找「本體覺」的安撫訊號。找一個安全、不會傷到自己的替代品（如冰塊、紓壓球）來釋放吧。" },
  { id: 14, category: "body", color: "neutral", title: "呼吸變淺、喘不過氣", description: "身體正在警戒狀態。不用勉強深呼吸，只要試著把氣「慢慢吐長一點」，大腦就會收到安全訊號。" },
  { id: 15, category: "body", color: "neutral", title: "肩膀僵硬、縮起來", description: "像烏龜縮進殼裡一樣，你的身體正在本能地防禦。試著把肩膀用力聳高 3 秒，再一口氣放掉。" },
  { id: 16, category: "body", color: "neutral", title: "呼吸順暢、身體放鬆", description: "這是系統運作最舒服的狀態！記住現在身體的感覺，這就是屬於你的「安全錨點」。" },
  { id: 17, category: "emotion", color: "red", title: "快爆炸／極度憤怒", description: "保護功能：它在替你守住界線，提醒你「有人踩到我的底線了」或「這件事非常不公平」。建議先使用紅區調節卡降溫。" },
  { id: 18, category: "emotion", color: "red", title: "感官超載", description: "保護功能：不是你脾氣差，而是聲音、光線、人潮或指令同時湧入，大腦的處理器過熱了。建議立刻減少感官輸入。" },
  { id: 19, category: "emotion", color: "red", title: "極度恐慌／想逃跑", description: "保護功能：大腦的警報器響了，它覺得現在很不安全，想帶你離開現場保護你。你擁有暫停與離開的選擇權。" },
  { id: 20, category: "emotion", color: "red", title: "覺得被羞辱", description: "保護功能：當自尊被刺傷時，大腦會用強烈的憤怒或防衛來幫你擋下痛楚。你的價值不會因為別人的話而減少。" },
  { id: 21, category: "emotion", color: "red", title: "失控／停不下來", description: "保護功能：衝動煞車暫時失靈，大腦正被強烈的情緒浪潮淹沒。先照顧身體，等浪退了我們再談。" },
  { id: 22, category: "emotion", color: "red", title: "被背叛／極度受傷", description: "保護功能：這份劇痛代表你曾經很看重這段關係或信任。你的在意是很真實的。現在不需要堅強，先保護好自己。" },
  { id: 23, category: "emotion", color: "yellow", title: "煩躁／不耐煩", description: "保護功能：這是進紅區前的「黃燈警告」，提醒你耐性快用完了，需要一點空間或轉換步調。現在介入調節最有效！" },
  { id: 24, category: "emotion", color: "yellow", title: "焦慮／腦袋轉不停", description: "保護功能：大腦正在瘋狂預演各種最壞的可能，其實是想幫你「提前做好準備、避免受傷」。試著回到眼前的這一秒。" },
  { id: 25, category: "emotion", color: "yellow", title: "怕做錯／過度警戒", description: "保護功能：過去可能曾因為出錯被責備，所以你現在隨時繃緊神經、觀察別人的臉色。在這裡，犯錯是被允許的。" },
  { id: 26, category: "emotion", color: "yellow", title: "被誤解／委屈", description: "保護功能：你明明有自己的理由或努力，卻沒被看見。這份委屈代表你渴望被公平對待。你可以用自己的方式慢慢說。" },
  { id: 27, category: "emotion", color: "yellow", title: "尷尬／覺得自己很怪", description: "保護功能：大腦很在意歸屬感，當覺得跟別人不一樣時會想躲起來。不一樣只是大腦運作方式不同，不是缺陷。" },
  { id: 28, category: "emotion", color: "yellow", title: "混亂／不知所措", description: "保護功能：選項太多或規則不清楚，讓大腦不知道第一步該怎麼走。我們可以把問題切小，一次只看一件事。" },
  { id: 29, category: "emotion", color: "blue", title: "沒電當機／極度疲憊", description: "保護功能：你撐太久了，大腦強制開啟休眠模式，避免系統徹底燒壞。休息不是浪費時間，是為了充電。" },
  { id: 30, category: "emotion", color: "blue", title: "麻木／沒感覺", description: "保護功能：當痛苦或壓力太大時，大腦會幫你「關掉音量鍵」，讓你暫時不會那麼痛。不急著找回感覺，先確認現在是安全的。" },
  { id: 31, category: "emotion", color: "blue", title: "孤單／覺得被隔絕", description: "保護功能：像隔著一層玻璃看世界。這份孤單其實在提醒你，內心還是渴望有懂你的人。不需要勉強社交，找一個低壓的連結就好。" },
  { id: 32, category: "emotion", color: "blue", title: "無力／想放棄", description: "保護功能：試過很多次卻沒改變，大腦想幫你省下力氣，不要再白費工夫。先停下來喘口氣，我們再找別的路。" },
  { id: 33, category: "emotion", color: "blue", title: "羞愧／想躲起來", description: "保護功能：覺得自己「不夠好」而想把自己藏起來，避免再次受到批評或拒絕。事情沒做好，不代表「你這個人」不好。" },
  { id: 34, category: "emotion", color: "blue", title: "空虛／提不起勁", description: "保護功能：大腦暫時缺乏多巴胺或刺激，覺得什麼都無聊、沒意義。試著從一個「只需要花 1 分鐘」的小動作開始。" },
  { id: 35, category: "emotion", color: "green", title: "平靜／剛剛好", description: "沒有大起大落，身體跟大腦都在舒服的節奏裡。記下剛剛發生了什麼，讓你來到這個狀態？" },
  { id: 36, category: "emotion", color: "green", title: "有安全感", description: "你感覺現在的環境與身邊的人是可預測、不會傷害你的。這是我們最棒的起點。" },
  { id: 37, category: "emotion", color: "green", title: "專注／進入心流", description: "你的大腦正全神貫注在喜歡或有興趣的事情上！這正是神經多樣性很棒的超能力之一。" },
  { id: 38, category: "emotion", color: "green", title: "被理解／被接住", description: "不用費力解釋，就有人懂你的感受。這份經驗可以存進你的「安全資源庫」裡。" },
  { id: 39, category: "emotion", color: "green", title: "有成就感／驕傲", description: "你完成了一件對你來說不容易的事！不管別人覺得大或小，都值得給自己一個肯定。" },
  { id: 40, category: "emotion", color: "green", title: "好奇／想試試看", description: "當大腦覺得安全時，才會出現探索的動力。現在的你，正準備好接觸新事物。" },
  { id: 41, category: "tool", color: "red", title: "冰塊／冷水重置", description: "去洗手間用冷水沖手腕 30 秒，或手握一顆冰塊。冰冷的刺激能瞬間幫過熱的大腦降溫。（附 30 秒計時器）" },
  { id: 42, category: "tool", color: "red", title: "用力推牆壁 10 秒", description: "雙手平貼牆壁，用盡全力推 10 秒鐘，再慢慢放鬆。這能把體內快爆炸的力氣安全地釋放出來。（附 10 秒計時器）" },
  { id: 43, category: "tool", color: "red", title: "出示「安全暫停卡」", description: "不用解釋原因，直接指這張卡或說「我需要暫停 5 分鐘」，先離開現場或去安靜的角落。（可觸發全螢幕暫停）" },
  { id: 44, category: "tool", color: "red", title: "安全破壞／捏爆它", description: "拿廢紙用力撕碎，或死命捏紓壓球、揉黏土。讓手部肌肉把煩躁跟怒氣宣洩出去。" },
  { id: 45, category: "tool", color: "red", title: "長嘆一口氣", description: "用鼻子吸兩小口氣（吸、再多吸一點），然後用嘴巴發出聲音「哈——」把氣全部吐光。重複 3 次。" },
  { id: 46, category: "tool", color: "yellow", title: "5-4-3-2-1 感官掃描", description: "環顧四周，找出：3 個藍色的東西、2 種你現在聽到的聲音、1 個手摸得到的粗糙表面。（附互動勾選清單）" },
  { id: 47, category: "tool", color: "yellow", title: "手指方塊呼吸", description: "用食指沿著這張卡片的四個邊慢慢滑動：上邊吸氣 4 秒 → 右邊停 4 秒 → 下邊吐氣 4 秒 → 左邊停 4 秒。（附動態方塊呼吸引導）" },
  { id: 48, category: "tool", color: "yellow", title: "感官降噪模式", description: "戴上降噪耳機、把燈光調暗、拉上窗簾，或戴上帽子遮住多餘的視線，幫大腦關掉雜訊。" },
  { id: 49, category: "tool", color: "yellow", title: "把怪獸切小塊", description: "覺得事情太複雜時，拿紙筆寫下「現在只需要做的第一件小事」，其他的先蓋起來不管。" },
  { id: 50, category: "tool", color: "yellow", title: "找一個固定觸感", description: "摸摸口袋裡的鑰匙、衣服的縫線、手環或光滑的石頭，把注意力集中在手指傳來的觸覺上。" },
  { id: 51, category: "tool", color: "blue", title: "動動腳趾與伸懶腰", description: "不用強迫自己站起來。先在椅子上動動腳趾頭、轉轉手腕，再慢慢伸一個大懶腰。" },
  { id: 52, category: "tool", color: "blue", title: "喝一口溫水或氣泡水", description: "專心感覺水流進喉嚨的溫度，或是氣泡在舌頭上跳動的感覺，溫和地把身體叫醒。" },
  { id: 53, category: "tool", color: "blue", title: "聞一個喜歡的味道", description: "聞聞看薄荷棒、柑橘精油、護手霜或咖啡的味道，用嗅覺幫大腦重新連線。" },
  { id: 54, category: "tool", color: "blue", title: "低壓靜靜陪伴", description: "告訴社工或信任的人：「我現在不想講話，但你可以陪我坐著嗎？」一起畫線條、拼拼圖或發呆都很好。" },
  { id: 55, category: "tool", color: "blue", title: "包覆安全感", description: "緊緊抱住抱枕、披上外套，或蓋上微重的毯子，給身體一個像擁抱一樣的穩定壓力。" },
  { id: 56, category: "tool", color: "green", title: "盤點今日小勝利", description: "找出一件今天「雖然有點難，但我還是做到了」的小事（例如：準時起床、沒有對人發脾氣、有來會談）。" },
  { id: 57, category: "tool", color: "green", title: "更新我的急救包", description: "趁現在頭腦清楚，從前面挑出 3 張「覺得最有用」的調節卡，拍照存進手機相簿最愛。" },
  { id: 58, category: "tool", color: "green", title: "畫出我的界線", description: "跟社工討論：在學校或家裡，哪一件事最容易讓你進入紅區？我們可以怎麼提前設好界線？" },
  { id: 59, category: "tool", color: "green", title: "約定求救暗號", description: "跟信任的大人約定一個「不用開口就能求救」的暗號（例如：傳一個特定貼圖、敲桌子兩下）。" },
  { id: 60, category: "tool", color: "green", title: "給自己一個肯定", description: "選出今天最辛苦的一個時刻，對自己說一句不帶批判的話：「那時候真的很不容易，我已經盡力了。」" },
]

export const bodyCards = cards.filter(card => card.category === 'body')
export const checkInBodyCards: Card[] = [
  ...bodyCards,
  { id: 61, category: 'body', color: 'neutral', title: '腳底貼著地板', description: '你注意到腳底碰到地面的感覺了嗎？也許是鞋底的厚度，或重量落在腳上的感覺。' },
  { id: 62, category: 'body', color: 'neutral', title: '嘴巴乾，想喝水', description: '嘴唇、舌頭或喉嚨有一點乾。想先喝口水，也可以。' },
  { id: 63, category: 'body', color: 'neutral', title: '肩膀慢慢鬆下來', description: '肩膀垂下來，手也鬆了一點。你是什麼時候注意到這個變化的？' },
  { id: 64, category: 'body', color: 'neutral', title: '身體暖暖的', description: '暖意可能在手掌、背上，或身體的其他地方。你在哪裡感覺到呢？' },
  { id: 65, category: 'body', color: 'neutral', title: '想站起來伸個懶腰', description: '身體有點想動，想找個舒服的角度伸一伸。也可以坐著動動肩膀。' },
  { id: 66, category: 'body', color: 'neutral', title: '心跳快一點，有點期待', description: '等朋友出現、想聽的歌快開始時，心跳也可能快一點。你現在有點期待什麼呢？' },
]
export const emotionCards = cards.filter(card => card.category === 'emotion')
export const toolCards = cards.filter(card => card.category === 'tool')
export const toolsFor = (zone: Zone) => toolCards.filter(card => card.color === zone)
export const cardNumber = (card: Card) => String(card.id).padStart(2, '0')
