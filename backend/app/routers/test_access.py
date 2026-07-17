from fastapi import APIRouter, Depends

from app.core.security import require_admin, require_customer, require_vendor
from app.models.user import User


router = APIRouter(prefix="/test-access", tags=["Test Access"])


@router.get("/admin")
def admin_only(current_user: User = Depends(require_admin)):
    return {"message": f"Welcome Admin {current_user.full_name}"}


@router.get("/vendor")
def vendor_only(current_user: User = Depends(require_vendor)):
    return {"message": f"Welcome Vendor {current_user.full_name}"}


@router.get("/customer")
def customer_only(current_user: User = Depends(require_customer)):
    return {"message": f"Welcome Customer {current_user.full_name}"}