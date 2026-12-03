# caresync

**One-line pitch:** An arthritis care app on one phone (no login) that helps Cadence track pain and manage medicine.

## 1. The person and the problem

**Person:** Cadence, a student with arthritis.

**Pain:** She experiences pain every day, with varying intensity, and does not record or track it yet.

## 2. When and where they use it

At home after a long day, on her phone, when she wants to record her pain level, check injection reminders or painkiller warnings, and log medicine.

## 3. Features (most important first)

1. Pain diary with weekly pain charts and numbers (average pain, highest-pain days, and activities that trigger the most pain).
2. Injection reminders and medicine tracking (medicine name, prescribed dose, time taken, next due date, days left, and a red message when an injection is due).
3. Red warning message when Cadence takes more than 5 painkillers since her last injection.

## 4. The story of use

1. Cadence is at home after a long day and opens caresync. (On first open, she fills a one-time setup with no password: name, age, type of arthritis, injection dose and frequency, and medicine names.)
2. She picks her pain level on the pain scale (1 to 10).
3. She checks for injection reminders or painkiller warnings.
4. She sees how many days are left until her next injection, and if she took more than 5 painkillers since her last injection.
5. She records if she took a painkiller.

## 5. What the app remembers

- First-time setup details (no password): name, age, type of arthritis, injection dose and frequency, and medicine names.
- Pain diary entries: pain level (0 to 10), time, affected body part (for example: glutes, shoulder), and activities that make pain worse (for example: jumping).
- Medicine and injection records: medicine name (for example: Etoricoxib, Adalimumab), prescribed dose (for example: 250 mg), frequency (for example: monthly once), time taken, next due date, and painkillers taken since last injection.

## 6. Checks

**Check 1: Recording pain updates the weekly average**
- Start: Complete the setup, then record pain level 6 for glutes while jumping.
- Do: Record pain level 8 for shoulder while jumping.
- See: Both entries show up, and the weekly average pain shows 7.

**Check 2: Logging an injection shows the next due date and days left**
- Start: Complete setup with injection Adalimumab, dose 250 mg, monthly (every 30 days).
- Do: Record that she took Adalimumab today.
- See: The next injection date (30 days from today) and "30 days left".

**Check 3: Exceeding 5 painkillers since last injection shows a red warning**
- Start: Complete setup and record the injection today. Record 5 painkillers (Etoricoxib) taken since the injection.
- Do: Record a 6th painkiller (Etoricoxib).
- See: It shows "6 painkillers since last injection" and a red warning message.

**Check 4: Pain level 0 saves and shows "Nice day"**
- Start: Complete the setup in an empty app.
- Do: Enter pain level 0, body part glutes, activity jumping, and save.
- See: Pain level 0 is saved and the app shows "Nice day".

## 7. Edge cases

- Empty box: if Cadence leaves a required box (like pain level or body part) empty and taps Save, the app asks again and does not save.
- Pain level 0: if Cadence enters pain level 0, the app saves it and shows the message "Nice day".
- Letters in a number box: if Cadence types letters where a number goes (like pain level or age), the app shows an error and does not save.
- 100 items: if Cadence adds 100 pain entries or medicine logs, the app shows only the newest 20 items on screen while keeping all saved.

## 8. Look and feel

easy, warm, organized

## 9. Not doing

- No login or password.
- No alerts when the app is closed.
- No automatic phone calls or prescription photo reading.

## 10. Later

- Emergency contact info and a Call guardian button.
- Uploading a photo of the doctor's prescription.
