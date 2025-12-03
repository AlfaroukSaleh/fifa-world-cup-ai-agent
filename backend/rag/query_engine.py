"""
=============================================================================
World Cup RAG Query Engine
=============================================================================
Uses LlamaIndex to index the World Cup PDF and answer questions about
World Cup history. Supports queries by year or by famous highlights.

Example queries:
- "Tell me about the 1998 World Cup"
- "What happened with Maradona's Hand of God?"
- "Who won the 2022 World Cup?"
"""

import os
from typing import Optional
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    load_index_from_storage,
    Settings,
)
from llama_index.embeddings.openai import OpenAIEmbedding
from llama_index.llms.openai import OpenAI

import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from config import config


class WorldCupRAG:
    """
    RAG system for querying World Cup history from a PDF file.
    
    This class handles:
    1. Loading and indexing the PDF on first run
    2. Caching the index for faster subsequent loads
    3. Semantic search for World Cup information
    """
    
    def __init__(self):
        """Initialize the RAG system."""
        self.index: Optional[VectorStoreIndex] = None
        self.query_engine = None
        
        # Configure LlamaIndex to use OpenAI
        Settings.llm = OpenAI(
            model=config.LLM_MODEL,
            api_key=config.OPENAI_API_KEY,
            temperature=0.7,
        )
        Settings.embed_model = OpenAIEmbedding(
            api_key=config.OPENAI_API_KEY,
        )
    
    def initialize(self) -> bool:
        """
        Initialize the RAG index.
        
        Returns:
            bool: True if successful, False otherwise.
        
        The index is either:
        - Loaded from cache (fast) if it exists
        - Created from the PDF (slower) on first run
        """
        try:
            # Check if we have a cached index
            if self._index_exists():
                print("📚 Loading cached World Cup index...")
                self._load_index()
            else:
                print("📖 Creating new index from World Cup PDF...")
                self._create_index()
            
            # Create the query engine
            self.query_engine = self.index.as_query_engine(
                similarity_top_k=3,  # Return top 3 most relevant chunks
            )
            
            print("✅ World Cup RAG system ready!")
            return True
            
        except FileNotFoundError:
            print(f"❌ PDF not found at: {config.PDF_PATH}")
            print("   Please add your World_Cup_History.pdf to the data folder.")
            return False
        except Exception as e:
            print(f"❌ Error initializing RAG: {e}")
            return False
    
    def _index_exists(self) -> bool:
        """Check if a cached index exists."""
        index_file = os.path.join(config.INDEX_STORAGE_PATH, "docstore.json")
        return os.path.exists(index_file)
    
    def _load_index(self) -> None:
        """Load the index from cached storage."""
        storage_context = StorageContext.from_defaults(
            persist_dir=config.INDEX_STORAGE_PATH
        )
        self.index = load_index_from_storage(storage_context)
    
    def _create_index(self) -> None:
        """
        Create a new index from the PDF file.
        
        This reads the PDF, splits it into chunks, creates embeddings,
        and stores everything for fast retrieval.
        """
        # Check if PDF exists
        if not os.path.exists(config.PDF_PATH):
            raise FileNotFoundError(f"PDF not found: {config.PDF_PATH}")
        
        # Load documents from the PDF
        documents = SimpleDirectoryReader(
            input_files=[config.PDF_PATH]
        ).load_data()
        
        print(f"   Loaded {len(documents)} pages from PDF")
        
        # Create the vector index
        self.index = VectorStoreIndex.from_documents(documents)
        
        # Save the index to disk for next time
        os.makedirs(config.INDEX_STORAGE_PATH, exist_ok=True)
        self.index.storage_context.persist(persist_dir=config.INDEX_STORAGE_PATH)
        print("   Index saved to disk")
    
    def query(self, question: str) -> str:
        """
        Query the World Cup knowledge base.
        
        Args:
            question: The user's question about World Cup history.
            
        Returns:
            str: The answer based on the PDF content.
            
        Example:
            >>> rag.query("Who won the 1966 World Cup?")
            "England won the 1966 World Cup, held in England..."
        """
        if not self.query_engine:
            return "Sorry, the knowledge base is not initialized yet."
        
        try:
            # Query the index
            response = self.query_engine.query(question)
            return str(response)
        except Exception as e:
            print(f"❌ Query error: {e}")
            return "Sorry, I couldn't find that information."
    
    async def aquery(self, question: str) -> str:
        """
        Async version of query for use with async voice agents.
        
        Args:
            question: The user's question about World Cup history.
            
        Returns:
            str: The answer based on the PDF content.
        """
        # LlamaIndex's query is synchronous, so we just call it directly
        # In production, you might want to run this in a thread pool
        return self.query(question)
    
    def get_brief_history(self) -> str:
        """
        Get a brief overview of World Cup history.
        
        Returns:
            str: A brief summary of World Cup history.
        """
        return self.query(
            "Give me a brief 2-3 sentence overview of the FIFA World Cup history, "
            "including when it started and how often it's held."
        )


# =============================================================================
# Test the RAG system
# =============================================================================
if __name__ == "__main__":
    # Quick test of the RAG system
    print("Testing World Cup RAG System...")
    
    rag = WorldCupRAG()
    if rag.initialize():
        # Test some queries
        test_queries = [
            "Who won the first World Cup?",
            "Tell me about the 1998 World Cup",
            "What was Maradona's Hand of God?",
        ]
        
        for q in test_queries:
            print(f"\n❓ {q}")
            answer = rag.query(q)
            print(f"💬 {answer[:200]}...")


