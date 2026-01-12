"""Scan model."""

from sqlalchemy import Column, String, Integer, DateTime, JSON, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base import Base
from app.utils.enums import CloudProvider, ScanStatus


class Scan(Base):
    """Scan model for storing scan metadata."""
    __tablename__ = "scans"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(String, unique=True, index=True, nullable=False)
    cloud = Column(SQLEnum(CloudProvider), nullable=False)
    status = Column(SQLEnum(ScanStatus), default=ScanStatus.PENDING, nullable=False)
    timestamp = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    summary = Column(JSON, nullable=True)  # Stores summary dict
    findings = relationship("Finding", back_populates="scan", cascade="all, delete-orphan")
    findings_by_category = Column(JSON, nullable=True) # Stores findings by category dict
    warnings = Column(JSON, nullable=True)  # Stores warnings list
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
