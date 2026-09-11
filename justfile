set dotenv-load := true
set shell := ["bash", "-euo", "pipefail", "-c"]

frontend_dir := "frontend/latte-factor"
node_24 := "npx -y node@24"
ng := node_24 + " node_modules/@angular/cli/bin/ng.js"

# Levanta la aplicación con `just` o `just dev`.
default: dev

# Instala exactamente las dependencias fijadas en package-lock.json.
install:
    npm --prefix "{{frontend_dir}}" ci

# Arranca Angular con recarga automática en http://127.0.0.1:4200.
dev host="127.0.0.1" port="4200": _dependencies
    @echo "Latte Factor disponible en http://{{host}}:{{port}}"
    cd "{{frontend_dir}}" && {{ng}} serve --host "{{host}}" --port "{{port}}"

# Genera el bundle de producción.
build: _dependencies
    cd "{{frontend_dir}}" && {{ng}} build

# Ejecuta una sola pasada de los tests unitarios.
test: _dependencies
    cd "{{frontend_dir}}" && {{ng}} test --watch=false

# Ejecuta las verificaciones locales principales.
check: build test

# Instala dependencias solo cuando el proyecto aún no las tiene.
_dependencies:
    @if [[ ! -d "{{frontend_dir}}/node_modules" ]]; then \
        echo "Instalando dependencias del frontend..."; \
        npm --prefix "{{frontend_dir}}" ci; \
    fi
