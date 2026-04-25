"""
Base declarativa de SQLAlchemy.
Todos los modelos deben heredar de esta Base para que Alembic pueda
auto-detectarlos y generar las migraciones correspondientes.
"""
from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Base común para todos los modelos ORM de la aplicación."""
    pass
