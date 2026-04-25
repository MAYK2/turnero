from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import verify_hub_token
from app.db.session import get_db


from dataclasses import dataclass
from typing import Optional

from fastapi import Cookie, Depends, HTTPException, Request, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import JWTError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.security import verify_hub_token
from app.db.session import get_db

auth_scheme = HTTPBearer(auto_error=False)

@dataclass
class CurrentUser:
    """
    Objeto resultante de la validación del JWT del Hub.
    """
    user_email:    str
    empresa_id:    int
    username:      str
    role:          str


def get_current_user(
    request: Request,
    auth: Optional[HTTPAuthorizationCredentials] = Depends(auth_scheme)
) -> CurrentUser:
    """
    Dependencia de autenticación SSO.
    Intenta obtener el token primero del header Authorization (Bearer),
    y luego de la cookie del Hub.
    """
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=(
            "No autenticado. Inicia sesión en el Hub Matrix "
            f"({settings.HUB_URL}) para acceder."
        ),
    )

    token = None
    if auth and auth.credentials:
        token = auth.credentials
    else:
        token = request.cookies.get(settings.HUB_COOKIE_NAME)

    if not token:
        raise credentials_exception

    try:
        payload = verify_hub_token(token)
    except JWTError:
        raise credentials_exception

    # El token real del Hub usa 'company_id', 'sub' (email), 'username', 'role'
    user_email = payload.get("sub")
    company_id = payload.get("company_id")
    username   = payload.get("username", "")
    role       = payload.get("role", "user")

    if not user_email or company_id is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Token del Hub no contiene sub(email) o company_id.",
        )

    return CurrentUser(
        user_email=user_email,
        empresa_id=int(company_id),
        username=username,
        role=role,
    )

from typing import Annotated

# ── Alias de dependencias ───────────────────────────────────────────────────
AuthUser = Annotated[CurrentUser, Depends(get_current_user)]
DBSession = Annotated[Session, Depends(get_db)]

