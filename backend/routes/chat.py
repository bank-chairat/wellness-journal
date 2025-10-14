import uuid
from flask import Blueprint, request, jsonify
from models import db, Chat

import os
from dotenv import load_dotenv
from groq import Groq

load_dotenv()
# AI client: uses Groq when GROQ_API_KEY is set.
# Demo mode (DEMO_AI=1 in .env, or no key): canned answers picked from keywords,
# so the app can be shown without a key. Not real AI output. See demo_ai.py.
from demo_ai import make_client
client = make_client()
# print('Model:', client)

chat_bp = Blueprint('chat', __name__)

# generating 3 more prompt
@chat_bp.route('/prompts_ai', methods=['POST'])
def prompts_from_ai():
    data = request.get_json()
    user_message = data.get('message', '')
    if not user_message:
        return jsonify({"error": "Message is required"}), 400

    prompt = f"""
    Based on the user's journal message:
    "{user_message}"

    Generate 3 thought-provoking journal prompts that could help the user explore or reflect deeper.
    Respond with just the list of prompts.
    """

    try:
        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama-3.3-70b-versatile",
        )
        results_raw = chat_completion.choices[0].message.content
        print('Raw result:', results_raw)
        results = [line.strip("- ").strip() for line in results_raw.split("\n") if line.strip()]
        cleaned_results = [result.lstrip("0123456789.").strip() for result in results]

        return jsonify({"prompts":  cleaned_results})

    except Exception as e:
        print(f"Error generating prompts: {e}")
        return jsonify({"error": "Failed to generate prompts"}), 500

# need a better prompt here
@chat_bp.route('/chat_ai', methods=['POST'])
def chat_with_ai():
    data = request.get_json()
    user_id = data.get('user_id')
    conversation = data.get('conversation')  # conversation is list of {role, content}
   
    if not user_id  or not conversation:
        return jsonify({"error": "User ID, and conversation are required"}), 400

    # string (id) --> uuid (the one that can be saved in db)
    user_id_uuid = uuid.UUID(user_id)

    try:
        # Call AI (Groq or OpenAI)
        chat_completion = client.chat.completions.create(
            messages=conversation,
            model="llama-3.3-70b-versatile"
        )
        ai_response = chat_completion.choices[0].message.content
            
        # Save user + AI messages to DB
        # Here you could save the last user message and AI response:
        last_user_message = next((m for m in reversed(conversation) if m['role'] == 'user'), None)
        if last_user_message:
            user_message = Chat(user_id=user_id_uuid, sender="user", text=last_user_message['content'])
            db.session.add(user_message)  

        ai_message = Chat(user_id=user_id_uuid, sender="ai", text=ai_response)
        db.session.add(ai_message)
        db.session.commit()

        return jsonify({"response": ai_response})

    except Exception as e:
        print(f"Error generating AI response: {e}")
        return jsonify({"error": "An error occurred while processing the AI response"}), 500

@chat_bp.route('/chat_history_ai', methods=['GET'])
def chat_with_ai_history():
    user_id = request.args.get('user_id', '').strip()
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400
    
    try:
        # Query chat history based on user_id 
        chat_history = Chat.query.filter_by(user_id=user_id, ).order_by(Chat.created_at.asc()).all()
        if not chat_history:
            return jsonify({"message": "No chat history found"}), 404

        # Represent chat history into a list of dictionaries
        history_data = [
            {
                "id": chat.id,
                "user_id": chat.user_id,
                "sender": chat.sender,
                "text": chat.text,
                "created_at": chat.created_at.isoformat(),
            }
            for chat in chat_history
        ]

        return jsonify(history_data)
    except Exception as e:
        print(f"Error retrieving chat history: {e}")
        return jsonify({"error": "An error occurred while retrieving chat history"}), 500

@chat_bp.route('/delete_chat/<uuid:user_id>', methods=['DELETE'])
def delete_chat_history(user_id):
    try:
        chats_to_delete = Chat.query.filter_by(user_id=user_id).all()
        if not chats_to_delete:
            return jsonify({"error": "No chat entries found for this user"}), 404

        for chat in chats_to_delete:
            db.session.delete(chat)

        db.session.commit()

        return jsonify({"message": "All chat entries deleted successfully"}), 200
    except Exception as e:
        print(f"Error deleting chat history: {e}")
        return jsonify({"error": "An error occurred while deleting chat history"}), 500
