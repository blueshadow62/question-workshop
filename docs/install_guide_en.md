# Question Workshop: install and use guide for teachers

## 1. What this is

Question Workshop is a web app that runs a lesson as a group game in which students make, improve and choose their own questions. The steps follow the Question Formulation Technique (QFT), which was created by the Right Question Institute (RQI). You copy one Google Sheet into your own Google account, and your students' questions are saved in that sheet.

What you need:

- You: one Google account (personal or school).
- Your students: a web browser. Students do not make accounts, do not sign in and do not install anything (unless your school limits access to school accounts; see step 6 in section 3.4).

Installation is done once and takes about 10 minutes.

## 2. Words used in this guide

- **Copy**: your own copy of the original sheet, in your Google Drive. The copy belongs to you. The person who made the original cannot see your copy.
- **Apps Script**: the program that is attached to the Google Sheet. When you copy the sheet, the program is copied with it.
- **Deploy as a web app**: give the program an address that students can open in a browser.
- **Teacher key**: a secret string that opens the teacher view. Setup makes a different key for each copy.

## 3. Install

Google can change the names of its menus and the text on its screens. The menu names below are the names known when this guide was written, so they may differ slightly. If a name is different, look for the item that does what the step describes.

### 3.1 Make a copy

1. Open the copy link: `<<COPY LINK>>`
2. If you are not signed in, sign in. Use the account that you will use for your lessons.
3. Click **Make a copy**. The copy is saved in your Google Drive and opens.
4. Give the copy a name that is easy to find, for example "Question Workshop - Grade 7".

### 3.2 Setup and permissions

1. Keep the copy open and wait a few seconds. A menu named `질문 공방 / Question Workshop` appears at the end of the menu bar.
2. Click `질문 공방 / Question Workshop` → `처음 설정 / Setup`.
3. When a window asks for authorization, continue and choose the account that owns the copy.
4. Read the permissions that the program asks for. It asks for two:
   - See and edit this one spreadsheet. The program needs this to save the lessons and questions in this sheet. It does not ask for your other Drive files, your email or your contacts.
   - Show menus and dialogs in the sheet. The program needs this to show the `질문 공방 / Question Workshop` menu and the teacher-link window.
5. With a personal Google account, you may see a warning that Google has not verified this app. Read section 3.3, then continue.
6. Allow the permissions.
7. Make sure that the message "설정을 마쳤습니다. / Setup is done." shows at the bottom right of the sheet.
8. If you do not see the message, click `질문 공방 / Question Workshop` → `처음 설정 / Setup` again. It is safe to click it more than once: it does not delete data.
9. Make sure that these tabs are now at the bottom of the sheet: `Sessions`, `Groups`, `Questions`, `Practice_ko`, `Practice_en`, `PracticeResults`.

### 3.3 If you see an "unverified app" warning

- What it means: Google has not reviewed the code of this program. It does not mean that Google found a problem.
- In this case: the program is in your own copy and runs in your own account. It can do only what the two permissions in step 4 of section 3.2 allow. Anyone can read its code in the copy under **Extensions** → **Apps Script**.
- How to continue: click the small link near the bottom of the warning (for example, "Advanced") to show more. Then click the link that goes on to the project. The words on the screen may differ slightly.
- If a school account blocks this step, ask your school's Google administrator. The school has blocked apps that Google has not verified.

### 3.4 Deploy the web app

What you do in this step: give the program an address that students can open. The program runs as you, and students can open it without signing in.

1. In the copy, click **Extensions** → **Apps Script**. The script editor opens in a new tab.
2. At the top right of the editor, click **Deploy** → **New deployment**.
3. Next to "Select type", click the gear icon and choose **Web app**.
4. You can leave the description empty.
5. Set "Execute as" to **Me** (your email address).
6. Set "Who has access" to **Anyone**.
   - Do not choose the similar option "Anyone with Google account". With that option, students must sign in to a Google account before the app opens. The real name of the option may differ slightly.
   - If your school does not allow **Anyone**, choose the option for users in your school's domain. Then students must open the app in a browser that is signed in to a school Google account.
7. Click **Deploy**. If a window asks for authorization again, approve it as in section 3.2.
8. Copy the "Web app URL". It ends with `/exec`.
9. Click **Done**.

To find the address later, open **Deploy** → **Manage deployments** in the editor.

### 3.5 Give the address to students

1. Give students the web app address from step 8 of section 3.4. Use the board or message channel that your class usually uses.
2. When students open the address, they see a start screen with "Join a class" and "Practice on your own".
3. To give students only the practice games, give them the web app address with `?view=practice` at the end (`…/exec?view=practice`). This address opens the game menu instead of the start screen. For the English screens, add `?view=practice&lang=en`. This address is not yet confirmed on Google (it is a check for deployment).
4. Do not give students the teacher view address (section 4). The two addresses are different.

## 4. Open the teacher view

1. Open your copy.
2. Click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view`.
3. In the window, click the "교사 화면 열기 / Open teacher view" link. The teacher view opens in a new tab.
4. When the teacher view shows, the app removes the teacher key from the address in the address bar. This keeps the key off the address bar on a projector. This is not yet confirmed on Google.

Important:

- The link contains the teacher key. Do not give the link to students.
- If you reload the teacher view, the student start screen opens instead. This is because the key is no longer in the address, and it is intended. To open the teacher view again, start again at step 1.
- The key shows in the address bar for a short time while the page opens, and it stays in the browser history. So when you show the teacher view on a projector, do not let students see the browser's address bar. In many browsers, the F11 key turns full screen on and off.
- On a computer that several people use, delete the teacher view from that browser's history after the lesson.
- If the window says "Deploy the web app first", do section 3.4 first. If it says "Run Setup from the menu first", do section 3.2 first.
- If the teacher view says "This teacher link no longer works", start again at step 2.

### 4.1 If the teacher key leaked: change the key

If a student may have seen or kept the teacher link, change the key. A person with the key can change the stage, or create a new class and so end the current one.

1. In the copy, click **Extensions** → **Apps Script**.
2. At the left of the editor, click the gear icon **Project Settings**.
3. Under "Script properties", delete the `TEACHER_KEY` row. Do not delete the other rows (`SHEET_ID`, `SHEET_OWNER`).
4. Save the script properties.
5. Go back to the sheet and click `질문 공방 / Question Workshop` → `처음 설정 / Setup`. Setup makes a new key.
6. Click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` to open the new link.

- A teacher view that is still open shows "This teacher link no longer works" within a few seconds. The old link opens the student start screen.
- The class in progress and the records do not change.
- The names on the editor screens (Project Settings, Script properties, the button that deletes a row) are not confirmed and may differ slightly.

## 5. Run one lesson

### 5.1 Choose a question focus

The question focus is the starting point from which students make questions. Write it as a short statement or phrase, not as a question. It must not show your own opinion or the conclusion that you expect. A good focus lets students wonder in many directions. For example, "The crossing light outside our school stays green for 40 seconds" is a statement, so you can use it. "Why is the crossing light too short?" is a question and contains your opinion, so do not use it.

### 5.2 Create the class

1. Open the teacher view (section 4). If no class is running, the "Create a new class" form shows.
2. Write the question focus. This box is required.
3. To show a picture with the focus, put a picture address that starts with `https://` in "Picture address". Other addresses are not accepted. You can leave this box empty.
4. Set the time to produce questions, in minutes. The default is 5 minutes. You can use 1 to 30.
5. Read the instruction for choosing priority questions. The default is "Choose the questions that you think are the most important. Choose 3." You can change it.
6. Set the number of questions to choose. The default is 3. You can use 1 to 5.
7. Click **Create the class**. A join code of 4 capital letters shows in large type.

### 5.3 Move between stages

- To go to the next stage, use the "Move to the next stage: …" button at the bottom of the teacher view. Only the buttons to and from stage 6 have their own names: **Move on to the "Next steps" stage** and **Go back to the "Next steps" stage**.
- To go back, use the "Go back to the stage: …" button. Going back does not delete what the groups wrote.
- Before you move to another stage, have the groups that are still writing press their send button. Text that was not sent disappears from the screen when the stage changes.
- The group screens show the stage that you choose. A change shows on the group screens after about three seconds.
- The "한국어" / "English" button at the top changes the screen language. Each group can change it on its own screen.

### 5.4 The stages

| Stage | What you do | What groups see and do | What the teacher view shows |
|---|---|---|---|
| 0 Waiting | Show the join code. When all groups are in, move on. | On the start screen, press "Join a class" and enter the join code and a group name. The group name must be a nickname, not a real name. | The join code in large type, the number of groups and the list of groups |
| 1 Read the rules | Have the groups read the four rules aloud. | Read the four rules, choose the rule that looks hardest to follow, write why in one line and send it. | For each rule, how many groups chose it |
| 2 Produce questions | The time starts when you move to this stage. When the time is up, move on (the stage does not change by itself). | Look at the question focus and write questions one at a time. Each question gets a number. A question cannot be changed in this stage. If a question does not end with a question mark, a tip suggests changing it into a question, but it is still accepted. When the time is up, the input box locks. | Time left, the class total and a gauge (the goal is the number of groups × 10), and each group's number of questions |
| 3 Categorize questions | Explain briefly how closed and open questions differ. | Mark each question "Closed" or "Open". | The class totals of closed and open questions, and "Sorted n/m" for each group |
| 4 Improve questions | Ask the groups to think about the good and bad points of each type. | Write and save the good and bad points of each type. Change one closed question into an open one, and one open question into a closed one. Each rewritten question is added with a new number. | Closed and open totals, and each group's number of rewritten questions |
| 5 Prioritize questions | The instruction that you wrote when you created the class shows on the group screens. | Press questions to choose the number that you set, write why and send. If fewer are chosen, the app does not send and asks for more (a group with fewer questions than that number chooses all of them). | Each group's priority questions and reason, for the groups to present. A group shows when it has sent its questions and reason; until then it shows "Still choosing". |
| 6 Next steps | In the box on the teacher view, write what the class will do with the questions, then click **Send the next steps**. You can change the text and send it again. | Read your next steps and the group's own priority questions. | The next steps that the groups see now |
| 7 Reflect | Ask the groups to write a reflection. | Write in one or two lines what they learned and how they learned it, then send. After sending, "Well done" and the group's stamps show in large type. | Each group's reflection |

- The seven stamps at the top of a group screen are stamped when the group finishes the work of a stage. They are not scores or ranks, and they do not judge whether a question is good.
- If you go back to stage 2, the time to produce questions starts again from the beginning.
- If a group's device turns off or the page reloads, the device goes back into the group by itself when the browser remembers the join details. If the browser does not remember them (some school devices block this), enter the same join code and the same group name again. Nothing that the group wrote is lost.
- At the bottom of a group screen there is "Leave this class". After a second press to confirm, the device leaves the class and goes to the start screen ("Join a class", "Practice on your own"). What the group wrote is not deleted: with the same join code and group name, the group continues. A device that joined with a wrong group name also leaves this way and joins again with the correct name (remove the wrong group as in section 5.5).

### 5.5 Remove a group that joined by mistake

If a group name is typed wrong, one more group with that name is made. That group stays in the group list of the teacher view and in the class goal (number of groups × 10). The app has no button that removes a group, so you remove it in the sheet.

1. Make sure that the class is in the Waiting stage (0). Do not remove a group in any other stage.
2. On the device that joined by mistake, press "Leave this class" and confirm (section 5.4).
3. Open the `Groups` tab of the sheet.
4. Find the row whose `code` column is the current join code and whose `name` column is the wrong name.
5. Right-click the row number and click delete row (the menu name may differ slightly).
6. After a few seconds, make sure that the group is gone from the group list of the teacher view.

Why only in the Waiting stage: in the other stages, groups save their work at any time, and the app finds the row to change by its row number. If a save and a row deletion happen at the same time, the row numbers move and the app can write over another group's row. In the Waiting stage, the groups change no rows.

### 5.6 End the class

1. There is no "end class" button. The records are already saved in the sheet.
2. For the next class (for example, another class group), click **Create a new class** at the bottom of the teacher view, then click the confirm button.
3. When you create a new class, the earlier class is marked as ended, and its group screens show "The class has ended".

## 6. Practice on your own

When students press "Practice on your own" on the start screen, they can choose one of four games. A round has up to 10 items and takes about 5 minutes.

| Game | What students do | Score |
|---|---|---|
| Closed or open? | Read a question and choose whether it is closed or open. | Yes (number correct and longest run of correct answers) |
| Which rule was broken? | Read a scene from a group and choose the rule that was not followed. | Yes |
| Make it a question | Change a statement into a question. | No (number of items finished) |
| Rewrite the question | Change a closed question into an open one, or the opposite. | No (number of items finished) |

- Only the first two games have scores, because they have answers that are fixed in advance. In the last two games, students write their own questions, and this tool never judges whether a student's own question is good. The app checks only that the box is not empty and that the text ends with a question mark. Then it shows two example questions, and the student compares them with their own question.
- At the end of a round, a student can write a nickname and press **Save the result**. When a nickname is written and saved, one row goes into the `PracticeResults` tab (within the limit in section 9). If the nickname is empty, nothing is saved.
- The browser's back button leaves the app during practice. If the page reloads, the round in progress is lost.

## 7. Where the records are

### 7.1 Tabs

| Tab | One row holds |
|---|---|
| `Sessions` | One class: join code, time created, status `live` or `ended`, question focus, picture address, time (seconds), priority instruction, number to choose, current stage, time the stage started, next steps |
| `Groups` | One group: join code, group name, time joined, hardest rule and why, good and bad points of each type, why the priority questions were chosen, reflection |
| `Questions` | One question: join code, group, number, text, type `closed` or `open`, number of the original question if rewritten, priority `true` or `false`, time written |
| `PracticeResults` | One saved practice result: time, nickname, language, game, score, number of items, longest run of correct answers |
| `Practice_ko`, `Practice_en` | Practice items (Korean, English) |

Times are written as the number of milliseconds since 1 January 1970 (UTC). To see one as a date, make a new tab, type `=Questions!H2/86400000+DATE(1970,1,1)` in a cell of that tab, then format that cell as a date and time. `Questions!H2` is cell H2 (a time) of the `Questions` tab. The result is in UTC; add your time-zone offset in hours divided by 24 (for example, `-5/24`).

Do not put formulas in empty columns of the class tabs (`Sessions`, `Groups`, `Questions`). When the app changes a row, it writes all the cells of that row again, so a formula in that column becomes a value. If you must put one in a class tab, do it after all lessons are finished, and delete that column before you create the next class.

### 7.2 See the records of one class

1. Open the `Questions` tab.
2. Click **Data** → **Create a filter** (the menu names may differ slightly).
3. Click the filter button in the `code` column header and select the join code of the class.
4. Do the same in the `Groups` tab to see what the groups wrote.

Do not change the `code` column or delete rows of a class that is running. That can break the class. The only exception is removing a group that joined by mistake, in the Waiting stage (section 5.5).

### 7.3 Edit or add practice items

Change rows, or add rows at the bottom, in `Practice_en` (English) and `Practice_ko` (Korean). Changes are used in the next round after a few seconds.

| Column | What to put in it |
|---|---|
| `game` | One of `A` (closed or open), `B` (which rule was broken), `C` (make it a question), `D` (rewrite the question). Use a capital letter. |
| `prompt` | The text that students see. For A and D, a question. For B, a scene from a group. For C, a statement. |
| `answer` | A: `closed` or `open`. B: the number of the broken rule, `1` to `4`. C: leave empty. D: the target type, `closed` or `open`. |
| `sample1`, `sample2` | For C and D, two example questions that show after the student writes. Leave empty for A and B. |
| `note` | For A and B, a short explanation that shows after the student answers. If empty, no explanation shows. |

- A row is not used if its `answer` does not fit its game or its `prompt` is empty.
- Rule numbers: 1 Ask as many questions as you can. 2 Do not stop to discuss, judge, or answer the questions. 3 Write down every question exactly as it is stated. 4 Change any statement into a question.
- A round uses 10 rows of the game, in random order.

### 7.4 The apostrophe in sheet cells

The app writes text into the sheet with an apostrophe (`'`) in front. This stops the sheet from changing text such as `1-2` into a date, or text that starts with `=` into a formula. That is why you can see `'` before the text in the formula bar when you click a cell. If you see `'` in the app itself, see section 10.

### 7.5 Do not delete the tabs

If you delete or rename a tab (`Sessions`, `Groups`, `Questions`, `Practice_ko`, `Practice_en`, `PracticeResults`), the app stops working. If you deleted a tab, click `질문 공방 / Question Workshop` → `처음 설정 / Setup`. The missing tab comes back as an empty tab with only its column headers, and a practice tab gets the original practice items again. The records that were in the deleted tab do not come back.

## 8. Privacy

- The app does not collect students' real names. Students enter only group names and, if they want to save a practice result, a nickname. The screens tell students not to use real names. Tell your students this before the lesson too.
- The app does not save email addresses, student numbers or the network addresses of devices.
- All records are saved in your copy of the sheet, in your own Google Drive. Nothing is sent anywhere else. The app uses no visitor statistics, no fonts from other sites and no scripts from other sites. If you add a picture address to a question focus, students' browsers load the picture from that address.
- Each student device's browser keeps two things: the chosen screen language, and the join code, group name and join time that let the device go back into the class. These stay in that browser and are not sent to the sheet. The join details are cleared when the group leaves with "Leave this class" on the group screen, or when the class ends. To clear everything, clear the site data (cookies and site data) in that browser.
- Do not share a copy that holds student records, and do not let colleagues copy it. A copy of your copy also copies the student records in its tabs. Give colleagues the copy link of the original instead. If you copied a copy that was already in use, click `처음 설정 / Setup` again in the new copy to make a new teacher key, and delete the copied record rows.
- Your school's rules may not allow student records in a personal Google account. Check them before you choose which account to use.
- Keeping and deleting the records is the responsibility of the teacher who made the copy and of the school, under the school's rules.

## 9. Limits

- One copy runs one class at a time. When you create a new class, the earlier class ends. If several teachers use the app, each teacher makes their own copy.
- A class can have up to 12 groups.
- In one class, a group can write up to 200 questions (rewritten questions included). After that, a message says that no more can be added.
- The `PracticeResults` tab keeps up to 20,000 practice results. After that, results are not saved, but the student screen still says that the result is saved. When you delete old rows, saving starts again.
- In a class, each group uses one device. One device per student is not supported. If two devices join with the same group name, they work as the same group.
- Group screens and the teacher view ask the server for updates every three seconds. Changes show after about three seconds.
- Your copy does not change when the original changes. To use a new version, make a new copy (a new copy also gets a new web app address).

## 10. Troubleshooting

| Problem | What to check |
|---|---|
| Students see "No open class has this join code". | 1. Check that the 4 letters are the same as the code on the teacher view. 2. Check that students opened the web app address of this copy (another copy does not have this class). 3. Check that you created the class in the teacher view. |
| A group cannot join again. | 1. Check that the group used the same join code and the same group name as before (capital letters and spaces at the start or end do not matter). 2. If the screen says the class already has 12 groups, join with the name of a group that is already in. 3. If the screen says "This class has ended", you created a new class. Use the new join code. |
| The screen says "Reconnecting". | 1. Check the internet connection of that device. The screen updates when the connection is back. 2. If it continues on all group screens, check that each group uses one device and that there are no more than 12 groups. 3. If it still continues, open the app again after a few minutes. |
| The teacher view says "This teacher link no longer works". | In the sheet, click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` to get the link again. Do not use an old saved link or a link from another copy. |
| The teacher view was reloaded and now shows the student start screen. | This is normal. When the teacher view shows, the app removes the key from the address bar (section 4), so the reloaded address has no key. This is intended, so that no key stays on a projector. In the sheet, click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` to open it again. |
| A student may have seen or kept the teacher link. | Change the key as in section 4.1. |
| A group name was typed wrong. | On that device, press "Leave this class", confirm, and join again with the correct name. Remove the wrong group in the Waiting stage as in section 5.5. |
| The teacher link opens the student start screen ("Join a class"). | When the teacher key in the link does not match the key of this copy, the start screen opens instead of the teacher view. This happens with a link from another copy or an old saved link. If this copy was made from a copy that was already in use, run Setup again in this copy and get a new link from the menu. Get the link again with `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` in this copy. If the window says "Run Setup from the menu first", click `처음 설정 / Setup`, then open the link again. |
| After a change to the program, the web app still shows the old version. | The web app shows the version that was deployed. In the editor, click **Deploy** → **Manage deployments**, click the pencil (edit) button, choose a new version and click **Deploy**. The address stays the same and the new version shows. If you made a new copy, do section 3.4 in the new copy and give students the new address. |
| Every text in the app starts with an apostrophe (`'`). | An apostrophe in the sheet's formula bar is normal (section 7.4). If the app screens (group names, questions) show `'`, the program does not work as expected with your sheet. Do not use it in class, and tell the person who gave you the copy link. |

## 11. Source and license

Source: The Right Question Institute (RQI). The Question Formulation Technique (QFT) was created by RQI. Visit rightquestion.org for more information and free resources.

This tool is not made or endorsed by RQI. It is a tool that runs lessons by following RQI's QFT.

License: the code, interface text and practice items that were written for this project are licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0), https://creativecommons.org/licenses/by-nc-sa/4.0/. The four rules in English, the English stage names of the QFT and the source line above belong to RQI and are not covered by this license. This tool uses them under the conditions that RQI sets (credit to RQI, no commercial use). See `LICENSE.md` in the repository for details.
