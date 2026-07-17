from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import require_admin
from app.dependencies.db import get_db
from app.models.product import Product
from app.models.user import User
from app.models.vendor import Vendor
from app.schemas.product import ProductResponse
from app.utils.enums import VendorApprovalStatus

router = APIRouter(prefix="/admin", tags=["Admin"])


@router.get("/overview")
def get_admin_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    vendors = db.query(Vendor).all()
    products = db.query(Product).all()

    pending_vendors = sum(
        1 for vendor in vendors
        if vendor.approval_status == VendorApprovalStatus.PENDING
    )
    approved_vendors = sum(
        1 for vendor in vendors
        if vendor.approval_status == VendorApprovalStatus.APPROVED
    )
    total_stock_units = sum((product.stock or 0) for product in products)
    inventory_value = sum((product.price or 0) * (product.stock or 0) for product in products)

    return {
        "vendor_count": len(vendors),
        "approved_vendors": approved_vendors,
        "pending_vendors": pending_vendors,
        "product_count": len(products),
        "total_stock_units": total_stock_units,
        "inventory_value": inventory_value,
    }





@router.get("/vendors")
def get_all_vendors(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    rows = (
        db.query(Vendor, User)
        .join(User, Vendor.user_id == User.id)
        .all()
    )

    return [
        {
            "id": vendor.id,
            "user_id": vendor.user_id,
            "store_name": vendor.store_name,
            "approval_status": vendor.approval_status,
            "created_at": vendor.created_at,
            "name": getattr(user, "full_name", None) or getattr(user, "name", None),
            "email": user.email,
        }
        for vendor, user in rows
    ]

@router.get("/products", response_model=list[ProductResponse])
def get_all_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    products = db.query(Product).all()
    return products


@router.patch("/vendors/{vendor_id}/approve")
def approve_vendor(
    vendor_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    vendor = db.query(Vendor).filter(Vendor.id == vendor_id).first()

    if not vendor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor not found"
        )

    if vendor.approval_status == VendorApprovalStatus.APPROVED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Vendor is already approved"
        )

    vendor.approval_status = VendorApprovalStatus.APPROVED
    db.commit()
    db.refresh(vendor)

    return {
        "message": "Vendor approved successfully",
        "vendor_id": vendor.id,
        "approval_status": vendor.approval_status
    }