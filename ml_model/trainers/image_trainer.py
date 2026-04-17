# import json
# import os
# from pathlib import Path

# import torch
# import torch.nn as nn
# from PIL import Image
# from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
# from sklearn.model_selection import train_test_split
# from torch.utils.data import DataLoader, Dataset
# from torchvision import models, transforms

# from app.config.settings import settings


# IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}


# class DeepfakeImageDataset(Dataset):
#     def __init__(self, samples, transform):
#         self.samples = samples
#         self.transform = transform

#     def __len__(self):
#         return len(self.samples)

#     def __getitem__(self, index):
#         image_path, label = self.samples[index]
#         image = Image.open(image_path).convert("RGB")
#         return self.transform(image), label


# def _is_valid_image(image_path):
#     try:
#         with Image.open(image_path) as image:
#             image.verify()
#         return True
#     except Exception:
#         return False


# def _load_samples():
#     dataset_dir = Path(settings.IMAGE_DATASET_DIR)
#     if not dataset_dir.exists():
#         raise FileNotFoundError(
#             f"Image dataset directory not found at {dataset_dir}. Restore the deepfake dataset before training."
#         )

#     real_dir = dataset_dir / "real"
#     fake_dir = dataset_dir / "fake"
#     if not real_dir.exists() or not fake_dir.exists():
#         raise FileNotFoundError("Expected image dataset folders: real/ and fake/")

#     samples = []
#     invalid_files = []
#     for image_path in real_dir.rglob("*"):
#         if image_path.suffix.lower() in IMAGE_EXTENSIONS:
#             if _is_valid_image(image_path):
#                 samples.append((image_path, 0))
#             else:
#                 invalid_files.append(str(image_path))
#     for image_path in fake_dir.rglob("*"):
#         if image_path.suffix.lower() in IMAGE_EXTENSIONS:
#             if _is_valid_image(image_path):
#                 samples.append((image_path, 1))
#             else:
#                 invalid_files.append(str(image_path))
#     return samples, invalid_files


# def _build_model():
#     try:
#         model = models.efficientnet_b0(weights=models.EfficientNet_B0_Weights.IMAGENET1K_V1)
#         initialization = "imagenet"
#     except Exception:
#         model = models.efficientnet_b0(weights=None)
#         initialization = "random"

#     num_features = model.classifier[1].in_features
#     model.classifier = nn.Sequential(nn.Dropout(p=0.3), nn.Linear(num_features, 2))
#     return model, initialization


# def train_image_model():
#     cpu_count = max(1, os.cpu_count() or 1)
#     torch.set_num_threads(cpu_count)
#     if hasattr(torch, "set_num_interop_threads"):
#         torch.set_num_interop_threads(max(1, cpu_count // 2))

#     samples, invalid_files = _load_samples()
#     if len(samples) < 100:
#         raise ValueError("Image dataset is too small for meaningful training. Restore a larger deepfake dataset.")
#     train_samples, eval_samples = train_test_split(
#         samples,
#         test_size=0.2,
#         random_state=42,
#         stratify=[label for _, label in samples],
#     )

#     train_transform = transforms.Compose(
#         [
#             transforms.Resize((settings.IMAGE_SIZE, settings.IMAGE_SIZE)),
#             transforms.RandomHorizontalFlip(),
#             transforms.ColorJitter(brightness=0.15, contrast=0.15, saturation=0.1),
#             transforms.ToTensor(),
#             transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
#         ]
#     )
#     eval_transform = transforms.Compose(
#         [
#             transforms.Resize((settings.IMAGE_SIZE, settings.IMAGE_SIZE)),
#             transforms.ToTensor(),
#             transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225]),
#         ]
#     )
#     worker_count = 0  # Disabled for Windows stability
#     train_loader = DataLoader(
#         DeepfakeImageDataset(train_samples, train_transform),
#         batch_size=16,
#         shuffle=True,
#         num_workers=worker_count,
#         persistent_workers=worker_count > 0,
#     )
#     eval_loader = DataLoader(
#         DeepfakeImageDataset(eval_samples, eval_transform),
#         batch_size=16,
#         num_workers=worker_count,
#         persistent_workers=worker_count > 0,
#     )

#     model, initialization = _build_model()

#     artifact_dir = Path(settings.TRAINING_DIR) / "image"
#     artifact_dir.mkdir(parents=True, exist_ok=True)
#     weights_path = Path(settings.DEEPFAKE_MODEL_DIR) / "deepfake_model.pth"
#     weights_path.parent.mkdir(parents=True, exist_ok=True)
#     checkpoint_path = artifact_dir / "last_checkpoint.pt"
#     progress_path = artifact_dir / "progress.json"

#     optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)
#     criterion = nn.CrossEntropyLoss()
#     start_epoch = 0
#     best_f1 = 0.0

#     if checkpoint_path.exists():
#         checkpoint = torch.load(checkpoint_path, map_location="cpu")
#         model.load_state_dict(checkpoint["model_state"])
#         optimizer.load_state_dict(checkpoint["optimizer_state"])
#         start_epoch = checkpoint["epoch"] + 1
#         best_f1 = float(checkpoint.get("best_f1", 0.0))

#     device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
#     model.to(device)
#     metrics_history = []
#     total_epochs = start_epoch + 5
#     print(f"[image] samples: {len(samples)}")
#     print(f"[image] train samples: {len(train_samples)} | eval samples: {len(eval_samples)}")
#     print(f"[image] invalid files skipped: {len(invalid_files)}")
#     print(f"[image] cpu threads available: {cpu_count}")
#     print(f"[image] dataloader workers: {worker_count}")
#     print(f"[image] initialization: {initialization}")
#     print(f"[image] resume epoch: {start_epoch}")
#     print(f"[image] device: {device}")

#     for epoch in range(start_epoch, total_epochs):
#         print(f"[image] epoch {epoch + 1}/{total_epochs} started")
#         model.train()
#         running_loss = 0.0
#         for batch_index, (images, labels) in enumerate(train_loader, start=1):
#             images = images.to(device)
#             labels = labels.to(device)
#             optimizer.zero_grad()
#             logits = model(images)
#             loss = criterion(logits, labels)
#             loss.backward()
#             optimizer.step()
#             running_loss += float(loss.item())

#             if batch_index % 100 == 0:
#                 avg_loss = running_loss / batch_index
#                 torch.save(
#                     {
#                         "epoch": epoch,
#                         "batch": batch_index,
#                         "model_state": model.state_dict(),
#                         "optimizer_state": optimizer.state_dict(),
#                         "best_f1": best_f1,
#                     },
#                     checkpoint_path,
#                 )
#                 progress_payload = {
#                     "stage": "training",
#                     "epoch": epoch,
#                     "batch": batch_index,
#                     "average_loss": avg_loss,
#                     "best_f1": best_f1,
#                     "weights_path": str(weights_path),
#                 }
#                 progress_path.write_text(json.dumps(progress_payload, indent=2), encoding="utf-8")
#                 print(f"[image] epoch {epoch + 1} batch {batch_index}: avg_loss={avg_loss:.4f}")

#         model.eval()
#         predictions = []
#         references = []
#         with torch.no_grad():
#             for images, labels in eval_loader:
#                 images = images.to(device)
#                 logits = model(images)
#                 batch_predictions = torch.argmax(logits, dim=1).cpu().tolist()
#                 predictions.extend(batch_predictions)
#                 references.extend(labels.tolist())

#         epoch_metrics = {
#             "epoch": epoch,
#             "accuracy": accuracy_score(references, predictions),
#             "precision": precision_score(references, predictions, zero_division=0),
#             "recall": recall_score(references, predictions, zero_division=0),
#             "f1": f1_score(references, predictions, zero_division=0),
#         }
#         metrics_history.append(epoch_metrics)
#         print(
#             "[image] epoch metrics: "
#             f"accuracy={epoch_metrics['accuracy']:.4f}, "
#             f"precision={epoch_metrics['precision']:.4f}, "
#             f"recall={epoch_metrics['recall']:.4f}, "
#             f"f1={epoch_metrics['f1']:.4f}"
#         )

#         if epoch_metrics["f1"] >= best_f1:
#             best_f1 = epoch_metrics["f1"]
#             torch.save(model.state_dict(), weights_path)
#             print(f"[image] new best model saved: f1={best_f1:.4f}")

#         torch.save(
#             {
#                 "epoch": epoch,
#                 "batch": len(train_loader),
#                 "model_state": model.state_dict(),
#                 "optimizer_state": optimizer.state_dict(),
#                 "best_f1": best_f1,
#             },
#             checkpoint_path,
#         )
#         progress_path.write_text(
#             json.dumps(
#                 {
#                     "stage": "epoch_complete",
#                     "epoch": epoch,
#                     "best_f1": best_f1,
#                     "latest_metrics": epoch_metrics,
#                     "weights_path": str(weights_path),
#                     "checkpoint_path": str(checkpoint_path),
#                 },
#                 indent=2,
#             ),
#             encoding="utf-8",
#         )

#     metrics_payload = {
#         "train_samples": len(train_samples),
#         "eval_samples": len(eval_samples),
#         "invalid_files": invalid_files,
#         "best_f1": best_f1,
#         "metrics_history": metrics_history,
#         "weights_path": str(weights_path),
#         "checkpoint_path": str(checkpoint_path),
#         "initialization": initialization,
#     }
#     (artifact_dir / "metrics.json").write_text(json.dumps(metrics_payload, indent=2), encoding="utf-8")
#     (artifact_dir / "label_map.json").write_text(
#         json.dumps({"REAL": 0, "FAKE": 1}, indent=2),
#         encoding="utf-8",
#     )
#     progress_path.write_text(
#         json.dumps(
#             {
#                 "stage": "complete",
#                 "best_f1": best_f1,
#                 "weights_path": str(weights_path),
#                 "metrics_path": str(artifact_dir / "metrics.json"),
#             },
#             indent=2,
#         ),
#         encoding="utf-8",
#     )
#     print("[image] training complete, metrics saved.")
#     print(json.dumps(metrics_payload, indent=2))


# if __name__ == "__main__":
#     train_image_model()
import json
import os
from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from sklearn.metrics import accuracy_score, f1_score, precision_score, recall_score
from sklearn.model_selection import train_test_split
from torch.utils.data import DataLoader, Dataset
from torchvision import models, transforms

from app.config.settings import settings


IMAGE_EXTENSIONS = {".png", ".jpg", ".jpeg", ".webp"}


class DeepfakeImageDataset(Dataset):
    def __init__(self, samples, transform):
        self.samples = samples
        self.transform = transform

    def __len__(self):
        return len(self.samples)

    def __getitem__(self, index):
        image_path, label = self.samples[index]
        image = Image.open(image_path).convert("RGB")
        return self.transform(image), label


def _is_valid_image(image_path):
    try:
        with Image.open(image_path) as image:
            image.verify()
        return True
    except Exception:
        return False


def _load_samples():
    dataset_dir = Path(settings.IMAGE_DATASET_DIR)

    real_dir = dataset_dir / "real"
    fake_dir = dataset_dir / "fake"

    samples = []
    invalid_files = []

    for image_path in real_dir.rglob("*"):
        if image_path.suffix.lower() in IMAGE_EXTENSIONS:
            if _is_valid_image(image_path):
                samples.append((image_path, 0))
            else:
                invalid_files.append(str(image_path))

    for image_path in fake_dir.rglob("*"):
        if image_path.suffix.lower() in IMAGE_EXTENSIONS:
            if _is_valid_image(image_path):
                samples.append((image_path, 1))
            else:
                invalid_files.append(str(image_path))

    # 🔥 SPEED BOOST: limit dataset
    if len(samples) > 8000:
        import random
        samples = random.sample(samples, 8000)

    return samples, invalid_files


# 🔥 OPTIMIZED MODEL (MobileNet)
def _build_model():
    model = models.mobilenet_v2(weights=models.MobileNet_V2_Weights.IMAGENET1K_V1)

    num_features = model.classifier[1].in_features
    model.classifier = nn.Sequential(
        nn.Dropout(0.2),
        nn.Linear(num_features, 2)
    )

    return model


def train_image_model():
    cpu_count = max(1, os.cpu_count() or 1)

    torch.set_num_threads(cpu_count)
    if hasattr(torch, "set_num_interop_threads"):
        torch.set_num_interop_threads(max(1, cpu_count // 2))

    samples, invalid_files = _load_samples()

    train_samples, eval_samples = train_test_split(
        samples,
        test_size=0.2,
        random_state=42,
        stratify=[label for _, label in samples],
    )

    # 🔥 Reduced image size
    IMAGE_SIZE = 128

    train_transform = transforms.Compose([
        transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
        transforms.RandomHorizontalFlip(),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406],
                             [0.229, 0.224, 0.225]),
    ])

    eval_transform = transforms.Compose([
        transforms.Resize((IMAGE_SIZE, IMAGE_SIZE)),
        transforms.ToTensor(),
        transforms.Normalize([0.485, 0.456, 0.406],
                             [0.229, 0.224, 0.225]),
    ])

    # 🔥 Better workers
    worker_count = min(4, cpu_count // 2)

    train_loader = DataLoader(
        DeepfakeImageDataset(train_samples, train_transform),
        batch_size=32,
        shuffle=True,
        num_workers=worker_count,
    )

    eval_loader = DataLoader(
        DeepfakeImageDataset(eval_samples, eval_transform),
        batch_size=32,
        num_workers=worker_count,
    )

    model = _build_model()

    artifact_dir = Path(settings.TRAINING_DIR) / "image"
    artifact_dir.mkdir(parents=True, exist_ok=True)

    weights_path = Path(settings.DEEPFAKE_MODEL_DIR) / "deepfake_model.pth"
    weights_path.parent.mkdir(parents=True, exist_ok=True)

    checkpoint_path = artifact_dir / "last_checkpoint.pt"

    optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)
    criterion = nn.CrossEntropyLoss()

    start_epoch = 0
    best_f1 = 0.0

    # ✅ Resume checkpoint
    if checkpoint_path.exists():
        checkpoint = torch.load(checkpoint_path, map_location="cpu")
        model.load_state_dict(checkpoint["model_state"])
        optimizer.load_state_dict(checkpoint["optimizer_state"])
        start_epoch = checkpoint["epoch"] + 1
        best_f1 = float(checkpoint.get("best_f1", 0.0))

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    model.to(device)

    total_epochs = start_epoch + 3  # 🔥 reduced

    print(f"[image] samples: {len(samples)}")
    print(f"[image] train: {len(train_samples)} | eval: {len(eval_samples)}")
    print(f"[image] workers: {worker_count}")
    print(f"[image] device: {device}")
    print(f"[image] resume epoch: {start_epoch}")

    for epoch in range(start_epoch, total_epochs):
        print(f"\n[image] Epoch {epoch+1}/{total_epochs}")

        model.train()
        running_loss = 0

        for i, (images, labels) in enumerate(train_loader):
            images, labels = images.to(device), labels.to(device)

            optimizer.zero_grad()
            outputs = model(images)
            loss = criterion(outputs, labels)
            loss.backward()
            optimizer.step()

            running_loss += loss.item()

            if i % 50 == 0:
                print(f"Batch {i} Loss: {loss.item():.4f}")

        # 🔥 Evaluation
        model.eval()
        preds, refs = [], []

        with torch.no_grad():
            for images, labels in eval_loader:
                images = images.to(device)
                outputs = model(images)
                pred = torch.argmax(outputs, dim=1).cpu().tolist()

                preds.extend(pred)
                refs.extend(labels.tolist())

        acc = accuracy_score(refs, preds)
        f1 = f1_score(refs, preds)
        prec = precision_score(refs, preds)
        rec = recall_score(refs, preds)

        print(f"[image] Accuracy: {acc:.4f} F1: {f1:.4f}")

        # ✅ Save best model
        if f1 > best_f1:
            best_f1 = f1
            torch.save(model.state_dict(), weights_path)
            print("✅ Best model saved")

        # ✅ Save checkpoint
        torch.save({
            "epoch": epoch,
            "model_state": model.state_dict(),
            "optimizer_state": optimizer.state_dict(),
            "best_f1": best_f1,
        }, checkpoint_path)

    print("\n✅ Training Complete")
    print(f"Best F1: {best_f1:.4f}")


if __name__ == "__main__":
    train_image_model()
