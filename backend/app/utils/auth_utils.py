from functools import wraps
from flask import request, jsonify, current_app
import jwt
import datetime

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        # ✅ Get token from Authorization header (frontend sends token here)
        auth_header = request.headers.get('Authorization')
        token = None
        
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
            print(f"🔑 Token received from Authorization header: {token}")  # Debug line
        else:
            # Fallback to cookies for backward compatibility
            token = request.cookies.get('token')
            print(f"🔑 Token received from cookies: {token}")  # Debug line

        if not token:
            print("❌ No token found")
            return jsonify({'message': 'Token is missing!'}), 401
        
        try:
            data = jwt.decode(token, current_app.config['SECRET_KEY'], algorithms=["HS256"])
            print(f"✅ Token decoded successfully for email: {data['email']}")  # Debug line
            
            current_user = current_app.db.users.find_one({'email': data['email']})
            
            if not current_user:
                print("❌ User not found in database")
                return jsonify({'message': 'User not found!'}), 401
            
            # Add organisation information to current_user
            current_user['organisation_id'] = current_user.get('organisation_id', 1)
            current_user['is_organization_member'] = current_user['organisation_id'] > 1
            
            print(f"✅ User authenticated: {current_user['email']}")  # Debug line
            
        except jwt.ExpiredSignatureError:
            print("❌ Token expired")
            return jsonify({'message': 'Token has expired!'}), 401
        except jwt.InvalidTokenError as e:
            print(f"❌ Invalid token: {e}")
            return jsonify({'message': 'Token is invalid!', 'error': str(e)}), 401
        except Exception as e:
            print(f"❌ Unexpected error: {e}")  # Debug line
            return jsonify({'message': 'Token validation failed!', 'error': str(e)}), 401

        return f(current_user, *args, **kwargs)
    return decorated


def organization_member_required(f):
    """Decorator to restrict access to organization members only"""
    @wraps(f)
    def decorated(current_user, *args, **kwargs):
        # Check if user is an organization member
        if current_user.get('organisation_id', 1) <= 1:
            return jsonify({
                'message': 'Access denied. Organization membership required.',
                'error': 'NOT_ORGANIZATION_MEMBER'
            }), 403
        
        return f(current_user, *args, **kwargs)
    return decorated