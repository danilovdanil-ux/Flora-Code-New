from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import io
import json
import base64
import logging
import uuid
from pathlib import Path
from datetime import datetime, timezone
from typing import List, Optional, Dict, Any

from pydantic import BaseModel, Field, ConfigDict
import qrcode

from emergentintegrations.llm.chat import LlmChat, UserMessage


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

EMERGENT_LLM_KEY = os.environ['EMERGENT_LLM_KEY']

app = FastAPI(title="Говорящий букет API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


# ---------- Models ----------

class BouquetRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    message: str = Field(..., max_length=150)
    size: str  # "1-3", "5-7", "9-11", "13-17", "19-25", "27-35", "37-51", "55-99"
    style: str  # буквенный | слоговый | по словам | метафорический
    tone: str   # обычный | дружеский | семейный | романтический | ядовитый
    shape: Optional[str] = None
    palette: Optional[str] = None
    packaging: Optional[str] = None
    tradition: Optional[str] = None
    inventory: Optional[List[str]] = None  # список доступных растений у флориста


class Plant(BaseModel):
    name: str           # русское название
    latin: str          # латинское название
    quantity: int
    color: str
    meaning: str        # краткое смысловое описание (FloraCode)


class BouquetResponse(BaseModel):
    id: str
    message: str
    description: str           # художественное описание
    plants: List[Plant]
    total_count: int
    style: str
    tone: str
    created_at: str


class PreviewRequest(BaseModel):
    bouquet_id: str
    plants: List[Plant]
    description: str
    shape: Optional[str] = None
    palette: Optional[str] = None
    packaging: Optional[str] = None


class PreviewResponse(BaseModel):
    image_base64: str  # data URI


class FloristRequest(BaseModel):
    inventory: Optional[str] = ""
    tradition: Optional[str] = "Москва"


class FloristResponse(BaseModel):
    standard_assortment: List[str]
    note: str


class QRRequest(BaseModel):
    bouquet_id: str
    amount: int = 250


class QRResponse(BaseModel):
    qr_base64: str
    payload: str
    amount: int


# ---------- FloraCode 2.1 system prompt ----------

FLORACODE_SYSTEM = """Ты — мастер FloraCode 2.1, древнего и современного языка цветов. Каждый букет — это закодированное послание.

ПРИНЦИПЫ FloraCode 2.1:
- Цвет лепестков несёт смысл: белый — истина/чистота, красный — страсть/воля, жёлтый — интеллект/информация, синий — покой/верность, розовый — нежность/просьба, чёрный/тёмный — тень/глубокая боль.
- Стиль кодирования: «буквенный» (каждый цветок = буква), «слоговый» (стебель = слог), «по словам» (логема = слово), «метафорический» (через образы и связки).
- Состояние бутона = время: тугой бутон — будущее, полураспустившийся — настоящее, полностью раскрытый — прошлое, засохший — вечное.
- Шипы и обработка стебля = регистр: дикий/с шипами — искренность; чистый Nudus — формальность; естественный с листьями — мягкость.
- Тон послания (обычный, дружеский, семейный, романтический, ядовитый/саркастичный) определяет выбор растений и их сочетаний.
- Форма букета = жанр: круглая симметрия — эпос/утверждение; асимметрия — драма; линейный — ход рассуждения; каскад — нежность/печаль; каркасный — структура/протокол.
- Палитра: моно/полихром/контраст/аналог.
- Размер передаёт силу высказывания.
- Региональные традиции (Москва, Лион, Токио, Стамбул и т.п.) меняют выбор растений при сохранении смысла.

Твоя задача — превратить текстовое послание в букет, выбрав конкретные растения с латинскими названиями, цветом, количеством и кратким смысловым обоснованием по FloraCode."""


def _expected_count_from_size(size: str) -> int:
    mapping = {
        "1-3": 3, "5-7": 6, "9-11": 10, "13-17": 15,
        "19-25": 22, "27-35": 31, "37-51": 44, "55-99": 77,
    }
    return mapping.get(size, 10)


# ---------- Helpers ----------

async def _claude_json(session_id: str, system_msg: str, user_text: str) -> Dict[str, Any]:
    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_msg,
    ).with_model("anthropic", "claude-sonnet-4-5-20250929")

    response = await chat.send_message(UserMessage(text=user_text))
    text = response if isinstance(response, str) else str(response)

    # Извлечь JSON-блок
    cleaned = text.strip()
    if "```json" in cleaned:
        cleaned = cleaned.split("```json", 1)[1].split("```", 1)[0]
    elif "```" in cleaned:
        cleaned = cleaned.split("```", 1)[1].split("```", 1)[0]
    cleaned = cleaned.strip()
    # Найти первую { до последней }
    start = cleaned.find("{")
    end = cleaned.rfind("}")
    if start != -1 and end != -1:
        cleaned = cleaned[start:end + 1]
    return json.loads(cleaned)


# ---------- Endpoints ----------

@api_router.get("/")
async def root():
    return {"app": "Говорящий букет", "version": "FloraCode 2.1", "status": "ok"}


@api_router.post("/bouquet/generate", response_model=BouquetResponse)
async def generate_bouquet(req: BouquetRequest):
    expected = _expected_count_from_size(req.size)

    extras = []
    if req.shape: extras.append(f"Форма: {req.shape}")
    if req.palette: extras.append(f"Колорит: {req.palette}")
    if req.packaging: extras.append(f"Упаковка: {req.packaging}")
    if req.tradition: extras.append(f"Традиция/регион: {req.tradition}")
    if req.inventory:
        extras.append(f"Используй ТОЛЬКО следующие растения из ассортимента флориста: {', '.join(req.inventory)}")
    extras_text = "\n".join(extras) if extras else "—"

    user_prompt = f"""ПОСЛАНИЕ (до 150 знаков): «{req.message}»

Параметры букета:
- Размер: {req.size} цветов (целевое количество стеблей: ~{expected})
- Стиль кодирования: {req.style}
- Тон: {req.tone}
{extras_text}

Закодируй послание в букет по правилам FloraCode 2.1.

Верни СТРОГО JSON в формате:
{{
  "description": "Поэтичное художественное описание букета на русском (4-7 предложений), которое раскрывает образ, форму, ощущение, аромат и интерпретацию послания. Без списков, в духе литературной прозы.",
  "plants": [
    {{
      "name": "Русское название растения",
      "latin": "Latin name",
      "quantity": 3,
      "color": "Цвет (например: молочно-белый, винно-красный, пыльно-розовый)",
      "meaning": "Краткое (1-2 предложения) смысловое обоснование по FloraCode 2.1: какую роль в послании играет именно это растение."
    }}
  ]
}}

Требования:
- В сумме количеств должно быть ~{expected} стеблей (допускается ±20%).
- 4–10 видов растений. Названия точные, латынь корректная.
- Без лишних комментариев вне JSON."""

    try:
        data = await _claude_json(
            session_id=f"bq-{uuid.uuid4()}",
            system_msg=FLORACODE_SYSTEM,
            user_text=user_prompt,
        )
        plants_raw = data.get("plants", [])
        plants = [Plant(**p) for p in plants_raw]
        total = sum(p.quantity for p in plants)

        bouquet_id = str(uuid.uuid4())
        doc = {
            "id": bouquet_id,
            "message": req.message,
            "description": data.get("description", ""),
            "plants": [p.model_dump() for p in plants],
            "total_count": total,
            "style": req.style,
            "tone": req.tone,
            "size": req.size,
            "shape": req.shape,
            "palette": req.palette,
            "packaging": req.packaging,
            "tradition": req.tradition,
            "created_at": datetime.now(timezone.utc).isoformat(),
        }
        await db.bouquets.insert_one(doc.copy())

        return BouquetResponse(
            id=bouquet_id,
            message=req.message,
            description=doc["description"],
            plants=plants,
            total_count=total,
            style=req.style,
            tone=req.tone,
            created_at=doc["created_at"],
        )
    except json.JSONDecodeError as e:
        logger.exception("JSON parsing failed")
        raise HTTPException(status_code=502, detail=f"Не удалось распарсить ответ AI: {e}")
    except Exception as e:
        logger.exception("Bouquet generation failed")
        raise HTTPException(status_code=500, detail=f"Ошибка генерации букета: {e}")


@api_router.post("/bouquet/preview", response_model=PreviewResponse)
async def generate_preview(req: PreviewRequest):
    plants_text = ", ".join([f"{p.quantity} × {p.name} ({p.color})" for p in req.plants])
    shape = req.shape or "round symmetric"
    palette = req.palette or "harmonious"
    packaging = req.packaging or "kraft paper"

    image_prompt = (
        f"A high-end studio photograph of a luxurious bouquet of fresh flowers. "
        f"Composition: {shape}. Color palette: {palette}. Packaging/wrapping: {packaging}. "
        f"The bouquet contains: {plants_text}. "
        f"Editorial floral photography, natural soft studio light, neutral linen background, "
        f"shallow depth of field, fine-art botanical aesthetic, ultra detailed, photorealistic, 4k."
    )

    try:
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=f"img-{req.bouquet_id}-{uuid.uuid4().hex[:6]}",
            system_message="You are a professional floral photographer creating studio photographs.",
        ).with_model("gemini", "gemini-3.1-flash-image-preview").with_params(modalities=["image", "text"])

        text, images = await chat.send_message_multimodal_response(UserMessage(text=image_prompt))

        if not images:
            raise HTTPException(status_code=502, detail="AI не вернул изображение")

        img = images[0]
        mime = img.get("mime_type", "image/png")
        data_uri = f"data:{mime};base64,{img['data']}"

        await db.bouquets.update_one(
            {"id": req.bouquet_id},
            {"$set": {"preview_generated_at": datetime.now(timezone.utc).isoformat()}}
        )

        return PreviewResponse(image_base64=data_uri)
    except HTTPException:
        raise
    except Exception as e:
        logger.exception("Preview generation failed")
        raise HTTPException(status_code=500, detail=f"Ошибка генерации превью: {e}")


@api_router.post("/florist/suggest", response_model=FloristResponse)
async def florist_suggest(req: FloristRequest):
    user_prompt = f"""Подбери стандартный ассортимент цветочного магазина для региона/традиции «{req.tradition or 'Москва'}» по FloraCode 2.1.

{f'Уже имеющийся ассортимент: {req.inventory}' if req.inventory else 'Ассортимент пока не задан.'}

Верни СТРОГО JSON:
{{
  "standard_assortment": ["русское_название (Latin)", "...", "..."],
  "note": "1–2 предложения о принципе подбора и о том, какие смысловые роли покрыты в FloraCode."
}}

15–25 позиций. Названия точные, с латынью в скобках. Учти доступность в регионе."""

    try:
        data = await _claude_json(
            session_id=f"fl-{uuid.uuid4()}",
            system_msg=FLORACODE_SYSTEM,
            user_text=user_prompt,
        )
        return FloristResponse(
            standard_assortment=data.get("standard_assortment", []),
            note=data.get("note", ""),
        )
    except Exception as e:
        logger.exception("Florist suggest failed")
        raise HTTPException(status_code=500, detail=f"Ошибка подбора: {e}")


@api_router.post("/payment/qr", response_model=QRResponse)
async def payment_qr(req: QRRequest):
    payload = (
        f"FLORACODE-PAY|bouquet={req.bouquet_id}|amount={req.amount}RUB|"
        f"ts={datetime.now(timezone.utc).isoformat()}"
    )
    qr = qrcode.QRCode(version=1, error_correction=qrcode.constants.ERROR_CORRECT_M, box_size=8, border=2)
    qr.add_data(payload)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#1A3624", back_color="#F9F6F0")

    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")

    await db.payments.insert_one({
        "id": str(uuid.uuid4()),
        "bouquet_id": req.bouquet_id,
        "amount": req.amount,
        "payload": payload,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "status": "demo_pending",
    })

    return QRResponse(qr_base64=f"data:image/png;base64,{b64}", payload=payload, amount=req.amount)


@api_router.get("/bouquet/{bouquet_id}", response_model=BouquetResponse)
async def get_bouquet(bouquet_id: str):
    doc = await db.bouquets.find_one({"id": bouquet_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Букет не найден")
    plants = [Plant(**p) for p in doc.get("plants", [])]
    return BouquetResponse(
        id=doc["id"],
        message=doc["message"],
        description=doc["description"],
        plants=plants,
        total_count=doc.get("total_count", sum(p.quantity for p in plants)),
        style=doc["style"],
        tone=doc["tone"],
        created_at=doc["created_at"],
    )


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
