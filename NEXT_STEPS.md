# Next Steps

## 🔥 Priority 1 — Train the Fake News Model

### Step 1: Preprocess Data
Ensure `Fake.csv` and `True.csv` are in the `data/` folder, then run:
```bash
python -c "from src.services.data_service import DataService; DataService.load_and_preprocess()"
```

### Step 2: Train the BERT Model
```bash
python -c "from src.services.train_service import TrainingService; TrainingService.train_model()"
```
- **Duration**: Several hours on CPU, ~30 min on GPU
- **Output**: Trained model saved to `saved_model/`
- **Metrics**: F1, Precision, Recall, Accuracy printed after each epoch

### Step 3: Verify
```bash
python app.py
# Open http://localhost:5000 and test with a real news article
```

> **Tip**: To do a quick test run, temporarily set `NUM_EPOCHS = 1` and `MAX_LENGTH = 128` in `src/config.py`.

---

## 🖼️ Priority 2 — Deepfake Model Training

The deepfake feature currently uses **untrained EfficientNet-B0 (ImageNet baseline)**. To make it production-ready:

### Step 1: Get a Dataset
Download one of these:
- [140k Real and Fake Faces (Kaggle)](https://www.kaggle.com/datasets/xhlulu/140k-real-and-fake-faces)
- [FaceForensics++ (Academic)](https://github.com/ondyari/FaceForensics)

### Step 2: Build Training Pipeline
A training service for the deepfake model needs to be implemented (similar to `train_service.py` but for images). This includes:
- Image loading and augmentation (flips, rotations, color jitter)
- Fine-tuning EfficientNet-B0 classifier head
- Saving the trained model to `saved_model/deepfake/deepfake_model.pth`

### Step 3: Fine-tune & Evaluate
- Train for 5-10 epochs
- Target: F1 ≥ 0.90 on validation set

---

## 🎨 Priority 3 — UI / UX Enhancements

- [ ] Add a **history panel** to track past analyses
- [ ] Add **dark mode** toggle
- [ ] Show **word-level highlights** for suspicious phrases in fake news
- [ ] Add **batch analysis** — upload a CSV of articles

---

## 🏗️ Priority 4 — Production Readiness

- [ ] Add unit tests (`tests/`)
- [ ] Add Docker support (`Dockerfile`)
- [ ] Replace Flask dev server with **Gunicorn/Waitress**
- [ ] Add **API rate limiting**
- [ ] Add **logging** to file instead of console
- [ ] Environment-based config (dev/staging/prod)

---

## 📊 Priority 5 — Model Improvements

- [ ] Try **RoBERTa** or **DeBERTa** for higher accuracy
- [ ] Add **ensemble** approach (multiple models voting)
- [ ] Implement **explainability** (SHAP / attention visualization)
- [ ] Add **multi-language** support
