#!/usr/bin/env bash
# ==============================================================================
# Backup diario de PostgreSQL + Uploads de Directus — Centro Nikkei Argentino
# Uso recomendado en crontab (03:00 AM):
#   0 3 * * * /ruta/a/cna-site/infra/scripts/backup.sh >> /var/log/cna-backup.log 2>&1
# ==============================================================================
set -euo pipefail

PROJECT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-${PROJECT_DIR}/backups}"
RETENTION_DAYS="${RETENTION_DAYS:-7}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"

if [[ -f "${PROJECT_DIR}/.env" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "${PROJECT_DIR}/.env"
  set +a
fi

DB_USER="${POSTGRES_USER:-cna_db_user}"
DB_NAME="${POSTGRES_DB:-cna_directus}"

mkdir -p "${BACKUP_DIR}"

echo "[$(date -Is)] Iniciando backup CNA en ${BACKUP_DIR}..."

# 1. Dump comprimido de PostgreSQL
DB_FILE="${BACKUP_DIR}/pg_${DB_NAME}_${TIMESTAMP}.sql.gz"
docker exec cna_postgres pg_dump -U "${DB_USER}" -d "${DB_NAME}" | gzip > "${DB_FILE}"

if [[ ! -s "${DB_FILE}" ]]; then
  echo "ERROR: El backup de base de datos quedó vacío: ${DB_FILE}" >&2
  exit 1
fi
echo "OK DB: ${DB_FILE} ($(du -h "${DB_FILE}" | cut -f1))"

# 2. Archivo comprimido de archivos subidos a Directus
UPLOADS_FILE="${BACKUP_DIR}/directus_uploads_${TIMESTAMP}.tar.gz"
docker run --rm \
  --volumes-from cna_directus \
  -v "${BACKUP_DIR}:/backup" \
  alpine:3.20 \
  tar czf "/backup/directus_uploads_${TIMESTAMP}.tar.gz" -C /directus uploads

echo "OK Uploads: ${UPLOADS_FILE} ($(du -h "${UPLOADS_FILE}" | cut -f1))"

# 3. Rotación local de backups antiguos
find "${BACKUP_DIR}" -maxdepth 1 -type f \( -name "pg_*.sql.gz" -o -name "directus_uploads_*.tar.gz" \) -mtime "+${RETENTION_DAYS}" -delete

echo "[$(date -Is)] Backup finalizado correctamente (retención: ${RETENTION_DAYS} días)."
