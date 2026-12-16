# Question Workshop: install and use guide for teachers

## 1. What this is

Question Workshop is a web app that runs a lesson as a group game in which students make, improve and choose their own questions. The steps follow the Question Formulation Technique (QFT), which was created by the Right Question Institute (RQI). You copy one Google Sheet into your own Google account, and your students' questions are saved in that sheet. One copy can hold the classes of several class groups, and you can continue each class on another day.

What you need:

- You: one Google account (personal or school).
- Your students: a web browser. Students do not make accounts, do not sign in and do not install anything (unless your school limits access to school accounts; see step 6 in section 3.4).

Installation is done once and takes about 10 minutes.

## 2. Words used in this guide

- **Copy**: your own copy of the original sheet, in your Google Drive. The copy belongs to you. The person who made the original cannot see your copy.
- **Apps Script**: the program that is attached to the Google Sheet. When you copy the sheet, the program is copied with it.
- **Deploy as a web app**: give the program an address that students can open in a browser.
- **Teacher key**: a secret string that opens the teacher view. Setup makes a different key for each copy.
- **Class**: what you create in the teacher view for one class group. Each class has one join code. You can end a class and open it again later to continue.
- **Round**: how many times this class group has used the technique ("First", "Second", "Third or later"). You choose it when you create the class.

## 3. Install

Google can change the names of its menus and the text on its screens. The menu names below are the names known when this guide was written, so they may differ slightly. If a name is different, look for the item that does what the step describes.

### 3.0 Install with the install page (recommended)

The install page installs Question Workshop in your Google account. It does section 3.1 (make a copy) and section 3.4 (deploy the web app) for you. The addresses of the install page are:

- English: https://blueshadow62.github.io/question-workshop/install/?lang=en
- 한국어: https://blueshadow62.github.io/question-workshop/install/?lang=ko

The install page asks for three permissions:

- Make and edit one Google Sheet that the page makes. The page cannot see the other files in your Drive.
- Make an Apps Script project in that sheet and put the code into it.
- Deploy that project as a web app.

Steps:

1. Open the install page.
2. Click **Sign in with Google and install**.
3. Choose the Google account that you will use for your lessons.
4. Google shows an "unverified app" warning. This is because Google has not verified the install page. Read section 3.3, then continue.
5. Allow all three permissions. Select every box. If you leave one out, the install cannot continue, and the page asks you to try again.
6. If a yellow box says "You must turn on the Apps Script API", do these steps. If it does not, go to step 7.
   1. Open https://script.google.com/home/usersettings.
   2. Set "Google Apps Script API" to "On".
   3. Come back to the install page and click **It is on. Continue the install**.
   4. For some minutes after you turn it on, you can see the same message again. If so, wait and click the same button again.
7. Wait until all five steps show "✓ done": "Make the Google Sheet", "Make the Apps Script project", "Put the code into the project", "Make a version", "Deploy the web app".
8. In the box "The install is done", click **Copy the address** to copy the web app address. This is the address that you give to students.
9. In the same box, click the link "the new sheet" to open the new sheet. Wait some seconds until the menu `질문 공방 / Question Workshop` shows.
10. Click `질문 공방 / Question Workshop` → `처음 설정 / Setup` and approve the permissions. Students cannot open the web app before you approve.
11. Click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view`. Paste the web app address from step 8 one time. The first run can take more than some seconds (seen in a real test on 2026-12-07).
12. Give the web app address to students.

If a step fails, the page shows the error and the button **Try again from the failed step**. The steps that are done are not done again, so a second sheet is not made.

Current limits:

- Google has not verified the install page. Google lets only 100 users use an unverified app. If the limit is full and you cannot sign in, install by hand with sections 3.1 to 3.4.
- The administrator of a school Google Workspace can block apps that Google has not verified. If this happens, use a personal account or install by hand.
- The install page does not update a copy that you already use. To update a copy, follow section 3.6.

Which sections to do next, and which to skip:

- Skip: section 3.1 (make a copy) and section 3.4 (deploy the web app). The install page did them.
- Read section 3.3 if you see an "unverified app" warning.
- Steps 9 and 10 above are section 3.2 (setup and permissions). Step 11 is section 4 (open the teacher view). Step 12 is section 3.5 (give the address to students). Do the checks of each section in that section (for example, the tab check in section 3.2).

### 3.1 Make a copy

Do sections 3.1 to 3.4 by hand when you cannot use the install page (section 3.0).

1. Open the copy link: https://docs.google.com/spreadsheets/d/1bema3BarsOzBQlo3SqGeIoxLTT9QbwxuthBAgiEzNtk/copy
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
- For the install page (section 3.0): Google verification needs a domain that the developer owns. The install page is on GitHub Pages (`github.io`), so it is not verified. The install page can do only what the three permissions in section 3.0 allow. The access token and the replies from Google do not go to the developer (privacy policy, section 2). The code is public in the GitHub repository.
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
3. To give students only the practice games, give them the web app address with `?view=practice` at the end (`…/exec?view=practice`). This address opens the game menu instead of the start screen. For the English screens, add `?view=practice&lang=en`.
4. Do not give students the teacher view address (section 4). The two addresses are different.

### 3.6 Update a copy that you already use

Your copy does not change when the original changes. There are two ways to use a new version.

- Make a new copy (from section 3.1). This is the simplest way. The new copy gets a new web app address, so give students the new address. The classes of the old copy stay in the old copy and do not show in the class list of the new copy.
- Put the new code into the copy that you use. The class list, the records and the web app address stay. Use this way if you have classes to continue on another day. Do these steps:

1. Get the code files of the new version: `<<WHERE TO GET THE NEW CODE>>`
2. In the copy, click **Extensions** → **Apps Script**.
3. For each file in the editor, delete all its content and paste the content of the received file with the same name. The file names and the order are in `docs/올리기_안내.md`, section 3, in the repository.
4. Press `Ctrl+S` to save.
5. In the editor, open **Deploy** → **Manage deployments**. Click the pencil (edit) button, choose a new version and click **Deploy**. This makes the same web app address use the new code. Do not click **New deployment**: it makes one more address.
6. Go back to the sheet and click `질문 공방 / Question Workshop` → `처음 설정 / Setup` once. The columns that the new version needs are added at the end of the tabs. The columns and records that are there do not change.
7. Open the teacher view (section 4). If you created classes before, make sure that they show in the class list with "Round: First".

- If you forget step 6, no records are lost: the app adds the missing columns by itself the first time it saves. But still do step 6 as the documented step. Setup also saves again the information that the web app uses to find this sheet.
- From the version of 2026-12-02, if one group has two rows with the same question text (for a rewritten question, also the same original number), the app uses only the first row (section 7.1). If, with an older version, a group wrote the same question twice on purpose in a class, the numbers of the later questions of that class can move down by one after you put in the new code. So do not change the version while a class is in progress.
- The names in the editor (Manage deployments, the pencil button, new version) may differ slightly. The added columns of step 6 were confirmed on Google on 2026-12-02. Step 5 (a new version at the same address) is not yet confirmed with these steps (it is a check for deployment).

## 4. Open the teacher view

1. Open your copy.
2. Click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view`.
3. A window asks for the address. The first time, paste the web app address that you copied in section 3.4, step 8 (it ends with `/exec`), and click **OK**. The app saves this address. After that, keep the window empty and click **OK**. If you deployed the web app again and the address changed, paste the new address.
4. In the next window, click the "교사 화면 열기 / Open teacher view" link. The teacher view opens in a new tab.
5. When the teacher view shows, the app removes the teacher key from the address in the address bar. This keeps the key off the address bar on a projector.
6. The teacher view opens with the class list (section 4.2). If only one class is in progress, the board of that class opens at once.

Important:

- The link contains the teacher key. Do not give the link to students.
- If you reload the teacher view, the student start screen opens instead. This is because the key is no longer in the address, and it is intended. To open the teacher view again, start again at step 1.
- The key shows in the address bar for a short time while the page opens, and it stays in the browser history. So when you show the teacher view on a projector, do not let students see the browser's address bar. In many browsers, the F11 key turns full screen on and off.
- On a computer that several people use, delete the teacher view from that browser's history after the lesson.
- If the window says "This is not a web app address", copy the address from section 3.4, step 8 again and paste it. The address starts with `https://script.google.com/` and ends with `/exec`. If the window says "Run Setup from the menu first", do section 3.2 first.
- If the link opens a Google page that says the file cannot be opened or the page is not found, the saved address is incorrect. Start again at step 2 and paste the web app address again in step 3.
- If the teacher view says "This teacher link no longer works", start again at step 2.

### 4.1 If the teacher key leaked: change the key

If a student may have seen or kept the teacher link, change the key. A person with the key can create classes, change the stage, and end or reopen classes.

1. In the copy, click **Extensions** → **Apps Script**.
2. At the left of the editor, click the gear icon **Project Settings**.
3. At the bottom, under "Script properties", click **Edit script properties**, then click the `×` at the right of the `TEACHER_KEY` row to delete it. Do not delete the other rows (`SHEET_ID`, `SHEET_OWNER`, `WEB_URL`).
4. Click **Save script properties**.
5. Go back to the sheet and click `질문 공방 / Question Workshop` → `처음 설정 / Setup`. Setup makes a new key.
6. Click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` to open the new link.

- A teacher view that is still open shows "This teacher link no longer works" (a board within a few seconds, the class list within 20 seconds). The old link opens the student start screen.
- The classes in progress, the ended classes and the records do not change.
- The names on the editor screens (Project Settings, Script properties, Edit script properties, the `×` at the right of a row, Save script properties) were confirmed on 2026-12-02 on a Korean-language screen. The names in this guide are translations of the Korean names, so the names on an English screen may differ slightly.

### 4.2 The class list

The class list shows the classes of this copy in the order they were created, newest first.

- Each row shows: the class name ("Unnamed class (join code)" if you did not write one), the status ("In progress" or "Ended"), the round, the stage where the class stopped, the number of groups, and the date created.
- Buttons of a class in progress: **Open** (goes to the board) and **End this class** (section 5.6).
- Buttons of an ended class: **View the record** (a board without stage buttons, only to look) and **Reopen** (section 5.6).
- Use **Create a new class** at the top to create a class (section 5.2).
- The list loads when you come to the screen, when you click **Refresh the list**, and every 20 seconds while the screen shows. The line "List loaded at …" above the list gives the time of the last load. When you come back to the list from a board or from the create form, "Loading the class list…" shows until the new list arrives.
- The list shows the 30 classes that were created most recently.
- The list shows nothing that students wrote. But it shows the class names, so do not use student names as class names.

## 5. Run lessons

Before your first lesson, read the tips in section 5.9.

### 5.1 Choose a question focus

The question focus is the starting point from which students make questions. Write it as a short statement or phrase, not as a question. It must not show your own opinion or the conclusion that you expect. A good focus lets students wonder in many directions. For example, "The crossing light outside our school stays green for 40 seconds" is a statement, so you can use it. "Why is the crossing light too short?" is a question and contains your opinion, so do not use it.

- In the create form, if the question focus ends with a question mark, this note shows under the box: "A question focus is a statement or a phrase, not a question. You can still create the class as it is." It is only advice; it does not stop you.
- The question focus shows on the group screens and on the board from the Produce questions stage (2). It does not show in the Waiting and Read the rules stages. This keeps the groups on the rules instead of the topic while they read them.

### 5.2 Create the class

1. Open the teacher view (section 4). In the class list, click **Create a new class**.
2. Write the class name. This box is optional. You find the class by this name in the class list and on the board. You can use up to 30 characters. Do not write student names.
3. Under "Round with this class", choose **First**, **Second** or **Third or later**. When you write a class name, the app counts the classes with the same name in the list and chooses the next round for you; a line under the choice says why. If that round is wrong, change it.
4. If the round is **Third or later**, "Activities" shows. Choose them with the help of "What the round changes" below.
5. Write the question focus. This box is required.
6. To show a picture with the focus, put a picture address that starts with `https://` in "Picture address". Other addresses are not accepted. You can leave this box empty.
7. Set the time to produce questions, in minutes. The default is 5 minutes. You can use 1 to 30.
8. Read the instruction for choosing priority questions. The default is "Choose the questions that you think are the most important. Choose 3." You can change it.
9. Set the number of questions to choose. The default is 3. You can use 1 to 5.
10. Click **Create the class**. The board of the class opens, and a join code of 4 capital letters shows in large type.

- To stop without creating a class, click **Go back to the class list without creating**.
- A new class does not end the other classes.
- The app does not count rounds by itself. It chooses a round for you only from the number of classes with the same class name (spaces at the start or end and capital letters do not matter). So always write the same name for the same class group. Old classes that are not in the list are not counted.
- If 30 classes are in progress, the message "There are 30 classes in progress. End a class that is finished in the list, then try again." shows and no class is created.

What the round changes:

| Round | Read the rules (stage 1) | Activities (stages 3 and 4) |
|---|---|---|
| First, Second | The groups read the four rules aloud, then choose the rule that looks hardest to follow and send it with a reason. Do not skip this talk about the rules: it is the time in which students learn them. | The groups do all three activities: sorting, good and bad points, and rewriting. You cannot choose them. |
| Third or later | A short reminder. The groups read the four rules again and press the one rule to watch especially today. It is saved at once, with no reason. | Choose them under "Activities": **Sort questions into closed and open** (stage 3), **Write good and bad points** (stage 4), **Rewrite questions** (stage 4). All three are on at first. |

- When you turn off sorting, rewriting turns off too and is locked, because rewriting uses sorted questions.
- A stage with none of its activities on is skipped. With sorting off, stage 3 is skipped. With both good and bad points and rewriting off, stage 4 is skipped. With all three off, the class goes from producing questions straight to prioritizing.
- After you create a class, you cannot change its round or activities.

### 5.3 Move between stages

- To go to the next stage, use the "Move to the next stage: …" button at the bottom of the teacher view. Only the buttons to and from stage 6 have their own names: **Move on to the "Next steps" stage** and **Go back to the "Next steps" stage**.
- To go back, use the "Go back to the stage: …" button. Going back does not delete what the groups wrote.
- The buttons pass over the stages that this class skips ("What the round changes" in section 5.2). The button text names the stage that the button really goes to. For example, in a class with sorting off and good and bad points on, the Produce questions stage shows "Move to the next stage: Improve questions".
- Before you move to another stage, have the groups that are still writing press their send button. Text that was not sent disappears from the screen when the stage changes.
- A group device sends its saves one at a time. A save that waits for the save before it is not sent if the stage changes in the meantime. So move on after the sent work shows on the group screen (a question in the question list; other text as the line "Saved." or "… sent." next to its button). The one exception is the sorting buttons between the Categorize and Improve stages: those presses are sent even when you move between these two stages.
- The group screens show the stage that you choose. A change shows on the group screens after about three seconds.
- The "한국어" / "English" button at the top changes the screen language. Each group can change it on its own screen.
- **Back to the class list** at the bottom of the board goes to the class list. The class does not end, and the group screens do not change.
- The class name is always at the top of the board. When you move between the classes of several class groups, check it to see which class the buttons move.

### 5.4 The stages

| Stage | What you do | What groups see and do | What the teacher view shows |
|---|---|---|---|
| 0 Waiting | Show the join code. When all groups are in, move on. | On the start screen, press "Join a class" and enter the join code and a group name. The group name must be a nickname, not a real name. The top of the screen shows the stage name instead of the question focus. | The class name, the join code in large type, the number of groups and the group table |
| 1 Read the rules | Have the groups read the four rules aloud. Do not tell the question focus in this stage. | First and second rounds: read the four rules, choose the rule that looks hardest to follow, write why in one line and send it. Third round or later: read the four rules again and press the one rule to watch today (it is saved at once). | The class name and "The question focus appears at the produce stage.", and for each rule how many groups chose it (from the third round, chose it as today's rule) |
| 2 Produce questions | The time starts when you move to this stage. When the time is up, move on (the stage does not change by itself). | The question focus shows for the first time in this stage. Look at it and write questions one at a time. Each question gets a number. A question cannot be changed in this stage. If a question does not end with a question mark, a tip suggests changing it into a question, but it is still accepted. When the time is up, the input box locks. | The question focus, the time left and the class total. When the time left is 0, the button **Restart the question time** shows. |
| 3 Categorize questions | Explain briefly how closed and open questions differ. | Each question has a "Closed" button and an "Open" button. Each press turns a button on or off. For a closed question, turn on only "Closed"; for an open question, only "Open". If the group cannot decide, turn on both buttons. With both off, the question is not sorted again. | The class totals of closed and open questions, "Questions marked both closed and open: n" and "Questions not sorted yet: n" |
| 4 Improve questions | Ask the groups to think about the good and bad points of each type. | Only the activities of this class show. Good and bad points: write and save the good and bad points of each type. Rewriting: change one closed question into an open one, and one open question into a closed one. Each rewritten question is added with a new number. A question with both buttons on, or with neither on, has no **Rewrite** button. In a class that sorts, the sorting buttons are on this stage too, so the groups can change their sorting. | The same totals as in stage 3 |
| 5 Prioritize questions | The instruction that you wrote when you created the class shows on the group screens. Do not change or judge the questions that a group chooses. | Press questions to choose the number that you set, write why and send. If fewer are chosen, the app does not send and asks for more (a group with fewer questions than that number chooses all of them). | Each group's priority questions and reason, for the groups to present. A group shows when it has sent its questions and reason; until then it shows "Still choosing." In the record of a class that was ended at this stage, a group that did not send its reason also shows its chosen questions, with "No reason was sent." under them. |
| 6 Next steps | In the box on the teacher view, write what the class will do with the questions, then click **Send the next steps**. You can change the text and send it again. | Read your next steps and the group's own priority questions. | The next steps that the groups see now |
| 7 Reflect | Ask the groups to write a reflection. | Four questions show: what they learned, how they learned it, how they felt while they did it, and where they could use what they learned. There is one box, and the group can send without answering all four. After sending, "Well done" and the group's stamps show in large type. | Each group's reflection |

- The stamps at the top of a group screen are stamped when the group finishes the work of a stage. They are not scores or ranks, and they do not judge whether a question is good. The stamps of the stages that this class skips are left out on the group screen, and the other stamps keep their real stage numbers (for example, 1 2 4 5 6 7). The group table on the board always shows seven stamps.
- At first, the group table on the board shows only the group names and stamps. Click **Show numbers per group** to see a number for each group ("Sorted n/m" in the Categorize stage, "Rewritten: n" in the Improve stage, the number of questions in the other stages). Click it again to hide them. They are hidden again when you open another class or open the screen again. The number of questions is not a race between groups, so keep the numbers hidden when the screen is projected. The class total has no goal either.
- Under the button that moves to the Prioritize stage, the board shows how many groups have fewer than 5 questions, if there are any: "Groups with fewer than 5 questions: n. You can give more time to produce questions before they prioritize." It does not name the groups. To give more time, go back to the Produce questions stage. In a third-round class with all activities off, the Produce questions stage moves straight to the Prioritize stage, so this line shows in the Produce questions stage. Then it shows only after the time left is 0, and it hides again when you click **Restart the question time**. This keeps "5" from looking like a goal while the groups produce questions.
- If you go back to stage 2, the time to produce questions starts again from the beginning.
- If a group screen is on a stage that this class does not do (for example, while you go back), it shows only one line: "Your class does not do this stage today. Wait for your teacher to move on."
- If a group's device turns off or the page reloads, the device goes back into the group by itself when the browser remembers the join details. If the class is closed, the closed-class screen shows (section 5.6). If the browser does not remember them (some school devices block this), enter the same join code and the same group name again. Nothing that the group wrote is lost.
- At the bottom of a group screen there is "Leave this class". After a second press to confirm, the device leaves the class and goes to the start screen ("Join a class", "Practice on your own"). What the group wrote is not deleted: with the same join code and group name, the group continues. A device that joined with a wrong group name also leaves this way and joins again with the correct name (remove the wrong group as in section 5.5).

### 5.5 Remove a group that joined by mistake

If a group name is typed wrong, one more group with that name is made. That group stays in the group table of the board, and it is counted in the number of groups with fewer than 5 questions. The app has no button that removes a group, so you remove it in the sheet.

1. If the class is not in the Waiting stage (0), end it in the class list (section 5.6).
2. If another class of this copy is being run with group devices now, wait until that class is over.
3. On the device that joined by mistake, press "Leave this class" and confirm (section 5.4).
4. Open the `Groups` tab of the sheet.
5. Find the row whose `code` column is the join code of the class and whose `name` column is the wrong name.
6. Right-click the row number and click delete row. Or click a cell of that row, then click **Edit** → **Delete** → **Delete row N** in the menu at the top (N is the row number). These menu names are translations of the names seen on a Korean-language screen, so the names on an English screen may differ slightly.
7. After a few seconds, make sure that the group is gone from the group table of the board.
8. If you ended the class in step 1, reopen it in the class list (section 5.6).

Why only when no group of any class is writing: in every stage except Waiting, groups save their work at any time, and the app finds the row to change by its row number. All classes of this copy write in the same `Groups` and `Questions` tabs, so a save of another class can also happen at the same time as a row deletion. Then the row numbers move and the app can write over another group's row. In a class in the Waiting stage and in an ended class, the groups change no rows.

### 5.6 End and reopen a class

When you end a class, group devices can no longer write in it. Nothing is deleted, and you can open the class again. End the class at the end of each lesson, and reopen it in the next lesson.

To end a class:

1. Click **Back to the class list** at the bottom of the board. The board has no end button.
2. In the class list, click **End this class** in the row of the class.
3. When "When you end the class, the groups see a screen that says the class is closed. …" shows, click **End the class**. To keep the class open, click **Cancel**.
4. The status of the row changes to "Ended", and the buttons **View the record** and **Reopen** show.

The group screens after you end the class:

- Within a few seconds they show the screen "This class is closed". It says that everything the group sent is saved, and that text that was not sent before the class closed is not saved.
- The device keeps its join details. After a reload, or when the address is opened again the next day, the same closed screen shows.
- The closed screen asks every 30 seconds whether the class is open again. **Check again** asks at once.
- After **Leave this class** and a second press to confirm, the device clears its join details and goes to the start screen. What the group wrote is not deleted.
- If the join code of an ended class is entered in the join form, the message "The class with this join code is closed now. …" shows.

View the record: in the row of an ended class, **View the record** opens the board of that class without stage buttons. "This class has ended" shows at the top. It shows the stage screen at the time the class was ended.

To reopen a class:

1. In the class list, click **Reopen** in the row of the ended class. Or click **Reopen** at the bottom of a board opened with **View the record**.
2. When "When you reopen the class, its groups can join again with the same join code and continue." shows, click **Reopen the class**. To keep it ended, click **Cancel**.
3. The class is in progress again, at the stage where it was ended.
4. Group devices on the closed screen go back to that stage within 30 seconds, or at once with **Check again**. Their questions are still there. A device that left joins again with the same join code and group name.

- Ending and reopening each need a second press. This keeps a wrong click in front of the projector from closing or opening a class.
- After you end a class, the keyboard focus goes to **View the record**. One more key press does not reopen the class.
- If 30 classes are in progress, you cannot reopen a class. End a class that is finished first.
- If you end a class in the teacher view of another window, a board that shows that class goes to the class list with "The class that was open here was ended or removed in another window. Choose a class from the list again."

### 5.7 Continue a class in the next lesson

You:

1. Open the teacher view (section 4).
2. If the class is ended, click **Reopen** in the class list and confirm (section 5.6).
3. Click **Open** for the class. The board opens at the stage where the class stopped. If it stopped more than 6 hours ago, the line "This class is being continued. It stopped at the stage: …" shows.
4. If the class stopped in the Produce questions stage and the time left is 0, click **Restart the question time** to give time again. The time starts again from the beginning.
5. If needed, move forward or back to the stage where you want to continue.

Students:

- On the same device as last time: open the web app address only. If the browser remembers the join details, the device goes straight to the group's current stage. If the class is still closed, the closed screen shows, and the device goes back to the stage when you reopen the class.
- On another device, or on a device that does not remember the join details: on the start screen, press "Join a class" and enter the same join code and the same group name. Capital letters and spaces at the start or end of the group name do not matter.
- So have each group write down its join code and group name. The join code always shows at the bottom of the board.
- If the questions of the last lesson do not show on another device (in the Categorize stage, "0 of 0 questions are sorted."), the group name was typed wrong. A new group with that name also shows in the group table of the board. Capital letters and spaces at the start or end do not matter, but the letters and the spaces in the middle must be exactly the same. On that device, press "Leave this class", confirm, and join again with the correct name. Remove the new group as in section 5.5.
- If several class groups use the same devices, have the groups look at the line "Join code …, group …" at the bottom of the group screen when the lesson starts (for example, "Join code KWMR, group Whales"). If that join code is not the join code on the board, the device is in the class of the class group before. Press "Leave this class", confirm, and join with the join code on the board.

### 5.8 If you teach several class groups

- Create a separate class for each class group, and write the class name. Use the same class name for the same class group in later rounds.
- You do not need a separate copy for each class group. If several teachers use the app, each teacher makes their own copy.
- Up to 30 classes can be in progress. But run only one class with student devices at the same time. The web app runs every request in your account, and Google limits how many runs one account can have at the same time. Two classes at the same time make twice the requests, so screens can be slow or show errors. How this limit really applies is not yet confirmed on Google (it is a check for deployment).
- A class that is in progress but that no device has open puts no load on the app.
- When you open the class of another class group, first check the class name at the top of the board.
- If several class groups use the same devices one after another, a device goes straight into the class of the class group before when the address is opened, without a question. If that class is in progress, its stage screen shows; if it is ended, the screen "This class is closed" shows. Both screens show the join code and group name at the bottom, so have the groups check that code against the code on the board when the lesson starts (section 5.7). If you end each class at the end of its lesson (section 5.6), the groups of the next class group cannot change the records of the class before.

### 5.9 Tips for running the lesson

Points to keep when you run the Question Formulation Technique in class. How the app helps is in brackets.

- Make groups of 3 to 5 students.
- The student who types on the device (the scribe) also gives their own questions.
- For the first time, plan about 45 minutes.
- While the groups produce questions, do not give example questions.
- Do not explain the question focus. If a group asks, read the focus to them again as it is (the app shows the focus only from the Produce questions stage).
- While the groups produce questions, do not let them change or argue about questions (the app does not let a group change a question in this stage).
- When a statement comes up, have the group change it into a question (the app shows a tip for text that does not end with a question mark, but it does not stop it).
- Do not praise single questions. Take every contribution in the same short way.
- Do not set a number of questions as a goal, and do not compare groups (the app shows no goal, and shows numbers per group only when you click **Show numbers per group**).
- The groups choose their own priority questions. Do not choose for them, and do not say which question is better.
- Before the groups prioritize, make sure that each group has five or six questions or more (the app shows how many groups have fewer than 5 questions).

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
| `Sessions` | One class: join code, time created, status `live` (in progress) or `ended`, question focus, picture address, time (seconds), priority instruction, number to choose, current stage, time the stage started, next steps, class name `label`, round `round` (`1`, `2` or `3`), activities `parts` (the ones that are on, of `sort`, `weigh` and `convert`) |
| `Groups` | One group: join code, group name, time joined, hardest rule and why (from the third round, only the number of today's rule), good and bad points of each type, why the priority questions were chosen, reflection |
| `Questions` | One question: join code, group, number, text, type `closed`, `open`, `both` (both buttons on) or empty (not sorted), number of the original question if rewritten, priority `true` or `false`, time written |
| `PracticeResults` | One saved practice result: time, nickname, language, game, score, number of items, longest run of correct answers |
| `Practice_ko`, `Practice_en` | Practice items (Korean, English) |

Times are written as the number of milliseconds since 1 January 1970 (UTC). To see one as a date, make a new tab, type `=Questions!H2/86400000+DATE(1970,1,1)` in a cell of that tab, then format that cell as a date and time. `Questions!H2` is cell H2 (a time) of the `Questions` tab. The result is in UTC; add your time-zone offset in hours divided by 24 (for example, `-5/24`).

The `label`, `round` and `parts` columns of `Sessions` were added in a newer version, so they are at the end of the tab. In the rows of classes made with an older version, these cells are empty, and the app reads those classes as round "First" with all activities.

The `no` column (number) of `Questions` is only a value for reference. The app does not read it. It numbers the questions 1, 2, 3… in each group, in the order of the rows of the class in the tab. So if you delete rows of `Questions` or change their order (for example, by sorting), the numbers of the later questions change. The original number (`fromNo`) of a rewritten question then points to a different question. If one group has two rows with the same question text (for a rewritten question, also the same original number), the app uses only the first row and does not count the second. These two rows can occur when a group device sends a question again because it did not get an answer.

So do not delete or sort rows of the `Questions` tab. To see only the rows of one class or one group, use only a filter, or use a filter view (section 7.2). Do not use the sort items of the filter button (such as **Sort A → Z**), because they change the order of the rows in the tab. Do not use the sort items in a filter view either.

For an inappropriate question, do not delete its row. Change the `text` cell (the question text) of that row. The order of the rows stays the same, so the numbers stay the same. Obey these rules when you change the text. If you do not obey them, the numbers of the questions of that group can change, or the text that you changed can go back to the old text.

1. Change the text only when no class of this copy is in progress on group devices. When a group saves, the app writes again all rows from the first to the last row that it changes, with the values that it read before. This includes the rows of other classes between them. A text that you change after the read can go back to the old text.
2. In the same class (`code`) and the same group (`group`), find all rows that have the same text as that question, and change all of them to the same new text. If the group sent the question again (the two rows above) and you change only one row, the app starts to count a row that it did not count before.
3. The new text must be different from the text of each other question of that group. If you change two questions, give each a different text (for example, "Question changed by the teacher 1" and "Question changed by the teacher 2"). When two rows of one group have the same text and the same original number, the app does not count the second row.
4. Do not make the cell empty. The app reads an empty cell as a text too, so two empty rows can cause the same problem as in rule 3.

Do not change the column headers in the first row of a tab (names such as `code` or `label`). The app finds each column by the name in its header. If you change a header, even by one space at the end, the app does not find that column and adds a new column with the correct name at the end of the tab. The values of the old column are then not seen by the app. You can add your own columns, also in the middle: the app finds its columns by name (this was confirmed on Google on 2026-12-02).

Do not put formulas in empty columns or in your own columns of the class tabs (`Sessions`, `Groups`, `Questions`). When the app changes a row, it writes all the cells of that row again, so a formula in that column becomes a value. If you must put one in a class tab, do it when no class is in progress, and delete that column before you create or reopen a class.

### 7.2 See the records of one class

1. Open the `Questions` tab.
2. Click **Data** → **Create a filter** (the menu names may differ slightly). Do not use the sort items of the filter button (such as **Sort A → Z**) (section 7.1). To look without a change to the screens of other people, click **Data** → **Create filter view** instead of **Create a filter**, and do step 3 in that filter view.
3. Click the filter button in the `code` column header and select the join code of the class.
4. Do the same in the `Groups` tab to see what the groups wrote.

You can also see an ended class with **View the record** in the class list of the teacher view (section 5.6). It shows only the stage screen at the time the class was ended, so see everything the groups wrote in the sheet.

Do not change the `code` column or delete rows of a class. That can break the class. An ended class can be reopened, so this applies to classes in progress and to ended classes. There are two exceptions: removing the `Groups` row of a group that joined by mistake, under the conditions and in the steps of section 5.5, and changing the `text` cell of an inappropriate question, under the rules of section 7.1. Never delete rows of the `Questions` tab.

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
- Each student device's browser keeps two things: the chosen screen language, and the join code, group name and join time that let the device go back into the class. These stay in that browser and are not sent to the sheet. The join details are cleared when the group leaves with "Leave this class" on the group screen or on the closed-class screen. They are not cleared when you end the class, so that the group can continue when you reopen it. To clear everything, clear the site data (cookies and site data) in that browser.
- The class name is saved in the `Sessions` tab and shows in the class list and on the board. Do not write student names in it.
- Do not share a copy that holds student records, and do not let colleagues copy it. A copy of your copy also copies the student records in its tabs. Give colleagues the copy link of the original instead. If you copied a copy that was already in use, click `처음 설정 / Setup` again in the new copy to make a new teacher key, and delete the copied record rows.
- Your school's rules may not allow student records in a personal Google account. Check them before you choose which account to use.
- Keeping and deleting the records is the responsibility of the teacher who made the copy and of the school, under the school's rules.

## 9. Limits

- One copy can hold many classes. Up to 30 classes can be in progress, and a new class does not end the other classes. Run only one class with student devices at the same time (section 5.8). If several teachers use the app, each teacher makes their own copy.
- The class list shows only the 30 classes that were created most recently. Older classes stay in the sheet, but you cannot open or reopen them from the list.
- The app does not count rounds; you choose the round (section 5.2).
- A class can have up to 12 groups.
- In one class, a group can write up to 200 questions (rewritten questions included). After that, a message says that no more can be added.
- The `PracticeResults` tab keeps up to 20,000 practice results. After that, results are not saved, but the student screen still says that the result is saved. When you delete old rows, saving starts again.
- In a class, each group uses one device. One device per student is not supported. If two devices join with the same group name, they work as the same group.
- Group screens and the board ask the server for updates every three seconds. Changes show after about three seconds. The class list asks every 20 seconds, and the closed-class screen every 30 seconds.
- Your copy does not change when the original changes. To use a new version, follow section 3.6.

## 10. Troubleshooting

| Problem | What to check |
|---|---|
| Students see "No open class has this join code". | 1. Check that the 4 letters are the same as the code on the teacher view. 2. Check that students opened the web app address of this copy (another copy does not have this class). 3. Check that you created the class in the teacher view. |
| A group cannot join again. | 1. Check that the group used the same join code and the same group name as before (capital letters and spaces at the start or end do not matter). 2. If the screen says the class already has 12 groups, join with the name of a group that is already in. 3. If the screen says "The class with this join code is closed now", the class is ended. Reopen it from the class list (section 5.6). |
| A group screen says "This class is closed". | The class is ended. To continue, click **Reopen** in the class list and confirm (section 5.6). The group screen goes back to the class within 30 seconds, or at once with **Check again**. To join another class, press **Leave this class** and confirm. |
| The board changes to the class list with "The class that was open here was ended or removed in another window". | The class was ended in the teacher view of another window or device, or its row was deleted in the sheet. Check its status in the list, and reopen it to continue. |
| A class that you created is not in the class list. | 1. Click **Refresh the list**. The list loads every 20 seconds. 2. The list shows only the 30 classes created most recently (section 9). |
| The message "There are 30 classes in progress" shows. | In the class list, end the classes that are finished, then create or reopen the class again. |
| In a continued class, the time to produce questions shows 0:00. | The time is counted from when you moved to the stage. Click **Restart the question time** on the board to start the time again from the beginning (section 5.7). |
| The screen says "Reconnecting". | 1. Check the internet connection of that device. The screen updates when the connection is back. 2. If it continues on all group screens, check that each group uses one device and that there are no more than 12 groups. 3. If it still continues, open the app again after a few minutes. |
| The teacher view says "This teacher link no longer works". | In the sheet, click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` to get the link again. Do not use an old saved link or a link from another copy. |
| The teacher view was reloaded and now shows the student start screen. | This is normal. When the teacher view shows, the app removes the key from the address bar (section 4), so the reloaded address has no key. This is intended, so that no key stays on a projector. In the sheet, click `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` to open it again. |
| A student may have seen or kept the teacher link. | Change the key as in section 4.1. |
| A group name was typed wrong. | On that device, press "Leave this class", confirm, and join again with the correct name. Remove the wrong group under the conditions and in the steps of section 5.5. |
| A group screen shows the questions of another class group. | The device is in the class of the class group before. 1. Check whether the join code in the line "Join code …, group …" at the bottom of the group screen is different from the code on the board. 2. If it is, press "Leave this class", confirm, and join with the join code on the board (section 5.7). 3. From then on, end each class at the end of its lesson (section 5.6). |
| The teacher link opens the student start screen ("Join a class"). | When the teacher key in the link does not match the key of this copy, the start screen opens instead of the teacher view. This happens with a link from another copy or an old saved link. If this copy was made from a copy that was already in use, run Setup again in this copy and get a new link from the menu. Get the link again with `질문 공방 / Question Workshop` → `교사 화면 열기 / Open teacher view` in this copy. If the window says "Run Setup from the menu first", click `처음 설정 / Setup`, then open the link again. |
| After a change to the program, the web app still shows the old version. | The web app shows the version that was deployed. In the editor, click **Deploy** → **Manage deployments**, click the pencil (edit) button, choose a new version and click **Deploy**. The address stays the same and the new version shows. Then click `처음 설정 / Setup` once in the sheet (section 3.6). If you made a new copy, do section 3.4 in the new copy and give students the new address. |
| Every text in the app starts with an apostrophe (`'`). | An apostrophe in the sheet's formula bar is normal (section 7.4). If the app screens (group names, questions) show `'`, the program does not work as expected with your sheet. Do not use it in class, and tell the person who gave you the copy link. |

## 11. Source and license

Source: The Right Question Institute (RQI). The Question Formulation Technique (QFT) was created by RQI. Visit rightquestion.org for more information and free resources.

This tool is not made or endorsed by RQI. It is a tool that runs lessons by following RQI's QFT.

License: the code, interface text and practice items that were written for this project are licensed under Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (CC BY-NC-SA 4.0), https://creativecommons.org/licenses/by-nc-sa/4.0/. The four rules in English, the English stage names of the QFT and the source line above belong to RQI and are not covered by this license. This tool uses them under the conditions that RQI sets (credit to RQI, no commercial use). See `LICENSE.md` in the repository for details.
