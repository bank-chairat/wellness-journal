import os
from datetime import datetime
from dotenv import load_dotenv
from collections import Counter
# from utils import extract_after_number --> this is an issue
from flask import Blueprint, request, jsonify
from models import db, JournalEntries
from groq import Groq

load_dotenv()
# AI client: uses Groq when GROQ_API_KEY is set.
# Demo mode (DEMO_AI=1 in .env, or no key): canned answers picked from keywords,
# so the app can be shown without a key. Not real AI output. See demo_ai.py.
from demo_ai import make_client
client = make_client()
print('Model:', client)

journal_bp = Blueprint('journal', __name__)

# helper functions
def extract_after_number(line, number):
    prefix = f"{number}."
    if line.strip().startswith(prefix):
        return line.split(prefix, 1)[1].strip()
    return line.strip()

@journal_bp.route('/analyze', methods=['POST'])
def analyze_journal():
    data = request.get_json()
    print("Received data:", data)

    original_text = data.get('original_text', '').strip()
    user_id = data.get('user_id', '').strip()

    if not original_text:
        return jsonify({"error": "No text provided"}), 400
    
    # If the entry is short, use it directly as the summary, otherwise, use from the model
    k = 15
    word_count = len(original_text.split())
    summary_text = original_text.strip() if word_count <= k else None

    # implement LLM 
    prompt = f"""
            Please analyze the following journal entry and provide the following information:
            1. The main emotion(s) the user is feeling based on the text (e.g., happy, sad, anxious, angry) and only stating the emotion with nothing else in a result.
            2. Identify potential causes or events that triggered these emotions and only stating the causes (as 1-2 words) with nothing else in a result.
            3. Summarize the journal entry in a concise way (1-2 sentences) and use I instead of the user.
            {original_text}
            """
    
    chat_completion = client.chat.completions.create(
        messages=[
            {
                "role": "user",
                "content": prompt,
            }
        ],
        model="llama-3.3-70b-versatile",
    )
    
    analysis_result = chat_completion.choices[0].message.content
    print("Type of client.chat.completions:", type(client.chat.completions))
    print(chat_completion.choices[0].message.content)

    # Extract result. Try replace if if it doesn't work well (must adjust according to LLM result)
    try:
        lines = analysis_result.strip().split("\n")
        emotion_label = extract_after_number(lines[0], 1)     
        emotion_causes = extract_after_number(lines[1], 2)
        if not summary_text:
            summary_text = extract_after_number(lines[2], 3)
    except Exception as e:
        return jsonify({"error": f"Failed to parse LLM response: {str(e)}"}), 500

    # Try save to db
    try:
        new_entry = JournalEntries(
                user_id=user_id,
                original_text=original_text,
                summary_text=summary_text,
                emotion_label=emotion_label,
                emotion_causes=emotion_causes,
                starred=False  # Default to not starred
            )
        db.session.add(new_entry)
        db.session.commit()
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": f"DB commit failed: {str(e)}"}), 500

    return jsonify({
        "message": "Journal entry analyzed successfully",
        "original_text": original_text,
        "created_at": datetime.utcnow().isoformat(),
        "emotion_label": emotion_label,
        "emotion_causes": emotion_causes,
        "summary_text": summary_text
    })

@journal_bp.route('/archive', methods=['GET'])
def get_journals():
    # query user_id from URL
    user_id = request.args.get('user_id', '').strip()
    if not user_id:
        return jsonify({"error": "No user_id provided"}), 400
    
    archive = JournalEntries.query.filter_by(user_id=user_id).order_by(JournalEntries.created_at.desc()).all()

    # prevent duplicate data --> emotion results from same (text, summary) go into the same grop (?)
    journal_data = {}
    for journal in archive:
        if (journal.original_text, journal.summary_text) not in journal_data:
            journal_data[(journal.original_text, journal.summary_text)] = {
                "id": journal.id, 
                "original_text": journal.original_text,
                "summary_text": journal.summary_text,
                "emotion_label": journal.emotion_label,
                "emotion_causes": journal.emotion_causes, 
                "created_at": journal.created_at.isoformat(), 
                "starred": journal.starred
            }  
        # *****
        # journal_data[(journal.original_text, journal.summary_text)]["emotion_label"].append(journal.emotion_label)
    
    journal_data = list(journal_data.values())
    return jsonify(journal_data)

@journal_bp.route('/frequency_cause/<int:n>', methods=['GET'])
def get_frequency_cause(n):  
    user_id = request.args.get('user_id', '').strip()
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        # get all entires, add to list, count it, and get the top n 
        results = JournalEntries.query.filter_by(user_id=user_id).all()
        causes = [entry.emotion_causes for entry in results if entry.emotion_causes]
        causes_counts = Counter(causes)
        top_causes = causes_counts.most_common(n)
        frequency_data = [{"cause": cause, "count": count} for cause, count in top_causes]

    except Exception as e:
        print(f"Error fetching frequency of causes: {e}")
        return jsonify({"error": "An error occurred while fetching frequency of causes"}), 500
    
    return jsonify(frequency_data)

@journal_bp.route('/starred/<string:id>', methods=['PATCH'])
def toggle_starred(id):
    user_id = request.args.get('user_id', '').strip()
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    # get a specific journal
    journal = JournalEntries.query.filter_by(id=id, user_id=user_id).first()
    if not journal:
        return jsonify({"error": "Journal not found for this user"}), 404

    try:
        # Toggle the starred status
        journal.starred = not journal.starred
        db.session.commit()

        return jsonify({
            "id": journal.id,
            "starred": journal.starred,
            "message": "Journal starred status updated successfully"
        }), 200
    except Exception as e:
        print(f"Error updating starred status: {e}")
        return jsonify({"error": "An error occurred while updating starred status"}), 500

@journal_bp.route('/delete/<string:id>', methods=['DELETE'])
def delete_journal(id):
    user_id = request.args.get('user_id', '').strip()
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    journal = JournalEntries.query.filter_by(id=id, user_id=user_id).first()
    if not journal:
        return jsonify({"error": "Journal not found or doesn't belong to the user"}), 404

    try:
        print(f"Deleting journal with ID {id} for user {user_id}: {journal}")
        db.session.delete(journal)
        db.session.commit()  
        print(f"Journal with ID {id} deleted successfully") 

        return jsonify({"message": "Journal deleted successfully"}), 200
    except Exception as e:
        print(f"Error deleting the journal: {e}")
        return jsonify({"error": "An error occurred while deleting the journal"}), 500




# d8ea73a6-f291-4f95-bc6e-dc0f3eac5b5d
# emoji-emotion quick add. i dont need this now.
# @app.route('/saveEmotion', methods=['POST'])
# def save_emoji_emotion():
#     try:
#         data = request.get_json()
#         emoji = data.get('text', '').strip()
#         emotion = data.get('emotion', '').strip()
#         date = data.get('date', '').strip()
#         user_id = data.get('user_id') 

#         if not emoji or not emotion or not date or not user_id:
#             return jsonify({"error": "Invalid input, missing required fields"}), 400

#         emotion_result = EmotionResult(
#             original_text=emoji,
#             summary_text=emoji,  
#             emotion_label=emotion,
#             extracted_nouns="No potential causes available",
#             user_id=user_id, 
#         )

#         db.session.add(emotion_result)
#         db.session.commit()

#         return jsonify({
#             "message": "Emoji emotion saved successfully",
#             "emoji": emoji,
#             "emotion": emotion,
#             "date": date,
#             "user_id": user_id
#         })

#     except Exception as e:
#         print(f"Error saving emoji emotion: {e}")
#         return jsonify({"error": "An error occurred while saving emoji emotion"}), 500
