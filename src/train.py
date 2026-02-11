# 📁 File: src/train.py

import pandas as pd
from sklearn.model_selection import train_test_split
from transformers import BertTokenizer, BertForSequenceClassification, Trainer, TrainingArguments
import torch
from torch.utils.data import Dataset

# Step 1️⃣ — Load cleaned dataset
DATA_PATH = "data/fake_news_dataset.csv"
df = pd.read_csv(DATA_PATH)

print("✅ Cleaned dataset loaded:", df.shape)

# Step 2️⃣ — Prepare dataset for training
# (Make sure your CSV has columns 'text' and 'label')
train_texts, test_texts, train_labels, test_labels = train_test_split(
    df['text'].tolist(), df['label'].tolist(), test_size=0.2, random_state=42
)

# Step 3️⃣ — Load BERT tokenizer
tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')

# Step 4️⃣ — Create a custom dataset class
class FakeNewsDataset(Dataset):
    def __init__(self, texts, labels, tokenizer, max_len=128):
        self.texts = texts
        self.labels = labels
        self.tokenizer = tokenizer
        self.max_len = max_len

    def __len__(self):
        return len(self.texts)

    def __getitem__(self, idx):
        text = str(self.texts[idx])
        label = int(self.labels[idx])
        encoding = self.tokenizer(
            text,
            truncation=True,
            padding='max_length',
            max_length=self.max_len,
            return_tensors='pt'
        )
        return {
            'input_ids': encoding['input_ids'].squeeze(),
            'attention_mask': encoding['attention_mask'].squeeze(),
            'labels': torch.tensor(label, dtype=torch.long)
        }

train_dataset = FakeNewsDataset(train_texts, train_labels, tokenizer)
test_dataset = FakeNewsDataset(test_texts, test_labels, tokenizer)

# Step 5️⃣ — Load BERT model
model = BertForSequenceClassification.from_pretrained('bert-base-uncased', num_labels=2)

# Step 6️⃣ — Set up training arguments
training_args = TrainingArguments(
    output_dir='./model_output',
    do_train=True,        # enable training
    do_eval=True,         # enable evaluation
    learning_rate=2e-5,
    per_device_train_batch_size=8,
    per_device_eval_batch_size=8,
    num_train_epochs=1,
    weight_decay=0.01,
    logging_dir='./logs',
    logging_steps=10
)




# Step 7️⃣ — Create Trainer
trainer = Trainer(
    model=model,
    args=training_args,
    train_dataset=train_dataset,
    eval_dataset=test_dataset,
    tokenizer=tokenizer
)

# Step 8️⃣ — Train the model
trainer.train()

print("🎯 Model training complete!")

# Step 9️⃣ — Save model
model.save_pretrained("./saved_model")
tokenizer.save_pretrained("./saved_model")

print("💾 Model saved to ./saved_model")
