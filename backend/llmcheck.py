import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

# Device: GPU if available
device = "cuda" if torch.cuda.is_available() else "cpu"

# Load model and tokenizer
model = AutoModelForCausalLM.from_pretrained("microsoft/phi-2", dtype=torch.float16)
model.to(device)

tokenizer = AutoTokenizer.from_pretrained("microsoft/phi-2")

# Set pad_token to eos_token to avoid padding errors
if tokenizer.pad_token is None:
    tokenizer.pad_token = tokenizer.eos_token

# Get prompt from user
prompt = input("Enter your prompt: ")

# Tokenize input with attention mask
inputs = tokenizer(prompt, return_tensors="pt", padding=True).to(device)

# Generate response
with torch.no_grad():
    outputs = model.generate(
        inputs["input_ids"],
        attention_mask=inputs["attention_mask"],  # avoids warnings
        max_length=50,
        num_return_sequences=1,
        pad_token_id=tokenizer.pad_token_id       # avoids warnings
    )

# Decode and print
response = tokenizer.decode(outputs[0], skip_special_tokens=True)
print(f"Response: {response}")
