from fastapi import Request
from fastapi.responses import JSONResponse
from security import SecurityThreatError

class SecurityThreatError(Exception):
    def __init__(self, message: str):
        self.message = message

async def security_exception_handler(request: Request, exc: SecurityThreatError):
    return JSONResponse(
        status_code=200,
        content={
            "status": "error",
            "message": exc.message,
            "security_scan": {
                "is_safe": False
            }
        }
    )