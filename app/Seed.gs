// Practice rows [game, prompt, answer, sample1, sample2, note] for all 15 supported languages.
// menuSetup puts Practice_ko and Practice_en into sheet tabs (preserving custom teacher edits); the other 13 languages
// are served directly from SEED_ in memory so spreadsheets never bloat to 15 tabs.
// A: answer closed|open, note says why. B: answer is the broken rule 1-4, note names the words that show it.
// C: a statement and two questions it could become. D: a question, the target kind and two rewrites of that kind.
var SEED_ = {
  "ko": [
    [
      "A",
      "우리 학교 도서관은 토요일에도 문을 여나요?",
      "closed",
      "",
      "",
      "예나 아니요로 답할 수 있습니다."
    ],
    [
      "A",
      "거미의 다리는 몇 개일까?",
      "closed",
      "",
      "",
      "숫자 하나로 답할 수 있습니다."
    ],
    [
      "A",
      "무지개의 가장 바깥쪽 띠는 어떤 색인가요?",
      "closed",
      "",
      "",
      "색 이름 하나로 답할 수 있습니다."
    ],
    [
      "A",
      "올림픽은 몇 년마다 열리나요?",
      "closed",
      "",
      "",
      "숫자 하나로 답할 수 있습니다."
    ],
    [
      "A",
      "다음 학교 축제는 언제 시작하나요?",
      "closed",
      "",
      "",
      "날짜 하나로 답할 수 있습니다."
    ],
    [
      "A",
      "우리 동네에서 가장 가까운 소방서는 어디에 있나요?",
      "closed",
      "",
      "",
      "장소 하나로 답할 수 있습니다."
    ],
    [
      "A",
      "빛은 소리보다 빠르게 움직일까?",
      "closed",
      "",
      "",
      "예나 아니요로 답할 수 있습니다."
    ],
    [
      "A",
      "태양계에서 가장 큰 행성의 이름은 무엇인가요?",
      "closed",
      "",
      "",
      "행성 이름 한 낱말로 답할 수 있습니다."
    ],
    [
      "A",
      "이번 주 체육 시간에는 축구와 배구 가운데 어떤 운동을 하나요?",
      "closed",
      "",
      "",
      "주어진 두 운동 가운데 하나를 고르면 답이 됩니다."
    ],
    [
      "A",
      "땅 위에서 가장 빨리 달리는 동물은 어떤 동물인가요?",
      "closed",
      "",
      "",
      "동물 이름 하나로 답할 수 있습니다."
    ],
    [
      "A",
      "숲이 사라지면 그곳에 살던 동물들에게 어떤 일이 생길까요?",
      "open",
      "",
      "",
      "생길 수 있는 여러 가지 일을 설명해야 답할 수 있습니다."
    ],
    [
      "A",
      "학교 급식에서 남는 음식을 줄이려면 무엇을 할 수 있을까?",
      "open",
      "",
      "",
      "할 수 있는 일이 여러 가지라서 답이 하나로 정해지지 않습니다."
    ],
    [
      "A",
      "스마트폰이 친구 사이에 주는 좋은 점과 나쁜 점은 무엇일까요?",
      "open",
      "",
      "",
      "좋은 점과 나쁜 점을 여러 가지 들어 설명해야 답할 수 있습니다."
    ],
    [
      "A",
      "하루 동안 전기가 끊긴다면 우리 생활에서 무엇이 달라질까?",
      "open",
      "",
      "",
      "달라지는 여러 가지를 설명해야 답할 수 있습니다."
    ],
    [
      "A",
      "운동 경기에 심판이 없다면 경기는 어떻게 달라질까요?",
      "open",
      "",
      "",
      "경기가 달라지는 모습을 설명해야 답할 수 있습니다."
    ],
    [
      "A",
      "오래된 건물을 고쳐 쓰는 것과 새로 짓는 것은 각각 어떤 점이 좋을까?",
      "open",
      "",
      "",
      "두 방법의 좋은 점을 각각 설명해야 답할 수 있습니다."
    ],
    [
      "A",
      "철새는 먼 곳까지 어떻게 길을 잃지 않고 날아갈까?",
      "open",
      "",
      "",
      "길을 찾는 방법을 설명해야 답할 수 있습니다."
    ],
    [
      "A",
      "이웃끼리 서로 돕는 동네가 되려면 무엇이 필요할까요?",
      "open",
      "",
      "",
      "필요한 것이 여러 가지일 수 있어 답이 하나로 정해지지 않습니다."
    ],
    [
      "A",
      "박물관은 앞으로 어떤 모습으로 바뀔까요?",
      "open",
      "",
      "",
      "앞으로의 모습을 여러 가지로 떠올려 설명해야 답할 수 있습니다."
    ],
    [
      "A",
      "사람은 왜 잠을 자야 할까요?",
      "open",
      "",
      "",
      "까닭을 설명해야 답할 수 있습니다."
    ],
    [
      "B",
      "모둠이 질문 세 개를 적었습니다. 도윤이 \"이만하면 됐어.\"라고 하자 모두 펜을 내려놓았습니다.",
      "1",
      "",
      "",
      "\"이만하면 됐어.\"라는 말에 질문 세 개로 끝낸 데서 드러납니다."
    ],
    [
      "B",
      "수아에게 질문이 여러 개 떠올랐습니다. 수아는 그 가운데 하나만 말하고 나머지는 말하지 않았습니다.",
      "1",
      "",
      "",
      "떠오른 질문 가운데 하나만 말하고 나머지를 말하지 않은 데서 드러납니다."
    ],
    [
      "B",
      "질문 만들기 시간이 3분 남았습니다. 모둠은 질문 다섯 개를 적고 \"다 했다.\"며 활동을 끝냈습니다.",
      "1",
      "",
      "",
      "시간이 남았는데 \"다 했다.\"며 질문 다섯 개로 끝낸 데서 드러납니다."
    ],
    [
      "B",
      "민준이 \"새는 왜 줄지어 날까?\"라고 물었습니다. 서연이 바로 \"바람을 덜 맞으려고 그래.\"라고 대답했습니다.",
      "2",
      "",
      "",
      "서연이 질문에 바로 대답한 데서 드러납니다."
    ],
    [
      "B",
      "예린이 질문 하나를 말했습니다. 현우가 \"그건 너무 쉬운 질문이야.\"라고 말했습니다.",
      "2",
      "",
      "",
      "\"너무 쉬운 질문이야.\"라고 질문을 평가한 데서 드러납니다."
    ],
    [
      "B",
      "\"비는 어디에서 올까?\"라는 질문이 나왔습니다. 모둠은 구름이 생기는 까닭을 두고 한참 토론했습니다.",
      "2",
      "",
      "",
      "질문을 두고 한참 토론한 데서 드러납니다."
    ],
    [
      "B",
      "도윤이 \"식물도 음악을 들으면 더 잘 자랄까?\"라고 물었습니다. 기록하는 친구는 \"식물과 음악?\"이라고만 적었습니다.",
      "3",
      "",
      "",
      "말한 질문을 \"식물과 음악?\"으로 줄여 적은 데서 드러납니다."
    ],
    [
      "B",
      "지우가 \"공룡은 뭘 먹고 살았을까?\"라고 물었습니다. 기록하는 서연은 \"공룡의 먹이는 무엇이었을까?\"로 고쳐 적었습니다.",
      "3",
      "",
      "",
      "말한 질문을 다른 말로 고쳐 적은 데서 드러납니다."
    ],
    [
      "B",
      "현우가 \"바다 밑은 아주 어두울 거야.\"라고 말했습니다. 기록하는 친구는 그 말을 그대로 적었습니다.",
      "4",
      "",
      "",
      "\"어두울 거야.\"라는 서술문을 질문으로 바꾸지 않고 적은 데서 드러납니다."
    ],
    [
      "B",
      "은서가 \"로봇이 사람의 일을 대신하게 된다.\"라고 말했습니다. 모둠은 그 문장을 그대로 적고 다음으로 넘어갔습니다.",
      "4",
      "",
      "",
      "\"대신하게 된다.\"라는 서술문이 질문으로 바뀌지 않은 채 남은 데서 드러납니다."
    ],
    [
      "C",
      "우리 동네 공원에는 밤에도 불이 켜져 있다.",
      "",
      "우리 동네 공원은 밤새 불이 켜져 있을까?",
      "공원에 밤에도 불을 켜 두는 까닭은 무엇일까?",
      ""
    ],
    [
      "C",
      "꿀벌의 수가 해마다 줄고 있다.",
      "",
      "우리 동네에서도 꿀벌이 줄었을까?",
      "꿀벌이 줄어들면 우리 밥상은 어떻게 달라질까?",
      ""
    ],
    [
      "C",
      "이 교실은 오후가 되면 무척 덥다.",
      "",
      "이 교실은 오후에 몇 도까지 올라갈까?",
      "오후의 교실을 시원하게 만들 방법에는 무엇이 있을까?",
      ""
    ],
    [
      "C",
      "옛날 사람들은 별을 보고 길을 찾았다.",
      "",
      "옛날 사람들은 어느 별을 보고 북쪽을 찾았을까?",
      "별만 보고 길을 찾으려면 무엇을 알아야 했을까?",
      ""
    ],
    [
      "C",
      "요즘은 손으로 편지를 쓰는 사람이 줄었다.",
      "",
      "올해 손편지를 받은 사람은 우리 반에 몇 명일까?",
      "손으로 쓴 편지는 문자 메시지와 무엇이 다를까?",
      ""
    ],
    [
      "C",
      "많은 사람이 종이책 대신 화면으로 글을 읽는다.",
      "",
      "화면으로 글을 읽는 사람이 종이책을 읽는 사람보다 많을까?",
      "화면으로 읽을 때와 종이로 읽을 때 기억에 남는 것은 어떻게 다를까?",
      ""
    ],
    [
      "C",
      "그 화가는 같은 다리를 서른 번 넘게 그렸다.",
      "",
      "그 화가는 그 다리를 모두 몇 번 그렸을까?",
      "한 화가가 같은 다리를 거듭 그린 까닭은 무엇일까?",
      ""
    ],
    [
      "C",
      "학교 앞 횡단보도에는 신호등이 없다.",
      "",
      "학교 앞 횡단보도에 신호등을 세울 계획이 있을까?",
      "신호등이 없는 횡단보도를 더 안전하게 만들려면 무엇이 필요할까?",
      ""
    ],
    [
      "C",
      "로봇 청소기는 방의 모양을 기억한다.",
      "",
      "로봇 청소기는 가구를 옮겨도 방 모양을 다시 알아낼까?",
      "로봇 청소기는 방의 모양을 어떤 방법으로 알아낼까?",
      ""
    ],
    [
      "C",
      "우리 반은 물건을 바꿔 쓰는 장터를 열기로 했다.",
      "",
      "장터는 언제 열릴까?",
      "물건을 바꿔 쓰면 우리 반에 어떤 좋은 점이 생길까?",
      ""
    ],
    [
      "D",
      "고양이는 하루에 열 시간 넘게 잘까?",
      "open",
      "고양이는 왜 그렇게 오래 잘까?",
      "오래 자는 것은 고양이의 몸에 어떤 도움이 될까?",
      ""
    ],
    [
      "D",
      "우리 학교에는 운동장이 하나뿐인가요?",
      "open",
      "운동장이 하나뿐이면 쉬는 시간은 어떻게 달라질까요?",
      "학교에 운동장이 하나 더 있다면 무엇을 해 볼 수 있을까요?",
      ""
    ],
    [
      "D",
      "지구에서 가장 높은 산은 에베레스트산일까?",
      "open",
      "사람들은 왜 아주 높은 산에 오르려고 할까?",
      "높은 산 꼭대기의 날씨는 산 아래와 어떻게 다를까?",
      ""
    ],
    [
      "D",
      "이 영화는 두 시간이 넘을까?",
      "open",
      "긴 영화를 끝까지 보게 만드는 것은 무엇일까?",
      "영화의 길이는 이야기를 전하는 방식에 어떤 영향을 줄까?",
      ""
    ],
    [
      "D",
      "전기 자동차는 휘발유를 쓰나요?",
      "open",
      "전기 자동차가 늘어나면 거리는 어떻게 달라질까요?",
      "사람들은 전기 자동차를 고를 때 무엇을 따져 볼까요?",
      ""
    ],
    [
      "D",
      "사람들은 왜 여행을 떠날까?",
      "closed",
      "우리 반에서 올해 여행을 다녀온 사람은 몇 명일까?",
      "사람들은 여름에 여행을 가장 많이 떠날까?",
      ""
    ],
    [
      "D",
      "나무는 도시의 공기를 어떻게 바꿀까?",
      "closed",
      "나무가 많은 공원의 공기는 큰길의 공기보다 깨끗할까?",
      "나무도 밤에 숨을 쉴까?",
      ""
    ],
    [
      "D",
      "좋은 팀워크는 경기 결과에 어떤 영향을 줄까요?",
      "closed",
      "지난 경기에서 우리 팀이 이겼나요?",
      "우리 팀은 경기 전에 함께 연습했나요?",
      ""
    ],
    [
      "D",
      "비가 많이 오면 강가 마을에는 무엇이 달라질까?",
      "closed",
      "어제 우리 지역에 내린 비는 몇 밀리미터였을까?",
      "이 강물이 둑을 넘은 적이 있을까?",
      ""
    ],
    [
      "D",
      "인터넷이 없던 때에는 사람들이 소식을 어떻게 전했을까?",
      "closed",
      "인터넷이 없던 때에도 신문이 있었을까?",
      "인터넷이 생기기 전에도 전화가 있었을까?",
      ""
    ]
  ],
  "en": [
    [
      "A",
      "How old is the oldest tree in the town park?",
      "closed",
      "",
      "",
      "It can be answered with one number."
    ],
    [
      "A",
      "Can an ostrich fly?",
      "closed",
      "",
      "",
      "It can be answered with yes or no."
    ],
    [
      "A",
      "Who designed the new sign at the school gate?",
      "closed",
      "",
      "",
      "It can be answered with one name."
    ],
    [
      "A",
      "When does the art show at the town hall open?",
      "closed",
      "",
      "",
      "It can be answered with one date."
    ],
    [
      "A",
      "Where do sea turtles lay their eggs?",
      "closed",
      "",
      "",
      "It can be answered with one short fact."
    ],
    [
      "A",
      "Does ice float on water?",
      "closed",
      "",
      "",
      "It can be answered with yes or no."
    ],
    [
      "A",
      "What is the name of the largest ocean on Earth?",
      "closed",
      "",
      "",
      "It can be answered with one name."
    ],
    [
      "A",
      "Will the class trip go by train or by bus?",
      "closed",
      "",
      "",
      "It can be answered by choosing one of the two options given."
    ],
    [
      "A",
      "In what year did people first land on the Moon?",
      "closed",
      "",
      "",
      "It can be answered with one year."
    ],
    [
      "A",
      "Can this calculator work without batteries?",
      "closed",
      "",
      "",
      "It can be answered with yes or no."
    ],
    [
      "A",
      "What might change in a town if its only cinema closed?",
      "open",
      "",
      "",
      "The answer needs a description of several possible changes."
    ],
    [
      "A",
      "What could a class do to make new students feel welcome?",
      "open",
      "",
      "",
      "There are many possible answers, not one fact."
    ],
    [
      "A",
      "In what ways do video calls differ from talking face to face?",
      "open",
      "",
      "",
      "The answer needs an explanation of several differences."
    ],
    [
      "A",
      "Why do some songs get stuck in our heads?",
      "open",
      "",
      "",
      "The answer needs an explanation of a reason."
    ],
    [
      "A",
      "What helps a team stay calm when it is losing a match?",
      "open",
      "",
      "",
      "There are many possible answers, and each needs some explanation."
    ],
    [
      "A",
      "What are some ways to reuse glass jars at home?",
      "open",
      "",
      "",
      "There are many possible answers, not one fact."
    ],
    [
      "A",
      "What is it like to live where it stays dark for most of the winter?",
      "open",
      "",
      "",
      "The answer needs a description of many parts of daily life."
    ],
    [
      "A",
      "What happens at a school that uses no bells?",
      "open",
      "",
      "",
      "The answer needs a description of many possible changes."
    ],
    [
      "A",
      "What can a painting tell us about the time when it was made?",
      "open",
      "",
      "",
      "There are many possible answers, and each needs some explanation."
    ],
    [
      "A",
      "What problems could a city face if no waste were collected for a month?",
      "open",
      "",
      "",
      "The answer needs an explanation of several possible problems."
    ],
    [
      "B",
      "The group had four questions after one minute. Ben said, \"That is plenty,\" and everyone stopped writing.",
      "1",
      "",
      "",
      "The words \"That is plenty\" and \"everyone stopped writing\" show it."
    ],
    [
      "B",
      "Zoe thought of several questions. She shared only one and kept the rest to herself.",
      "1",
      "",
      "",
      "The words \"shared only one and kept the rest to herself\" show it."
    ],
    [
      "B",
      "Omar asked, \"Why is the sky blue?\" Nina answered at once and explained it for two minutes.",
      "2",
      "",
      "",
      "The words \"answered at once and explained it\" show it."
    ],
    [
      "B",
      "Ella asked a question about volcanoes. Leo said, \"That one is not very interesting.\"",
      "2",
      "",
      "",
      "The words \"not very interesting\" show that Leo judged the question."
    ],
    [
      "B",
      "Ravi asked, \"Can fish feel pain?\" The group stopped and argued about it until the timer went off.",
      "2",
      "",
      "",
      "The words \"stopped and argued about it\" show it."
    ],
    [
      "B",
      "Lily asked, \"What do bees do in winter?\" The note-taker wrote down \"Bees in winter?\"",
      "3",
      "",
      "",
      "The note-taker wrote \"Bees in winter?\" instead of the question that Lily asked."
    ],
    [
      "B",
      "Sam asked, \"How come tall towers do not fall over?\" The note-taker wrote it as \"What keeps tall towers stable?\"",
      "3",
      "",
      "",
      "The note-taker wrote a different question from the one that Sam asked."
    ],
    [
      "B",
      "Maya asked, \"Do plants sleep at night?\" To save space, the note-taker wrote \"Plants sleep?\"",
      "3",
      "",
      "",
      "The words \"to save space\" and the shorter \"Plants sleep?\" show it."
    ],
    [
      "B",
      "Grace said, \"Deserts are cold at night.\" The note-taker wrote it down just as she said it.",
      "4",
      "",
      "",
      "The statement \"Deserts are cold at night.\" was not changed into a question."
    ],
    [
      "B",
      "Jack said, \"Old coins are worth a lot of money.\" The group added it to the list as it was and kept going.",
      "4",
      "",
      "",
      "The statement \"Old coins are worth a lot of money.\" was not changed into a question."
    ],
    [
      "C",
      "Our town's river floods almost every spring.",
      "",
      "Did the river flood last spring?",
      "What could the town do to protect homes from the floods?",
      ""
    ],
    [
      "C",
      "Some birds can copy the sound of a car alarm.",
      "",
      "Can parrots copy the sound of a car alarm?",
      "Why would a bird copy a sound that it hears in a city?",
      ""
    ],
    [
      "C",
      "The school bus is often late on rainy days.",
      "",
      "Was the school bus late this morning?",
      "What makes buses run late when it rains?",
      ""
    ],
    [
      "C",
      "The museum found a painting hidden under another painting.",
      "",
      "How old is the hidden painting?",
      "How might someone discover a painting under another one?",
      ""
    ],
    [
      "C",
      "Many people listen to music while they study.",
      "",
      "Do most students in our class listen to music while they study?",
      "What effect could music have on how well we remember things?",
      ""
    ],
    [
      "C",
      "The town library now lends tools as well as books.",
      "",
      "Can people borrow a ladder from the town library?",
      "What other things could a library lend to people?",
      ""
    ],
    [
      "C",
      "Some trains can run without a driver.",
      "",
      "Do any trains in our country run without a driver?",
      "What would people need to feel safe on a train with no driver?",
      ""
    ],
    [
      "C",
      "Snow can make the night look brighter.",
      "",
      "Did it snow in our town last winter?",
      "Why does snow make the night look brighter?",
      ""
    ],
    [
      "C",
      "Our street has no place to leave bikes.",
      "",
      "Is there a bike rack anywhere on our street?",
      "What could the town do so that people have a safe place to leave their bikes?",
      ""
    ],
    [
      "C",
      "Honey can stay good to eat for many years.",
      "",
      "Can honey go bad?",
      "What makes honey last so long?",
      ""
    ],
    [
      "D",
      "Do penguins live at the North Pole?",
      "open",
      "How are some penguins suited to life in very cold places?",
      "What would happen to penguins if their home became warmer?",
      ""
    ],
    [
      "D",
      "Is the school play on Friday evening?",
      "open",
      "What goes into getting a school play ready?",
      "Why do schools put on plays for families?",
      ""
    ],
    [
      "D",
      "Do you ride a bicycle to school?",
      "open",
      "Why do some students ride to school and others do not?",
      "What would make riding a bicycle to school safer?",
      ""
    ],
    [
      "D",
      "Did people use paper money a thousand years ago?",
      "open",
      "Why did people start to use paper money instead of coins?",
      "How might money change in the next fifty years?",
      ""
    ],
    [
      "D",
      "Is chess played on a board with 64 squares?",
      "open",
      "What skills can a person build by playing chess?",
      "Why has chess stayed popular for such a long time?",
      ""
    ],
    [
      "D",
      "Why do people keep pets?",
      "closed",
      "Which pet do more families on our street keep, cats or dogs?",
      "Does a pet fish need food every day?",
      ""
    ],
    [
      "D",
      "How do volcanoes form?",
      "closed",
      "Is there a volcano in our country?",
      "Are any volcanoes still active today?",
      ""
    ],
    [
      "D",
      "What makes a good team captain?",
      "closed",
      "Who is the captain of our class team this year?",
      "Does the captain choose who plays in each game?",
      ""
    ],
    [
      "D",
      "What could make our playground more fun?",
      "closed",
      "Does our playground have a climbing frame?",
      "How many benches are in our playground?",
      ""
    ],
    [
      "D",
      "In what ways has photography changed since it was invented?",
      "closed",
      "In what year was the first photograph taken?",
      "Were the first photographs black and white?",
      ""
    ]
  ],
  "ja": [
    [
      "A",
      "学校の図書室は土曜日も開いていますか？",
      "closed",
      "",
      "",
      "はい・いいえで答えられます。"
    ],
    [
      "A",
      "クモの足は何本ありますか？",
      "closed",
      "",
      "",
      "数字1つで答えられます。"
    ],
    [
      "A",
      "虹の一番外側の帯は何色ですか？",
      "closed",
      "",
      "",
      "色の名前1つで答えられます。"
    ],
    [
      "A",
      "オリンピックは何年ごとに開かれますか？",
      "closed",
      "",
      "",
      "数字1つで答えられます。"
    ],
    [
      "A",
      "次の文化祭はいつ始まりますか？",
      "closed",
      "",
      "",
      "日付1つで答えられます。"
    ],
    [
      "A",
      "この町で一番近い消防署はどこにありますか？",
      "closed",
      "",
      "",
      "場所1つで答えられます。"
    ],
    [
      "A",
      "光は音より速く進みますか？",
      "closed",
      "",
      "",
      "はい・いいえで答えられます。"
    ],
    [
      "A",
      "太陽系で一番大きい惑星の名前は何ですか？",
      "closed",
      "",
      "",
      "惑星の名前1語で答えられます。"
    ],
    [
      "A",
      "今週の体育はサッカーとバレーボールのどちらですか？",
      "closed",
      "",
      "",
      "示された2つから1つ選べば答えになります。"
    ],
    [
      "A",
      "陸上で一番速く走る動物は何ですか？",
      "closed",
      "",
      "",
      "動物の名前1つで答えられます。"
    ],
    [
      "A",
      "森がなくなると、そこに住んでいた動物にどんなことが起きるでしょうか？",
      "open",
      "",
      "",
      "起こり得る複数の変化を説明する必要があります。"
    ],
    [
      "A",
      "給食の食べ残しを減らすにはどんな工夫ができるでしょうか？",
      "open",
      "",
      "",
      "方法がいくつもあり、1つの答えに決まりません。"
    ],
    [
      "A",
      "スマートフォンは友達同士の関係にどんな良い点と課題がありますか？",
      "open",
      "",
      "",
      "良い点と課題を複数挙げて説明する必要があります。"
    ],
    [
      "A",
      "1日中停電したら、私たちの暮らしはどう変わるでしょうか？",
      "open",
      "",
      "",
      "暮らしのさまざまな変化を説明する必要があります。"
    ],
    [
      "A",
      "スポーツの試合に審判がいなければ、試合はどう変わるでしょうか？",
      "open",
      "",
      "",
      "試合の変化の様子を説明する必要があります。"
    ],
    [
      "A",
      "古い建物を直して使うことと新築することの良さはそれぞれ何ですか？",
      "open",
      "",
      "",
      "2つの方法の良さをそれぞれ説明する必要があります。"
    ],
    [
      "A",
      "渡り鳥は遠い場所までどうやって迷わず飛んでいくのでしょうか？",
      "open",
      "",
      "",
      "道を見つける仕組みを説明する必要があります。"
    ],
    [
      "A",
      "近所同士で助け合える町にするには何が必要でしょうか？",
      "open",
      "",
      "",
      "必要なことが複数あり、答えが1つに定まりません。"
    ],
    [
      "A",
      "これからの博物館はどのような姿に変わっていくでしょうか？",
      "open",
      "",
      "",
      "将来の姿を複数思い描いて説明する必要があります。"
    ],
    [
      "A",
      "人はなぜ眠る必要があるのでしょうか？",
      "open",
      "",
      "",
      "理由を説明する必要があります。"
    ],
    [
      "B",
      "グループが質問を3つ書きました。ハルトが「もう十分だよ」と言うと全員ペンを置きました。",
      "1",
      "",
      "",
      "「もう十分だよ」と言って3つで止めた点に表れています。"
    ],
    [
      "B",
      "ユイはいくつも質問を思いつきましたが、1つだけ言って残りは言いませんでした。",
      "1",
      "",
      "",
      "思いついたうち1つしか出さなかった点に表れています。"
    ],
    [
      "B",
      "残り時間が3分ありましたが、5つ書いたところで「終わり」と活動を止めました。",
      "1",
      "",
      "",
      "時間が残っているのに5つで止めた点に表れています。"
    ],
    [
      "B",
      "レンが「鳥はなぜ列を作って飛ぶの？」と尋ねると、アオイがすぐ理由を説明しました。",
      "2",
      "",
      "",
      "質問にすぐ答えて説明した点に表れています。"
    ],
    [
      "B",
      "サクラが質問を出すと、ソウタが「それは簡単すぎるよ」と言いました。",
      "2",
      "",
      "",
      "「簡単すぎる」と質問を評価した点に表れています。"
    ],
    [
      "B",
      "「雨はどこから来るの？」という質問が出て、雲のでき方をしばらく話し合いました。",
      "2",
      "",
      "",
      "質問について立ち止まって話し合った点に表れています。"
    ],
    [
      "B",
      "ハルトが「植物も音楽でよく育つの？」と尋ねましたが、記録係は「植物と音楽？」とだけ書きました。",
      "3",
      "",
      "",
      "言われた質問を短く省略して書いた点に表れています。"
    ],
    [
      "B",
      "ミオが「恐竜は何を食べていたの？」と聞くと、記録係は「恐竜の食事とは？」と書き換えました。",
      "3",
      "",
      "",
      "言われた言葉を別の表現に変えて書いた点に表れています。"
    ],
    [
      "B",
      "コウキが「海の底はとても暗いはずだ。」と言い、記録係はそのまま書きました。",
      "4",
      "",
      "",
      "平叙文を質問文に変えずに書いた点に表れています。"
    ],
    [
      "B",
      "ヒナが「ロボットが人の仕事を代わりにする。」と言い、グループはそのまま次へ進みました。",
      "4",
      "",
      "",
      "平叙文を質問に変えず残した点に表れています。"
    ],
    [
      "C",
      "近所の公園には夜も明かりがついている。",
      "",
      "この公園は一晩中明かりがついていますか？",
      "夜も公園の明かりをつけておく理由は何ですか？",
      ""
    ],
    [
      "C",
      "ミツバチの数が毎年減っている。",
      "",
      "私たちの町でもミツバチは減っていますか？",
      "ミツバチが減ると食卓はどう変わりますか？",
      ""
    ],
    [
      "C",
      "この教室は午後になるととても暑くなる。",
      "",
      "午後になると教室は何度まで上がりますか？",
      "午後の教室を涼しくするにはどんな方法がありますか？",
      ""
    ],
    [
      "C",
      "昔の人は星を見て方角を知った。",
      "",
      "昔の人はどの星を見て北を見つけましたか？",
      "星だけで道を知るにはどんな知識が必要でしたか？",
      ""
    ],
    [
      "C",
      "手書きの手紙を書く人が減っている。",
      "",
      "今年手書きの手紙をもらった人はクラスに何人いますか？",
      "手書きの手紙はメッセージアプリと何が違いますか？",
      ""
    ],
    [
      "C",
      "紙の本のかわりに画面で読む人が多い。",
      "",
      "画面で読む人は紙の本を読む人より多いですか？",
      "紙と画面では記憶への残り方にどんな違いがありますか？",
      ""
    ],
    [
      "C",
      "その画家は同じ橋を30回以上描いた。",
      "",
      "その画家はその橋を全部で何回描きましたか？",
      "同じ橋を何度も描き続けた理由は何でしょうか？",
      ""
    ],
    [
      "C",
      "学校前の横断歩道には信号機がない。",
      "",
      "学校前の横断歩道に信号機を設置する予定はありますか？",
      "信号のない横断歩道をより安全にするには何が必要ですか？",
      ""
    ],
    [
      "C",
      "ロボット掃除機は部屋の形を覚える。",
      "",
      "家具を動かしても部屋の形を覚え直しますか？",
      "ロボット掃除機はどのように部屋の形を調べるのですか？",
      ""
    ],
    [
      "C",
      "クラスで持ち物を交換する会を開くことにした。",
      "",
      "交換会はいつ開かれますか？",
      "持ち物を交換するとクラスにどんな良いことがありますか？",
      ""
    ],
    [
      "D",
      "ネコは1日に10時間以上寝ますか？",
      "open",
      "ネコはなぜそんなに長く寝るのでしょうか？",
      "長い睡眠はネコの体にどんな役目を果たしますか？",
      ""
    ],
    [
      "D",
      "この学校には校庭が1つだけですか？",
      "open",
      "校庭が1つだけだと休み時間の過ごし方はどう変わりますか？",
      "校庭がもう1つあればどんな活動ができますか？",
      ""
    ],
    [
      "D",
      "地球で一番高い山はエベレストですか？",
      "open",
      "人はなぜ非常に高い山に登ろうとするのでしょうか？",
      "高い山の頂上とふもとでは天気がどう違いますか？",
      ""
    ],
    [
      "D",
      "この映画は2時間以上ありますか？",
      "open",
      "長い映画を最後まで見たくさせる要素は何ですか？",
      "映画の長さは物語の伝え方にどんな影響を与えますか？",
      ""
    ],
    [
      "D",
      "電気自動車はガソリンを使いますか？",
      "open",
      "電気自動車が増えると街はどのように変わるでしょうか？",
      "電気自動車を選ぶとき人はどんな点を比べますか？",
      ""
    ],
    [
      "D",
      "人はなぜ旅に出るのでしょうか？",
      "closed",
      "クラスで今年旅行に行った人は何人ですか？",
      "旅行が一番多い季節は夏ですか？",
      ""
    ],
    [
      "D",
      "木々は都市の空気をどう変えるのでしょうか？",
      "closed",
      "木の多い公園は大通りより空気がきれいですか？",
      "木も夜に呼吸しますか？",
      ""
    ],
    [
      "D",
      "良いチームワークは試合結果にどう影響しますか？",
      "closed",
      "前回の試合で私たちのチームは勝ちましたか？",
      "試合の前に全員で練習しましたか？",
      ""
    ],
    [
      "D",
      "大雨が降ると川沿いの町では何が起きますか？",
      "closed",
      "昨日この地域に降った雨は何ミリでしたか？",
      "この川の水が堤防を越えたことはありますか？",
      ""
    ],
    [
      "D",
      "インターネットがなかった時代、人はどう知らせを伝えましたか？",
      "closed",
      "インターネットがない時代にも新聞はありましたか？",
      "インターネットができる前から電話はありましたか？",
      ""
    ]
  ],
  "zh-CN": [
    [
      "A",
      "学校图书馆周六也开放吗？",
      "closed",
      "",
      "",
      "可以用“是”或“否”直接回答。"
    ],
    [
      "A",
      "蜘蛛有多少条腿？",
      "closed",
      "",
      "",
      "用一个数字就能回答。"
    ],
    [
      "A",
      "彩虹最外层是什么颜色？",
      "closed",
      "",
      "",
      "用一个颜色名称就能回答。"
    ],
    [
      "A",
      "奥运会每隔几年举办一次？",
      "closed",
      "",
      "",
      "用一个数字就能回答。"
    ],
    [
      "A",
      "下一次校园艺术节什么时候开始？",
      "closed",
      "",
      "",
      "用一个日期就能回答。"
    ],
    [
      "A",
      "离我们社区最近的消防站在哪里？",
      "closed",
      "",
      "",
      "用一个地点就能回答。"
    ],
    [
      "A",
      "光比声音传播得更快吗？",
      "closed",
      "",
      "",
      "可以用“是”或“否”回答。"
    ],
    [
      "A",
      "太阳系中最大的行星叫什么名字？",
      "closed",
      "",
      "",
      "用一个名称就能回答。"
    ],
    [
      "A",
      "这周体育课踢足球还是打排球？",
      "closed",
      "",
      "",
      "在给定的两个选项中二选一即可回答。"
    ],
    [
      "A",
      "陆地上跑得最快的动物是什么？",
      "closed",
      "",
      "",
      "用一个动物名称就能回答。"
    ],
    [
      "A",
      "如果森林消失，栖息在那里的动物会发生什么变化？",
      "open",
      "",
      "",
      "需要解释可能出现的多种影响。"
    ],
    [
      "A",
      "怎样才能减少学校食堂的剩菜剩饭？",
      "open",
      "",
      "",
      "方法有很多，没有唯一答案。"
    ],
    [
      "A",
      "智能手机对朋友相处有哪些好处和坏处？",
      "open",
      "",
      "",
      "需要分别说明多种好处与坏处。"
    ],
    [
      "A",
      "如果停电一整天，我们的生活会有哪些变化？",
      "open",
      "",
      "",
      "需要描述生活中的多方面变化。"
    ],
    [
      "A",
      "如果体育比赛没有裁判，比赛会变成什么样？",
      "open",
      "",
      "",
      "需要说明比赛会如何改变。"
    ],
    [
      "A",
      "修缮老建筑和新建大楼各有什么优点？",
      "open",
      "",
      "",
      "需要分别阐述两种方式的优点。"
    ],
    [
      "A",
      "候鸟长途迁徙时是怎样不迷路的？",
      "open",
      "",
      "",
      "需要解释它们辨别方向的方法。"
    ],
    [
      "A",
      "要让邻里之间更互助，社区需要什么？",
      "open",
      "",
      "",
      "可能有多种因素，没有单一答案。"
    ],
    [
      "A",
      "未来的博物馆可能会变成什么样子？",
      "open",
      "",
      "",
      "需要设想并说明多种可能的变化。"
    ],
    [
      "A",
      "人类为什么必须睡觉？",
      "open",
      "",
      "",
      "需要解释其中的原因。"
    ],
    [
      "B",
      "小组写了三个问题后，小明说“这些够了”，大家就放下了笔。",
      "1",
      "",
      "",
      "“这些够了”并停止提问说明没有尽量多提问题。"
    ],
    [
      "B",
      "小红脑海里浮现了好几个问题，但她只说出一个，其余没说。",
      "1",
      "",
      "",
      "只说出其中一个问题而保留了其余问题。"
    ],
    [
      "B",
      "距离结束还有三分钟，小组写了五个问题就说“完成了”并停下来。",
      "1",
      "",
      "",
      "时间未到就以五个问题结束了提问。"
    ],
    [
      "B",
      "小刚问：“大雁为什么排成队飞？”小美立刻回答并解释了原因。",
      "2",
      "",
      "",
      "立刻回答问题违反了不停下来回答的规则。"
    ],
    [
      "B",
      "小丽提出一个问题后，小强说：“这个问题太简单了。”",
      "2",
      "",
      "",
      "“太简单了”是对问题的评价。"
    ],
    [
      "B",
      "有人问“雨是从哪来的？”，小组围绕云的形成讨论了很久。",
      "2",
      "",
      "",
      "停下来讨论问题违反了规则2。"
    ],
    [
      "B",
      "小明问：“植物听音乐会长得更好吗？”记录员只写了“植物与音乐？”。",
      "3",
      "",
      "",
      "记录员把原话缩略改写，没有按原话记录。"
    ],
    [
      "B",
      "小华问：“恐龙吃什么长大？”记录员改写成“恐龙的饮食结构是什么？”。",
      "3",
      "",
      "",
      "记录员换了措辞，没有按原话记录。"
    ],
    [
      "B",
      "小强说：“海底一定非常漆黑。”记录员直接照抄下来。",
      "4",
      "",
      "",
      "陈述句没有被改写成疑问句。"
    ],
    [
      "B",
      "小芳说：“机器人会替代部分工作。”小组直接写下便继续了。",
      "4",
      "",
      "",
      "陈述句原样保留，未改成问句。"
    ],
    [
      "C",
      "社区公园晚上一直开着灯。",
      "",
      "社区公园整晚都开着灯吗？",
      "公园晚上一直开灯的原因是什么？",
      ""
    ],
    [
      "C",
      "蜜蜂的数量每年都在减少。",
      "",
      "我们附近蜜蜂也减少了吗？",
      "如果蜜蜂减少，我们的食物会受到什么影响？",
      ""
    ],
    [
      "C",
      "这间教室一到下午就非常热。",
      "",
      "这间教室下午最高会升到几度？",
      "有什么办法能让下午的教室更凉爽？",
      ""
    ],
    [
      "C",
      "古人依靠星星辨认方向。",
      "",
      "古人看哪颗星来找到北方？",
      "只看星星认路需要掌握哪些知识？",
      ""
    ],
    [
      "C",
      "如今手写信件的人越来越少了。",
      "",
      "班里今年收到过手写信的有几个人？",
      "手写信和手机消息有什么不同？",
      ""
    ],
    [
      "C",
      "许多人用电子屏幕代替纸质书阅读。",
      "",
      "用屏幕阅读的人比读纸质书的人多吗？",
      "屏幕阅读和纸质阅读在记忆效果上有什么差异？",
      ""
    ],
    [
      "C",
      "那位画家把同一座桥画了三十多次。",
      "",
      "那位画家一共画了多少次这座桥？",
      "画家为什么反复描绘同一座桥？",
      ""
    ],
    [
      "C",
      "校门口的人行横道没有红绿灯。",
      "",
      "这里有计划安装红绿灯吗？",
      "怎样让没有红绿灯的人行横道更安全？",
      ""
    ],
    [
      "C",
      "扫地机器人能够记住房间形状。",
      "",
      "移动家具后机器人还能重新识别房间吗？",
      "扫地机器人是如何识别房间轮廓的？",
      ""
    ],
    [
      "C",
      "我们班决定举办一次物品交换市集。",
      "",
      "交换市集什么时候举行？",
      "举办物品交换市集会给班级带来哪些好处？",
      ""
    ],
    [
      "D",
      "猫每天会睡超过十个小时吗？",
      "open",
      "猫为什么每天需要睡这么久？",
      "长时间睡眠对猫的身体有什么帮助？",
      ""
    ],
    [
      "D",
      "我们学校只有一个操场吗？",
      "open",
      "只有一个操场会让课间活动发生什么变化？",
      "如果学校再多一个操场，可以开展哪些活动？",
      ""
    ],
    [
      "D",
      "地球上最高的山是珠穆朗玛峰吗？",
      "open",
      "为什么人们渴望攀登极高的山峰？",
      "高山山顶和山脚的天气有哪些不同？",
      ""
    ],
    [
      "D",
      "这部电影超过两个小时吗？",
      "open",
      "是什么让观众愿意把长电影看完？",
      "电影时长如何影响讲故事的方式？",
      ""
    ],
    [
      "D",
      "电动汽车需要使用汽油吗？",
      "open",
      "电动汽车增多后城市街道会怎样变化？",
      "人们挑选电动汽车时会考虑哪些因素？",
      ""
    ],
    [
      "D",
      "人们为什么喜欢去旅行？",
      "closed",
      "班里今年出去旅行过的人有几个？",
      "夏天是出行人数最多的季节吗？",
      ""
    ],
    [
      "D",
      "树木如何改善城市空气？",
      "closed",
      "树多的公园空气比大马路边更清新吗？",
      "树木在夜间也会呼吸吗？",
      ""
    ],
    [
      "D",
      "良好的团队合作如何影响比赛结果？",
      "closed",
      "上一场比赛我们队赢了吗？",
      "赛前我们全队一起训练了吗？",
      ""
    ],
    [
      "D",
      "下大雨时河边村庄会发生什么变化？",
      "closed",
      "昨天我们地区的降雨量是多少毫米？",
      "这条河曾经漫过河堤吗？",
      ""
    ],
    [
      "D",
      "没有互联网的时代人们怎样传递消息？",
      "closed",
      "没有互联网的年代有报纸吗？",
      "互联网出现之前就已经有电话了吗？",
      ""
    ]
  ],
  "zh-TW": [
    [
      "A",
      "學校圖書館星期六也開放嗎？",
      "closed",
      "",
      "",
      "可以用「是」或「否」直接回答。"
    ],
    [
      "A",
      "蜘蛛有幾條腿？",
      "closed",
      "",
      "",
      "用一個數字就能回答。"
    ],
    [
      "A",
      "彩虹最外層是什麼顏色？",
      "closed",
      "",
      "",
      "用一個顏色名稱就能回答。"
    ],
    [
      "A",
      "奧運會每隔幾年舉辦一次？",
      "closed",
      "",
      "",
      "用一個數字就能回答。"
    ],
    [
      "A",
      "下一次校園園遊會什麼時候開始？",
      "closed",
      "",
      "",
      "用一個日期就能回答。"
    ],
    [
      "A",
      "離我們社區最近的消防局在哪裡？",
      "closed",
      "",
      "",
      "用一個地點就能回答。"
    ],
    [
      "A",
      "光比聲音傳播得更快嗎？",
      "closed",
      "",
      "",
      "可以用「是」或「否」回答。"
    ],
    [
      "A",
      "太陽系中最大的行星叫什麼名字？",
      "closed",
      "",
      "",
      "用一個名稱就能回答。"
    ],
    [
      "A",
      "這週體育課踢足球還是打排球？",
      "closed",
      "",
      "",
      "在給定的兩個選項中二選一即可回答。"
    ],
    [
      "A",
      "陸地上跑得最快的動物是什麼？",
      "closed",
      "",
      "",
      "用一個動物名稱就能回答。"
    ],
    [
      "A",
      "如果森林消失，棲息在那裡的動物會發生什麼變化？",
      "open",
      "",
      "",
      "需要解釋可能出現的多種影響。"
    ],
    [
      "A",
      "怎麼做才能減少學校營養午餐的廚餘？",
      "open",
      "",
      "",
      "方法有很多，沒有唯一答案。"
    ],
    [
      "A",
      "智慧型手機對朋友相處有哪些優點與缺點？",
      "open",
      "",
      "",
      "需要分別說明多種優點與缺點。"
    ],
    [
      "A",
      "如果停電一整天，我們的生活會有哪些改變？",
      "open",
      "",
      "",
      "需要描述生活中的多方面變化。"
    ],
    [
      "A",
      "如果運動比賽沒有裁判，比賽會變成什麼樣？",
      "open",
      "",
      "",
      "需要說明比賽會如何改變。"
    ],
    [
      "A",
      "整修老建築和新建大樓各有什麼優點？",
      "open",
      "",
      "",
      "需要分別說明兩種方式的優點。"
    ],
    [
      "A",
      "候鳥長途遷徙時是怎麼不迷路的？",
      "open",
      "",
      "",
      "需要解釋牠們辨別方向的方法。"
    ],
    [
      "A",
      "要讓鄰里之間更互助，社區需要什麼？",
      "open",
      "",
      "",
      "可能有多種因素，沒有單一答案。"
    ],
    [
      "A",
      "未來的博物館可能會變成什麼樣子？",
      "open",
      "",
      "",
      "需要設想並說明多種可能的變化。"
    ],
    [
      "A",
      "人類為什麼必須睡覺？",
      "open",
      "",
      "",
      "需要解釋其中的原因。"
    ],
    [
      "B",
      "小組寫了三個問題後，小明說「這些夠了」，大家就放下了筆。",
      "1",
      "",
      "",
      "「這些夠了」並停止提問顯示沒有盡量多提問題。"
    ],
    [
      "B",
      "小美想到好幾個問題，但她只說出一個，其餘沒說。",
      "1",
      "",
      "",
      "只說出其中一個問題而保留了其餘問題。"
    ],
    [
      "B",
      "距離結束還有三分鐘，小組寫了五個問題就說「好了」並停下來。",
      "1",
      "",
      "",
      "時間未到就以五個問題結束了提問。"
    ],
    [
      "B",
      "阿哲問：「候鳥為什麼排成隊飛？」小晴立刻回答並解釋了原因。",
      "2",
      "",
      "",
      "立刻回答問題違反了不停下來回答的規則。"
    ],
    [
      "B",
      "小妍提出一個問題後，阿宇說：「這個問題太簡單了。」",
      "2",
      "",
      "",
      "「太簡單了」是對問題的評價。"
    ],
    [
      "B",
      "有人問「雨是從哪來的？」，小組圍繞雲的形成討論了很久。",
      "2",
      "",
      "",
      "停下來討論問題違反了規則2。"
    ],
    [
      "B",
      "小明問：「植物聽音樂會長得更好嗎？」記錄員只寫了「植物與音樂？」。",
      "3",
      "",
      "",
      "記錄員把原話縮寫，沒有按原話記錄。"
    ],
    [
      "B",
      "小華問：「恐龍吃什麼長大？」記錄員改寫成「恐龍的飲食結構是什麼？」。",
      "3",
      "",
      "",
      "記錄員換了說法，沒有按原話記錄。"
    ],
    [
      "B",
      "阿宇說：「海底一定非常漆黑。」記錄員直接照抄下來。",
      "4",
      "",
      "",
      "陳述句沒有被改寫成疑問句。"
    ],
    [
      "B",
      "小芳說：「機器人會取代部分工作。」小組直接寫下便繼續了。",
      "4",
      "",
      "",
      "陳述句原樣保留，未改成問句。"
    ],
    [
      "C",
      "社區公園晚上一直亮著燈。",
      "",
      "社區公園整晚都開著燈嗎？",
      "公園晚上一直亮燈的原因是什麼？",
      ""
    ],
    [
      "C",
      "蜜蜂的數量每年都在減少。",
      "",
      "我們附近蜜蜂也減少了嗎？",
      "如果蜜蜂減少，我們的食物會受到什麼影響？",
      ""
    ],
    [
      "C",
      "這間教室一到下午就非常熱。",
      "",
      "這間教室下午最高會升到幾度？",
      "有什麼辦法能讓下午的教室更涼爽？",
      ""
    ],
    [
      "C",
      "古人依靠星星辨認方向。",
      "",
      "古人看哪顆星來找到北方？",
      "只看星星認路需要掌握哪些知識？",
      ""
    ],
    [
      "C",
      "如今手寫信件的人越來越少了。",
      "",
      "班上今年收到過手寫信的有幾個人？",
      "手寫信和手機訊息有什麼不同？",
      ""
    ],
    [
      "C",
      "許多人用電子螢幕代替紙本書閱讀。",
      "",
      "用螢幕閱讀的人比讀紙本書的人多嗎？",
      "螢幕閱讀和紙本閱讀在記憶效果上有什麼差異？",
      ""
    ],
    [
      "C",
      "那位畫家把同一座橋畫了三十多次。",
      "",
      "那位畫家一共畫了多少次這座橋？",
      "畫家為什麼反覆描繪同一座橋？",
      ""
    ],
    [
      "C",
      "校門口的行人穿越道沒有紅綠燈。",
      "",
      "這裡有計畫安裝紅綠燈嗎？",
      "怎麼讓沒有紅綠燈的斑馬線更安全？",
      ""
    ],
    [
      "C",
      "掃地機器人能夠記住房間形狀。",
      "",
      "移動家具後機器人還能重新辨識房間嗎？",
      "掃地機器人是如何辨識房間形狀的？",
      ""
    ],
    [
      "C",
      "我們班決定舉辦一次物品交換市集。",
      "",
      "交換市集什麼時候舉行？",
      "舉辦物品交換市集會給班級帶來哪些好處？",
      ""
    ],
    [
      "D",
      "貓每天會睡超過十個小時嗎？",
      "open",
      "貓為什麼每天需要睡這麼久？",
      "長時間睡眠對貓的身體有什麼幫助？",
      ""
    ],
    [
      "D",
      "我們學校只有一個操場嗎？",
      "open",
      "只有一個操場會讓下課活動發生什麼變化？",
      "如果學校再多一個操場，可以開展哪些活動？",
      ""
    ],
    [
      "D",
      "地球上最高的山是聖母峰嗎？",
      "open",
      "為什麼人們渴望攀登極高的山峰？",
      "高山山頂和山腳的天氣有哪些不同？",
      ""
    ],
    [
      "D",
      "這部電影超過兩個小時嗎？",
      "open",
      "是什麼讓觀眾願意把長電影看完？",
      "電影長度如何影響說故事的方式？",
      ""
    ],
    [
      "D",
      "電動汽車需要使用汽油嗎？",
      "open",
      "電動車增多後城市街道會怎麼變化？",
      "人們挑選電動車時會考慮哪些因素？",
      ""
    ],
    [
      "D",
      "人們為什麼喜歡去旅行？",
      "closed",
      "班上今年出去旅行過的人有幾個？",
      "夏天是出遊人數最多的季節嗎？",
      ""
    ],
    [
      "D",
      "樹木如何改善城市空氣？",
      "closed",
      "樹多的公園空氣比大馬路邊更清新嗎？",
      "樹木在夜間也會呼吸嗎？",
      ""
    ],
    [
      "D",
      "良好的團隊合作如何影響比賽結果？",
      "closed",
      "上一場比賽我們隊贏了嗎？",
      "賽前我們全隊一起練習了嗎？",
      ""
    ],
    [
      "D",
      "下大雨時河邊村莊會發生什麼變化？",
      "closed",
      "昨天我們地區的降雨量是多少毫米？",
      "這條河曾經漫過河堤嗎？",
      ""
    ],
    [
      "D",
      "沒有網路的時代人們怎麼傳遞消息？",
      "closed",
      "沒有網路的年代有報紙嗎？",
      "網路出現之前就已經有電話了嗎？",
      ""
    ]
  ],
  "es": [
    [
      "A",
      "¿Cuántos años tiene el árbol más viejo del parque?",
      "closed",
      "",
      "",
      "Se responde con un solo número."
    ],
    [
      "A",
      "¿Puede volar un avestruz?",
      "closed",
      "",
      "",
      "Se responde con sí o no."
    ],
    [
      "A",
      "¿Quién diseñó el nuevo cartel de la escuela?",
      "closed",
      "",
      "",
      "Se responde con un solo nombre."
    ],
    [
      "A",
      "¿Cuándo abre la exposición de arte municipal?",
      "closed",
      "",
      "",
      "Se responde con una sola fecha."
    ],
    [
      "A",
      "¿Dónde ponen sus huevos las tortugas marinas?",
      "closed",
      "",
      "",
      "Se responde con un dato breve."
    ],
    [
      "A",
      "¿Flota el hielo en el agua?",
      "closed",
      "",
      "",
      "Se responde con sí o no."
    ],
    [
      "A",
      "¿Cuál es el nombre del océano más grande de la Tierra?",
      "closed",
      "",
      "",
      "Se responde con un solo nombre."
    ],
    [
      "A",
      "¿La excursión irá en tren o en autobús?",
      "closed",
      "",
      "",
      "Se responde eligiendo una de las dos opciones."
    ],
    [
      "A",
      "¿En qué año llegó el ser humano a la Luna por primera vez?",
      "closed",
      "",
      "",
      "Se responde con un solo año."
    ],
    [
      "A",
      "¿Funciona esta calculadora sin pilas?",
      "closed",
      "",
      "",
      "Se responde con sí o no."
    ],
    [
      "A",
      "¿Qué cambiaría en el pueblo si cerrara su único cine?",
      "open",
      "",
      "",
      "Requiere describir varios cambios posibles."
    ],
    [
      "A",
      "¿Qué podría hacer una clase para acoger a estudiantes nuevos?",
      "open",
      "",
      "",
      "Hay muchas ideas posibles, no un solo dato."
    ],
    [
      "A",
      "¿En qué se diferencian las videollamadas de hablar en persona?",
      "open",
      "",
      "",
      "Exige explicar varias diferencias."
    ],
    [
      "A",
      "¿Por qué algunas canciones se quedan pegadas en la mente?",
      "open",
      "",
      "",
      "Requiere explicar una razón."
    ],
    [
      "A",
      "¿Qué ayuda a un equipo a mantener la calma cuando va perdiendo?",
      "open",
      "",
      "",
      "Admite muchas respuestas que requieren explicación."
    ],
    [
      "A",
      "¿De qué maneras se pueden reutilizar frascos de vidrio en casa?",
      "open",
      "",
      "",
      "Tiene muchas respuestas posibles."
    ],
    [
      "A",
      "¿Cómo es vivir en un lugar oscuro casi todo el invierno?",
      "open",
      "",
      "",
      "Requiere describir muchos aspectos de la vida diaria."
    ],
    [
      "A",
      "¿Qué sucede en una escuela que no usa timbres?",
      "open",
      "",
      "",
      "Requiere describir varios cambios posibles."
    ],
    [
      "A",
      "¿Qué puede contarnos una pintura sobre la época en que se creó?",
      "open",
      "",
      "",
      "Admite diversas respuestas con explicación."
    ],
    [
      "A",
      "¿Qué problemas enfrentaría una ciudad sin recogida de basura un mes?",
      "open",
      "",
      "",
      "Exige explicar varios problemas posibles."
    ],
    [
      "B",
      "El grupo llevaba cuatro preguntas. Luis dijo «ya basta» y todos dejaron de escribir.",
      "1",
      "",
      "",
      "«Ya basta» y dejar de escribir rompen la regla 1."
    ],
    [
      "B",
      "Sofía pensó varias preguntas, pero solo dijo una y guardó las demás.",
      "1",
      "",
      "",
      "Guardar el resto de preguntas rompe la regla 1."
    ],
    [
      "B",
      "Mateo preguntó «¿Por qué es azul el cielo?» y Ana lo explicó durante dos minutos.",
      "2",
      "",
      "",
      "Responder y explicar de inmediato rompe la regla 2."
    ],
    [
      "B",
      "Lucía preguntó sobre volcanes y Diego dijo «esa pregunta no es interesante».",
      "2",
      "",
      "",
      "Juzgar la pregunta como poco interesante rompe la regla 2."
    ],
    [
      "B",
      "Raúl preguntó «¿Sienten dolor los peces?» y el grupo discutió hasta acabar el tiempo.",
      "2",
      "",
      "",
      "Detenerse a discutir rompe la regla 2."
    ],
    [
      "B",
      "Clara preguntó «¿Qué hacen las abejas en invierno?» y anotaron «¿Abejas en invierno?».",
      "3",
      "",
      "",
      "Se acortó la pregunta en lugar de escribirla tal cual."
    ],
    [
      "B",
      "Pablo preguntó «¿Cómo no se caen las torres altas?» y anotaron «¿Qué mantiene estables las torres?».",
      "3",
      "",
      "",
      "Se cambió la redacción original de Pablo."
    ],
    [
      "B",
      "Elena preguntó «¿Duermen las plantas de noche?» y, por espacio, anotaron «¿Plantas duermen?».",
      "3",
      "",
      "",
      "Abreviar por espacio altera la pregunta dicha."
    ],
    [
      "B",
      "Sara dijo «Los desiertos son fríos de noche.» y lo anotaron exactamente así.",
      "4",
      "",
      "",
      "La afirmación no se convirtió en pregunta."
    ],
    [
      "B",
      "Carlos dijo «Las monedas antiguas valen mucho.» y lo añadieron sin cambiarlo.",
      "4",
      "",
      "",
      "La afirmación quedó sin convertirse en pregunta."
    ],
    [
      "C",
      "El río del pueblo se desborda casi cada primavera.",
      "",
      "¿Se desbordó el río la primavera pasada?",
      "¿Qué puede hacer el pueblo para proteger las casas?",
      ""
    ],
    [
      "C",
      "Algunas aves imitan el sonido de una alarma de coche.",
      "",
      "¿Pueden los loros imitar una alarma de coche?",
      "¿Por qué imitaría un ave un sonido de la ciudad?",
      ""
    ],
    [
      "C",
      "El autobús escolar suele llegar tarde cuando llueve.",
      "",
      "¿Llegó tarde el autobús escolar esta mañana?",
      "¿Qué hace que los autobuses se retrasen con lluvia?",
      ""
    ],
    [
      "C",
      "El museo halló una pintura oculta bajo otra.",
      "",
      "¿Cuántos años tiene la pintura oculta?",
      "¿Cómo puede descubrirse una pintura debajo de otra?",
      ""
    ],
    [
      "C",
      "Muchas personas escuchan música mientras estudian.",
      "",
      "¿La mayoría de nuestra clase estudia con música?",
      "¿Qué efecto tiene la música en la memoria al estudiar?",
      ""
    ],
    [
      "C",
      "La biblioteca municipal ahora presta herramientas además de libros.",
      "",
      "¿Se puede pedir prestada una escalera en la biblioteca?",
      "¿Qué otros objetos podría prestar una biblioteca?",
      ""
    ],
    [
      "C",
      "Algunos trenes funcionan sin conductor.",
      "",
      "¿Hay trenes sin conductor en nuestro país?",
      "¿Qué necesitan los pasajeros para sentirse seguros sin conductor?",
      ""
    ],
    [
      "C",
      "La nieve hace que la noche parezca más clara.",
      "",
      "¿Nevó en nuestra ciudad el invierno pasado?",
      "¿Por qué la nieve hace que la noche se vea más luminosa?",
      ""
    ],
    [
      "C",
      "Nuestra calle no tiene dónde aparcar bicicletas.",
      "",
      "¿Hay algún aparcabicis en nuestra calle?",
      "¿Cómo podría el municipio ofrecer un lugar seguro para bicicletas?",
      ""
    ],
    [
      "C",
      "La miel puede conservarse comestible durante muchos años.",
      "",
      "¿Puede estropearse la miel?",
      "¿Qué hace que la miel dure tantos años?",
      ""
    ],
    [
      "D",
      "¿Viven los pingüinos en el Polo Norte?",
      "open",
      "¿Cómo se adaptan los pingüinos a lugares tan fríos?",
      "¿Qué pasaría con los pingüinos si su hábitat se calentara?",
      ""
    ],
    [
      "D",
      "¿La obra escolar es el viernes por la tarde?",
      "open",
      "¿Qué se necesita para preparar una obra escolar?",
      "¿Por qué organizan obras de teatro las escuelas?",
      ""
    ],
    [
      "D",
      "¿Vas en bicicleta a la escuela?",
      "open",
      "¿Por qué unos estudiantes van en bici y otros no?",
      "¿Qué haría más seguro ir en bici a la escuela?",
      ""
    ],
    [
      "D",
      "¿Usaban billetes de papel hace mil años?",
      "open",
      "¿Por qué se empezó a usar papel moneda en vez de monedas?",
      "¿Cómo podría cambiar el dinero en los próximos cincuenta años?",
      ""
    ],
    [
      "D",
      "¿El ajedrez se juega en un tablero de 64 casillas?",
      "open",
      "¿Qué habilidades desarrolla jugar al ajedrez?",
      "¿Por qué el ajedrez sigue siendo popular tras siglos?",
      ""
    ],
    [
      "D",
      "¿Por qué tienen mascotas las personas?",
      "closed",
      "¿Qué mascota tienen más familias en nuestra calle, perros o gatos?",
      "¿Necesita comida diaria un pez doméstico?",
      ""
    ],
    [
      "D",
      "¿Cómo se forman los volcanes?",
      "closed",
      "¿Hay algún volcán en nuestro país?",
      "¿Sigue activo alguno de esos volcanes hoy?",
      ""
    ],
    [
      "D",
      "¿Qué hace a un buen capitán de equipo?",
      "closed",
      "¿Quién es el capitán de nuestro equipo este año?",
      "¿Elige el capitán quién juega cada partido?",
      ""
    ],
    [
      "D",
      "¿Cómo podría ser más divertido nuestro patio?",
      "closed",
      "¿Tiene estructura de escalada nuestro patio?",
      "¿Cuántos bancos hay en nuestro patio?",
      ""
    ],
    [
      "D",
      "¿Cómo ha cambiado la fotografía desde su invención?",
      "closed",
      "¿En qué año se tomó la primera fotografía?",
      "¿Eran en blanco y negro las primeras fotografías?",
      ""
    ]
  ],
  "fr": [
    [
      "A",
      "Quel âge a le plus vieil arbre du parc municipal ?",
      "closed",
      "",
      "",
      "On peut répondre par un seul nombre."
    ],
    [
      "A",
      "Une autruche peut-elle voler ?",
      "closed",
      "",
      "",
      "On peut répondre par oui ou non."
    ],
    [
      "A",
      "Qui a conçu le nouveau panneau devant l'école ?",
      "closed",
      "",
      "",
      "On peut répondre par un seul nom."
    ],
    [
      "A",
      "Quand ouvre l'exposition d'art à la mairie ?",
      "closed",
      "",
      "",
      "On peut répondre par une seule date."
    ],
    [
      "A",
      "Où les tortues marines pondent-elles leurs œufs ?",
      "closed",
      "",
      "",
      "On peut répondre par un fait court."
    ],
    [
      "A",
      "La glace flotte-t-elle sur l'eau ?",
      "closed",
      "",
      "",
      "On peut répondre par oui ou non."
    ],
    [
      "A",
      "Quel est le nom du plus grand océan sur Terre ?",
      "closed",
      "",
      "",
      "On peut répondre par un seul nom."
    ],
    [
      "A",
      "La sortie scolaire se fera-t-elle en train ou en bus ?",
      "closed",
      "",
      "",
      "Il suffit de choisir une des deux options."
    ],
    [
      "A",
      "En quelle année l'humain a-t-il marché sur la Lune ?",
      "closed",
      "",
      "",
      "On peut répondre par une seule année."
    ],
    [
      "A",
      "Cette calculatrice fonctionne-t-elle sans piles ?",
      "closed",
      "",
      "",
      "On peut répondre par oui ou non."
    ],
    [
      "A",
      "Que changerait la fermeture du seul cinéma de la ville ?",
      "open",
      "",
      "",
      "Il faut décrire plusieurs changements possibles."
    ],
    [
      "A",
      "Que peut faire une classe pour accueillir de nouveaux élèves ?",
      "open",
      "",
      "",
      "Plusieurs réponses sont possibles, pas un seul fait."
    ],
    [
      "A",
      "En quoi un appel vidéo diffère-t-il d'une discussion en face à face ?",
      "open",
      "",
      "",
      "Il faut expliquer plusieurs différences."
    ],
    [
      "A",
      "Pourquoi certaines chansons restent-elles en tête ?",
      "open",
      "",
      "",
      "Il faut expliquer une raison."
    ],
    [
      "A",
      "Qu'est-ce qui aide une équipe à rester calme quand elle perd ?",
      "open",
      "",
      "",
      "Plusieurs réponses exigent une explication."
    ],
    [
      "A",
      "Comment réutiliser des bocaux en verre à la maison ?",
      "open",
      "",
      "",
      "Il existe de nombreuses possibilités."
    ],
    [
      "A",
      "Comment vit-on là où il fait nuit presque tout l'hiver ?",
      "open",
      "",
      "",
      "Il faut décrire plusieurs aspects du quotidien."
    ],
    [
      "A",
      "Que se passe-t-il dans une école sans sonnerie ?",
      "open",
      "",
      "",
      "Il faut décrire divers changements possibles."
    ],
    [
      "A",
      "Que peut nous apprendre un tableau sur son époque ?",
      "open",
      "",
      "",
      "Plusieurs pistes demandent une explication."
    ],
    [
      "A",
      "Quels problèmes aurait une ville sans ramassage d'ordures un mois ?",
      "open",
      "",
      "",
      "Il faut expliquer plusieurs problèmes possibles."
    ],
    [
      "B",
      "Le groupe avait quatre questions. Léo dit « ça suffit » et tout le monde posa son stylo.",
      "1",
      "",
      "",
      "« Ça suffit » et arrêter d'écrire enfreignent la règle 1."
    ],
    [
      "B",
      "Chloé eut plusieurs questions en tête mais n'en partagea qu'une seule.",
      "1",
      "",
      "",
      "Ne partager qu'une question sur plusieurs enfreint la règle 1."
    ],
    [
      "B",
      "Lucas demanda « Pourquoi le ciel est-il bleu ? » et Nina répondit aussitôt pendant deux minutes.",
      "2",
      "",
      "",
      "Répondre et expliquer aussitôt enfreint la règle 2."
    ],
    [
      "B",
      "Emma posa une question sur les volcans. Hugo dit « celle-là n'est pas intéressante ».",
      "2",
      "",
      "",
      "Juger la question enfreint la règle 2."
    ],
    [
      "B",
      "Adam demanda « Les poissons ont-ils mal ? » et le groupe en débattit jusqu'à la fin.",
      "2",
      "",
      "",
      "S'arrêter pour débattre enfreint la règle 2."
    ],
    [
      "B",
      "Inès demanda « Que font les abeilles en hiver ? » et le scribe nota « Abeilles en hiver ? ».",
      "3",
      "",
      "",
      "La question a été raccourcie au lieu d'être notée telle quelle."
    ],
    [
      "B",
      "Tom demanda « Pourquoi les grandes tours ne tombent pas ? » et on nota « Qu'est-ce qui stabilise les tours ? ».",
      "3",
      "",
      "",
      "La formulation a été modifiée par le scribe."
    ],
    [
      "B",
      "Maya demanda « Les plantes dorment-elles la nuit ? » et, faute de place, on nota « Plantes dorment ? ».",
      "3",
      "",
      "",
      "Raccourcir faute de place ne respecte pas la règle 3."
    ],
    [
      "B",
      "Léa dit « Les déserts sont froids la nuit. » et le scribe l'écrivit tel quel.",
      "4",
      "",
      "",
      "L'affirmation n'a pas été transformée en question."
    ],
    [
      "B",
      "Noah dit « Les vieilles pièces valent cher. » et le groupe l'ajouta sans la modifier.",
      "4",
      "",
      "",
      "L'affirmation est restée telle quelle sans devenir une question."
    ],
    [
      "C",
      "La rivière de notre ville déborde presque chaque printemps.",
      "",
      "La rivière a-t-elle débordé au printemps dernier ?",
      "Comment la ville peut-elle protéger les maisons des crues ?",
      ""
    ],
    [
      "C",
      "Certains oiseaux imitent le son d'une alarme de voiture.",
      "",
      "Les perroquets peuvent-ils imiter une alarme de voiture ?",
      "Pourquoi un oiseau imiterait-il un bruit urbain ?",
      ""
    ],
    [
      "C",
      "Le bus scolaire est souvent en retard les jours de pluie.",
      "",
      "Le bus scolaire était-il en retard ce matin ?",
      "Qu'est-ce qui retarde les bus lorsqu'il pleut ?",
      ""
    ],
    [
      "C",
      "Le musée a trouvé une peinture cachée sous une autre.",
      "",
      "Quel âge a la peinture cachée ?",
      "Comment découvre-t-on une peinture sous une autre ?",
      ""
    ],
    [
      "C",
      "Beaucoup de gens écoutent de la musique en étudiant.",
      "",
      "La plupart de notre classe étudie-t-elle en musique ?",
      "Quel effet la musique peut-elle avoir sur la mémorisation ?",
      ""
    ],
    [
      "C",
      "La bibliothèque municipale prête désormais aussi des outils.",
      "",
      "Peut-on emprunter une échelle à la bibliothèque ?",
      "Quels autres objets une bibliothèque pourrait-elle prêter ?",
      ""
    ],
    [
      "C",
      "Certains trains circulent sans conducteur.",
      "",
      "Existe-t-il des trains sans conducteur dans notre pays ?",
      "De quoi les voyageurs ont-ils besoin pour se sentir en sécurité sans conducteur ?",
      ""
    ],
    [
      "C",
      "La neige rend la nuit plus lumineuse.",
      "",
      "A-t-il neigé dans notre ville l'hiver dernier ?",
      "Pourquoi la neige rend-elle la nuit plus claire ?",
      ""
    ],
    [
      "C",
      "Notre rue n'a aucun endroit pour garer les vélos.",
      "",
      "Y a-t-il un arceau à vélos dans notre rue ?",
      "Que pourrait faire la commune pour sécuriser le stationnement vélo ?",
      ""
    ],
    [
      "C",
      "Le miel reste comestible pendant de nombreuses années.",
      "",
      "Le miel peut-il périmer ?",
      "Qu'est-ce qui permet au miel de se conserver si longtemps ?",
      ""
    ],
    [
      "D",
      "Les manchots vivent-ils au pôle Nord ?",
      "open",
      "Comment les manchots s'adaptent-ils au grand froid ?",
      "Qu'arriverait-il aux manchots si leur climat se réchauffait ?",
      ""
    ],
    [
      "D",
      "Le spectacle de l'école a-t-il lieu vendredi soir ?",
      "open",
      "Que demande la préparation d'un spectacle scolaire ?",
      "Pourquoi les écoles organisent-elles des spectacles pour les familles ?",
      ""
    ],
    [
      "D",
      "Vas-tu à l'école à vélo ?",
      "open",
      "Pourquoi certains élèves viennent-ils à vélo et d'autres non ?",
      "Qu'est-ce qui rendrait le trajet à vélo plus sûr ?",
      ""
    ],
    [
      "D",
      "Utilisait-on des billets de banque il y a mille ans ?",
      "open",
      "Pourquoi a-t-on commencé à utiliser des billets en plus des pièces ?",
      "Comment la monnaie pourrait-elle évoluer dans cinquante ans ?",
      ""
    ],
    [
      "D",
      "Joue-t-on aux échecs sur un plateau de 64 cases ?",
      "open",
      "Quelles compétences développe-t-on en jouant aux échecs ?",
      "Pourquoi les échecs restent-ils populaires depuis si longtemps ?",
      ""
    ],
    [
      "D",
      "Pourquoi les gens adoptent-ils des animaux de compagnie ?",
      "closed",
      "Dans notre rue, y a-t-il plus de chats ou de chiens ?",
      "Un poisson rouge a-t-il besoin de manger chaque jour ?",
      ""
    ],
    [
      "D",
      "Comment les volcans se forment-ils ?",
      "closed",
      "Y a-t-il un volcan dans notre pays ?",
      "Certains volcans sont-ils encore actifs aujourd'hui ?",
      ""
    ],
    [
      "D",
      "Qu'est-ce qui fait un bon capitaine d'équipe ?",
      "closed",
      "Qui est capitaine de notre équipe cette année ?",
      "Le capitaine choisit-il qui joue chaque match ?",
      ""
    ],
    [
      "D",
      "Comment rendre notre cour de récréation plus amusante ?",
      "closed",
      "Notre cour possède-t-elle une structure d'escalade ?",
      "Combien y a-t-il de bancs dans notre cour ?",
      ""
    ],
    [
      "D",
      "Comment la photographie a-t-elle évolué depuis son invention ?",
      "closed",
      "En quelle année la première photo a-t-elle été prise ?",
      "Les premières photographies étaient-elles en noir et blanc ?",
      ""
    ]
  ],
  "de": [
    [
      "A",
      "Wie alt ist der älteste Baum im Stadtpark?",
      "closed",
      "",
      "",
      "Lässt sich mit einer Zahl beantworten."
    ],
    [
      "A",
      "Kann ein Vogel Strauß fliegen?",
      "closed",
      "",
      "",
      "Lässt sich mit Ja oder Nein beantworten."
    ],
    [
      "A",
      "Wer hat das neue Schild am Schultor entworfen?",
      "closed",
      "",
      "",
      "Lässt sich mit einem Namen beantworten."
    ],
    [
      "A",
      "Wann öffnet die Kunstausstellung im Rathaus?",
      "closed",
      "",
      "",
      "Lässt sich mit einem Datum beantworten."
    ],
    [
      "A",
      "Wo legen Meeresschildkröten ihre Eier ab?",
      "closed",
      "",
      "",
      "Lässt sich mit einer kurzen Angabe beantworten."
    ],
    [
      "A",
      "Schwimmt Eis auf Wasser?",
      "closed",
      "",
      "",
      "Lässt sich mit Ja oder Nein beantworten."
    ],
    [
      "A",
      "Wie heißt der größte Ozean der Erde?",
      "closed",
      "",
      "",
      "Lässt sich mit einem Namen beantworten."
    ],
    [
      "A",
      "Fährt die Klasse mit dem Zug oder mit dem Bus?",
      "closed",
      "",
      "",
      "Man wählt einfach eine der beiden Optionen."
    ],
    [
      "A",
      "In welchem Jahr landeten erstmals Menschen auf dem Mond?",
      "closed",
      "",
      "",
      "Lässt sich mit einer Jahreszahl beantworten."
    ],
    [
      "A",
      "Funktioniert dieser Taschenrechner ohne Batterien?",
      "closed",
      "",
      "",
      "Lässt sich mit Ja oder Nein beantworten."
    ],
    [
      "A",
      "Was würde sich ändern, wenn das einzige Kino der Stadt schließt?",
      "open",
      "",
      "",
      "Erfordert die Beschreibung mehrerer möglicher Veränderungen."
    ],
    [
      "A",
      "Was kann eine Klasse tun, damit sich neue Kinder wohlfühlen?",
      "open",
      "",
      "",
      "Es gibt viele mögliche Ideen, nicht nur eine Antwort."
    ],
    [
      "A",
      "Worin unterscheiden sich Videoanrufe von persönlichen Gesprächen?",
      "open",
      "",
      "",
      "Erfordert eine Erklärung mehrerer Unterschiede."
    ],
    [
      "A",
      "Warum bleiben manche Lieder als Ohrwurm im Kopf?",
      "open",
      "",
      "",
      "Erfordert eine Begründung."
    ],
    [
      "A",
      "Was hilft einem Team, ruhig zu bleiben, wenn es zurückliegt?",
      "open",
      "",
      "",
      "Es gibt viele Antworten, die erklärt werden müssen."
    ],
    [
      "A",
      "Wie kann man leere Schraubgläser zu Hause wiederverwenden?",
      "open",
      "",
      "",
      "Es gibt zahlreiche mögliche Antworten."
    ],
    [
      "A",
      "Wie ist das Leben an einem Ort, der im Winter fast immer dunkel ist?",
      "open",
      "",
      "",
      "Erfordert eine Beschreibung vieler Alltagsbereiche."
    ],
    [
      "A",
      "Was passiert an einer Schule ganz ohne Schulklingel?",
      "open",
      "",
      "",
      "Erfordert die Beschreibung mehrerer Veränderungen."
    ],
    [
      "A",
      "Was kann ein Gemälde über die Zeit erzählen, in der es entstand?",
      "open",
      "",
      "",
      "Es gibt viele Antworten, die eine Erklärung brauchen."
    ],
    [
      "A",
      "Welche Probleme hätte eine Stadt ohne Müllabfuhr für einen Monat?",
      "open",
      "",
      "",
      "Erfordert eine Erklärung mehrerer möglicher Probleme."
    ],
    [
      "B",
      "Die Gruppe hatte vier Fragen. Ben sagte „Das reicht“ und alle hörten auf.",
      "1",
      "",
      "",
      "„Das reicht“ und das Aufhören verstoßen gegen Regel 1."
    ],
    [
      "B",
      "Lina fielen mehrere Fragen ein, doch sie nannte nur eine einzige.",
      "1",
      "",
      "",
      "Nur eine Frage zu nennen verstößt gegen Regel 1."
    ],
    [
      "B",
      "Paul fragte „Warum ist der Himmel blau?“ und Mia erklärte es sofort zwei Minuten lang.",
      "2",
      "",
      "",
      "Sofort zu antworten und zu erklären verstößt gegen Regel 2."
    ],
    [
      "B",
      "Hannah stellte eine Frage über Vulkane. Tim sagte „Die ist nicht sehr spannend.“",
      "2",
      "",
      "",
      "Die Frage zu bewerten verstößt gegen Regel 2."
    ],
    [
      "B",
      "Jonas fragte „Spüren Fische Schmerzen?“ und die Gruppe stritt bis zum Ablauf der Zeit.",
      "2",
      "",
      "",
      "Anzuhalten und zu diskutieren verstößt gegen Regel 2."
    ],
    [
      "B",
      "Klara fragte „Was machen Bienen im Winter?“ und notiert wurde nur „Bienen im Winter?“.",
      "3",
      "",
      "",
      "Die Frage wurde gekürzt statt wörtlich notiert."
    ],
    [
      "B",
      "Lukas fragte „Warum fallen hohe Türme nicht um?“ und notiert wurde „Was hält Türme stabil?“.",
      "3",
      "",
      "",
      "Die ursprüngliche Formulierung wurde verändert."
    ],
    [
      "B",
      "Sofie fragte „Schlafen Pflanzen nachts?“ und aus Platzmangel stand dort „Pflanzen schlafen?“.",
      "3",
      "",
      "",
      "Kürzen aus Platzmangel verstößt gegen Regel 3."
    ],
    [
      "B",
      "Lea sagte „Wüsten sind nachts kalt.“ und es wurde genau so aufgeschrieben.",
      "4",
      "",
      "",
      "Die Aussage wurde nicht in eine Frage umgewandelt."
    ],
    [
      "B",
      "Max sagte „Alte Münzen sind viel wert.“ und die Gruppe übernahm den Satz unverändert.",
      "4",
      "",
      "",
      "Die Aussage blieb unverändert statt eine Frage zu werden."
    ],
    [
      "C",
      "Der Fluss unserer Stadt tritt fast jeden Frühling über die Ufer.",
      "",
      "Gab es letzten Frühling wieder Hochwasser?",
      "Wie könnte die Stadt Häuser besser vor Hochwasser schützen?",
      ""
    ],
    [
      "C",
      "Manche Vögel können den Ton einer Autoalarmanlage nachahmen.",
      "",
      "Können Papageien eine Alarmanlage nachahmen?",
      "Warum ahmen Vögel Geräusche aus der Stadt nach?",
      ""
    ],
    [
      "C",
      "Der Schulbus kommt an Regentagen oft zu spät.",
      "",
      "War der Schulbus heute Morgen verspätet?",
      "Warum verspäten sich Busse besonders bei Regen?",
      ""
    ],
    [
      "C",
      "Das Museum entdeckte ein Gemälde unter einem anderen.",
      "",
      "Wie alt ist das verborgene Gemälde?",
      "Wie entdeckt man ein Gemälde unter einer anderen Farbschicht?",
      ""
    ],
    [
      "C",
      "Viele Menschen hören beim Lernen Musik.",
      "",
      "Hört die Mehrheit unserer Klasse beim Lernen Musik?",
      "Welchen Einfluss hat Musik darauf, wie gut wir uns Dinge merken?",
      ""
    ],
    [
      "C",
      "Die Stadtbücherei verleiht jetzt neben Büchern auch Werkzeuge.",
      "",
      "Kann man in der Bücherei eine Leiter ausleihen?",
      "Welche anderen Dinge könnte eine Bücherei verleihen?",
      ""
    ],
    [
      "C",
      "Einige Züge fahren ganz ohne Lokführer.",
      "",
      "Gibt es in unserem Land Züge ohne Fahrer?",
      "Was brauchen Fahrgäste, um sich im fahrerlosen Zug sicher zu fühlen?",
      ""
    ],
    [
      "C",
      "Schnee lässt die Nacht heller wirken.",
      "",
      "Hat es letzten Winter in unserer Stadt geschneit?",
      "Warum wirkt die Nacht bei Schnee heller?",
      ""
    ],
    [
      "C",
      "In unserer Straße gibt es keinen Platz zum Abstellen von Fahrrädern.",
      "",
      "Gibt es überhaupt Fahrradständer in unserer Straße?",
      "Wie könnte die Gemeinde sichere Fahrradstellplätze schaffen?",
      ""
    ],
    [
      "C",
      "Honig bleibt viele Jahre lang genießbar.",
      "",
      "Kann Honig jemals schlecht werden?",
      "Was sorgt dafür, dass Honig so lange haltbar bleibt?",
      ""
    ],
    [
      "D",
      "Leben Pinguine am Nordpol?",
      "open",
      "Wie sind Pinguine an extreme Kälte angepasst?",
      "Was würde mit Pinguinen geschehen, wenn ihr Lebensraum wärmer wird?",
      ""
    ],
    [
      "D",
      "Ist das Schultheater am Freitagabend?",
      "open",
      "Was gehört alles zur Vorbereitung eines Theaterstücks?",
      "Warum führen Schulen Theaterstücke für Familien auf?",
      ""
    ],
    [
      "D",
      "Fährst du mit dem Fahrrad zur Schule?",
      "open",
      "Warum fahren manche Kinder mit dem Rad und andere nicht?",
      "Was würde den Schulweg mit dem Fahrrad sicherer machen?",
      ""
    ],
    [
      "D",
      "Gab es vor tausend Jahren schon Papiergeld?",
      "open",
      "Warum begann man, Papiergeld statt Münzen zu nutzen?",
      "Wie könnte sich Geld in den nächsten fünfzig Jahren verändern?",
      ""
    ],
    [
      "D",
      "Wird Schach auf einem Brett mit 64 Feldern gespielt?",
      "open",
      "Welche Fähigkeiten trainiert man beim Schachspielen?",
      "Warum ist Schach seit so vielen Jahrhunderten beliebt?",
      ""
    ],
    [
      "D",
      "Warum halten Menschen Haustiere?",
      "closed",
      "Gibt es in unserer Straße mehr Katzen oder mehr Hunde?",
      "Braucht ein Goldfisch jeden Tag Futter?",
      ""
    ],
    [
      "D",
      "Wie entstehen Vulkane?",
      "closed",
      "Gibt es in unserem Land einen Vulkan?",
      "Sind heute noch aktive Vulkane in Europa vorhanden?",
      ""
    ],
    [
      "D",
      "Was macht eine gute Mannschaftskapitänin aus?",
      "closed",
      "Wer ist dieses Jahr Kapitän unserer Klassenmannschaft?",
      "Bestimmt der Kapitän, wer im Spiel antritt?",
      ""
    ],
    [
      "D",
      "Was könnte unseren Pausenhof noch schöner machen?",
      "closed",
      "Hat unser Pausenhof ein Klettergerüst?",
      "Wie viele Bänke stehen auf unserem Pausenhof?",
      ""
    ],
    [
      "D",
      "Wie hat sich die Fotografie seit ihrer Erfindung verändert?",
      "closed",
      "In welchem Jahr entstand das erste Foto?",
      "Waren die ersten Fotos schwarz-weiß?",
      ""
    ]
  ],
  "pt-BR": [
    [
      "A",
      "Quantos anos tem a árvore mais antiga do parque?",
      "closed",
      "",
      "",
      "Pode ser respondida com um único número."
    ],
    [
      "A",
      "Um avestruz consegue voar?",
      "closed",
      "",
      "",
      "Pode ser respondida com sim ou não."
    ],
    [
      "A",
      "Quem criou a nova placa na entrada da escola?",
      "closed",
      "",
      "",
      "Pode ser respondida com um único nome."
    ],
    [
      "A",
      "Quando abre a exposição de arte da prefeitura?",
      "closed",
      "",
      "",
      "Pode ser respondida com uma única data."
    ],
    [
      "A",
      "Onde as tartarugas marinhas botam seus ovos?",
      "closed",
      "",
      "",
      "Pode ser respondida com um fato curto."
    ],
    [
      "A",
      "O gelo flutua na água?",
      "closed",
      "",
      "",
      "Pode ser respondida com sim ou não."
    ],
    [
      "A",
      "Qual é o nome do maior oceano da Terra?",
      "closed",
      "",
      "",
      "Pode ser respondida com um único nome."
    ],
    [
      "A",
      "O passeio da turma será de trem ou de ônibus?",
      "closed",
      "",
      "",
      "Basta escolher uma das duas opções."
    ],
    [
      "A",
      "Em que ano o ser humano pisou na Lua pela primeira vez?",
      "closed",
      "",
      "",
      "Pode ser respondida com um único ano."
    ],
    [
      "A",
      "Esta calculadora funciona sem pilhas?",
      "closed",
      "",
      "",
      "Pode ser respondida com sim ou não."
    ],
    [
      "A",
      "O que mudaria na cidade se o único cinema fechasse?",
      "open",
      "",
      "",
      "Exige descrever várias mudanças possíveis."
    ],
    [
      "A",
      "O que a turma pode fazer para acolher novos alunos?",
      "open",
      "",
      "",
      "Há muitas ideias possíveis, não apenas um fato."
    ],
    [
      "A",
      "Em que as videochamadas diferem de conversar pessoalmente?",
      "open",
      "",
      "",
      "Exige explicar várias diferenças."
    ],
    [
      "A",
      "Por que algumas músicas ficam grudadas na nossa cabeça?",
      "open",
      "",
      "",
      "Exige explicar um motivo."
    ],
    [
      "A",
      "O que ajuda uma equipe a manter a calma quando está perdendo?",
      "open",
      "",
      "",
      "Admitem-se muitas respostas com explicação."
    ],
    [
      "A",
      "De que formas podemos reaproveitar potes de vidro em casa?",
      "open",
      "",
      "",
      "Há diversas respostas possíveis."
    ],
    [
      "A",
      "Como é viver onde fica escuro quase todo o inverno?",
      "open",
      "",
      "",
      "Exige descrever vários aspectos do dia a dia."
    ],
    [
      "A",
      "O que acontece em uma escola que não usa sinal sonoro?",
      "open",
      "",
      "",
      "Exige descrever várias mudanças possíveis."
    ],
    [
      "A",
      "O que uma pintura pode revelar sobre a época em que foi feita?",
      "open",
      "",
      "",
      "Exige explicação com várias possibilidades."
    ],
    [
      "A",
      "Que problemas uma cidade teria sem coleta de lixo por um mês?",
      "open",
      "",
      "",
      "Exige explicar vários problemas possíveis."
    ],
    [
      "B",
      "O grupo tinha quatro perguntas. Pedro disse «já está bom» e todos pararam.",
      "1",
      "",
      "",
      "Dizer «já está bom» e parar quebra a regra 1."
    ],
    [
      "B",
      "Julia pensou em várias perguntas, mas falou só uma e guardou o resto.",
      "1",
      "",
      "",
      "Guardar o restante das perguntas quebra a regra 1."
    ],
    [
      "B",
      "Lucas perguntou «Por que o céu é azul?» e Ana explicou na hora por dois minutos.",
      "2",
      "",
      "",
      "Responder e explicar na hora quebra a regra 2."
    ],
    [
      "B",
      "Bia fez uma pergunta sobre vulcões. Cauã disse «essa não é interessante».",
      "2",
      "",
      "",
      "Julgar a pergunta quebra a regra 2."
    ],
    [
      "B",
      "Rafael perguntou «Peixes sentem dor?» e o grupo discutiu até o tempo acabar.",
      "2",
      "",
      "",
      "Parar para discutir quebra a regra 2."
    ],
    [
      "B",
      "Lara perguntou «O que as abelhas fazem no inverno?» e anotaram «Abelhas no inverno?».",
      "3",
      "",
      "",
      "A pergunta foi encurtada em vez de escrita exatamente."
    ],
    [
      "B",
      "Mateus perguntou «Por que torres altas não caem?» e anotaram «O que estabiliza torres?».",
      "3",
      "",
      "",
      "A frase original foi trocada ao anotar."
    ],
    [
      "B",
      "Sofia perguntou «Plantas dormem à noite?» e, para economizar espaço, anotaram «Plantas dormem?».",
      "3",
      "",
      "",
      "Abreviar por espaço descumpre a regra 3."
    ],
    [
      "B",
      "Clara disse «Desertos são frios à noite.» e anotaram exatamente assim.",
      "4",
      "",
      "",
      "A afirmação não foi transformada em pergunta."
    ],
    [
      "B",
      "Bruno disse «Moedas antigas valem muito.» e o grupo deixou sem mudar.",
      "4",
      "",
      "",
      "A afirmação continuou afirmação em vez de pergunta."
    ],
    [
      "C",
      "O rio da cidade transborda quase toda primavera.",
      "",
      "O rio transbordou na primavera passada?",
      "O que a cidade pode fazer para proteger as casas das enchentes?",
      ""
    ],
    [
      "C",
      "Alguns pássaros imitam o som de alarme de carro.",
      "",
      "Papagaios conseguem imitar alarme de carro?",
      "Por que um pássaro imitaria um som ouvido na cidade?",
      ""
    ],
    [
      "C",
      "O ônibus escolar costuma atrasar em dias de chuva.",
      "",
      "O ônibus escolar atrasou hoje de manhã?",
      "O que faz os ônibus atrasarem quando chove?",
      ""
    ],
    [
      "C",
      "O museu encontrou uma pintura escondida sob outra.",
      "",
      "Quantos anos tem a pintura escondida?",
      "Como alguém descobre uma pintura embaixo de outra?",
      ""
    ],
    [
      "C",
      "Muitas pessoas ouvem música enquanto estudam.",
      "",
      "A maioria da nossa turma estuda ouvindo música?",
      "Que efeito a música pode ter na memória durante o estudo?",
      ""
    ],
    [
      "C",
      "A biblioteca municipal agora empresta ferramentas além de livros.",
      "",
      "É possível pegar uma escada emprestada na biblioteca?",
      "Que outros itens uma biblioteca poderia emprestar?",
      ""
    ],
    [
      "C",
      "Alguns trens funcionam sem condutor.",
      "",
      "Existem trens sem condutor no nosso país?",
      "Do que as pessoas precisam para se sentir seguras sem condutor?",
      ""
    ],
    [
      "C",
      "A neve deixa a noite mais clara.",
      "",
      "Nevou na nossa cidade no último inverno?",
      "Por que a neve faz a noite parecer mais iluminada?",
      ""
    ],
    [
      "C",
      "Nossa rua não tem lugar para estacionar bicicletas.",
      "",
      "Existe algum bicicletário na nossa rua?",
      "Como a prefeitura poderia oferecer estacionamento seguro para bicicletas?",
      ""
    ],
    [
      "C",
      "O mel permanece próprio para consumo por muitos anos.",
      "",
      "O mel pode estragar?",
      "O que faz o mel durar tantos anos?",
      ""
    ],
    [
      "D",
      "Pinguins vivem no Polo Norte?",
      "open",
      "Como os pinguins se adaptam a lugares tão frios?",
      "O que aconteceria aos pinguins se o clima aquecesse?",
      ""
    ],
    [
      "D",
      "A peça da escola é na sexta-feira à noite?",
      "open",
      "O que envolve preparar uma peça de teatro escolar?",
      "Por que as escolas apresentam peças para as famílias?",
      ""
    ],
    [
      "D",
      "Você vai de bicicleta para a escola?",
      "open",
      "Por que alguns alunos vão de bicicleta e outros não?",
      "O que tornaria ir de bicicleta para a escola mais seguro?",
      ""
    ],
    [
      "D",
      "As pessoas usavam dinheiro de papel há mil anos?",
      "open",
      "Por que passaram a usar notas de papel além de moedas?",
      "Como o dinheiro pode mudar nos próximos cinquenta anos?",
      ""
    ],
    [
      "D",
      "O xadrez é jogado em um tabuleiro de 64 casas?",
      "open",
      "Quais habilidades desenvolvemos jogando xadrez?",
      "Por que o xadrez continua popular há tanto tempo?",
      ""
    ],
    [
      "D",
      "Por que as pessoas criam animais de estimação?",
      "closed",
      "Há mais gatos ou cachorros na nossa rua?",
      "Um peixe de aquário precisa de comida todos os dias?",
      ""
    ],
    [
      "D",
      "Como os vulcões se formam?",
      "closed",
      "Existe algum vulcão no nosso país?",
      "Algum desses vulcões ainda está ativo hoje?",
      ""
    ],
    [
      "D",
      "O que faz um bom capitão de equipe?",
      "closed",
      "Quem é o capitão da equipe da nossa turma este ano?",
      "O capitão escolhe quem joga cada partida?",
      ""
    ],
    [
      "D",
      "O que deixaria nosso pátio mais divertido?",
      "closed",
      "Nosso pátio tem brinquedo de escalada?",
      "Quantos bancos existem no nosso pátio?",
      ""
    ],
    [
      "D",
      "Como a fotografia mudou desde que foi inventada?",
      "closed",
      "Em que ano foi tirada a primeira fotografia?",
      "As primeiras fotografias eram em preto e branco?",
      ""
    ]
  ],
  "ru": [
    [
      "A",
      "Сколько лет самому старому дереву в парке?",
      "closed",
      "",
      "",
      "Можно ответить одним числом."
    ],
    [
      "A",
      "Умеет ли страус летать?",
      "closed",
      "",
      "",
      "Можно ответить «да» или «нет»."
    ],
    [
      "A",
      "Кто придумал новую вывеску у школьных ворот?",
      "closed",
      "",
      "",
      "Можно ответить одним именем."
    ],
    [
      "A",
      "Когда открывается выставка в городском зале?",
      "closed",
      "",
      "",
      "Можно ответить одной датой."
    ],
    [
      "A",
      "Где морские черепахи откладывают яйца?",
      "closed",
      "",
      "",
      "Можно ответить одним коротким фактом."
    ],
    [
      "A",
      "Плавает ли лёд в воде?",
      "closed",
      "",
      "",
      "Можно ответить «да» или «нет»."
    ],
    [
      "A",
      "Как называется самый большой океан на Земле?",
      "closed",
      "",
      "",
      "Можно ответить одним названием."
    ],
    [
      "A",
      "Класс поедет на экскурсию поездом или автобусом?",
      "closed",
      "",
      "",
      "Достаточно выбрать один из двух вариантов."
    ],
    [
      "A",
      "В каком году люди впервые высадились на Луне?",
      "closed",
      "",
      "",
      "Можно ответить одним годом."
    ],
    [
      "A",
      "Работает ли этот калькулятор без батареек?",
      "closed",
      "",
      "",
      "Можно ответить «да» или «нет»."
    ],
    [
      "A",
      "Что изменится в городе, если закроется единственный кинотеатр?",
      "open",
      "",
      "",
      "Нужно описать несколько возможных изменений."
    ],
    [
      "A",
      "Как класс может помочь новым ученикам почувствовать себя уютно?",
      "open",
      "",
      "",
      "Есть много возможных идей, а не один факт."
    ],
    [
      "A",
      "Чем видеозвонки отличаются от общения лицом к лицу?",
      "open",
      "",
      "",
      "Нужно объяснить несколько различий."
    ],
    [
      "A",
      "Почему некоторые песни надолго застревают в голове?",
      "open",
      "",
      "",
      "Требуется объяснить причину."
    ],
    [
      "A",
      "Что помогает команде сохранять спокойствие, когда она проигрывает?",
      "open",
      "",
      "",
      "Возможны разные ответы с объяснением."
    ],
    [
      "A",
      "Как можно повторно использовать стеклянные банки дома?",
      "open",
      "",
      "",
      "Существует множество вариантов ответа."
    ],
    [
      "A",
      "Каково жить там, где почти всю зиму темно?",
      "open",
      "",
      "",
      "Нужно описать разные стороны повседневной жизни."
    ],
    [
      "A",
      "Что происходит в школе, где нет звонков?",
      "open",
      "",
      "",
      "Нужно описать разные возможные изменения."
    ],
    [
      "A",
      "Что картина может рассказать нам о времени, когда её написали?",
      "open",
      "",
      "",
      "Есть много вариантов, требующих пояснения."
    ],
    [
      "A",
      "С какими проблемами столкнётся город без вывоза мусора месяц?",
      "open",
      "",
      "",
      "Нужно объяснить несколько возможных проблем."
    ],
    [
      "B",
      "Группа написала четыре вопроса. Олег сказал «хватит», и все бросили писать.",
      "1",
      "",
      "",
      "Слова «хватит» и остановка нарушают правило 1."
    ],
    [
      "B",
      "Аня придумала несколько вопросов, но сказала лишь один, а остальные оставила при себе.",
      "1",
      "",
      "",
      "Умолчание остальных вопросов нарушает правило 1."
    ],
    [
      "B",
      "Илья спросил «Почему небо голубое?», а Нина тут же две минуты объясняла ответ.",
      "2",
      "",
      "",
      "Немедленный ответ и объяснение нарушают правило 2."
    ],
    [
      "B",
      "Оля задала вопрос о вулканах. Дима сказал «он не очень интересный».",
      "2",
      "",
      "",
      "Оценка вопроса нарушает правило 2."
    ],
    [
      "B",
      "Максим спросил «Чувствуют ли рыбы боль?», и группа спорила до конца таймера.",
      "2",
      "",
      "",
      "Остановка ради спора нарушает правило 2."
    ],
    [
      "B",
      "Лиза спросила «Что делают пчёлы зимой?», а секретарь записал «Пчёлы зимой?».",
      "3",
      "",
      "",
      "Вопрос сократили вместо точной записи."
    ],
    [
      "B",
      "Антон спросил «Как высокие башни не падают?», а записали «Что держит башни устойчиво?».",
      "3",
      "",
      "",
      "Формулировку изменили при записи."
    ],
    [
      "B",
      "Майя спросила «Спят ли растения ночью?», а ради экономии места записали «Растения спят?».",
      "3",
      "",
      "",
      "Сокращение ради места нарушает правило 3."
    ],
    [
      "B",
      "Вера сказала «В пустыне ночью холодно.», и секретарь так и записал.",
      "4",
      "",
      "",
      "Утверждение не переделали в вопрос."
    ],
    [
      "B",
      "Егор сказал «Старинные монеты стоят дорого.», и фразу оставили без изменений.",
      "4",
      "",
      "",
      "Утверждение осталось без преобразования в вопрос."
    ],
    [
      "C",
      "Река нашего города разливается почти каждую весну.",
      "",
      "Разливалась ли река прошлой весной?",
      "Как город может защитить дома от весенних паводков?",
      ""
    ],
    [
      "C",
      "Некоторые птицы подражают звуку автомобильной сигнализации.",
      "",
      "Умеют ли попугаи подражать сигнализации?",
      "Зачем птице копировать городские звуки?",
      ""
    ],
    [
      "C",
      "Школьный автобус часто опаздывает в дождливые дни.",
      "",
      "Опоздал ли школьный автобус сегодня утром?",
      "Почему автобусы задерживаются во время дождя?",
      ""
    ],
    [
      "C",
      "В музее нашли картину, скрытую под другой картиной.",
      "",
      "Сколько лет скрытой картине?",
      "Как удаётся обнаружить картину под другим слоем краски?",
      ""
    ],
    [
      "C",
      "Многие люди слушают музыку во время учёбы.",
      "",
      "Большинство нашего класса учится под музыку?",
      "Как музыка влияет на запоминание учебного материала?",
      ""
    ],
    [
      "C",
      "Городская библиотека теперь выдаёт не только книги, но и инструменты.",
      "",
      "Можно ли взять в библиотеке стремянку?",
      "Какие ещё вещи могла бы выдавать библиотека?",
      ""
    ],
    [
      "C",
      "Некоторые поезда ходят без машиниста.",
      "",
      "Есть ли в нашей стране поезда без машиниста?",
      "Что нужно пассажирам, чтобы чувствовать себя безопасно без машиниста?",
      ""
    ],
    [
      "C",
      "Снег делает ночь светлее.",
      "",
      "Шёл ли снег в нашем городе прошлой зимой?",
      "Почему снег делает ночное небо светлее?",
      ""
    ],
    [
      "C",
      "На нашей улице негде оставить велосипеды.",
      "",
      "Есть ли велопарковка на нашей улице?",
      "Как город может создать безопасные места для велосипедов?",
      ""
    ],
    [
      "C",
      "Мёд может храниться съедобным много лет.",
      "",
      "Может ли мёд испортиться?",
      "Благодаря чему мёд хранится так долго?",
      ""
    ],
    [
      "D",
      "Живут ли пингвины на Северном полюсе?",
      "open",
      "Как пингвины приспособились к жизни в сильном холоде?",
      "Что произойдёт с пингвинами, если климат станет теплее?",
      ""
    ],
    [
      "D",
      "Школьный спектакль будет в пятницу вечером?",
      "open",
      "Что нужно для подготовки школьного спектакля?",
      "Зачем школы ставят спектакли для семей?",
      ""
    ],
    [
      "D",
      "Ты ездишь в школу на велосипеде?",
      "open",
      "Почему одни ученики ездят на велосипеде, а другие нет?",
      "Что сделало бы дорогу в школу на велосипеде безопаснее?",
      ""
    ],
    [
      "D",
      "Пользовались ли люди бумажными деньгами тысячу лет назад?",
      "open",
      "Почему люди начали использовать бумажные деньги вместо монет?",
      "Как деньги могут измениться за следующие пятьдесят лет?",
      ""
    ],
    [
      "D",
      "Играют ли в шахматы на доске из 64 клеток?",
      "open",
      "Какие навыки развивает игра в шахматы?",
      "Почему шахматы остаются популярными столько веков?",
      ""
    ],
    [
      "D",
      "Зачем люди заводят домашних животных?",
      "closed",
      "Кого чаще держат на нашей улице — кошек или собак?",
      "Нужно ли кормить аквариумную рыбку каждый день?",
      ""
    ],
    [
      "D",
      "Как образуются вулканы?",
      "closed",
      "Есть ли вулкан в нашей стране?",
      "Остались ли сегодня действующие вулканы?",
      ""
    ],
    [
      "D",
      "Каким должен быть хороший капитан команды?",
      "closed",
      "Кто капитан нашей школьной команды в этом году?",
      "Выбирает ли капитан состав на каждую игру?",
      ""
    ],
    [
      "D",
      "Как сделать школьную площадку интереснее?",
      "closed",
      "Есть ли на нашей площадке стенка для лазания?",
      "Сколько скамеек стоит на нашей площадке?",
      ""
    ],
    [
      "D",
      "Как изменилась фотография со времени её изобретения?",
      "closed",
      "В каком году был сделан первый снимок?",
      "Были ли первые фотографии чёрно-белыми?",
      ""
    ]
  ],
  "vi": [
    [
      "A",
      "Cây cổ thụ lâu đời nhất trong công viên bao nhiêu tuổi?",
      "closed",
      "",
      "",
      "Có thể trả lời bằng một con số."
    ],
    [
      "A",
      "Đà điểu có biết bay không?",
      "closed",
      "",
      "",
      "Có thể trả lời có hoặc không."
    ],
    [
      "A",
      "Ai đã thiết kế tấm biển mới ở cổng trường?",
      "closed",
      "",
      "",
      "Có thể trả lời bằng một cái tên."
    ],
    [
      "A",
      "Triển lãm nghệ thuật ở nhà văn hóa mở cửa ngày nào?",
      "closed",
      "",
      "",
      "Có thể trả lời bằng một ngày cụ thể."
    ],
    [
      "A",
      "Rùa biển đẻ trứng ở đâu?",
      "closed",
      "",
      "",
      "Có thể trả lời bằng một thông tin ngắn."
    ],
    [
      "A",
      "Nước đá có nổi trên mặt nước không?",
      "closed",
      "",
      "",
      "Có thể trả lời có hoặc không."
    ],
    [
      "A",
      "Đại dương lớn nhất trên Trái Đất tên là gì?",
      "closed",
      "",
      "",
      "Có thể trả lời bằng một tên riêng."
    ],
    [
      "A",
      "Chuyến dã ngoại của lớp sẽ đi bằng tàu hỏa hay xe buýt?",
      "closed",
      "",
      "",
      "Chỉ cần chọn một trong hai phương án."
    ],
    [
      "A",
      "Con người đặt chân lên Mặt Trăng lần đầu vào năm nào?",
      "closed",
      "",
      "",
      "Có thể trả lời bằng một năm."
    ],
    [
      "A",
      "Chiếc máy tính này có hoạt động không cần pin không?",
      "closed",
      "",
      "",
      "Có thể trả lời có hoặc không."
    ],
    [
      "A",
      "Điều gì sẽ thay đổi nếu rạp chiếu phim duy nhất của thị trấn đóng cửa?",
      "open",
      "",
      "",
      "Cần mô tả nhiều thay đổi có thể xảy ra."
    ],
    [
      "A",
      "Lớp học có thể làm gì để giúp học sinh mới thấy thân thiện?",
      "open",
      "",
      "",
      "Có nhiều cách trả lời khác nhau, không chỉ một đáp án."
    ],
    [
      "A",
      "Gọi video khác gì so với trò chuyện trực tiếp?",
      "open",
      "",
      "",
      "Cần giải thích nhiều điểm khác biệt."
    ],
    [
      "A",
      "Tại sao một số bài hát lại cứ vang mãi trong đầu chúng ta?",
      "open",
      "",
      "",
      "Cần giải thích lý do."
    ],
    [
      "A",
      "Điều gì giúp một đội giữ bình tĩnh khi đang bị dẫn trước?",
      "open",
      "",
      "",
      "Có nhiều câu trả lời và đều cần giải thích."
    ],
    [
      "A",
      "Có những cách nào để tái sử dụng lọ thủy tinh ở nhà?",
      "open",
      "",
      "",
      "Có rất nhiều ý tưởng khả thi."
    ],
    [
      "A",
      "Cuộc sống ở nơi tối gần như suốt mùa đông sẽ ra sao?",
      "open",
      "",
      "",
      "Cần mô tả nhiều khía cạnh đời sống."
    ],
    [
      "A",
      "Điều gì xảy ra ở một ngôi trường không dùng chuông báo giờ?",
      "open",
      "",
      "",
      "Cần mô tả nhiều thay đổi có thể có."
    ],
    [
      "A",
      "Một bức tranh có thể cho ta biết gì về thời đại nó ra đời?",
      "open",
      "",
      "",
      "Có nhiều hướng giải thích khác nhau."
    ],
    [
      "A",
      "Thành phố sẽ gặp vấn đề gì nếu không thu gom rác suốt một tháng?",
      "open",
      "",
      "",
      "Cần giải thích nhiều vấn đề có thể phát sinh."
    ],
    [
      "B",
      "Nhóm mới có bốn câu hỏi. Minh nói «đủ rồi» và cả nhóm ngừng viết.",
      "1",
      "",
      "",
      "Nói «đủ rồi» và ngừng viết vi phạm quy tắc 1."
    ],
    [
      "B",
      "Lan nghĩ ra nhiều câu hỏi nhưng chỉ nói một câu rồi giữ lại phần còn lại.",
      "1",
      "",
      "",
      "Chỉ chia sẻ một câu hỏi vi phạm quy tắc 1."
    ],
    [
      "B",
      "Nam hỏi «Vì sao bầu trời màu xanh?» và Hà lập tức giải thích suốt hai phút.",
      "2",
      "",
      "",
      "Trả lời và giải thích ngay vi phạm quy tắc 2."
    ],
    [
      "B",
      "Mai hỏi về núi lửa. Huy bảo «câu đó không thú vị lắm».",
      "2",
      "",
      "",
      "Đánh giá câu hỏi vi phạm quy tắc 2."
    ],
    [
      "B",
      "Khoa hỏi «Cá có biết đau không?» và cả nhóm tranh luận đến hết giờ.",
      "2",
      "",
      "",
      "Dừng lại tranh luận vi phạm quy tắc 2."
    ],
    [
      "B",
      "Chi hỏi «Ong làm gì vào mùa đông?» nhưng thư ký chỉ ghi «Ong mùa đông?».",
      "3",
      "",
      "",
      "Rút gọn câu hỏi thay vì ghi nguyên văn vi phạm quy tắc 3."
    ],
    [
      "B",
      "Tuấn hỏi «Sao tháp cao không đổ?» nhưng thư ký sửa thành «Điều gì giữ tháp vững?».",
      "3",
      "",
      "",
      "Tự ý đổi cách diễn đạt vi phạm quy tắc 3."
    ],
    [
      "B",
      "Vy hỏi «Cây có ngủ ban đêm không?» và để tiết kiệm chỗ, thư ký ghi «Cây ngủ?».",
      "3",
      "",
      "",
      "Viết tắt cho gọn vi phạm quy tắc 3."
    ],
    [
      "B",
      "Thảo nói «Sa mạc rất lạnh vào ban đêm.» và thư ký chép nguyên câu đó.",
      "4",
      "",
      "",
      "Chưa đổi câu trần thuật thành câu hỏi."
    ],
    [
      "B",
      "Đức nói «Tiền xu cổ rất có giá trị.» và cả nhóm giữ nguyên không đổi.",
      "4",
      "",
      "",
      "Giữ nguyên câu trần thuật vi phạm quy tắc 4."
    ],
    [
      "C",
      "Con sông ở thị trấn gần như mùa xuân nào cũng ngập.",
      "",
      "Mùa xuân vừa rồi con sông có ngập không?",
      "Thị trấn có thể làm gì để bảo vệ nhà cửa khỏi lũ lụt?",
      ""
    ],
    [
      "C",
      "Một số loài chim có thể bắt chước tiếng còi báo động ô tô.",
      "",
      "Vẹt có bắt chước được tiếng báo động ô tô không?",
      "Tại sao chim lại bắt chước âm thanh trong thành phố?",
      ""
    ],
    [
      "C",
      "Xe buýt trường thường đến muộn vào những ngày mưa.",
      "",
      "Sáng nay xe buýt trường có đến muộn không?",
      "Điều gì khiến xe buýt hay bị trễ khi trời mưa?",
      ""
    ],
    [
      "C",
      "Bảo tàng phát hiện một bức tranh ẩn dưới bức tranh khác.",
      "",
      "Bức tranh bị ẩn bao nhiêu năm tuổi?",
      "Người ta phát hiện tranh ẩn dưới lớp sơn khác bằng cách nào?",
      ""
    ],
    [
      "C",
      "Nhiều người nghe nhạc trong lúc học bài.",
      "",
      "Đa số lớp mình có nghe nhạc khi học không?",
      "Âm nhạc ảnh hưởng thế nào đến khả năng ghi nhớ khi học?",
      ""
    ],
    [
      "C",
      "Thư viện thành phố nay cho mượn cả dụng cụ ngoài sách.",
      "",
      "Người dân có thể mượn thang ở thư viện không?",
      "Thư viện có thể cho mượn thêm những vật dụng nào khác?",
      ""
    ],
    [
      "C",
      "Một số đoàn tàu có thể chạy không cần người lái.",
      "",
      "Nước ta đã có tàu chạy không cần người lái chưa?",
      "Hành khách cần điều gì để yên tâm trên tàu không người lái?",
      ""
    ],
    [
      "C",
      "Tuyết có thể khiến ban đêm trông sáng hơn.",
      "",
      "Mùa đông năm ngoái nơi này có tuyết rơi không?",
      "Tại sao tuyết lại làm bầu trời đêm trông sáng hơn?",
      ""
    ],
    [
      "C",
      "Con phố của chúng tôi không có chỗ để xe đạp.",
      "",
      "Trên phố có giá để xe đạp nào không?",
      "Địa phương có thể làm gì để tạo chỗ để xe đạp an toàn?",
      ""
    ],
    [
      "C",
      "Mật ong có thể giữ ăn được trong nhiều năm.",
      "",
      "Mật ong có thể bị hỏng không?",
      "Điều gì giúp mật ong bảo quản được lâu như vậy?",
      ""
    ],
    [
      "D",
      "Chim cánh cụt có sống ở Bắc Cực không?",
      "open",
      "Chim cánh cụt thích nghi với vùng cực lạnh bằng cách nào?",
      "Điều gì sẽ xảy ra với chim cánh cụt nếu môi trường ấm lên?",
      ""
    ],
    [
      "D",
      "Vở kịch của trường diễn ra vào tối thứ Sáu phải không?",
      "open",
      "Cần chuẩn bị những gì cho một vở kịch học đường?",
      "Tại sao các trường thường tổ chức diễn kịch cho phụ huynh xem?",
      ""
    ],
    [
      "D",
      "Bạn có đạp xe đến trường không?",
      "open",
      "Vì sao có bạn đạp xe đi học còn bạn khác thì không?",
      "Điều gì sẽ giúp việc đạp xe đến trường an toàn hơn?",
      ""
    ],
    [
      "D",
      "Một nghìn năm trước con người đã dùng tiền giấy chưa?",
      "open",
      "Tại sao con người bắt đầu dùng tiền giấy thay cho tiền xu?",
      "Tiền tệ có thể thay đổi thế nào trong năm mươi năm tới?",
      ""
    ],
    [
      "D",
      "Cờ vua có chơi trên bàn 64 ô không?",
      "open",
      "Chơi cờ vua giúp rèn luyện những kỹ năng nào?",
      "Tại sao cờ vua vẫn phổ biến suốt hàng trăm năm?",
      ""
    ],
    [
      "D",
      "Tại sao mọi người thích nuôi thú cưng?",
      "closed",
      "Trên phố mình nhà nuôi chó hay nuôi mèo nhiều hơn?",
      "Cá cảnh có cần cho ăn mỗi ngày không?",
      ""
    ],
    [
      "D",
      "Núi lửa hình thành như thế nào?",
      "closed",
      "Ở nước ta có ngọn núi lửa nào không?",
      "Hiện nay có núi lửa nào vẫn đang hoạt động không?",
      ""
    ],
    [
      "D",
      "Điều gì tạo nên một đội trưởng giỏi?",
      "closed",
      "Năm nay ai là đội trưởng đội bóng của lớp?",
      "Đội trưởng có chọn người ra sân từng trận không?",
      ""
    ],
    [
      "D",
      "Làm sao để sân chơi trường mình vui hơn?",
      "closed",
      "Sân chơi trường mình có khung leo trèo không?",
      "Sân chơi có bao nhiêu chiếc ghế đá?",
      ""
    ],
    [
      "D",
      "Nhiếp ảnh đã thay đổi thế nào từ khi ra đời?",
      "closed",
      "Bức ảnh đầu tiên được chụp vào năm nào?",
      "Những bức ảnh đầu tiên có phải là ảnh đen trắng không?",
      ""
    ]
  ],
  "id": [
    [
      "A",
      "Berapa umur pohon tertua di taman kota?",
      "closed",
      "",
      "",
      "Bisa dijawab dengan satu angka."
    ],
    [
      "A",
      "Apakah burung unta bisa terbang?",
      "closed",
      "",
      "",
      "Bisa dijawab ya atau tidak."
    ],
    [
      "A",
      "Siapa yang merancang papan nama baru di gerbang sekolah?",
      "closed",
      "",
      "",
      "Bisa dijawab dengan satu nama."
    ],
    [
      "A",
      "Kapan pameran seni di balai kota dibuka?",
      "closed",
      "",
      "",
      "Bisa dijawab dengan satu tanggal."
    ],
    [
      "A",
      "Di mana penyu laut bertelur?",
      "closed",
      "",
      "",
      "Bisa dijawab dengan satu fakta singkat."
    ],
    [
      "A",
      "Apakah es mengapung di atas air?",
      "closed",
      "",
      "",
      "Bisa dijawab ya atau tidak."
    ],
    [
      "A",
      "Apa nama samudra terbesar di Bumi?",
      "closed",
      "",
      "",
      "Bisa dijawab dengan satu nama."
    ],
    [
      "A",
      "Apakah karyawisata kelas naik kereta atau naik bus?",
      "closed",
      "",
      "",
      "Cukup memilih salah satu dari dua pilihan."
    ],
    [
      "A",
      "Pada tahun berapa manusia pertama kali mendarat di Bulan?",
      "closed",
      "",
      "",
      "Bisa dijawab dengan satu tahun."
    ],
    [
      "A",
      "Apakah kalkulator ini bisa menyala tanpa baterai?",
      "closed",
      "",
      "",
      "Bisa dijawab ya atau tidak."
    ],
    [
      "A",
      "Apa yang berubah di kota jika satu-satunya bioskop tutup?",
      "open",
      "",
      "",
      "Perlu menjelaskan beberapa kemungkinan perubahan."
    ],
    [
      "A",
      "Apa yang bisa dilakukan kelas agar siswa baru merasa nyaman?",
      "open",
      "",
      "",
      "Ada banyak gagasan, bukan satu fakta saja."
    ],
    [
      "A",
      "Apa perbedaan panggilan video dibandingkan berbicara tatap muka?",
      "open",
      "",
      "",
      "Perlu menjelaskan beberapa perbedaan."
    ],
    [
      "A",
      "Mengapa beberapa lagu terus terngiang di kepala kita?",
      "open",
      "",
      "",
      "Perlu menjelaskan alasannya."
    ],
    [
      "A",
      "Apa yang membantu tim tetap tenang saat sedang tertinggal skor?",
      "open",
      "",
      "",
      "Ada banyak jawaban yang perlu penjelasan."
    ],
    [
      "A",
      "Bagaimana cara memanfaatkan kembali toples kaca di rumah?",
      "open",
      "",
      "",
      "Ada banyak cara yang mungkin dilakukan."
    ],
    [
      "A",
      "Seperti apa hidup di tempat yang gelap hampir sepanjang musim dingin?",
      "open",
      "",
      "",
      "Perlu menggambarkan banyak sisi kehidupan."
    ],
    [
      "A",
      "Apa yang terjadi di sekolah yang tidak memakai bel pergantian jam?",
      "open",
      "",
      "",
      "Perlu menjelaskan berbagai perubahan yang mungkin muncul."
    ],
    [
      "A",
      "Apa yang bisa diceritakan lukisan tentang zamannya dibuat?",
      "open",
      "",
      "",
      "Ada banyak jawaban yang membutuhkan penjelasan."
    ],
    [
      "A",
      "Masalah apa yang dihadapi kota jika sampah tidak diangkut sebulan?",
      "open",
      "",
      "",
      "Perlu menjelaskan beberapa masalah yang mungkin timbul."
    ],
    [
      "B",
      "Kelompok baru menulis empat pertanyaan. Budi berkata «sudah cukup» lalu semua berhenti.",
      "1",
      "",
      "",
      "Berkata «sudah cukup» dan berhenti melanggar aturan 1."
    ],
    [
      "B",
      "Siti memikirkan banyak pertanyaan tetapi hanya menyebut satu saja.",
      "1",
      "",
      "",
      "Hanya menyampaikan satu pertanyaan melanggar aturan 1."
    ],
    [
      "B",
      "Andi bertanya «Mengapa langit biru?» dan Rani langsung menjelaskannya dua menit.",
      "2",
      "",
      "",
      "Langsung menjawab dan menjelaskan melanggar aturan 2."
    ],
    [
      "B",
      "Dewi bertanya soal gunung berapi. Raka berkata «pertanyaan itu tidak menarik».",
      "2",
      "",
      "",
      "Menilai pertanyaan melanggar aturan 2."
    ],
    [
      "B",
      "Fajar bertanya «Apakah ikan merasa sakit?» lalu kelompok berdebat sampai waktu habis.",
      "2",
      "",
      "",
      "Berhenti untuk berdebat melanggar aturan 2."
    ],
    [
      "B",
      "Nadia bertanya «Apa yang dilakukan lebah saat musim dingin?» lalu dicatat «Lebah musim dingin?».",
      "3",
      "",
      "",
      "Memendekkan pertanyaan melanggar aturan 3."
    ],
    [
      "B",
      "Bayu bertanya «Mengapa menara tinggi tidak roboh?» lalu diubah menjadi «Apa penopang menara?».",
      "3",
      "",
      "",
      "Mengubah susunan kata asli melanggar aturan 3."
    ],
    [
      "B",
      "Maya bertanya «Apakah tanaman tidur malam hari?» dan demi hemat tempat ditulis «Tanaman tidur?».",
      "3",
      "",
      "",
      "Menyingkat demi tempat melanggar aturan 3."
    ],
    [
      "B",
      "Lina berkata «Gurun sangat dingin saat malam.» dan pencatat menulisnya apa adanya.",
      "4",
      "",
      "",
      "Pernyataan tidak diubah menjadi pertanyaan."
    ],
    [
      "B",
      "Tono berkata «Koin kuno sangat berharga.» dan kelompok membiarkannya tanpa diubah.",
      "4",
      "",
      "",
      "Pernyataan dibiarkan begitu saja melanggar aturan 4."
    ],
    [
      "C",
      "Sungai di kota kami hampir selalu meluap setiap musim hujan.",
      "",
      "Apakah sungai meluap pada musim hujan lalu?",
      "Apa yang bisa dilakukan kota untuk melindungi rumah dari banjir?",
      ""
    ],
    [
      "C",
      "Beberapa burung dapat menirukan suara alarm mobil.",
      "",
      "Apakah burung beo bisa meniru alarm mobil?",
      "Mengapa burung menirukan suara yang didengarnya di kota?",
      ""
    ],
    [
      "C",
      "Bus sekolah sering terlambat saat hari hujan.",
      "",
      "Apakah bus sekolah terlambat pagi ini?",
      "Apa yang membuat bus sering terlambat ketika hujan?",
      ""
    ],
    [
      "C",
      "Museum menemukan lukisan tersembunyi di balik lukisan lain.",
      "",
      "Berapa usia lukisan yang tersembunyi itu?",
      "Bagaimana cara menemukan lukisan di balik lapisan cat lain?",
      ""
    ],
    [
      "C",
      "Banyak orang mendengarkan musik sambil belajar.",
      "",
      "Apakah sebagian besar kelas kita belajar sambil mendengar musik?",
      "Apa pengaruh musik terhadap daya ingat saat belajar?",
      ""
    ],
    [
      "C",
      "Perpustakaan kota kini juga meminjamkan perkakas selain buku.",
      "",
      "Apakah warga boleh meminjam tangga di perpustakaan?",
      "Barang apa lagi yang cocok dipinjamkan perpustakaan?",
      ""
    ],
    [
      "C",
      "Beberapa kereta api dapat berjalan tanpa masinis.",
      "",
      "Apakah ada kereta tanpa masinis di negara kita?",
      "Apa yang dibutuhkan penumpang agar merasa aman tanpa masinis?",
      ""
    ],
    [
      "C",
      "Salju dapat membuat malam tampak lebih terang.",
      "",
      "Apakah turun salju di kota pegunungan itu tahun lalu?",
      "Mengapa salju membuat suasana malam tampak lebih terang?",
      ""
    ],
    [
      "C",
      "Jalan kami tidak memiliki tempat parkir sepeda.",
      "",
      "Apakah ada rak sepeda di sekitar jalan kami?",
      "Bagaimana cara menyediakan tempat parkir sepeda yang aman di sini?",
      ""
    ],
    [
      "C",
      "Madu tetap layak dikonsumsi selama bertahun-tahun.",
      "",
      "Apakah madu bisa basi?",
      "Apa yang membuat madu dapat bertahan sangat lama?",
      ""
    ],
    [
      "D",
      "Apakah penguin hidup di Kutub Utara?",
      "open",
      "Bagaimana penguin beradaptasi di tempat yang sangat dingin?",
      "Apa yang terjadi pada penguin jika habitatnya makin hangat?",
      ""
    ],
    [
      "D",
      "Apakah pentas drama sekolah diadakan Jumat malam?",
      "open",
      "Apa saja yang perlu disiapkan untuk pentas drama sekolah?",
      "Mengapa sekolah mengadakan pentas drama untuk keluarga?",
      ""
    ],
    [
      "D",
      "Apakah kamu naik sepeda ke sekolah?",
      "open",
      "Mengapa sebagian siswa bersepeda ke sekolah dan sebagian tidak?",
      "Apa yang bisa membuat bersepeda ke sekolah lebih aman?",
      ""
    ],
    [
      "D",
      "Apakah orang memakai uang kertas seribu tahun lalu?",
      "open",
      "Mengapa orang mulai memakai uang kertas selain koin?",
      "Bagaimana bentuk uang dapat berubah lima puluh tahun ke depan?",
      ""
    ],
    [
      "D",
      "Apakah catur dimainkan di papan berisi 64 kotak?",
      "open",
      "Keterampilan apa yang terlatih saat bermain catur?",
      "Mengapa catur tetap populer selama berabad-abad?",
      ""
    ],
    [
      "D",
      "Mengapa orang memelihara hewan peliharaan?",
      "closed",
      "Di jalan kita lebih banyak yang memelihara kucing atau anjing?",
      "Apakah ikan hias perlu diberi makan setiap hari?",
      ""
    ],
    [
      "D",
      "Bagaimana gunung berapi terbentuk?",
      "closed",
      "Apakah ada gunung berapi di negara kita?",
      "Apakah ada gunung berapi yang masih aktif hari ini?",
      ""
    ],
    [
      "D",
      "Apa yang membuat seseorang menjadi kapten tim yang baik?",
      "closed",
      "Siapa kapten tim kelas kita tahun ini?",
      "Apakah kapten memilih pemain di setiap pertandingan?",
      ""
    ],
    [
      "D",
      "Apa yang bisa membuat lapangan bermain kita lebih seru?",
      "closed",
      "Apakah lapangan kita punya panjat dinding?",
      "Berapa banyak bangku di lapangan bermain kita?",
      ""
    ],
    [
      "D",
      "Bagaimana fotografi berubah sejak pertama kali ditemukan?",
      "closed",
      "Pada tahun berapa foto pertama diambil?",
      "Apakah foto-foto pertama berwarna hitam putih?",
      ""
    ]
  ],
  "it": [
    [
      "A",
      "Quanti anni ha l'albero più vecchio del parco cittadino?",
      "closed",
      "",
      "",
      "Si può rispondere con un solo numero."
    ],
    [
      "A",
      "Uno struzzo può volare?",
      "closed",
      "",
      "",
      "Si può rispondere con sì o no."
    ],
    [
      "A",
      "Chi ha disegnato la nuova insegna della scuola?",
      "closed",
      "",
      "",
      "Si può rispondere con un solo nome."
    ],
    [
      "A",
      "Quando apre la mostra d'arte in municipio?",
      "closed",
      "",
      "",
      "Si può rispondere con una sola data."
    ],
    [
      "A",
      "Dove depongono le uova le tartarughe marine?",
      "closed",
      "",
      "",
      "Si può rispondere con un breve fatto."
    ],
    [
      "A",
      "Il ghiaccio galleggia sull'acqua?",
      "closed",
      "",
      "",
      "Si può rispondere con sì o no."
    ],
    [
      "A",
      "Qual è il nome dell'oceano più grande della Terra?",
      "closed",
      "",
      "",
      "Si può rispondere con un solo nome."
    ],
    [
      "A",
      "La gita scolastica sarà in treno o in autobus?",
      "closed",
      "",
      "",
      "Basta scegliere una delle due opzioni."
    ],
    [
      "A",
      "In che anno l'uomo è sbarcato sulla Luna per la prima volta?",
      "closed",
      "",
      "",
      "Si può rispondere con un solo anno."
    ],
    [
      "A",
      "Questa calcolatrice funziona senza batterie?",
      "closed",
      "",
      "",
      "Si può rispondere con sì o no."
    ],
    [
      "A",
      "Cosa cambierebbe in città se chiudesse l'unico cinema?",
      "open",
      "",
      "",
      "Richiede di descrivere diversi cambiamenti possibili."
    ],
    [
      "A",
      "Cosa può fare una classe per accogliere nuovi compagni?",
      "open",
      "",
      "",
      "Ci sono molte risposte possibili, non un solo dato."
    ],
    [
      "A",
      "In cosa le videochiamate differiscono dal parlare di persona?",
      "open",
      "",
      "",
      "Richiede di spiegare diverse differenze."
    ],
    [
      "A",
      "Perché alcune canzoni ci restano in testa a lungo?",
      "open",
      "",
      "",
      "Richiede di spiegare un motivo."
    ],
    [
      "A",
      "Cosa aiuta una squadra a restare calma quando sta perdendo?",
      "open",
      "",
      "",
      "Ammette varie risposte che richiedono spiegazione."
    ],
    [
      "A",
      "In quali modi si possono riutilizzare i barattoli di vetro a casa?",
      "open",
      "",
      "",
      "Ci sono molte idee possibili."
    ],
    [
      "A",
      "Com'è vivere dove resta buio quasi tutto l'inverno?",
      "open",
      "",
      "",
      "Richiede di descrivere molti aspetti quotidiani."
    ],
    [
      "A",
      "Cosa succede in una scuola che non usa la campanella?",
      "open",
      "",
      "",
      "Richiede di descrivere vari cambiamenti possibili."
    ],
    [
      "A",
      "Cosa può dirci un dipinto sull'epoca in cui fu creato?",
      "open",
      "",
      "",
      "Ci sono molte risposte che vanno spiegate."
    ],
    [
      "A",
      "Quali problemi avrebbe una città senza raccolta rifiuti per un mese?",
      "open",
      "",
      "",
      "Richiede di spiegare diversi problemi possibili."
    ],
    [
      "B",
      "Il gruppo aveva quattro domande. Luca disse «basta così» e tutti smisero.",
      "1",
      "",
      "",
      "Dire «basta così» e fermarsi viola la regola 1."
    ],
    [
      "B",
      "Giulia pensò a molte domande ma ne condivise solo una.",
      "1",
      "",
      "",
      "Condividere solo una domanda viola la regola 1."
    ],
    [
      "B",
      "Marco chiese «Perché il cielo è blu?» e Sara lo spiegò subito per due minuti.",
      "2",
      "",
      "",
      "Rispondere e spiegare subito viola la regola 2."
    ],
    [
      "B",
      "Elena fece una domanda sui vulcani. Matteo disse «non è molto interessante».",
      "2",
      "",
      "",
      "Giudicare la domanda viola la regola 2."
    ],
    [
      "B",
      "Davide chiese «I pesci provano dolore?» e il gruppo discusse fino allo scadere del tempo.",
      "2",
      "",
      "",
      "Fermarsi a discutere viola la regola 2."
    ],
    [
      "B",
      "Chiara chiese «Cosa fanno le api in inverno?» e si scrisse solo «Api in inverno?».",
      "3",
      "",
      "",
      "Accorciare la domanda viola la regola 3."
    ],
    [
      "B",
      "Paolo chiese «Come fanno le torri alte a non cadere?» e scrissero «Cosa rende stabili le torri?».",
      "3",
      "",
      "",
      "Cambiare le parole originali viola la regola 3."
    ],
    [
      "B",
      "Sofia chiese «Le piante dormono di notte?» e per spazio scrissero «Piante dormono?».",
      "3",
      "",
      "",
      "Abbreviare per risparmiare spazio viola la regola 3."
    ],
    [
      "B",
      "Anna disse «I deserti sono freddi di notte.» e lo trascrissero così com'era.",
      "4",
      "",
      "",
      "L'affermazione non è stata trasformata in domanda."
    ],
    [
      "B",
      "Giacomo disse «Le monete antiche valgono molto.» e il gruppo la lasciò immutata.",
      "4",
      "",
      "",
      "L'affermazione non è diventata una domanda."
    ],
    [
      "C",
      "Il fiume della nostra città esonda quasi ogni primavera.",
      "",
      "Il fiume è esondato la scorsa primavera?",
      "Cosa può fare la città per proteggere le case dalle piene?",
      ""
    ],
    [
      "C",
      "Alcuni uccelli imitano il suono di un antifurto per auto.",
      "",
      "I pappagalli possono imitare un antifurto per auto?",
      "Perché un uccello imita un rumore sentito in città?",
      ""
    ],
    [
      "C",
      "Lo scuolabus arriva spesso in ritardo nei giorni di pioggia.",
      "",
      "Lo scuolabus era in ritardo stamattina?",
      "Cosa fa ritardare gli autobus quando piove?",
      ""
    ],
    [
      "C",
      "Il museo ha scoperto un dipinto nascosto sotto un altro.",
      "",
      "Quanti anni ha il dipinto nascosto?",
      "Come si riesce a scoprire un dipinto sotto un altro strato?",
      ""
    ],
    [
      "C",
      "Molte persone ascoltano musica mentre studiano.",
      "",
      "La maggior parte della nostra classe studia con la musica?",
      "Quale effetto può avere la musica sulla memoria nello studio?",
      ""
    ],
    [
      "C",
      "La biblioteca comunale ora presta anche attrezzi oltre ai libri.",
      "",
      "Si può prendere in prestito una scala in biblioteca?",
      "Quali altri oggetti potrebbe prestare una biblioteca?",
      ""
    ],
    [
      "C",
      "Alcuni treni viaggiano senza macchinista.",
      "",
      "Esistono treni senza macchinista nel nostro Paese?",
      "Cosa serve ai passeggeri per sentirsi sicuri senza macchinista?",
      ""
    ],
    [
      "C",
      "La neve rende la notte più luminosa.",
      "",
      "Ha nevicato nella nostra città lo scorso inverno?",
      "Perché la neve fa sembrare la notte più chiara?",
      ""
    ],
    [
      "C",
      "Nella nostra via non c'è posto per parcheggiare le bici.",
      "",
      "C'è una rastrelliera per bici nella nostra via?",
      "Cosa potrebbe fare il comune per parcheggiare le bici in sicurezza?",
      ""
    ],
    [
      "C",
      "Il miele può restare commestibile per molti anni.",
      "",
      "Il miele può andare a male?",
      "Cosa permette al miele di conservarsi così a lungo?",
      ""
    ],
    [
      "D",
      "I pinguini vivono al Polo Nord?",
      "open",
      "Come si adattano i pinguini ai climi gelidi?",
      "Cosa accadrebbe ai pinguini se il loro habitat si riscaldasse?",
      ""
    ],
    [
      "D",
      "La recita scolastica è venerdì sera?",
      "open",
      "Cosa serve per preparare una recita scolastica?",
      "Perché le scuole organizzano recite per le famiglie?",
      ""
    ],
    [
      "D",
      "Vai a scuola in bicicletta?",
      "open",
      "Perché alcuni studenti vanno in bici e altri no?",
      "Cosa renderebbe più sicuro andare a scuola in bicicletta?",
      ""
    ],
    [
      "D",
      "Si usava la carta moneta mille anni fa?",
      "open",
      "Perché si iniziò a usare la carta moneta oltre alle monete?",
      "Come potrebbe cambiare il denaro nei prossimi cinquant'anni?",
      ""
    ],
    [
      "D",
      "Gli scacchi si giocano su una scacchiera di 64 caselle?",
      "open",
      "Quali capacità si sviluppano giocando a scacchi?",
      "Perché gli scacchi restano popolari da così tanto tempo?",
      ""
    ],
    [
      "D",
      "Perché le persone tengono animali domestici?",
      "closed",
      "Nella nostra via ci sono più gatti o più cani?",
      "Un pesce rosso ha bisogno di cibo ogni giorno?",
      ""
    ],
    [
      "D",
      "Come si formano i vulcani?",
      "closed",
      "C'è un vulcano nel nostro Paese?",
      "Alcuni vulcani sono ancora attivi oggi?",
      ""
    ],
    [
      "D",
      "Cosa rende bravo un capitano di squadra?",
      "closed",
      "Chi è il capitano della nostra squadra quest'anno?",
      "Il capitano decide chi gioca in ogni partita?",
      ""
    ],
    [
      "D",
      "Cosa renderebbe più divertente il nostro cortile?",
      "closed",
      "Il nostro cortile ha una struttura per arrampicarsi?",
      "Quante panchine ci sono nel nostro cortile?",
      ""
    ],
    [
      "D",
      "Come è cambiata la fotografia dalla sua invenzione?",
      "closed",
      "In che anno fu scattata la prima fotografia?",
      "Le prime fotografie erano in bianco e nero?",
      ""
    ]
  ],
  "pl": [
    [
      "A",
      "Ile lat ma najstarsze drzewo w parku miejskim?",
      "closed",
      "",
      "",
      "Można odpowiedzieć jedną liczbą."
    ],
    [
      "A",
      "Czy struś potrafi latać?",
      "closed",
      "",
      "",
      "Można odpowiedzieć tak lub nie."
    ],
    [
      "A",
      "Kto zaprojektował nowy szyld przy wejściu do szkoły?",
      "closed",
      "",
      "",
      "Można odpowiedzieć jednym nazwiskiem."
    ],
    [
      "A",
      "Kiedy otwiera się wystawa sztuki w ratuszu?",
      "closed",
      "",
      "",
      "Można odpowiedzieć jedną datą."
    ],
    [
      "A",
      "Gdzie żółwie morskie składają jaja?",
      "closed",
      "",
      "",
      "Można odpowiedzieć krótkim faktem."
    ],
    [
      "A",
      "Czy lód unosi się na wodzie?",
      "closed",
      "",
      "",
      "Można odpowiedzieć tak lub nie."
    ],
    [
      "A",
      "Jak nazywa się największy ocean na Ziemi?",
      "closed",
      "",
      "",
      "Można odpowiedzieć jedną nazwą."
    ],
    [
      "A",
      "Czy wycieczka klasowa pojedzie pociągiem czy autobusem?",
      "closed",
      "",
      "",
      "Wystarczy wybrać jedną z dwóch opcji."
    ],
    [
      "A",
      "W którym roku ludzie po raz pierwszy wylądowali na Księżycu?",
      "closed",
      "",
      "",
      "Można odpowiedzieć jednym rokiem."
    ],
    [
      "A",
      "Czy ten kalkulator działa bez baterii?",
      "closed",
      "",
      "",
      "Można odpowiedzieć tak lub nie."
    ],
    [
      "A",
      "Co zmieniłoby się w mieście, gdyby zamknięto jedyne kino?",
      "open",
      "",
      "",
      "Wymaga opisania kilku możliwych zmian."
    ],
    [
      "A",
      "Co klasa może zrobić, aby nowi uczniowie czuli się mile widziani?",
      "open",
      "",
      "",
      "Jest wiele możliwych pomysłów, nie jedna odpowiedź."
    ],
    [
      "A",
      "Czym rozmowy wideo różnią się od rozmowy twarzą w twarz?",
      "open",
      "",
      "",
      "Wymaga wyjaśnienia kilku różnic."
    ],
    [
      "A",
      "Dlaczego niektóre piosenki na długo zostają w głowie?",
      "open",
      "",
      "",
      "Wymaga wyjaśnienia przyczyny."
    ],
    [
      "A",
      "Co pomaga drużynie zachować spokój, gdy przegrywa mecz?",
      "open",
      "",
      "",
      "Można podać wiele odpowiedzi wymagających wyjaśnienia."
    ],
    [
      "A",
      "Jak można ponownie wykorzystać szklane słoiki w domu?",
      "open",
      "",
      "",
      "Istnieje wiele możliwych odpowiedzi."
    ],
    [
      "A",
      "Jak wygląda życie tam, gdzie zimą jest prawie ciągle ciemno?",
      "open",
      "",
      "",
      "Wymaga opisania wielu stron codzienności."
    ],
    [
      "A",
      "Co dzieje się w szkole, która nie używa dzwonków?",
      "open",
      "",
      "",
      "Wymaga opisania różnych możliwych zmian."
    ],
    [
      "A",
      "Co obraz może nam powiedzieć o czasach, w których powstał?",
      "open",
      "",
      "",
      "Można podać różne wyjaśnienia."
    ],
    [
      "A",
      "Jakie problemy miałoby miasto bez wywozu śmieci przez miesiąc?",
      "open",
      "",
      "",
      "Wymaga wyjaśnienia kilku możliwych problemów."
    ],
    [
      "B",
      "Grupa miała cztery pytania. Janek powiedział «wystarczy» i wszyscy przestali pisać.",
      "1",
      "",
      "",
      "Słowa «wystarczy» i przerwanie pisania łamią zasadę 1."
    ],
    [
      "B",
      "Zosia miała w głowie kilka pytań, ale powiedziała tylko jedno.",
      "1",
      "",
      "",
      "Podzielenie się tylko jednym pytaniem łamie zasadę 1."
    ],
    [
      "B",
      "Kuba zapytał «Dlaczego niebo jest niebieskie?», a Ola od razu tłumaczyła to dwie minuty.",
      "2",
      "",
      "",
      "Natychmiastowa odpowiedź i wyjaśnienie łamią zasadę 2."
    ],
    [
      "B",
      "Maja zadała pytanie o wulkany. Franek powiedział «to mało ciekawe».",
      "2",
      "",
      "",
      "Ocenianie pytania łamie zasadę 2."
    ],
    [
      "B",
      "Adam zapytał «Czy ryby czują ból?» i grupa spierała się do końca czasu.",
      "2",
      "",
      "",
      "Zatrzymanie się na dyskusję łamie zasadę 2."
    ],
    [
      "B",
      "Lena zapytała «Co robią pszczoły zimą?», a zapisano tylko «Pszczoły zimą?».",
      "3",
      "",
      "",
      "Skrócenie pytania zamiast dosłownego zapisu łamie zasadę 3."
    ],
    [
      "B",
      "Piotr zapytał «Dlaczego wysokie wieże się nie przewracają?», a zapisano «Co stabilizuje wieże?».",
      "3",
      "",
      "",
      "Zmiana oryginalnych słów łamie zasadę 3."
    ],
    [
      "B",
      "Hania zapytała «Czy rośliny śpią w nocy?», a z braku miejsca zapisano «Rośliny śpią?».",
      "3",
      "",
      "",
      "Skracanie z braku miejsca łamie zasadę 3."
    ],
    [
      "B",
      "Gosia powiedziała «Pustynie są zimne w nocy.» i zapisano to dokładnie tak.",
      "4",
      "",
      "",
      "Stwierdzenie nie zostało zamienione w pytanie."
    ],
    [
      "B",
      "Tomek powiedział «Stare monety są bardzo cenne.» i dodano zdanie bez zmian.",
      "4",
      "",
      "",
      "Stwierdzenie pozostało bez zmiany w pytanie."
    ],
    [
      "C",
      "Rzeka w naszym mieście wylewa prawie każdej wiosny.",
      "",
      "Czy rzeka wylała zeszłej wiosny?",
      "Co miasto może zrobić, aby chronić domy przed powodzią?",
      ""
    ],
    [
      "C",
      "Niektóre ptaki potrafią naśladować dźwięk alarmu samochodowego.",
      "",
      "Czy papugi potrafią naśladować alarm samochodowy?",
      "Dlaczego ptak miałby naśladować dźwięki z miasta?",
      ""
    ],
    [
      "C",
      "Autobus szkolny często spóźnia się w deszczowe dni.",
      "",
      "Czy autobus szkolny spóźnił się dziś rano?",
      "Co sprawia, że autobusy opóźniają się w deszczu?",
      ""
    ],
    [
      "C",
      "Muzeum znalazło obraz ukryty pod innym obrazem.",
      "",
      "Ile lat ma ukryty obraz?",
      "Jak można odkryć obraz pod inną warstwą farby?",
      ""
    ],
    [
      "C",
      "Wiele osób słucha muzyki podczas nauki.",
      "",
      "Czy większość naszej klasy uczy się przy muzyce?",
      "Jaki wpływ może mieć muzyka na zapamiętywanie?",
      ""
    ],
    [
      "C",
      "Biblioteka miejska wypożycza teraz oprócz książek także narzędzia.",
      "",
      "Czy można wypożyczyć drabinę z biblioteki?",
      "Jakie inne przedmioty mogłaby wypożyczać biblioteka?",
      ""
    ],
    [
      "C",
      "Niektóre pociągi kursują bez maszynisty.",
      "",
      "Czy w naszym kraju jeżdżą pociągi bez maszynisty?",
      "Czego potrzebują pasażerowie, by czuć się bezpiecznie bez maszynisty?",
      ""
    ],
    [
      "C",
      "Śnieg sprawia, że noc wydaje się jaśniejsza.",
      "",
      "Czy zeszłej zimy padał śnieg w naszym mieście?",
      "Dlaczego śnieg sprawia, że noc jest jaśniejsza?",
      ""
    ],
    [
      "C",
      "Na naszej ulicy nie ma miejsca do przypinania rowerów.",
      "",
      "Czy na naszej ulicy jest jakikolwiek stojak rowerowy?",
      "Jak gmina mogłaby zapewnić bezpieczne parkingi dla rowerów?",
      ""
    ],
    [
      "C",
      "Miód nadaje się do jedzenia przez wiele lat.",
      "",
      "Czy miód może się zepsuć?",
      "Co sprawia, że miód zachowuje trwałość tak długo?",
      ""
    ],
    [
      "D",
      "Czy pingwiny żyją na biegunie północnym?",
      "open",
      "Jak pingwiny przystosowały się do bardzo zimnego klimatu?",
      "Co stałoby się z pingwinami, gdyby ich środowisko się ociepliło?",
      ""
    ],
    [
      "D",
      "Czy przedstawienie szkolne jest w piątek wieczorem?",
      "open",
      "Co składa się na przygotowanie szkolnego przedstawienia?",
      "Dlaczego szkoły przygotowują przedstawienia dla rodzin?",
      ""
    ],
    [
      "D",
      "Czy jeździsz rowerem do szkoły?",
      "open",
      "Dlaczego część uczniów jeździ rowerem do szkoły, a część nie?",
      "Co uczyniłoby dojazd rowerem do szkoły bezpieczniejszym?",
      ""
    ],
    [
      "D",
      "Czy tysiąc lat temu używano papierowych pieniędzy?",
      "open",
      "Dlaczego zaczęto używać banknotów obok monet?",
      "Jak pieniądze mogą zmienić się w ciągu pięćdziesięciu lat?",
      ""
    ],
    [
      "D",
      "Czy w szachy gra się na planszy z 64 polami?",
      "open",
      "Jakie umiejętności rozwija gra w szachy?",
      "Dlaczego szachy pozostają popularne od tylu stuleci?",
      ""
    ],
    [
      "D",
      "Dlaczego ludzie mają zwierzęta domowe?",
      "closed",
      "Czy przy naszej ulicy częściej trzyma się psy czy koty?",
      "Czy rybka akwariowa potrzebuje pokarmu każdego dnia?",
      ""
    ],
    [
      "D",
      "Jak powstają wulkany?",
      "closed",
      "Czy w naszym kraju znajduje się wulkan?",
      "Czy dziś istnieją jeszcze czynne wulkany?",
      ""
    ],
    [
      "D",
      "Co czyni kogoś dobrym kapitanem drużyny?",
      "closed",
      "Kto jest kapitanem naszej drużyny klasowej w tym roku?",
      "Czy kapitan wybiera skład na każdy mecz?",
      ""
    ],
    [
      "D",
      "Co mogłoby uczynić nasze boisko ciekawszym?",
      "closed",
      "Czy na naszym placu jest ścianka wspinaczkowa?",
      "Ile ławek stoi na naszym placu zabaw?",
      ""
    ],
    [
      "D",
      "Jak zmieniła się fotografia od czasu jej wynalezienia?",
      "closed",
      "W którym roku wykonano pierwsze zdjęcie?",
      "Czy pierwsze fotografie były czarno-białe?",
      ""
    ]
  ],
  "tr": [
    [
      "A",
      "Şehir parkındaki en yaşlı ağaç kaç yaşındadır?",
      "closed",
      "",
      "",
      "Tek bir sayıyla yanıtlanabilir."
    ],
    [
      "A",
      "Deve kuşu uçabilir mi?",
      "closed",
      "",
      "",
      "Evet veya hayır ile yanıtlanabilir."
    ],
    [
      "A",
      "Okul kapısındaki yeni tabelayı kim tasarladı?",
      "closed",
      "",
      "",
      "Tek bir isimle yanıtlanabilir."
    ],
    [
      "A",
      "Belediye salonundaki sanat sergisi ne zaman açılıyor?",
      "closed",
      "",
      "",
      "Tek bir tarihle yanıtlanabilir."
    ],
    [
      "A",
      "Deniz kaplumbağaları yumurtalarını nereye bırakır?",
      "closed",
      "",
      "",
      "Kısa bir bilgiyle yanıtlanabilir."
    ],
    [
      "A",
      "Buz suyun üzerinde yüzer mi?",
      "closed",
      "",
      "",
      "Evet veya hayır ile yanıtlanabilir."
    ],
    [
      "A",
      "Dünyadaki en büyük okyanusun adı nedir?",
      "closed",
      "",
      "",
      "Tek bir isimle yanıtlanabilir."
    ],
    [
      "A",
      "Sınıf gezisi trenle mi yoksa otobüsle mi yapılacak?",
      "closed",
      "",
      "",
      "Verilen iki seçenekten birini seçmek yeterlidir."
    ],
    [
      "A",
      "İnsanlar Ay'a ilk kez hangi yıl ayak bastı?",
      "closed",
      "",
      "",
      "Tek bir yılla yanıtlanabilir."
    ],
    [
      "A",
      "Bu hesap makinesi pilsiz çalışır mı?",
      "closed",
      "",
      "",
      "Evet veya hayır ile yanıtlanabilir."
    ],
    [
      "A",
      "Kasabanın tek sineması kapanırsa neler değişebilir?",
      "open",
      "",
      "",
      "Birkaç olası değişikliği açıklamak gerekir."
    ],
    [
      "A",
      "Yeni gelen öğrencilerin uyum sağlaması için sınıf ne yapabilir?",
      "open",
      "",
      "",
      "Tek bir gerçek değil, birçok olası yanıt vardır."
    ],
    [
      "A",
      "Görüntülü görüşme yüz yüze konuşmaktan hangi yönleriyle farklıdır?",
      "open",
      "",
      "",
      "Birden fazla farkın açıklanmasını gerektirir."
    ],
    [
      "A",
      "Bazı şarkılar neden aklımıza takılıp kalır?",
      "open",
      "",
      "",
      "Bir nedenin açıklanmasını gerektirir."
    ],
    [
      "A",
      "Geride olan bir takımın sakin kalmasına ne yardımcı olur?",
      "open",
      "",
      "",
      "Açıklama gerektiren birçok yanıtı vardır."
    ],
    [
      "A",
      "Evde cam kavanozları yeniden kullanmanın yolları nelerdir?",
      "open",
      "",
      "",
      "Pek çok farklı yanıt verilebilir."
    ],
    [
      "A",
      "Kışın neredeyse hep karanlık olan bir yerde yaşamak nasıldır?",
      "open",
      "",
      "",
      "Günlük yaşamın pek çok yönünü betimlemek gerekir."
    ],
    [
      "A",
      "Zil çalmayan bir okulda neler olur?",
      "open",
      "",
      "",
      "Olası pek çok değişikliği açıklamak gerekir."
    ],
    [
      "A",
      "Bir tablo bize yapıldığı dönem hakkında neler anlatabilir?",
      "open",
      "",
      "",
      "Açıklama gerektiren birçok yanıtı vardır."
    ],
    [
      "A",
      "Bir ay çöp toplanmazsa şehir hangi sorunlarla karşılaşır?",
      "open",
      "",
      "",
      "Birden fazla olası sorunu açıklamak gerekir."
    ],
    [
      "B",
      "Grup dört soru yazdı. Emre «bu kadar yeter» dedi ve herkes yazmayı bıraktı.",
      "1",
      "",
      "",
      "«Bu kadar yeter» deyip durmak 1. kuralı bozar."
    ],
    [
      "B",
      "Elif'in aklına birkaç soru geldi ama yalnızca birini söyleyip diğerlerini sakladı.",
      "1",
      "",
      "",
      "Yalnızca bir soruyu paylaşmak 1. kuralı bozar."
    ],
    [
      "B",
      "Mert «Gökyüzü neden mavi?» diye sordu, Zeynep hemen iki dakika açıkladı.",
      "2",
      "",
      "",
      "Hemen yanıtlayıp açıklamak 2. kuralı bozar."
    ],
    [
      "B",
      "Defne yanardağlarla ilgili soru sordu. Kerem «bu pek ilginç değil» dedi.",
      "2",
      "",
      "",
      "Soruyu yargılamak 2. kuralı bozar."
    ],
    [
      "B",
      "Can «Balıklar acı hisseder mi?» dedi ve grup süre bitene kadar tartıştı.",
      "2",
      "",
      "",
      "Durup tartışmak 2. kuralı bozar."
    ],
    [
      "B",
      "Ada «Arılar kışın ne yapar?» diye sordu, yazıcı sadece «Kışın arılar?» yazdı.",
      "3",
      "",
      "",
      "Soruyu kısaltarak yazmak 3. kuralı bozar."
    ],
    [
      "B",
      "Efe «Yüksek kuleler nasıl devrilmiyor?» dedi, yazıcı «Kuleleri ne sabit tutar?» diye değiştirdi.",
      "3",
      "",
      "",
      "Söylenen ifadeyi değiştirmek 3. kuralı bozar."
    ],
    [
      "B",
      "Maya «Bitkiler gece uyur mu?» dedi, yer kalsın diye «Bitkiler uyur mu?» yazıldı.",
      "3",
      "",
      "",
      "Yer kazanmak için kısaltmak 3. kuralı bozar."
    ],
    [
      "B",
      "Selin «Çöller geceleri soğuk olur.» dedi ve yazıcı bunu aynen yazdı.",
      "4",
      "",
      "",
      "İfade soruya dönüştürülmeden yazıldı."
    ],
    [
      "B",
      "Kaan «Eski paralar çok değerlidir.» dedi ve grup değiştirmeden listeye ekledi.",
      "4",
      "",
      "",
      "İfade soruya çevrilmediği için 4. kural bozuldu."
    ],
    [
      "C",
      "Kasabamızdaki nehir neredeyse her bahar taşar.",
      "",
      "Nehir geçen bahar taştı mı?",
      "Kasaba evleri taşkınlardan korumak için ne yapabilir?",
      ""
    ],
    [
      "C",
      "Bazı kuşlar araba alarmı sesini taklit edebilir.",
      "",
      "Papağanlar araba alarmını taklit edebilir mi?",
      "Bir kuş şehirde duyduğu bir sesi neden taklit eder?",
      ""
    ],
    [
      "C",
      "Okul servisi yağmurlu günlerde sık sık geç kalır.",
      "",
      "Okul servisi bu sabah geç kaldı mı?",
      "Yağmur yağdığında servislerin gecikmesine ne yol açar?",
      ""
    ],
    [
      "C",
      "Müze başka bir tablonun altına gizlenmiş bir resim buldu.",
      "",
      "Gizli resim kaç yıllıktır?",
      "Bir tablonun altındaki başka bir resim nasıl keşfedilir?",
      ""
    ],
    [
      "C",
      "Birçok insan ders çalışırken müzik dinler.",
      "",
      "Sınıfımızın çoğu müzik dinleyerek mi ders çalışıyor?",
      "Müzik öğrendiklerimizi hatırlamayı nasıl etkileyebilir?",
      ""
    ],
    [
      "C",
      "Şehir kütüphanesi artık kitapların yanında alet de ödünç veriyor.",
      "",
      "Kütüphaneden merdiven ödünç alınabilir mi?",
      "Bir kütüphane başka hangi eşyaları ödünç verebilir?",
      ""
    ],
    [
      "C",
      "Bazı trenler makinist olmadan çalışabiliyor.",
      "",
      "Ülkemizde sürücüsüz tren var mı?",
      "Yolcuların sürücüsüz trende güvende hissetmesi için ne gerekir?",
      ""
    ],
    [
      "C",
      "Kar gecenin daha aydınlık görünmesini sağlar.",
      "",
      "Geçen kış şehrimizde kar yağdı mı?",
      "Kar neden gecenin daha aydınlık görünmesine yol açar?",
      ""
    ],
    [
      "C",
      "Sokağımızda bisiklet bırakacak yer yok.",
      "",
      "Sokağımızda herhangi bir bisiklet park yeri var mı?",
      "Belediye güvenli bisiklet parkı için neler yapabilir?",
      ""
    ],
    [
      "C",
      "Bal yıllarca bozulmadan yenebilir.",
      "",
      "Bal hiç bozulur mu?",
      "Balın bu kadar uzun süre dayanmasını sağlayan nedir?",
      ""
    ],
    [
      "D",
      "Penguenler Kuzey Kutbu'nda mı yaşar?",
      "open",
      "Penguenler aşırı soğuk yerlere nasıl uyum sağlar?",
      "Yaşam alanları ısınırsa penguenlere ne olur?",
      ""
    ],
    [
      "D",
      "Okul tiyatrosu cuma akşamı mı?",
      "open",
      "Bir okul tiyatrosunu hazırlamak için neler gerekir?",
      "Okullar aileler için neden tiyatro gösterileri düzenler?",
      ""
    ],
    [
      "D",
      "Okula bisikletle mi gidiyorsun?",
      "open",
      "Neden bazı öğrenciler okula bisikletle giderken bazıları gitmez?",
      "Okula bisikletle gitmeyi ne daha güvenli hâle getirir?",
      ""
    ],
    [
      "D",
      "Bin yıl önce insanlar kâğıt para kullanıyor muydu?",
      "open",
      "İnsanlar neden madeni para yerine kâğıt para kullanmaya başladı?",
      "Para önümüzdeki elli yılda nasıl değişebilir?",
      ""
    ],
    [
      "D",
      "Satranç 64 kareli bir tahtada mı oynanır?",
      "open",
      "Satranç oynamak hangi becerileri geliştirir?",
      "Satranç neden bu kadar uzun süredir popüler kalmıştır?",
      ""
    ],
    [
      "D",
      "İnsanlar neden evcil hayvan besler?",
      "closed",
      "Sokağımızda daha çok kedi mi yoksa köpek mi besleniyor?",
      "Akvaryum balığının her gün yeme ihtiyacı var mı?",
      ""
    ],
    [
      "D",
      "Yanardağlar nasıl oluşur?",
      "closed",
      "Ülkemizde yanardağ var mı?",
      "Bugün hâlâ aktif olan yanardağlar var mı?",
      ""
    ],
    [
      "D",
      "İyi bir takım kaptanını ne belirler?",
      "closed",
      "Bu yıl sınıf takımımızın kaptanı kim?",
      "Her maçta kimin oynayacağını kaptan mı seçiyor?",
      ""
    ],
    [
      "D",
      "Oyun bahçemizi ne daha eğlenceli hâle getirebilir?",
      "closed",
      "Bahçemizde tırmanma alanı var mı?",
      "Bahçemizde kaç tane bank bulunuyor?",
      ""
    ],
    [
      "D",
      "Fotoğrafçılık icadından bu yana nasıl değişti?",
      "closed",
      "İlk fotoğraf hangi yıl çekildi?",
      "İlk fotoğraflar siyah beyaz mıydı?",
      ""
    ]
  ]
};
