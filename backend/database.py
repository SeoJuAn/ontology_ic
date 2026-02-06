"""
PostgreSQL Database Configuration using SQLAlchemy
"""
from sqlalchemy import create_engine, MetaData
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from config import settings

# Create engine
engine = create_engine(
    settings.database_url,
    pool_pre_ping=True,
    pool_size=5,
    max_overflow=10,
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create metadata with schema
metadata = MetaData(schema=settings.DB_SCHEMA)

# Create base class for models
Base = declarative_base(metadata=metadata)


def get_db():
    """Dependency for getting database sessions"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Initialize database tables"""
    # Import all models to register them
    from models import db_models  # noqa
    
    # Create schema if not exists
    with engine.connect() as conn:
        conn.execute(f"CREATE SCHEMA IF NOT EXISTS {settings.DB_SCHEMA}")
        conn.commit()
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
