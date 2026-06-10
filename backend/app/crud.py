# app/crud.py
from sqlalchemy.orm import Session
from app import models, schemas
from typing import List, Optional
import numpy as np
import faiss

# Placeholder for FAISS index (load in-memory once)
faiss_index: Optional[faiss.IndexFlatL2] = None
design_id_to_index_map: dict[int, int] = {} # Map DesignItem ID to FAISS index
index_to_design_id_map: dict[int, int] = {} # Map FAISS index to DesignItem ID

def load_faiss_index(db: Session, faiss_path: str):
    global faiss_index, design_id_to_index_map, index_to_design_id_map
    if faiss_index is not None:
        return faiss_index

    # In a real application, you would load a pre-built FAISS index from disk.
    # For demonstration, we'll create a dummy one if it doesn't exist/load.
    print(f"Attempting to load FAISS index from {faiss_path}")
    try:
        # Dummy FAISS creation if file doesn't exist
        design_items = db.query(models.DesignItem).filter(models.DesignItem.embedding_vector.isnot(None)).all()
        if not design_items:
            print("No design items with embeddings found in DB, creating a dummy FAISS index.")
            # Create dummy embeddings if none exist
            dummy_vectors = np.random.rand(100, 128).astype('float32') # 100 items, 128-dim vectors
            d = dummy_vectors.shape[1]
            faiss_index = faiss.IndexFlatL2(d)
            faiss_index.add(dummy_vectors)

            # Create dummy design items for the index
            for i in range(100):
                design = models.DesignItem(
                    name=f"Dummy Design {i}",
                    image_url=f"https://via.placeholder.com/300x450?text=Design+{i}",
                    description=f"A dummy design item {i}",
                    embedding_vector=dummy_vectors[i].tolist()
                )
                db.add(design)
            db.commit()
            db.refresh(design) # Get the generated ID
            design_id_to_index_map = {design_items[i].id: i for i in range(len(design_items))}
            index_to_design_id_map = {i: design_items[i].id for i in range(len(design_items))}
            print("Dummy DesignItems and FAISS index created.")

        else:
            # Assume actual embeddings exist for existing design items
            embeddings = np.array([item.embedding_vector for item in design_items if item.embedding_vector is not None]).astype('float32')
            if embeddings.size == 0:
                print("No valid embeddings found for existing design items. Cannot build FAISS index.")
                return None

            d = embeddings.shape[1]
            faiss_index = faiss.IndexFlatL2(d)
            faiss_index.add(embeddings)
            design_id_to_index_map = {design_items[i].id: i for i in range(len(design_items))}
            index_to_design_id_map = {i: design_items[i].id for i in range(len(design_items))}
            print(f"FAISS index loaded with {faiss_index.ntotal} items.")

    except Exception as e:
        print(f"Error loading/creating FAISS index: {e}")
        faiss_index = None # Ensure it's None on failure
    return faiss_index


def get_style_tags(db: Session, skip: int = 0, limit: int = 100) -> List[models.StyleTag]:
    return db.query(models.StyleTag).offset(skip).limit(limit).all()

def get_design_items_by_style_ids(db: Session, style_ids: List[int], limit: int = 20) -> List[models.DesignItem]:
    # This is a basic filter. For real AI recommendations, FAISS would be used.
    # We retrieve designs that have ANY of the selected style_ids.
    query = db.query(models.DesignItem).join(models.design_style_association_table).filter(
        models.design_style_association_table.c.style_id.in_(style_ids)
    ).distinct().limit(limit)
    return query.all()

def get_design_items_by_faiss_query(db: Session, query_embedding: List[float], k: int = 20) -> List[models.DesignItem]:
    global faiss_index, index_to_design_id_map
    if faiss_index is None:
        print("FAISS index not loaded, returning empty list.")
        return []

    query_vector = np.array([query_embedding]).astype('float32')
    D, I = faiss_index.search(query_vector, k) # D = distances, I = indices

    design_ids = [index_to_design_id_map[idx] for idx in I[0] if idx in index_to_design_id_map]
    if not design_ids:
        return []

    return db.query(models.DesignItem).filter(models.DesignItem.id.in_(design_ids)).all()


def create_user_preference(db: Session, user_id: str, preference: schemas.UserPreferenceSubmitRequest) -> models.UserPreference:
    db_preference = models.UserPreference(
        user_id=user_id,
        selected_macro_styles=preference.macro_style_ids,
        selected_micro_designs=preference.micro_design_ids
    )
    db.add(db_preference)
    db.commit()
    db.refresh(db_preference)
    return db_preference