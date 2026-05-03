-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;

CREATE TABLE "new_User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "tenant_id" TEXT NOT NULL,
    "building_id" TEXT,
    "nombre" TEXT NOT NULL,
    "documento" TEXT NOT NULL,
    "email" TEXT,
    "telefono" TEXT,
    "rol" TEXT NOT NULL,
    "estado" TEXT NOT NULL DEFAULT 'activo',
    "password_hash" TEXT,
    "codigo_usuario" TEXT,
    "unidad" TEXT,
    "canal_notificacion_preferido" TEXT,
    "must_change_password" BOOLEAN NOT NULL DEFAULT true,
    "password_reset_at" DATETIME,
    "last_login_at" DATETIME,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "User_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "Tenant" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "User_building_id_fkey" FOREIGN KEY ("building_id") REFERENCES "Building" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

INSERT INTO "new_User" (
    "building_id",
    "documento",
    "email",
    "estado",
    "id",
    "nombre",
    "password_hash",
    "rol",
    "telefono",
    "tenant_id",
    "created_at",
    "updated_at"
)
SELECT
    "building_id",
    "documento",
    "email",
    "estado",
    "id",
    "nombre",
    "password_hash",
    "rol",
    "telefono",
    "tenant_id",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "User";

DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";

CREATE INDEX "User_tenant_id_building_id_rol_estado_idx" ON "User"("tenant_id", "building_id", "rol", "estado");
CREATE INDEX "User_tenant_id_building_id_unidad_idx" ON "User"("tenant_id", "building_id", "unidad");
CREATE UNIQUE INDEX "User_tenant_id_building_id_documento_key" ON "User"("tenant_id", "building_id", "documento");
CREATE UNIQUE INDEX "User_tenant_id_building_id_codigo_usuario_key" ON "User"("tenant_id", "building_id", "codigo_usuario");

PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
