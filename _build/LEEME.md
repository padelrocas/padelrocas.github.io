# Actualizar la copia pública del ranking

1. Copiar el JSON de `<script id="state" type="application/json">` de la página de Claude
   (artifact 2b73fa2e-70d6-4e68-a6d2-df2dd4670d2d) a `_build/state.json`.
2. `python3 _build/build.py`  → regenera `americano/index.html` (solo lectura, sin botones de edición).
3. Commit y push a `main` si `americano/index.html` cambió.
