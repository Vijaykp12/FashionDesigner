# app/main.py
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List
import numpy as np
import faiss

from app import models, schemas, crud
from app.database import create_db_and_tables, get_db
from app.dependencies import get_current_user_id, get_faiss_index
from app.config import settings
from app.workers import celery_app, process_new_design_image, compute_user_taste_profile

app = FastAPI(
    title="Fashion AI Preference Engine",
    description="API for managing user style preferences and design recommendations.",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "https://ominous-couscous-5g4qj9976g7v34qj6-3000.app.github.dev",
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# app/main.py
# ... (imports)

# app/main.py
# ... (existing imports and code)

@app.on_event("startup")
def on_startup():
    create_db_and_tables()
    # Correct way to use get_db() generator manually for startup logic
    db_session_generator = get_db() # Get the generator object
    try:
        db = next(db_session_generator) # Get the session object from the generator

        # --- Your existing seeding logic and FAISS loading ---
        if not db.query(models.StyleTag).first():
            print("Seeding initial StyleTags...")
            styles_to_seed = [
                {"name": "Korean", "icon_url": "https://img.icons8.com/ios/50/korea.png"},
                {"name": "Streetwear", "icon_url": "https://img.icons8.com/ios/50/t-shirt.png"},
                {"name": "Casual", "icon_url": "https://img.icons8.com/ios/50/jeans.png"},
                {"name": "Formal", "icon_url": "https://img.icons8.com/ios/50/suit.png"},
                {"name": "Vintage", "icon_url": "https://img.icons8.com/ios/50/vintage-car.png"},
                {"name": "Indo-Western", "icon_url": "https://img.icons8.com/ios/50/saree.png"},
                {"name": "Minimalist", "icon_url": "https://img.icons8.com/ios/50/grid.png"},
                {"name": "Techwear", "icon_url": "https://img.icons8.com/ios/50/robot-arm.png"},
            ]
            for style_data in styles_to_seed:
                db.add(models.StyleTag(**style_data))
            db.commit()

        if not db.query(models.DesignItem).first():
            print("Seeding initial DesignItems...")
            all_styles = db.query(models.StyleTag).all()
            for i in range(50): # Create 50 dummy designs
                design = models.DesignItem(
                    name=f"Trendy Dress {i+1}",
                    image_url=f"https://picsum.photos/id/{100 + i}/300/450", # Random images
                    description=f"A stylish dress for various occasions. Item {i+1}.",
                    embedding_vector=np.random.rand(128).tolist() # Dummy 128-dim vector
                )
                db.add(design)
                num_styles = np.random.randint(1, min(len(all_styles), 3))
                selected_styles = np.random.choice(all_styles, num_styles, replace=False).tolist()
                for style in selected_styles:
                    design.style_tags.append(style)
            db.commit()

        # Load FAISS index after seeding (if not already loaded)
        crud.load_faiss_index(db, settings.FAISS_INDEX_PATH)
        # --- End of seeding logic and FAISS loading ---

    finally:
        # Ensure the session is closed after use by calling the generator's close method
        db_session_generator.close() # <--- CORRECTED LINE HERE
        # No need for a try-except StopIteration around generator.close()

# ... (rest of your FastAPI code)
@app.get("/")
async def read_root():
    return {"message": "Welcome to the Fashion AI Preference Engine API"}

# 1. GET /api/preferences/styles
@app.get("/api/preferences/styles", response_model=List[schemas.StyleTagSchema], tags=["Preferences"])
async def get_macro_styles(db: Session = Depends(get_db)):
    """
    Fetches all available high-level macro styles.
    """
    styles = crud.get_style_tags(db)
    return styles
#

# 2. POST /api/preferences/designs/query
@app.post("/api/preferences/designs/query", response_model=List[schemas.DesignItemSchema], tags=["Preferences"])
async def query_micro_designs(
    request: schemas.MacroStyleSelectionRequest,
    db: Session = Depends(get_db),
    # faiss_idx: faiss.Index = Depends(get_faiss_index) # Inject FAISS index
):
    """
    Tailors and fetches micro-design preview cards based on an array of selected macro-style IDs.
    This endpoint demonstrates two approaches: direct DB query and FAISS-based retrieval (commented out).
    """
    if not request.style_ids:
        raise HTTPException(
            status_code=400,
            detail="At least one macro style ID must be provided."
        )

    # --- Option 1: Direct Database Query (simpler, good for small datasets) ---
    designs = crud.get_design_items_by_style_ids(db, request.style_ids, limit=24)
    if not designs:
        # Fallback if no specific designs found for styles, maybe return popular ones
        designs = db.query(models.DesignItem).limit(10).all() # Just some random fallback
    return designs
    #

    # --- Option 2: FAISS-based Retrieval (for large-scale, AI-driven recommendations) ---
    # To implement FAISS:
    # 1. You would need to determine a query embedding based on the selected macro_style_ids.
    #    This could be:
    #    a. Averaging embeddings of styles (if styles also have embeddings).
    #    b. Averaging embeddings of a few "seed" designs known for those styles.
    #    c. Using a small LLM/embedding model to generate an embedding for the style names.
    #
    #    For a placeholder, let's create a dummy query embedding:
    #    dummy_query_embedding = np.random.rand(128).tolist() # Assume 128-dim vectors
    #    recommended_designs = crud.get_design_items_by_faiss_query(db, dummy_query_embedding, k=24)
    #    return recommended_designs


# 3. POST /api/preferences/submit
@app.post("/api/preferences/submit", response_model=schemas.PreferenceSubmissionResponse, tags=["Preferences"])
async def submit_preferences(
    request: schemas.UserPreferenceSubmitRequest,
    db: Session = Depends(get_db),
    user_id: str = Depends(get_current_user_id) # Authenticate user
):
    """
    Finalizes the selection, processes the interaction inputs,
    and commits the "Structured Taste Profile" to the database.
    Triggers background tasks for further processing.
    """
    if not request.macro_style_ids or not request.micro_design_ids:
        raise HTTPException(
            status_code=400,
            detail="Both macro and micro selections are required."
        )

    db_preference = crud.create_user_preference(db, user_id, request)

    # Trigger background tasks using Celery
    process_new_design_image.delay(request.micro_design_ids[0]) # Example: process first selected design's image
    compute_user_taste_profile.delay(db_preference.id) # Compute more complex profile

    return schemas.PreferenceSubmissionResponse(
        message="User preferences submitted and background processing initiated.",
        preference_id=db_preference.id,
        user_id=db_preference.user_id
    )
#