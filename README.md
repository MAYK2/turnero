# Sistema de Gestión de Turnos (Matrix Ecosystem) 📅✨

![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Next.js](https://img.shields.io/badge/Next.js-black?style=for-the-badge&logo=next.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-005C84?style=for-the-badge&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=for-the-badge&logo=docker&logoColor=white)

Un sistema robusto y moderno para la gestión de turnos y citas, diseñado con arquitectura de microservicios e integrado al ecosistema **Matrix Flow** mediante Single Sign-On (SSO). Ideal para profesionales, clínicas, salones y empresas que buscan digitalizar su agenda.

## 🚀 Características Principales

- **Gestión Completa de Turnos**: Creación, edición, cancelación y seguimiento de citas.
- **Autenticación Centralizada (SSO)**: Integración fluida y segura mediante validación de JWT con el Hub Matrix.
- **Interfaz Moderna y Responsiva**: Frontend construido con Next.js y React, optimizado para cualquier dispositivo.
- **API Rápida y Documentada**: Backend desarrollado en FastAPI, garantizando alta velocidad y tipado estricto.
- **Base de Datos Relacional**: Integración con MySQL gestionada mediante SQLAlchemy y migraciones automáticas con Alembic.
- **Despliegue Contenerizado**: Totalmente preparado para Docker y Docker Compose, facilitando la instalación en cualquier entorno.

## 🛠️ Tecnologías Utilizadas

### Backend
- **Python 3**
- **FastAPI**: Framework web asíncrono y de alto rendimiento.
- **SQLAlchemy 2.0**: ORM para interactuar con la base de datos.
- **Alembic**: Control de versiones de la base de datos.
- **PyMySQL**: Driver de conexión a MySQL.
- **Pydantic**: Validación de datos y gestión de configuraciones.

### Frontend
- **Next.js 14+ / React**: Framework moderno de React.
- **TypeScript**: Tipado estricto para mayor seguridad en el frontend.
- **Tailwind CSS**: Framework de utilidades CSS para un diseño ágil y atractivo (asumido por el ecosistema).
- **Lucide React**: Biblioteca de iconos minimalistas.

### Infraestructura
- **Docker & Docker Compose**: Orquestación y despliegue rápido.

## 📂 Estructura del Proyecto

```text
GestionTurnos/
├── backend/                  # API RESTful y lógica de negocio
│   ├── app/                  # Código fuente de FastAPI
│   │   ├── routers/          # Endpoints de la API
│   │   ├── models/           # Modelos de base de datos (SQLAlchemy)
│   │   ├── schemas/          # Esquemas Pydantic (Validación)
│   │   ├── services/         # Lógica de negocio principal
│   │   ├── core/             # Configuraciones, seguridad y dependencias
│   │   └── main.py           # Punto de entrada de la aplicación
│   ├── alembic/              # Migraciones de base de datos
│   └── Dockerfile            # Construcción de la imagen del backend
├── frontend/                 # Interfaz de usuario
│   ├── src/                  # Código fuente (Next.js App Router)
│   │   ├── app/              # Rutas y páginas de la aplicación
│   │   └── components/       # Componentes de React reutilizables
│   └── Dockerfile            # Construcción de la imagen del frontend
├── .env.example              # Ejemplo de variables de entorno
└── docker-compose.yml        # Configuración de servicios Docker
```

## ⚙️ Requisitos Previos

- [Docker](https://docs.docker.com/get-docker/) y [Docker Compose](https://docs.docker.com/compose/install/) instalados.
- Un servidor de base de datos MySQL (puede ser en red local o externo).

## 🚀 Instalación y Ejecución Local

1. **Clonar el repositorio**
   ```bash
   git clone https://github.com/MAYK2/turnero.git
   cd turnero
   ```

2. **Configurar Variables de Entorno**
   Copia el archivo `.env.example` y renómbralo a `.env`. Ajusta los valores según tu entorno local o base de datos.
   ```bash
   cp .env.example .env
   ```

3. **Levantar los Servicios con Docker Compose**
   ```bash
   docker-compose up --build -d
   ```

4. **Acceder a la Aplicación**
   - **Frontend**: `http://localhost:5054`
   - **Backend (API Docs)**: `http://localhost:5055/docs`

## 🔐 Integración SSO (Matrix Hub)

Este sistema no maneja contraseñas de forma local. En su lugar, confía en un **Hub de Autenticación Externo** (Matrix Ecosystem). El backend recibe un token JWT en las cabeceras de las peticiones, lo valida contra la clave pública/secreta del Hub, y extrae la identidad y permisos del usuario logueado.

## 🤝 Contribución

Si deseas contribuir, realiza un _fork_ del repositorio, crea una rama con tu nueva funcionalidad (`git checkout -b feature/nueva-funcionalidad`), realiza tus cambios, haz un _commit_ (`git commit -m 'Añadir nueva funcionalidad'`) y abre un _Pull Request_.

---
**Desarrollado para formar parte del ecosistema Matrix Flow.**
