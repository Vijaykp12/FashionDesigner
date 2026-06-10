# app/schemas.py
from pydantic import BaseModel, Field
from typing import List, Optional
import datetime

class StyleTagBase(BaseModel):
    name: str
    description: Optional[str] = None
    icon_url: Optional[str] = None

class StyleTagSchema(StyleTagBase):
    id: int

    class Config:
        from_attributes = True # Allow ORM models to be converted to Pydantic models

class DesignItemBase(BaseModel):
    name: str
    image_url: str
    description: Optional[str] = None

class DesignItemSchema(DesignItemBase):
    id: int
    # No embedding_vector in output schema for security/performance
    # For internal use, or if needed, a separate schema could expose it.

    class Config:
        from_attributes = True

# --- Request Models ---

class MacroStyleSelectionRequest(BaseModel):
    style_ids: List[int] = Field(..., description="List of selected macro style IDs")

class UserPreferenceSubmitRequest(BaseModel):
    macro_style_ids: List[int] = Field(..., description="Final list of selected macro style IDs")
    micro_design_ids: List[int] = Field(..., description="Final list of selected micro design IDs")

# --- Response Models ---

class PreferenceSubmissionResponse(BaseModel):
    message: str
    preference_id: int
    user_id: str