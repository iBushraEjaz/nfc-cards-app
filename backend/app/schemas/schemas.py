from __future__ import annotations
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr, field_validator
import re


# ── Auth ─────────────────────────────────────────────────────
class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


# ── Company ──────────────────────────────────────────────────
class CompanyUpdate(BaseModel):
    name:       Optional[str] = None
    website:    Optional[str] = None
    linkedin:   Optional[str] = None
    instagram:  Optional[str] = None
    twitter:    Optional[str] = None
    whatsapp:   Optional[str] = None


class CompanyOut(CompanyUpdate):
    id:         int
    logo_url:   Optional[str] = None
    updated_at: datetime

    model_config = {"from_attributes": True}


# ── Employee ─────────────────────────────────────────────────
class EmployeeCreate(BaseModel):
    full_name:  str
    job_title:  str
    department: Optional[str] = None
    phone:      Optional[str] = None
    email:      Optional[EmailStr] = None
    password:   str                     # initial login password for the employee


class EmployeeUpdate(BaseModel):
    job_title:  Optional[str] = None
    department: Optional[str] = None
    phone:      Optional[str] = None
    is_active:  Optional[bool] = None


class EmployeeOut(BaseModel):
    id:         int
    full_name:  str
    job_title:  str
    department: Optional[str] = None
    slug:       str
    photo_url:  Optional[str] = None
    phone:      Optional[str] = None
    email:      Optional[str] = None
    is_active:  bool
    created_at: datetime

    model_config = {"from_attributes": True}


# ── Public profile (NFC landing page) ────────────────────────
class PublicProfile(BaseModel):
    full_name:  str
    job_title:  str
    department: Optional[str] = None
    photo_url:  Optional[str] = None
    phone:      Optional[str] = None
    email:      Optional[str] = None
    company:    CompanyOut

    model_config = {"from_attributes": True}
