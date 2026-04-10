from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.employee import Employee
from app.models.user import User
from app.models.company import Company
from app.schemas.schemas import (
    CompanyOut, CompanyUpdate,
    EmployeeCreate, EmployeeOut, EmployeeUpdate,
)
from app.core.security import require_admin, hash_password
from app.utils.slug import slugify
from app.utils.image import save_profile_image

router = APIRouter(prefix="/admin", tags=["Admin"])


# ── Company ──────────────────────────────────────────────────
@router.get("/company", response_model=CompanyOut)
async def get_company(db: AsyncSession = Depends(get_db), _=Depends(require_admin)):
    result = await db.execute(select(Company))
    company = result.scalar_one_or_none()
    if not company:
        raise HTTPException(status_code=404, detail="Company not configured")
    return company


@router.patch("/company", response_model=CompanyOut)
async def update_company(
    payload: CompanyUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_admin),
):
    result = await db.execute(select(Company))
    company = result.scalar_one_or_none()
    if not company:
        raise HTTPException(status_code=404, detail="Company not configured")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(company, field, value)

    await db.commit()
    await db.refresh(company)
    return company


@router.post("/company/logo", response_model=CompanyOut)
async def upload_company_logo(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    _=Depends(require_admin),
):
    result = await db.execute(select(Company))
    company = result.scalar_one_or_none()
    if not company:
        raise HTTPException(status_code=404, detail="Company not configured")

    url = save_profile_image(await file.read(), file.content_type)
    company.logo_url = url
    await db.commit()
    await db.refresh(company)
    return company


# ── Employees ────────────────────────────────────────────────
@router.get("/employees", response_model=list[EmployeeOut])
async def list_employees(db: AsyncSession = Depends(get_db), _=Depends(require_admin)):
    result = await db.execute(select(Employee))
    return result.scalars().all()


@router.post("/employees", response_model=EmployeeOut, status_code=status.HTTP_201_CREATED)
async def create_employee(
    payload: EmployeeCreate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_admin),
):
    # Create user account
    user = User(
        email=payload.email,
        hashed_password=hash_password(payload.password),
        role="employee",
    )
    db.add(user)
    await db.flush()  # get user.id without committing

    # Generate unique slug
    base_slug = slugify(payload.full_name)
    slug = base_slug
    counter = 1
    while (await db.execute(select(Employee).where(Employee.slug == slug))).scalar_one_or_none():
        slug = f"{base_slug}-{counter}"
        counter += 1

    employee = Employee(
        user_id=user.id,
        full_name=payload.full_name,
        job_title=payload.job_title,
        department=payload.department,
        phone=payload.phone,
        email=payload.email,
        slug=slug,
    )
    db.add(employee)
    await db.commit()
    await db.refresh(employee)
    return employee


@router.patch("/employees/{employee_id}", response_model=EmployeeOut)
async def update_employee(
    employee_id: int,
    payload: EmployeeUpdate,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_admin),
):
    result = await db.execute(select(Employee).where(Employee.id == employee_id))
    employee = result.scalar_one_or_none()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(employee, field, value)

    await db.commit()
    await db.refresh(employee)
    return employee


@router.delete("/employees/{employee_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_employee(
    employee_id: int,
    db: AsyncSession = Depends(get_db),
    _=Depends(require_admin),
):
    result = await db.execute(select(Employee).where(Employee.id == employee_id))
    employee = result.scalar_one_or_none()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee not found")

    await db.delete(employee)
    await db.commit()
