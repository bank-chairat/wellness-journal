import os
from dotenv import load_dotenv
load_dotenv()
from flask import Flask, request, jsonify
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from collections import Counter
from groq import Groq

# Initialize Flask app
app = Flask(__name__)
CORS(app)

#New model
client = Groq(
    api_key=os.environ["GROQ_API_KEY"]
)

# Database -- supabase
app.config['SQLALCHEMY_DATABASE_URI'] = os.environ["DATABASE_URL"]
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

# Initialize SQLAlchemy
db = SQLAlchemy(app)


class EmotionResult(db.Model):
    __tablename__ = 'emotion_results'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(255), nullable=False)  # Add user_id column to link emotion results with users
    original_text = db.Column(db.Text, nullable=False)
    summary_text = db.Column(db.Text, nullable=True)
    emotion_label = db.Column(db.String(100), nullable=False)
    extracted_nouns = db.Column(db.Text, nullable=True)  
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    starred = db.Column(db.Boolean, default=False)

    def __init__(self, user_id, original_text, summary_text, emotion_label, extracted_nouns, starred=False):
        self.user_id = user_id
        self.original_text = original_text
        self.summary_text = summary_text
        self.emotion_label = emotion_label
        self.extracted_nouns = extracted_nouns  
        self.starred = starred

    def __repr__(self):
        return f"<EmotionResult(id={self.id}, user_id={self.user_id}, original_text={self.original_text}, emotion_label={self.emotion_label}, starred={self.starred})>"

#Helper function
def extract_after_number(line, number):
    prefix = f"{number}."
    if line.strip().startswith(prefix):
        return line.split(prefix, 1)[1].strip()
    return line.strip()

@app.route('/analyze', methods=['POST'])
def analyze_journal():
    data = request.get_json()
    journal_entry = data.get('journal_entry', '').strip()
    user_id = data.get('user_id', '').strip()

    if not journal_entry:
        return jsonify({"error": "No text provided"}), 400
    
    # Threshold short entry
    k = 15
    word_count = len(journal_entry.split())

    # If the entry is short, use it directly as the summary
    if word_count <= k:
        summary_text = journal_entry.strip()
    else:
        summary_text = None  # Otherwise, use from the model
    
    prompt = f"""
            Please analyze the following journal entry and provide the following information:
            1. The main emotion(s) the user is feeling based on the text (e.g., happy, sad, anxious, angry) and only stating the emotion with nothing else in a result.
            2. Identify potential causes or events that triggered these emotions and only stating the causes (as 1-2 words) with nothing else in a result.
            3. Summarize the journal entry in a concise way (1-2 sentences) and use I instead of the user.
            {journal_entry}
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

    #try replace if it doesn't work well
    try:
        lines = analysis_result.strip().split("\n")

        emotion_label = extract_after_number(lines[0], 1)
        extracted_nouns = extract_after_number(lines[1], 2)

        if not summary_text:
            summary_text = extract_after_number(lines[2], 3)

        emotion_result = EmotionResult(
                user_id=user_id,
                original_text=journal_entry,
                summary_text=summary_text,
                emotion_label=emotion_label,
                extracted_nouns=extracted_nouns,
                starred=False  # Default to not starred
            )
        
        db.session.add(emotion_result)
        db.session.commit()

        return jsonify({
            "message": "Journal entry analyzed successfully",
            "emotion_label": emotion_label,
            "extracted_nouns": extracted_nouns,
            "summary_text": summary_text
        })

    except Exception as e:
        print(f"Error processing the request: {e}")
        return jsonify({"error": "An error occurred while processing the request"}), 500

@app.route('/saveEmotion', methods=['POST'])
def save_emoji_emotion():
    try:
        data = request.get_json()
        emoji = data.get('text', '').strip()
        emotion = data.get('emotion', '').strip()
        date = data.get('date', '').strip()
        user_id = data.get('user_id') 

        if not emoji or not emotion or not date or not user_id:
            return jsonify({"error": "Invalid input, missing required fields"}), 400

        emotion_result = EmotionResult(
            original_text=emoji,
            summary_text=emoji,  
            emotion_label=emotion,
            extracted_nouns="No potential causes available",
            user_id=user_id, 
        )

        db.session.add(emotion_result)
        db.session.commit()

        return jsonify({
            "message": "Emoji emotion saved successfully",
            "emoji": emoji,
            "emotion": emotion,
            "date": date,
            "user_id": user_id
        })

    except Exception as e:
        print(f"Error saving emoji emotion: {e}")
        return jsonify({"error": "An error occurred while saving emoji emotion"}), 500

@app.route('/get_results', methods=['GET'])
def get_results():
    user_id = request.args.get('user_id', '').strip()

    if not user_id:
        return jsonify({"error": "No user_id provided"}), 400
    
    results = EmotionResult.query.filter_by(user_id=user_id).order_by(EmotionResult.created_at.desc()).all()

    journal_data = {}
    for result in results:
        if (result.original_text, result.summary_text) not in journal_data:
            journal_data[(result.original_text, result.summary_text)] = {
                "id": result.id, 
                "original_text": result.original_text,
                "summary_text": result.summary_text,
                "extracted_nouns": result.extracted_nouns, 
                "created_at": result.created_at.isoformat(), 
                "emotions": [],
                "starred": result.starred
            }
        
        journal_data[(result.original_text, result.summary_text)]["emotions"].append(result.emotion_label)
    
    result_data = list(journal_data.values())
    return jsonify(result_data)

@app.route('/get_frequency_cause/<int:n>', methods=['GET'])

#Old function
def get_frequency_cause(n):
    user_id = request.args.get('user_id')  # Get user_id from query parameters

    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    try:
        # Fetch all extracted_nouns from the EmotionResult table (with user_id)
        results = EmotionResult.query.filter_by(user_id=user_id).all()

        # Create a list to store all the extracted nouns
        all_nouns = []

        # Loop through all the results and extract the nouns
        for result in results:
            if result.extracted_nouns:  # Only process if there are extracted nouns
                nouns = result.extracted_nouns.split(', ')  # Split by comma and space
                all_nouns.extend(nouns)  # Add them to the list

        # Count the frequency of each noun
        noun_counts = Counter(all_nouns)

        # Get the top n most common nouns
        top_nouns = noun_counts.most_common(n)

        # Format the results for the response
        frequency_data = [{"noun": noun, "frequency": count} for noun, count in top_nouns]

        return jsonify(frequency_data)

    except Exception as e:
        print(f"Error fetching frequency of causes: {e}")
        return jsonify({"error": "An error occurred while fetching frequency of causes"}), 500
@app.route('/toggle_starred/<int:id>', methods=['PATCH'])

def toggle_starred(id):
    user_id = request.args.get('user_id')  # Retrieve the user_id from query parameters
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    journal = EmotionResult.query.filter_by(id=id, user_id=user_id).first()

    if not journal:
        return jsonify({"error": "Journal not found for this user"}), 404

    try:
        # Toggle the starred status
        journal.starred = not journal.starred

        # Commit the change to the database
        db.session.commit()

        return jsonify({
            "id": journal.id,
            "starred": journal.starred,
            "message": "Journal starred status updated successfully"
        }), 200

    except Exception as e:
        print(f"Error updating starred status: {e}")
        return jsonify({"error": "An error occurred while updating starred status"}), 500

@app.route('/delete_result/<int:id>', methods=['DELETE'])
def delete_result(id):
    user_id = request.args.get('user_id')  # Get the user_id from the request
    
    if not user_id:
        return jsonify({"error": "User ID is required"}), 400

    journal = EmotionResult.query.filter_by(id=id, user_id=user_id).first()

    if not journal:
        return jsonify({"error": "Journal not found or doesn't belong to the user"}), 404

    try:
        # Log before deletion
        print(f"Deleting journal with ID {id} for user {user_id}: {journal}")
        
        # Delete the journal from the database
        db.session.delete(journal)
        db.session.commit()  # Commit changes to the database
        
        print(f"Journal with ID {id} deleted successfully")  # Log successful deletion
        return jsonify({"message": "Journal deleted successfully"}), 200
    except Exception as e:
        print(f"Error deleting the journal: {e}")
        return jsonify({"error": "An error occurred while deleting the journal"}), 500

from sqlalchemy.dialects.postgresql import UUID
import uuid

class ChatHistory(db.Model):
    __tablename__ = 'chat_history'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(UUID(as_uuid=True), nullable=False)  # UUID column type
    doctor_id = db.Column(UUID(as_uuid=True), nullable=False) 
    sender = db.Column(db.String(50), nullable=False)
    text = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def __init__(self, user_id, doctor_id, sender, text):
        self.user_id = user_id
        self.doctor_id = doctor_id
        self.sender = sender
        self.text = text

    def __repr__(self):
        return f"<ChatHistory(user_id={self.user_id}, doctor_id={self.doctor_id}, sender={self.sender}, text={self.text})>"

#without db = SQLAlchemy(app), POST will be constructed differently
@app.route('/chat', methods=['POST'])
def chat_with_ai():
    data = request.get_json()
    user_id = data.get('user_id')
    doctor_id = data.get('doctor_id')
    message = data.get('message')
    journals = data.get('journals')

    if not user_id or not doctor_id or not message:
        return jsonify({"error": "User ID, doctor ID, and message are required"}), 400

    user_id_uuid = uuid.UUID(user_id)

    # Combine journal context
    journal_context = " ".join([entry.get('summary_text', '') for entry in journals])

    # Prompt engineering
    prompt = f"""
    You are acting as a digital twin of the user, based on their journaling habits and emotional expressions.

    Here are summarized recent journal entries:
    {journal_context}

    The doctor sent this message:
    "{message}"

    Based on this, respond how the user would likely think, feel, or respond. Also include emotional context or possible mental health concerns if relevant. Be empathetic and helpful.

    Use short but insightful responses. This is a simulated conversation to assist the doctor in understanding the user's mental state.
    """

    try:
        # Call AI (Groq or OpenAI)
        chat_completion = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model="llama3-70b-8192"
        )
        ai_response = chat_completion.choices[0].message.content

        doctor_message = ChatHistory(user_id=user_id_uuid, doctor_id=uuid.UUID(doctor_id), sender="doctor", text=message)
        ai_message = ChatHistory(user_id=user_id_uuid, doctor_id=uuid.UUID(doctor_id), sender="ai", text=ai_response)

        db.session.add(doctor_message)
        db.session.add(ai_message)
        db.session.commit()


        return jsonify({"response": ai_response})

    except Exception as e:
        print(f"Error generating AI response: {e}")
        return jsonify({"error": "An error occurred while processing the AI response"}), 500

@app.route('/chat_history', methods=['GET'])
def get_chat_history():
    # Get user_id and doctor_id from query parameters
    user_id = request.args.get('user_id')
    doctor_id = request.args.get('doctor_id')

    if not user_id or not doctor_id:
        return jsonify({"error": "User ID and doctor ID are required"}), 400

    try:
        # Query the chat history based on user_id and doctor_id
        chat_history = ChatHistory.query.filter_by(user_id=user_id, doctor_id=doctor_id).order_by(ChatHistory.created_at.asc()).all()

        # If no chat history is found, return a message
        if not chat_history:
            return jsonify({"message": "No chat history found"}), 404

        # Serialize the chat history into a list of dictionaries
        history_data = [
            {
                "id": chat.id,
                "user_id": chat.user_id,
                "doctor_id": chat.doctor_id,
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

@app.route('/chat_history/<uuid:id>', methods=['DELETE'])
def delete_chat_history(id):
    doctor_id = request.args.get('doctor_id')

    if not doctor_id:
        return jsonify({"error": "Doctor ID is required"}), 400

    try:
        chats_to_delete = ChatHistory.query.filter_by(user_id=id).all()

        if not chats_to_delete:
            return jsonify({"error": "No chat entries found for this user"}), 404

        for chat in chats_to_delete:
            db.session.delete(chat)

        db.session.commit()

        return jsonify({"message": "All chat entries deleted successfully"}), 200

    except Exception as e:
        print(f"Error deleting chat history: {e}")
        return jsonify({"error": "An error occurred while deleting chat history"}), 500


if __name__ == '__main__':
    # Run the Flask app on localhost:5002
    app.run(debug=True, port=5001)
