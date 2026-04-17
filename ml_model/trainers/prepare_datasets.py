import json
import shutil
from pathlib import Path

import pandas as pd

from app.config.settings import settings


IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp", ".bmp"}


def prepare_text_dataset():
    raw_text_root = Path(settings.DATASET_ROOT) / "raw" / "text"
    output_path = Path(settings.TEXT_DATASET_PATH)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    csv_files = list(raw_text_root.rglob("*.csv"))
    if not csv_files:
        raise FileNotFoundError(f"No CSV files found under {raw_text_root}")

    dataframe = None
    for csv_file in csv_files:
        candidate = pd.read_csv(csv_file)
        lower_columns = {column.lower(): column for column in candidate.columns}
        if "label" in lower_columns and ("text" in lower_columns or "title" in lower_columns):
            dataframe = candidate
            break

    if dataframe is None:
        raise ValueError("Could not find a usable fake news CSV with label and text/title columns.")

    lower_columns = {column.lower(): column for column in dataframe.columns}
    text_column = lower_columns.get("text")
    title_column = lower_columns.get("title")
    label_column = lower_columns["label"]

    prepared = pd.DataFrame()
    prepared["text"] = ""
    if title_column:
        prepared["text"] = dataframe[title_column].fillna("").astype(str)
    if text_column:
        separator = " " if title_column else ""
        prepared["text"] = prepared["text"] + separator + dataframe[text_column].fillna("").astype(str)
    prepared["label"] = dataframe[label_column]
    prepared = prepared.dropna(subset=["label"]).copy()
    prepared["text"] = prepared["text"].str.strip()
    prepared = prepared[prepared["text"].str.len() > 0]
    prepared.to_csv(output_path, index=False)
    return {"rows": int(len(prepared)), "path": str(output_path)}


def prepare_image_dataset():
    raw_image_root = Path(settings.DATASET_ROOT) / "raw" / "image"
    output_root = Path(settings.IMAGE_DATASET_DIR)
    real_root = output_root / "real"
    fake_root = output_root / "fake"

    for target_root in (real_root, fake_root):
        target_root.mkdir(parents=True, exist_ok=True)
        for existing_path in target_root.rglob("*"):
            if existing_path.is_file():
                existing_path.unlink()

    real_count = 0
    fake_count = 0

    for image_path in raw_image_root.rglob("*"):
        if not image_path.is_file() or image_path.suffix.lower() not in IMAGE_EXTENSIONS:
            continue

        lower_parts = [part.lower() for part in image_path.parts]
        destination_root = None
        if any(part in {"real", "original", "authentic"} for part in lower_parts):
            destination_root = real_root
        elif any(part in {"fake", "deepfake", "manipulated"} for part in lower_parts):
            destination_root = fake_root

        if destination_root is None:
            continue

        destination = destination_root / f"{image_path.parent.name}_{image_path.name}"
        shutil.copy2(image_path, destination)
        if destination_root == real_root:
            real_count += 1
        else:
            fake_count += 1

    if real_count == 0 or fake_count == 0:
        raise ValueError("Image normalization did not produce both real and fake samples.")

    return {"real_images": real_count, "fake_images": fake_count, "path": str(output_root)}


def main():
    summary = {
        "text": prepare_text_dataset(),
        "image": prepare_image_dataset(),
    }
    manifest_path = Path(settings.TRAINING_DIR) / "dataset_manifest.json"
    manifest_path.parent.mkdir(parents=True, exist_ok=True)
    manifest_path.write_text(json.dumps(summary, indent=2), encoding="utf-8")
    print(json.dumps(summary, indent=2))


if __name__ == "__main__":
    main()
