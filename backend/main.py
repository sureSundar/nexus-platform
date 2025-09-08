"""
NEXUS Platform - Python FastAPI Backend
Sprint 1: User Registration & Authentication

The Most Extensible System for ANY Domain, ANY Idea, ANY Problem
- Universal user management
- AI-ready architecture
- Domain-agnostic design
- Extensible for any challenge type
"""

from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
import uvicorn
import asyncio
from datetime import datetime, timedelta
import secrets
import hashlib
import base64
import qrcode
from io import BytesIO
import pyotp
import jwt
from config.feature_flags import is_feature_enabled, get_environment_info, IS_DEVELOPMENT
import base64
from email_validator import validate_email, EmailNotValidError
from database.sqlite_db import db as sqlite_db
import aiohttp
import os

# Initialize FastAPI app
app = FastAPI(
    title="NEXUS Platform API",
    description="Navigate, Evaluate, Execute, Unify Ideations Systematically",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc"
)

# CORS middleware for React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()
JWT_SECRET = "nexus-platform-universal-secret-key"  # Use environment variable in production
JWT_ALGORITHM = "HS256"

# Storage - SQLite for development, in-memory for production demo
if IS_DEVELOPMENT and sqlite_db:
    print("🗄️ Using SQLite database for development persistence")
    users_db = {}  # Keep for compatibility, but use SQLite
    sessions_db = {}
    email_verification_tokens = {}
    password_reset_tokens = {}
    failed_attempts = {}
    active_sessions = {}
else:
    print("💾 Using in-memory storage for production demo")
    users_db = {}
    sessions_db = {}
    email_verification_tokens = {}
    password_reset_tokens = {}
    failed_attempts = {}
    active_sessions = {}

# Pydantic Models
class UserRegistration(BaseModel):
    email: EmailStr
    username: str
    password: str
    accept_terms: bool
    
    @validator('username')
    def validate_username(cls, v):
        if len(v) < 3 or len(v) > 30:
            raise ValueError('Username must be 3-30 characters')
        if not v.replace('_', '').replace('-', '').isalnum():
            raise ValueError('Username can only contain letters, numbers, hyphens, and underscores')
        return v
    
    @validator('password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        if not any(c.islower() for c in v):
            raise ValueError('Password must contain at least one lowercase letter')
        if not any(c.isupper() for c in v):
            raise ValueError('Password must contain at least one uppercase letter')
        if not any(c.isdigit() for c in v):
            raise ValueError('Password must contain at least one number')
        if not any(c in '!@#$%^&*()_+-=[]{}|;:,.<>?' for c in v):
            raise ValueError('Password must contain at least one special character')
        return v
    
    @validator('accept_terms')
    def validate_terms(cls, v):
        if not v:
            raise ValueError('Terms of service acceptance is required')
        return v

class UserLogin(BaseModel):
    identifier: str  # email or username
    password: str
    two_factor_code: Optional[str] = None
    remember_me: bool = False

class PasswordReset(BaseModel):
    email: EmailStr

class PasswordResetConfirm(BaseModel):
    token: str
    new_password: str
    
    @validator('new_password')
    def validate_password(cls, v):
        if len(v) < 8:
            raise ValueError('Password must be at least 8 characters')
        return v

class TwoFactorSetup(BaseModel):
    verification_code: str

class User(BaseModel):
    id: str
    email: str
    username: str
    is_email_verified: bool
    created_at: datetime
    profile: dict
    roles: List[str]
    security: dict

class AuthResponse(BaseModel):
    success: bool
    message: str
    user: Optional[User] = None
    token: Optional[str] = None
    requires_two_factor: bool = False

# AI Proxy Models
class ClaudeProxyRequest(BaseModel):
    messages: List[dict]
    max_tokens: int = 1000
    temperature: float = 0.7
    model: str = "claude-3-5-sonnet-20241022"

class OpenAIProxyRequest(BaseModel):
    messages: List[dict]
    max_tokens: int = 1000
    temperature: float = 0.7
    model: str = "gpt-4"

class OllamaProxyRequest(BaseModel):
    messages: List[dict]
    max_tokens: int = 1000
    temperature: float = 0.7
    model: str = "llama3.1:latest"

class AIProxyResponse(BaseModel):
    success: bool
    message: Optional[str] = None
    content: Optional[str] = None
    error: Optional[str] = None
    provider: str

# Utility Functions
def hash_password(password: str) -> str:
    """Hash password using SHA-256 with salt"""
    import hashlib
    salt = secrets.token_hex(16)
    return hashlib.sha256((password + salt).encode()).hexdigest() + ':' + salt

def verify_password(password: str, hashed: str) -> bool:
    """Verify password against hash"""
    try:
        import hashlib
        hash_part, salt = hashed.split(':')
        return hashlib.sha256((password + salt).encode()).hexdigest() == hash_part
    except Exception as e:
        print(f"❌ Password verification error: {e}")
        return False

def generate_token() -> str:
    """Generate secure random token"""
    return secrets.token_urlsafe(32)

def generate_user_id() -> str:
    """Generate unique user ID"""
    return f"user_{int(datetime.now().timestamp())}_{secrets.token_hex(4)}"

def create_jwt_token(user_data: dict, expires_delta: timedelta = None) -> str:
    """Create JWT token"""
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(hours=24)
    
    to_encode = user_data.copy()
    to_encode.update({"exp": expire})
    
    return jwt.encode(to_encode, JWT_SECRET, algorithm=JWT_ALGORITHM)

def verify_jwt_token(token: str) -> dict:
    """Verify JWT token"""
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.JWTError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current authenticated user"""
    token = credentials.credentials
    payload = verify_jwt_token(token)
    user_id = payload.get("user_id")
    
    if user_id not in users_db:
        raise HTTPException(status_code=401, detail="User not found")
    
    return users_db[user_id]

def find_user_by_email(email: str):
    """Find user by email address"""
    if IS_DEVELOPMENT and sqlite_db:
        return sqlite_db.find_user_by_email(email)
    else:
        for user in users_db.values():
            if user["email"].lower() == email.lower():
                return user
        return None

def find_user_by_username(username: str):
    """Find user by username"""
    if IS_DEVELOPMENT and sqlite_db:
        return sqlite_db.find_user_by_username(username)
    else:
        for user in users_db.values():
            if user["username"] == username:
                return user
        return None

def sanitize_user(user: dict) -> dict:
    """Remove sensitive data from user object and handle datetime serialization"""
    safe_user = user.copy()
    
    # Remove sensitive fields
    safe_user.pop("password", None)
    safe_user.pop("email_verification_token", None)
    
    # Remove sensitive security fields
    if "security" in safe_user:
        security = safe_user["security"].copy()
        security.pop("two_factor_secret", None)
        safe_user["security"] = security
    
    # Convert datetime objects to ISO format strings for JSON serialization
    datetime_fields = [
        'created_at', 'updated_at', 'accepted_terms_date', 
        'email_verification_expiry'
    ]
    
    for field in datetime_fields:
        if field in safe_user and safe_user[field] is not None:
            if hasattr(safe_user[field], 'isoformat'):
                safe_user[field] = safe_user[field].isoformat()
    
    # Handle nested datetime fields in security object
    if "security" in safe_user and safe_user["security"]:
        security = safe_user["security"]
        security_datetime_fields = ['last_login', 'lockout_expiry']
        
        for field in security_datetime_fields:
            if field in security and security[field] is not None:
                if hasattr(security[field], 'isoformat'):
                    security[field] = security[field].isoformat()
    
    return safe_user

async def send_verification_email(email: str, token: str):
    """Simulate sending verification email"""
    print(f"📧 Verification email sent to {email}")
    print(f"🔗 Verification link: http://localhost:3001/verify-email?token={token}")
    return True

async def send_password_reset_email(email: str, token: str):
    """Simulate sending password reset email"""
    print(f"📧 Password reset email sent to {email}")
    print(f"🔗 Reset link: http://localhost:3001/reset-password?token={token}")
    return True

# API Endpoints

@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "NEXUS Platform API - Navigate, Evaluate, Execute, Unify Ideations Systematically",
        "version": "1.0.0",
        "full_form": "Navigate, Evaluate, Execute, Unify Ideations Systematically",
        "capabilities": "Universal domain support with systematic execution",
        "documentation": "/api/docs"
    }

@app.post("/api/auth/register", response_model=AuthResponse)
async def register_user(user_data: UserRegistration):
    """
    US-001: User Registration
    Register new user with email verification
    """
    try:
        # Check for existing users
        if find_user_by_email(user_data.email):
            raise HTTPException(status_code=400, detail="Email already registered")
        
        if find_user_by_username(user_data.username):
            raise HTTPException(status_code=400, detail="Username already taken")
        
        # Create user
        user_id = generate_user_id()
        verification_token = generate_token()
        
        # Check if email verification is enabled
        email_verification_enabled = is_feature_enabled('EMAIL_VERIFICATION')
        
        user = {
            "id": user_id,
            "email": user_data.email.lower(),
            "username": user_data.username,
            "password": hash_password(user_data.password),
            "is_email_verified": not email_verification_enabled,  # Auto-verify in development
            "email_verification_token": verification_token if email_verification_enabled else None,
            "email_verification_expiry": datetime.now() + timedelta(hours=24) if email_verification_enabled else None,
            "accepted_terms": user_data.accept_terms,
            "accepted_terms_date": datetime.now(),
            "created_at": datetime.now(),
            "updated_at": datetime.now(),
            "profile": {
                "name": "",
                "bio": "",
                "expertise_areas": [],
                "profile_picture": None,
                "preferences": {
                    "notifications": {
                        "email": True,
                        "in_app": True,
                        "frequency": "immediate"
                    },
                    "privacy": {
                        "profile_visible": True,
                        "allow_contact": True
                    }
                }
            },
            "security": {
                "two_factor_enabled": False,
                "two_factor_secret": None,
                "last_login": None,
                "login_count": 0,
                "account_locked": False,
                "lockout_expiry": None
            },
            "roles": ["user"],
            "permissions": []
        }
        
        # Store user and verification token
        if IS_DEVELOPMENT and sqlite_db:
            sqlite_db.create_user(user)
            if email_verification_enabled:
                sqlite_db.store_email_verification_token(verification_token, user_id)
        else:
            users_db[user_id] = user
            email_verification_tokens[verification_token] = user_id
        
        # Send verification email only if feature is enabled
        if email_verification_enabled:
            await send_verification_email(user_data.email, verification_token)
            message = "Registration successful. Please check your email for verification."
        else:
            message = "Registration successful. You can now log in immediately."
        
        return AuthResponse(
            success=True,
            message=message,
            user=None
        )
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail="Registration failed")

@app.post("/api/auth/verify-email")
async def verify_email(token: str):
    """Verify user email with token"""
    if token not in email_verification_tokens:
        raise HTTPException(status_code=400, detail="Invalid or expired verification token")
    
    user_id = email_verification_tokens[token]
    user = users_db.get(user_id)
    
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    if user["email_verification_expiry"] < datetime.now():
        raise HTTPException(status_code=400, detail="Verification token expired")
    
    # Verify email
    user["is_email_verified"] = True
    user["email_verification_token"] = None
    user["email_verification_expiry"] = None
    user["updated_at"] = datetime.now()
    
    # Clean up token
    del email_verification_tokens[token]
    
    return {"success": True, "message": "Email verified successfully"}

@app.post("/api/auth/login", response_model=AuthResponse)
async def login_user(login_data: UserLogin):
    """
    US-002: User Authentication
    Secure login with optional 2FA
    """
    try:
        # Find user
        user = find_user_by_email(login_data.identifier) or find_user_by_username(login_data.identifier)
        if not user:
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Check email verification only if feature is enabled
        if is_feature_enabled('EMAIL_VERIFICATION') and not user.get("is_email_verified", False):
            raise HTTPException(status_code=401, detail="Please verify your email before logging in")
        
        # Check account lockout
        if user["security"]["account_locked"] and user["security"]["lockout_expiry"] > datetime.now():
            remaining_time = int((user["security"]["lockout_expiry"] - datetime.now()).total_seconds() / 60)
            raise HTTPException(status_code=423, detail=f"Account locked. Try again in {remaining_time} minutes.")
        
        print(f"🔍 Verifying password for user: {user['username']}")
        
        # Verify password
        password_valid = verify_password(login_data.password, user["password"])
        print(f"🔐 Password verification result: {password_valid}")
        
        if not password_valid:
            # Record failed login attempt
            identifier = login_data.identifier
            if identifier not in failed_attempts:
                failed_attempts[identifier] = {"count": 0, "first_attempt": datetime.now()}
            
            failed_attempts[identifier]["count"] += 1
            failed_attempts[identifier]["last_attempt"] = datetime.now()
            
            print(f"❌ Failed login attempt #{failed_attempts[identifier]['count']} for {identifier}")
            
            # Lock account after 5 failed attempts
            if failed_attempts[identifier]["count"] >= 5:
                user["security"]["account_locked"] = True
                user["security"]["lockout_expiry"] = datetime.now() + timedelta(minutes=15)
                print(f"🔒 Account locked for {identifier}")
            
            raise HTTPException(status_code=401, detail="Invalid credentials")
        
        # Check 2FA if enabled
        if user["security"]["two_factor_enabled"]:
            if not login_data.two_factor_code:
                return AuthResponse(
                    success=False,
                    message="Two-factor authentication required",
                    requires_two_factor=True
                )
            
            # Verify 2FA code
            totp = pyotp.TOTP(user["security"]["two_factor_secret"])
            if not totp.verify(login_data.two_factor_code):
                raise HTTPException(status_code=401, detail="Invalid two-factor authentication code")
        
        # Clear failed login attempts
        if login_data.identifier in failed_attempts:
            del failed_attempts[login_data.identifier]
        
        # Update user login info
        user["security"]["last_login"] = datetime.now()
        user["security"]["login_count"] += 1
        user["security"]["account_locked"] = False
        user["security"]["lockout_expiry"] = None
        user["updated_at"] = datetime.now()
        
        # Persist changes to database
        if IS_DEVELOPMENT and sqlite_db:
            sqlite_db.update_user(user["id"], {
                "security": user["security"],
                "updated_at": user["updated_at"]
            })
        
        # Create JWT token
        print(f"🔧 Creating JWT token for user: {user['username']}")
        expires_delta = timedelta(days=30) if login_data.remember_me else timedelta(hours=24)
        token_data = {
            "user_id": user["id"],
            "email": user["email"],
            "username": user["username"],
            "roles": user["roles"]
        }
        print(f"🔧 Token data: {token_data}")
        
        try:
            token = create_jwt_token(token_data, expires_delta)
            print(f"🎫 JWT token created successfully")
        except Exception as e:
            print(f"❌ JWT token creation failed: {e}")
            raise
        
        print(f"🔧 Sanitizing user data...")
        try:
            sanitized_user = sanitize_user(user)
            print(f"🔧 User sanitized successfully")
        except Exception as e:
            print(f"❌ User sanitization failed: {e}")
            raise
        
        print(f"🔧 Creating User object...")
        try:
            user_obj = User(**sanitized_user)
            print(f"🔧 User object created successfully")
        except Exception as e:
            print(f"❌ User object creation failed: {e}")
            raise
        
        print(f"🔧 Creating AuthResponse...")
        try:
            response = AuthResponse(
                success=True,
                message="Login successful",
                user=user_obj,
                token=token
            )
            print(f"✅ Login successful for {user['username']}, remember_me: {login_data.remember_me}")
            print(f"📤 Sending login response for {user['username']}")
            return response
        except Exception as e:
            print(f"❌ AuthResponse creation failed: {e}")
            raise
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"🚨 Login endpoint exception: {type(e).__name__}: {str(e)}")
        import traceback
        print(f"🚨 Full traceback: {traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")

@app.post("/api/auth/setup-2fa")
async def setup_two_factor(current_user: dict = Depends(get_current_user)):
    """Setup Two-Factor Authentication"""
    # Generate secret
    secret = pyotp.random_base32()
    
    # Create TOTP
    totp = pyotp.TOTP(secret)
    
    # Generate QR code
    provisioning_uri = totp.provisioning_uri(
        name=current_user["email"],
        issuer_name="NEXUS Platform"
    )
    
    qr = qrcode.QRCode(version=1, box_size=10, border=5)
    qr.add_data(provisioning_uri)
    qr.make(fit=True)
    
    img = qr.make_image(fill_color="black", back_color="white")
    img_buffer = BytesIO()
    img.save(img_buffer, format='PNG')
    img_buffer.seek(0)
    
    qr_code_base64 = base64.b64encode(img_buffer.getvalue()).decode()
    
    # Store secret temporarily (not yet enabled)
    current_user["security"]["two_factor_secret"] = secret
    
    return {
        "secret": secret,
        "qr_code": f"data:image/png;base64,{qr_code_base64}",
        "manual_entry_key": secret
    }

@app.post("/api/auth/enable-2fa")
async def enable_two_factor(setup_data: TwoFactorSetup, current_user: dict = Depends(get_current_user)):
    """Enable Two-Factor Authentication"""
    if not current_user["security"]["two_factor_secret"]:
        raise HTTPException(status_code=400, detail="Two-factor setup not initiated")
    
    # Verify the code
    totp = pyotp.TOTP(current_user["security"]["two_factor_secret"])
    if not totp.verify(setup_data.verification_code):
        raise HTTPException(status_code=400, detail="Invalid verification code")
    
    # Enable 2FA
    current_user["security"]["two_factor_enabled"] = True
    current_user["updated_at"] = datetime.now()
    
    return {"success": True, "message": "Two-factor authentication enabled successfully"}

@app.post("/api/auth/request-password-reset")
async def request_password_reset(reset_data: PasswordReset):
    """Request password reset"""
    user = find_user_by_email(reset_data.email)
    
    # Always return success to prevent email enumeration
    if user:
        reset_token = generate_token()
        password_reset_tokens[reset_token] = {
            "user_id": user["id"],
            "expires": datetime.now() + timedelta(hours=1)
        }
        
        await send_password_reset_email(reset_data.email, reset_token)
    
    return {"success": True, "message": "If the email exists, a reset link has been sent"}

@app.post("/api/auth/reset-password")
async def reset_password(reset_data: PasswordResetConfirm):
    """Reset password with token"""
    if reset_data.token not in password_reset_tokens:
        raise HTTPException(status_code=400, detail="Invalid or expired reset token")
    
    token_data = password_reset_tokens[reset_data.token]
    if token_data["expires"] < datetime.now():
        raise HTTPException(status_code=400, detail="Reset token expired")
    
    user = users_db.get(token_data["user_id"])
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Update password
    user["password"] = hash_password(reset_data.new_password)
    user["updated_at"] = datetime.now()
    
    # Clean up token
    del password_reset_tokens[reset_data.token]
    
    return {"success": True, "message": "Password reset successfully"}

@app.get("/api/auth/me", response_model=User)
async def get_current_user_info(current_user: dict = Depends(get_current_user)):
    """Get current user information"""
    return User(**sanitize_user(current_user))

@app.get("/api/status")
async def get_status():
    """Get API status and statistics"""
    return {
        "status": "healthy",
        "timestamp": datetime.now().isoformat(),
        "version": "1.0.0",
        "users_registered": len(sqlite_db.get_all_users()) if IS_DEVELOPMENT and sqlite_db else len(users_db),
        "active_sessions": len(active_sessions),
        "environment": get_environment_info()
    }

# AI Proxy Endpoints

@app.post("/api/ai/claude-dev", response_model=AIProxyResponse)
async def claude_proxy_dev(request: ClaudeProxyRequest):
    """
    Claude API Proxy - Development Only (No Auth Required)
    Bypasses CORS limitations for development purposes
    """
    if not IS_DEVELOPMENT:
        raise HTTPException(status_code=404, detail="Development endpoint not available in production")
    
    try:
        claude_api_key = os.getenv("REACT_APP_ANTHROPIC_API_KEY") or os.getenv("ANTHROPIC_API_KEY")
        
        if not claude_api_key:
            return AIProxyResponse(
                success=False,
                error="Claude API key not configured",
                provider="claude"
            )
        
        headers = {
            "x-api-key": claude_api_key,
            "Content-Type": "application/json",
            "anthropic-version": "2023-06-01"
        }
        
        payload = {
            "model": request.model,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
            "messages": request.messages
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                "https://api.anthropic.com/v1/messages",
                headers=headers,
                json=payload,
                timeout=aiohttp.ClientTimeout(total=30)
            ) as response:
                
                if response.status == 200:
                    result = await response.json()
                    content = result.get("content", [])
                    if content and len(content) > 0:
                        message_content = content[0].get("text", "")
                    else:
                        message_content = "No content returned"
                    
                    return AIProxyResponse(
                        success=True,
                        content=message_content,
                        provider="claude"
                    )
                else:
                    error_text = await response.text()
                    return AIProxyResponse(
                        success=False,
                        error=f"Claude API error: {response.status} - {error_text}",
                        provider="claude"
                    )
                    
    except asyncio.TimeoutError:
        return AIProxyResponse(
            success=False,
            error="Request timeout - Claude API is taking too long to respond",
            provider="claude"
        )
    except Exception as e:
        return AIProxyResponse(
            success=False,
            error=f"Claude proxy error: {str(e)}",
            provider="claude"
        )

@app.post("/api/ai/claude", response_model=AIProxyResponse)
async def claude_proxy(request: ClaudeProxyRequest, current_user: dict = Depends(get_current_user)):
    """
    Claude API Proxy - Bypass CORS limitations
    Proxies requests to Claude API from backend to avoid browser CORS issues
    """
    try:
        claude_api_key = os.getenv("REACT_APP_ANTHROPIC_API_KEY") or os.getenv("ANTHROPIC_API_KEY")
        
        if not claude_api_key:
            return AIProxyResponse(
                success=False,
                error="Claude API key not configured",
                provider="claude"
            )
        
        headers = {
            "x-api-key": claude_api_key,
            "Content-Type": "application/json",
            "anthropic-version": "2023-06-01"
        }
        
        payload = {
            "model": request.model,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
            "messages": request.messages
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                "https://api.anthropic.com/v1/messages",
                headers=headers,
                json=payload,
                timeout=aiohttp.ClientTimeout(total=30)
            ) as response:
                
                if response.status == 200:
                    result = await response.json()
                    content = result.get("content", [])
                    if content and len(content) > 0:
                        message_content = content[0].get("text", "")
                    else:
                        message_content = "No content returned"
                    
                    return AIProxyResponse(
                        success=True,
                        content=message_content,
                        provider="claude"
                    )
                else:
                    error_text = await response.text()
                    return AIProxyResponse(
                        success=False,
                        error=f"Claude API error: {response.status} - {error_text}",
                        provider="claude"
                    )
                    
    except asyncio.TimeoutError:
        return AIProxyResponse(
            success=False,
            error="Request timeout - Claude API is taking too long to respond",
            provider="claude"
        )
    except Exception as e:
        return AIProxyResponse(
            success=False,
            error=f"Claude proxy error: {str(e)}",
            provider="claude"
        )

@app.post("/api/ai/openai", response_model=AIProxyResponse)
async def openai_proxy(request: OpenAIProxyRequest, current_user: dict = Depends(get_current_user)):
    """
    OpenAI API Proxy - Alternative proxy for OpenAI requests
    """
    try:
        openai_api_key = os.getenv("REACT_APP_OPENAI_API_KEY") or os.getenv("OPENAI_API_KEY")
        
        if not openai_api_key:
            return AIProxyResponse(
                success=False,
                error="OpenAI API key not configured",
                provider="openai"
            )
        
        headers = {
            "Authorization": f"Bearer {openai_api_key}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "model": request.model,
            "max_tokens": request.max_tokens,
            "temperature": request.temperature,
            "messages": request.messages
        }
        
        async with aiohttp.ClientSession() as session:
            async with session.post(
                "https://api.openai.com/v1/chat/completions",
                headers=headers,
                json=payload,
                timeout=aiohttp.ClientTimeout(total=30)
            ) as response:
                
                if response.status == 200:
                    result = await response.json()
                    choices = result.get("choices", [])
                    if choices and len(choices) > 0:
                        message_content = choices[0].get("message", {}).get("content", "")
                    else:
                        message_content = "No content returned"
                    
                    return AIProxyResponse(
                        success=True,
                        content=message_content,
                        provider="openai"
                    )
                else:
                    error_text = await response.text()
                    return AIProxyResponse(
                        success=False,
                        error=f"OpenAI API error: {response.status} - {error_text}",
                        provider="openai"
                    )
                    
    except asyncio.TimeoutError:
        return AIProxyResponse(
            success=False,
            error="Request timeout - OpenAI API is taking too long to respond",
            provider="openai"
        )
    except Exception as e:
        return AIProxyResponse(
            success=False,
            error=f"OpenAI proxy error: {str(e)}",
            provider="openai"
        )

@app.post("/api/ai/ollama", response_model=AIProxyResponse)
async def ollama_proxy(request: OllamaProxyRequest):
    """
    Ollama API Proxy - Bypass CORS for local Ollama requests
    """
    try:
        # Combine messages into a single prompt for Ollama's generate API
        prompt_parts = []
        for message in request.messages:
            role = message.get("role", "")
            content = message.get("content", "")
            if role == "system":
                prompt_parts.append(f"System: {content}")
            elif role == "user":
                prompt_parts.append(f"User: {content}")
            else:
                prompt_parts.append(content)
        
        prompt = "\n\n".join(prompt_parts)
        
        payload = {
            "model": request.model,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": request.temperature,
                "num_predict": request.max_tokens
            }
        }
        
        import requests
        response = requests.post(
            "http://localhost:11434/api/generate",
            json=payload,
            timeout=180  # Increased to 3 minutes for large models
        )
        
        if response.status_code == 200:
            result = response.json()
            content = result.get("response", "No response from Ollama")
            
            return AIProxyResponse(
                success=True,
                content=content,
                provider="ollama"
            )
        else:
            error_text = response.text
            return AIProxyResponse(
                success=False,
                error=f"Ollama API error: {response.status_code} {error_text}",
                provider="ollama"
            )
                    
    except Exception as e:
        return AIProxyResponse(
            success=False,
            error=f"Ollama proxy error: {str(e)}",
            provider="ollama"
        )

# File structure API endpoint for Challenge Explorer
@app.get("/api/challenge-structure/{challenge_id}/{user_id}")
async def get_challenge_structure(challenge_id: str, user_id: str):
    """Get the file structure for a specific challenge and user."""
    try:
        import os
        from pathlib import Path
        
        # Build the path to the challenge directory
        challenge_path = Path("..") / challenge_id / user_id
        
        # For AI-generated challenges or invalid IDs, return empty structure
        if not challenge_path.exists():
            # Return empty structure for non-existent challenges instead of 404
            return {
                "challenge_id": challenge_id,
                "user_id": user_id,
                "message": "Challenge directory not found - returning empty structure",
                "structure": {
                    "docs": [],
                    "data": [],
                    "src": [],
                    "backend": []
                }
            }
        
        structure = {}
        
        # Define the expected subdirectories
        subdirs = ["docs", "data", "src", "backend"]
        
        for subdir in subdirs:
            subdir_path = challenge_path / subdir
            if subdir_path.exists() and subdir_path.is_dir():
                files = []
                for item in subdir_path.iterdir():
                    if item.is_file():
                        files.append(item.name)
                    elif item.is_dir():
                        files.append(f"{item.name}/")
                files.sort()  # Sort alphabetically
                structure[subdir] = files
            else:
                structure[subdir] = []
        
        return {
            "success": True,
            "challenge_id": challenge_id,
            "user_id": user_id,
            "structure": structure
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading challenge structure: {str(e)}")

# File content API endpoint
@app.get("/api/challenge-file/{challenge_id}/{user_id}/{file_type}/{file_name:path}")
async def get_challenge_file(challenge_id: str, user_id: str, file_type: str, file_name: str):
    """Get the content of a specific file in the challenge structure."""
    try:
        import os
        from pathlib import Path
        
        # Build the path to the file
        file_path = Path("..") / challenge_id / user_id / file_type / file_name
        
        # For AI-generated challenges, return placeholder content
        if not file_path.exists():
            return {
                "challenge_id": challenge_id,
                "user_id": user_id,
                "file_type": file_type,
                "file_name": file_name,
                "content": f"# {file_name}\n\nThis is a placeholder file for AI-generated challenge: {challenge_id}\n\nContent will be generated based on the challenge requirements.",
                "message": "File not found - returning placeholder content"
            }
        
        if not file_path.is_file():
            raise HTTPException(status_code=400, detail="Path is not a file")
        
        # Read file content
        try:
            with open(file_path, 'r', encoding='utf-8') as f:
                content = f.read()
        except UnicodeDecodeError:
            # If it's a binary file, return base64 encoded content
            with open(file_path, 'rb') as f:
                content = base64.b64encode(f.read()).decode('utf-8')
                is_binary = True
        else:
            is_binary = False
        
        return {
            "success": True,
            "challenge_id": challenge_id,
            "user_id": user_id,
            "file_type": file_type,
            "file_name": file_name,
            "content": content,
            "is_binary": is_binary,
            "file_path": str(file_path)
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error reading file: {str(e)}")

# Challenge List API Endpoint
@app.get("/api/challenges/list")
async def list_challenges():
    """List all cid_* challenge directories."""
    try:
        import os
        from pathlib import Path
        
        challenges = []
        base_path = Path("..")
        
        # Find all cid_* directories
        for item in base_path.iterdir():
            if item.is_dir() and item.name.startswith('cid_'):
                challenge_id = item.name
                
                # Look for users in this challenge directory
                users = []
                for user_dir in item.iterdir():
                    if user_dir.is_dir():
                        users.append(user_dir.name)
                
                # Try to determine domain and name from directory structure or files
                domain = "Technology"  # Default domain
                name = challenge_id.replace('_', ' ').title()
                
                # Try to read challenge.xml for more details
                for user in users:
                    xml_file = item / user / "data" / "challenge.xml"
                    if xml_file.exists():
                        try:
                            with open(xml_file, 'r', encoding='utf-8') as f:
                                xml_content = f.read()
                                # Simple parsing to extract title and domain
                                if '<title>' in xml_content:
                                    start = xml_content.find('<title>') + 7
                                    end = xml_content.find('</title>')
                                    if end > start:
                                        name = xml_content[start:end]
                                if '<primary>' in xml_content:
                                    start = xml_content.find('<primary>') + 9
                                    end = xml_content.find('</primary>')
                                    if end > start:
                                        domain = xml_content[start:end].capitalize()
                        except Exception as e:
                            print(f"Error reading challenge.xml for {challenge_id}: {e}")
                
                challenges.append({
                    "id": challenge_id,
                    "name": name,
                    "domain": domain,
                    "status": "active",
                    "lifecycle_phase": "instantiated",
                    "type": "file_system",
                    "users": users,
                    "path": str(item)
                })
        
        return {"success": True, "challenges": challenges, "total": len(challenges)}
        
    except Exception as e:
        print(f"❌ Error listing challenges: {e}")
        raise HTTPException(status_code=500, detail=f"Error listing challenges: {str(e)}")

# Challenge Structure Creation API Endpoint
@app.post("/api/challenges/create-structure")
async def create_challenge_structure(challenge_data: dict):
    """Create file structure for a new challenge with cid_* format."""
    try:
        import os
        from pathlib import Path
        
        challenge_id = challenge_data.get("challengeId")
        username = challenge_data.get("username")
        project_data = challenge_data.get("projectData", {})
        xml_data = challenge_data.get("xmlData", "")
        
        if not challenge_id or not username:
            raise HTTPException(status_code=400, detail="challengeId and username are required")
        
        # Create base challenge directory
        base_path = Path("..") / challenge_id
        user_path = base_path / username
        
        # Create directory structure
        subdirs = ["docs", "data", "src", "backend"]
        created_dirs = []
        
        for subdir in subdirs:
            dir_path = user_path / subdir
            dir_path.mkdir(parents=True, exist_ok=True)
            created_dirs.append(str(dir_path))
        
        # Create challenge.xml file in data directory
        if xml_data:
            xml_file_path = user_path / "data" / "challenge.xml"
            with open(xml_file_path, 'w', encoding='utf-8') as f:
                f.write(xml_data)
        
        # Create README.md in docs directory
        readme_content = f"""# {challenge_id}

## Challenge Overview
Created by: {username}
Created at: {datetime.now().isoformat()}

## Directory Structure
- `docs/` - Documentation and specifications
- `data/` - Challenge data and configuration files
- `src/` - Source code and implementation
- `backend/` - Backend services and APIs

## Getting Started
This challenge follows the NEXUS Framework methodology with ETVX gates.
"""
        
        readme_path = user_path / "docs" / "README.md"
        with open(readme_path, 'w', encoding='utf-8') as f:
            f.write(readme_content)
        
        # Create package.json for frontend in src directory
        package_json = {
            "name": challenge_id.replace("_", "-"),
            "version": "1.0.0",
            "description": f"NEXUS Challenge: {challenge_id}",
            "main": "index.js",
            "scripts": {
                "start": "react-scripts start",
                "build": "react-scripts build",
                "test": "react-scripts test",
                "eject": "react-scripts eject"
            },
            "dependencies": {
                "react": "^18.2.0",
                "react-dom": "^18.2.0",
                "react-scripts": "5.0.1",
                "@mui/material": "^5.14.0",
                "@mui/icons-material": "^5.14.0"
            },
            "browserslist": {
                "production": [
                    ">0.2%",
                    "not dead",
                    "not op_mini all"
                ],
                "development": [
                    "last 1 chrome version",
                    "last 1 firefox version",
                    "last 1 safari version"
                ]
            }
        }
        
        package_json_path = user_path / "src" / "package.json"
        with open(package_json_path, 'w', encoding='utf-8') as f:
            import json
            json.dump(package_json, f, indent=2)
        
        # Create requirements.txt for backend
        requirements_content = """fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
python-multipart==0.0.6
"""
        
        requirements_path = user_path / "backend" / "requirements.txt"
        with open(requirements_path, 'w', encoding='utf-8') as f:
            f.write(requirements_content)
        
        return {
            "success": True,
            "message": f"Challenge structure created successfully for {challenge_id}",
            "challenge_id": challenge_id,
            "username": username,
            "base_path": str(base_path),
            "user_path": str(user_path),
            "created_directories": created_dirs,
            "files_created": [
                str(xml_file_path) if xml_data else None,
                str(readme_path),
                str(package_json_path),
                str(requirements_path)
            ]
        }
        
    except Exception as e:
        print(f"❌ Error creating challenge structure: {e}")
        raise HTTPException(status_code=500, detail=f"Error creating challenge structure: {str(e)}")

# Team Management API Endpoints
@app.get("/api/teams")
async def get_teams(challenge_id: str = None):
    """Get teams for a specific challenge or all teams."""
    try:
        import time
        
        # Mock team data for now
        teams = [
            {
                "id": "team_nexus_core",
                "name": "NEXUS Core Team",
                "challenge_id": "cid_1_nexus_platform",
                "members": [
                    {"username": "suresundar", "role": "admin", "active": True},
                    {"username": "tech.lead", "role": "reviewer", "active": True}
                ],
                "created_at": "2025-08-15T00:00:00Z"
            },
            {
                "id": "team_health_ai",
                "name": "Health AI Team",
                "challenge_id": "cid_2_health_ai_platform", 
                "members": [
                    {"username": "drsmith", "role": "creator", "active": True}
                ],
                "created_at": "2025-08-15T00:00:00Z"
            }
        ]
        
        if challenge_id:
            teams = [team for team in teams if team["challenge_id"] == challenge_id]
            
        return {"teams": teams, "total": len(teams)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching teams: {str(e)}")

@app.post("/api/teams")
async def create_team(team_data: dict):
    """Create a new team."""
    try:
        import time
        
        # Mock team creation
        team = {
            "id": f"team_{team_data.get('name', 'unnamed').lower().replace(' ', '_')}_{int(time.time())}",
            "name": team_data.get("name"),
            "challenge_id": team_data.get("challenge_id"),
            "members": [],
            "created_at": datetime.now().isoformat()
        }
        return {"team": team, "message": "Team created successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating team: {str(e)}")

@app.post("/api/teams/{team_id}/members")
async def add_team_member(team_id: str, member_data: dict):
    """Add a member to a team."""
    try:
        # Mock member addition
        member = {
            "username": member_data.get("username"),
            "role": member_data.get("role", "member"),
            "added_at": datetime.now().isoformat(),
            "active": True
        }
        return {"member": member, "message": "Member added successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error adding team member: {str(e)}")

# Document Persistence API Endpoints
class DocumentSaveRequest(BaseModel):
    challengeId: str
    userId: str
    filePath: str
    content: str
    metadata: dict = {}

@app.post("/api/documents/save")
async def save_document(request: DocumentSaveRequest):
    """
    Save a generated document to the file system
    Creates the appropriate CID folder structure and saves the document
    """
    try:
        import os
        from pathlib import Path
        
        # Extract challengeId parts
        challenge_id = request.challengeId
        user_id = request.userId
        
        # Create the full path: cid_<challengeId>/<userId>/<filePath>
        base_path = Path("..")  # Parent directory of backend
        full_path = base_path / challenge_id / user_id / request.filePath
        
        # Create directories if they don't exist
        full_path.parent.mkdir(parents=True, exist_ok=True)
        
        # Save the document content
        with open(full_path, 'w', encoding='utf-8') as f:
            f.write(request.content)
        
        return {
            "success": True,
            "message": f"Document saved successfully",
            "filePath": str(full_path),
            "relativePath": f"{challenge_id}/{user_id}/{request.filePath}",
            "metadata": request.metadata
        }
        
    except Exception as e:
        print(f"❌ Error saving document: {e}")
        raise HTTPException(status_code=500, detail=f"Error saving document: {str(e)}")

@app.get("/api/documents/list/{challenge_id}/{user_id}")
async def list_saved_documents(challenge_id: str, user_id: str):
    """
    List all saved documents for a specific challenge and user
    """
    try:
        import os
        from pathlib import Path
        
        base_path = Path("..") / challenge_id / user_id
        
        if not base_path.exists():
            return {"documents": [], "total": 0}
        
        documents = []
        for file_path in base_path.rglob("*.md"):
            relative_path = file_path.relative_to(base_path)
            documents.append({
                "fileName": file_path.name,
                "relativePath": str(relative_path),
                "fullPath": str(file_path),
                "size": file_path.stat().st_size,
                "modified": datetime.fromtimestamp(file_path.stat().st_mtime).isoformat()
            })
        
        return {
            "success": True,
            "documents": sorted(documents, key=lambda x: x["modified"], reverse=True),
            "total": len(documents)
        }
        
    except Exception as e:
        print(f"❌ Error listing documents: {e}")
        raise HTTPException(status_code=500, detail=f"Error listing documents: {str(e)}")

if __name__ == "__main__":
    print("🚀 Starting NEXUS Platform API Server")
    print("📚 API Documentation: http://localhost:8000/api/docs")
    print("🌍 NEXUS: Navigate, Evaluate, Execute, Unify Ideations Systematically")
    
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
