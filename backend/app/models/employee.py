from sqlalchemy import Boolean, Column, DateTime, ForeignKey, Integer, String, func
from app.db.base import Base


class Employee(Base):
    __tablename__ = "employees"

    id          = Column(Integer, primary_key=True)
    user_id     = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    full_name   = Column(String(100), nullable=False)
    job_title   = Column(String(100), nullable=False)
    department  = Column(String(100))
    slug        = Column(String(120), nullable=False, unique=True, index=True)
    photo_url   = Column(String)
    phone       = Column(String(30))
    email       = Column(String(150))
    is_active   = Column(Boolean, default=True, index=True)
    created_at  = Column(DateTime(timezone=True), server_default=func.now())
    updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
