# ODCC Project Notes

- **Auto-push to live:** `origin` (`https://github.com/occupyjoshua/odcc.git`) deploys to a testing domain. Commit and push verified changes to `main` automatically without asking first, then pull/sync on the other Omarchy machine (`omarchy-desktop` / `omarchy-laptop`).
- **Build & previews:** Run `npm run build` to regenerate `dist/` and `python3 tools/render_previews.py` to refresh screenshots in `previews/` (`dist/` and `previews/` are gitignored).
