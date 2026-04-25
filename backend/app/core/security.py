"""
Módulo de seguridad de GestionTurnos — SSO Mode.

IMPORTANTE: Este backend NO realiza autenticación propia.
Toda la autenticación es delegada al Hub Matrix (IdP central).

Este módulo solo:
  1. Verifica la firma del JWT emitido por el Hub (con HUB_SECRET_KEY compartida).
  2. Extrae user_id y empresa_id del payload para filtrar datos por tenant.
"""
from jose import jwt, JWTError

from app.core.config import settings


def verify_hub_token(token: str) -> dict:
    """
    Verifica y decodifica el JWT emitido por el Hub Matrix.

    Usa la HUB_SECRET_KEY compartida (misma que usa el Hub para firmar).
    No crea tokens — solo los valida.

    Raises:
        JWTError: si el token es inválido, expiró o la firma no coincide.

    Returns:
        Payload del token como dict con al menos: sub, user_id, empresa_id, role, exp.
    """
    return jwt.decode(
        token,
        settings.HUB_SECRET_KEY,
        algorithms=[settings.HUB_ALGORITHM],
    )
