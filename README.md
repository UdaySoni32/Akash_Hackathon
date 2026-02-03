# AKSH: Sovereign Urban Resilience Node [HYDERABAD]

**AKSH** (Sanskrit for "Eye" or "Vision") is a Sovereign-Grade Emergency Response System designed for smart city resilience. It acts as an autonomous neural node that processes visual telemetry from CCTV feeds, detects anomalies using Generative AI (Gemini 2.5), and instantly dispatches emergency services via tactical reflex arcs.

![Status](https://img.shields.io/badge/SYSTEM-LIVE-success?style=for-the-badge)
![Security](https://img.shields.io/badge/SECURITY-SOVEREIGN-blue?style=for-the-badge)
![AI](https://img.shields.io/badge/NEURAL_CORE-GEMINI_2.5-purple?style=for-the-badge)

---

## 🏗 System Architecture

The node operates on a split-brain architecture:

### **1. The Brain (Neural Backend)**
- **Runtime:** Node.js + Express
- **Intelligence:** Google Gemini 2.0 Flash Vision
- **Memory:** PostgreSQL + Drizzle ORM
- **Reflex Arc:** Twilio (SMS/Voice Dispatch)
- **Role:** Analyzes visual data, logs causal reasoning, and triggers alerts.

### **2. The Eyes (Command Center)**
- **Framework:** React 18 + Vite + TypeScript
- **Visuals:** Tailwind CSS + Framer Motion (Cyber-Sovereign UI)
- **Telemetry:** Real-time Webcam Integration
- **Tactical Map:** Leaflet.js (Auto-centering on Hyderabad Grid)
- **Role:** Provides situational awareness to the human operator.

---

## 🚀 Quick Start (Local)

### Prerequisites
- Node.js 20+
- PostgreSQL
- API Keys: Google Gemini, Twilio (Optional)

### Installation

1.  **Clone the Node:**
    ```bash
    git clone <repo-url>
    cd aksh-sovereign-node
    ```

2.  **Activate Neural Backend:**
    ```bash
    cd server
    cp .env.example .env
    # Edit .env with your keys
    npm install
    npm run dev
    ```

3.  **Launch Command Center:**
    ```bash
    cd client
    npm install
    npm run dev
    ```

4.  **Access Terminal:**
    Open `http://localhost:5173` to view the Command Center.

---

## 🐳 Sovereign Deployment (Docker)

To deploy the node as a self-contained sovereign unit:

```bash
docker-compose up --build -d
```

The system will come online at `http://localhost:80` (Client) and `http://localhost:3000` (Server).

---

## 🛡 Features & Capabilities

-   **Autonomous Anomaly Detection:** Real-time analysis of video feeds for accidents, fire, or violence.
-   **Reflex Dispatch:** Automatic triggering of SMS and Voice calls to emergency responders upon "High" or "Critical" verification.
-   **Causal Reasoning HUD:** Transparent AI thought process logs displayed in real-time.
-   **Privacy Shield:** One-click toggling of privacy filters for sensitive visual data.
-   **Tactical Audio Alerts:** Synthetic warning tones for immediate operator attention.

---

**CONFIDENTIAL // SOVEREIGN NODE // AUTHORIZED PERSONNEL ONLY**
