from sqlalchemy import Boolean, Column, DateTime, Integer, String, func
from app.db.base import Base


class User(Base):
    __tablename__ = "users"

    id              = Column(Integer, primary_key=True)
    email           = Column(String(150), nullable=False, unique=True, index=True)
    hashed_password = Column(String, nullable=False)
    role            = Column(String(20), nullable=False)   # 'admin' | 'employee'
    is_active       = Column(Boolean, default=True)
    created_at      = Column(DateTime(timezone=True), server_default=func.now())
