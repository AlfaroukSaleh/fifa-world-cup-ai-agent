"""
=============================================================================
FIFA World Cup AI Voice Agent - FastAPI Server
=============================================================================
Provides API endpoints for:
1. Generating LiveKit tokens for frontend connection
2. Health check endpoint
3. CORS configuration for React frontend

Run this server alongside the voice agent for full functionality.
"""

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from livekit.api import AccessToken, VideoGrants
import datetime
import os
import sys

# Add parent directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from config import config

# =============================================================================
# FastAPI App Setup
# =============================================================================

app = FastAPI(
    title="FIFA World Cup AI Voice Agent API",
    description="API for connecting to the World Cup voice assistant",
    version="1.0.0",
)

# Configure CORS to allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",  # Vite default port
        "http://localhost:3000",  # Alternative React port
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =============================================================================
# Request/Response Models
# =============================================================================

class TokenRequest(BaseModel):
    """Request model for token generation."""
    room_name: str = "world-cup-room"
    identity: str = "user"


class TokenResponse(BaseModel):
    """Response model containing the LiveKit token."""
    token: str
    room_name: str
    livekit_url: str


class HealthResponse(BaseModel):
    """Health check response."""
    status: str
    message: str


# =============================================================================
# API Endpoints
# =============================================================================

@app.get("/", response_model=HealthResponse)
async def root():
    """Root endpoint - simple health check."""
    return HealthResponse(
        status="ok",
        message="FIFA World Cup AI Voice Agent API is running! ⚽"
    )


@app.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint."""
    is_configured = all([
        config.LIVEKIT_URL,
        config.LIVEKIT_API_KEY,
        config.LIVEKIT_API_SECRET,
        config.DEEPGRAM_API_KEY,
        config.OPENAI_API_KEY,
    ])
    
    if is_configured:
        return HealthResponse(
            status="ok",
            message="All systems operational! Ready for World Cup trivia! 🏆"
        )
    else:
        return HealthResponse(
            status="error",
            message="Missing configuration. Please check your .env file."
        )


@app.post("/token", response_model=TokenResponse)
async def generate_token(request: TokenRequest):
    """
    Generate a LiveKit access token for the frontend.
    
    This token allows the frontend to connect to the LiveKit room
    and communicate with the voice agent.
    """
    # Validate configuration
    if not config.LIVEKIT_API_KEY or not config.LIVEKIT_API_SECRET:
        raise HTTPException(
            status_code=500,
            detail="LiveKit API credentials not configured"
        )
    
    try:
        # Create access token using the latest LiveKit API (2025)
        token = (
            AccessToken(
                api_key=config.LIVEKIT_API_KEY,
                api_secret=config.LIVEKIT_API_SECRET,
            )
            .with_identity(request.identity)
            .with_name(request.identity)
            .with_grants(VideoGrants(
                room=request.room_name,
                room_join=True,
                can_publish=True,
                can_subscribe=True,
                can_publish_data=True,
            ))
            .with_ttl(datetime.timedelta(hours=1))
            .to_jwt()
        )
        
        return TokenResponse(
            token=token,
            room_name=request.room_name,
            livekit_url=config.LIVEKIT_URL,
        )
        
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Failed to generate token: {str(e)}"
        )


# =============================================================================
# Run the Server
# =============================================================================

if __name__ == "__main__":
    import uvicorn
    
    print("🚀 Starting FIFA World Cup AI Voice Agent API...")
    print("📍 API will be available at http://localhost:8000")
    print("📚 API docs at http://localhost:8000/docs")
    print("")
    
    # Validate configuration
    if not config.validate():
        print("⚠️  Warning: Configuration incomplete. Some features may not work.")
    
    # Start the server
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
