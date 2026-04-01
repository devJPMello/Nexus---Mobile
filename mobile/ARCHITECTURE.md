# Mobile Architecture Guide

## Folder rules

- `app/`: Expo Router entrypoints only (route wrappers and group layouts).
- `src/features/<feature>/screens`: full screen implementation for each domain.
- `src/features/<feature>/components`: components used only by that feature.
- `src/features/<feature>/hooks`: feature-specific hooks.
- `src/features/<feature>/services`: feature-specific API/service logic.
- `src/features/<feature>/types`: feature-specific types.
- `src/components/ui`: reusable visual primitives shared by multiple features.
- `src/components/common`: shared business-oriented components.
- `src/services/api`: Axios client and interceptors shared across features.
- `src/store`: global app state (Zustand).
- `src/theme`: design tokens and shared theme objects.
- `src/config`: environment and runtime configuration.

## Naming convention

- Route files in `app/` should end with `Route` component names.
- Feature screens should use `*Screen` names.
- Feature barrel file should expose only the intended public API for that feature.

## How to add a new screen

1. Create `src/features/<feature>/screens/<Name>Screen.tsx`.
2. Export it from `src/features/<feature>/index.ts`.
3. Create or update the route file in `app/...` and render the feature screen.
4. Keep route file thin: no business logic.
