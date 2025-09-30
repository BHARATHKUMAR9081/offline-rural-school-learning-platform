import chromadb

# connect to your persistent chroma storage
client = chromadb.PersistentClient(path="./chroma_storage")

# get your collection (same name you used while uploading)
collection = client.get_collection("school_resources")

# show how many vectors are stored
print("Total documents stored:", collection.count())

# get back the stored embeddings + metadata
data = collection.get()
print("Stored data:", data)
