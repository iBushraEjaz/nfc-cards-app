from sqlalchemy import Column, DateTime, Integer, String, func
from app.db.base import Base


class Company(Base):
    __tablename__ = "company"

    id          = Column(Integer, primary_key=True)
    name        = Column(String(100), nullable=False)
    logo_url    = Column(String)
    website     = Column(String)
    linkedin    = Column(String)
    instagram   = Column(String)
    twitter     = Column(String)
    whatsapp    = Column(String)
    updated_at  = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
