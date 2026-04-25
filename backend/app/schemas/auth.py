"""Schemas para autenticación."""
from pydantic import BaseModel, EmailStr


class LoginSchema(BaseModel):
    """Credenciales de login."""
    email: EmailStr
    password: str


class TokenPayload(BaseModel):
    """Payload del JWT."""
    sub: str
