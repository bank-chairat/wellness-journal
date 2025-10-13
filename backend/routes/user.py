import uuid
from flask import Blueprint, request, jsonify
from models import db, Users

user_bp = Blueprint('user', __name__)

@user_bp.route('/test', methods=['GET'])
def test_user_route():
    return {'status': 'User route is working!'}

@user_bp.route('/guest', methods=['POST'])
def create_guest_user():
   data = request.get_json()
   username = data.get('username')
   if not username:
      return jsonify({"error": "Username is required"}), 400

   user_id = uuid.uuid4()

   try:
      new_user= Users(id=user_id, username=username)
      db.session.add(new_user)
      db.session.commit()
   except Exception as e:
      db.session.rollback()
      return jsonify({"error": f"DB commit failed: {str(e)}"}), 500

   return jsonify({
      "message": "Guest user created",
      "user": {
            "id": user_id,
            "username": username
      }
   }), 201

