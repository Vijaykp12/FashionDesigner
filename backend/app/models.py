# app/models.py
import datetime
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, ARRAY, Float, Table
from sqlalchemy.orm import relationship
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.sql import func
from typing import List

Base = declarative_base()

# Association table for DesignItem and StyleTag (Many-to-Many)
design_style_association_table = Table(
    'design_style_association',
    Base.metadata,
    Column('design_id', Integer, ForeignKey('design_items.id'), primary_key=True),
    Column('style_id', Integer, ForeignKey('style_tags.id'), primary_key=True)
)

class UserPreference(Base):
    """
    Stores the user's finalized structured taste profile.
    """
    __tablename__ = 'user_preferences'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(String, unique=True, index=True, nullable=False) # Firebase UID
    selected_macro_styles = Column(ARRAY(Integer), nullable=False, default=[]) # Array of StyleTag IDs
    selected_micro_designs = Column(ARRAY(Integer), nullable=False, default=[]) # Array of DesignItem IDs
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    def __repr__(self):
        return f"<UserPreference(user_id='{self.user_id}')>"

class StyleTag(Base):
    """
    Represents a high-level style preference (e.g., Korean, Streetwear).
    """
    __tablename__ = 'style_tags'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)
    description = Column(String, nullable=True)
    icon_url = Column(String, nullable=True) # URL to an SVG or image icon

    designs = relationship("DesignItem", secondary=design_style_association_table, back_populates="style_tags")

    def __repr__(self):
        return f"<StyleTag(name='{self.name}')>"

class DesignItem(Base):
    """
    Represents a specific micro-design item with an image and vector embedding.
    """
    __tablename__ = 'design_items'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    image_url = Column(String, nullable=False) # URL to the dress preview image
    description = Column(String, nullable=True)
    embedding_vector = Column(ARRAY(Float), nullable=True) # Placeholder for actual vector data
    created_at = Column(DateTime, default=func.now(), nullable=False)
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now(), nullable=False)

    style_tags = relationship("StyleTag", secondary=design_style_association_table, back_populates="designs")

    def __repr__(self):
        return f"<DesignItem(name='{self.name}')>"