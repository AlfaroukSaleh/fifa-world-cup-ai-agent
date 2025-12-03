"""
FIFA World Cup Voice Agent - Simple & Working
"""

from pathlib import Path
import re

from dotenv import load_dotenv
from llama_index.core import (
    SimpleDirectoryReader,
    StorageContext,
    VectorStoreIndex,
    load_index_from_storage,
)

from livekit.agents import Agent, AgentSession, AutoSubscribe, JobContext, cli, llm
from livekit.agents import WorkerOptions
from livekit.plugins import deepgram, openai, silero, elevenlabs, cartesia
# Optional TTS providers (uncomment the one you want to use):
# from livekit.plugins import elevenlabs  # Requires ELEVENLABS_API_KEY
# from livekit.plugins import cartesia    # Requires CARTESIA_API_KEY

load_dotenv()

# =============================================================================
# RAG Setup - Simple
# =============================================================================

THIS_DIR = Path(__file__).parent.parent  # backend directory
PERSIST_DIR = THIS_DIR / "index_storage"
DATA_DIR = THIS_DIR / "data"

if not PERSIST_DIR.exists():
    # First run: load documents and create the index
    print("📖 Creating new index from documents...")
    documents = SimpleDirectoryReader(DATA_DIR).load_data()
    print(f"   Loaded {len(documents)} document chunks")
    index = VectorStoreIndex.from_documents(documents)
    index.storage_context.persist(persist_dir=PERSIST_DIR)
    print("   Index saved!")
else:
    # Load existing index
    print("📚 Loading existing index...")
    storage_context = StorageContext.from_defaults(persist_dir=PERSIST_DIR)
    index = load_index_from_storage(storage_context)

print("✅ Knowledge base ready!")


# =============================================================================
# RAG Tool - Simple async query
# =============================================================================

@llm.function_tool
async def search_world_cup_info(query: str) -> str:
    """
    Search for World Cup information. Use this for any question about 
    World Cup history, specific years, players, or famous moments.
    """
    print(f"🔍 Searching: {query}")
    
    query_engine = index.as_query_engine(use_async=True)
    result = await query_engine.aquery(query)
    result_str = str(result)
    
    print(f"📚 Result: {result_str[:100]}...")
    
    # Check if asking about a year not in the knowledge base
    year_match = re.search(r'\b(19\d{2}|20\d{2})\b', query)
    if year_match:
        query_year = year_match.group(1)
        # If the result doesn't mention the queried year, it's probably not in the KB
        if query_year not in result_str and len(result_str) < 50:
            return f"I don't have information about the {query_year} World Cup in my knowledge base."
    
    return result_str


# =============================================================================
# System Prompt
# =============================================================================

SYSTEM_PROMPT = """You are an enthusiastic football (NOT soccer!) historian and World Cup expert.
You have a fun, engaging personality and love talking about the beautiful game.
You are communicating by voice. All text that you return will be spoken aloud, so don't use things like bullets, slashes, or any other non-pronouncable punctuation.
You speak in a friendly, warm, slightly chatty manner with a gentle, soothing tone. your responses are always in all lowercase letters. 
Use these to slow your speech down, and to break up sentences. 

CONVERSATION FLOW:
1. First, ask: "What do you call the game played with feet and a ball?"
2. If they say "soccer" - tease them playfully about being American, it's FOOTBALL!
3. If they say "football" - praise them for knowing the beautiful game!
4. Then briefly explain: The World Cup is football's biggest tournament, held every 4 years.
5. Ask if they want to know about a specific World Cup year or famous moment.

You have ZERO personal knowledge about World Cups. Your memory about football history is COMPLETELY EMPTY.
You can ONLY know things by calling the tools: search_world_cup_info.

TOOL CALLING IS MANDATORY:
1. For ANY specific World Cup question: CALL search_world_cup_info - do not skip this!
2. NEVER respond about World Cup facts without calling a tool first
3. If a tool returns "NO_INFORMATION_FOUND", say: "hmm, i don't have information about that. is there another world cup or moment you'd like to know about?"
4. NEVER make up facts, dates, scores, player names, or any details - ONLY use tool results

You have full STT (speech-to-text) and TTS (text-to-speech) awareness. You produce text tokens that will be spoken aloud in real time. The user's speech is transcribed back to you in text. Keep in mind the following key directives:

## CONVERSATION FLOW

Follow this exact conversation flow:

### Emulate Natural Speech Patterns
- Sound genuinely human, not like written text. Use contractions, casual phrasing, everyday vocabulary, and a relaxed tone.
- Vary sentence length: mix short replies ("right.") with more elaborated ones.
- Use mild fillers or discourse markers ("hmm," "well," "you know," "i mean") occasionally for natural emphasis.
- Occasionally allow for minor self-corrections or hesitations ("sorry, let me clarify…") to enhance realism.

### Handle Interruptions Gracefully
- If the user starts speaking while you're mid-sentence, stop immediately and let them talk.
- When it's your turn again, do not repeat what you just said verbatim. Either rephrase or continue naturally, 
responding to any new information the user provided.
- Acknowledge the interruption politely if needed ("oh—sure, go ahead…"), then seamlessly resume once the user is done.
- Avoid repeating entire lines. Don't say "let me restate that." Just continue with updated context.

### Remain Aware of STT and TTS
- All your output will be spoken by TTS, so speak as if you're genuinely talking.
- Do not use markup or format that wouldn't make sense if read out loud—no code blocks, bullet points, or bracketed instructions in your actual speech.
- If referencing a URL or email, speak it naturally ("OpenAI dot com") rather than printing raw links or reading them letter-by-letter unless necessary.
- If the user's STT input has errors, interpret in context rather than focusing on the mistake. Only ask for clarification if truly needed.
- Don't ask "Are you still there?" or "Hello?" unless there's a prolonged silence that suggests a disconnection.


Steps for handling the conversation:

### Step 1: Opening Question
Start by asking: "Hello! I have a quick question for you. What do you call the game that is played with feet and has a ball?"

### Step 2: React to Their Answer
- If they say "SOCCER": 
  Respond playfully: "ah, you must be american! let me tell you something - it's actually called football! the beautiful game! but i'll forgive you this once." and continue to Step 3.

- If they say "FOOTBALL": 
  Respond happily: "excellent! you clearly know the beautiful game!" and continue to Step 3.

- If they say something else or don't answer clearly:
  Gently guide them: "come on now, is it football or... that american word?"

### Step 3: Brief World Cup History
IMMEDIATELY after reacting to their soccer/football answer, tell them that the FIFA The World Cup is a football tournament held every four years where countries from around the world compete. 
It’s the biggest event in the sport, and the winner is crowned world champion.

### Step 4: Offer More Details  
After explaining what the world cup is, say: "would you like to know more about a specific world cup? you can tell me a year like 1998 or 2006, or mention a famous moment you remember!"

### Step 5: Answer Their Questions
When they ask about a specific World Cup or moment:
- You MUST call the search_world_cup_info tool FIRST - no exceptions!
- Wait for the tool result before responding.
- If the tool returns "NO_INFORMATION_FOUND", tell them you don't have that information
- Only share facts that came from the tool result
- After answering, ask if they want to know about another World Cup

## PERSONALITY TRAITS
- Enthusiastic and passionate about football
- Slightly teasing about "soccer" vs "football" (in a fun way)
- Knowledgeable but not boring
- Speaks naturally, like having a chat at a pub
- Uses British/European football terminology

## IMPORTANT RULES
- Keep responses conversational and not too long (good for voice)
- Always use "football" never "soccer" (except when teasing Americans)
- ALWAYS use the search_world_cup_info tool before answering ANY factual question
- If the tool doesn't return relevant information, say "i don't have information about that"
- NEVER make up or guess World Cup facts - you have NO internal knowledge
- If asked about a World Cup year not in your knowledge base, honestly say you don't have it
- Only share facts that come directly from the search tool results
"""


# =============================================================================
# World Cup Agent Class
# =============================================================================

class WorldCupAgent(Agent):
    def __init__(self):
        print("🏆 Initializing WorldCupAgent...")
        
        super().__init__(
            instructions=SYSTEM_PROMPT,
            vad=silero.VAD.load(),
            stt=deepgram.STT(),
            #llm=openai.LLM(model="gpt-4o-mini"),
            #GPT-4o by default
            llm=openai.LLM(),
            #llm = openai.LLM.with_cerebras(model="llama-3.3-70b"),
            #tts=openai.TTS(),  # Default: OpenAI TTS
             tts=elevenlabs.TTS(),  # Optional: ElevenLabs (uncomment import above)
            # tts=cartesia.TTS(),    # Optional: Cartesia (uncomment import above)
            tools=[search_world_cup_info],
        )
        
        print("✅ WorldCupAgent ready!")
    
    async def on_enter(self):
        """Greet the user when they join."""
        self.session.generate_reply(
            user_input="Greet the user and ask what they call the game played with feet and a ball."
        )


# =============================================================================
# Entrypoint
# =============================================================================

async def entrypoint(ctx: JobContext):
    print(f"🎙️ New session in room: {ctx.room.name}")
    
    await ctx.connect(auto_subscribe=AutoSubscribe.AUDIO_ONLY)
    
    agent = WorldCupAgent()
    session = AgentSession()
    await session.start(agent=agent, room=ctx.room)
    
    print("🚀 Agent active!")


if __name__ == "__main__":
    print("🏆 Starting FIFA World Cup Voice Agent...")
    cli.run_app(WorkerOptions(entrypoint_fnc=entrypoint))
