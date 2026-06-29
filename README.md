# ⚡ PipelineIQ – AI-Powered Developer Productivity Dashboard

A full-stack developer productivity dashboard that monitors CI/CD pipelines, detects dependency drift, tracks flaky tests, reviews pull requests, and provides an AI-powered assistant — all in one place.

Built with **React**, **Claude AI (Anthropic)**, and **GitHub Actions concepts**.

![DevFlow Dashboard](https://img.shields.io/badge/React-18-61DAFB?style=flat&logo=react) ![Claude AI](https://img.shields.io/badge/Claude-AI-orange?style=flat) ![License](https://img.shields.io/badge/license-MIT-green)

---

## 🚀 Features

| Feature | Description |
|---|---|
| ⚡ **Pipeline Monitor** | Real-time CI/CD pipeline health with success rates and build times |
| 📦 **Dependency Drift Detector** | Scans for outdated packages and flags breaking changes |
| 🔀 **PR Review with AI Scores** | AI-powered code review scoring for pull requests |
| 🧪 **Flaky Test Detector** | Automatically identifies and ranks flaky tests by failure rate |
| 🤖 **AI Chat Assistant** | Ask questions about your pipeline data powered by Claude |

---

## 🛠️ Tech Stack

- **Frontend**: React 18, CSS-in-JS
- **AI**: Anthropic Claude API (claude-sonnet)
- **Concepts**: CI/CD monitoring, dependency management, developer experience tooling

---

## 📦 Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/YOUR_USERNAME/devflow-dashboard.git
cd devflow-dashboard
```

### 2. Install dependencies
```bash
npm install
```

### 3. Add your Anthropic API key
Create a `.env` file in the root:
```
REACT_APP_ANTHROPIC_API_KEY=your_api_key_here
```
> Get your API key at https://console.anthropic.com

### 4. Run the app
```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 💡 How It Works

- **Pipeline Monitor**: Tracks build success rates, durations, and failure trends across branches
- **Dependency Scanner**: Compares current vs latest package versions, categorizes by severity (major/minor/patch)
- **Flaky Test Engine**: Calculates failure rates over N runs and surfaces the worst offenders
- **AI Assistant**: Sends your dashboard data as context to Claude, enabling natural language queries like *"Why is release/v2.1 failing?"*

---

## 📁 Project Structure

```
devflow-dashboard/
├── public/
│   └── index.html
├── src/
│   ├── App.js          # Main dashboard component
│   └── index.js        # React entry point
├── package.json
└── README.md
```

---

## 🔮 Future Roadmap

- [ ] GitHub API integration for real pipeline data
- [ ] Slack/Teams alerting for failed builds
- [ ] Auto-generate dependency update PRs
- [ ] Historical trend charts with Recharts
- [ ] Multi-repo support

---

## 👩‍💻 Author

**Riddhi Soni** — [LinkedIn](https://linkedin.com/in/riddhihsoni) · [GitHub](https://github.com/riddhi511)

---

## 📄 License

MIT License — feel free to use and modify.
