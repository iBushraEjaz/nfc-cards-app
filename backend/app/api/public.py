from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import PlainTextResponse
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.employee import Employee
from app.models.company import Company
from app.schemas.schemas import PublicProfile

router = APIRouter(prefix="/staff", tags=["Public"])


async def _get_active_employee(slug: str, db: AsyncSession) -> Employee:
    result = await db.execute(
        select(Employee).where(Employee.slug == slug, Employee.is_active == True)
    )
    employee = result.scalar_one_or_none()
    if not employee:
        raise HTTPException(status_code=404, detail="Profile not found")
    return employee


async def _get_company(db: AsyncSession) -> Company:
    result = await db.execute(select(Company))
    company = result.scalar_one_or_none()
    if not company:
        raise HTTPException(status_code=404, detail="Company not configured")
    return company


@router.get("/{slug}", response_model=PublicProfile)
async def get_public_profile(slug: str, db: AsyncSession = Depends(get_db)):
    employee = await _get_active_employee(slug, db)
    company = await _get_company(db)
    return PublicProfile(
        full_name=employee.full_name,
        job_title=employee.job_title,
        department=employee.department,
        photo_url=employee.photo_url,
        phone=employee.phone,
        email=employee.email,
        company=company,
    )


@router.get("/{slug}/vcard", response_class=PlainTextResponse)
async def download_vcard(slug: str, db: AsyncSession = Depends(get_db)):
    employee = await _get_active_employee(slug, db)
    company = await _get_company(db)

    vcard = "\n".join([
        "BEGIN:VCARD",
        "VERSION:3.0",
        f"FN:{employee.full_name}",
        f"TITLE:{employee.job_title}",
        f"ORG:{company.name}" + (f";{employee.department}" if employee.department else ""),
        f"TEL:{employee.phone}" if employee.phone else "",
        f"EMAIL:{employee.email}" if employee.email else "",
        f"URL:{company.website}" if company.website else "",
        "END:VCARD",
    ])

    return PlainTextResponse(
        content=vcard,
        media_type="text/vcard",
        headers={"Content-Disposition": f'attachment; filename="{slug}.vcf"'},
    )
