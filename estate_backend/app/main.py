from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.responses import JSONResponse

from .config import get_settings
from .database import ensure_indexes
from .dependencies import standard_response
from .routes import (
    auth_routes,
    investment_routes,
    progress_routes,
    project_routes,
    unit_routes,
)


settings = get_settings()


def create_app() -> FastAPI:
    app = FastAPI(title=settings.APP_NAME)

    # Ensure uploads directory exists
    upload_dir: Path = settings.UPLOAD_DIR
    upload_dir.mkdir(parents=True, exist_ok=True)

    # CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.BACKEND_CORS_ORIGINS,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Routers
    app.include_router(auth_routes.router, prefix="/auth", tags=["auth"])
    app.include_router(project_routes.router, prefix="/projects", tags=["projects"])
    app.include_router(unit_routes.router, prefix="/units", tags=["units"])
    app.include_router(progress_routes.router, prefix="/progress", tags=["progress"])
    app.include_router(
        investment_routes.router, prefix="/investments", tags=["investments"]
    )

    # Static files
    app.mount(
        "/uploads",
        StaticFiles(directory=str(upload_dir)),
        name="uploads",
    )

    # Health check
    @app.get("/health")
    async def health():
        return standard_response(True, "OK", {"app": settings.APP_NAME})

    # Startup hook: ensure indexes
    @app.on_event("startup")
    async def _startup() -> None:
        await ensure_indexes()

    # Global error handlers
    @app.exception_handler(Exception)
    async def unhandled_exception_handler(
        request: Request, exc: Exception
    ) -> JSONResponse:
        return JSONResponse(
            status_code=500,
            content=standard_response(
                False,
                "Internal server error",
                None,
            ),
        )

    return app


app = create_app()

