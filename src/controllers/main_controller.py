
from flask import Blueprint, render_template, request, jsonify
from src.models.predictor import predictor
from src.services.train_service import TrainingService
from src.services.data_service import DataService
import threading

main_bp = Blueprint('main', __name__)

@main_bp.route('/')
def index():
    return render_template('index.html')

@main_bp.route('/predict', methods=['POST'])
def predict():
    data = request.json
    text = data.get('text', '')
    
    if not text:
        return jsonify({'error': 'No text provided'}), 400
    
    result = predictor.predict(text)
    return jsonify(result)

@main_bp.route('/train', methods=['POST'])
def train():
    # Run training in a separate thread to avoid blocking
    def run_training():
        try:
            print("Starting training process...")
            # Optional: Add data preprocessing step here if needed
            # DataService.load_and_preprocess() 
            TrainingService.train_model()
            # Reload the model after training
            predictor._load_model()
            print("Training and reloading complete.")
        except Exception as e:
            print(f"Training failed: {e}")

    thread = threading.Thread(target=run_training)
    thread.start()
    
    return jsonify({'message': 'Training started in background. Check console for progress.'})

@main_bp.route('/preprocess', methods=['POST'])
def preprocess():
    try:
        DataService.load_and_preprocess()
        return jsonify({'message': 'Data preprocessing complete.'})
    except Exception as e:
        return jsonify({'error': str(e)}), 500
