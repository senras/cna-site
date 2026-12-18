#!/usr/bin/env bash
# ==============================================================================
# COMPATIBILIDAD: el túnel compartido de CNA + Gestión de Eventos ahora vive en
# ../../../publicar. Allí hay un único contenedor con un Cloudflare Quick Tunnel
# por servicio (sitio, panel Directus y gestion-eventos).
#
# Uso:
#   ./infra/scripts/tunnels.sh start   -> Levanta el contenedor compartido
#   ./infra/scripts/tunnels.sh status  -> Muestra las URLs públicas actuales
#   ./infra/scripts/tunnels.sh stop    -> Detiene el contenedor compartido
#   ./infra/scripts/tunnels.sh logs    -> Sigue los logs
# ==============================================================================
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PUBLICAR="${ROOT}/../../../publicar/publicar.sh"

if [[ ! -x "${PUBLICAR}" ]]; then
  echo "No se encontró ${PUBLICAR}" >&2
  echo "El proyecto de túneles compartidos no está disponible." >&2
  exit 1
fi

exec "${PUBLICAR}" "${1:-start}"
