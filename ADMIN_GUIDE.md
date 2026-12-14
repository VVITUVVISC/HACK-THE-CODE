# Event Organizer Operating Guide — HACK THE CODE

## Before the Event

1. Log in at `/admin/login` with your organizer email and password.
2. Open **Admin → Event Settings**:
   - Verify Event Date (`15 December 2026`), Event Time (`10:00 AM IST`), and Venue.
   - Confirm Timer Duration (`15` minutes default; presets: 10, 15, 20, 30, or custom).
   - Confirm Scoring (`Round 1: 20`, `Round 2: 30`, `Round 3: 50`, `Hint: -10`, `Incorrect: -2`).
   - Toggle optional registration fields (`Require Name`, `Department`, `College`) if needed.
3. Open **Admin → Question Management**:
   - Choose Question Assignment Mode:
     - **Same Question Set for All** (recommended default: `SET_A — The Modulo Vault`)
     - **Random Question Set per Participant**
     - **Random Within Difficulty** (`easy`, `medium`, or `hard`)
   - You can also inspect or edit any of the 10 linked sets; saving automatically verifies that Round 3's reference solution passes all hidden test cases.
4. Set Competition Status:
   - Click **Open Registration** so participants can register at `/register` and wait on `/instructions`.
   - Keep competition status as **Waiting** until everyone is seated with laptops ready.

## Starting & Running the Competition

1. When ready to start, click **Start Competition** in **Event Settings**.
2. Participants waiting on `/instructions` will automatically unlock the **BEGIN THE HUNT** button.
3. Each participant's 15-minute server-controlled timer starts individually when they click **BEGIN THE HUNT**.
4. Monitor live counts, round completions, and score distribution in **Admin → Dashboard** and **Admin → Participants**.
5. Use **Broadcast Announcement** to push live notices to the top banner across the site.
6. Use **Pause** / **Resume** if a venue-wide pause is required.

## Managing Participants & Results

- In **Admin → Participants**, click the **Eye** icon on any row to inspect a participant's exact Round 1/2 answers and Round 3 submitted Python code.
- Use **Reset Attempt** (with confirmation) to grant a re-attempt if a participant experienced a verified hardware issue.
- Use **Disqualify** (with confirmation) to remove rule violators from rankings.
- In **Admin → Results**:
  - Toggle **Hide / Show Leaderboard** or **Freeze** standings before announcing winners.
  - Click **Publish Final Results** to display official ranks on participants' result pages.
  - Export official spreadsheets via **CSV** or **Excel (.xlsx)**.
