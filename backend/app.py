import os
from dotenv import load_dotenv
from flask import Flask
from models import db
from flask_cors import CORS

load_dotenv()
# initialize SQLAlchemy
def create_app():
    app = Flask(__name__)
    CORS(app)

    app.config['SQLALCHEMY_DATABASE_URI'] = os.environ.get('DATABASE_URI')
    app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

    db.init_app(app)

    # Create tables if they don't exist
    with app.app_context():
        db.create_all()    

    # Import and register blueprints
    from routes.chat import chat_bp
    from routes.journal import journal_bp
    from routes.user import user_bp
    app.register_blueprint(chat_bp)
    app.register_blueprint(journal_bp)
    app.register_blueprint(user_bp)

    return app

if __name__ == '__main__':
    app = create_app()
    port = int(os.environ.get('PORT', 5001))  # Get port from environment or use 5001 if not set
    app.run(host='0.0.0.0', port=port, debug=True)
