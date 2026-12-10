// Interpretation rules for the Four Pillars, written out as data.
// Used twice: (1) to build the offline reading, (2) as grounding text for the AI prompt,
// so the model explains a chart we calculated instead of inventing one.
// Source lineage and review status: 00_기획/02_사주_근거자료.md

import type { TenGodGroup, TenGodKey, BranchRelation } from '../utils/bazi.js';

export type Lang = 'vn' | 'en' | 'kr';
type L = Record<Lang, string>;

export const ELEMENT_NAMES: Record<Lang, string[]> = {
    vn: ['Mộc', 'Hỏa', 'Thổ', 'Kim', 'Thủy'],
    en: ['Wood', 'Fire', 'Earth', 'Metal', 'Water'],
    kr: ['목(木)', '화(火)', '토(土)', '금(金)', '수(水)'],
};

export const TEN_GOD_NAMES: Record<TenGodKey, L> = {
    biGyeon: { vn: 'Tỷ Kiên', en: 'Companion (比肩)', kr: '비견' },
    geopJae: { vn: 'Kiếp Tài', en: 'Rob Wealth (劫財)', kr: '겁재' },
    sikSin: { vn: 'Thực Thần', en: 'Eating God (食神)', kr: '식신' },
    sangGwan: { vn: 'Thương Quan', en: 'Hurting Officer (傷官)', kr: '상관' },
    pyeonJae: { vn: 'Thiên Tài', en: 'Indirect Wealth (偏財)', kr: '편재' },
    jeongJae: { vn: 'Chính Tài', en: 'Direct Wealth (正財)', kr: '정재' },
    pyeonGwan: { vn: 'Thất Sát', en: 'Seven Killings (七殺)', kr: '편관' },
    jeongGwan: { vn: 'Chính Quan', en: 'Direct Officer (正官)', kr: '정관' },
    pyeonIn: { vn: 'Thiên Ấn', en: 'Indirect Resource (偏印)', kr: '편인' },
    jeongIn: { vn: 'Chính Ấn', en: 'Direct Resource (正印)', kr: '정인' },
};

export const GROUP_NAMES: Record<TenGodGroup, L> = {
    companion: { vn: 'Tỷ Kiếp', en: 'Companions', kr: '비겁' },
    output: { vn: 'Thực Thương', en: 'Output', kr: '식상' },
    wealth: { vn: 'Tài tinh', en: 'Wealth', kr: '재성' },
    officer: { vn: 'Quan Sát', en: 'Authority', kr: '관성' },
    resource: { vn: 'Ấn tinh', en: 'Resource', kr: '인성' },
};

// What each ten-god group stands for in a chart.
export const GROUP_MEANING: Record<TenGodGroup, L> = {
    companion: {
        vn: 'Tỷ Kiếp là bản thân, anh em bạn bè và người cùng vai. Nhiều thì tự lập, cạnh tranh mạnh, tiền dễ chia; ít thì dễ thiếu người đỡ đần.',
        en: 'Companions stand for yourself, siblings and peers. Many: independent and competitive, money tends to be shared out. Few: less backing from peers.',
        kr: '비겁은 나 자신과 형제, 동료입니다. 많으면 독립심과 경쟁심이 강하고 돈이 나뉘기 쉽고, 적으면 곁에서 받쳐 줄 사람이 부족합니다.',
    },
    output: {
        vn: 'Thực Thương là tài năng, lời nói, sự sáng tạo và con cái. Nhiều thì giỏi thể hiện nhưng hao sức; ít thì kín đáo, khó bộc lộ.',
        en: 'Output stands for talent, speech, creativity and children. Many: expressive but draining. Few: reserved, slow to show ability.',
        kr: '식상은 재능, 표현, 창의성, 자식입니다. 많으면 표현력이 좋지만 기운이 새고, 적으면 속을 잘 드러내지 않습니다.',
    },
    wealth: {
        vn: 'Tài tinh là tiền bạc, việc kinh doanh; với nam còn là vợ. Thân vượng gặp Tài thì giữ được của; thân nhược gặp Tài nhiều thì tiền đến mà khó giữ.',
        en: 'Wealth stands for money and business, and the wife in a man\'s chart. A strong day master can hold wealth; a weak one sees money come but struggles to keep it.',
        kr: '재성은 돈과 사업이고, 남자에게는 아내이기도 합니다. 신강하면 재물을 감당하고, 신약한데 재성이 많으면 돈이 와도 지키기 어렵습니다.',
    },
    officer: {
        vn: 'Quan Sát là công việc, chức vụ, kỷ luật; với nữ còn là chồng. Vừa đủ thì có địa vị; quá nhiều thì áp lực, mệt mỏi.',
        en: 'Authority stands for career, rank and discipline, and the husband in a woman\'s chart. In balance it brings position; in excess, pressure.',
        kr: '관성은 직장, 직위, 규율이고, 여자에게는 남편이기도 합니다. 적당하면 자리가 생기고, 지나치면 압박과 피로가 큽니다.',
    },
    resource: {
        vn: 'Ấn tinh là học vấn, mẹ, quý nhân che chở. Nhiều thì ham học, được giúp nhưng dễ ỷ lại; ít thì phải tự mình xoay xở.',
        en: 'Resource stands for learning, the mother and helpful mentors. Many: studious and supported but can lean on others. Few: has to manage alone.',
        kr: '인성은 학문, 어머니, 도와주는 윗사람입니다. 많으면 배움이 깊고 도움을 받지만 의존하기 쉽고, 적으면 혼자 헤쳐 나가야 합니다.',
    },
};

// The ten day masters, by the traditional image of each stem.
export const DAY_MASTER: Record<Lang, string[]> = {
    vn: [
        'Giáp Mộc là cây đại thụ: ngay thẳng, có chí tiến thủ, thích đứng mũi chịu sào nhưng khó uốn mình.',
        'Ất Mộc là cỏ hoa, dây leo: mềm mỏng, khéo thích nghi, bền bỉ, biết nương vào hoàn cảnh để vươn lên.',
        'Bính Hỏa là mặt trời: cởi mở, nhiệt tình, hào phóng, nóng nhanh mà nguội cũng nhanh.',
        'Đinh Hỏa là ngọn đèn, bếp lửa: tinh tế, ấm áp, kiên nhẫn, suy nghĩ sâu và để ý tiểu tiết.',
        'Mậu Thổ là núi, là đất dày: vững vàng, đáng tin, bao dung, đôi khi chậm đổi thay.',
        'Kỷ Thổ là đất ruộng vườn: chu đáo, thực tế, giỏi vun vén, hay lo nghĩ.',
        'Canh Kim là sắt thép chưa rèn: cứng cỏi, quyết đoán, trọng nghĩa, nói thẳng.',
        'Tân Kim là vàng ngọc trang sức: tinh xảo, trọng danh dự và cái đẹp, nhạy cảm.',
        'Nhâm Thủy là sông lớn, biển cả: thông minh, phóng khoáng, thích tự do, ứng biến nhanh.',
        'Quý Thủy là mưa, sương: trầm lặng, trực giác tốt, kiên nhẫn thấm dần.',
    ],
    en: [
        'Jia Wood is a tall tree: upright, ambitious, a natural lead, not easily bent.',
        'Yi Wood is grass and vine: flexible, adaptable, persistent, grows by leaning on its surroundings.',
        'Bing Fire is the sun: open, warm, generous, quick to flare and quick to cool.',
        'Ding Fire is a lamp or hearth: subtle, warm, patient, thoughtful and detail-minded.',
        'Wu Earth is a mountain: steady, reliable, tolerant, sometimes slow to change.',
        'Ji Earth is garden soil: attentive, practical, good at nurturing, prone to worry.',
        'Geng Metal is raw iron: tough, decisive, loyal, blunt.',
        'Xin Metal is jewellery: refined, values honour and beauty, sensitive.',
        'Ren Water is a great river or sea: clever, free-spirited, quick to adapt.',
        'Gui Water is rain and dew: quiet, intuitive, patient, works by soaking in slowly.',
    ],
    kr: [
        '갑목은 큰 나무입니다. 곧고 진취적이며 앞장서기를 좋아하지만 굽히기 어렵습니다.',
        '을목은 풀과 덩굴입니다. 부드럽고 적응이 빠르며 끈질기고, 환경에 기대어 뻗어 갑니다.',
        '병화는 태양입니다. 밝고 열정적이고 인심이 좋으며, 빨리 달아오르고 빨리 식습니다.',
        '정화는 등불과 화롯불입니다. 섬세하고 따뜻하며 참을성이 있고 생각이 깊습니다.',
        '무토는 산과 두터운 땅입니다. 듬직하고 믿음직하며 포용력이 크지만 변화가 느립니다.',
        '기토는 논밭의 흙입니다. 꼼꼼하고 현실적이며 잘 가꾸지만 걱정이 많습니다.',
        '경금은 제련 전의 쇠입니다. 강단 있고 결단력이 있으며 의리를 중시하고 직설적입니다.',
        '신금은 보석입니다. 정교하고 명예와 아름다움을 중시하며 예민합니다.',
        '임수는 큰 강과 바다입니다. 총명하고 자유로우며 상황 대처가 빠릅니다.',
        '계수는 비와 이슬입니다. 조용하고 직관이 좋으며 천천히 스며드는 끈기가 있습니다.',
    ],
};

export const STRENGTH_TEXT: Record<'strong' | 'balanced' | 'weak', L> = {
    strong: {
        vn: 'Thân vượng: nhật chủ được mùa sinh hoặc nhiều Tỷ Kiếp, Ấn tinh nâng đỡ. Sức gánh vác tốt, nên dùng năng lượng vào việc làm ra của cải, trách nhiệm và sáng tạo.',
        en: 'Strong day master: the birth season or many Companion/Resource stars back you. You can carry weight, so channel energy into earning, responsibility and creative output.',
        kr: '신강: 태어난 계절이나 비겁·인성이 일간을 받쳐 줍니다. 감당하는 힘이 좋으니 그 기운을 재물, 책임, 표현 활동에 쓰는 편이 좋습니다.',
    },
    balanced: {
        vn: 'Trung hòa: lực nâng đỡ và lực tiêu hao gần cân nhau. Vận trình ít cực đoan, nên bổ sung hành còn thiếu để giữ thế cân bằng.',
        en: 'Balanced: supporting and draining forces are close to even. Fewer extremes; top up the element you have least of to keep the balance.',
        kr: '중화: 돕는 기운과 빼는 기운이 비슷합니다. 큰 기복이 적은 편이며, 부족한 오행을 보충해 균형을 지키면 좋습니다.',
    },
    weak: {
        vn: 'Thân nhược: nhật chủ bị Tài, Quan, Thực Thương lấy bớt sức. Nên dựa vào học hỏi, người đỡ đầu và cộng sự trước khi nhận việc quá sức.',
        en: 'Weak day master: Wealth, Authority or Output stars draw on your strength. Lean on learning, mentors and partners before taking on more than you can carry.',
        kr: '신약: 재성·관성·식상이 일간의 힘을 가져갑니다. 무리한 일을 맡기 전에 배움, 조력자, 동료의 도움을 먼저 갖추는 편이 좋습니다.',
    },
};

// Traditional five-element correspondences (colour, direction, Hà Đồ numbers, body).
export const ELEMENT_ADVICE: Record<Lang, { color: string; direction: string; numbers: string; body: string; act: string }[]> = {
    vn: [
        { color: 'Xanh lá', direction: 'Đông', numbers: '3, 8', body: 'gan, mật, gân, mắt', act: 'gần cây xanh, đọc sách, khởi đầu việc mới vào buổi sáng' },
        { color: 'Đỏ, hồng', direction: 'Nam', numbers: '2, 7', body: 'tim, ruột non, huyết mạch', act: 'đón nắng, giao tiếp, những việc cần trình bày trước đám đông' },
        { color: 'Vàng, nâu', direction: 'Trung tâm, Đông Bắc, Tây Nam', numbers: '5, 0', body: 'dạ dày, lá lách', act: 'ăn uống điều độ, việc đất đai nhà cửa, giữ nếp sinh hoạt đều' },
        { color: 'Trắng, ánh kim', direction: 'Tây', numbers: '4, 9', body: 'phổi, ruột già, da', act: 'sắp xếp gọn gàng, đặt ra nguyên tắc, hít thở và vận động' },
        { color: 'Đen, xanh dương', direction: 'Bắc', numbers: '1, 6', body: 'thận, bàng quang, xương', act: 'ngủ đủ, uống đủ nước, việc cần suy nghĩ yên tĩnh' },
    ],
    en: [
        { color: 'Green', direction: 'East', numbers: '3, 8', body: 'liver, gallbladder, tendons, eyes', act: 'time among plants, reading, starting new things in the morning' },
        { color: 'Red, pink', direction: 'South', numbers: '2, 7', body: 'heart, small intestine, circulation', act: 'sunlight, social contact, anything that needs presenting to others' },
        { color: 'Yellow, brown', direction: 'Centre, North-East, South-West', numbers: '5, 0', body: 'stomach, spleen', act: 'regular meals, property and home matters, steady routines' },
        { color: 'White, metallic', direction: 'West', numbers: '4, 9', body: 'lungs, large intestine, skin', act: 'tidying up, setting rules, breathing and exercise' },
        { color: 'Black, blue', direction: 'North', numbers: '1, 6', body: 'kidneys, bladder, bones', act: 'enough sleep and water, quiet thinking work' },
    ],
    kr: [
        { color: '초록', direction: '동쪽', numbers: '3, 8', body: '간, 담, 힘줄, 눈', act: '나무 가까이 지내기, 독서, 아침에 새 일 시작하기' },
        { color: '빨강, 분홍', direction: '남쪽', numbers: '2, 7', body: '심장, 소장, 혈맥', act: '햇볕 쬐기, 사람 만나기, 남 앞에서 발표하는 일' },
        { color: '노랑, 갈색', direction: '중앙, 북동, 남서', numbers: '5, 0', body: '위, 비장', act: '규칙적인 식사, 집·부동산 관련 일, 일정한 생활 리듬' },
        { color: '흰색, 금속색', direction: '서쪽', numbers: '4, 9', body: '폐, 대장, 피부', act: '정리 정돈, 원칙 세우기, 호흡과 운동' },
        { color: '검정, 파랑', direction: '북쪽', numbers: '1, 6', body: '신장, 방광, 뼈', act: '충분한 수면과 수분, 조용히 생각하는 일' },
    ],
};

// How a ten-god group colours a period (a day, a year or a ten-year luck cycle).
export const PERIOD_TEXT: Record<TenGodGroup, L> = {
    companion: {
        vn: 'Tỷ Kiếp đến: bạn bè, đồng nghiệp can dự nhiều hơn. Hợp để hợp tác và tự khẳng định, nhưng tránh cho vay mượn hay góp vốn vội.',
        en: 'A Companion period: peers and colleagues play a bigger part. Good for teaming up and standing your ground; avoid lending or rushed joint investments.',
        kr: '비겁의 시기: 친구와 동료가 많이 얽힙니다. 협업과 자기주장에는 좋지만, 돈을 빌려주거나 급하게 동업하는 일은 피하세요.',
    },
    output: {
        vn: 'Thực Thương đến: ý tưởng và lời nói trôi chảy. Hợp để sáng tạo, trình bày, học nghề mới; nhớ giữ lời, tránh nói quá.',
        en: 'An Output period: ideas and words flow. Good for creating, presenting and learning a craft; mind what you promise and avoid overstatement.',
        kr: '식상의 시기: 생각과 말이 잘 풀립니다. 창작, 발표, 기술 익히기에 좋고, 말이 앞서지 않도록 조심하세요.',
    },
    wealth: {
        vn: 'Tài tinh đến: chuyện tiền bạc, mua bán nổi lên. Có cơ hội thu nhập, nhưng thân nhược thì đừng ôm quá nhiều việc cùng lúc.',
        en: 'A Wealth period: money and trade come to the front. Income chances appear; if your day master is weak, do not take on too much at once.',
        kr: '재성의 시기: 돈과 거래 문제가 앞에 옵니다. 수입 기회가 생기지만, 신약하다면 한꺼번에 너무 많이 벌이지 마세요.',
    },
    officer: {
        vn: 'Quan Sát đến: trách nhiệm, quy định, cấp trên gây sức ép hoặc trao cơ hội. Làm đúng nguyên tắc thì được ghi nhận; chú ý nghỉ ngơi.',
        en: 'An Authority period: duties, rules and superiors bring either pressure or a chance to rise. Doing things by the book gets noticed; rest properly.',
        kr: '관성의 시기: 책임과 규정, 윗사람이 압박을 주거나 기회를 줍니다. 원칙대로 하면 인정받고, 휴식을 챙겨야 합니다.',
    },
    resource: {
        vn: 'Ấn tinh đến: có người chỉ dẫn, giấy tờ, học hành thuận. Hợp để học thêm, xin tư vấn, ký kết giấy tờ sau khi đọc kỹ.',
        en: 'A Resource period: guidance, paperwork and study go well. Good for learning, asking advice and signing documents after reading them carefully.',
        kr: '인성의 시기: 이끌어 주는 사람이 있고 문서와 공부가 순조롭습니다. 배우고, 조언을 구하고, 꼼꼼히 읽은 뒤 서류를 처리하기 좋습니다.',
    },
};

// Daily reading: relation between today's branch and the birth-year branch.
export const RELATION_TEXT: Record<BranchRelation, { name: L; summary: L; work: L; love: L }> = {
    lucHop: {
        name: { vn: 'Lục hợp', en: 'Six Harmony', kr: '육합' },
        summary: { vn: 'Ngày lục hợp với tuổi của bạn: mọi việc dễ được người khác thuận theo, hợp để gặp gỡ và thỏa thuận.', en: 'Today forms a Six Harmony with your birth year: people tend to go along with you. A good day to meet and agree on things.', kr: '오늘 일진이 내 띠와 육합입니다. 사람들이 잘 따라 주니 만나고 합의하기 좋은 날입니다.' },
        work: { vn: 'Thương lượng, ký kết, xin giúp đỡ đều thuận. Việc đang dở nên chốt trong hôm nay.', en: 'Negotiating, signing and asking for help go smoothly. Close what is pending today.', kr: '협상, 계약, 부탁이 순조롭습니다. 미뤄 둔 일은 오늘 매듭지으세요.' },
        love: { vn: 'Dễ nói chuyện hợp ý. Người độc thân có duyên qua người quen giới thiệu.', en: 'Conversation clicks. Singles may meet someone through an introduction.', kr: '대화가 잘 통합니다. 솔로는 지인 소개로 인연이 닿기 쉽습니다.' },
    },
    tamHop: {
        name: { vn: 'Tam hợp', en: 'Three Harmony', kr: '삼합' },
        summary: { vn: 'Ngày tam hợp với tuổi của bạn: có người cùng chí hướng góp sức, việc chung tiến nhanh.', en: 'Today is in Three Harmony with your birth year: like-minded people lend a hand and shared work moves fast.', kr: '오늘 일진이 내 띠와 삼합입니다. 뜻이 맞는 사람이 힘을 보태 함께하는 일이 빨리 나아갑니다.' },
        work: { vn: 'Hợp làm việc nhóm, mở rộng quan hệ, bắt đầu kế hoạch dài hơi.', en: 'Good for teamwork, widening your circle and starting longer plans.', kr: '팀 작업, 인맥 넓히기, 긴 계획을 시작하기에 좋습니다.' },
        love: { vn: 'Không khí hòa thuận. Nên cùng nhau làm một việc gì đó thay vì chỉ nói.', en: 'An easy mood. Do something together instead of only talking.', kr: '분위기가 화목합니다. 말보다 함께 무언가를 해 보세요.' },
    },
    same: {
        name: { vn: 'Trùng chi (ngày bản mệnh)', en: 'Same branch', kr: '같은 지지(본명일)' },
        summary: { vn: 'Ngày cùng chi với tuổi của bạn: sức mình được tăng thêm, nhưng cũng dễ cố chấp.', en: 'Today shares your birth-year branch: your own energy is doubled, and so is stubbornness.', kr: '오늘 일진이 내 띠와 같습니다. 내 기운이 강해지는 만큼 고집도 세지기 쉽습니다.' },
        work: { vn: 'Hợp tự mình xử lý việc riêng. Tránh tranh hơn thua với người ngang vai.', en: 'Good for handling your own tasks. Avoid contests with equals.', kr: '혼자 처리하는 일에 좋습니다. 동료와 이기고 지는 다툼은 피하세요.' },
        love: { vn: 'Nên lắng nghe nhiều hơn một chút, đừng khăng khăng ý mình.', en: 'Listen a little more and insist a little less.', kr: '내 뜻만 내세우지 말고 조금 더 들어 주세요.' },
    },
    none: {
        name: { vn: 'Bình hòa', en: 'Neutral', kr: '평이' },
        summary: { vn: 'Ngày không hợp không xung với tuổi của bạn: một ngày bình thường, kết quả tùy vào công sức bỏ ra.', en: 'Today neither helps nor clashes with your birth year: an ordinary day where results follow effort.', kr: '오늘 일진은 내 띠와 합도 충도 없습니다. 평범한 날이고, 들인 만큼 결과가 납니다.' },
        work: { vn: 'Làm đều tay các việc thường ngày, chưa cần quyết định lớn.', en: 'Keep steady with routine work; no need for big decisions.', kr: '평소 일을 꾸준히 하면 되고, 큰 결정은 서두를 필요가 없습니다.' },
        love: { vn: 'Một lời hỏi han giản dị là đủ ấm.', en: 'A simple check-in is warm enough.', kr: '안부 한마디면 충분히 따뜻합니다.' },
    },
    hinh: {
        name: { vn: 'Tương hình', en: 'Punishment', kr: '형' },
        summary: { vn: 'Ngày tương hình với tuổi của bạn: dễ vướng thủ tục, hiểu lầm nhỏ. Làm chậm mà chắc.', en: 'Today is in a Punishment relation with your birth year: paperwork snags and small misunderstandings are likely. Go slow and sure.', kr: '오늘 일진이 내 띠와 형입니다. 절차가 꼬이거나 작은 오해가 생기기 쉬우니 천천히 확실하게 하세요.' },
        work: { vn: 'Kiểm tra kỹ giấy tờ, con số. Tránh tranh cãi về quy định.', en: 'Double-check documents and figures. Avoid arguing over rules.', kr: '서류와 숫자를 다시 확인하세요. 규정을 두고 다투지 마세요.' },
        love: { vn: 'Lời nói dễ thành trách móc, nên nói ngắn và nhẹ.', en: 'Words can sound like blame; keep them short and gentle.', kr: '말이 타박처럼 들리기 쉬우니 짧고 부드럽게 하세요.' },
    },
    hai: {
        name: { vn: 'Lục hại', en: 'Six Harm', kr: '해' },
        summary: { vn: 'Ngày lục hại với tuổi của bạn: việc tưởng xong lại phát sinh, dễ bị người khác làm lỡ.', en: 'Today is in a Six Harm relation with your birth year: things thought finished reopen, and others may let you down.', kr: '오늘 일진이 내 띠와 해입니다. 끝난 줄 알았던 일이 다시 생기고, 남 때문에 일이 어긋나기 쉽습니다.' },
        work: { vn: 'Đừng giao phó hoàn toàn cho người khác, tự mình xem lại khâu cuối.', en: 'Do not hand everything over; check the final step yourself.', kr: '남에게 다 맡기지 말고 마지막 단계는 직접 확인하세요.' },
        love: { vn: 'Tránh nhắc chuyện cũ. Một bữa cơm yên ổn tốt hơn một cuộc phân trần.', en: 'Leave old matters alone. A quiet meal beats an explanation.', kr: '지난 일은 꺼내지 마세요. 해명보다 조용한 식사 한 끼가 낫습니다.' },
    },
    xung: {
        name: { vn: 'Lục xung', en: 'Clash', kr: '충' },
        summary: { vn: 'Ngày xung với tuổi của bạn: dễ thay đổi kế hoạch, va chạm. Tránh việc lớn, đi lại cẩn thận.', en: 'Today clashes with your birth year: plans shift and friction is likely. Postpone big moves and travel carefully.', kr: '오늘 일진이 내 띠와 충입니다. 계획이 바뀌고 부딪치기 쉬우니 큰일은 미루고 이동할 때 조심하세요.' },
        work: { vn: 'Hoãn ký kết, khai trương, đầu tư lớn nếu được. Hợp dọn dẹp, kết thúc việc cũ.', en: 'Put off signing, launching or large investments if you can. Good for clearing out and ending old matters.', kr: '계약, 개업, 큰 투자는 가능하면 미루세요. 정리하고 묵은 일을 끝내기에는 좋습니다.' },
        love: { vn: 'Chuyện nhỏ dễ thành to. Tạm lùi một bước, mai nói tiếp.', en: 'Small things grow big. Step back and continue tomorrow.', kr: '작은 일이 커지기 쉽습니다. 한발 물러나 내일 이야기하세요.' },
    },
};

export const HEALTH_TEXT: L = {
    vn: 'Theo ngũ hành, hành cần bồi bổ của bạn ứng với {body}. Hôm nay nên {act}. Đây là quan niệm truyền thống, không thay cho lời khuyên y tế.',
    en: 'In five-element terms, the element you need most relates to the {body}. Today, favour {act}. This is a traditional association, not medical advice.',
    kr: '오행으로 보면 보충이 필요한 기운은 {body}와 이어집니다. 오늘은 {act}가 좋습니다. 전통적인 관념이며 의학적 조언을 대신하지 않습니다.',
};

// Topic of the question -> the ten-god group that speaks to it.
export function topicGroup(topic: string, gender: 'male' | 'female'): TenGodGroup {
    switch (topic) {
        case 'love': return gender === 'male' ? 'wealth' : 'officer';
        case 'career': return 'officer';
        case 'exam': return 'resource';
        case 'relation': return 'companion';
        case 'health': return 'output';
        default: return 'wealth';
    }
}

export const TOPIC_LEVEL_TEXT: Record<'high' | 'mid' | 'low', L> = {
    high: {
        vn: 'Trong lá số, {group} chiếm {pct}%, khá đậm. Lĩnh vực này luôn hiện diện trong đời bạn: nhiều cơ hội, nhưng cũng dễ thành gánh nặng nếu ôm hết. Chọn lọc và chia việc là chìa khóa.',
        en: '{group} makes up {pct}% of your chart, which is a lot. This area is always present in your life: many openings, yet it turns into a burden if you take all of it on. Choosing and delegating is the key.',
        kr: '사주에서 {group} 비중이 {pct}%로 꽤 큽니다. 이 영역은 삶에 늘 따라다니며 기회가 많지만, 다 끌어안으면 짐이 됩니다. 고르고 나누는 것이 핵심입니다.',
    },
    mid: {
        vn: 'Trong lá số, {group} chiếm {pct}%, ở mức vừa phải. Lĩnh vực này tiến đều theo công sức, ít biến động lớn. Vận tốt đến khi đại vận hoặc lưu niên mang thêm hành này.',
        en: '{group} makes up {pct}% of your chart, a moderate share. This area moves steadily with effort and few big swings. It lifts when a luck cycle or year brings more of this element.',
        kr: '사주에서 {group} 비중이 {pct}%로 적당합니다. 이 영역은 노력한 만큼 꾸준히 가고 큰 기복이 적습니다. 대운이나 세운에서 이 기운이 더해질 때 좋아집니다.',
    },
    low: {
        vn: 'Trong lá số, {group} chỉ chiếm {pct}%, khá mỏng. Lĩnh vực này không tự đến mà cần bạn chủ động tạo dựng. Khi đại vận hoặc lưu niên mang hành này tới, hãy tận dụng.',
        en: '{group} makes up only {pct}% of your chart. This area does not arrive by itself; you have to build it on purpose. Use the years when a luck cycle or year brings this element.',
        kr: '사주에서 {group} 비중이 {pct}%로 작습니다. 이 영역은 저절로 오지 않고 스스로 만들어 가야 합니다. 대운이나 세운에서 이 기운이 올 때를 잘 쓰세요.',
    },
};

export const LABELS: Record<Lang, Record<string, string>> = {
    vn: {
        overview: 'Tổng quan lá số', structure: 'Ngũ hành và thân vượng nhược', topic: 'Luận theo câu hỏi', timing: 'Vận hiện tại', advice: 'Dụng thần và lời khuyên',
        dayMaster: 'Nhật chủ', lunarBirth: 'Âm lịch', useful: 'Dụng thần', helper: 'Hỷ thần', color: 'Màu hợp', direction: 'Hướng hợp', numbers: 'Số Hà Đồ',
        luckCycle: 'Đại vận', thisYear: 'Lưu niên', startsAt: 'khởi vận lúc', ageUnit: 'tuổi', unknownHour: 'Không rõ giờ sinh nên chỉ luận ba trụ; kết quả về giờ và con cái kém chắc chắn hơn.',
        boundary: 'Bạn sinh sát thời điểm chuyển tiết khí. Nếu giờ sinh lệch vài chục phút, trụ tháng có thể khác.', notYet: 'chưa vào đại vận đầu tiên',
        disclaimer: 'Luận giải dựa trên lý thuyết Tử Bình truyền thống, chỉ để tham khảo và giải trí. Kết quả xổ số là ngẫu nhiên, không phương pháp nào làm tăng xác suất trúng.',
        leap: 'nhuận',
    },
    en: {
        overview: 'Chart overview', structure: 'Five elements and day-master strength', topic: 'Your question', timing: 'Current timing', advice: 'Useful element and advice',
        dayMaster: 'Day master', lunarBirth: 'Lunar date', useful: 'Useful element', helper: 'Helper element', color: 'Colour', direction: 'Direction', numbers: 'He Tu numbers',
        luckCycle: 'Luck cycle', thisYear: 'This year', startsAt: 'cycles start at age', ageUnit: '', unknownHour: 'Birth hour unknown, so only three pillars are read; statements about the hour pillar and children are less certain.',
        boundary: 'You were born right at a solar-term boundary. If the birth time is off by some minutes, the month pillar may differ.', notYet: 'first luck cycle not started yet',
        disclaimer: 'This reading follows traditional Four Pillars theory and is for reference and entertainment. Lottery draws are random; no method improves the odds.',
        leap: 'leap',
    },
    kr: {
        overview: '사주 총평', structure: '오행과 신강·신약', topic: '질문에 대한 풀이', timing: '현재 운의 흐름', advice: '용신과 조언',
        dayMaster: '일간', lunarBirth: '음력', useful: '용신', helper: '희신', color: '맞는 색', direction: '맞는 방향', numbers: '하도 수',
        luckCycle: '대운', thisYear: '세운(올해)', startsAt: '대운 시작', ageUnit: '세', unknownHour: '태어난 시간을 몰라 세 기둥만 풀이했습니다. 시주와 자식에 관한 내용은 확실성이 낮습니다.',
        boundary: '절기가 바뀌는 시각 가까이에 태어났습니다. 출생 시각이 수십 분만 달라도 월주가 달라질 수 있습니다.', notYet: '아직 첫 대운 전',
        disclaimer: '전통 자평 명리 이론에 따른 풀이이며 참고와 재미를 위한 것입니다. 복권 추첨은 무작위이며 어떤 방법도 당첨 확률을 높이지 못합니다.',
        leap: '윤',
    },
};
