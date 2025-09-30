import os
import fitz  # PyMuPDF
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from sentence_transformers import SentenceTransformer

CHROMA_PATH = "./chroma_storage"
COLLECTION_NAME = "school_resources"
EMBED_MODEL_NAME = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"

# ===== ChromaDB Setup =====
chroma_client = chromadb.PersistentClient(path=CHROMA_PATH)
collection = chroma_client.get_or_create_collection(COLLECTION_NAME)

# ===== Embedding Model =====
embed_model = SentenceTransformer(EMBED_MODEL_NAME)

# ===== FastAPI Setup =====
app = FastAPI()
app.include_router(rag_router)

# Allow React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # or ["http://localhost:3000"]
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===== Helpers =====
def extract_text_from_pdf(file_path):
    """Extract text from each page of a PDF"""
    doc = fitz.open(file_path)
    pages = []
    for i, page in enumerate(doc):
        text = page.get_text().strip()
        if text:
            pages.append({
                "text": text,
                "metadata": {
                    "page": i + 1,
                    "file_name": os.path.basename(file_path)
                }
            })
    return pages

# ===== Routes =====
@app.post("/upload_pdf")
async def upload_pdf(
    files: List[UploadFile] = File(...),
    uploader_role: str = Form("admin"),
    title: str = Form(...),
    description: str = Form("")
):
    """Upload one or more PDFs and store them in ChromaDB"""
    stored_files = []
    for file in files:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as f:
            f.write(await file.read())

        # Extract text
        pages = extract_text_from_pdf(file_path)
        if not pages:
            continue

        # Embeddings
        embeddings = embed_model.encode([p["text"] for p in pages])

        # Store in ChromaDB
        for i, page in enumerate(pages):
            collection.add(
                ids=[f"{file.filename}_page{i+1}"],
                metadatas=[{
                    "file_name": page["metadata"]["file_name"],
                    "page": page["metadata"]["page"],
                    "uploader_role": uploader_role,
                    "title": title,
                    "description": description
                }],
                documents=[page["text"]],
                embeddings=[embeddings[i].tolist()]
            )
        stored_files.append(file.filename)

    return {"status": "success", "stored_files": stored_files}

@app.get("/list_pdfs")
async def list_pdfs():
    """List all PDFs stored in ChromaDB with metadata"""
    results = collection.get(include=["metadatas"])
    pdfs = {}

    for meta in results["metadatas"]:
        if meta is None:
            continue
        file_name = meta["file_name"]
        if file_name not in pdfs:
            pdfs[file_name] = {
                "title": meta.get("title", ""),
                "description": meta.get("description", ""),
                "uploader_role": meta.get("uploader_role", ""),
                "pages": []
            }
        pdfs[file_name]["pages"].append(meta["page"])

    return {"stored_pdfs": pdfs}

@app.post("/delete_pdfs")
async def delete_pdfs(files: List[str] = Body(...)):
    """Delete multiple PDFs and their chunks from ChromaDB"""
    deleted_files = []
    not_found_files = []

    for file_name in files:
        # Get all chunks of this PDF
        results = collection.get(
            where={"file_name": file_name},
            include=["metadatas", "documents"]  # 'ids' not allowed
        )

        # Build IDs manually
        ids_to_delete = []
        if results.get("metadatas"):
            ids_to_delete = [
                f'{meta["file_name"]}_page{meta["page"]}' for meta in results["metadatas"]
            ]

        if ids_to_delete:
            collection.delete(ids=ids_to_delete)
            deleted_files.append(file_name)
        else:
            not_found_files.append(file_name)

    return {
        "status": "success",
        "deleted_files": deleted_files,
        "not_found_files": not_found_files
    }
