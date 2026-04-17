# import json
# import os
# from pathlib import Path

# import pandas as pd
# from datasets import Dataset
# from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
# from sklearn.model_selection import train_test_split
# from transformers import (
#     BertForSequenceClassification,
#     BertTokenizer,
#     DataCollatorWithPadding,
#     Trainer,
#     TrainingArguments,
#     set_seed,
# )

# from app.config.settings import settings
# from app.utils.text_utils import clean_text


# LABEL_MAP = {
#     "0": 0,
#     "1": 1,
#     "real": 0,
#     "true": 0,
#     "reliable": 0,
#     "authentic": 0,
#     "genuine": 0,
#     "fake": 1,
#     "false": 1,
#     "unreliable": 1,
#     "misleading": 1,
# }


# def _normalize_label(value):
#     text = str(value).strip().lower()
#     if text in LABEL_MAP:
#         return LABEL_MAP[text]

#     try:
#         numeric = int(float(text))
#     except ValueError as exc:
#         raise ValueError(f"Unsupported label value: {value}") from exc

#     if numeric not in {0, 1}:
#         raise ValueError(f"Label must resolve to 0 or 1. Received: {value}")
#     return numeric


# def _load_text_dataframe():
#     dataset_path = Path(settings.TEXT_DATASET_PATH)
#     if not dataset_path.exists():
#         raise FileNotFoundError(
#             f"Text dataset not found at {dataset_path}. Restore the dataset before training."
#         )

#     dataframe = pd.read_csv(dataset_path)
#     columns = {column.lower(): column for column in dataframe.columns}
#     text_column = columns.get("text") or columns.get("article") or columns.get("content")
#     title_column = columns.get("title")
#     label_column = columns.get("label")

#     if not label_column or (not text_column and not title_column):
#         raise ValueError("Dataset must contain a label column and at least one of text/article/content/title.")

#     combined_text = pd.Series("", index=dataframe.index, dtype="object")
#     if title_column:
#         combined_text = dataframe[title_column].fillna("").astype(str)
#     if text_column:
#         separator = " " if title_column else ""
#         combined_text = combined_text + separator + dataframe[text_column].fillna("").astype(str)

#     dataframe = pd.DataFrame({"text": combined_text, "label": dataframe[label_column]})
#     dataframe["text"] = dataframe["text"].astype(str).map(clean_text)
#     dataframe["label"] = dataframe["label"].map(_normalize_label)
#     dataframe = dataframe.dropna(subset=["text", "label"]).copy()
#     dataframe = dataframe[dataframe["text"].str.len() >= 20].copy()
#     dataframe = dataframe.drop_duplicates(subset=["text"]).reset_index(drop=True)

#     label_counts = dataframe["label"].value_counts().to_dict()
#     if not label_counts or min(label_counts.values()) < 2:
#         raise ValueError("Each label needs at least 2 samples after cleaning for stratified training.")

#     return dataframe


# def _is_valid_checkpoint(checkpoint_path):
#     if not checkpoint_path or not checkpoint_path.exists():
#         return False

#     required_files = {
#         "config.json",
#         "trainer_state.json",
#         "training_args.bin",
#     }
#     present_files = {path.name for path in checkpoint_path.iterdir()}
#     has_weights = "model.safetensors" in present_files or "pytorch_model.bin" in present_files
#     return required_files.issubset(present_files) and has_weights


# def train_text_model():
#     set_seed(42)
#     cpu_count = max(1, os.cpu_count() or 1)
#     output_dir = Path(settings.MODEL_DIR)
#     checkpoint_dir = Path(settings.TRAINING_DIR) / "text"
#     checkpoint_dir.mkdir(parents=True, exist_ok=True)

#     dataframe = _load_text_dataframe()
#     train_df, eval_df = train_test_split(
#         dataframe,
#         test_size=0.2,
#         random_state=42,
#         stratify=dataframe["label"],
#     )

#     pretrained_source = str(output_dir) if (output_dir / "config.json").exists() else settings.BERT_MODEL_NAME
#     print(f"[text] dataset rows: {len(dataframe)}")
#     print(f"[text] train rows: {len(train_df)} | eval rows: {len(eval_df)}")
#     print(f"[text] cpu threads available: {cpu_count}")
#     print(f"[text] pretrained source: {pretrained_source}")
#     tokenizer = BertTokenizer.from_pretrained(pretrained_source)

#     def tokenize(batch):
#         return tokenizer(batch["text"], truncation=True, max_length=settings.MAX_LENGTH)

#     train_dataset = Dataset.from_pandas(train_df.reset_index(drop=True)).map(
#         tokenize,
#         batched=True,
#         load_from_cache_file=True,
#         desc="Tokenizing train dataset",
#     )
#     eval_dataset = Dataset.from_pandas(eval_df.reset_index(drop=True)).map(
#         tokenize,
#         batched=True,
#         load_from_cache_file=True,
#         desc="Tokenizing eval dataset",
#     )

#     model = BertForSequenceClassification.from_pretrained(pretrained_source, num_labels=2)
#     latest_checkpoint = max(
#         checkpoint_dir.glob("checkpoint-*"),
#         key=lambda path: int(path.name.split("-")[-1]),
#         default=None,
#     )
#     if not _is_valid_checkpoint(latest_checkpoint):
#         if latest_checkpoint:
#             print(f"[text] ignoring invalid checkpoint: {latest_checkpoint}")
#         latest_checkpoint = None
#     print(f"[text] resume checkpoint: {latest_checkpoint or 'none'}")

#     def compute_metrics(eval_prediction):
#         logits, labels = eval_prediction
#         predictions = logits.argmax(axis=-1)
#         return {
#             "accuracy": accuracy_score(labels, predictions),
#             "precision": precision_score(labels, predictions, zero_division=0),
#             "recall": recall_score(labels, predictions, zero_division=0),
#             "f1": f1_score(labels, predictions, zero_division=0),
#         }

#     training_arguments = TrainingArguments(
#         output_dir=str(checkpoint_dir),
#         per_device_train_batch_size=8,
#         per_device_eval_batch_size=8,
#         num_train_epochs=2,
#         save_steps=250,
#         eval_steps=250,
#         logging_steps=50,
#         eval_strategy="steps",
#         save_strategy="steps",
#         load_best_model_at_end=True,
#         metric_for_best_model="f1",
#         greater_is_better=True,
#         save_total_limit=2,
#         logging_first_step=True,
#         disable_tqdm=True,
#         dataloader_num_workers=0,
#         report_to="none",
#     )

#     trainer = Trainer(
#         model=model,
#         args=training_arguments,
#         train_dataset=train_dataset,
#         eval_dataset=eval_dataset,
#         tokenizer=tokenizer,
#         data_collator=DataCollatorWithPadding(tokenizer=tokenizer),
#         compute_metrics=compute_metrics,
#     )
#     print("[text] training started...")
#     try:
#         trainer.train(resume_from_checkpoint=str(latest_checkpoint) if latest_checkpoint else None)
#     except ValueError as exc:
#         if latest_checkpoint and "valid checkpoint" in str(exc).lower():
#             print(f"[text] checkpoint resume failed, restarting fresh: {exc}")
#             trainer.train()
#         else:
#             raise
#     print("[text] training finished, saving model...")

#     output_dir.mkdir(parents=True, exist_ok=True)
#     trainer.save_model(str(output_dir))
#     tokenizer.save_pretrained(str(output_dir))

#     metrics = trainer.evaluate()
#     metrics_payload = {
#         "dataset_rows": int(len(dataframe)),
#         "train_rows": int(len(train_df)),
#         "eval_rows": int(len(eval_df)),
#         "label_distribution": {
#             str(key): int(value) for key, value in dataframe["label"].value_counts().to_dict().items()
#         },
#         "metrics": metrics,
#         "model_dir": str(output_dir),
#         "pretrained_source": pretrained_source,
#     }
#     (checkpoint_dir / "metrics.json").write_text(json.dumps(metrics_payload, indent=2), encoding="utf-8")
#     (checkpoint_dir / "label_map.json").write_text(
#         json.dumps({"REAL": 0, "FAKE": 1}, indent=2),
#         encoding="utf-8",
#     )
#     print("[text] metrics written to training_artifacts/text/metrics.json")
#     print(json.dumps(metrics_payload, indent=2))


# if __name__ == "__main__":
#     train_text_model()
import json
import os
from pathlib import Path

import pandas as pd
from datasets import Dataset
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    DataCollatorWithPadding,
    Trainer,
    TrainingArguments,
    set_seed,
)

from app.config.settings import settings
from app.utils.text_utils import clean_text


LABEL_MAP = {
    "0": 0,
    "1": 1,
    "real": 0,
    "true": 0,
    "reliable": 0,
    "authentic": 0,
    "genuine": 0,
    "fake": 1,
    "false": 1,
    "unreliable": 1,
    "misleading": 1,
}


def _normalize_label(value):
    text = str(value).strip().lower()
    if text in LABEL_MAP:
        return LABEL_MAP[text]

    try:
        numeric = int(float(text))
    except ValueError as exc:
        raise ValueError(f"Unsupported label value: {value}") from exc

    if numeric not in {0, 1}:
        raise ValueError(f"Label must resolve to 0 or 1. Received: {value}")
    return numeric


def _load_text_dataframe():
    dataset_path = Path(settings.TEXT_DATASET_PATH)
    if not dataset_path.exists():
        raise FileNotFoundError(f"Dataset not found at {dataset_path}")

    dataframe = pd.read_csv(dataset_path)

    columns = {column.lower(): column for column in dataframe.columns}
    text_column = columns.get("text") or columns.get("article") or columns.get("content")
    title_column = columns.get("title")
    label_column = columns.get("label")

    if not label_column or (not text_column and not title_column):
        raise ValueError("Dataset must contain label and text/content/title column")

    combined_text = pd.Series("", index=dataframe.index, dtype="object")

    if title_column:
        combined_text = dataframe[title_column].fillna("").astype(str)

    if text_column:
        sep = " " if title_column else ""
        combined_text = combined_text + sep + dataframe[text_column].fillna("").astype(str)

    dataframe = pd.DataFrame({
        "text": combined_text,
        "label": dataframe[label_column]
    })

    dataframe["text"] = dataframe["text"].astype(str).map(clean_text)
    dataframe["label"] = dataframe["label"].map(_normalize_label)

    dataframe = dataframe.dropna(subset=["text", "label"])
    dataframe = dataframe[dataframe["text"].str.len() >= 20]
    dataframe = dataframe.drop_duplicates(subset=["text"]).reset_index(drop=True)

    # 🔥 SPEED BOOST: limit dataset (change if needed)
    if len(dataframe) > 5000:
        dataframe = dataframe.sample(5000, random_state=42)

    return dataframe


def _is_valid_checkpoint(checkpoint_path):
    if not checkpoint_path or not checkpoint_path.exists():
        return False

    files = {p.name for p in checkpoint_path.iterdir()}
    required = {"config.json", "trainer_state.json", "training_args.bin"}
    has_weights = "model.safetensors" in files or "pytorch_model.bin" in files

    return required.issubset(files) and has_weights


def train_text_model():
    set_seed(42)

    output_dir = Path(settings.MODEL_DIR)
    checkpoint_dir = Path(settings.TRAINING_DIR) / "text"
    checkpoint_dir.mkdir(parents=True, exist_ok=True)

    dataframe = _load_text_dataframe()

    train_df, eval_df = train_test_split(
        dataframe,
        test_size=0.2,
        random_state=42,
        stratify=dataframe["label"],
    )

    print(f"[text] dataset rows: {len(dataframe)}")

    # 🔥 Use DistilBERT (faster)
    model_name = "distilbert-base-uncased"

    tokenizer = AutoTokenizer.from_pretrained(model_name)

    def tokenize(batch):
        return tokenizer(
            batch["text"],
            truncation=True,
            max_length=128,  # 🔥 reduced
        )

    train_dataset = Dataset.from_pandas(train_df.reset_index(drop=True)).map(
        tokenize,
        batched=True,
        num_proc=2,
    )

    eval_dataset = Dataset.from_pandas(eval_df.reset_index(drop=True)).map(
        tokenize,
        batched=True,
        num_proc=2,
    )

    model = AutoModelForSequenceClassification.from_pretrained(
        model_name,
        num_labels=2
    )

    # ✅ KEEP CHECKPOINT LOGIC (IMPORTANT)
    latest_checkpoint = max(
        checkpoint_dir.glob("checkpoint-*"),
        key=lambda p: int(p.name.split("-")[-1]),
        default=None,
    )

    if not _is_valid_checkpoint(latest_checkpoint):
        latest_checkpoint = None

    print(f"[text] resume checkpoint: {latest_checkpoint or 'none'}")

    def compute_metrics(eval_pred):
        logits, labels = eval_pred
        preds = logits.argmax(axis=-1)

        return {
            "accuracy": accuracy_score(labels, preds),
            "precision": precision_score(labels, preds, zero_division=0),
            "recall": recall_score(labels, preds, zero_division=0),
            "f1": f1_score(labels, preds, zero_division=0),
        }

    training_args = TrainingArguments(
        output_dir=str(checkpoint_dir),

        # 🔥 CPU optimized
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        num_train_epochs=1,

        eval_steps=1000,
        save_steps=1000,
        logging_steps=100,

        eval_strategy="steps",
        save_strategy="steps",

        load_best_model_at_end=True,
        metric_for_best_model="f1",

        save_total_limit=1,

        dataloader_num_workers=2,
        fp16=False,

        report_to="none",
    )

    trainer = Trainer(
        model=model,
        args=training_args,
        train_dataset=train_dataset,
        eval_dataset=eval_dataset,
        tokenizer=tokenizer,
        data_collator=DataCollatorWithPadding(tokenizer),
        compute_metrics=compute_metrics,
    )

    print("[text] training started...")

    trainer.train(
        resume_from_checkpoint=str(latest_checkpoint) if latest_checkpoint else None
    )

    print("[text] training finished...")

    output_dir.mkdir(parents=True, exist_ok=True)
    trainer.save_model(str(output_dir))
    tokenizer.save_pretrained(str(output_dir))

    metrics = trainer.evaluate()

    payload = {
        "dataset_rows": len(dataframe),
        "train_rows": len(train_df),
        "eval_rows": len(eval_df),
        "metrics": metrics,
    }

    (checkpoint_dir / "metrics.json").write_text(json.dumps(payload, indent=2))

    print(json.dumps(payload, indent=2))


if __name__ == "__main__":
    train_text_model()
