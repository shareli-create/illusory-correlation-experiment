# SETUP - Illusory Correlation Experiment

## Quick Start (5 minutes total)

### Step 1: Create Google Sheet (1 minute)
1. Go to https://sheets.google.com
2. Create blank spreadsheet
3. Name it "Illusory Correlation Results"

### Step 2: Add Apps Script (2 minutes)
1. In your sheet: **Extensions** → **Apps Script**
2. Delete everything in the editor
3. Copy ALL code from `GoogleAppsScript_IllusoryCorrelation.gs`
4. Paste and **Save**

### Step 3: Deploy as Web App (1 minute)
1. Click **Deploy** → **New deployment**
2. Click gear icon ⚙️ → Choose **Web app**
3. Settings:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Click **Deploy**
5. Authorize (click Advanced → Go to project → Allow)
6. **COPY THE WEB APP URL**

### Step 4: Update Code (30 seconds)
Open `services/sheetsService.ts`, line 4:
```typescript
const SCRIPT_URL = "PASTE_YOUR_SCRIPT_URL_HERE";
```
Replace with your URL from Step 3.

### Step 5: Run
```bash
npm install
npm run dev
```

Done! Go to http://localhost:3000

---

## URLs

- **Main experiment**: http://localhost:3000
- **Aggregated results**: http://localhost:3000/results

---

## What Gets Saved

Each participant completion saves:
- Timestamp
- Perceived Group A (%)
- Perceived Group B (%)
- Rating Group A (1-10)
- Rating Group B (1-10)

---

## Deploy to Netlify

1. Push to GitHub
2. Connect to Netlify
3. Build command: `npm run build`
4. Publish directory: `dist`

Done.
