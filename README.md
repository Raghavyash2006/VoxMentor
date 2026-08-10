# 🎙️ VoxMentor — AI Voice Interview Coach

> **Speak. Get evaluated. Improve.**

VoxMentor is a **voice-first AI interview coach** built for **StarForge 2026 — VoxForge Track 1**.

It conducts spoken interviews, evaluates answers using **Gemini**, remembers important candidate information using **Qdrant**, and speaks questions using **Rime**.

---

## 🎯 Problem

Most interview-preparation tools are text-based:

`Question → Type Answer → Feedback`

Real interviews are different. Candidates need to practice **speaking, explaining, thinking under pressure, and handling follow-up questions**.

VoxMentor turns interview preparation into an adaptive voice conversation.

---

## 💡 How It Works

```text
👤 Candidate
     ↓
🎤 Speech Recognition
     ↓
🟢 Node.js Backend
     ↓
🤖 Gemini → Evaluates Answer
     ↓
🧠 Qdrant → Stores/Retrieves Memory
     ↓
🎯 Adaptive Next Question
     ↓
🔊 Rime → AI Voice
     ↓
👤 Candidate
     ↺
```

### Core Loop

```text
Ask → Listen → Evaluate → Remember → Adapt → Speak
```

---

## 🧠 Adaptive Interviewing

VoxMentor does not simply follow a fixed list of questions.

Gemini analyzes:

- Score
- Strengths
- Weaknesses
- Technical correctness
- Communication
- Missing concepts
- Difficulty
- Previous answers

Example:

```text
Weak SQL Answer
      ↓
Weakness Detected
      ↓
Qdrant Memory
      ↓
Targeted Follow-up
      ↓
Candidate Improves
```

---

## 🔎 Qdrant Memory

Qdrant provides semantic memory for candidate performance.

```text
Answer / Weakness
       ↓
Gemini Embedding
       ↓
Qdrant
       ↓
Relevant Memory
       ↓
Gemini Interview Context
```

Example memories:

```text
"Needs improvement in system design."
"Strong understanding of REST APIs."
"Struggled with database indexing."
```

This allows future questions to use relevant previous context.

---

## 🔊 Rime Voice

Rime generates the AI interviewer's voice.

```text
Gemini Question
      ↓
    Rime TTS
      ↓
     Audio
      ↓
Candidate hears AI
```

Voice is central to the product because candidates are practicing an actual **spoken interview**, not a text chatbot.

---

## 🏗️ Architecture

```mermaid
flowchart TD
    A[👤 Candidate] --> B[🎤 Speech Recognition]
    B --> C[⚛️ React Frontend]
    C --> D[🟢 Node.js + Express]

    D --> E[🤖 Gemini]
    D --> F[🧠 Qdrant]

    E --> D
    F --> D

    D --> G[🔊 Rime TTS]
    G --> C
    C --> A
```

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React + Vite | Frontend |
| Tailwind CSS | UI |
| Node.js + Express | Backend |
| Gemini | AI reasoning & evaluation |
| Rime | Voice generation |
| Qdrant | Semantic memory |
| Web Speech API | Speech recognition |

---

## 🚀 Run Locally

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

Open:

```text
http://localhost:5173
```

---

## 🔐 Environment Variables

Create `server/.env`:

```env
PORT=5000
GEMINI_API_KEY=your_key
GEMINI_MODEL=gemini-2.5-flash
RIME_API_KEY=your_key
QDRANT_URL=your_qdrant_url
QDRANT_API_KEY=your_qdrant_key
```

**Never commit `.env` to GitHub.**

---

## 🔌 Main APIs

```text
GET  /api/health
POST /api/interview/start
POST /api/interview/answer
POST /api/interview/end
GET  /api/interview/:sessionId
```

---

## 🧪 Demo Flow

```text
🎙️ AI asks question
        ↓
👤 Candidate answers
        ↓
🤖 Gemini evaluates
        ↓
⚠️ Weakness detected
        ↓
🧠 Qdrant remembers
        ↓
🎯 Question adapts
        ↓
🔊 Rime asks next question
```

This demonstrates the four core technologies together:

**🎙️ Voice + 🤖 AI + 🧠 Memory + 🎯 Adaptation**

---

## 🏆 StarForge / VoxForge

VoxMentor directly addresses the VoxForge requirements:

- 🎙️ Useful voice experience
- 🔊 Rime-powered AI voice
- 🧠 Qdrant-based semantic memory
- 🤖 AI-powered interview reasoning
- 🔄 Adaptive conversations
- 🎯 Real-world problem: interview preparation

> **VoxMentor is not a chatbot with a microphone. Voice, memory and adaptive questioning are the core of the experience.**

---

## 🔮 Future Scope

- 🎤 Real-time streaming & better interruptions
- 📄 Resume-aware interviews
- 📈 Long-term skill tracking
- 📊 Speaking-rate and filler-word analysis
- 🔐 Stronger candidate data isolation
- ☁️ Production deployment

---

## 👥 Team

```text
Frontend / UI:
Backend / AI:
Qdrant / Memory:
Rime / Voice:
Testing / Documentation:
```

---

<div align="center">

### 🎙️ VoxMentor

**Don't just prepare answers. Practice the conversation.**

**Built for StarForge 2026 · VoxForge Track 1**

</div>