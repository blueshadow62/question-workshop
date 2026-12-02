// Opens preview/index.html in headless Edge and checks each screen's data-screen and texts. --shot also saves pictures.
const fs = require('fs');
const os = require('os');
const path = require('path');
const {spawnSync} = require('child_process');
const {pathToFileURL} = require('url');

const EDGE = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const preview = path.join(__dirname, '..', 'preview');
const page = path.join(preview, 'index.html');

// [query, expected data-screen, texts the page must contain...]. A text is matched after unescaping;
// {has: s} / {not: s} match the raw HTML of <main> as the browser serialized it; {count: s, n} wants s there exactly n times.
const CHECKS = [
  ['?lang=ko', 'home', '수업에 참여하기', 'The Right Question Institute', '이 도구는 RQI가 만들거나 보증한 것이 아닙니다.'],
  ['?lang=en', 'home', 'Join a class', 'This tool is not made or endorsed by RQI.'],
  // A held Enter or Space repeats its keydown; on a button the repeats are cancelled, so it is pressed once. A held key in a
  // box still types.
  ['?lang=en&keyrepeat=lang:Enter', 'home', {dom: 'data-repeat="true"'}],
  ['?lang=en&keyrepeat=lang:+', 'home', {dom: 'data-repeat="true"'}],
  ['?demo=2&as=group&lang=en&keyrepeat=q-input:a', 'stage-2', {dom: 'data-repeat="false"'}],
  // No demo class exists, so resuming as its group lands on the join form with the error.
  ['?as=group&lang=ko', 'join', '실명을 쓰지 마십시오', '그 참여 코드로 열린 수업이 없습니다.'],
  // The way out of a class is on every group stage screen, the lobby too. Stages 0 and 1 hide the question focus
  // (here and on the projected board below).
  ['?demo=0&as=group&lang=ko', 'stage-0', {not: '플라스틱은 사라지지 않는다'}, '기다리기', '선생님이 시작하기를 기다립니다.', {has: '<button id="leave"'}, '이 수업에서 나가기'],
  // A stage without a timer hides its empty time bar from screen readers (no 'time left 0').
  ['?demo=1&as=group&lang=ko', 'stage-1', '할 수 있는 한 많은 질문을 합니다.', '서술문은 질문으로 바꿉니다.', '고른 규칙 보내기',
    {has: '<div id="timebar" class="timebar" aria-hidden="true">'}, {not: 'role="progressbar"'}, {not: '플라스틱은 사라지지 않는다'},
    // Before the focus shows, the header band holds the stage name as the heading: no focus label, no empty box.
    {not: 'focus-label'}, {not: '질문 초점'}, {has: '<h1 id="stage-title"'}],
  // Round 3: a short reminder; one press on a rule saves it, no reason box.
  ['?demo=1&as=group&round=3&lang=ko', 'stage-1', '오늘 특히 지킬 규칙', '할 수 있는 한 많은 질문을 합니다.', {not: 'id="s1-why"'},
    {has: '<button id="s1-rule-2" class="rule-btn" type="button" aria-pressed="false"'}],
  // The first question is an injection probe: it must stay text.
  ['?demo=2&as=group&lang=ko', 'stage-2', '질문 적기', {has: '&lt;img src=x onerror'}, {not: '<img src="x"'}, '플라스틱은 왜 썩지 않나요?',
    {has: '<p id="s2-all" class="badge">'}, {has: '<button id="leave"'}, {has: '<p id="q-over" class="tip" role="status">'},
    // Which class this device is in, just above the leave button and outside the stage body (the fixed input band).
    {has: '</section><p id="where" class="where">참여 코드 KWMR, 모둠 고래</p><div id="leave-area"'}],
  // The second group wrote a statement, so its 'all written as questions' badge must be hidden.
  ['?demo=2&as=group&g=2&lang=ko', 'stage-2', '플라스틱은 바다에서 작게 부서진다', {has: '<p id="s2-all" class="badge" hidden="">'}],
  // A sent question is drawn from the answer, with no read after it (holdpoll): number 7 after the first group's 6.
  ['?demo=2&as=group&lang=en&holdpoll=1&fill=q-input:Is+this+one+new%3F&click=q-send', 'stage-2', {has: '<li id="q-7" class="q new" data-no="7"><span class="num">7</span><span class="q-text">Is this one new?</span>'}],
  // Another device of the group sent at the same moment and its question came first: both answers said 7. The row drawn
  // from the answer takes the read text of 7, and this device's question is drawn as 8.
  ['?demo=2&as=group&lang=en&fill=q-input:Mine%3F&click=q-send&rival=Theirs%3F', 'stage-2', {has: '<span class="num">7</span><span class="q-text">Theirs?</span>'},
    {has: '<li id="q-8" class="q new" data-no="8"><span class="num">8</span><span class="q-text">Mine?</span>'}, {not: '<span class="num">7</span><span class="q-text">Mine?</span>'}],
  // A send whose answer is lost but which the server saved: once a read holds the question, the error and 'Send again' go
  // and the box is cleared as after a send; a box the scribe changed meanwhile is left alone.
  ['?demo=2&as=group&lang=en&late=1&fill=q-input:Saved+late%3F&click=q-send&peek=q-input', 'stage-2', {has: '<span class="q-text">Saved late?</span>'},
    {has: '<p id="q-send-msg" class="msg" role="alert"></p>'}, {has: 'data-retry="s2.retry">Add question</button>'}, {dom: 'data-peek=""'}],
  ['?demo=2&as=group&lang=en&late=1&fill=q-input:Saved+late%3F&click=q-send&then=q-input:Next+one&peek=q-input', 'stage-2',
    {has: '<p id="q-send-msg" class="msg" role="alert"></p>'}, {dom: 'data-peek="Next one"'}],
  // The same for a kind press: the read shows it saved, so its error line goes.
  ['?demo=3&as=group&lang=en&late=1&click=q-1-closed', 'stage-3', {has: '<button id="q-1-closed" class="closed" type="button" aria-pressed="true"'},
    {has: '<p id="q-1-kind-msg" class="msg" role="alert"></p>'}],
  // A drawn question whose text reads differently is written again; its open rewrite box keeps what the group typed.
  ['?demo=4&as=group&lang=en&fill=q-2-new:My+draft&click=q-2-rewrite&retext=2:Changed+on+the+server%3F&peek=q-2-new', 'stage-4',
    {has: '<span class="num">2</span><span class="q-text">Changed on the server?</span>'}, {has: '<div id="q-2-edit" class="rewrite">'}, {dom: 'data-peek="My draft"'}],
  // The demo opens with 2:41 of 5:00 left: the bar measures against produceSec, so it starts near half, not full.
  ['?demo=2&as=group&lang=en', 'stage-2', 'Plastic does not go away.', 'Produce questions', 'aria-valuemax="300"', 'aria-valuenow="15', 'Add question'],
  // The clock counts down one second at a time when an answer comes back slowly after a quick one, or the other way round
  // (sending a question brings the second read at once).
  ['?demo=2&as=group&lang=en&lag=0,1800&fill=q-input:Is+the+clock+steady%3F&click=q-send', 'stage-2', {dom: 'data-clock-steps="-1"'}],
  ['?demo=2&as=group&lang=en&lag=1800,0&fill=q-input:Is+the+clock+steady%3F&click=q-send', 'stage-2', {dom: 'data-clock-steps="-1"'}],
  // Two kind buttons, each turned on and off; the sample's question 6 has both on (kind both). No 'Both' button.
  ['?demo=3&as=group&lang=en', 'stage-3', 'Closed', 'Open', {not: '>Both<'}, 'id="q-2-closed"', 'aria-pressed="true"', 'aria-label="Question 2: closed"',
    {has: '<button id="q-6-closed" class="closed" type="button" aria-pressed="true"'}, {has: '<button id="q-6-open" class="open" type="button" aria-pressed="true"'}, {not: 'id="q-6-both"'}, 'turn on both buttons', 'Press a button again to turn it off.', {has: '&lt;img src=x onerror'},
    {has: '<p id="where" class="where">Join code KWMR, group Whales</p><div id="leave-area"'}],
  // Presses go to the server in one save per device; the buttons show the last press of each question.
  ['?demo=3&as=group&lang=en&click=q-6-closed,q-2-closed,q-2-closed,q-2-closed', 'stage-3', {has: '<button id="q-6-closed" class="closed" type="button" aria-pressed="false"'},
    {has: '<button id="q-6-open" class="open" type="button" aria-pressed="true"'}, {has: '<button id="q-2-closed" class="closed" type="button" aria-pressed="true"'}],
  // The first save fails while another question is pressed: that press is still sent (one save taken), question 6
  // goes back to the server's kind (both) and says why.
  ['?demo=3&as=group&lang=en&failsave=1&click=q-6-closed,q-2-closed', 'stage-3', {dom: 'data-saves="1"'},
    {has: '<button id="q-6-closed" class="closed" type="button" aria-pressed="true"'}, {has: '<p id="q-6-kind-msg" class="msg" role="alert">The app cannot connect'}],
  // A both question has no rewrite button.
  ['?demo=4&as=group&lang=ko', 'stage-4', '바꿔 쓰기', '좋은 점과 아쉬운 점 저장하기', '닫힌 질문의 아쉬운 점', 'aria-label="2번 질문 바꿔 쓰기"',
    {has: '<button id="q-6-closed" class="closed" type="button" aria-pressed="true"'}, {has: '<button id="q-6-open" class="open" type="button" aria-pressed="true"'}, {not: 'id="q-6-both"'}, {has: '<button id="q-6-rewrite" class="btn plain small" type="button" hidden=""'},
    '단계 도장 7개 가운데'],
  // Round 3 with some activities off: only what this class does is on the screen.
  ['?demo=4&as=group&round=3&parts=sort,convert&lang=ko', 'stage-4', {not: 'id="s4-closedPros"'}, {not: '좋은 점과 아쉬운 점'}, 'aria-label="2번 질문 바꿔 쓰기"'],
  // Sorting off: its stamp is left out of the row (6 stamps), and stage 4 has no rewriting.
  ['?demo=4&as=group&round=3&parts=weigh&lang=ko', 'stage-4', {has: 'id="s4-closedPros"'}, {not: '-rewrite"'}, {not: '바꿔 쓰기'}, '단계 도장 6개 가운데', {not: '>3</li>'}],
  // A skipped stage that arrives anyway (the teacher stepped back onto it) has no controls.
  ['?demo=3&as=group&round=3&parts=weigh&lang=ko', 'stage-3', '이번 수업에서는 이 단계를 하지 않습니다.', {not: 'id="q-1-closed"'}],
  ['?demo=5&as=group&lang=en', 'stage-5', 'Choose 3 questions that you want to look into.', 'Send the chosen questions', 'Rewritten from no. 2', 'aria-label="Choose question 2"'],
  ['?demo=6&as=group&lang=ko', 'stage-6', '고른 질문 하나로 작은 조사 계획을 세웁니다.', '우리 모둠의 우선 질문', '플라스틱은 왜 썩지 않나요?'],
  ['?demo=7&as=group&lang=ko', 'stage-7', '돌아보기', '돌아보기 보내기', '무엇을 배웠습니까?', '어떻게 배웠습니까?', '어떤 느낌이 들었습니까?',
    '어디에 쓸 수 있습니까?', '네 가지를 모두 적지 않아도 됩니다'],
  // A closed class: the group keeps its join and can check again or leave.
  ['?demo=ended&as=group&lang=ko', 'ended', '선생님이 다시 열면 이어서 할 수 있습니다.', '다시 확인하기', {has: '<button id="ended-check"'}, {has: '<button id="leave"'},
    {has: '<p id="where" class="where">참여 코드 KWMR, 모둠 고래</p><div id="leave-area"'}],
  // Teacher view. The key ('dev' in the mock) must never be written into the page.
  // An empty copy opens the class list, which suggests creating the first class.
  ['?view=teacher&key=dev&lang=ko', 'teacher-home', '새 수업 만들기', '아직 만든 수업이 없습니다.', {not: 'dev"'}],
  // Two live classes: the way in is the list, not a board. The ended one offers reopening and its record.
  ['?demo=list&as=teacher&lang=ko', 'teacher-home', '5학년 2반', '5학년 3반', '6학년 1반', '열기', '끝내기', '다시 열기', '기록 보기', '두 번째',
    {has: '<button id="t-open-KWMR"'}, {not: '<button id="t-open-GPXD"'},
    // The record is the main button of an ended row; reopening asks again, so a repeated key cannot reopen a class.
    // Every row button is named with its class.
    {has: '<button id="t-view-GPXD" class="btn" '}, {has: 'id="t-reopen-GPXD-area"'}, {has: '<button id="t-reopen-GPXD" class="btn plain"'},
    {has: 'aria-labelledby="t-end-KWMR t-row-KWMR"'}, {has: 'aria-labelledby="t-open-KWMR t-row-KWMR"'}, {has: 'aria-labelledby="t-reopen-GPXD t-row-GPXD"'}],
  // A heading that the app puts focus on shows the focus outline only after a key was used on the page: none on a screen
  // just opened (the projected board, a group's first stage), an outline when reopening from the list with the keyboard,
  // and none again after a mouse or touch press.
  ['?demo=0&as=teacher&lang=ko&peekfocus=1', 'teacher-board', {dom: 'data-focus="t-board-title none"'}],
  ['?demo=1&as=group&lang=ko&peekfocus=1', 'stage-1', {dom: 'data-focus="stage-title none"'}],
  ['?demo=list&as=teacher&lang=ko&key=1&click=t-reopen-GPXD,t-reopen-GPXD-yes&peekfocus=1', 'teacher-home', {dom: 'data-focus="t-row-GPXD solid"'}],
  ['?demo=list&as=teacher&lang=ko&key=1&click=t-reopen-GPXD,t-reopen-GPXD-yes&pointer=1&peekfocus=1', 'teacher-home', {dom: 'data-focus="t-row-GPXD none"'}],
  // Opening a second ask in the list closes the first, so a redraw never closes one without a word.
  ['?demo=list&as=teacher&lang=ko&click=t-end-KWMR,t-end-BHNT', 'teacher-home', {has: 'id="t-end-BHNT-yes"'}, {not: 'id="t-end-KWMR-yes"'}],
  // The locked rewriting box is read with the line that says why.
  ['?view=teacher&key=dev&lang=ko&click=t-new,t-round-3', 'teacher-new', '수업 만들기', '가장 중요하다고 생각하는 질문 3개를 고릅니다.', '반 이름',
    '세 번째 이후', '좋은 점·아쉬운 점 적기', {has: '<fieldset id="t-parts" class="choices">'}, {has: 'maxlength="30"'}, {has: 'aria-describedby="t-parts-note"'}],
  // The heading has a fixed id, so a full redraw gives focus back to it.
  ['?demo=0&as=teacher&lang=ko', 'teacher-board', 'KWMR', '=1+1', '이 화면의 주소를 학생에게 보이지 마십시오.', {not: 'dev"'}, {not: '플라스틱은 사라지지 않는다'},
    {has: '<h1 id="t-board-title" tabindex="-1">'}],
  // A group's row deleted in the sheet: the table loses that row, and no other name shows twice.
  ['?demo=0&as=teacher&lang=ko&drop=2', 'teacher-board', {has: '들어온 모둠: <b class="num">6</b>개'}, {not: '>번개</td>'}, {count: '<td class="name">=1+1</td>', n: 1},
    {count: '<td class="name">', n: 6}],
  // Every row deleted: the one line that says no group is in.
  ['?demo=0&as=teacher&lang=ko&drop=1,2,3,4,5,6,7', 'teacher-board', {has: '들어온 모둠: <b class="num">0</b>개'}, {count: '<td class="name">', n: 0},
    {count: '아직 들어온 모둠이 없습니다.', n: 1}],
  // The rules stage hides the focus on the projector and names the class instead.
  ['?demo=1&as=teacher&lang=ko', 'teacher-board', '5학년 2반', '질문 만들기 단계에서 보입니다', '수업 목록으로', {not: '플라스틱은 사라지지 않는다'},
    '지키기 가장 어렵다고 고른 모둠의 수'],
  // The word under each count agrees with it in English: 1 group, 0 or 2 groups. A poll that changes a count changes it too.
  ['?demo=1&as=teacher&lang=en', 'teacher-board', {has: '>1</b><small id="t-rule-1-unit">group</small>'}, {has: '>0</b><small id="t-rule-3-unit">groups</small>'}],
  ['?demo=1&as=teacher&lang=en&drop=2', 'teacher-board', {has: '>0</b><small id="t-rule-1-unit">groups</small>'}, {has: '>1</b><small id="t-rule-2-unit">group</small>'}],
  // In round 3 the groups choose the rule to watch today, so the counts say that.
  ['?demo=1&as=teacher&round=3&lang=en', 'teacher-board', "the number of groups that chose it as today's rule", {not: 'hardest to follow'}],
  // 31 = the sample groups' question counts 6+4+7+3+5+4+2 (tools/mock.js). No goal, no gauge, no numbers per group until asked.
  ['?demo=2&as=teacher&lang=ko', 'teacher-board', '분류하기 단계로 넘기기', '규칙 읽기 단계로 되돌리기', {has: '<p id="t-total" class="big num">31</p>'},
    '플라스틱은 사라지지 않는다', '5학년 2반', '모둠별 수 보기', {not: 'gauge'}, {not: '목표'}, {not: 'id="t-col-num"'}],
  // Round 3 without sorting: the forward button names the stage it really goes to.
  ['?demo=2&as=teacher&round=3&parts=weigh&lang=ko', 'teacher-board', '고치기 단계로 넘기기', {not: '분류하기 단계로 넘기기'}],
  // All activities off: forward goes to stage 5, but while time is left the few-questions line stays empty (no count as a goal).
  ['?demo=2&as=teacher&round=3&parts=&lang=ko', 'teacher-board', '우선순위 정하기 단계로 넘기기', {has: '<p id="t-few" class="few"></p>'}, {not: '5개보다 적은'}],
  // Per-group progress in join order (tools/mock.js): the first group is midway, the second done, the third not started.
  ['?demo=3&as=teacher&lang=ko&click=t-nums', 'teacher-board', '분류 3/6', '분류 4/4', '분류 0/7', '모둠별 수 숨기기',
    // A question with both kind buttons on is counted in its own line, not lost between the closed and open counts.
    {has: 'id="t-both"'}, '닫힌·열린 둘 다로 표시한 질문'],
  // Three sample groups have fewer than 5 questions at stage 4 (2, 4 and 4 with their rewrites).
  ['?demo=4&as=teacher&lang=en&click=t-nums', 'teacher-board', 'Rewritten: 1', 'Rewritten: 2', 'Rewritten: 0', 'Groups with fewer than 5 questions: 3'],
  // An ended class opened from the list as a record: no stage controls, a way to reopen.
  // A record says in the past tense what a group did not send.
  ['?demo=ended&as=teacher&lang=ko&click=t-view-KWMR', 'teacher-board', '끝난 수업입니다', '다시 열기', {not: 'id="t-fwd"'}, {not: 'id="t-back"'},
    {has: 'id="t-reopen-area"'}, '보내지 않았습니다.', {not: '아직 쓰고 있습니다'}],
  // A class ended in stage 5: what each group chose shows, sent or not, with a line for a reason not sent or no choice.
  ['?demo=ended5&as=teacher&lang=ko&click=t-view-KWMR', 'teacher-board', '끝난 수업입니다', {not: '아직 고르고 있습니다.'},
    {has: '<h2>번개</h2><p class="waiting">고른 질문이 없습니다.</p>'}, {has: '<h2>두부</h2><ol class="plist">'},
    {has: '</ol><p class="waiting">까닭을 보내지 않았습니다.</p></li>'}, {has: '<b>고른 까닭:</b> 실험이나 조사로'}],
  // The first group finished stage 5 in the sample, so its injection probe is on the board and must stay text.
  ['?demo=5&as=teacher&lang=en', 'teacher-board', 'Move on to the "Next steps" stage', 'Why does plastic not rot?', 'We chose questions that we can test or look up.', 'Still choosing.',
    {has: '&lt;img src=x onerror'}],
  // The stage named 'Next steps' has its own button text, so it never reads as a plain 'next stage'.
  ['?demo=7&as=teacher&lang=ko', 'teacher-board', "'다음 단계' 안내로 되돌리기"],
  // A wrong key is blanked like doGet does, so the student home opens.
  ['?view=teacher&key=wrong&lang=ko', 'home', '수업에 참여하기'],
  // Practice: preview-only hash routes (tools/mock.js turns #practice-X into BOOT.view and BOOT.game).
  ['?lang=ko#practice', 'practice-menu', '닫힌 질문? 열린 질문?', '어느 규칙이 깨졌습니까?', '질문으로 바꾸기', '바꿔 쓰기', '처음 화면으로 돌아가기'],
  ['?lang=en#practice-A', 'practice-play', 'Closed', 'Open', '/ 10', 'Correct in a row', 'Stop this round'],
  ['?lang=en#practice-B', 'practice-play', 'Ask as many questions as you can.', 'Change any statement into a question.', 'Which rule was broken?'],
  ['?lang=ko#practice-C', 'practice-play', {has: '<input id="p-answer-0"'}, '이 서술문을 질문으로 바꿔 씁니다.', '예시와 견주어 보기'],
  ['?lang=ko#practice-D', 'practice-play', {has: '<input id="p-answer-0"'}, '질문으로 바꿔 씁니다.'],
];

function edge(args) {
  // A fresh profile per run, so localStorage from one check does not reach the next.
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'qw-edge-'));
  const r = spawnSync(EDGE, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    '--allow-file-access-from-files', '--no-first-run', '--user-data-dir=' + profile].concat(args), {encoding: 'utf8', timeout: 60000});
  try { fs.rmSync(profile, {recursive: true, force: true}); } catch (e) {}
  return r;
}

const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

if (!fs.existsSync(page)) {
  console.log('FAIL preview/index.html is missing: run node tools/build.js first');
  process.exit(1);
}

const fails = [];
CHECKS.forEach(([query, screen, ...texts]) => {
  const url = pathToFileURL(page).href + query;
  const dom = edge(['--dump-dom', '--virtual-time-budget=4000', url]).stdout || '';
  const got = (dom.match(/<main id="app"[^>]*data-screen="([^"]*)"/) || [])[1];
  const bad = [];
  if (got !== screen) bad.push('screen ' + got + ' (want ' + screen + ')');
  // Only what is drawn counts: the page's scripts also hold every string table text.
  const main = (dom.match(/<main[\s\S]*?<\/main>/) || [''])[0];
  const text = decode(main);
  texts.forEach(t => {
    if (typeof t === 'string') { if (!text.includes(t)) bad.push('missing "' + t + '"'); }
    else if (t.has && !main.includes(t.has)) bad.push('raw HTML missing "' + t.has + '"');
    else if (t.not && main.includes(t.not)) bad.push('raw HTML has "' + t.not + '"');
    else if (t.dom && !dom.includes(t.dom)) bad.push('page missing "' + t.dom + '"');
    else if (t.count && main.split(t.count).length - 1 !== t.n) bad.push('raw HTML has "' + t.count + '" ' + (main.split(t.count).length - 1) + ' times (want ' + t.n + ')');
  });
  // Design 5.9: the RQI source line is on every screen.
  if (!text.includes('Visit rightquestion.org for more information and free resources.')) bad.push('no source line');
  // The teacher view clears the key from the address once (tools/mock.js counts the calls); no other view touches it.
  const replaced = (dom.match(/data-history-replace="(\d+)"/) || [])[1];
  if (/^teacher-/.test(screen) ? replaced !== '1' : replaced) bad.push('address cleared ' + (replaced || 0) + ' times');
  const err = dom.match(/data-error="([^"]*)"/);
  const shown = dom.match(/data-hidden-shown="([^"]*)"/);
  if (shown) bad.push('hidden but displayed: ' + shown[1]);
  if (err) bad.push('script error: ' + decode(err[1]));
  // Student text that turned into markup shows up as a real attribute.
  if (/onerror="/.test(dom)) bad.push('student text became HTML');
  if (/>\s*(null|undefined|NaN)\s*</.test(main)) bad.push('null, undefined or NaN printed on screen');
  if (bad.length) fails.push(query + ': ' + bad.join('; '));
  console.log((bad.length ? 'FAIL ' : 'ok   ') + query);
});

if (process.argv.includes('--shot')) {
  const dir = path.join(preview, 'shots');
  fs.rmSync(dir, {recursive: true, force: true});
  fs.readdirSync(preview).filter(f => /^wrap-.*\.html$/.test(f)).forEach(f => fs.rmSync(path.join(preview, f)));
  fs.mkdirSync(dir, {recursive: true});
  CHECKS.forEach(([query], i) => {
    const name = String(i + 1).padStart(2, '0') + '-' + query.replace(/[^\w=]+/g, '_').replace(/^_|_$/g, '');
    const wide = path.join(dir, name + '-wide.png');
    const narrow = path.join(dir, name + '-narrow.png');
    edge(['--screenshot=' + wide, '--window-size=1280,900', '--virtual-time-budget=4000', pathToFileURL(page).href + query]);
    // Edge will not make a window narrower than about 500px, so the 320px view is an iframe inside a wrapper page.
    const wrap = path.join(preview, 'wrap-' + name + '.html');
    fs.writeFileSync(wrap, '<!DOCTYPE html><body style="margin:0;background:#888"><iframe src="index.html' + query.replace(/&/g, '&amp;') +
      '" style="width:320px;height:1400px;border:0;background:#fff"></iframe></body>');
    edge(['--screenshot=' + narrow, '--window-size=560,1400', '--virtual-time-budget=4000', pathToFileURL(wrap).href]);
    fs.rmSync(wrap, {force: true});
    [wide, narrow].forEach(f => console.log((fs.existsSync(f) ? 'shot ' : 'FAIL no shot ') + path.relative(process.cwd(), f)));
    if (![wide, narrow].every(f => fs.existsSync(f))) fails.push('shot ' + name);
  });
}

console.log('smoke ' + CHECKS.length + ' pages, ' + (fails.length ? fails.length + ' failed' : 'ok'));
fails.forEach(f => console.log('  ' + f));
process.exitCode = fails.length ? 1 : 0;
