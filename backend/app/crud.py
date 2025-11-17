from sqlalchemy.orm import Session
from . import models, schemas
from passlib.context import CryptContext

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")


def get_user_by_email(db: Session, email: str):
    return db.query(models.User).filter(models.User.email == email).first()


def create_user(db: Session, user: schemas.UserCreate):
    hashed = pwd_context.hash(user.password)
    db_user = models.User(email=user.email, hashed_password=hashed)
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user


def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)


def authenticate_user(db: Session, email: str, password: str):
    user = get_user_by_email(db, email)
    if not user:
        return None
    if not verify_password(password, user.hashed_password):
        return None
    return user


# ---- Products CRUD ----
def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()


def get_product_by_sku(db: Session, sku: str):
    return db.query(models.Product).filter(models.Product.sku == sku).first()


from sqlalchemy import asc, desc


def get_products(db: Session, skip: int = 0, limit: int = 100, *, filter_name: str | None = None, filter_sku: str | None = None, filter_category: str | None = None, is_active: bool | None = None, sort_by: str = "id", sort_dir: str = "asc"):
    q = db.query(models.Product)
    if filter_name:
        q = q.filter(models.Product.name.ilike(f"%{filter_name}%"))
    if filter_sku:
        q = q.filter(models.Product.sku.ilike(f"%{filter_sku}%"))
    if filter_category:
        q = q.filter(models.Product.category == filter_category)
    if is_active is not None:
        q = q.filter(models.Product.is_active == bool(is_active))

    # sorting
    sort_col = getattr(models.Product, sort_by, None)
    if sort_col is None:
        sort_col = models.Product.id
    q = q.order_by(asc(sort_col) if sort_dir.lower() == "asc" else desc(sort_col))

    return q.offset(skip).limit(limit).all()


def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(
        name=product.name,
        sku=product.sku,
        description=product.description,
        price=product.price,
        cost=product.cost,
        category=product.category,
    )
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def update_product(db: Session, product_id: int, data: dict):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    for key, value in data.items():
        if hasattr(db_product, key):
            setattr(db_product, key, value)
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


def deactivate_product(db: Session, product_id: int):
    db_product = get_product(db, product_id)
    if not db_product:
        return None
    db_product.is_active = False
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product


# ---- Inventory CRUD ----
def create_inventory(db: Session, inv: schemas.InventoryCreate):
    db_inv = models.Inventory(
        product_id=inv.product_id,
        warehouse_location=inv.warehouse_location,
        quantity_available=inv.quantity_available,
        quantity_reserved=inv.quantity_reserved,
        reorder_level=inv.reorder_level,
        reorder_quantity=inv.reorder_quantity,
    )
    db.add(db_inv)
    db.commit()
    db.refresh(db_inv)
    return db_inv


def get_inventory(db: Session, inv_id: int):
    return db.query(models.Inventory).filter(models.Inventory.id == inv_id).first()


def get_inventory_for_product(db: Session, product_id: int):
    return db.query(models.Inventory).filter(models.Inventory.product_id == product_id).all()


def list_inventories(db: Session, skip: int = 0, limit: int = 100, *, product_id: int | None = None, warehouse_location: str | None = None, low_stock_threshold: int | None = None, sort_by: str = "id", sort_dir: str = "asc"):
    q = db.query(models.Inventory)
    if product_id is not None:
        q = q.filter(models.Inventory.product_id == product_id)
    if warehouse_location:
        q = q.filter(models.Inventory.warehouse_location.ilike(f"%{warehouse_location}%"))
    if low_stock_threshold is not None:
        q = q.filter(models.Inventory.quantity_available <= int(low_stock_threshold))

    sort_col = getattr(models.Inventory, sort_by, None)
    if sort_col is None:
        sort_col = models.Inventory.id
    q = q.order_by(asc(sort_col) if sort_dir.lower() == "asc" else desc(sort_col))

    return q.offset(skip).limit(limit).all()


def update_inventory(db: Session, inv_id: int, data: dict):
    db_inv = get_inventory(db, inv_id)
    if not db_inv:
        return None
    for key, value in data.items():
        if hasattr(db_inv, key):
            setattr(db_inv, key, value)
    db.add(db_inv)
    db.commit()
    db.refresh(db_inv)
    return db_inv


def record_stock_movement(db: Session, mv: schemas.StockMovementCreate):
    db_mv = models.StockMovement(
        product_id=mv.product_id,
        movement_type=mv.movement_type,
        quantity=mv.quantity,
        reference_id=mv.reference_id,
        warehouse_location=mv.warehouse_location,
        notes=mv.notes,
        created_by=mv.created_by,
    )
    db.add(db_mv)
    db.commit()
    db.refresh(db_mv)
    return db_mv


def adjust_inventory(db: Session, inv_id: int, delta: int, movement_type: str = "adjustment", reference_id: str | None = None, created_by: str | None = None):
    db_inv = get_inventory(db, inv_id)
    if not db_inv:
        return None
    # apply adjustment to available quantity
    db_inv.quantity_available = (db_inv.quantity_available or 0) + int(delta)
    if db_inv.quantity_available < 0:
        db_inv.quantity_available = 0
    db.add(db_inv)
    db.commit()
    db.refresh(db_inv)

    # record movement
    mv = schemas.StockMovementCreate(
        product_id=db_inv.product_id,
        movement_type=movement_type,
        quantity=delta,
        reference_id=reference_id,
        warehouse_location=db_inv.warehouse_location,
        created_by=created_by,
    )
    record_stock_movement(db, mv)
    return db_inv


def get_low_stock(db: Session, threshold: int = 10):
    return db.query(models.Inventory).filter(models.Inventory.quantity_available <= threshold).all()


def list_stock_movements(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.StockMovement).offset(skip).limit(limit).all()


# ---- Orders ----
import uuid


def _generate_order_number() -> str:
    # simple unique order number
    return str(uuid.uuid4())[:8].upper()


def create_order(db: Session, order_in: schemas.OrderCreate):
    # compute totals
    total = 0.0
    db_order = models.Order(
        order_number=_generate_order_number(),
        customer_name=order_in.customer_name,
        customer_email=str(order_in.customer_email) if order_in.customer_email else None,
        status="pending",
        notes=order_in.notes,
    )
    db.add(db_order)
    db.flush()  # to get id

    for it in order_in.items:
        subtotal = float(it.unit_price) * int(it.quantity)
        total += subtotal
        db_item = models.OrderItem(
            order_id=db_order.id,
            product_id=it.product_id,
            quantity=it.quantity,
            unit_price=it.unit_price,
            subtotal=subtotal,
        )
        db.add(db_item)

    db_order.total_amount = total
    db.add(db_order)
    db.commit()
    db.refresh(db_order)
    return db_order


def get_order(db: Session, order_id: int):
    return db.query(models.Order).filter(models.Order.id == order_id).first()


def list_orders(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Order).offset(skip).limit(limit).all()


def list_orders_filtered(db: Session, skip: int = 0, limit: int = 100, *, status: str | None = None, customer_email: str | None = None, start_date: str | None = None, end_date: str | None = None, sort_by: str = "id", sort_dir: str = "asc"):
    q = db.query(models.Order)
    if status:
        q = q.filter(models.Order.status == status)
    if customer_email:
        q = q.filter(models.Order.customer_email.ilike(f"%{customer_email}%"))
    from sqlalchemy import text
    # simple date filtering by created_at (assumes YYYY-MM-DD strings)
    if start_date:
        q = q.filter(models.Order.created_at >= text(f"'{start_date}'"))
    if end_date:
        q = q.filter(models.Order.created_at <= text(f"'{end_date}'"))

    sort_col = getattr(models.Order, sort_by, None)
    if sort_col is None:
        sort_col = models.Order.id
    q = q.order_by(asc(sort_col) if sort_dir.lower() == "asc" else desc(sort_col))

    return q.offset(skip).limit(limit).all()


def get_order_items(db: Session, order_id: int):
    return db.query(models.OrderItem).filter(models.OrderItem.order_id == order_id).all()


def confirm_order(db: Session, order_id: int, performed_by: str | None = None):
    order = get_order(db, order_id)
    if not order:
        return None
    if order.status == "confirmed":
        return order

    # try to deduct stock for each item (simple approach: deduct from first available inventory record)
    for item in order.items:
        # find inventory records for product
        inv = db.query(models.Inventory).filter(models.Inventory.product_id == item.product_id).order_by(models.Inventory.id).first()
        if not inv or (inv.quantity_available or 0) < item.quantity:
            # insufficient stock -> abort and leave order pending
            raise Exception(f"Insufficient stock for product_id={item.product_id}")
        inv.quantity_available = inv.quantity_available - item.quantity
        db.add(inv)
        # record movement
        mv = schemas.StockMovementCreate(
            product_id=item.product_id,
            movement_type="sale",
            quantity=-int(item.quantity),
            reference_id=str(order.order_number),
            warehouse_location=inv.warehouse_location,
            notes=f"Order {order.order_number}",
            created_by=performed_by,
        )
        record_stock_movement(db, mv)

    order.status = "confirmed"
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def cancel_order(db: Session, order_id: int, performed_by: str | None = None):
    order = get_order(db, order_id)
    if not order:
        return None
    if order.status == "cancelled":
        return order

    # restore stock where possible
    for item in order.items:
        inv = db.query(models.Inventory).filter(models.Inventory.product_id == item.product_id).order_by(models.Inventory.id).first()
        if inv:
            inv.quantity_available = (inv.quantity_available or 0) + item.quantity
            db.add(inv)
            mv = schemas.StockMovementCreate(
                product_id=item.product_id,
                movement_type="return",
                quantity=int(item.quantity),
                reference_id=str(order.order_number),
                warehouse_location=inv.warehouse_location,
                notes=f"Order {order.order_number} cancelled",
                created_by=performed_by,
            )
            record_stock_movement(db, mv)

    order.status = "cancelled"
    db.add(order)
    db.commit()
    db.refresh(order)
    return order


def update_order_status(db: Session, order_id: int, new_status: str, performed_by: str | None = None):
    # define allowed transitions
    transitions = {
        "pending": ["confirmed", "cancelled"],
        "confirmed": ["shipped", "cancelled"],
        "shipped": ["delivered", "cancelled"],
        "delivered": [],
        "cancelled": [],
    }
    order = get_order(db, order_id)
    if not order:
        return None
    cur = order.status
    if cur == new_status:
        return order
    allowed = transitions.get(cur, [])
    if new_status not in allowed:
        raise Exception(f"Invalid status transition from {cur} to {new_status}")

    # if confirming, use confirm_order to deduct stock
    if new_status == "confirmed":
        return confirm_order(db, order_id, performed_by=performed_by)

    # if cancelling, use cancel_order to restore stock
    if new_status == "cancelled":
        return cancel_order(db, order_id, performed_by=performed_by)

    # for shipped/delivered just update status
    order.status = new_status
    db.add(order)
    db.commit()
    db.refresh(order)
    return order
