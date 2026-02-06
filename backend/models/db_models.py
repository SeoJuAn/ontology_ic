"""
SQLAlchemy ORM Models for PostgreSQL
"""
from sqlalchemy import Column, String, Text, Integer, Float, Boolean, DateTime, ForeignKey, JSON, Enum as SQLEnum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from datetime import datetime
import enum

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from database import Base


# ============ Enums ============

class PatternType(str, enum.Enum):
    N_WAY_MATCHING = "N-Way Matching"
    APPROVAL_CHECK = "Approval Check"
    PERIOD_CUTOFF = "Period Cutoff"
    SYSTEM_AUTO_CONTROL = "System Auto Control"
    ANALYTICAL_REVIEW = "Analytical Review"
    ACCESS_CONTROL = "Access Control"
    RECONCILIATION = "Reconciliation"


class CheckMethodType(str, enum.Enum):
    AMOUNT_MATCHING = "amount_matching"
    EXISTENCE_CHECK = "existence_check"
    DATE_COMPARISON = "date_comparison"
    AUTHORITY_CHECK = "authority_check"
    COMPLETENESS_CHECK = "completeness_check"
    CALCULATION_VERIFY = "calculation_verify"
    SYSTEM_CONFIG_CHECK = "system_config_check"
    VARIANCE_ANALYSIS = "variance_analysis"
    ACCESS_REVIEW = "access_review"
    SOD_CHECK = "sod_check"
    BALANCE_RECONCILE = "balance_reconcile"


class RCMStatus(str, enum.Enum):
    DRAFT = "draft"
    ACTIVE = "active"
    UNDER_REVIEW = "under_review"
    DEPRECATED = "deprecated"


class ControlType(str, enum.Enum):
    PREVENTIVE = "preventive"
    DETECTIVE = "detective"


class FrequencyType(str, enum.Enum):
    DAILY = "daily"
    WEEKLY = "weekly"
    MONTHLY = "monthly"
    QUARTERLY = "quarterly"
    ANNUALLY = "annually"
    PER_TRANSACTION = "per_transaction"


class AutomationLevel(str, enum.Enum):
    MANUAL = "manual"
    IT_DEPENDENT = "it_dependent"
    AUTOMATED = "automated"


# ============ Models ============

class Pattern(Base):
    """Control Pattern Template"""
    __tablename__ = "patterns"
    
    id = Column(String(50), primary_key=True)  # P-001, P-002, etc.
    name = Column(String(200), nullable=False)
    name_ko = Column(String(200))  # Korean name
    description = Column(Text)
    description_ko = Column(Text)  # Korean description
    
    # Pattern parameters schema (JSON)
    parameters_schema = Column(JSON, default={})
    
    # Timestamps
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    checkpoints = relationship("PatternCheckpoint", back_populates="pattern", cascade="all, delete-orphan")
    rcms = relationship("RCM", back_populates="pattern")


class PatternCheckpoint(Base):
    """CheckPoint Template belonging to a Pattern"""
    __tablename__ = "pattern_checkpoints"
    
    id = Column(String(50), primary_key=True)  # CP-001-01, etc.
    pattern_id = Column(String(50), ForeignKey("patterns.id", ondelete="CASCADE"), nullable=False)
    
    name = Column(String(200), nullable=False)
    name_ko = Column(String(200))
    description = Column(Text)
    description_ko = Column(Text)
    
    check_method = Column(String(50), nullable=False)  # amount_matching, existence_check, etc.
    target_field = Column(String(200))  # Field to check
    pass_criteria = Column(Text)  # Criteria for pass
    pass_criteria_ko = Column(Text)
    
    is_optional = Column(Boolean, default=False)
    is_default_enabled = Column(Boolean, default=True)
    display_order = Column(Integer, default=0)
    
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    pattern = relationship("Pattern", back_populates="checkpoints")


class EvidenceType(Base):
    """Evidence Type Definition"""
    __tablename__ = "evidence_types"
    
    id = Column(String(50), primary_key=True)
    name = Column(String(200), nullable=False)
    name_ko = Column(String(200))
    description = Column(Text)
    expected_format = Column(String(50))  # PDF, Excel, Image, etc.
    
    created_at = Column(DateTime, default=func.now())


class RCM(Base):
    """Risk Control Matrix - Main entity"""
    __tablename__ = "rcms"
    
    id = Column(String(50), primary_key=True)  # RCM-AR-001, etc.
    
    # Basic info
    name = Column(String(300), nullable=False)
    description = Column(Text)
    objective = Column(Text)
    
    # Control attributes
    control_type = Column(String(20))  # preventive, detective
    frequency = Column(String(20))  # daily, weekly, monthly, etc.
    automation_level = Column(String(20))  # manual, it_dependent, automated
    
    # Pattern reference
    pattern_id = Column(String(50), ForeignKey("patterns.id"))
    pattern_parameters = Column(JSON, default={})  # Actual parameter values
    
    # Process & Risk
    process_name = Column(String(200))
    process_id = Column(String(50))
    risk_description = Column(Text)
    risk_category = Column(String(50))
    risk_level = Column(String(20))  # high, medium, low
    
    # Assignment
    department = Column(String(100))
    owner = Column(String(100))
    
    # Status
    status = Column(String(20), default="draft")
    
    # Original input (for reference)
    original_input = Column(Text)  # Natural language input
    llm_analysis = Column(JSON)  # LLM analysis result
    
    # Timestamps
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    pattern = relationship("Pattern", back_populates="rcms")
    checkpoints = relationship("RCMCheckpoint", back_populates="rcm", cascade="all, delete-orphan")
    required_evidences = relationship("RCMEvidence", back_populates="rcm", cascade="all, delete-orphan")


class RCMCheckpoint(Base):
    """CheckPoint instance for a specific RCM"""
    __tablename__ = "rcm_checkpoints"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    rcm_id = Column(String(50), ForeignKey("rcms.id", ondelete="CASCADE"), nullable=False)
    
    # Reference to pattern checkpoint (optional)
    pattern_checkpoint_id = Column(String(50), ForeignKey("pattern_checkpoints.id"))
    
    name = Column(String(200), nullable=False)
    name_ko = Column(String(200))
    description = Column(Text)
    
    check_method = Column(String(50), nullable=False)
    target_field = Column(String(200))
    pass_criteria = Column(Text)
    
    is_enabled = Column(Boolean, default=True)
    display_order = Column(Integer, default=0)
    
    # Custom parameters for this RCM
    parameters = Column(JSON, default={})
    
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    rcm = relationship("RCM", back_populates="checkpoints")


class RCMEvidence(Base):
    """Required Evidence for a specific RCM"""
    __tablename__ = "rcm_evidences"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    rcm_id = Column(String(50), ForeignKey("rcms.id", ondelete="CASCADE"), nullable=False)
    
    evidence_type_id = Column(String(50), ForeignKey("evidence_types.id"))
    name = Column(String(200), nullable=False)
    description = Column(Text)
    is_required = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    rcm = relationship("RCM", back_populates="required_evidences")
