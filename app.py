from flask import Flask, request, jsonify
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
from datetime import datetime, timedelta
import bcrypt
import jwt
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)
CORS(app)

# MongoDB connection
try:
    client = MongoClient(
        'mongodb://localhost:27017/',
        serverSelectionTimeoutMS=5000,
        connectTimeoutMS=5000,
        socketTimeoutMS=5000,
        maxPoolSize=50,
        retryWrites=True
    )
    # Send a ping to confirm a successful connection
    client.admin.command('ping')
    db = client['bistro_cafe']
    users_collection = db['users']
    print("Successfully connected to MongoDB.")
except Exception as e:
    print(f"Could not connect to MongoDB: {e}")
    db = None
    users_collection = None
    # Attempt to create the database and collection if they don't exist
    try:
        client = MongoClient('mongodb://localhost:27017/')
        db = client['bistro_cafe']
        users_collection = db.create_collection('users')
        print("Created database and collection.")
    except Exception as create_err:
        print(f"Error creating database/collection: {create_err}")
        db = None
        users_collection = None

# JWT configuration
JWT_SECRET_KEY = os.getenv('JWT_SECRET_KEY', 'your-secret-key')
JWT_EXPIRATION_HOURS = 24

def generate_token(user_id):
    expiration = datetime.utcnow() + timedelta(hours=JWT_EXPIRATION_HOURS)
    return jwt.encode(
        {'user_id': str(user_id), 'exp': expiration},
        JWT_SECRET_KEY,
        algorithm='HS256'
    )

@app.route('/api/signup', methods=['POST'])
def signup():
    if not users_collection:
        return jsonify({'error': 'Database connection is not available. Please ensure MongoDB is installed and running.'}), 503
    try:
        data = request.get_json()
        
        # Check if user already exists
        if users_collection.find_one({'email': data['email']}):
            return jsonify({'error': 'Email already registered'}), 400
        
        # Hash the password
        hashed_password = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
        
        # Create user document
        user = {
            'name': data['name'],
            'email': data['email'],
            'password': hashed_password,
            'phone': data['phone'],
            'created_at': datetime.utcnow()
        }
        
        # Insert user into database
        result = users_collection.insert_one(user)
        
        # Generate token
        token = generate_token(result.inserted_id)
        
        return jsonify({
            'token': token,
            'user': {
                'id': str(result.inserted_id),
                'name': user['name'],
                'email': user['email']
            }
        }), 201
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/login', methods=['POST'])
def login():
    if not users_collection:
        return jsonify({'error': 'Database connection is not available. Please ensure MongoDB is installed and running.'}), 503
    try:
        data = request.get_json()
        
        # Find user by email
        user = users_collection.find_one({'email': data['email']})
        if not user:
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Check password
        if not bcrypt.checkpw(data['password'].encode('utf-8'), user['password']):
            return jsonify({'error': 'Invalid email or password'}), 401
        
        # Generate token
        token = generate_token(user['_id'])
        
        return jsonify({
            'token': token,
            'user': {
                'id': str(user['_id']),
                'name': user['name'],
                'email': user['email']
            }
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)