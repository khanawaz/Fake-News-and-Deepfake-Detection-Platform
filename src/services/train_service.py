
import os
import warnings
import logging

import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, precision_recall_fscore_support
from transformers import BertTokenizer, BertForSequenceClassification, Trainer, TrainingArguments
import torch
from torch.utils.data import Dataset
from src.config import Config

# Suppress beta/gamma renaming warnings from older BERT checkpoints
warnings.filterwarnings("ignore", message=".*beta.*renamed.*bias.*")
warnings.filterwarnings("ignore", message=".*gamma.*renamed.*weight.*")
logging.getLogger("transformers.modeling_utils").setLevel(logging.ERROR)


def compute_metrics(eval_pred):
    """Compute F1, Precision, Recall, and Accuracy for the Trainer."""
    logits, labels = eval_pred
    predictions = np.argmax(logits, axis=-1)
    precision, recall, f1, _ = precision_recall_fscore_support(labels, predictions, average='binary')
    acc = accuracy_score(labels, predictions)
    return {
        'accuracy': round(acc, 4),
        'f1': round(f1, 4),
        'precision': round(precision, 4),
        'recall': round(recall, 4),
    }


class FakeNewsDataset(Dataset):
    def __init__(self, texts, labels, tokenizer, max_len=256):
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


class TrainingService:
    @staticmethod
    def train_model():
        """
        Runs the full training pipeline:
        1. Load preprocessed data
        2. Stratified train/test split
        3. Tokenize with BERT
        4. Train with evaluation metrics, warmup, and early stopping
        5. Save the best model
        """
        data_path = Config.FAKE_NEWS_DATASET
        if not os.path.exists(data_path):
            raise FileNotFoundError(
                f"Processed dataset not found at {data_path}. "
                "Please run data preprocessing first."
            )

        print(f"Loading dataset from {data_path}...")
        df = pd.read_csv(data_path)
        print(f"Dataset shape: {df.shape}")
        print(f"Class distribution:\n{df['label'].value_counts().to_string()}")

        # Stratified split to maintain class balance
        train_texts, test_texts, train_labels, test_labels = train_test_split(
            df['text'].tolist(),
            df['label'].tolist(),
            test_size=0.2,
            random_state=42,
            stratify=df['label'].tolist()
        )
        print(f"Train size: {len(train_texts)}, Test size: {len(test_texts)}")

        print("Loading Tokenizer...")
        tokenizer = BertTokenizer.from_pretrained('bert-base-uncased')

        train_dataset = FakeNewsDataset(train_texts, train_labels, tokenizer, max_len=Config.MAX_LENGTH)
        test_dataset = FakeNewsDataset(test_texts, test_labels, tokenizer, max_len=Config.MAX_LENGTH)

        print("Loading BERT Model...")
        model = BertForSequenceClassification.from_pretrained('bert-base-uncased', num_labels=2)

        # Detect GPU availability
        use_fp16 = torch.cuda.is_available()
        if use_fp16:
            print("GPU detected — enabling FP16 mixed precision training.")
        else:
            print("No GPU detected — training on CPU (this will be slow).")

        training_args = TrainingArguments(
            output_dir=Config.MODEL_OUTPUT_DIR,
            do_train=True,
            do_eval=True,
            learning_rate=Config.LEARNING_RATE,
            per_device_train_batch_size=Config.TRAIN_BATCH_SIZE,
            per_device_eval_batch_size=Config.EVAL_BATCH_SIZE,
            num_train_epochs=Config.NUM_EPOCHS,
            weight_decay=Config.WEIGHT_DECAY,
            warmup_ratio=Config.WARMUP_RATIO,
            fp16=use_fp16,
            logging_dir='./logs',
            logging_steps=50,
            eval_strategy="epoch",
            save_strategy="epoch",
            load_best_model_at_end=True,
            metric_for_best_model="f1",
            greater_is_better=True,
            save_total_limit=2,  # Keep only the 2 best checkpoints
        )

        trainer = Trainer(
            model=model,
            args=training_args,
            train_dataset=train_dataset,
            eval_dataset=test_dataset,
            tokenizer=tokenizer,
            compute_metrics=compute_metrics,
        )

        print("Starting Training...")
        trainer.train()

        # Log final evaluation
        print("\n--- Final Evaluation ---")
        eval_results = trainer.evaluate()
        for key, value in eval_results.items():
            print(f"  {key}: {value}")

        print(f"\nSaving best model to {Config.MODEL_DIR}...")
        os.makedirs(Config.MODEL_DIR, exist_ok=True)
        trainer.save_model(Config.MODEL_DIR)
        tokenizer.save_pretrained(Config.MODEL_DIR)
        print("Model Saved Successfully.")
