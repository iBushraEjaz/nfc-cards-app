from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.db.session import get_db
from app.models.employee import Employee
from app.models.user import User
from app.schemas.schemas import EmployeeOut
from app.core.security import get_current_user
from app.utils.image import save_profile_image

router = APIRouter(prefix="/employee", tags=["Employee"])


async def _get_employee_for_user(user: User, db: AsyncSession) -> Employee:
    result = await db.execute(select(Employee).where(Employee.user_id == user.id))
    employee = result.scalar_one_or_none()
    if not employee:
        raise HTTPException(status_code=404, detail="Employee profile not found")
    return employee


@router.get("/me", response_model=EmployeeOut)
async def get_my_profile(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return await _get_employee_for_user(user, db)


@router.post("/me/photo", response_model=EmployeeOut)
async def upload_my_photo(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    employee = await _get_employee_for_user(user, db)
    employee.photo_url = save_profile_image(await file.read(), file.content_type)
    await db.commit()
    await db.refresh(employee)
    return employee
