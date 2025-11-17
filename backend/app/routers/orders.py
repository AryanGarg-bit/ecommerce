from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, crud, auth
from ..database import get_db

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.post("/", response_model=schemas.OrderOut)
def create_order(order_in: schemas.OrderCreate, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    # create order (authenticated)
    return crud.create_order(db, order_in)


@router.get("/", response_model=list[schemas.OrderOut])
def list_orders(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.list_orders(db, skip=skip, limit=limit)


@router.get("/{order_id}", response_model=schemas.OrderOut)
def get_order(order_id: int, db: Session = Depends(get_db)):
    o = crud.get_order(db, order_id)
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return o


@router.get("/{order_id}/items", response_model=list[schemas.OrderItemOut])
def get_items(order_id: int, db: Session = Depends(get_db)):
    return crud.get_order_items(db, order_id)


@router.post("/{order_id}/confirm", response_model=schemas.OrderOut)
def confirm(order_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    try:
        o = crud.confirm_order(db, order_id, performed_by=current_user.email if hasattr(current_user, 'email') else None)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return o


@router.post("/{order_id}/cancel", response_model=schemas.OrderOut)
def cancel(order_id: int, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    o = crud.cancel_order(db, order_id, performed_by=current_user.email if hasattr(current_user, 'email') else None)
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return o


@router.put("/{order_id}/status", response_model=schemas.OrderOut)
def update_status(order_id: int, status: str, db: Session = Depends(get_db), current_user=Depends(auth.get_current_user)):
    try:
        o = crud.update_order_status(db, order_id, status, performed_by=current_user.email if hasattr(current_user, 'email') else None)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    if not o:
        raise HTTPException(status_code=404, detail="Order not found")
    return o


@router.get("/", response_model=list[schemas.OrderOut])
def list_orders_endpoint(skip: int = 0, limit: int = 100, status: str | None = None, customer_email: str | None = None, start_date: str | None = None, end_date: str | None = None, sort_by: str = "id", sort_dir: str = "asc", db: Session = Depends(get_db)):
    return crud.list_orders_filtered(db, skip=skip, limit=limit, status=status, customer_email=customer_email, start_date=start_date, end_date=end_date, sort_by=sort_by, sort_dir=sort_dir)
