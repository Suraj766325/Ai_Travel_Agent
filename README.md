# 🚂 RailMind – AI Travel Agent Chatbot

A full-stack AI-powered travel agent for Indian trains and flights, built with:
- **Frontend**: React.js + custom CSS (dark theme, chat UI)
- **Backend**: Node.js + Express
- **AI Brain**: Google Gemini (AI Studio) via REST API
- **Train Data**: IRCTC API via RapidAPI
- **Flight Data**: AeroDataBox API via RapidAPI

---

## 📁 Project Structure

```
travel-agent/
├── backend/
│   ├── controllers/
│   │   └── chatController.js     ← Main agentic workflow & slot filling
│   ├── routes/
│   │   └── chatRoutes.js         ← Express routes
│   ├── utils/
│   │   ├── stationResolver.js    ← City → Station code mapper
│   │   ├── conversationState.js  ← Per-session state management
│   │   ├── travelApi.js          ← IRCTC + AeroDataBox API calls + Breakpoint logic
│   │   └── geminiService.js      ← Gemini AI integration (slot extraction, NLP)
│   ├── server.js                 ← Express entry point
│   ├── .env.example              ← Copy to .env and fill in keys
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   ├── Message.jsx        ← Renders all message types
    │   │   ├── TrainCard.jsx      ← Train result card
    │   │   ├── ConnectingCard.jsx ← Connecting route card (Leg1 → Hub → Leg2)
    │   │   ├── FlightCard.jsx     ← Flight result card
    │   │   └── WelcomeScreen.jsx  ← Initial welcome + example prompts
    │   ├── utils/
    │   │   └── api.js             ← Axios API client
    │   ├── App.jsx                ← Main chat app
    │   ├── index.js               ← React entry
    │   └── index.css              ← Full design system
    ├── .env.example
    └── package.json
```

---

## 🚀 Quick Start

### Step 1 – Get your API keys

| Key | Where to get it |
|-----|----------------|
| **Gemini API Key** | https://aistudio.google.com/ → Get API Key (free) |
| **RapidAPI Key** | https://rapidapi.com/ → Sign up → Subscribe to IRCTC API |

Subscribe to these RapidAPI services:
- **IRCTC Train Availability**: https://rapidapi.com/train-api/api/irctc-api2
- **AeroDataBox** (flights): https://rapidapi.com/aedbx-aedbx/api/aerodatabox

> 💡 **No RapidAPI key?** The app runs in **Mock Mode** automatically — it uses realistic fake train data so you can develop and test the full UI without any API subscription.

---

### Step 2 – Backend Setup

```bash
cd backend

# Copy and configure environment variables
cp .env.example .env
# Edit .env with your keys:
#   GEMINI_API_KEY=your_key_here
#   RAPIDAPI_KEY=your_key_here

# Install dependencies
npm install

# Start development server
npm run dev
# OR for production:
npm start
```

Backend runs on **http://localhost:5000**

---

### Step 3 – Frontend Setup

```bash
cd frontend

# Copy env file (optional — defaults work out of the box)
cp .env.example .env

# Install dependencies
npm install

# Start React dev server
npm start
```

Frontend runs on **http://localhost:3000**

---

## 🧠 How It Works – The Agentic Workflow

```
User Message
    │
    ▼
[1] Intent Classification (Gemini)
    │  SEARCH_TRAINS / SEARCH_FLIGHTS / CHECK_AVAILABILITY / GREET / RESET
    │
    ▼
[2] Slot Extraction (Gemini)
    │  source, destination, date, time, class, mode
    │
    ▼
[3] Slot Filling Check
    │  Missing slots? → Ask politely for them
    │  All slots filled? → Continue
    │
    ▼
[4] City → Station Code Resolution
    │  "Ranchi" → Rail: RNC, Flight: IXR
    │
    ▼
[5] Train Search
    │  ┌─ Direct trains available? → Return results
    │  └─ No direct trains → Breakpoint Logic:
    │       Search 4 candidate hub stations in PARALLEL
    │       Filter pairs where Arrival(Leg1) + 3h < Departure(Leg2)
    │       Return valid connecting routes
    │
    ▼
[6] Flight Search (if journey > 12h OR mode=flight)
    │  Check AeroDataBox for flight options
    │
    ▼
[7] Response Generation
       Return structured results → React renders cards
```

---

## 🔗 The Breakpoint Algorithm

When no direct train is found, `findConnectingRoutes()` in `travelApi.js`:

1. Calls `suggestHubs(source, dest)` to get up to 4 candidate junction stations
2. For each hub, fires **two parallel API calls**: Source→Hub and Hub→Destination
3. Checks all train pairs: `Arrival(Leg1) + 180 minutes ≤ Departure(Leg2)`
4. Returns valid pairs sorted by minimum layover

**Major hubs searched**: New Delhi, Howrah, Mumbai CST, Chennai, Nagpur, Secunderabad, Vijayawada, Bhopal, Prayagraj, Mughal Sarai, Varanasi, Patna, Guwahati, and more.

---

## 🗣️ Example Conversations

```
User: I want to go from Ranchi to Patna on 15th August
Bot:  Found 3 direct trains from Ranchi to Patna on 15-08-2025.
      [TrainCard: 13288 South Bihar Express]
      [TrainCard: 18623 Hatia Patna Express]

User: Check 3A availability
Bot:  13288 South Bihar Express has 12 seats in 3A class.

User: What about flights?
Bot:  Found 2 flights from IXR to PAT.
      [FlightCard: Air India AI-something]

User: Delhi to Mumbai next Monday
Bot:  Searching trains from New Delhi to Mumbai... 🔍
      Found 5 direct trains. [Cards...]
```

---

## 🛠️ API Reference

### POST /api/chat
```json
{
  "message": "Trains from Delhi to Mumbai tomorrow",
  "sessionId": "uuid-v4-string"
}
```

Response:
```json
{
  "message": "Found 3 direct trains...",
  "type": "results",
  "data": {
    "trains": [...],
    "connectingRoutes": [...],
    "flights": [...],
    "source": "New Delhi",
    "destination": "Mumbai",
    "date": "30-03-2025"
  },
  "slots": {
    "source": "delhi",
    "destination": "mumbai",
    "date": "30-03-2025"
  }
}
```

### GET /api/health
```json
{ "status": "ok", "gemini": true, "rapidapi": false }
```

### DELETE /api/session/:sessionId
Clears the session state.

---

## ⚙️ Configuration

### backend/.env
```
PORT=5000
GEMINI_API_KEY=AIza...
RAPIDAPI_KEY=your_rapidapi_key
IRCTC_API_HOST=irctc-api2.p.rapidapi.com
AERODATABOX_API_HOST=aerodatabox.p.rapidapi.com
FRONTEND_URL=http://localhost:3000
```

### frontend/.env
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 🎨 Design System

The UI uses a dark "railway terminal" aesthetic:
- **Fonts**: Space Mono (monospace/headings) + DM Sans (body)
- **Colors**: Deep navy background, electric blue accents, amber for connecting routes, teal for flights
- **Cards**: Train (blue), Connecting Route (amber), Flight (teal)
- **Animations**: Slide-in messages, pulse status dot, typing indicator bounce

---

## 🐛 Troubleshooting

| Problem | Fix |
|---------|-----|
| "Cannot connect to server" | Ensure backend is running on port 5000 |
| Gemini returns empty | Check `GEMINI_API_KEY` in backend `.env` |
| API returns 403 | Your RapidAPI key may be expired or quota exceeded |
| Trains not found | App falls back to Mock Mode automatically |
| CORS error | Set `FRONTEND_URL=http://localhost:3000` in backend `.env` |

---

## 📦 Dependencies

**Backend**: express, axios, cors, dotenv, uuid  
**Frontend**: react, react-dom, axios, uuid

No other external UI libraries needed — pure CSS design system included.

---

Built with ❤️ for Indian rail travellers.
