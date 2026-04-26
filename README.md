# ⚡ LayoutFlow
### Analog Layout Workflow Automation System
**EPIC Build-A-Thon 2026 | Team BLOCKFORGE**

---

## 🧠 What is LayoutFlow?
A MERN stack web application that replaces Excel-based analog IC layout 
workflow tracking with a real-time Kanban board, effort estimation, 
resource assignment, approval system, and live analytics dashboard.

---

## 🛠️ Tech Stack
- **MongoDB** — Database (local or Atlas)
- **Express.js** v4.x — REST API
- **React** v18 — Frontend
- **Node.js** v20 LTS — Server runtime
- **Google OAuth 2.0** — Authentication (Passport.js)

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js v20+
- MongoDB installed locally OR MongoDB Atlas account
- Google Cloud Console project with OAuth 2.0 credentials

---

### 1. Clone the Repository
```bash
git clone https://github.com/YOURUSERNAME/LayoutFlow.git
cd LayoutFlow
```

### 2. Setup Server
```bash
cd server
npm install
```

### 3. Create `server/.env` file
PORT=5000
MONGO_URI=mongodb://localhost:27017/layoutflow_db
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
SESSION_SECRET=layoutflow_secret_key_2026
CLIENT_URL=http://localhost:3000
### 4. Setup Client
```bash
cd ../client
npm install
```

### 5. Run the App

Open **two terminals:**

**Terminal 1 — Start Server:**
```bash
cd server
node index.js
```

**Terminal 2 — Start Client:**
```bash
cd client
npm start
```

### 6. Open in Browser
http://localhost:3000
---

## 👥 Roles
| Role | Access |
|------|--------|
| `pending` | Default on first login — no access |
| `engineer` | See assigned blocks, update stages, log hours |
| `manager` | Full access — create blocks, assign, approve |
| `admin` | Same as manager |

---

## 🔑 First Time Setup
1. Login with Google
2. Your role will be `pending`
3. Run this to make yourself manager:
```bash
cd server
node -e "
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
mongoose.connect(process.env.MONGO_URI).then(async () => {
  const user = await User.findOneAndUpdate(
    { email: 'YOUR_EMAIL@gmail.com' },
    { role: 'manager' },
    { new: true }
  );
  console.log('Updated:', user.name, '->', user.role);
  mongoose.disconnect();
});
"
```

---

## 📋 Core Features
1. **Block Definition** — Create and manage analog layout blocks
2. **Effort Estimation** — Auto-calculate hours using complexity formula
3. **Resource Assignment** — Assign engineers, flag unassigned blocks
4. **Workflow Tracking** — 6-stage Kanban pipeline with timestamps
5. **Approval System** — Manager approve/reject with audit trail
6. **Dashboard** — Live stats, charts, activity log, team management

## ✨ Add-ons
- Live analytics charts (Recharts)
- Complete audit trail (Activity tab)
- In-app role management (Team tab)
- Actual hours logging with progress bars
- Toast notifications + Google account chooser

---

## 📁 Project Structure
LayoutFlow/
├── client/                 # React frontend
│   └── src/
│       └── pages/
│           ├── Login.jsx
│           └── Dashboard.jsx
└── server/                 # Node + Express backend
├── config/
│   └── passport.js     # Google OAuth setup
├── models/
│   ├── User.js
│   └── Block.js
├── routes/
│   ├── auth.js
│   ├── blocks.js
│   └── users.js
└── index.js            # Entry point
---

## 🏆 EPIC Build-A-Thon
Organized by **Epical Layouts Pvt. Ltd.** | April 2026