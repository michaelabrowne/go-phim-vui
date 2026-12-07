// All words, lessons and spoken instructions for Gõ Phím Vui.
// After changing any text in SAY or in lesson tips, run: node typing/tools/make_voices.mjs
const TYPING = (() => {
  // Spoken instructions (Vietnamese voice). Keys are used by the code; values are spoken and shown.
  const SAY = {
    welcome: 'Chào mừng bạn đến với Gõ Phím Vui! Hãy chọn một trò chơi để bắt đầu.',
    lessons: 'Chọn một bài học. Mỗi bài có vài dòng chữ để gõ.',
    setup: 'Hãy chọn máy tính và bàn phím của bạn, rồi gõ thử ở ô bên dưới.',
    setupOk: 'Tuyệt vời! Bàn phím tiếng Việt đã sẵn sàng.',
    setupRaw: 'Hình như bàn phím tiếng Việt chưa bật. Hãy làm theo hướng dẫn, hoặc dùng bộ gõ của trò chơi.',
    setupEnglishOn: 'Đây là bàn phím tiếng Anh. Muốn gõ dấu, hãy bật bàn phím tiếng Việt.',
    switchVi: 'Bây giờ hãy chuyển sang bàn phím tiếng Việt.',
    switchEn: 'Bây giờ hãy chuyển sang bàn phím tiếng Anh.',
    viOnInEnglish: 'Bàn phím tiếng Việt đang bật. Hãy tắt nó để gõ tiếng Anh.',
    backspace: 'Có chữ sai rồi. Hãy nhấn phím xoá lùi để sửa nhé.',
    line1: 'Giỏi lắm!',
    line2: 'Tuyệt vời!',
    line3: 'Rất tốt, tiếp tục nào!',
    line4: 'Hay quá!',
    stars3: 'Xuất sắc! Bạn được ba ngôi sao!',
    stars2: 'Giỏi lắm! Bạn được hai ngôi sao.',
    stars1: 'Bạn làm xong rồi! Hãy thử lại để được thêm sao nhé.',
    balloons: 'Gõ chữ trên quả bóng để làm nổ bóng. Đừng để bóng bay mất nhé!',
    balloonsOver: 'Hết lượt rồi! Bạn chơi giỏi lắm.',
    speed: 'Gõ thật nhanh và đúng trong một phút. Gõ xong mỗi từ, nhấn phím cách.',
    speedDone: 'Hết giờ! Hãy xem kết quả của bạn.',
    paused: 'Tạm dừng. Nhấn tiếp tục khi bạn sẵn sàng.',
    posture: 'Ngồi thẳng lưng, đặt hai ngón trỏ lên phím F và phím J.',
  };

  const SECTIONS = [
    { id: 'keys', title: 'Làm quen bàn phím', en: 'Keyboard basics', icon: '⌨️' },
    { id: 'en', title: 'Tiếng Anh', en: 'English', icon: '🇬🇧' },
    { id: 'vi', title: 'Tiếng Việt', en: 'Vietnamese', icon: '🇻🇳' },
  ];

  // lang: 'en' or 'vi'. A line may be {t, lang} to override.
  const LESSONS = [
    { id: 'k1', sec: 'keys', lang: 'en', title: 'Phím F và J', en: 'Home keys F and J',
      tip: 'Đặt ngón trỏ trái lên phím F và ngón trỏ phải lên phím J. Hai phím này có gờ nhỏ để bạn tìm bằng tay.',
      lines: ['fff jjj fff jjj', 'fj fj jf jf fj', 'jjf ffj fjf jfj'] },
    { id: 'k2', sec: 'keys', lang: 'en', title: 'Hàng phím giữa', en: 'The home row',
      tip: 'Tám ngón tay nằm trên hàng giữa: A, S, D, F và J, K, L. Ngón cái nhấn phím cách.',
      lines: ['asdf jkl asdf jkl', 'sad lad fall ask', 'a lad asks dad', 'all fall; ask a lad'] },
    { id: 'k3', sec: 'keys', lang: 'en', title: 'Phím G và H', en: 'G and H',
      tip: 'Ngón trỏ trái nhấn phím G, ngón trỏ phải nhấn phím H. Gõ xong thì đưa ngón tay về chỗ cũ.',
      lines: ['fgf jhj fgf jhj', 'had has gas half', 'glad dad has a hall', 'a flag; a hash; a gash'] },
    { id: 'k4', sec: 'keys', lang: 'en', title: 'Hàng phím trên', en: 'The top row',
      tip: 'Đưa ngón tay lên hàng trên rồi quay về hàng giữa. Mỗi ngón tay có phím riêng của nó.',
      lines: ['qwer uiop qwer uiop', 'we are out to play', 'your tree is tall', 'write a poem for her'] },
    { id: 'k5', sec: 'keys', lang: 'en', title: 'Hàng phím dưới', en: 'The bottom row',
      tip: 'Bây giờ đưa ngón tay xuống hàng dưới: Z, X, C, V, B, N, M.',
      lines: ['zxcv bnm zxcv bnm', 'a cab can move', 'mix a box of buns', 'zebras can be calm'] },
    { id: 'k6', sec: 'keys', lang: 'en', title: 'Chữ hoa và dấu câu', en: 'Capitals and punctuation',
      tip: 'Muốn viết chữ hoa, giữ phím Shift bằng ngón út của tay bên kia rồi nhấn chữ.',
      lines: ['Tom and Mia.', 'Hello, Sam!', 'Is it fun? Yes!', 'My name is Lan.'] },

    { id: 'e1', sec: 'en', lang: 'en', title: 'Từ ngắn', en: 'Short words',
      tip: 'Gõ các từ tiếng Anh ngắn. Nhớ chuyển sang bàn phím tiếng Anh trước nhé.',
      lines: ['cat dog sun hat', 'red bus big cup', 'a fox in a box', 'the hen is on the bed'] },
    { id: 'e2', sec: 'en', lang: 'en', title: 'Con vật và màu sắc', en: 'Animals and colours',
      tip: 'Gõ tên các con vật và màu sắc bằng tiếng Anh.',
      lines: ['a green frog', 'a pink pig and a grey cat', 'the brown bear sleeps', 'blue birds sing in the tree'] },
    { id: 'e3', sec: 'en', lang: 'en', title: 'Câu ngắn', en: 'Short sentences',
      tip: 'Câu tiếng Anh bắt đầu bằng chữ hoa và kết thúc bằng dấu chấm.',
      lines: ['I like to read books.', 'We play in the park.', 'The sun is hot today.', 'My cat is very soft.'] },
    { id: 'e4', sec: 'en', lang: 'en', title: 'Dấu nháy và chữ có dấu', en: 'Apostrophes and accents',
      tip: 'Tiếng Anh cũng có dấu nháy và vài chữ có dấu, như chữ café. Xem hướng dẫn ở dưới để biết cách gõ.',
      accents: true,
      lines: ["I'm happy and it's sunny.", "Don't forget your hat!", 'We ate cake at the café.', 'Zoë has a piñata.'] },

    { id: 'v1', sec: 'vi', lang: 'vi', title: 'Chữ có mũ, có móc', en: 'â ă ê ô ơ ư đ',
      tip: 'Tiếng Việt có bảy chữ đặc biệt: â, ă, ê, ô, ơ, ư và đ. Hãy xem các phím cần gõ ở dưới.',
      lines: ['â ă ê ô ơ ư đ', 'ăn cơm', 'cô ơi đi đâu', 'con dơi bay', 'thơ hay'] },
    { id: 'v2', sec: 'vi', lang: 'vi', title: 'Dấu sắc và dấu huyền', en: 'Acute and grave tones',
      tip: 'Dấu sắc và dấu huyền. Gõ chữ trước, rồi gõ phím dấu ở cuối từ.',
      lines: ['cá bà gà mèo', 'lá cây xanh', 'bé ăn chè', 'bà về nhà'] },
    { id: 'v3', sec: 'vi', lang: 'vi', title: 'Dấu hỏi và dấu ngã', en: 'Hook and tilde tones',
      tip: 'Dấu hỏi và dấu ngã. Hai dấu này dễ nhầm, hãy nghe kỹ nhé.',
      lines: ['củ cải, cửa sổ', 'mũ đỏ, ly sữa', 'bé vẽ cái mũ', 'ngã ba, nhỏ xíu'] },
    { id: 'v4', sec: 'vi', lang: 'vi', title: 'Dấu nặng', en: 'The dot-below tone',
      tip: 'Dấu nặng nằm ở dưới chữ, như trong chữ mẹ và chữ học.',
      lines: ['mẹ học', 'bạn tập đọc', 'mẹ nấu cơm', 'một hai ba bốn'] },
    { id: 'v5', sec: 'vi', lang: 'vi', title: 'Từ ngữ hằng ngày', en: 'Everyday words',
      tip: 'Gõ những từ quen thuộc hằng ngày. Có từ có cả mũ và dấu.',
      lines: ['con mèo, con chó', 'quả táo, quả chuối', 'trường học', 'người bạn tốt', 'bông hoa hướng dương'] },
    { id: 'v6', sec: 'vi', lang: 'vi', title: 'Câu ngắn', en: 'Short sentences',
      tip: 'Câu tiếng Việt cũng bắt đầu bằng chữ hoa và kết thúc bằng dấu chấm.',
      lines: ['Em đi học.', 'Mẹ nấu cơm rất ngon.', 'Hôm nay trời nắng đẹp.', 'Bố đọc truyện cho em nghe.'] },
    { id: 'v7', sec: 'vi', lang: 'vi', title: 'Tục ngữ', en: 'Proverbs',
      tip: 'Gõ những câu tục ngữ Việt Nam. Ông bà ta dạy những điều hay qua các câu này.',
      lines: ['Có công mài sắt, có ngày nên kim.', 'Uống nước nhớ nguồn.', 'Ăn quả nhớ kẻ trồng cây.', 'Học thầy không tày học bạn.'] },
    { id: 'v8', sec: 'vi', lang: 'vi', title: 'Song ngữ', en: 'Both languages',
      tip: 'Bài này có cả tiếng Việt và tiếng Anh. Mỗi lần đổi ngôn ngữ, hãy đổi bàn phím.',
      lines: [{ t: 'Con mèo ngủ.', lang: 'vi' }, { t: 'The cat sleeps.', lang: 'en' },
        { t: 'Trời mưa to.', lang: 'vi' }, { t: 'It is raining.', lang: 'en' }] },
  ];

  const BALLOON_WORDS = {
    en: {
      easy: 'cat dog sun hat red bus pen cup egg fox bee owl pig hen box bed map jam leg sky ant cow yes run sit hop big top fun zip'.split(' '),
      mid: 'apple house green happy tiger zebra pizza water smile train cloud lemon mouse plant robot dance juice river grape bread chair sheep'.split(' '),
      hard: 'elephant rainbow butterfly dinosaur birthday sandwich umbrella penguin computer football kangaroo strawberry'.split(' '),
    },
    vi: {
      easy: 'mẹ bố bà ông cá gà mèo chó nhà cây hoa sữa xe bé mưa nắng cơm trà đi ăn ngủ vui đỏ tay mắt mũi tai'.split(' '),
      mid: 'trường quả bánh trăng sách bút ghế bàn cửa nước chuối dưa táo kẹo đường rừng biển thuyền ngựa chuột gấu khỉ voi thỏ vịt ếch'.split(' '),
      hard: ['cầu vồng', 'máy bay', 'bạn bè', 'dưa hấu', 'sinh nhật', 'khủng long', 'bươm bướm', 'con nhện', 'hướng dương', 'trường học', 'kem dâu', 'mặt trời'],
    },
  };

  // Common words for the one-minute speed test.
  const SPEED_WORDS = {
    vi: [...new Set(('và của là có không người trong một cho được với các những này đã khi đến như năm thì nhiều cũng để ra lại sẽ nói đi về làm theo hay nhà ngày học trên vào nhưng mới biết đó ' +
      'em anh chị mẹ bố bạn cô thầy trường lớp sách vở bút bàn ghế cửa nước cơm ăn uống ngủ chơi vui buồn đẹp xinh to nhỏ cao thấp nhanh chậm trời mây mưa nắng gió hoa lá cây quả cá gà chó mèo chim ' +
      'voi khỉ gấu thỏ ngựa xe đường phố biển sông núi rừng màu đỏ xanh vàng trắng đen tím hồng sáng tối sớm muộn hôm nay mai qua tuần tháng tay chân mắt mũi miệng tai tóc đầu bụng áo quần mũ giày ' +
      'bánh kẹo sữa trà cam chuối táo dưa xoài nho thích yêu thương giúp đỡ cảm ơn xin lỗi chào đọc viết vẽ hát múa chạy nhảy bơi bóng gia đình ông bà cháu con trai gái bé lớn cũ tốt ngoan giỏi chăm').split(' '))],
    en: [...new Set(('the and you that was for are with his they at be this have from one had word but not what all were we when your can said there use each which she do how their if will up ' +
      'other about out many then them these so some her would make like him into time has look two more write go see number no way could people my than first water been call who now find long down ' +
      'day did get come made may part play fun cat dog sun run jump book home school friend happy little big red blue green tree bird fish milk cake ball game song read open help') .split(' '))],
  };

  return { SAY, SECTIONS, LESSONS, BALLOON_WORDS, SPEED_WORDS };
})();
if (typeof module !== 'undefined') module.exports = TYPING;
