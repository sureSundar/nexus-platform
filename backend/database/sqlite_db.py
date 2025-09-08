"""
NEXUS Platform - SQLite Database Module
Development persistence layer for user authentication and session management
"""

import sqlite3
import json
import os
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any
from config.feature_flags import IS_DEVELOPMENT

# Database file path
DB_PATH = os.path.join(os.path.dirname(__file__), 'nexus_dev.db')

class SQLiteDB:
    """SQLite database manager for NEXUS Platform development"""
    
    def __init__(self):
        self.db_path = DB_PATH
        self.init_database()
    
    def get_connection(self):
        """Get database connection"""
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row  # Enable dict-like access
        return conn
    
    def init_database(self):
        """Initialize database tables"""
        with self.get_connection() as conn:
            # Users table
            conn.execute('''
                CREATE TABLE IF NOT EXISTS users (
                    id TEXT PRIMARY KEY,
                    email TEXT UNIQUE NOT NULL,
                    username TEXT UNIQUE NOT NULL,
                    password TEXT NOT NULL,
                    is_email_verified BOOLEAN DEFAULT FALSE,
                    email_verification_token TEXT,
                    email_verification_expiry TIMESTAMP,
                    accepted_terms BOOLEAN DEFAULT FALSE,
                    accepted_terms_date TIMESTAMP,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    profile TEXT,  -- JSON string
                    security TEXT, -- JSON string
                    roles TEXT,    -- JSON string
                    permissions TEXT -- JSON string
                )
            ''')
            
            # Sessions table
            conn.execute('''
                CREATE TABLE IF NOT EXISTS sessions (
                    token TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    expires_at TIMESTAMP NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            ''')
            
            # Email verification tokens
            conn.execute('''
                CREATE TABLE IF NOT EXISTS email_verification_tokens (
                    token TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            ''')
            
            # Password reset tokens
            conn.execute('''
                CREATE TABLE IF NOT EXISTS password_reset_tokens (
                    token TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    expires_at TIMESTAMP NOT NULL,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    FOREIGN KEY (user_id) REFERENCES users (id)
                )
            ''')
            
            # Failed login attempts
            conn.execute('''
                CREATE TABLE IF NOT EXISTS failed_attempts (
                    identifier TEXT PRIMARY KEY,
                    count INTEGER DEFAULT 0,
                    first_attempt TIMESTAMP,
                    last_attempt TIMESTAMP
                )
            ''')
            
            conn.commit()
            print(f"🗄️ SQLite database initialized: {self.db_path}")

            # Challenges table (for MVP streaming ingestion)
            conn.execute('''
                CREATE TABLE IF NOT EXISTS challenges (
                    id TEXT PRIMARY KEY,
                    name TEXT NOT NULL,
                    name_norm TEXT NOT NULL,
                    description TEXT,
                    domain TEXT NOT NULL,
                    domain_norm TEXT NOT NULL,
                    created_by TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.execute('''
                CREATE UNIQUE INDEX IF NOT EXISTS idx_challenges_unique
                ON challenges(domain_norm, name_norm)
            ''')
            conn.commit()

            # Teams and Members tables (MVP)
            conn.execute('''
                CREATE TABLE IF NOT EXISTS teams (
                    id TEXT PRIMARY KEY,
                    challenge_id TEXT NOT NULL,
                    name TEXT NOT NULL,
                    created_by TEXT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.execute('''
                CREATE TABLE IF NOT EXISTS team_members (
                    team_id TEXT NOT NULL,
                    user_id TEXT NOT NULL,
                    role TEXT DEFAULT 'member',
                    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY (team_id, user_id)
                )
            ''')

            # Mentors and Bookings tables (MVP)
            conn.execute('''
                CREATE TABLE IF NOT EXISTS mentors (
                    id TEXT PRIMARY KEY,
                    user_id TEXT,
                    name TEXT,
                    expertise TEXT,
                    hourly_rate REAL,
                    bio TEXT,
                    rating REAL DEFAULT 4.8,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.execute('''
                CREATE TABLE IF NOT EXISTS mentor_bookings (
                    id TEXT PRIMARY KEY,
                    mentor_id TEXT NOT NULL,
                    user_id TEXT NOT NULL,
                    challenge_id TEXT,
                    status TEXT DEFAULT 'requested',
                    scheduled_at TIMESTAMP,
                    duration_minutes INTEGER DEFAULT 30,
                    cost REAL DEFAULT 0,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            ''')
            conn.commit()
    
    def create_user(self, user_data: Dict[str, Any]) -> str:
        """Create a new user"""
        with self.get_connection() as conn:
            # Convert complex fields to JSON
            profile_json = json.dumps(user_data.get('profile', {}))
            security_json = json.dumps(user_data.get('security', {}))
            roles_json = json.dumps(user_data.get('roles', []))
            permissions_json = json.dumps(user_data.get('permissions', []))
            
            conn.execute('''
                INSERT INTO users (
                    id, email, username, password, is_email_verified,
                    email_verification_token, email_verification_expiry,
                    accepted_terms, accepted_terms_date, created_at, updated_at,
                    profile, security, roles, permissions
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                user_data['id'], user_data['email'], user_data['username'],
                user_data['password'], user_data['is_email_verified'],
                user_data.get('email_verification_token'),
                user_data.get('email_verification_expiry'),
                user_data['accepted_terms'], user_data['accepted_terms_date'],
                user_data['created_at'], user_data['updated_at'],
                profile_json, security_json, roles_json, permissions_json
            ))
            conn.commit()
            print(f"👤 User created in SQLite: {user_data['username']}")
            return user_data['id']
    
    def find_user_by_email(self, email: str) -> Optional[Dict[str, Any]]:
        """Find user by email"""
        with self.get_connection() as conn:
            cursor = conn.execute('SELECT * FROM users WHERE email = ?', (email.lower(),))
            row = cursor.fetchone()
            return self._row_to_user_dict(row) if row else None
    
    def find_user_by_username(self, username: str) -> Optional[Dict[str, Any]]:
        """Find user by username"""
        with self.get_connection() as conn:
            cursor = conn.execute('SELECT * FROM users WHERE username = ?', (username,))
            row = cursor.fetchone()
            return self._row_to_user_dict(row) if row else None
    
    def find_user_by_id(self, user_id: str) -> Optional[Dict[str, Any]]:
        """Find user by ID"""
        with self.get_connection() as conn:
            cursor = conn.execute('SELECT * FROM users WHERE id = ?', (user_id,))
            row = cursor.fetchone()
            return self._row_to_user_dict(row) if row else None
    
    def update_user(self, user_id: str, updates: Dict[str, Any]) -> bool:
        """Update user data"""
        with self.get_connection() as conn:
            # Build dynamic update query
            set_clauses = []
            values = []
            
            for key, value in updates.items():
                if key in ['profile', 'security', 'roles', 'permissions']:
                    # Convert complex fields to JSON with datetime handling
                    set_clauses.append(f"{key} = ?")
                    values.append(json.dumps(value, default=self._datetime_serializer))
                else:
                    set_clauses.append(f"{key} = ?")
                    # Handle datetime objects for simple fields
                    if hasattr(value, 'isoformat'):
                        values.append(value.isoformat())
                    else:
                        values.append(value)
            
            if not set_clauses:
                return False
            
            # Add updated_at
            set_clauses.append("updated_at = ?")
            values.append(datetime.now())
            values.append(user_id)
            
            query = f"UPDATE users SET {', '.join(set_clauses)} WHERE id = ?"
            conn.execute(query, values)
            conn.commit()
            return conn.total_changes > 0
    
    def store_email_verification_token(self, token: str, user_id: str):
        """Store email verification token"""
        with self.get_connection() as conn:
            conn.execute('''
                INSERT OR REPLACE INTO email_verification_tokens (token, user_id)
                VALUES (?, ?)
            ''', (token, user_id))
            conn.commit()
    
    def get_user_by_verification_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Get user by email verification token"""
        with self.get_connection() as conn:
            cursor = conn.execute('''
                SELECT u.* FROM users u
                JOIN email_verification_tokens evt ON u.id = evt.user_id
                WHERE evt.token = ?
            ''', (token,))
            row = cursor.fetchone()
            return self._row_to_user_dict(row) if row else None
    
    def delete_verification_token(self, token: str):
        """Delete email verification token"""
        with self.get_connection() as conn:
            conn.execute('DELETE FROM email_verification_tokens WHERE token = ?', (token,))
            conn.commit()
    
    def get_all_users(self) -> List[Dict[str, Any]]:
        """Get all users (for debugging)"""
        with self.get_connection() as conn:
            cursor = conn.execute('SELECT * FROM users ORDER BY created_at DESC')
            rows = cursor.fetchall()
            return [self._row_to_user_dict(row) for row in rows]
    
    def _row_to_user_dict(self, row) -> Dict[str, Any]:
        """Convert SQLite row to user dictionary"""
        if not row:
            return None
        
        user = dict(row)
        
        # Parse JSON fields
        try:
            user['profile'] = json.loads(user['profile']) if user['profile'] else {}
            user['security'] = json.loads(user['security']) if user['security'] else {}
            user['roles'] = json.loads(user['roles']) if user['roles'] else []
            user['permissions'] = json.loads(user['permissions']) if user['permissions'] else []
        except json.JSONDecodeError as e:
            print(f"⚠️ JSON decode error for user {user.get('id')}: {e}")
            user['profile'] = {}
            user['security'] = {}
            user['roles'] = []
            user['permissions'] = []
        
        # Convert datetime strings back to datetime objects
        for field in ['created_at', 'updated_at', 'accepted_terms_date', 'email_verification_expiry']:
            if user.get(field):
                try:
                    user[field] = datetime.fromisoformat(user[field])
                except (ValueError, TypeError):
                    pass
        
        return user
    
    def clear_database(self):
        """Clear all data (for development/testing)"""
        with self.get_connection() as conn:
            conn.execute('DELETE FROM failed_attempts')
            conn.execute('DELETE FROM password_reset_tokens')
            conn.execute('DELETE FROM email_verification_tokens')
            conn.execute('DELETE FROM sessions')
            conn.execute('DELETE FROM users')
            conn.execute('DELETE FROM challenges')
            conn.execute('DELETE FROM teams')
            conn.execute('DELETE FROM team_members')
            conn.execute('DELETE FROM mentors')
            conn.execute('DELETE FROM mentor_bookings')
            conn.commit()
            print("🗑️ SQLite database cleared")
    
    def _datetime_serializer(self, obj):
        """JSON serializer for datetime objects"""
        if hasattr(obj, 'isoformat'):
            return obj.isoformat()
        raise TypeError(f"Object of type {type(obj)} is not JSON serializable")

    # ------------------ Challenge APIs (MVP) ------------------
    def normalize_text(self, value: str) -> str:
        value = (value or '').lower()
        return ''.join(ch if ch.isalnum() else ' ' for ch in value).strip()

    def create_or_get_challenge(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Create a challenge if not duplicate (domain_norm,name_norm unique). Returns the stored row.
        """
        name = (data.get('name') or '').strip()
        domain = (data.get('domain') or 'Technology').strip()
        if not name:
            raise ValueError('name is required')

        name_norm = self.normalize_text(name)
        domain_norm = self.normalize_text(domain)

        with self.get_connection() as conn:
            # Try existing
            row = conn.execute(
                'SELECT * FROM challenges WHERE domain_norm = ? AND name_norm = ?',
                (domain_norm, name_norm)
            ).fetchone()
            if row:
                return dict(row)

            challenge_id = data.get('id') or f"ch_{int(datetime.utcnow().timestamp() * 1000)}"
            conn.execute('''
                INSERT INTO challenges (id, name, name_norm, description, domain, domain_norm, created_by, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ''', (
                challenge_id,
                name,
                name_norm,
                data.get('description', ''),
                domain,
                domain_norm,
                data.get('created_by'),
                data.get('created_at') or datetime.utcnow().isoformat()
            ))
            conn.commit()
            return dict(conn.execute('SELECT * FROM challenges WHERE id = ?', (challenge_id,)).fetchone())

    def list_challenges(self, limit: int = 100) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            rows = conn.execute(
                'SELECT * FROM challenges ORDER BY created_at DESC LIMIT ?', (limit,)
            ).fetchall()
            return [dict(r) for r in rows]

    def list_challenges_since(self, since_iso: str) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            rows = conn.execute(
                'SELECT * FROM challenges WHERE created_at > ? ORDER BY created_at ASC', (since_iso,)
            ).fetchall()
            return [dict(r) for r in rows]

    # ------------------ Teams APIs ------------------
    def create_team(self, challenge_id: str, name: str, created_by: Optional[str] = None) -> Dict[str, Any]:
        team_id = f"team_{int(datetime.utcnow().timestamp()*1000)}"
        with self.get_connection() as conn:
            conn.execute('INSERT INTO teams (id, challenge_id, name, created_by, created_at) VALUES (?, ?, ?, ?, ?)',
                         (team_id, challenge_id, name.strip(), created_by, datetime.utcnow().isoformat()))
            conn.commit()
            # Auto add creator as owner if provided
            if created_by:
                conn.execute('INSERT OR IGNORE INTO team_members (team_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)',
                             (team_id, created_by, 'owner', datetime.utcnow().isoformat()))
                conn.commit()
            row = conn.execute('SELECT * FROM teams WHERE id = ?', (team_id,)).fetchone()
            return dict(row)

    def join_team(self, team_id: str, user_id: str, role: str = 'member') -> bool:
        with self.get_connection() as conn:
            conn.execute('INSERT OR IGNORE INTO team_members (team_id, user_id, role, joined_at) VALUES (?, ?, ?, ?)',
                         (team_id, user_id, role, datetime.utcnow().isoformat()))
            conn.commit()
            return True

    def list_teams(self, challenge_id: Optional[str] = None) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            if challenge_id:
                rows = conn.execute('SELECT * FROM teams WHERE challenge_id = ? ORDER BY created_at DESC', (challenge_id,)).fetchall()
            else:
                rows = conn.execute('SELECT * FROM teams ORDER BY created_at DESC').fetchall()
            return [dict(r) for r in rows]

    def team_members(self, team_id: str) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            rows = conn.execute('SELECT * FROM team_members WHERE team_id = ? ORDER BY joined_at ASC', (team_id,)).fetchall()
            return [dict(r) for r in rows]

    # ------------------ Mentors & Bookings APIs ------------------
    def ensure_sample_mentors(self):
        with self.get_connection() as conn:
            count = conn.execute('SELECT COUNT(*) as c FROM mentors').fetchone()['c']
            if count == 0:
                samples = [
                    ("mentor_1", None, "Alex Chen", "AI/ML, LLMs", 120.0, "Senior AI Architect", 4.9),
                    ("mentor_2", None, "Sarah Johnson", "Product & UX", 90.0, "Product leader and designer", 4.8),
                    ("mentor_3", None, "Mike Rodriguez", "Cloud & DevOps", 110.0, "Cloud solutions architect", 4.7)
                ]
                for m in samples:
                    conn.execute('INSERT OR IGNORE INTO mentors (id, user_id, name, expertise, hourly_rate, bio, rating) VALUES (?, ?, ?, ?, ?, ?, ?)', m)
                conn.commit()

    def list_mentors(self) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            self.ensure_sample_mentors()
            rows = conn.execute('SELECT * FROM mentors ORDER BY rating DESC').fetchall()
            return [dict(r) for r in rows]

    def create_booking(self, mentor_id: str, user_id: str, challenge_id: Optional[str], scheduled_at: Optional[str], duration_minutes: int, cost: float) -> Dict[str, Any]:
        booking_id = f"book_{int(datetime.utcnow().timestamp()*1000)}"
        with self.get_connection() as conn:
            conn.execute('''
                INSERT INTO mentor_bookings (id, mentor_id, user_id, challenge_id, status, scheduled_at, duration_minutes, cost, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            ''', (booking_id, mentor_id, user_id, challenge_id, 'requested', scheduled_at, duration_minutes, cost, datetime.utcnow().isoformat()))
            conn.commit()
            row = conn.execute('SELECT * FROM mentor_bookings WHERE id = ?', (booking_id,)).fetchone()
            return dict(row)

    def list_bookings(self, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
        with self.get_connection() as conn:
            if user_id:
                rows = conn.execute('SELECT * FROM mentor_bookings WHERE user_id = ? ORDER BY created_at DESC', (user_id,)).fetchall()
            else:
                rows = conn.execute('SELECT * FROM mentor_bookings ORDER BY created_at DESC').fetchall()
            return [dict(r) for r in rows]

# Global database instance
db = SQLiteDB() if IS_DEVELOPMENT else None
