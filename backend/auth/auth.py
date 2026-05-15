from fastapi import APIRouter, HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel, EmailStr, Field
import sqlite3
import os
from datetime import datetime, timedelta
import jwt
from passlib.context import CryptContext
import re

# ==================== CONFIGURATION ====================
SECRET_KEY = "your-super-secret-key-change-in-production"
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60 * 24 * 7

DB_PATH = os.path.join("database", "users.db")

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# ==================== DATABASE SETUP ====================
def init_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    cursor = conn.cursor()
    
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            full_name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            age INTEGER,
            gender TEXT,
            is_active BOOLEAN DEFAULT 1,
            is_verified BOOLEAN DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            last_login TIMESTAMP,
            updated_at TIMESTAMP
        )
    """)
    
    conn.commit()
    conn.close()
    print("✅ Auth database initialized")

init_db()

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

# ==================== MODELS ====================
class UserCreate(BaseModel):
    full_name: str = Field(..., min_length=2, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6)
    age: int
    gender: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: dict

class UserResponse(BaseModel):
    id: int
    full_name: str
    email: str
    age: int
    gender: str
    is_verified: bool
    created_at: str

# ==================== HELPERS ====================
def validate_password(password: str):
    if len(password) < 6:
        return False, "Password must be at least 6 characters"
    if not re.search(r"[A-Z]", password):
        return False, "Password must contain at least one uppercase letter"
    if not re.search(r"[0-9]", password):
        return False, "Password must contain at least one number"
    return True, "Password is valid"

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def decode_token(token: str):
    try:
        return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except:
        return None

# ==================== DEPENDENCY ====================
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    payload = decode_token(token)

    if not payload:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    user_id = payload.get("sub")

    conn = get_db()
    cursor = conn.cursor()
    cursor.execute(
        "SELECT id, full_name, email, age, gender, is_verified, created_at FROM users WHERE id=?",
        (user_id,)
    )
    user = cursor.fetchone()
    conn.close()

    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return dict(user)

# ==================== ROUTER ====================
router = APIRouter(prefix="/auth", tags=["Authentication"])

# ==================== SIGNUP ====================
@router.post("/signup", response_model=TokenResponse)
async def signup(user_data: UserCreate):

    conn = get_db()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT id FROM users WHERE email=?", (user_data.email,))
        if cursor.fetchone():
            raise HTTPException(status_code=400, detail="Email already registered")

        hashed = hash_password(user_data.password)

        cursor.execute("""
            INSERT INTO users (full_name, email, password_hash, age, gender, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        """, (
            user_data.full_name,
            user_data.email,
            hashed,
            user_data.age,
            user_data.gender,
            datetime.utcnow().isoformat(),
            datetime.utcnow().isoformat()
        ))

        conn.commit()
        user_id = cursor.lastrowid

        access_token = create_access_token({"sub": str(user_id)})

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user_id,
                "full_name": user_data.full_name,
                "email": user_data.email,
                "age": user_data.age,
                "gender": user_data.gender,
                "is_verified": False,
                "created_at": datetime.utcnow().isoformat()
            }
        }

    finally:
        conn.close()

# ==================== LOGIN ====================
@router.post("/login", response_model=TokenResponse)
async def login(login_data: UserLogin):

    conn = get_db()
    cursor = conn.cursor()

    try:
        cursor.execute(
            "SELECT * FROM users WHERE email=?",
            (login_data.email,)
        )
        user = cursor.fetchone()

        if not user:
            raise HTTPException(status_code=401, detail="Invalid email or password")

        if not verify_password(login_data.password, user["password_hash"]):
            raise HTTPException(status_code=401, detail="Invalid email or password")

        access_token = create_access_token({"sub": str(user["id"])})

        return {
            "access_token": access_token,
            "token_type": "bearer",
            "user": {
                "id": user["id"],
                "full_name": user["full_name"],
                "email": user["email"],
                "age": user["age"],
                "gender": user["gender"],
                "is_verified": bool(user["is_verified"]),
                "created_at": user["created_at"]
            }
        }

    finally:
        conn.close()

# ==================== PROFILE ====================
@router.get("/profile", response_model=UserResponse)
async def get_profile(current_user: dict = Depends(get_current_user)):
    return current_user

# ==================== LOGOUT ====================
@router.post("/logout")
async def logout():
    return {"message": "Logged out successfully"}

# ==================== VERIFY ====================
@router.get("/verify")
async def verify_token(current_user: dict = Depends(get_current_user)):
    return {"valid": True, "user": current_user}