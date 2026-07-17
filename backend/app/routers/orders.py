from collections import defaultdict
from decimal import Decimal
import random

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from app.core.security import require_customer, require_vendor, require_admin
from app.dependencies.db import get_db
from app.models.cart import Cart
from app.models.cart_item import CartItem
from app.models.order import Order, VendorOrder, OrderItem
from app.models.product import Product
from app.models.user import User
from app.models.vendor import Vendor
from app.schemas.order import OrderResponse, VendorOrderStatusUpdate
from app.utils.enums import OrderStatus, PaymentStatus

router = APIRouter(prefix="/orders", tags=["Orders"])


def get_customer_cart(db: Session, customer_id: int) -> Cart:
    cart = db.query(Cart).filter(Cart.customer_id == customer_id).first()

    if not cart:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Cart not found"
        )

    return cart


def refresh_parent_order_status(order: Order) -> None:
    vendor_statuses = [vendor_order.status for vendor_order in order.vendor_orders]

    if not vendor_statuses:
        return

    if all(status == OrderStatus.DELIVERED for status in vendor_statuses):
        order.status = OrderStatus.DELIVERED
    elif all(status in [OrderStatus.SHIPPED, OrderStatus.DELIVERED] for status in vendor_statuses):
        order.status = OrderStatus.SHIPPED
    elif all(status in [OrderStatus.PAID, OrderStatus.SHIPPED, OrderStatus.DELIVERED] for status in vendor_statuses):
        order.status = OrderStatus.PAID
    else:
        order.status = OrderStatus.PENDING


@router.post("/checkout", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def checkout(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_customer)
):
    cart = get_customer_cart(db, current_user.id)

    cart_items = (
        db.query(CartItem)
        .filter(CartItem.cart_id == cart.id)
        .all()
    )

    if not cart_items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cart is empty"
        )

    vendor_grouped_items = defaultdict(list)
    total_amount = Decimal("0.00")

    for cart_item in cart_items:
        product = db.query(Product).filter(Product.id == cart_item.product_id).first()

        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product with id {cart_item.product_id} not found"
            )

        if not product.is_active:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Product '{product.name}' is not active"
            )

        if product.stock < cart_item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Not enough stock for product '{product.name}'"
            )

        vendor_grouped_items[product.vendor_id].append((cart_item, product))
        total_amount += Decimal(product.price) * cart_item.quantity

    new_order = Order(
        customer_id=current_user.id,
        total_amount=total_amount,
        status=OrderStatus.PENDING,
        payment_status=PaymentStatus.PENDING
    )

    db.add(new_order)
    db.flush()

    for vendor_id, items in vendor_grouped_items.items():
        vendor_subtotal = Decimal("0.00")

        for cart_item, product in items:
            vendor_subtotal += Decimal(product.price) * cart_item.quantity

        vendor_order = VendorOrder(
            order_id=new_order.id,
            vendor_id=vendor_id,
            subtotal=vendor_subtotal,
            status=OrderStatus.PENDING
        )

        db.add(vendor_order)
        db.flush()

        for cart_item, product in items:
            order_item = OrderItem(
                vendor_order_id=vendor_order.id,
                product_id=product.id,
                quantity=cart_item.quantity,
                unit_price=product.price
            )
            db.add(order_item)

    payment_success = random.choice([True, False])

    if payment_success:
        new_order.payment_status = PaymentStatus.SUCCESS
        new_order.status = OrderStatus.PAID

        for vendor_order in new_order.vendor_orders:
            vendor_order.status = OrderStatus.PAID

        for cart_item in cart_items:
            product = db.query(Product).filter(Product.id == cart_item.product_id).first()
            product.stock -= cart_item.quantity

        db.query(CartItem).filter(CartItem.cart_id == cart.id).delete()

    else:
        new_order.payment_status = PaymentStatus.FAILED
        new_order.status = OrderStatus.PENDING

    db.commit()
    db.refresh(new_order)

    return new_order


@router.get("/my-orders", response_model=list[OrderResponse])
def get_my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_customer)
):
    orders = db.query(Order).filter(Order.customer_id == current_user.id).all()
    return orders


@router.get("/vendor", response_model=list[OrderResponse])
def get_vendor_orders(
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


@router.patch("/vendor-orders/{vendor_order_id}/ship")
def mark_vendor_order_shipped(
    vendor_order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_vendor)
):
    vendor = db.query(Vendor).filter(Vendor.user_id == current_user.id).first()

    if not vendor:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor profile not found"
        )

    vendor_order = (
        db.query(VendorOrder)
        .filter(
            VendorOrder.id == vendor_order_id,
            VendorOrder.vendor_id == vendor.id
        )
        .first()
    )

    if not vendor_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor order not found"
        )

    if vendor_order.status != OrderStatus.PAID:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only paid vendor orders can be marked as shipped"
        )

    vendor_order.status = OrderStatus.SHIPPED
    refresh_parent_order_status(vendor_order.order)

    db.commit()
    db.refresh(vendor_order)

    return {
        "message": "Vendor order marked as shipped",
        "vendor_order_id": vendor_order.id,
        "status": vendor_order.status
    }


@router.patch("/admin/vendor-orders/{vendor_order_id}/deliver")
def mark_vendor_order_delivered(
    vendor_order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    vendor_order = db.query(VendorOrder).filter(VendorOrder.id == vendor_order_id).first()

    if not vendor_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Vendor order not found"
        )

    if vendor_order.status != OrderStatus.SHIPPED:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only shipped vendor orders can be marked as delivered"
        )

    vendor_order.status = OrderStatus.DELIVERED
    refresh_parent_order_status(vendor_order.order)

    db.commit()
    db.refresh(vendor_order)

    return {
        "message": "Vendor order marked as delivered",
        "vendor_order_id": vendor_order.id,
        "status": vendor_order.status
    }


@router.get("/", response_model=list[OrderResponse])
def get_all_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin)
):
    orders = db.query(Order).all()
    return orders