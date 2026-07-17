from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import require_vendor
from app.dependencies.db import get_db
from app.models.order import Order, VendorOrder
from app.models.product import Product
from app.models.user import User
from app.models.vendor import Vendor
from app.schemas.order import OrderResponse
from app.schemas.product import ProductResponse

router = APIRouter(prefix="/vendors", tags=["Vendors"])


@router.get("/me")
def get_my_vendor_profile(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vendor)
):
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()

    if not vendor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor profile not found"
        )

    return {
        "id": vendor.id,
        "user_id": vendor.user_id,
        "store_name": vendor.store_name,
        "approval_status": vendor.approval_status,
        "created_at": vendor.created_at
    }


@router.get("/me/products", response_model=list[ProductResponse])
def get_my_products(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vendor)
):
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()

    if not vendor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor profile not found"
        )

    products = db.query(Product).filter(Product.vendor_id == vendor.id).all()
    return products


@router.get("/me/orders", response_model=list[OrderResponse])
def get_my_vendor_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vendor)
):
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()

    if not vendor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor profile not found"
        )

    vendor_orders = db.query(VendorOrder).filter(VendorOrder.vendor_id == vendor.id).all()
    parent_order_ids = [vendor_order.order_id for vendor_order in vendor_orders]

    if not parent_order_ids:
        return []

    orders = db.query(Order).filter(Order.id.in_(parent_order_ids)).all()
    return orders