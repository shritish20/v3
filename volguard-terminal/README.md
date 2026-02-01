# VolGuard Terminal

**Professional Web Terminal for VolGuard 3.3 Trading System**

A real-time monitoring and control dashboard for your algorithmic options trading bot, featuring live Greeks tracking, regime analysis, trade journaling, and emergency kill switch.

---

## ✨ Features

### 📊 Analytics Dashboard
- Real-time P&L tracking with 30-day charts
- Performance metrics (win rate, profit factor, max win/loss)
- Daily statistics and cumulative returns visualization

### 🎯 Live Monitor
- Real-time portfolio Greeks (Delta, Theta, Gamma, Vega)
- Current regime mandate with AI rationale
- Open positions with live P&L updates
- WebSocket-powered sub-second updates

### 📖 Trade Journal
- Complete trade history with filtering
- Entry/exit details for every trade
- Strategy type and expiry tracking
- P&L breakdown per trade

### ⚡ System Dashboard
- System health monitoring
- Risk event logging and alerts
- Database queue status
- WebSocket connection status
- **Emergency Kill Switch** - halt all trading instantly

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- Your existing VolGuard 3.3 bot deployed on AWS
- Access to the VolGuard SQLite database

### 1. Backend Setup

```bash
cd volguard-terminal/backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
export VG_DB_PATH="/path/to/your/volguard.db"
export VG_KILL_SWITCH_FILE="/path/to/KILL_SWITCH"
export TERMINAL_API_SECRET="your-secret-key-here"
export CORS_ORIGINS="http://localhost:5173"

# Run the backend
uvicorn app.main:app --host 0.0.0.0 --port 8080 --reload
```

The API will be available at `http://localhost:8080`

### 2. Frontend Setup

```bash
cd volguard-terminal/frontend

# Install dependencies
npm install

# Run development server
npm run dev
```

Open your browser to `http://localhost:5173`

### 3. Connect to Your VolGuard Bot

Add the integration bridge to your existing `Vvv.py`:

```python
# At the top of Vvv.py
from integration.volguard_bridge import TerminalBridge
terminal_bridge = TerminalBridge()

# In LiveGreeksManager after calculating Greeks
terminal_bridge.push_greeks(portfolio_greeks)

# After generating mandate
terminal_bridge.push_mandate(weekly_mandate)
```

See `integration/volguard_bridge.py` for complete integration instructions.

---

## 🏗️ Architecture

```
volguard-terminal/
├── backend/                # FastAPI Backend
│   ├── app/
│   │   ├── main.py        # API routes & WebSocket
│   │   ├── database.py    # SQLite connection
│   │   ├── models.py      # Pydantic schemas
│   │   └── websocket_manager.py
│   └── Dockerfile
│
├── frontend/               # React + TypeScript
│   ├── src/
│   │   ├── components/
│   │   │   ├── tabs/      # Dashboard tabs
│   │   │   └── ui/        # UI components
│   │   ├── hooks/         # Custom hooks
│   │   ├── store/         # Zustand state
│   │   └── types/         # TypeScript types
│   └── package.json
│
└── integration/           # Bridge to VolGuard bot
    └── volguard_bridge.py
```

---

## 🎨 Design

The terminal features a distinctive **cyberpunk/terminal aesthetic** with:
- **JetBrains Mono** font for all numeric data
- **Chakra Petch** display font for headers
- Matrix green (`#00ff41`) accent color
- Dark theme with grid background pattern
- Real-time animations and glow effects
- Responsive layout for desktop and mobile

---

## 🔒 Security

### Production Deployment Checklist

1. **Change the API Secret**
   ```bash
   export TERMINAL_API_SECRET=$(openssl rand -hex 32)
   ```

2. **Enable HTTPS/WSS**
   - Update WebSocket URL in frontend to `wss://`
   - Use reverse proxy (nginx/Caddy) with SSL cert

3. **Restrict CORS**
   ```bash
   export CORS_ORIGINS="https://yourdomain.com"
   ```

4. **Add Authentication** (optional)
   - Implement JWT authentication middleware
   - Add login page to frontend

5. **IP Whitelist** (recommended)
   - Restrict API access to known IPs
   - Use AWS Security Groups

---

## 📦 Production Deployment

### Deploy Backend to AWS ECS

```bash
cd volguard-terminal/backend

# Build Docker image
docker build -t volguard-terminal-api .

# Tag and push to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com
docker tag volguard-terminal-api:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/volguard-terminal:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/volguard-terminal:latest

# Deploy to ECS (create task definition and service)
```

### Deploy Frontend to S3 + CloudFront

```bash
cd volguard-terminal/frontend

# Build for production
npm run build

# Upload to S3
aws s3 sync dist/ s3://your-volguard-terminal-bucket --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DIST_ID --paths "/*"
```

---

## 🔧 Configuration

### Environment Variables

**Backend:**
```bash
VG_DB_PATH=/app/data/volguard.db          # Path to SQLite database
VG_KILL_SWITCH_FILE=/app/data/KILL_SWITCH # Path to kill switch file
TERMINAL_API_SECRET=your-secret-here       # API authentication secret
CORS_ORIGINS=http://localhost:5173        # Allowed origins (comma-separated)
```

**Frontend:**
```bash
VITE_API_URL=/api                         # Backend API URL
VITE_WS_URL=ws://localhost:8080/ws        # WebSocket URL
```

---

## 📊 API Documentation

Once running, visit `http://localhost:8080/docs` for interactive API documentation (Swagger UI).

### Key Endpoints

- `GET /api/trades` - Get recent trades
- `GET /api/positions` - Get open positions
- `GET /api/analytics/pnl-chart` - Get P&L chart data
- `GET /api/system/status` - Get system status
- `POST /api/system/kill-switch` - Activate/deactivate kill switch
- `WS /ws` - WebSocket for real-time updates

---

## 🐛 Troubleshooting

**WebSocket not connecting:**
- Check that backend is running on port 8080
- Verify CORS settings allow your frontend origin
- Check browser console for connection errors

**Database not found:**
- Ensure `VG_DB_PATH` points to correct location
- Verify file permissions (backend must have read access)
- Check that VolGuard bot has created the database

**No real-time updates:**
- Verify integration bridge is added to Vvv.py
- Check that VolGuard bot is running
- Ensure TERMINAL_API_SECRET matches on both sides

---

## 📝 License

This project is part of the VolGuard 3.3 trading system.

---

## 🙏 Credits

Built with:
- **FastAPI** - Modern Python web framework
- **React** + **TypeScript** - UI framework
- **Recharts** - Charting library
- **Zustand** - State management
- **TailwindCSS** - Styling framework

---

**⚠️ Disclaimer:** This software is for educational purposes. Trading derivatives carries substantial risk of loss. Always test thoroughly before live deployment.
