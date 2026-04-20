# Portföy Tracker 📈

iPhone-optimized finance dashboard tracking BIST 100, S&P 500, NASDAQ, Gold, and Turkish TEFAS funds (TLY, PHE, GPY).

## Features
- Real-time data from Yahoo Finance & TEFAS APIs
- Period performance chips: 1G (daily), 1A (monthly), 3A (quarterly), 1Y (yearly)
- Dual currency display (₺ and $)
- Mini sparkline charts
- Auto-refresh every 2 minutes
- PWA support — add to iPhone home screen as an app

## Project Structure
```
portfoy-tracker/
├── api/
│   ├── quotes.js      # Yahoo Finance serverless function
│   └── tefas.js       # TEFAS funds serverless function
├── public/
│   ├── index.html      # Frontend dashboard
│   └── manifest.json   # PWA manifest
├── package.json
├── vercel.json
└── README.md
```

## Deploy to Vercel (Step by Step)

### Option A: One-Click via GitHub (Recommended)

1. **Create a GitHub account** (if you don't have one): https://github.com/signup

2. **Create a new repository**:
   - Go to https://github.com/new
   - Name it `portfoy-tracker`
   - Keep it Public or Private
   - Click "Create repository"

3. **Upload the files**:
   - On the repo page, click "uploading an existing file"
   - Drag and drop ALL files/folders from this project
   - Click "Commit changes"

4. **Deploy on Vercel**:
   - Go to https://vercel.com and sign up with GitHub
   - Click "Add New Project"
   - Import your `portfoy-tracker` repository
   - Click "Deploy" — no settings to change!
   - Wait ~30 seconds, done! You'll get a URL like `portfoy-tracker.vercel.app`

### Option B: Vercel CLI (For developers)

```bash
# Install Vercel CLI
npm i -g vercel

# Navigate to project
cd portfoy-tracker

# Deploy
vercel

# Follow the prompts, then:
vercel --prod
```

## Add to iPhone Home Screen

1. Open your Vercel URL in **Safari** on your iPhone
2. Tap the **Share** button (square with arrow)
3. Scroll down and tap **"Add to Home Screen"**
4. Name it "Portföy" and tap Add
5. It will appear as a standalone app on your home screen!

## Data Sources
- **Yahoo Finance**: BIST 100 (XU100.IS), S&P 500 (^GSPC), NASDAQ (^IXIC), Gold (GC=F), USD/TRY
- **TEFAS**: TLY, PHE, GPY fund prices and historical data

## Notes
- Data refreshes automatically every 2 minutes
- Yahoo Finance data has ~15 min delay for some markets
- TEFAS fund prices update once daily (end of trading day)
- The Vercel free tier is more than sufficient (100GB bandwidth/month)
