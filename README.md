# 질문 공방 / Question Workshop

[한국어](#한국어) · [English](#english)

**설치 페이지 / Install page**: [한국어](https://blueshadow62.github.io/question-workshop/install/?lang=ko) · [English](https://blueshadow62.github.io/question-workshop/install/?lang=en)

![모둠 화면: 질문 만들기](docs/images/group-produce-ko.png)

---

## 한국어

### 이 도구는

질문 공방은 학생이 스스로 질문을 만들고, 고치고, 고르는 수업을 모둠 게임으로 진행하는 웹 앱입니다. 진행 순서는 Right Question Institute(RQI)가 만든 질문 만들기 기법(Question Formulation Technique, QFT)을 따릅니다.

- 선생님은 구글 시트 하나를 자기 구글 계정으로 복사해서 씁니다. 학생의 질문은 그 시트에만 저장됩니다.
- 학생은 브라우저만 있으면 됩니다. 계정을 만들거나 로그인하지 않고, 아무것도 설치하지 않습니다.
- 설치는 한 번, 10분 안팎이 걸립니다.

> **지금 상태**: 시험 단계입니다. [설치 페이지](https://blueshadow62.github.io/question-workshop/install/?lang=ko)는 구글의 검증을 받지 않았습니다. 설치할 때 '확인하지 않은 앱' 경고가 나오면 [설치 안내](docs/설치_안내_ko.md) 3-3을 따르십시오. 구글은 검증받지 않은 앱의 사용자를 100명으로 제한합니다.

### 수업의 흐름

선생님이 교사 화면에서 단계를 넘기면 모든 모둠 화면이 함께 넘어갑니다.

| 단계 | 모둠이 하는 일 |
|---|---|
| 0 기다리기 | 참여 코드와 모둠 이름(별명)을 넣고 들어옵니다. |
| 1 규칙 읽기 | 질문 만들기의 규칙 4개를 소리 내어 읽습니다. |
| 2 질문 만들기 | 질문 초점을 보고 떠오르는 질문을 그대로 적습니다. 이때는 질문을 고치거나 평가하지 않습니다. |
| 3 분류하기 | 질문을 닫힌 질문과 열린 질문으로 나눕니다. |
| 4 고치기 | 두 종류 질문의 좋은 점과 아쉬운 점을 적고, 닫힌 질문을 열린 질문으로(또는 그 반대로) 바꿔 씁니다. |
| 5 우선순위 정하기 | 선생님이 정한 기준에 맞는 질문을 골라 까닭을 적습니다. |
| 6 다음 단계 | 고른 질문으로 무엇을 할지 선생님의 안내를 봅니다. |
| 7 돌아보기 | 무엇을 배웠는지, 어떻게 배웠는지, 어떤 느낌이었는지, 어디에 쓸 수 있는지 적습니다. |

### 화면

| 교사 현황판 (프로젝터용) | 우선순위 정하기 (영어 화면) |
|---|---|
| ![교사 현황판](docs/images/teacher-dashboard-ko.png) | ![우선순위 정하기](docs/images/group-prioritize-en.png) |

![혼자 연습하기](docs/images/practice-ko.png)

### 할 수 있는 것

- **반마다 수업 만들기**: 사본 하나에 여러 반의 수업을 만들고, 끝냈다가 다른 날 이어서 진행할 수 있습니다.
- **회차에 맞춘 진행**: 같은 반과 몇 번째로 하는지('처음', '두 번째', '세 번째 이후')에 따라 규칙 읽기가 달라집니다. 세 번째 이후에는 분류하기와 고치기 가운데 할 활동을 고를 수 있습니다.
- **혼자 연습하기**: 게임 네 가지가 있습니다(닫힌 질문? 열린 질문? / 어느 규칙이 깨졌습니까? / 질문으로 바꾸기 / 바꿔 쓰기). 한 판은 10문제까지이고 5분쯤 걸립니다.
- **도장**: 모둠이 단계마다 할 일을 마치면 도장이 찍힙니다. 도장은 점수나 순위가 아니고, 질문의 좋고 나쁨을 따지지 않습니다.
- **한국어·영어 화면**: 모둠마다 화면 언어를 따로 바꿀 수 있습니다.
- 수업 하나에 모둠은 12개까지 들어올 수 있습니다.

### 시작하기

- 선생님: [설치 페이지](https://blueshadow62.github.io/question-workshop/install/?lang=ko)에서 버튼 하나로 설치합니다. 설치 뒤의 사용법은 [설치·사용 안내](docs/설치_안내_ko.md)를 보십시오.
- 개발자: [코드 구조](app/README.md), [올리기 안내와 배포 확인 목록](docs/올리기_안내.md). 시험은 저장소 뿌리에서 `node tools/test.js`로 돌립니다.

### 이용 조건과 출처

이 프로젝트의 코드, 화면 문구, 연습 문제는 [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) 조건으로 공개합니다. 영어로 된 규칙 4개, QFT의 영어 단계 이름, 아래 출처 문구는 RQI의 것이며 이 조건에 들어가지 않습니다. 자세한 것은 [LICENSE.md](LICENSE.md)를 보십시오.

Source: The Right Question Institute (RQI). The Question Formulation Technique (QFT) was created by RQI. Visit [rightquestion.org](https://rightquestion.org) for more information and free resources.

이 도구는 RQI가 만들거나 보증한 것이 아닙니다.

---

## English

### What this is

Question Workshop is a web app. It runs a lesson as a group game. In the game, students make, improve and choose their own questions. The steps follow the Question Formulation Technique (QFT), which was created by the Right Question Institute (RQI).

- The teacher copies one Google Sheet into their own Google account. The students' questions are saved only in that sheet.
- Students need only a web browser. They do not make accounts, do not sign in and do not install anything.
- Installation is done once and takes about 10 minutes.

> **Status**: This is a test version. Google has not verified the [install page](https://blueshadow62.github.io/question-workshop/install/?lang=en). If you see an "unverified app" warning during the install, follow section 3.3 of the [Install and use guide](docs/install_guide_en.md). Google lets only 100 users use an unverified app.

### How a lesson goes

When the teacher moves to the next stage in the teacher view, all group screens move with it.

| Stage | What each group does |
|---|---|
| 0 Waiting | Enter the join code and a group name (a nickname). |
| 1 Read the rules | Read the four rules for producing questions aloud. |
| 2 Produce questions | Look at the question focus and write each question as it comes. Do not change or judge questions at this stage. |
| 3 Categorize questions | Sort the questions into closed and open questions. |
| 4 Improve questions | Write the advantages and disadvantages of each type. Change a closed question into an open question, or the opposite. |
| 5 Prioritize questions | Choose the questions that meet the teacher's goal and write the reasons. |
| 6 Next steps | Read the teacher's instructions about what to do with the chosen questions. |
| 7 Reflect | Write what you learned, how you learned it, how you felt and where you can use it. |

### Screens

| Teacher dashboard (for a projector) | Prioritize questions (English screen) |
|---|---|
| ![Teacher dashboard](docs/images/teacher-dashboard-ko.png) | ![Prioritize questions](docs/images/group-prioritize-en.png) |

![Practice on your own](docs/images/practice-ko.png)

### Features

- **One class for each class group**: One copy can hold the classes of several class groups. You can end a class and continue it on another day.
- **Rounds**: The rules stage changes with the round ("First", "Second", "Third or later"). From the third round, you can choose which activities to do in stages 3 and 4.
- **Practice on your own**: There are four games (Closed or open? / Which rule was broken? / Make it a question / Rewrite the question). One game has up to 10 items and takes about 5 minutes.
- **Stamps**: A group gets a stamp when it finishes the task of a stage. Stamps are not scores or ranks. They do not judge whether a question is good or bad.
- **Korean and English screens**: Each group can change its screen language.
- One class can have up to 12 groups.

### Get started

- Teachers: Install with one button on the [install page](https://blueshadow62.github.io/question-workshop/install/?lang=en). For how to use the app after the install, read the [Install and use guide](docs/install_guide_en.md).
- Developers: [Code structure](app/README.md). The upload guide and the deployment checklist ([docs/올리기_안내.md](docs/올리기_안내.md)) are in Korean only. Run the tests from the repository root with `node tools/test.js`.

### License and source

The code, interface text and practice items of this project are licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The four rules in English, the English stage names of the QFT and the source line below belong to RQI. The license does not cover them. For details, see [LICENSE.md](LICENSE.md).

Source: The Right Question Institute (RQI). The Question Formulation Technique (QFT) was created by RQI. Visit [rightquestion.org](https://rightquestion.org) for more information and free resources.

This tool is not made or endorsed by RQI.
