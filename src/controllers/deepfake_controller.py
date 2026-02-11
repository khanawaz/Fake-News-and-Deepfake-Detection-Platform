
import os
from flask import Blueprint, render_template, request, jsonify
from werkzeug.utils import secure_filename
from src.config import Config

deepfake_bp = Blueprint('deepfake', __name__)

ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg', 'webp', 'bmp'}

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

@deepfake_bp.route('/deepfake')
def deepfake_page():
    return render_template('deepfake.html')

@deepfake_bp.route('/deepfake/predict', methods=['POST'])
def predict_deepfake():
    if 'image' not in request.files:
        return jsonify({'error': 'No image file provided.'}), 400
    
    file = request.files['image']
    
    if file.filename == '':
        return jsonify({'error': 'No file selected.'}), 400
    
    if not allowed_file(file.filename):
        return jsonify({'error': f'Invalid file type. Allowed: {", ".join(ALLOWED_EXTENSIONS)}'}), 400

    try:
        # Ensure upload directory exists
        os.makedirs(Config.UPLOAD_DIR, exist_ok=True)
        
        # Save the file securely
        filename = secure_filename(file.filename)
        filepath = os.path.join(Config.UPLOAD_DIR, filename)
        file.save(filepath)

        # Lazy import to avoid loading model at blueprint registration time
        from src.models.deepfake_predictor import deepfake_predictor
        result = deepfake_predictor.predict(filepath)

        # Clean up uploaded file after prediction
        try:
            os.remove(filepath)
        except OSError:
            pass

        return jsonify(result)
    except Exception as e:
        return jsonify({'error': f'Processing failed: {str(e)}'}), 500
