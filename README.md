# ⚽ FIFA World Cup AI Voice Agent

A real-time voice AI agent that chats with you about FIFA World Cup history! Built with LiveKit, Deepgram, OpenAI, and LlamaIndex.

![Python](https://img.shields.io/badge/Python-3.10+-blue)
![React](https://img.shields.io/badge/React-18-61dafb)
![LiveKit](https://img.shields.io/badge/LiveKit-Voice-green)

## 🎯 Features

- **Real-time Voice Conversation** - Talk naturally with the AI agent using your microphone
- **Football vs Soccer Detection** - The agent playfully asks what you call "the beautiful game"
- **World Cup History RAG** - Query a PDF knowledge base for detailed World Cup information
- **Search by Year or Highlight** - Ask about "1998 World Cup" or "Maradona's Hand of God"
- **Beautiful React UI** - Modern, responsive interface with live transcription

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React Frontend│────▶│  FastAPI Server │────▶│  LiveKit Cloud  │
│   (Vite + TW)   │     │  (Token Gen)    │     │  (Voice Rooms)  │
└─────────────────┘     └─────────────────┘     └────────┬────────┘
                                                         │
                        ┌─────────────────┐              │
                        │  Voice Agent    │◀─────────────┘
                        │  (Python)       │
                        └────────┬────────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         ▼                       ▼                       ▼
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│    Deepgram     │     │     OpenAI      │     │   LlamaIndex    │
│    (STT)        │     │   (LLM + TTS)   │     │   (RAG on PDF)  │
└─────────────────┘     └─────────────────┘     └─────────────────┘
```

## 📋 Prerequisites

1. **Python 3.10+** - For the backend
2. **Node.js 18+** - For the React frontend
3. **API Keys Required:**
   - [LiveKit Cloud](https://cloud.livekit.io) - Free tier available
   - [Deepgram](https://console.deepgram.com) - Free credits available
   - [OpenAI](https://platform.openai.com) - GPT-4 and TTS access
   - [Cartesia](https://cartesia.ai) - (Optional) Alternative TTS provider
   - [ElevenLabs](https://elevenlabs.io) - (Optional) High-quality voice TTS

## 🚀 Quick Start

### 1. Clone and Setup

```bash
cd "FIFA World Cup AI Agent"
```

### 2. Add Your PDF

Place your World Cup history PDF file in the `backend/data/` folder.

### 3. Configure Environment Variables

Create a `.env` file in the project root:

```bash
# LiveKit Configuration
LIVEKIT_URL=wss://your-project.livekit.cloud
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret

# Deepgram API Key (Speech-to-Text)
DEEPGRAM_API_KEY=your_deepgram_key

# OpenAI API Key (LLM and TTS)
OPENAI_API_KEY=your_openai_key

# Cartesia API Key (Optional - Alternative TTS)
CARTESIA_API_KEY=your_cartesia_key

# ElevenLabs API Key (Optional - High-quality TTS)
ELEVENLABS_API_KEY=your_elevenlabs_key

# Optional Settings
TTS_VOICE=nova
LLM_MODEL=gpt-4o
```

### 4. Start the Backend

```bash
# Create virtual environment
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the API server (Terminal 1)
python main.py
```

In a second terminal:

```bash
cd backend
source venv/bin/activate

# Start the voice agent (Terminal 2)
python agent/voice_agent.py dev
```

### 5. Start the Frontend

```bash
# In a new terminal
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

### 6. Open the App

Visit [http://localhost:5173](http://localhost:5173) and click **Start** to begin talking!

## 🔊 TTS Options

You can choose between three Text-to-Speech providers:

### Option 1: OpenAI TTS (Default)
```python
# In voice_agent.py
tts=openai.TTS()
```
Requires: `OPENAI_API_KEY` in `.env`

### Option 2: ElevenLabs TTS (High Quality)
```python
# In voice_agent.py
from livekit.plugins import elevenlabs
tts=elevenlabs.TTS()
```
Requires: `ELEVENLABS_API_KEY` in `.env`

### Option 3: Cartesia TTS
```python
# In voice_agent.py
from livekit.plugins import cartesia
tts=cartesia.TTS()
```
Requires: `CARTESIA_API_KEY` in `.env`

To switch, edit `backend/agent/voice_agent.py` in the `WorldCupAgent` class.

## 💬 Conversation Flow

1. **Agent asks:** "What do you call the game played with feet and a ball?"

2. **If you say "soccer":**
   > "Ah, you must be American! It's actually called FOOTBALL!"

3. **If you say "football":**
   > "Good job! You didn't say soccer!"

4. **Agent gives brief World Cup history**, then asks if you want details

5. **You can ask about any World Cup:**
   - By year: "Tell me about 1998"
   - By moment: "What was Maradona's Hand of God?"
   - By player: "Did Messi win a World Cup?"

## 📁 Project Structure

```
FIFA World Cup AI Agent/
├── backend/
│   ├── agent/
│   │   ├── voice_agent.py    # Main LiveKit voice agent
│   │   └── prompts.py        # System prompts
│   ├── rag/
│   │   └── query_engine.py   # LlamaIndex RAG system
│   ├── data/
│   │   └── (your PDF file)
│   ├── main.py               # FastAPI server
│   ├── config.py             # Configuration
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/       # React components
│   │   ├── hooks/            # Custom hooks
│   │   └── styles/           # Global CSS
│   ├── package.json
│   └── vite.config.ts
└── README.md
```

## 🔧 Configuration Options

| Variable | Description | Default |
|----------|-------------|---------|
| `TTS_VOICE` | OpenAI TTS voice | `nova` |
| `LLM_MODEL` | OpenAI model | `gpt-4o` |

**OpenAI TTS voices:** `alloy`, `echo`, `fable`, `onyx`, `nova`, `shimmer`

## 🐛 Troubleshooting

### "Failed to fetch token"
- Make sure the FastAPI server is running on port 8000
- Check that CORS is configured correctly

### "PDF not found"
- Place your PDF in `backend/data/`

### "No audio from agent"
- Check your browser allows microphone access
- Verify all API keys are correct

### "Connection failed"
- Verify LiveKit credentials
- Check that the voice agent is running

## 📚 Technologies Used

- **[LiveKit](https://livekit.io)** - Real-time voice infrastructure
- **[Deepgram](https://deepgram.com)** - Speech-to-text (Nova-2 model)
- **[OpenAI](https://openai.com)** - GPT-4 for conversation, TTS for speech
- **[ElevenLabs](https://elevenlabs.io)** - High-quality voice TTS (optional)
- **[Cartesia](https://cartesia.ai)** - Alternative TTS provider (optional)
- **[LlamaIndex](https://llamaindex.ai)** - RAG framework for PDF querying
- **[FastAPI](https://fastapi.tiangolo.com)** - Python API framework
- **[React](https://react.dev)** - Frontend UI library
- **[Tailwind CSS](https://tailwindcss.com)** - Utility-first CSS
- **[Framer Motion](https://framer.com/motion)** - Animations

## 📄 License

MIT License - feel free to use this for your own projects!

---

Made with ⚽ and ❤️ for football fans everywhere
