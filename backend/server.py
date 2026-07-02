from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional

import bcrypt
import jwt
from fastapi import FastAPI, APIRouter, HTTPException, Depends, Request, Response
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field, EmailStr

from emergentintegrations.payments.stripe.checkout import (
    StripeCheckout, CheckoutSessionRequest,
)

# ---------- DB ----------
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# ---------- App ----------
app = FastAPI(title="FallenAngels API")
api = APIRouter(prefix="/api")

JWT_ALGO = "HS256"

def now_utc() -> datetime:
    return datetime.now(timezone.utc)

def hash_password(pw: str) -> str:
    return bcrypt.hashpw(pw.encode(), bcrypt.gensalt()).decode()

def verify_password(pw: str, hashed: str) -> bool:
    try:
        return bcrypt.checkpw(pw.encode(), hashed.encode())
    except Exception:
        return False

def create_token(user_id: str, email: str, minutes: int = 60 * 24) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": now_utc() + timedelta(minutes=minutes),
        "type": "access",
    }
    return jwt.encode(payload, os.environ["JWT_SECRET"], algorithm=JWT_ALGO)

async def get_current_admin(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        auth = request.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            token = auth[7:]
    if not token:
        raise HTTPException(status_code=401, detail="Not authenticated")
    try:
        payload = jwt.decode(token, os.environ["JWT_SECRET"], algorithms=[JWT_ALGO])
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")
    user = await db.users.find_one({"id": payload["sub"]}, {"_id": 0, "password_hash": 0})
    if not user or user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user

# ---------- Models ----------
class LoginBody(BaseModel):
    email: EmailStr
    password: str

class Product(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    slug: str
    category: str  # tee, hoodie, jacket, pants, acc
    price: float
    description: str
    image: str
    sizes: List[str] = Field(default_factory=lambda: ["S", "M", "L", "XL"])
    stock: int = 100
    featured: bool = False
    created_at: datetime = Field(default_factory=now_utc)

class ProductCreate(BaseModel):
    name: str
    slug: Optional[str] = None
    category: str
    price: float
    description: str
    image: str
    sizes: Optional[List[str]] = None
    stock: Optional[int] = 100
    featured: Optional[bool] = False

class CartItem(BaseModel):
    product_id: str
    size: str
    quantity: int = 1

class CheckoutBody(BaseModel):
    items: List[CartItem]
    origin_url: str
    email: Optional[EmailStr] = None

# ---------- Auth endpoints ----------
@api.post("/auth/login")
async def login(body: LoginBody, response: Response):
    user = await db.users.find_one({"email": body.email.lower()})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    token = create_token(user["id"], user["email"])
    response.set_cookie(
        key="access_token", value=token, httponly=True, secure=False,
        samesite="lax", max_age=60 * 60 * 24, path="/"
    )
    return {"id": user["id"], "email": user["email"], "role": user["role"], "token": token}

@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}

@api.get("/auth/me")
async def me(admin=Depends(get_current_admin)):
    return admin

# ---------- Product endpoints ----------
@api.get("/products", response_model=List[Product])
async def list_products(category: Optional[str] = None, featured: Optional[bool] = None):
    q = {}
    if category:
        q["category"] = category
    if featured is not None:
        q["featured"] = featured
    docs = await db.products.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    for d in docs:
        if isinstance(d.get("created_at"), str):
            d["created_at"] = datetime.fromisoformat(d["created_at"])
    return docs

@api.get("/products/{product_id}", response_model=Product)
async def get_product(product_id: str):
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return doc

@api.post("/products", response_model=Product)
async def create_product(body: ProductCreate, admin=Depends(get_current_admin)):
    slug = body.slug or body.name.lower().replace(" ", "-")
    prod = Product(
        name=body.name, slug=slug, category=body.category, price=body.price,
        description=body.description, image=body.image,
        sizes=body.sizes or ["S", "M", "L", "XL"],
        stock=body.stock or 100, featured=body.featured or False,
    )
    doc = prod.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.products.insert_one(doc)
    return prod

@api.put("/products/{product_id}", response_model=Product)
async def update_product(product_id: str, body: ProductCreate, admin=Depends(get_current_admin)):
    existing = await db.products.find_one({"id": product_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Not found")
    update = body.model_dump(exclude_none=True)
    await db.products.update_one({"id": product_id}, {"$set": update})
    doc = await db.products.find_one({"id": product_id}, {"_id": 0})
    if isinstance(doc.get("created_at"), str):
        doc["created_at"] = datetime.fromisoformat(doc["created_at"])
    return doc

@api.delete("/products/{product_id}")
async def delete_product(product_id: str, admin=Depends(get_current_admin)):
    r = await db.products.delete_one({"id": product_id})
    if r.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return {"ok": True}

# ---------- Checkout ----------
@api.post("/checkout/session")
async def create_checkout_session(body: CheckoutBody, http_request: Request):
    if not body.items:
        raise HTTPException(status_code=400, detail="Empty cart")
    # Compute price server-side to prevent tampering
    total = 0.0
    line_summary = []
    for it in body.items:
        prod = await db.products.find_one({"id": it.product_id}, {"_id": 0})
        if not prod:
            raise HTTPException(status_code=404, detail=f"Product {it.product_id} not found")
        qty = max(1, min(10, int(it.quantity)))
        total += float(prod["price"]) * qty
        line_summary.append(f"{prod['name']} [{it.size}] x{qty}")
    if total <= 0:
        raise HTTPException(status_code=400, detail="Invalid total")

    origin = body.origin_url.rstrip("/")
    success_url = f"{origin}/checkout/success?session_id={{CHECKOUT_SESSION_ID}}"
    cancel_url = f"{origin}/cart"

    host_url = str(http_request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=os.environ["STRIPE_API_KEY"], webhook_url=webhook_url)

    metadata = {"summary": " | ".join(line_summary)[:450]}
    if body.email:
        metadata["email"] = str(body.email)

    session = await stripe.create_checkout_session(CheckoutSessionRequest(
        amount=round(total, 2),
        currency="usd",
        success_url=success_url,
        cancel_url=cancel_url,
        metadata=metadata,
    ))

    await db.payment_transactions.insert_one({
        "id": str(uuid.uuid4()),
        "session_id": session.session_id,
        "amount": round(total, 2),
        "currency": "usd",
        "items": [i.model_dump() for i in body.items],
        "email": body.email,
        "status": "initiated",
        "payment_status": "pending",
        "metadata": metadata,
        "created_at": now_utc().isoformat(),
        "updated_at": now_utc().isoformat(),
    })

    return {"url": session.url, "session_id": session.session_id, "amount": round(total, 2)}


@api.get("/checkout/status/{session_id}")
async def checkout_status(session_id: str, http_request: Request):
    tx = await db.payment_transactions.find_one({"session_id": session_id}, {"_id": 0})
    if not tx:
        raise HTTPException(status_code=404, detail="Session not found")
    if tx.get("payment_status") == "paid":
        return {"status": tx["status"], "payment_status": "paid", "amount": tx["amount"]}

    host_url = str(http_request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=os.environ["STRIPE_API_KEY"], webhook_url=webhook_url)
    status = await stripe.get_checkout_status(session_id)

    if tx.get("payment_status") != "paid" and status.payment_status == "paid":
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {
                "status": status.status,
                "payment_status": status.payment_status,
                "updated_at": now_utc().isoformat(),
            }},
        )
        # create order record (idempotent by session_id)
        exists = await db.orders.find_one({"session_id": session_id})
        if not exists:
            await db.orders.insert_one({
                "id": str(uuid.uuid4()),
                "session_id": session_id,
                "email": tx.get("email"),
                "items": tx.get("items", []),
                "amount": tx.get("amount"),
                "created_at": now_utc().isoformat(),
            })
    else:
        await db.payment_transactions.update_one(
            {"session_id": session_id},
            {"$set": {
                "status": status.status,
                "payment_status": status.payment_status,
                "updated_at": now_utc().isoformat(),
            }},
        )

    return {
        "status": status.status,
        "payment_status": status.payment_status,
        "amount": status.amount_total / 100 if status.amount_total else tx["amount"],
    }


@api.post("/webhook/stripe")
async def stripe_webhook(request: Request):
    body = await request.body()
    sig = request.headers.get("Stripe-Signature", "")
    host_url = str(request.base_url)
    webhook_url = f"{host_url.rstrip('/')}/api/webhook/stripe"
    stripe = StripeCheckout(api_key=os.environ["STRIPE_API_KEY"], webhook_url=webhook_url)
    try:
        event = await stripe.handle_webhook(body, sig)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    await db.payment_transactions.update_one(
        {"session_id": event.session_id},
        {"$set": {
            "payment_status": event.payment_status,
            "updated_at": now_utc().isoformat(),
        }},
    )
    return {"received": True}


# ---------- Orders (admin) ----------
@api.get("/orders")
async def list_orders(admin=Depends(get_current_admin)):
    docs = await db.orders.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return docs


@api.get("/")
async def root():
    return {"brand": "FallenAngels", "status": "ok"}


# ---------- Startup: seed admin + products ----------
SEED_PRODUCTS = [
    {
        "name": "Void Hoodie",
        "category": "hoodie",
        "price": 189.00,
        "description": "Oversized cotton hoodie. Screen-printed 'FALLEN' back graphic. Heavyweight 400gsm.",
        "image": "https://images.pexels.com/photos/3894527/pexels-photo-3894527.jpeg",
        "featured": True,
    },
    {
        "name": "Cathedral Tee",
        "category": "tee",
        "price": 89.00,
        "description": "Boxy fit organic cotton tee with archival gothic print on chest and back.",
        "image": "https://images.pexels.com/photos/6342786/pexels-photo-6342786.jpeg",
        "featured": True,
    },
    {
        "name": "Descent Hoodie",
        "category": "hoodie",
        "price": 210.00,
        "description": "Cropped hood with distressed hem. Full black on black embroidery.",
        "image": "https://images.unsplash.com/photo-1594587002961-1a75dfaf34b8",
        "featured": True,
    },
    {
        "name": "Requiem Jacket",
        "category": "jacket",
        "price": 420.00,
        "description": "Waxed cotton chore jacket. Interior gothic-print lining. Made in Portugal.",
        "image": "https://images.pexels.com/photos/10421813/pexels-photo-10421813.jpeg",
        "featured": True,
    },
    {
        "name": "Ashfall Cargo",
        "category": "pants",
        "price": 245.00,
        "description": "Wide leg cargo with utility pockets. Ripstop cotton, garment-dyed matte black.",
        "image": "https://images.unsplash.com/photo-1756276900419-868625adff43",
        "featured": False,
    },
    {
        "name": "Nihil Tee",
        "category": "tee",
        "price": 75.00,
        "description": "Heavyweight tee with 'NIHIL' typographic wrap-around print.",
        "image": "https://images.unsplash.com/photo-1579492450119-80542d516179",
        "featured": False,
    },
]


@app.on_event("startup")
async def startup():
    admin_email = os.environ.get("ADMIN_EMAIL", "admin@fallenangels.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "darkangel666")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "created_at": now_utc().isoformat(),
        })
    else:
        # keep in sync with env
        if not verify_password(admin_password, existing.get("password_hash", "")):
            await db.users.update_one(
                {"email": admin_email},
                {"$set": {"password_hash": hash_password(admin_password)}}
            )

    # Seed products only if empty
    count = await db.products.count_documents({})
    if count == 0:
        for p in SEED_PRODUCTS:
            slug = p["name"].lower().replace(" ", "-")
            doc = {
                "id": str(uuid.uuid4()),
                "name": p["name"],
                "slug": slug,
                "category": p["category"],
                "price": p["price"],
                "description": p["description"],
                "image": p["image"],
                "sizes": ["S", "M", "L", "XL"],
                "stock": 100,
                "featured": p.get("featured", False),
                "created_at": now_utc().isoformat(),
            }
            await db.products.insert_one(doc)

    await db.users.create_index("email", unique=True)
    await db.products.create_index("id", unique=True)
    await db.payment_transactions.create_index("session_id", unique=True)


@app.on_event("shutdown")
async def shutdown():
    client.close()


app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("fallenangels")
