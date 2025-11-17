from pydantic import BaseModel, EmailStr, validator
from typing import Optional, List
from enum import Enum


class UserCreate(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    email: EmailStr
    is_active: bool

    class Config:
        orm_mode = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    email: Optional[str] = None


# Product / Inventory Schemas
class ProductBase(BaseModel):
    name: str
    sku: str
    description: Optional[str] = None
    price: float
    cost: Optional[float] = 0.0
    category: Optional[str] = None


class ProductCreate(ProductBase):
    pass


class ProductOut(ProductBase):
    id: int
    is_active: bool

    class Config:
        orm_mode = True


class InventoryBase(BaseModel):
    product_id: int
    warehouse_location: Optional[str] = None
    quantity_available: int = 0
    quantity_reserved: int = 0
    reorder_level: int = 0
    reorder_quantity: int = 0


class InventoryCreate(InventoryBase):
    pass


class InventoryOut(InventoryBase):
    id: int

    class Config:
        orm_mode = True


class StockMovementBase(BaseModel):
    product_id: int
    movement_type: str
    quantity: int
    reference_id: Optional[str] = None
    warehouse_location: Optional[str] = None
    notes: Optional[str] = None
    created_by: Optional[str] = None


class StockMovementCreate(StockMovementBase):
    pass


class StockMovementOut(StockMovementBase):
    id: int
    created_at: Optional[str] = None

    class Config:
        orm_mode = True


class OrderStatus(str, Enum):
    pending = "pending"
    confirmed = "confirmed"
    shipped = "shipped"
    delivered = "delivered"
    cancelled = "cancelled"


### Orders
class OrderItemBase(BaseModel):
    product_id: int
    quantity: int
    unit_price: float


class OrderItemCreate(OrderItemBase):
    @validator("quantity")
    def quantity_must_be_positive(cls, v):
        if v <= 0:
            raise ValueError("quantity must be > 0")
        return v


class OrderItemOut(OrderItemBase):
    id: int
    subtotal: float

    class Config:
        orm_mode = True


class OrderBase(BaseModel):
    customer_name: Optional[str] = None
    customer_email: Optional[EmailStr] = None
    notes: Optional[str] = None


class OrderCreate(OrderBase):
    items: List[OrderItemCreate]

    @validator("items")
    def items_not_empty(cls, v):
        if not v or len(v) == 0:
            raise ValueError("order must contain at least one item")
        return v


class OrderOut(OrderBase):
    id: int
    order_number: str
    status: OrderStatus
    total_amount: float
    created_at: Optional[str] = None
    items: List[OrderItemOut] = []

    class Config:
        orm_mode = True


### Orders
class OrderItemBase(BaseModel):
    product_id: int
    quantity: int
    unit_price: float


class OrderItemCreate(OrderItemBase):
    pass


class OrderItemOut(OrderItemBase):
    id: int
    subtotal: float

    class Config:
        orm_mode = True


class OrderBase(BaseModel):
    customer_name: Optional[str] = None
    customer_email: Optional[EmailStr] = None
    notes: Optional[str] = None


class OrderCreate(OrderBase):
    items: list[OrderItemCreate]


class OrderOut(OrderBase):
    id: int
    order_number: str
    status: str
    total_amount: float
    created_at: Optional[str] = None
    items: list[OrderItemOut] = []

    class Config:
        orm_mode = True
