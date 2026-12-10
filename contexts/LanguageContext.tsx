
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';

export type Language = 'vn' | 'en' | 'kr';

const MASTER_TRANSLATIONS = {
    vn: {
        nav: { 
            home: "Trang Chủ", 
            fortune: "Tử Vi", 
            dream: "Giải Mộng", 
            menu: "MENU", 
            aipick: "Chọn Số"
        },
        header: {
            homeTitle: "VinaLuck",
            homeSub: "Vận may hôm nay",
            fortuneTitle: "Chọn Con Giáp", 
            fortuneSub: "Xem tử vi hàng ngày",
            dreamTitle: "Giải Mã Giấc Mơ",
            dreamSub: "Điềm báo từ giấc mộng",
            menuTitle: "Menu", 
            menuSub: "Tiện ích mở rộng"
        },
        home: {
            jackpot: {
                label: "Jackpot", // Exception: English
                open: "Mở thưởng",
                timeLeft: "Thời gian còn lại",
                current: "Jackpot Hiện Tại",
                loading: "Đang tải...",
                drawing: "ĐANG QUAY..."
            },
            slider: {
                today: "Hôm nay",
                yesterday: "Hôm qua",
                first: "Giải Nhất",
                second: "Giải Nhì"
            },
            form: {
                title: "Bát Tự & Giải Mã Vận Mệnh",
                namePlaceholder: "Nhập tên của bạn...",
                male: "Nam",
                female: "Nữ",
                dob: "Ngày sinh",
                tob: "Giờ sinh",
                unknownTime: "Chưa biết",
                analyze: "Phân Tích Vận Mệnh",
                privacy: "Ngày sinh chỉ dùng để lập lá số và không được lưu lại. Tên của bạn không rời khỏi thiết bị.",
                topics: {
                    money: "Tài lộc",
                    love: "Tình duyên",
                    career: "Sự nghiệp",
                    health: "Sức khỏe",
                    exam: "Thi cử"
                }
            },
            dream: {
                title: "Hôm nay bạn mơ gì?",
                placeholder: "Mô tả chi tiết giấc mơ...",
                action: "Giải mã"
            },
            luck: {
                title: "Vận Mệnh Hôm Nay",
                save: "Lưu",
                select: "Chọn con giáp...",
                selectYear: "Chọn năm sinh...",
                luckyItem: "Vật Phẩm May Mắn",
                luckyColor: "Màu: ĐỎ"
            },
            market: {
                gold: "Vàng SJC",
                sell: "Bán",
                buy: "Mua",
                rate: "Tỷ giá VCB"
            },
            indexes: {
                vnIndex: "VN-Index",
                hnxIndex: "HNX-Index"
            },
            simulationHistory: "Bộ Số Đã Lưu",
            saved: "kết quả đã lưu",
            featuredPartner: "Đối Tác Nổi Bật",
            partnerDesc: "Nền tảng K-Beauty cao cấp.\nKhám phá vẻ đẹp ngay hôm nay.",
            visitStore: "Ghé Thăm",
            recentTickets: "Bộ số đã lưu gần đây",
            viewAll: "Xem tất cả",
            noTickets: "Chưa có bộ số nào được lưu.",
            trySim: "Chọn số nhanh"
        },
        menu: {
            history: "Bộ Số Đã Lưu",
            terms: "Điều Khoản Sử Dụng",
            version: "Phiên bản",
            noHistory: "Chưa có bộ số nào được lưu.",
            deleteAll: "Xóa tất cả bộ số đã lưu"
        },
        fortune: {
            selectTitle: "Chọn Con Giáp Của Bạn",
            selectDesc: "Chọn biểu tượng con giáp để xem dự báo chi tiết hôm nay.",
            modalTitle: "Tử Vi Hàng Ngày",
            deepTitle: "Phân Tích Chuyên Sâu",
            preciseDesc: "Được tính toán chính xác",
            bornIn: "Sinh năm",
            yearLabel: "Năm",
            change: "Thay đổi",
            luckyNum: "Con Số May Mắn",
            luckyTime: "Giờ Hoàng Đạo",
            luckyColor: "Màu Sắc May Mắn",
            findItem: "Tìm Vật Phẩm May Mắn?",
            findItemSub: "Phân tích sâu để tìm món đồ hộ mệnh",
            analyzeNow: "Phân Tích Ngay",
            analyzing: "Đang phân tích...",
            reveal: "Khám Phá Định Mệnh",
            buyItems: "Mua đồ màu {color}",
            // NEW KEYS
            ctaTitle: "Phân Tích Vận Mệnh Chuyên Sâu",
            ctaSub: "Nhập ngày giờ sinh để nhận kết quả chính xác hơn",
            sheetBtn: "Phân Tích Chi Tiết",
            coreAdvice: "Lời Khuyên Cốt Lõi",
            interpretedByAi: "Luận giải bởi AI"
        },
        zodiac: {
            rat: "Tý", ox: "Sửu", tiger: "Dần", cat: "Mão", dragon: "Thìn", snake: "Tỵ",
            horse: "Ngọ", goat: "Mùi", monkey: "Thân", rooster: "Dậu", dog: "Tuất", pig: "Hợi"
        },
        dream: {
            heroTitle: "Giải Mã Giấc Mơ",
            heroDesc: "Khám phá ý nghĩa ẩn giấu đằng sau những giấc mộng.",
            searchPlaceholder: "Bạn đã mơ thấy gì? (VD: Rắn, Lửa...)",
            popularTags: "Tìm kiếm phổ biến",
            modalTitle: "Giải Mã Giấc Mơ",
            detailSub: "Chi tiết giải mã",
            goodOmen: "Điềm Lành",
            badOmen: "Điềm Xấu",
            direction: "Phương hướng",
            bestTime: "Giờ tốt",
            advice: "Lời khuyên hôm nay",
            boostLuck: "Tăng vận may với màu sắc hôm nay",
            action: "Giải mã"
        },
        common: { back: "Quay lại", close: "Đóng", emotion: "Cảm xúc trong giấc mơ", langKr: "Tiếng Hàn", langVn: "Tiếng Việt", langEn: "Tiếng Anh" },
        emotions: { fear: "Sợ hãi", joy: "Vui vẻ", anxiety: "Lo lắng", neutral: "Bình thường", confused: "Kỳ lạ" },
        toast: { saved: "Đã lưu bộ số.", cleared: "Đã xóa các bộ số đã lưu." },
        aiPick: {
            title: "Chọn Số Nhanh",
            subtitle: "Chọn loại vé để nhận một bộ số ngẫu nhiên.",
            select_game: "LOẠI VÉ",
            mega: "Mega 6/45",
            power: "Power 6/55",
            lotto: "Lotto 5/35",
            spinning: "Đang chọn số...",
            result: "Bộ số ngẫu nhiên",
            retry: "Chọn lại",
            save: "Lưu bộ số",
            disclaimer: "Số được chọn ngẫu nhiên, không làm tăng khả năng trúng thưởng. Chơi có trách nhiệm, đủ 18 tuổi."
        }
    },
    en: {
        nav: { 
            home: "Home", 
            fortune: "Fortune", 
            dream: "Dream", 
            menu: "MENU", // Exception: English
            aipick: "Quick Pick"
        },
        header: {
            homeTitle: "VinaLuck", 
            homeSub: "Today's Fortune",
            fortuneTitle: "Zodiac Selector", 
            fortuneSub: "Check Daily Luck",
            dreamTitle: "Dream Interpreter", 
            dreamSub: "What your dream may mean",
            menuTitle: "Menu", 
            menuSub: "Extras & Info"
        },
        home: {
            jackpot: {
                label: "Jackpot", // Exception: English
                open: "Open",
                timeLeft: "Time Left",
                current: "Current Jackpot",
                loading: "Loading...",
                drawing: "DRAWING..."
            },
            slider: {
                today: "Today",
                yesterday: "Yesterday",
                first: "First Prize",
                second: "Second Prize"
            },
            form: {
                title: "Birth Chart & Fate Analysis",
                namePlaceholder: "Enter your name...",
                male: "Male",
                female: "Female",
                dob: "Birth Date",
                tob: "Birth Time",
                unknownTime: "Unknown",
                analyze: "Analyze Fate",
                privacy: "Your birth date is used only to cast the chart and is not stored. Your name never leaves this device.",
                topics: {
                    money: "Money",
                    love: "Love",
                    career: "Career",
                    health: "Health",
                    exam: "Exam"
                }
            },
            dream: {
                title: "What did you dream?",
                placeholder: "Describe your dream in detail...",
                action: "Decode"
            },
            luck: {
                title: "Check Today's Luck",
                save: "Save",
                select: "Select Zodiac...",
                selectYear: "Select Birth Year...",
                luckyItem: "Today's Lucky Item",
                luckyColor: "Color: RED"
            },
            market: {
                gold: "SJC Gold",
                sell: "Sell",
                buy: "Buy",
                rate: "VCB Rate"
            },
            indexes: {
                vnIndex: "VN-Index",
                hnxIndex: "HNX-Index"
            },
            simulationHistory: "Saved Picks",
            saved: "saved results",
            featuredPartner: "Featured Partner",
            partnerDesc: "Premium K-Beauty Platform.\nDiscover your glow today.",
            visitStore: "Visit Store",
            recentTickets: "Recently saved picks",
            viewAll: "View All",
            noTickets: "No picks saved yet.",
            trySim: "Try a quick pick"
        },
        menu: {
            history: "Saved Picks",
            terms: "Terms of Service",
            version: "Version",
            noHistory: "No saved picks.",
            deleteAll: "Delete all saved picks"
        },
        fortune: {
            selectTitle: "Choose your Zodiac",
            selectDesc: "Select your animal sign to reveal today's detailed forecast.",
            modalTitle: "Daily Fortune",
            deepTitle: "Deep Analysis",
            preciseDesc: "Precisely Calculated",
            bornIn: "Born in",
            yearLabel: "Year",
            change: "Change",
            luckyNum: "Lucky Number",
            luckyTime: "Lucky Time",
            luckyColor: "Lucky Color",
            findItem: "Find Lucky Item?",
            findItemSub: "Deep analysis to find your charm",
            analyzeNow: "Analyze Now",
            analyzing: "Analyzing...",
            reveal: "Reveal Destiny",
            buyItems: "Buy {color} Items",
            // NEW KEYS
            ctaTitle: "Deep Personal Fortune Analysis",
            ctaSub: "Enter birth details for higher accuracy",
            sheetBtn: "Deep Analysis",
            coreAdvice: "Core Advice",
            interpretedByAi: "Interpreted by AI"
        },
        zodiac: {
            rat: "Rat", ox: "Ox", tiger: "Tiger", cat: "Cat", dragon: "Dragon", snake: "Snake",
            horse: "Horse", goat: "Goat", monkey: "Monkey", rooster: "Rooster", dog: "Dog", pig: "Pig"
        },
        dream: {
            heroTitle: "Dream Interpreter",
            heroDesc: "Unlock the hidden meanings behind your dreams.",
            searchPlaceholder: "What did you dream about?",
            popularTags: "Popular Searches",
            modalTitle: "Dream Decode",
            detailSub: "Interpretation Detail",
            goodOmen: "Good Omen",
            badOmen: "Bad Omen",
            direction: "Direction",
            bestTime: "Best Time",
            advice: "Advice for today",
            boostLuck: "Boost your luck with today's color",
            action: "Decode"
        },
        common: { back: "Back", close: "Close", emotion: "Feeling in the dream", langKr: "Korean", langVn: "Vietnamese", langEn: "English" },
        emotions: { fear: "Afraid", joy: "Happy", anxiety: "Worried", neutral: "Neutral", confused: "Strange" },
        toast: { saved: "Pick saved.", cleared: "Saved picks cleared." },
        aiPick: {
            title: "Quick Pick",
            subtitle: "Choose a game to get a random set of numbers.",
            select_game: "GAME",
            mega: "Mega 6/45",
            power: "Power 6/55",
            lotto: "Lotto 5/35",
            spinning: "Picking numbers...",
            result: "Random pick",
            retry: "Pick again",
            save: "Save pick",
            disclaimer: "These numbers are random and do not improve your odds of winning. Play responsibly, 18+."
        }
    },
    kr: {
        nav: { 
            home: "홈", 
            fortune: "운세", 
            dream: "해몽", 
            menu: "MENU", // Exception: English
            aipick: "빠른 선택"
        },
        header: {
            homeTitle: "VinaLuck", 
            homeSub: "오늘의 운세",
            fortuneTitle: "띠 선택", 
            fortuneSub: "일일 운세 확인",
            dreamTitle: "꿈 해몽", 
            dreamSub: "악몽과 길몽 해석",
            menuTitle: "메뉴", 
            menuSub: "기타 정보"
        },
        home: {
            jackpot: {
                label: "Jackpot", // Exception: English
                open: "진행 중",
                timeLeft: "남은 시간",
                current: "현재 잭팟 금액",
                loading: "로딩 중...",
                drawing: "추첨 중..."
            },
            slider: {
                today: "오늘",
                yesterday: "어제",
                first: "1등",
                second: "2등"
            },
            form: {
                title: "사주 & 운명 분석",
                namePlaceholder: "이름을 입력하세요...",
                male: "남성",
                female: "여성",
                dob: "생년월일",
                tob: "태어난 시간",
                unknownTime: "모름",
                analyze: "운세 분석",
                privacy: "생년월일은 사주 계산에만 쓰이며 저장되지 않습니다. 이름은 기기 밖으로 나가지 않습니다.",
                topics: {
                    money: "재물",
                    love: "연애",
                    career: "직업",
                    health: "건강",
                    exam: "시험"
                }
            },
            dream: {
                title: "오늘 어떤 꿈을 꾸셨나요?",
                placeholder: "예: 뱀, 불, 이빨 빠짐...",
                action: "해몽"
            },
            luck: {
                title: "오늘의 운세 확인",
                save: "저장",
                select: "띠를 선택하세요...",
                selectYear: "출생 연도 선택...",
                luckyItem: "오늘의 행운 아이템",
                luckyColor: "색상: 빨강"
            },
            market: {
                gold: "SJC 금",
                sell: "매도",
                buy: "매수",
                rate: "VCB 환율"
            },
            indexes: {
                vnIndex: "VN-Index",
                hnxIndex: "HNX-Index"
            },
            simulationHistory: "저장한 번호",
            saved: "저장됨",
            featuredPartner: "추천 파트너",
            partnerDesc: "프리미엄 K-뷰티 플랫폼.\n당신의 빛나는 아름다움을 찾아보세요.",
            visitStore: "스토어 방문",
            recentTickets: "최근 저장한 번호",
            viewAll: "모두 보기",
            noTickets: "저장한 번호가 없습니다.",
            trySim: "빠른 선택 해보기"
        },
        menu: {
            history: "저장한 번호",
            terms: "이용 약관",
            version: "버전",
            noHistory: "저장한 번호가 없습니다.",
            deleteAll: "저장한 번호 모두 삭제"
        },
        fortune: {
            selectTitle: "당신의 띠를 선택하세요",
            selectDesc: "오늘의 상세한 운세를 확인하려면 띠를 선택하세요.",
            modalTitle: "일일 운세",
            deepTitle: "정밀 분석",
            preciseDesc: "정밀하게 계산됨",
            bornIn: "출생 연도",
            yearLabel: "연도",
            change: "변경",
            luckyNum: "행운의 번호",
            luckyTime: "행운의 시간",
            luckyColor: "행운의 색상",
            findItem: "행운의 아이템 찾기",
            findItemSub: "수호 아이템을 찾기 위한 정밀 분석",
            analyzeNow: "지금 분석하기",
            analyzing: "분석 중...",
            reveal: "운명 확인하기",
            buyItems: "{color} 아이템 쇼핑",
            // NEW KEYS
            ctaTitle: "나만을 위한 정밀 사주 분석",
            ctaSub: "생년월일시를 입력하고 더 정확한 결과를 확인하세요",
            sheetBtn: "정밀 분석",
            coreAdvice: "핵심 조언",
            interpretedByAi: "운세 분석"
        },
        zodiac: {
            rat: "쥐", ox: "소", tiger: "호랑이", cat: "고양이", dragon: "용", snake: "뱀",
            horse: "말", goat: "양", monkey: "원숭이", rooster: "닭", dog: "개", pig: "돼지"
        },
        dream: {
            heroTitle: "꿈 해몽가",
            heroDesc: "꿈 뒤에 숨겨진 의미를 풀어보세요.",
            searchPlaceholder: "어떤 꿈을 꾸셨나요?",
            popularTags: "인기 검색어",
            modalTitle: "꿈 해몽 결과",
            detailSub: "상세 해석",
            goodOmen: "길몽",
            badOmen: "흉몽",
            direction: "행운의 방향",
            bestTime: "최적의 시간",
            advice: "오늘의 조언",
            boostLuck: "오늘의 행운 색상으로 운을 높이세요",
            action: "해몽하기"
        },
        common: { back: "뒤로", close: "닫기", emotion: "꿈에서 느낀 기분", langKr: "한국어", langVn: "베트남어", langEn: "영어" },
        emotions: { fear: "무서움", joy: "기쁨", anxiety: "걱정", neutral: "보통", confused: "이상함" },
        toast: { saved: "번호를 저장했습니다.", cleared: "저장한 번호를 모두 지웠습니다." },
        aiPick: {
            title: "빠른 번호 선택",
            subtitle: "복권 종류를 고르면 무작위 번호를 뽑아 드립니다.",
            select_game: "복권 종류",
            mega: "메가 6/45",
            power: "파워 6/55",
            lotto: "로또 5/35",
            spinning: "번호 뽑는 중...",
            result: "무작위 번호",
            retry: "다시 뽑기",
            save: "번호 저장",
            disclaimer: "무작위로 뽑은 번호이며 당첨 확률을 높이지 않습니다. 만 18세 이상, 책임 있게 즐기세요."
        }
    }
};

export type GlobalTranslation = typeof MASTER_TRANSLATIONS['vn'];

// A key missing from any language fails the build here instead of rendering blank.
const _complete: Record<Language, GlobalTranslation> = MASTER_TRANSLATIONS;
void _complete;

const STORAGE_KEY = 'vina_lang';
const HTML_LANG: Record<Language, string> = { vn: 'vi', en: 'en', kr: 'ko' };

const readStoredLanguage = (): Language => {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'vn' || saved === 'en' || saved === 'kr') return saved;
    } catch { /* storage unavailable */ }
    return 'vn';
};

interface LanguageContextType {
    language: Language;
    setLanguage: (lang: Language) => void;
    t: GlobalTranslation;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [language, setLanguage] = useState<Language>(readStoredLanguage);

    useEffect(() => {
        document.documentElement.lang = HTML_LANG[language];
        try { localStorage.setItem(STORAGE_KEY, language); } catch { /* storage unavailable */ }
    }, [language]);

    return (
        <LanguageContext.Provider value={{ language, setLanguage, t: MASTER_TRANSLATIONS[language] }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = () => {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within a LanguageProvider");
    }
    return context;
};
