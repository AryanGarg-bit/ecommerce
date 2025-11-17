from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine
from . import models
from .routers import auth
from .routers import products, inventory, orders
from .config import settings

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Inventory Backend (Auth)")

_origins_setting = settings.BACKEND_CORS_ORIGINS
# allow a comma-separated string or a single origin in settings; support '*' for dev convenience
if isinstance(_origins_setting, str):
    _s = _origins_setting.strip()
    if _s == "*" or _s == "":
        origins = ["*"]
    elif "," in _s:
        origins = [o.strip() for o in _s.split(",") if o.strip()]
    else:
        origins = [_s]
else:
    origins = list(_origins_setting)

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(products.router)
app.include_router(inventory.router)
app.include_router(orders.router)


@app.get("/health")
def health():
    return {"status": "ok"}
