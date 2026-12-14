/// <reference types="vite/client" />

declare module "*.js";

declare module "*.json";

interface Window {
  CONFIG: {
    BASE_URL: string,
    CLIENTASSISTANT:string,
    WS_URL?: string
    TILE_URL?: string
  }
}
