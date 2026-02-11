
from flask import Flask
from src.config import Config
from src.controllers.main_controller import main_bp
from src.controllers.deepfake_controller import deepfake_bp
import os

def create_app():
    app = Flask(__name__, 
                template_folder='src/templates',
                static_folder='src/static')
    
    app.config.from_object(Config)
    
    # Ensure upload directory exists
    os.makedirs(Config.UPLOAD_DIR, exist_ok=True)
    
    # Register Blueprints
    app.register_blueprint(main_bp)
    app.register_blueprint(deepfake_bp)
    
    return app

if __name__ == '__main__':
    app = create_app()
    print(f"🚀 Server starting on http://localhost:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
