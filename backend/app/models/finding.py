"""Finding model."""

from sqlalchemy import Column, Integer, String, ForeignKey, Enum as SQLEnum, JSON
from sqlalchemy.orm import relationship
from app.db.base import Base
from app.utils.enums import Severity


class Finding(Base):
    """Finding model for storing security findings."""
    __tablename__ = "findings"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(String, ForeignKey("scans.scan_id"), nullable=False, index=True)
    resource_type = Column(String, nullable=False)
    resource_id = Column(String, nullable=False)
    affected_asset = Column(String, nullable=False)
    issue = Column(String, nullable=False)
    severity = Column(SQLEnum(Severity), nullable=False)
    file_path = Column(String, nullable=True)
    recommendation = Column(String, nullable=False)
    auto_fix = Column(String, nullable=True)
    category = Column(String, nullable=False)
    file_type = Column(String, nullable=True)
    benchmark = Column(String, nullable=True)
    compliance_mappings = Column(JSON, nullable=True)  # Stores CIS/NIST mappings

    # Relationship
    scan = relationship("Scan", back_populates="findings")
