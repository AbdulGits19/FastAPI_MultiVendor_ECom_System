from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, ConfigDict

from app.utils.enums import OrderStatus, PaymentStatus


class OrderItemResponse(BaseModel):
    id: int
    product_id: int
    quantity: int
    unit_price: Decimal

    model_config = ConfigDict(from_attributes=True)


class VendorOrderResponse(BaseModel):
    id: int
    vendor_id: int
    subtotal: Decimal
    status: OrderStatus
    created_at: datetime
    items: list[OrderItemResponse]

    model_config = ConfigDict(from_attributes=True)


class VendorOrderStatusUpdate(BaseModel):
    status: OrderStatus


class OrderResponse(BaseModel):
    id: int
    customer_id: int
    total_amount: Decimal
    status: OrderStatus
    payment_status: PaymentStatus
    created_at: datetime
    vendor_orders: list[VendorOrderResponse]

    model_config = ConfigDict(from_attributes=True)