# 💰 AI Budget Tracker

A full-stack AI-powered personal finance tracker built with **Next.js**, **MongoDB**, and **Google Gemini AI**.

---

## 🚀 Features

- **User Authentication** — Register, login, logout with JWT + HTTP-only cookies
- **Transaction Tracking** — Add income & expenses with categories, payment methods, tags
- **AI Auto-Categorize** — Gemini AI suggests category based on description
- **Budget Management** — Set monthly budgets per category with visual progress bars & alerts
- **AI Financial Advisor** — Full chat interface powered by Gemini Flash
- **Dashboard Analytics** — Charts for monthly trends, category breakdown, savings rate
- **Profile & Stats** — View spending stats, update profile, change password
- **Dark Theme** — Fully dark, responsive UI for all screen sizes

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14 (App Router), React 18 |
| Styling | CSS-in-JS (inline styles + globals.css) |
| Backend | Next.js API Routes |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |
| AI | Google Gemini Flash (`gemini-flash-latest`) |
| Charts | Recharts |

---

## ⚡ Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Edit `.env.local`:

```env
MONGODB_URI=mongodb://localhost:27017/ai-budget-tracker
JWT_SECRET=your-super-secret-jwt-key-change-in-production
GEMINI_API_KEY=your-gemini-api-key-here
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**Get your Gemini API key:** https://aistudio.google.com/app/apikey

### 3. Start MongoDB

Make sure MongoDB is running locally:
```bash
# macOS with Homebrew
brew services start mongodb-community

# Ubuntu/Linux
sudo systemctl start mongod

# Windows
net start MongoDB
```

Or use **MongoDB Atlas** (cloud) — just replace `MONGODB_URI` with your Atlas connection string.

### 4. Run the App

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📁 Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── auth/          # login, register, logout, me
│   │   ├── transactions/  # CRUD transactions
│   │   ├── budgets/       # CRUD budgets
│   │   ├── ai-insights/   # Gemini AI endpoints
│   │   └── dashboard/     # Stats aggregation
│   ├── dashboard/         # Main dashboard page
│   ├── transactions/      # Transaction management
│   ├── budgets/           # Budget management
│   ├── ai-insights/       # AI chat interface
│   ├── profile/           # User profile & stats
│   ├── login/             # Login page
│   └── register/          # Register page
├── components/
│   ├── Sidebar.js         # Navigation sidebar
│   ├── AppLayout.js       # Layout wrapper with auth guard
│   └── AuthGuard.js       # Authentication protection
├── lib/
│   ├── mongodb.js         # DB connection
│   ├── auth.js            # JWT utilities
│   └── gemini.js          # Gemini AI utilities
└── models/
    ├── User.js
    ├── Transaction.js
    └── Budget.js
```

---

## 🤖 AI Features

All AI features use `gemini-flash-latest` via the Gemini REST API:

1. **AI Categorize** — When adding a transaction, click "AI Categorize" to auto-detect the category
2. **Budget Advice** — On the dashboard, get personalized savings tips
3. **AI Chat** — Full conversation with your financial data in context

---

## 🌐 Deployment

### Vercel (Recommended)

```bash
npm install -g vercel
vercel
```

Set environment variables in Vercel dashboard.

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

---

## 📝 Notes

- Default currency is Indian Rupee (₹)
- Transactions auto-update budget `spent` values
- Budget alerts fire at configurable threshold (default 80%)
- All chart data updates in real-time after adding transactions
