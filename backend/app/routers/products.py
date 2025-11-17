from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from .. import schemas, crud
from ..database import get_db

router = APIRouter(prefix="/api/products", tags=["products"])


@router.post("/", response_model=schemas.ProductOut)
def create_product(product_in: schemas.ProductCreate, db: Session = Depends(get_db)):
    existing = crud.get_product_by_sku(db, product_in.sku)
    if existing:
        raise HTTPException(status_code=400, detail="SKU already exists")
    return crud.create_product(db, product_in)


@router.get("/", response_model=list[schemas.ProductOut])
def list_products(skip: int = 0, limit: int = 100, name: str | None = None, sku: str | None = None, category: str | None = None, is_active: bool | None = None, sort_by: str = "id", sort_dir: str = "asc", db: Session = Depends(get_db)):
    return crud.get_products(db, skip=skip, limit=limit, filter_name=name, filter_sku=sku, filter_category=category, is_active=is_active, sort_by=sort_by, sort_dir=sort_dir)


@router.get("/{product_id}", response_model=schemas.ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    p = crud.get_product(db, product_id)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return p


@router.get("/sku/{sku}", response_model=schemas.ProductOut)
def get_by_sku(sku: str, db: Session = Depends(get_db)):
    p = crud.get_product_by_sku(db, sku)
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")
    return p


@router.put("/{product_id}", response_model=schemas.ProductOut)
def update_product(product_id: int, product_in: schemas.ProductCreate, db: Session = Depends(get_db)):
    updated = crud.update_product(db, product_id, product_in.dict())
    if not updated:
        raise HTTPException(status_code=404, detail="Product not found")
    return updated


@router.delete("/{product_id}", response_model=schemas.ProductOut)
def delete_product(product_id: int, db: Session = Depends(get_db)):
    deleted = crud.deactivate_product(db, product_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Product not found")
    return deleted
