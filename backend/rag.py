import os
from fastapi import APIRouter
from pydantic import BaseModel
from typing import List
from sentence_transformers import SentenceTransformer
import chromadb
from transformers import AutoTokenizer, pipeline, AutoModelForSeq2SeqLM
import torch

# ===== CONFIG =====
CHROMA_PATH = "./chroma_storage"
COLLECTION_NAME = "school_resources"
EMBED_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
TOP_K = 15

# ===== ChromaDB Setup =====
chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)
collection = chroma_client.get_collection(COLLECTION_NAME)

# ===== Embedding Model =====
embed_model = SentenceTransformer(EMBED_MODEL_NAME)

# ===== LLM Setup (small + CPU-friendly) =====
LLM_MODEL_NAME = "google/flan-t5-small"   # CPU-friendly
tokenizer = AutoTokenizer.from_pretrained(LLM_MODEL_NAME)
model = AutoModelForSeq2SeqLM.from_pretrained(LLM_MODEL_NAME)

llm_pipeline = pipeline(
    "text2text-generation",
    model=model,
    tokenizer=tokenizer,
    device=-1  # CPU only
)

# ===== FastAPI Router =====
router = APIRouter()

class AskRequest(BaseModel):
    question: str
    top_k: int = TOP_K

@router.post("/ask")
async def ask(request: AskRequest):
    # 1️⃣ Encode the query
    query_embedding = embed_model.encode([request.question])[0].tolist()

    # 2️⃣ Retrieve top_k relevant docs
    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=request.top_k,
        include=["documents", "metadatas", "distances"]
    )

    # 3️⃣ Combine retrieved documents into a single context
    context_texts = [results["documents"][0][i] for i in range(len(results["documents"][0]))]
    context = "\n\n".join(context_texts)

    # 4️⃣ Prepare improved prompt for descriptive answer
    prompt = f"""
You are an expert in business and market analysis. 
Read the context below carefully and provide a clear, concise, and descriptive answer in full sentences. 
Do not just repeat numbers, bullet points, or list indices.

Context:
{context}

Question:
{request.question}

Answer:
"""

    # 5️⃣ Generate answer with safeguards
    try:
        output = llm_pipeline(
            prompt,
            max_new_tokens=300,  # allow longer answers
            do_sample=True,
            temperature=0.5,     # lower randomness
            top_p=0.9
        )[0]["generated_text"]

        # Remove prompt from output
        answer = output.replace(prompt, "").strip()

        # Safeguard: if answer is too short, return a default message
        if len(answer) < 10:
            answer = "Sorry, I could not find a detailed answer in the documents."

    except Exception as e:
        answer = f"Error generating answer: {str(e)}"

    return {
        "question": request.question,
        "answer": answer,
        "retrieved_docs": context_texts
    }
