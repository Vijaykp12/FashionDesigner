# app/dependencies.py
from fastapi import Header, HTTPException, Depends
from jose import JWTError, jwt
from app.config import settings
from sqlalchemy.orm import Session
from app.database import get_db

# Placeholder for JWT token verification.
# In a real app, you would verify against Firebase's public keys or similar.
def get_current_user_id(authorization: str = Header(...)) -> str:
    credentials_exception = HTTPException(
        status_code=401,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        scheme, token = authorization.split()
        if scheme.lower() != 'bearer':
            raise credentials_exception
        # For simplicity, we'll just decode without full Firebase verification here
        # In production, use firebase_admin.auth.verify_id_token(token)
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id: str = payload.get("sub") # 'sub' is typically the user ID
        if user_id is None:
            raise credentials_exception
        return user_id
    except (JWTError, ValueError) as e:
        print(f"JWT Error: {e}")
        raise credentials_exception

# Dependency for FAISS
def get_faiss_index(db: Session = Depends(get_db)):
    from app.crud import load_faiss_index
    index = load_faiss_index(db, settings.FAISS_INDEX_PATH)
    if index is None:
        raise HTTPException(status_code=500, detail="FAISS index not available.")
    return index