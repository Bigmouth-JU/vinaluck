// Dream book (Sổ Mơ). Two layers:
//  1. numbers: the folk "40 con vật" table used across Vietnam, where each figure owns a
//     number from 01 to 40 and its pairs +40 and +80 (cá trắng 01-41-81, ... ông Táo 40-80).
//  2. meaning: the reading that East Asian dream lore commonly attaches to the symbol.
// Both are folklore. They are shown as cultural reference, never as a prediction.
// Review status and how to extend the table: 00_기획/02_사주_근거자료.md

export type DreamLang = 'vn' | 'en' | 'kr';

export interface DreamEntry {
    id: string;
    base: number;
    keys: string[];
    omen: 'good' | 'mixed' | 'caution';
    meaning: Record<DreamLang, string>;
    type: 'animal' | 'abstract';
}

const e = (id: string, base: number, keys: string[], omen: DreamEntry['omen'], vn: string, en: string, kr: string, type: DreamEntry['type'] = 'animal'): DreamEntry =>
    ({ id, base, keys, omen, meaning: { vn, en, kr }, type });

export const DREAM_BOOK: DreamEntry[] = [
    e('fish', 1, ['cá', 'fish', '물고기', '잉어', '생선'], 'good', 'Cá là hình ảnh của dư dả ("niên niên hữu dư"). Mơ thấy cá bơi, bắt được cá thường được xem là điềm tài lộc, tin vui về con cái.', 'Fish stand for surplus. Seeing fish swim or catching one is commonly read as a sign of money or good news about children.', '물고기는 넉넉함의 상징입니다. 헤엄치는 물고기나 물고기를 잡는 꿈은 흔히 재물이나 태몽으로 풉니다.'),
    e('snail', 2, ['ốc', 'snail', '달팽이', '소라', '고둥'], 'mixed', 'Ốc đi chậm mà chắc. Điềm việc tiến chậm, cần kiên nhẫn, không nên nóng vội.', 'A snail moves slowly but surely: progress is slow and patience is needed.', '달팽이는 느리지만 확실합니다. 일이 더디게 가니 조급해하지 말라는 뜻으로 봅니다.'),
    e('goose', 3, ['ngỗng', 'vịt', 'goose', 'duck', '거위', '오리'], 'good', 'Ngỗng, vịt đi thành đàn: điềm gia đạo êm ấm, có người đồng hành.', 'Geese and ducks move in flocks: harmony at home and good company.', '거위와 오리는 무리 지어 다닙니다. 집안이 화목하고 함께할 사람이 있다는 뜻입니다.'),
    e('peacock', 4, ['công', 'peacock', '공작'], 'good', 'Chim công xòe đuôi là điềm danh tiếng, được người khác chú ý và khen ngợi.', 'A peacock fanning its tail points to recognition and praise.', '공작이 꼬리를 펴는 꿈은 명예와 주목을 뜻합니다.'),
    e('worm', 5, ['trùng', 'sâu', 'giun', 'worm', 'bug', 'insect', '벌레', '지렁이', '곤충'], 'caution', 'Sâu bọ thường ứng với chuyện vặt gây phiền, sức khỏe cần để ý.', 'Worms and bugs usually stand for small nagging troubles and a reminder to mind your health.', '벌레는 자잘한 골칫거리나 건강을 살피라는 신호로 봅니다.'),
    e('tiger', 6, ['hổ', 'cọp', 'tiger', '호랑이', '범'], 'good', 'Hổ là uy quyền. Mơ thấy hổ mà không sợ là điềm có quý nhân, thăng tiến; bị hổ đuổi thì nên dè chừng áp lực từ cấp trên.', 'The tiger is authority. Facing it calmly suggests a powerful ally or promotion; being chased warns of pressure from above.', '호랑이는 권위입니다. 두려움 없이 마주하면 귀인이나 승진, 쫓기면 윗사람의 압박을 조심하라는 뜻입니다.'),
    e('pig', 7, ['lợn', 'heo', 'pig', '돼지'], 'good', 'Lợn là biểu tượng của no đủ. Mơ thấy lợn vào nhà là điềm tiền của.', 'The pig is a classic symbol of plenty. A pig entering the house is read as money coming in.', '돼지는 대표적인 재물의 상징입니다. 돼지가 집에 들어오는 꿈은 돈이 들어오는 길몽으로 봅니다.'),
    e('rabbit', 8, ['thỏ', 'rabbit', '토끼'], 'good', 'Thỏ hiền lành, nhanh nhẹn: điềm tin vui nhỏ, chuyện tình cảm nhẹ nhàng.', 'A gentle, quick rabbit: small good news and tender matters of the heart.', '토끼는 순하고 재빠릅니다. 작은 기쁜 소식과 부드러운 애정을 뜻합니다.'),
    e('buffalo', 9, ['trâu', 'bò', 'buffalo', 'ox', 'cow', '소', '물소', '황소'], 'good', 'Trâu là đầu cơ nghiệp. Mơ thấy trâu khỏe là điềm công việc bền vững, có của ăn của để.', 'The buffalo is the root of a household\'s wealth: steady work and savings.', '소는 살림의 밑천입니다. 튼튼한 소는 일이 탄탄하고 재산이 쌓인다는 뜻입니다.'),
    e('dragon', 10, ['rồng', 'dragon', '용'], 'good', 'Rồng là điềm lớn về danh vọng, thi cử đỗ đạt, sinh quý tử.', 'The dragon is a major sign of status, exam success or the birth of a notable child.', '용꿈은 출세, 합격, 귀한 자식을 뜻하는 큰 길몽입니다.'),
    e('dog', 11, ['chó', 'dog', '개', '강아지'], 'mixed', 'Chó là bạn trung thành. Chó quấn quýt là có bạn tốt; chó cắn là nên cẩn thận người thân cận.', 'The dog is a loyal friend. A friendly dog means good friends; a bite warns about someone close.', '개는 충직한 벗입니다. 반기는 개는 좋은 친구, 무는 개는 가까운 사람을 조심하라는 뜻입니다.'),
    e('horse', 12, ['ngựa', 'horse', '말'], 'good', 'Ngựa phi là điềm việc hanh thông, đi xa có lợi ("mã đáo thành công").', 'A galloping horse means quick success and gainful travel.', '달리는 말은 일이 빨리 풀리고 멀리 나가면 이롭다는 뜻입니다.'),
    e('elephant', 13, ['voi', 'elephant', '코끼리'], 'good', 'Voi là sức mạnh và chỗ dựa lớn: có người nâng đỡ, việc lớn thành.', 'The elephant is strength and solid backing: a big matter succeeds with support.', '코끼리는 큰 힘과 든든한 후원입니다. 큰일이 도움을 받아 이루어집니다.'),
    e('cat', 14, ['mèo', 'cat', '고양이'], 'mixed', 'Mèo tinh ranh. Mơ thấy mèo nên để ý chuyện thị phi, người hay ghen ghét.', 'The cat is sly: watch for gossip and envy.', '고양이는 영리합니다. 구설과 시기를 조심하라는 뜻으로 봅니다.'),
    e('mouse', 15, ['chuột', 'mouse', 'rat', '쥐'], 'mixed', 'Chuột tha của về tổ là điềm tích cóp; chuột cắn phá là hao hụt lặt vặt.', 'A rat carrying food home means savings; gnawing means small losses.', '쥐가 먹이를 물어 오면 저축, 갉아먹으면 자잘한 손실을 뜻합니다.'),
    e('bee', 16, ['ong', 'bee', '벌', '꿀벌'], 'good', 'Ong làm mật: chăm chỉ thì có thành quả ngọt, việc nhóm thuận.', 'Bees make honey: hard work pays off and teamwork goes well.', '벌은 꿀을 만듭니다. 부지런하면 달콤한 결실이 있고 함께하는 일이 잘됩니다.'),
    e('crane', 17, ['hạc', 'cò', 'crane', 'stork', '학', '두루미', '황새'], 'good', 'Hạc là điềm trường thọ, thanh cao, tin vui từ người lớn tuổi.', 'The crane means long life, dignity and good news from elders.', '학은 장수와 고고함, 어른에게서 오는 좋은 소식을 뜻합니다.'),
    e('wildcat', 18, ['mèo rừng', 'báo', 'leopard', 'wildcat', '표범', '살쾡이'], 'caution', 'Thú rừng rình rập: nên cẩn trọng đối thủ, chuyện tranh chấp.', 'A prowling wild cat: be careful with rivals and disputes.', '숨어 노리는 들짐승은 경쟁자와 다툼을 조심하라는 뜻입니다.'),
    e('butterfly', 19, ['bướm', 'butterfly', '나비'], 'good', 'Bướm lượn là điềm duyên tình, niềm vui đến bất ngờ nhưng dễ qua nhanh.', 'A butterfly means romance and sudden joy that may pass quickly.', '나비는 인연과 뜻밖의 기쁨이지만 금방 지나갈 수 있습니다.'),
    e('centipede', 20, ['rết', 'centipede', '지네'], 'mixed', 'Rết nhiều chân: điềm nhiều nguồn thu, nhưng cũng nhắc tránh tiểu nhân.', 'The many-legged centipede: several income sources, and a reminder to avoid petty people.', '다리가 많은 지네는 수입원이 늘어난다는 뜻이면서 소인배를 피하라는 뜻도 있습니다.'),
    e('girl', 21, ['cô gái', 'én', 'girl', 'swallow', 'woman', '여자', '아가씨', '제비'], 'good', 'Chim én, thiếu nữ: tin xuân, tin vui tình cảm, người mới xuất hiện.', 'A swallow or a young woman: spring news, good tidings in love, someone new.', '제비나 젊은 여인은 봄소식, 애정의 기쁜 소식, 새로운 사람을 뜻합니다.', 'abstract'),
    e('bird', 22, ['bồ câu', 'chim', 'dove', 'pigeon', 'bird', '새', '비둘기'], 'good', 'Chim bay về là có tin tức; bồ câu là hòa thuận, thư từ tốt lành.', 'Birds flying in bring news; doves mean peace and good messages.', '새가 날아오면 소식이 옵니다. 비둘기는 화목과 좋은 편지를 뜻합니다.'),
    e('monkey', 23, ['khỉ', 'monkey', '원숭이'], 'mixed', 'Khỉ lanh lợi mà hay đùa: có cơ hội nhờ nhanh trí, nhưng đề phòng bị trêu lừa.', 'The clever, playful monkey: chances through quick wits, and a risk of being tricked.', '원숭이는 영리하고 장난스럽습니다. 재치로 기회를 잡지만 속지 않게 조심하세요.'),
    e('frog', 24, ['ếch', 'cóc', 'frog', 'toad', '개구리', '두꺼비'], 'good', 'Cóc, ếch gắn với mưa và của cải ("thiềm thừ"): điềm lộc nhỏ, làm ăn có mưa thuận.', 'Frogs and toads go with rain and wealth: small gains and favourable conditions for trade.', '개구리와 두꺼비는 비와 재물에 이어집니다. 작은 재물과 순조로운 장사를 뜻합니다.'),
    e('eagle', 25, ['ó', 'đại bàng', 'diều hâu', 'eagle', 'hawk', '독수리', '매'], 'good', 'Đại bàng bay cao: chí lớn, tầm nhìn xa, cơ hội thăng tiến.', 'An eagle soaring: ambition, vision and a chance to rise.', '높이 나는 독수리는 큰 뜻과 넓은 시야, 승진의 기회를 뜻합니다.'),
    e('flying', 26, ['rồng bay', 'bay', 'flying', 'fly', '날다', '비행', '하늘을'], 'good', 'Mơ thấy bay lên là điềm thoát khỏi ràng buộc, công danh đi lên; bay rồi rơi thì nên bớt tự tin thái quá.', 'Flying up means breaking free and rising; flying then falling warns against overconfidence.', '하늘을 나는 꿈은 속박에서 벗어나 올라간다는 뜻이고, 날다 떨어지면 과신을 경계하라는 뜻입니다.', 'abstract'),
    e('turtle', 27, ['rùa', 'turtle', 'tortoise', '거북', '거북이'], 'good', 'Rùa là trường thọ, bền vững, có thần linh che chở.', 'The turtle means long life, stability and protection.', '거북은 장수와 안정, 보호받음을 뜻합니다.'),
    e('chicken', 28, ['gà', 'chicken', 'rooster', 'hen', '닭', '수탉'], 'good', 'Gà gáy báo sáng: tin tốt đến sớm, việc bắt đầu thuận.', 'A rooster crows in the dawn: good news arrives early and beginnings go well.', '닭이 새벽을 알립니다. 좋은 소식이 일찍 오고 시작이 순조롭습니다.'),
    e('eel', 29, ['lươn', 'eel', '장어', '뱀장어'], 'mixed', 'Lươn trơn khó nắm: cơ hội có nhưng dễ tuột, cần chắc tay.', 'A slippery eel: the chance is there but easy to lose; hold firmly.', '장어는 미끄러워 잡기 어렵습니다. 기회는 있으나 놓치기 쉬우니 단단히 잡으세요.'),
    e('blackfish', 30, ['cá đen', 'cá trê', 'catfish', '메기'], 'mixed', 'Cá đen ẩn dưới bùn: lộc đến từ chỗ không ngờ, nhưng nên giữ kín kế hoạch.', 'A dark fish in the mud: gain from an unexpected place; keep your plans quiet.', '진흙 속 검은 물고기는 뜻밖의 곳에서 오는 이익입니다. 계획은 조용히 간직하세요.'),
    e('shrimp', 31, ['tôm', 'cua', 'shrimp', 'crab', '새우', '게'], 'good', 'Tôm cua đầy rổ: lộc ăn uống, buôn bán nhỏ có lời.', 'A basket of shrimp or crab: food on the table and profit in small trade.', '새우와 게가 가득하면 먹을 복과 작은 장사의 이익을 뜻합니다.'),
    e('snake', 32, ['rắn', 'snake', '뱀', '구렁이'], 'good', 'Rắn là tài lộc và sự lột xác. Rắn quấn mình hay vào nhà thường được xem là điềm của cải; rắn cắn là có biến chuyển lớn.', 'The snake means wealth and transformation. A snake coiling round you or entering the house is commonly read as money; a bite signals a big change.', '뱀은 재물과 변화의 상징입니다. 뱀이 몸을 감거나 집에 들어오면 재물, 물리면 큰 변화로 풉니다.'),
    e('spider', 33, ['nhện', 'spider', '거미'], 'mixed', 'Nhện giăng tơ: có khách hoặc tin đến; cũng nhắc đừng tự trói mình vào chuyện rối.', 'A spider spinning: a visitor or news is coming; do not tangle yourself in messy affairs.', '거미가 줄을 치면 손님이나 소식이 옵니다. 복잡한 일에 스스로 얽히지 말라는 뜻도 있습니다.'),
    e('deer', 34, ['nai', 'hươu', 'deer', '사슴'], 'good', 'Hươu nai đồng âm với "lộc": điềm bổng lộc, thăng chức.', 'Deer (lộc) sounds like "salary and blessings": income and promotion.', '사슴(녹, 鹿)은 녹봉의 녹(祿)과 통해 수입과 승진을 뜻합니다.'),
    e('goat', 35, ['dê', 'cừu', 'goat', 'sheep', '염소', '양'], 'good', 'Dê, cừu hiền hòa: gia đạo yên, tình cảm nồng ấm.', 'Gentle goats and sheep: peace at home and warm affection.', '염소와 양은 온순합니다. 집안의 평안과 따뜻한 애정을 뜻합니다.'),
    e('nun', 36, ['bà vãi', 'sư', 'chùa', 'monk', 'nun', 'temple', 'pagoda', '스님', '절', '사찰'], 'good', 'Mơ thấy chùa chiền, nhà sư: tâm được an, có người khuyên bảo đúng lúc.', 'Temples, monks or nuns: peace of mind and timely advice.', '절이나 스님을 보는 꿈은 마음의 평안과 때맞은 조언을 뜻합니다.', 'abstract'),
    e('heaven', 37, ['ông trời', 'trời', 'thiên', 'heaven', 'sky', 'god', '하늘', '신', '하느님'], 'good', 'Trời quang, thấy thần tiên: được che chở, việc lớn hanh thông.', 'A clear sky or a heavenly figure: protection and success in big matters.', '맑은 하늘이나 신선을 보면 보호를 받고 큰일이 순조롭습니다.', 'abstract'),
    e('earthgod', 38, ['ông địa', 'thổ địa', 'đất', 'nhà', 'earth god', 'land', 'house', 'home', '땅', '집', '토지'], 'good', 'Ông Địa, đất đai nhà cửa: điềm ổn định chỗ ở, mua bán đất thuận.', 'The Earth God, land or a house: a settled home and smooth property dealings.', '토지신, 땅, 집은 주거가 안정되고 부동산 일이 순조롭다는 뜻입니다.', 'abstract'),
    e('wealthgod', 39, ['thần tài', 'tiền', 'vàng', 'money', 'gold', 'treasure', '돈', '금', '황금', '보물', '재물'], 'good', 'Thần Tài, tiền vàng: điềm tài lộc rõ nhất. Nhặt được tiền là có lộc nhỏ; mất tiền thì nên chi tiêu cẩn thận.', 'The Wealth God, money or gold: the plainest sign of fortune. Finding money means a small gain; losing it says spend carefully.', '재물신, 돈, 금은 가장 분명한 재물의 징조입니다. 돈을 주우면 작은 이익, 잃으면 지출을 조심하라는 뜻입니다.', 'abstract'),
    e('kitchengod', 40, ['ông táo', 'bếp', 'lửa', 'cháy', 'fire', 'kitchen', 'burn', '불', '화재', '부엌'], 'good', 'Lửa cháy sáng là điềm hưng vượng, nhà cửa ấm no; lửa tàn hay khói mù thì nên giữ gìn hòa khí.', 'A bright fire means prosperity and a warm home; dying fire or thick smoke says protect the peace.', '활활 타는 불은 번창과 넉넉한 살림을 뜻합니다. 불이 꺼지거나 연기만 자욱하면 화목을 지키라는 뜻입니다.', 'abstract'),
];

// Common dreams that are not in the 40-figure table. They borrow the number of the closest figure.
export const DREAM_EXTRA: DreamEntry[] = [
    e('water', 1, ['nước', 'sông', 'biển', 'mưa', 'lũ', 'water', 'river', 'sea', 'rain', 'flood', '물', '강', '바다', '비', '홍수'], 'mixed', 'Nước trong là tài lộc và tâm an; nước đục, lũ dữ là cảm xúc rối, nên thận trọng tiền bạc.', 'Clear water is wealth and calm; muddy water or floods mean tangled feelings and care with money.', '맑은 물은 재물과 평안, 흐린 물이나 홍수는 뒤엉킨 감정과 금전 조심을 뜻합니다.', 'abstract'),
    e('teeth', 5, ['răng', 'tooth', 'teeth', '이빨', '치아', '이가'], 'caution', 'Mơ rụng răng theo dân gian là điềm lo cho người thân, sức khỏe người lớn tuổi. Nên hỏi thăm gia đình.', 'Losing teeth is traditionally read as worry about relatives or elders\' health. Check in with family.', '이가 빠지는 꿈은 가족, 특히 어른의 건강을 걱정하라는 뜻으로 풉니다. 가족에게 안부를 전하세요.', 'abstract'),
    e('death', 37, ['chết', 'đám ma', 'quan tài', 'death', 'dead', 'funeral', 'coffin', '죽', '장례', '관'], 'good', 'Dân gian có câu "mơ dữ gặp lành": mơ thấy chết chóc, quan tài thường được hiểu là kết thúc cái cũ, vận mới bắt đầu.', 'Folk reading runs opposite: death or a coffin usually means the old ends and a new phase begins.', '꿈은 반대라는 말처럼, 죽음이나 관을 보는 꿈은 묵은 것이 끝나고 새 운이 시작된다는 뜻으로 풉니다.', 'abstract'),
    e('blood', 39, ['máu', 'blood', '피'], 'good', 'Máu đỏ tươi trong mơ thường được xem là điềm tiền bạc, sinh khí.', 'Bright red blood is commonly read as money and vitality.', '선명한 붉은 피는 흔히 재물과 생기로 풉니다.', 'abstract'),
    e('falling', 26, ['rơi', 'ngã', 'fall', 'falling', '떨어', '추락'], 'caution', 'Mơ thấy rơi, ngã phản ánh nỗi lo mất kiểm soát. Nên rà lại kế hoạch, đừng mạo hiểm.', 'Falling reflects fear of losing control. Review your plans and avoid risk.', '떨어지는 꿈은 통제력을 잃을까 하는 불안을 비춥니다. 계획을 다시 살피고 모험을 피하세요.', 'abstract'),
    e('baby', 21, ['em bé', 'trẻ con', 'baby', 'child', '아기', '아이'], 'good', 'Em bé cười là niềm vui mới, dự định mới thành hình; em bé khóc là việc cần chăm chút thêm.', 'A smiling baby is new joy and a plan taking shape; a crying one needs more care.', '웃는 아기는 새 기쁨과 계획의 시작, 우는 아기는 더 돌봐야 할 일을 뜻합니다.', 'abstract'),
    e('wedding', 21, ['đám cưới', 'cưới', 'wedding', 'marry', '결혼', '혼례'], 'mixed', 'Đám cưới trong mơ là sự gắn kết mới: hợp tác, cam kết. Dân gian cũng nhắc giữ gìn sức khỏe.', 'A wedding means a new bond: partnership or commitment. Folk belief also says mind your health.', '결혼식 꿈은 새로운 결속, 곧 협력과 약속을 뜻합니다. 건강을 챙기라는 속설도 있습니다.', 'abstract'),
    e('ghost', 36, ['ma', 'quỷ', 'ghost', 'demon', '귀신', '유령'], 'caution', 'Mơ thấy ma là nỗi lo chưa gọi tên. Nên nghỉ ngơi, tránh quyết định lúc mệt.', 'A ghost is an unnamed worry. Rest, and avoid deciding while tired.', '귀신 꿈은 이름 붙이지 못한 걱정입니다. 쉬고, 피곤할 때 결정하지 마세요.', 'abstract'),
    e('excrement', 39, ['phân', 'excrement', 'poop', 'toilet', '똥', '대변', '화장실'], 'good', 'Theo quan niệm Á Đông, mơ thấy phân là điềm tiền bạc bất ngờ.', 'In East Asian lore, excrement in a dream means unexpected money.', '동아시아 해몽에서 똥꿈은 뜻밖의 재물을 뜻하는 길몽입니다.', 'abstract'),
];

const ALL = [...DREAM_BOOK, ...DREAM_EXTRA];

/** Finds the entry whose keyword appears in the text. Longer keywords win ("mèo rừng" before "mèo"). */
export function findDream(text: string): DreamEntry | null {
    const t = ` ${text.toLowerCase().trim()} `;
    let best: { entry: DreamEntry; len: number } | null = null;
    for (const entry of ALL) {
        for (const key of entry.keys) {
            const k = key.toLowerCase();
            // Vietnamese and English keywords must match whole words, so "cá" does not hit "các"
            // and "cat" does not hit "catch". Korean attaches particles, so a substring match is right there.
            const hangul = /[가-힣]/.test(k);
            // A one-syllable Korean word must start a word: "개" (dog) must not hit "날개" or "안개".
            const hit = hangul
                ? (k.length === 1 ? new RegExp(`(?<![가-힣])${k}`).test(t) : t.includes(k))
                : new RegExp(`(?<!\\p{L})${k}s?(?!\\p{L})`, 'u').test(t);
            if (hit && (!best || k.length > best.len)) best = { entry, len: k.length };
        }
    }
    return best ? best.entry : null;
}

/** The number family of a figure within a lottery range: base, +40, +80. */
export function dreamNumbers(entry: DreamEntry, max: number = 99): number[] {
    return [entry.base, entry.base + 40, entry.base + 80].filter(n => n >= 1 && n <= max);
}
