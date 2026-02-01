# ⚡ VOLGUARD TERMINAL - QUICK START GUIDE

Get your terminal running in 5 minutes!

## 📋 Prerequisites

- ✅ Your VolGuard bot already deployed on AWS
- ✅ Access to the VolGuard SQLite database file
- ✅ Node.js 18+ installed locally
- ✅ Python 3.11+ installed locally

---

## 🚀 FASTEST PATH (Development)

### Step 1: Start Backend (2 minutes)

```bash
cd volguard-terminal/backend

# Install dependencies
pip install -r requirements.txt

# Set environment variables (IMPORTANT!)
export VG_DB_PATH="/path/to/your/volguard.db"     # <-- CHANGE THIS
export VG_KILL_SWITCH_FILE="/tmp/KILL_SWITCH"
export TERMINAL_API_SECRET="dev-secret"

# Run backend
uvicorn app.main:app --reload
```

✅ Backend running on http://localhost:8080

### Step 2: Start Frontend (2 minutes)

```bash
cd volguard-terminal/frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

✅ Terminal ready at http://localhost:5173

### Step 3: Open Browser

Navigate to **http://localhost:5173** and you should see:
- ✅ Dashboard with analytics
- ✅ Empty trades (until you integrate)
- ✅ System status showing "DISCONNECTED" (normal without integration)

---

## 🔗 CONNECT TO YOUR BOT (Optional)

To get real-time updates from your VolGuard bot:

1. Copy `integration/volguard_bridge.py` to your VolGuard deployment

2. Add to your `Vvv.py`:

```python
from volguard_bridge import TerminalBridge
terminal_bridge = TerminalBridge()

# After calculating Greeks (in LiveGreeksManager)
terminal_bridge.push_greeks(portfolio_greeks)

# After generating mandate (in TradingOrchestrator)
terminal_bridge.push_mandate(weekly_mandate)
```

3. Set environment variable in your VolGuard deployment:

```bash
export TERMINAL_API_URL="http://your-terminal-backend-url:8080/api/internal"
export TERMINAL_API_SECRET="dev-secret"
```

4. Restart your VolGuard bot

✅ Now you'll see real-time Greeks, mandates, and trades!

---

## 🐳 DOCKER METHOD (Production-like)

If you prefer Docker:

```bash
cd volguard-terminal

# Create data directory
mkdir -p data
cp /path/to/your/volguard.db data/

# Start everything
docker-compose up -d
```

✅ Backend: http://localhost:8080
✅ Frontend: http://localhost:5173

---

## ✨ FEATURES YOU'LL SEE

### Analytics Tab
- 📊 P&L charts (30-day cumulative)
- 🎯 Win rate and profit factor
- 💰 Total trades and performance metrics

### Monitor Tab
- ⚡ Real-time portfolio Greeks
- 🎯 Current regime mandate
- 📍 Open positions with live P&L

### Journal Tab
- 📖 Complete trade history
- ✅ Win/loss tracking
- 💼 Strategy breakdown

### System Tab
- 🖥️ System health monitoring
- ⚠️ Risk event logs
- 🔴 **KILL SWITCH** (emergency stop)

---

## 🔧 TROUBLESHOOTING

**"Database not found" error:**
```bash
# Make sure path is absolute and file exists
ls -la /path/to/your/volguard.db

# Update VG_DB_PATH with correct absolute path
export VG_DB_PATH="/full/absolute/path/to/volguard.db"
```

**WebSocket shows "DISCONNECTED":**
- This is normal without integration
- Terminal still works for viewing historical data
- Real-time updates require integration with your bot

**No trades showing:**
- Check that your database path is correct
- Verify database file has data: `sqlite3 volguard.db "SELECT COUNT(*) FROM trades;"`
- Try refreshing the page

**Port already in use:**
```bash
# Backend on different port
uvicorn app.main:app --port 8081

# Frontend on different port
npm run dev -- --port 3000
```

---

## 📞 NEXT STEPS

1. ✅ Get terminal running locally (5 min)
2. 🔍 Verify it shows your historical trades
3. 🔗 Add integration to your bot for real-time updates
4. 🚀 Deploy to production (see README.md)

---

## 🆘 HELP

- 📖 Full docs: See `README.md`
- 🐛 Issues: Check logs in terminal windows
- 🔐 Security: Change `TERMINAL_API_SECRET` before production!

**That's it! You now have a professional trading terminal for your VolGuard bot!** 🎉
