"""
=============================================================================
Configuration Module for FIFA World Cup AI Voice Agent
=============================================================================
Loads environment variables and provides configuration settings.

Required Environment Variables:
- LIVEKIT_URL: Your LiveKit server URL (e.g., wss://your-project.livekit.cloud)
- LIVEKIT_API_KEY: Your LiveKit API key
- LIVEKIT_API_SECRET: Your LiveKit API secret
- DEEPGRAM_API_KEY: Your Deepgram API key for speech-to-text
- OPENAI_API_KEY: Your OpenAI API key for LLM and TTS

Optional Environment Variables:
- TTS_VOICE: OpenAI TTS voice (default: "nova")
- LLM_MODEL: OpenAI model to use (default: "gpt-4o")
"""

import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()


class Config:
    """Application configuration loaded from environment variables."""
    
    # ==========================================================================
    # LiveKit Configuration
    # ==========================================================================
    LIVEKIT_URL: str = os.getenv("LIVEKIT_URL", "")
    LIVEKIT_API_KEY: str = os.getenv("LIVEKIT_API_KEY", "")
    LIVEKIT_API_SECRET: str = os.getenv("LIVEKIT_API_SECRET", "")
    
    # ==========================================================================
    # Deepgram Configuration (Speech-to-Text)
    # ==========================================================================
    DEEPGRAM_API_KEY: str = os.getenv("DEEPGRAM_API_KEY", "")
    
    # ==========================================================================
    # OpenAI Configuration (LLM and TTS)
    # ==========================================================================
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    TTS_VOICE: str = os.getenv("TTS_VOICE", "nova")
    LLM_MODEL: str = os.getenv("LLM_MODEL", "gpt-4o")
    
    # ==========================================================================
    # RAG Configuration
    # ==========================================================================
    PDF_PATH: str = os.path.join(os.path.dirname(__file__), "data", "Seminar_DCSD_Foot_20170126.pdf")
    INDEX_STORAGE_PATH: str = os.path.join(os.path.dirname(__file__), "index_storage")
    
    @classmethod
    def validate(cls) -> bool:
        """Check that all required environment variables are set."""
        required_vars = [
            ("LIVEKIT_URL", cls.LIVEKIT_URL),
            ("LIVEKIT_API_KEY", cls.LIVEKIT_API_KEY),
            ("LIVEKIT_API_SECRET", cls.LIVEKIT_API_SECRET),
            ("DEEPGRAM_API_KEY", cls.DEEPGRAM_API_KEY),
            ("OPENAI_API_KEY", cls.OPENAI_API_KEY),
        ]
        
        missing = [name for name, value in required_vars if not value]
        
        if missing:
            print("❌ Missing required environment variables:")
            for var in missing:
                print(f"   - {var}")
            print("\nPlease create a .env file with these variables.")
            return False
        
        print("✅ All configuration variables loaded successfully!")
        return True


# Create a singleton config instance
config = Config()

