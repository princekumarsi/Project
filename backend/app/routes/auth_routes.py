from flask import Blueprint, request, jsonify, make_response, current_app
import jwt
from datetime import datetime, timezone, timedelta
from flask_cors import CORS
from .. import bcrypt
from google.oauth2 import id_token
from google.auth.transport import requests
from flask_cors import cross_origin

auth_bp = Blueprint('auth', __name__)

# Enable CORS for this blueprint
CORS(auth_bp, supports_credentials=True)

# ============================
#        REGISTER ADMIN
# ============================
@auth_bp.route('/register-admin', methods=['POST'])
def register_admin():
    data = request.get_json()
    admin_secret = data.get('admin_secret')

    if admin_secret != 'YOUR_ADMIN_SECRET_KEY':  # secure this
        return jsonify({'error': 'Unauthorized'}), 401

    existing_user = current_app.db.users.find_one({'email': data['email']})
    if existing_user:
        return jsonify({'error': 'Email already exists'}), 400

    hashed_pw = bcrypt.generate_password_hash(data['password']).decode('utf-8')

    super_admin_data = {
        'username': data['username'],
        'email': data['email'],
        'password': hashed_pw,
        'organisation_id': 1,
        'role': 'super_admin',
        'permissions': [
            'create_organisations',
            'manage_all_users',
            'view_all_organisations',
            'system_settings',
            'delete_organisations'
        ],
        'is_active': True,
        'created_at': datetime.now(timezone.utc),
        'last_login': None,
        'login_count': 0
    }

    current_app.db.users.insert_one(super_admin_data)

    return jsonify({
        'message': 'Super admin created successfully',
        'user': {
            'email': data['email'],
            'username': data['username'],
            'role': 'super_admin'
        }
    }), 201


# ============================
#        REGISTER USER
# ============================
@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json()

    existing_user = current_app.db.users.find_one({
        '$or': [{'email': data['email']}, {'username': data['username']}]
    })

    if existing_user:
        if existing_user['email'] == data['email']:
            return jsonify({'error': 'Email already exists'}), 400
        else:
            return jsonify({'error': 'Username already taken'}), 400

    hashed_pw = bcrypt.generate_password_hash(data['password']).decode('utf-8')

    current_app.db.users.insert_one({
        'username': data['username'],
        'email': data['email'],
        'password': hashed_pw,
        'organisation_id': 1,
        'createdAt': datetime.now(timezone.utc)
    })

    return jsonify({'message': 'User created successfully'}), 201


# ============================
#           LOGIN
# ============================
@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json()
    db = current_app.db
    user = db.users.find_one({'email': data['email']})

    if not user or not bcrypt.check_password_hash(user['password'], data['password']):
        return jsonify({'error': 'Invalid credentials'}), 401

    organisation_id = user.get('organisation_id', 1)
    is_organization_member = not isinstance(organisation_id, int) or organisation_id > 1

    token = jwt.encode({
        'email': user['email'],
        'role': user.get('role', 'individual'),
        'organisation_id': str(organisation_id),
        'exp': datetime.now(timezone.utc) + timedelta(hours=24)
    }, current_app.config['SECRET_KEY'], algorithm="HS256")

    print("Generated token:", token)

    response = make_response(jsonify({
        'message': 'Login successful',
        'token': token,
        'user': {
            'email': user['email'],
            'username': user['username'],
            'organisation_id': str(organisation_id),
            'is_organization_member': is_organization_member,
            'role': user.get('role', 'individual')
        }
    }))
    
    # ✅ FIXED: Add proper cookie settings (same as Google login)
    response.set_cookie(
        'token',
        token,
        httponly=True,
        secure=False,  # Set to True in production with HTTPS
        samesite='Lax',
        max_age=86400,  # 24 hours
        path='/'
    )

    return response

    


# ============================
#           LOGOUT
# ============================
@auth_bp.route('/logout', methods=['POST'])
def logout():
    response = make_response(jsonify({'message': 'Logged out successfully'}))
    response.delete_cookie('token')
    return response


# ============================
#         TOKEN VALIDATION
# ============================
# ============================
#         TOKEN VALIDATION (ENHANCED)
# ============================
@auth_bp.route('/validate', methods=['POST', 'GET', 'OPTIONS'])
@cross_origin(supports_credentials=True, origins=['http://localhost:3000', 'http://localhost:3001', 'https://resumaze.zsapiens.com'])
def validate_token():
    if request.method == 'OPTIONS':
        response = make_response()
        response.headers.add('Access-Control-Allow-Origin', request.headers.get('Origin', '*'))
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'POST, GET, OPTIONS')
        response.headers.add('Access-Control-Allow-Credentials', 'true')
        return response
    print("🔐 Validation endpoint hit!")
    print("📨 Headers:", dict(request.headers))
    print("🍪 Cookies:", request.cookies)
    
    # Check Authorization header first
    auth_header = request.headers.get('Authorization')
    token = None
    
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.split(' ')[1]
        print("🔑 Using token from Authorization header")
    else:
        # Fallback to cookies
        token = request.cookies.get('token')
        print("🔑 Using token from cookies")
    
    print("🔑 Token found:", bool(token))
    
    if not token:
        return jsonify({'valid': False, 'message': 'Token missing'}), 401

    try:
        data = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=["HS256"])
        print("✅ Token decoded successfully")
        print("📧 Email from token:", data['email'])
        
        user = current_app.db.users.find_one({'email': data['email']})

        if not user:
            return jsonify({'valid': False, 'message': 'User not found'}), 401

        organisation_id = user.get('organisation_id', 1)
        is_organization_member = not isinstance(organisation_id, int) or organisation_id > 1

        return jsonify({
            'valid': True,
            'user': {
                'email': user['email'],
                'username': user['username'],
                'organisation_id': str(organisation_id),
                'is_organization_member': is_organization_member,
                'role': user.get('role', 'individual')
            }
        })
    except jwt.ExpiredSignatureError:
        return jsonify({'valid': False, 'message': 'Token expired'}), 401
    except jwt.InvalidTokenError:
        return jsonify({'valid': False, 'message': 'Invalid token'}), 401
# ============================
#       GOOGLE SIGN-IN
# ============================
@auth_bp.route('/google', methods=['POST', 'OPTIONS'])  # ✅ Add OPTIONS method
@cross_origin(supports_credentials=True, origins=['https://resumaze.zsapiens.com', 'http://localhost:3000', 'http://localhost:3001'])  # ✅ Add CORS decorator
def google_auth():
    # ✅ Handle OPTIONS preflight request
    if request.method == 'OPTIONS':
        response = make_response()
        origin = request.headers.get('Origin', '*')
        response.headers.add('Access-Control-Allow-Origin', origin)
        response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
        response.headers.add('Access-Control-Allow-Methods', 'POST, OPTIONS')
        response.headers.add('Access-Control-Allow-Credentials', 'true')
        return response
    
    try:
        id_token_str = request.json.get('id_token')
        if not id_token_str:
            return jsonify({'error': 'No ID token provided'}), 400

        CLIENT_ID = '617265112177-2f6l38vl5c7t8cmeief28p1ik6ecboj9.apps.googleusercontent.com'
        idinfo = id_token.verify_oauth2_token(id_token_str, requests.Request(), CLIENT_ID)

        email = idinfo['email']
        name = idinfo.get('name', email.split('@')[0])
        db = current_app.db
        existing_user = db.users.find_one({'email': email})

        if existing_user:
            organisation_id = existing_user.get('organisation_id', 1)
            user_role = existing_user.get('role', 'individual')
        else:
            organisation_id = 1
            user_role = 'individual'
            db.users.insert_one({
                'username': name,
                'email': email,
                'organisation_id': organisation_id,
                'role': user_role,
                'createdAt': datetime.now(timezone.utc)
            })

        is_organization_member = not isinstance(organisation_id, int) or organisation_id > 1

        token = jwt.encode({
            'email': email,
            'role': user_role,
            'organisation_id': str(organisation_id),
            'exp': datetime.now(timezone.utc) + timedelta(hours=24)
        }, current_app.config['SECRET_KEY'], algorithm="HS256")

        # ✅ Return token in response body for localStorage
        response_data = {
            'message': 'Login successful',
            'token': token,  # ✅ This is what frontend needs for localStorage
            'user': {
                'email': email,
                'username': name,
                'organisation_id': str(organisation_id),
                'is_organization_member': is_organization_member,
                'role': user_role
            }
        }

        response = make_response(jsonify(response_data))
        
        # ✅ Optional: Still set cookie if you want both
        response.set_cookie(
            'token',
            token,
            httponly=True,
            secure=False,
            samesite='Lax',
            max_age=86400
        )
        
        return response
    except ValueError:
        return jsonify({'error': 'Invalid Google token'}), 401
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@auth_bp.route('/server-info', methods=['GET'])
def server_info():
    return jsonify({
        'server_host': request.host,
        'server_url': request.url_root,
        'client_ip': request.remote_addr,
        'headers': dict(request.headers)
    })
# ============================
#      CORS HANDLER (Allow all)
# ============================
# @auth_bp.after_request
# def apply_cors(response):
#     origin = request.headers.get('Origin')
#     if origin:
#         response.headers['Access-Control-Allow-Origin'] = origin
#     else:
#         response.headers['Access-Control-Allow-Origin'] = '*'
#     response.headers['Access-Control-Allow-Credentials'] = 'true'
#     response.headers['Access-Control-Allow-Headers'] = 'Content-Type,Authorization,X-Requested-With'
#     response.headers['Access-Control-Allow-Methods'] = 'GET,POST,PUT,DELETE,OPTIONS'
#     return response

# Add debug endpoint
@auth_bp.route('/debug', methods=['GET'])
def debug():
    return jsonify({
        'cookies': dict(request.cookies),
        'headers': dict(request.headers),
        'origin': request.headers.get('Origin')
    })