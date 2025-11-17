from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, crud
from ..database import get_db

router = APIRouter(prefix="/api/inventory", tags=["inventory"])


@router.post("/", response_model=schemas.InventoryOut)
def create_inventory(inv_in: schemas.InventoryCreate, db: Session = Depends(get_db)):
    # simple check: product exists
    prod = crud.get_product(db, inv_in.product_id)
    if not prod:
        raise HTTPException(status_code=404, detail="Product not found")
    return crud.create_inventory(db, inv_in)


@router.get("/", response_model=list[schemas.InventoryOut])
def list_inventory(skip: int = 0, limit: int = 100, product_id: int | None = None, warehouse: str | None = None, low_stock_threshold: int | None = None, sort_by: str = "id", sort_dir: str = "asc", db: Session = Depends(get_db)):
    return crud.list_inventories(db, skip=skip, limit=limit, product_id=product_id, warehouse_location=warehouse, low_stock_threshold=low_stock_threshold, sort_by=sort_by, sort_dir=sort_dir)


@router.get("/{inv_id}", response_model=schemas.InventoryOut)
def get_inventory(inv_id: int, db: Session = Depends(get_db)):
    inv = crud.get_inventory(db, inv_id)
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    return inv


@router.get("/product/{product_id}", response_model=list[schemas.InventoryOut])
def inventory_for_product(product_id: int, db: Session = Depends(get_db)):
    return crud.get_inventory_for_product(db, product_id)


@router.put("/{inv_id}", response_model=schemas.InventoryOut)
def update_inventory(inv_id: int, inv_in: schemas.InventoryCreate, db: Session = Depends(get_db)):
    updated = crud.update_inventory(db, inv_id, inv_in.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Inventory not found")
    return updated


@router.post("/{inv_id}/adjust", response_model=schemas.InventoryOut)
def adjust(inv_id: int, delta: int, movement_type: str = "adjustment", reference_id: str | None = None, created_by: str | None = None, db: Session = Depends(get_db)):
    inv = crud.adjust_inventory(db, inv_id, delta=int(delta), movement_type=movement_type, reference_id=reference_id, created_by=created_by)
    if not inv:
        raise HTTPException(status_code=404, detail="Inventory not found")
    return inv


@router.get("/low-stock", response_model=list[schemas.InventoryOut])
def low_stock(threshold: int = 10, db: Session = Depends(get_db)):
    return crud.get_low_stock(db, threshold=threshold)


@router.get("/movements", response_model=list[schemas.StockMovementOut])
def movements(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud.list_stock_movements(db, skip=skip, limit=limit)
