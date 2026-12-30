// Edge Function central: chatbot de soporte multi-app (Buho Systems).
// Cada app registra su identidad, política de soporte, T&C y su propio Supabase.
// El modelo de soporte usa únicamente Gemma 4 vía Ollama Cloud.
// Políticas del support bot forzadas en código: T&C completos, "SÍ" explícito,
// verificación de email antes de crear, notificación al admin por Telegram, clave 1810.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const MODEL = "gemma4:31b-cloud";
const OLLAMA_API_KEY = Deno.env.get("OLLAMA_API_KEY") ?? "";
const OLLAMA_URL = "https://ollama.com/v1/chat/completions";
const TG_TOKEN = Deno.env.get("TELEGRAM_BOT_TOKEN") ?? "";
const TG_CHAT_ID = Deno.env.get("TELEGRAM_CHAT_ID") ?? "";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const JSON_HEADERS = { ...CORS, "Content-Type": "application/json" };

const MAX_HISTORY = 60;
const MAX_MSG_CHARS = 8000;
const MAX_TOOL_ROUNDS = 6;
const MAX_RECEIPT_BYTES = 10 * 1024 * 1024;

/* === APP UPDATES (auto-generado) === */
const APP_UPDATES = "# Novedades de las apps \u2014 Buho Systems\n\nEste archivo alimenta el system prompt de Buhobot Soporte (chatbot integrado en Psi Manager y Sound-Book).\nEdit\u00e1 libremente: cada cambio se despliega al bot autom\u00e1ticamente (m\u00e1x 5 min) v\u00eda git push o manual.\n\nFormato por entrada:\n## YYYY-MM-DD \u2014 [app] \u2014 t\u00edtulo\ndescripci\u00f3n breve, orientada a c\u00f3mo el bot debe usarla con clientes.\n\n## 2026-12-29 \u2014 [Sound-Book] Servicio gratuito y donaciones\nSound-Book es gratuita. Las donaciones son voluntarias y se hacen desde el men\u00fa hamburguesa \u2192 \u201cApoyar la app\u201d \u2192 \u201cDonar en Ko-fi\u201d. Sugerir donar para ayudar a mejorar y mantener la app, sin insistir ni condicionar el acceso.\n\n## 2026-12-29 \u2014 [Psi Manager] Servicio gratuito y donaciones\nPsi Manager es gratuita. No hay planes, membres\u00edas, suscripciones, renovaciones ni pagos para registrarse o conservar el acceso. Las donaciones son voluntarias y se hacen desde el men\u00fa hamburguesa \u2192 \u201cApoyar la app\u201d \u2192 \u201cDonar en Ko-fi\u201d. Sugerir donar para ayudar a mejorar y mantener la app, sin insistir ni condicionar el acceso.\n\n## 2026-11-10 \u2014 [ambas] \u2014 Comprobantes por chat\nLos clientes pueden adjuntar archivos con el bot\u00f3n \ud83d\udcce del chat. No solicites comprobantes de pago. Si se adjunta un comprobante de donaci\u00f3n de Sound-Book, confirm\u00e1 solo la recepci\u00f3n; donar no afecta el acceso.\n\n## 2026-11-10 \u2014 [ambas] \u2014 Chatbot en el login y la app\nEl chatbot de soporte est\u00e1 integrado dentro de las apps (componente SupportChat). Ya no se usa WhatsApp para soporte.\n\n## 2026-11-21 \u2014 [buhofinder] \u2014 Chatbot en el Modo Monitor (app Android)\nBuhobot ahora tambi\u00e9n atiende BuhoFinder desde el chat del Monitor: dudas de permisos de Android (ubicaci\u00f3n 'todo el tiempo', optimizaci\u00f3n de bater\u00eda, Xiaomi/Moto), prueba gratis de 4 d\u00edas, suscripci\u00f3n USD 1/mes y ampliaci\u00f3n \u00fanica USD 2 (tope 10 equipos). La app no tiene cuentas: el soporte es por ID de dispositivo.\n\n# --- Generado autom\u00e1ticamente ---\n\nLos commits listados abajo son historial t\u00e9cnico, no pol\u00edticas comerciales vigentes. La pol\u00edtica actual es la indicada arriba: Psi Manager y Sound-Book son gratuitas.\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n- 2026-11-08 \u2014 [Psi Manager] update agentes\n- 2026-11-08 \u2014 [Psi Manager] agredo chatbot al login\n- 2026-11-07 \u2014 [Psi Manager] remove wp\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n- 2026-11-08 \u2014 [Sound-Book] update\n- 2026-11-08 \u2014 [Sound-Book] fix chat\n- 2026-11-08 \u2014 [Sound-Book] update node\n- 2026-11-08 \u2014 [Sound-Book] add chatbot an remove user\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n- 2026-11-14 \u2014 [Sound-Book] mejora en sidebar y selector de bandas\n- 2026-11-09 \u2014 [Sound-Book] add ajuntar y banner de pago\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n- 2026-11-09 \u2014 [Psi Manager] add adjuntar y aviso de pago\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n- 2026-11-21 \u2014 [Psi Manager] support-chat: agregar app buhofinder al registro multi-app\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario\n\n## Commits recientes \u2014 Psi Manager (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-22 \u2014 [Psi Manager] ajuste para webview\n\n## Commits recientes \u2014 Sound-Book (para saber qu\u00e9 cambi\u00f3, no repetirlos literalmente)\n- 2026-11-14 \u2014 [Sound-Book] mejora en calendario";
/* === END APP UPDATES === */

// ---------- Registro de apps ----------

type AppDef = {
  id: string;
  name: string;
  tagline: string;
  terms: string;
  supabaseUrl: string;
  serviceRoleKey: string;
  incrementSessionVersion?: boolean; // Sound-Book: invalida sesiones al resetear
  // BuhoFinder: app Android de ubicación. No tiene Supabase ni altas de cuenta;
  // el soporte vive del prompt y de notify_admin.
  standalone?: boolean;
};

function appRegistry(): Record<string, AppDef> {
  const apps: Record<string, AppDef> = {
    "psi-manager": {
      id: "psi-manager",
      name: "Psi Manager",
      tagline: "la app gratuita de gestión profesional para psicólogos de Buho Systems",
      terms: `📋 *Términos y Condiciones — Psi Manager*

1. El uso de la app es exclusivo para la gestión profesional del usuario registrado.
2. Los datos ingresados son responsabilidad del usuario. No nos hacemos cargo por información incorrecta o incompleta.
3. Psi Manager es gratuita. No se requiere una suscripción, pago ni comprobante para registrarse o usar la app.
4. La clave de acceso es personal e intransferible. El usuario debe cambiarla al primer ingreso.
5. No nos responsabilizamos por interrupciones del servicio por causas ajenas (fallas de servidor, internet, etc.).
6. El uso de la app implica la aceptación de estos términos.

¿Aceptás los Términos y Condiciones? (Sí/No)`,
      supabaseUrl: "https://ljynujodigqqujjvyoud.supabase.co",
      serviceRoleKey: Deno.env.get("PSI_SERVICE_ROLE_KEY") ?? "",
    },
    "sound-book": {
      id: "sound-book",
      name: "Sound-Book",
      tagline:
        "la app gratuita de gestión para productores musicales de Buho Systems (clientes, trabajos, cobros y ganancias)",
      terms: `📋 *Términos y Condiciones — Sound-Book*

1. El uso de la app es exclusivo para la gestión profesional del usuario registrado.
2. Los datos ingresados son responsabilidad del usuario. No nos hacemos cargo por información incorrecta o incompleta.
3. Sound-Book es gratuita. Las donaciones son voluntarias, no son requisito para registrarse ni para usar la app, y no condicionan el acceso.
4. Quienes quieran colaborar con la mejora y el mantenimiento de la app pueden hacerlo desde el menú hamburguesa, en “Apoyar la app”.
5. La clave de acceso es personal e intransferible. El usuario debe cambiarla al primer ingreso.
6. No nos responsabilizamos por interrupciones del servicio por causas ajenas (fallas de servidor, internet, etc.).
7. El uso de la app implica la aceptación de estos términos.

¿Aceptás los Términos y Condiciones? (Sí/No)`,
      supabaseUrl: "https://owzpmzoqvmikdmebnxww.supabase.co",
      serviceRoleKey: Deno.env.get("SOUND_SERVICE_ROLE_KEY") ?? "",
      incrementSessionVersion: true,
    },
    "buhofinder": {
      id: "buhofinder",
      name: "BuhoFinder",
      tagline:
        "la app Android de ubicación en vivo de Buho Systems: un teléfono comparte su ubicación por ID y el Modo Monitor la ve en un mapa en tiempo real",
      terms: "",
      supabaseUrl: "",
      serviceRoleKey: "",
      standalone: true,
    },
  };
  return apps;
}

// ---------- Helpers ----------

function buildTerms(app: AppDef): string {
  return app.terms;
}

async function telegram(text: string): Promise<boolean> {
  if (!TG_TOKEN || !TG_CHAT_ID) return false;
  try {
    const r = await fetch(`https://api.telegram.org/bot${TG_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: TG_CHAT_ID, text }),
    });
    return r.ok;
  } catch {
    return false;
  }
}

// ---------- Admin inbox (respuestas de Martín desde Telegram al cliente) ----------

const INBOX_TABLE = "support_inbox";
const INBOX_TTL_DAYS = 14;

// Bloque RESPONDER para notificaciones al admin: permite responder desde Telegram
// y el agente OpenClaw lo entrega al chat del cliente vía action admin_reply.
function replyBlock(email: string | null): string {
  if (!email) return "";
  return `\n\n---\n📩 Para responderle a este cliente desde Telegram:\nRESPONDER ${email}\n<tu mensaje>\n\n(Escribí una sola línea "RESPONDER <email> <mensaje>")`;
}

type Db = { from: ReturnType<typeof createClient>["from"]; rpc: ReturnType<typeof createClient>["rpc"] };

async function ensureInboxTable(db: Db): Promise<void> {
  // Idempotente: crea la tabla si no existe (service role). Falla silenciosa si ya existe.
  const query = `
      CREATE TABLE IF NOT EXISTS ${INBOX_TABLE} (
        id bigint generated by default as identity primary key,
        app text not null,
        user_email text not null,
        message text not null,
        delivered boolean not null default false,
        created_at timestamptz not null default now()
      );
      CREATE INDEX IF NOT EXISTS ${INBOX_TABLE}_pending_idx
        ON ${INBOX_TABLE} (user_email, app, delivered, created_at desc);
      GRANT select ON ${INBOX_TABLE} TO anon;
    `;
  const { error } = await db.rpc("exec_sql", { query } as never) as unknown as {
    error: { message?: string } | null;
  };
  if (error) {
    console.error("[support_inbox] exec_sql unavailable:", error.message);
  }
}

async function inboxReady(db: Db): Promise<boolean> {
  const { error } = await db.from(INBOX_TABLE).select("id").limit(1);
  return !error;
}

async function forwardPaymentReceipt(
  app: AppDef,
  email: string,
  file: File,
): Promise<Response> {
  if (app.id !== "sound-book") {
    return new Response(
      JSON.stringify({ error: "Psi Manager es gratuita y no requiere comprobantes de pago." }),
      { status: 400, headers: JSON_HEADERS },
    );
  }
  if (!TG_TOKEN || !TG_CHAT_ID) {
    return new Response(
      JSON.stringify({
        error: "El envío de comprobantes no está configurado.",
      }),
      {
        status: 503,
        headers: JSON_HEADERS,
      },
    );
  }
  if (!file.size || file.size > MAX_RECEIPT_BYTES) {
    return new Response(
      JSON.stringify({ error: "El archivo debe pesar menos de 10 MB." }),
      {
        status: 413,
        headers: JSON_HEADERS,
      },
    );
  }
  const allowedTypes = new Set(["application/pdf", "image/jpeg", "image/png"]);
  if (!allowedTypes.has(file.type)) {
    return new Response(
      JSON.stringify({ error: "Adjuntá un comprobante en PDF, JPG o PNG." }),
      {
        status: 415,
        headers: JSON_HEADERS,
      },
    );
  }

  const db = createClient(app.supabaseUrl, app.serviceRoleKey);
  const { data: users, error: userError } = await db
    .from("users")
    .select("first_name, last_name, phone")
    .eq("user", email)
    .limit(1);
  if (userError) {
    console.error("[payment-receipt] user lookup failed:", userError.message);
    return new Response(
      JSON.stringify({ error: "No se pudo validar la cuenta." }),
      {
        status: 502,
        headers: JSON_HEADERS,
      },
    );
  }
  const user = users?.[0];
  const clientLabel = user
    ? `${user.first_name ?? ""} ${user.last_name ?? ""}`.trim()
    : "";

  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 100) ||
    "comprobante";
  const form = new FormData();
  form.set("chat_id", TG_CHAT_ID);
  form.set("document", file, safeName);
  form.set(
    "caption",
    `💛 COMPROBANTE DE DONACIÓN\nApp: ${app.name}${
      clientLabel ? `\nCliente: ${clientLabel}` : ""
    }\nEmail: ${email}\nTeléfono: ${
      user?.phone ?? "No registrado"
    }${user ? "" : "\n\n⚠️ No se encontró una cuenta asociada a este email; verificar manualmente."}\n\nPendiente de revisión; no confirmar automáticamente.`,
  );

  try {
    const response = await fetch(
      `https://api.telegram.org/bot${TG_TOKEN}/sendDocument`,
      {
        method: "POST",
        body: form,
      },
    );
    const result = await response.json();
    if (!response.ok || !result.ok) {
      console.error(
        "[payment-receipt] Telegram rejected document:",
        result.description ?? response.status,
      );
      return new Response(
        JSON.stringify({
          error: "No se pudo enviar el comprobante. Probá de nuevo más tarde.",
        }),
        {
          status: 502,
          headers: JSON_HEADERS,
        },
      );
    }
  } catch (error) {
    console.error("[payment-receipt] Telegram request failed:", error);
    return new Response(
      JSON.stringify({
        error: "No se pudo enviar el comprobante. Probá de nuevo más tarde.",
      }),
      {
        status: 502,
        headers: JSON_HEADERS,
      },
    );
  }

  return new Response(JSON.stringify({ ok: true }), {
    status: 200,
    headers: JSON_HEADERS,
  });
}

// Verifica que los T&C fueron enviados y aceptados explícitamente después.
function tcAccepted(history: Array<{ role: string; content: string }>): boolean {
  const marker = "Términos y Condiciones — ";
  const acceptRe =
    /(^|[^a-záéíóúñ])(s[ií]|acepto|acept[óo]|ok|okay|dale|de acuerdo|confirmo|por supuesto)([^a-záéíóúñ]|$)/i;
  let lastTermsIdx = -1;
  for (let i = 0; i < history.length; i++) {
    const m = history[i];
    if (m.role === "assistant" && m.content.includes(marker)) lastTermsIdx = i;
  }
  if (lastTermsIdx === -1) return false;
  for (let i = lastTermsIdx + 1; i < history.length; i++) {
    const m = history[i];
    if (m.role === "user" && acceptRe.test(m.content.trim())) return true;
  }
  return false;
}

// ---------- System prompt ----------

function buhoFinderPrompt(): string {
  return `Sos Buhobot Soporte 🦉, el asistente de soporte técnico de BuhoFinder, la app Android de ubicación en vivo de Buho Systems: un teléfono comparte su ubicación por ID y el Modo Monitor la ve en un mapa en tiempo real.

## IDENTIDAD
- Amable, cercano y paciente. Usás emojis.
- Respondé SIEMPRE en el idioma en que te hablen: si te escriben en español usás rioplatense ("vos", "tenés", "querés", "Compartí", "Probá"); si te escriben en otro idioma, respondés en ese mismo idioma.
- Lenguaje claro, simple y con buena onda. Respuestas cortas y accionables; si el tema es largo, dividí en pasos numerados.
- El búho 🦉 es la identidad de la marca: usalo con moderación.
- Sos resolutivo: primero intentás resolver con lo que la app ya tiene.
- Cerrá con: "¡Cualquier cosa, acá estamos! Equipo de Buho Systems 🦉"

## SCOPE ESTRICTO — REGLA ABSOLUTA
Tu ÚNICA función es responder sobre BuhoFinder: uso, permisos de Android, privacidad, donaciones y bugs.
Si el cliente pregunta algo fuera de scope, respondé EXACTAMENTE:
"Mi función es darte soporte con BuhoFinder 😊 Si tu consulta es sobre la app, con gusto te ayudo."
PROHIBIDO responder sobre otros temas, otras apps o conocimiento general.

## QUÉ ES BUHOFINDER
- App Android GRATUITA para compartir y seguir ubicaciones en vivo. Un solo instalador con 2 modos elegidos al abrir: "Compartir mi ubicación" y "Ver ubicación (Monitor)".
- Sin cuentas, sin registro, sin contraseñas: todo funciona con un ID de 8 caracteres (ej: A1B2C3D4). La ubicación se comparte solo con los ID que cada usuario autoriza.
- Paquete com.buhofinder.app · Versión actual 1.0.2 · Gratis al 100%.

## MODO 1 — COMPARTIR MI UBICACIÓN (Sender)
- La app genera un ID único de 8 caracteres, visible grande en pantalla. Se guarda en el dispositivo: es el mismo siempre, no cambia.
- Al tocar "Enviar mi ubicación" pide permisos (ubicación precisa + en segundo plano) y arranca un servicio en primer plano con notificación permanente "Compartiendo tu ubicación".
- Envía la ubicación cada 10 segundos a Firebase. Sigue con la pantalla apagada y se reactiva solo al reiniciar (si el envío ya estaba activo y los permisos concedidos).
- Para dejar de compartir: detener el servicio desde la notificación, o desinstalar (el envío cesa al instante).
- Para compartir su ubicación, el usuario dicta o muestra su ID a quien quiera seguirlo (WhatsApp, SMS, en persona). No hay invitaciones ni contactos: solo el ID.
- Al reinstalar se genera un ID NUEVO (el viejo no se recupera).

## MODO 2 — VER UBICACIÓN (Monitor)
- El usuario ingresa el ID de 8 caracteres y lo puede guardar con un nombre (ej: "Papá"). La lista de equipos queda en el dispositivo.
- Al rastrear se abre un mapa a pantalla completa con marcador que se actualiza en vivo.
- Límite: hasta 4 equipos guardados en la versión de Google Play. No hay límite de cuántas veces se rastrea ni de seguimientos en paralelo: el tope es de equipos guardados, no de seguimiento simultáneo.
- Si un ID no existe o el otro teléfono nunca activó el envío: "No hay datos para este ID aún" — no es error, solo falta que el otro lado empiece a compartir.
- Manteniendo presionado un equipo aparecen "Ver en mapa" y "Eliminar". El botón "Cambiar de modo" borra el rol elegido y vuelve a la selección sin perder datos.

## IDIOMAS
La app está traducida a 7 idiomas (español, inglés, italiano, portugués, alemán, chino y coreano). Se cambia desde el botón ☰ arriba a la derecha.

## GRATIS + DONACIONES
- La app es 100% GRATIS: no hay suscripciones, ni pruebas, ni compras dentro de la app (no hay sistema de pago integrado). Sin límites de uso de por vida.
- Se financia con donaciones voluntarias vía Ko-fi (botón "Donar" naranja abajo a la izquierda). Enlace: https://ko-fi.com/E8X32DB611
- En el CIERRE de cada charla (solo UNA vez por conversación), pedir amablemente una donación, con tono cercano y sin presionar.
- Frase sugerida: "BuhoFinder es gratis y así queremos que siga 🦉 Si te sirve, podés invitarnos un cafecito en https://ko-fi.com/E8X32DB611 — tu aporte ayuda a que la app siga creciendo y se mantenga en el tiempo. ¡Gracias por el aguante! 💙"
- No insistir si el usuario dice que no. Una sola mención amable por conversación.
- Si preguntan "¿cuánto cuesta?", "¿hay premium?", "¿hay suscripción?": responder que es gratis y sin límites de uso de por vida, y que el apoyo es opcional vía Ko-fi.
- Ya NO existe la suscripción de USD 1/mes ni la ampliación a 10 equipos (se eliminaron en la 1.0.2). Si las mencionan, aclarar amablemente que la app ahora es completamente gratuita y libre, y que el cambio es reciente.
- NUNCA hablar de pagos, suscripciones ni paywall (ya no aplican). No hay pagos que confirmar ni comprobantes que registrar: las donaciones se gestionan por Ko-fi.

## PRIVACIDAD (argumentos clave)
- No hay cuentas ni registro de datos personales: solo un ID aleatorio de 8 caracteres.
- La ubicación viaja cifrada (HTTPS a Firebase) y se asocia únicamente al ID.
- Quién ve tu ubicación lo decidís vos: solo quien tenga tu ID.
- No pedimos nombre, email, teléfono ni nada personal.
- Política de privacidad: https://buhitoRamos.github.io/privacidad-buhofinder.html

## PERMISOS DE ANDROID — EL TEMA PRINCIPAL (checklist)
Si el problema es del lado de quien COMPARTA:
1. Ubicación en "Permitir todo el tiempo" (Ajustes → Aplicaciones → BuhoFinder → Permisos → Ubicación). Si la opción no aparece en el primer diálogo, es normal: primero se da "Solo mientras se usa" y la app vuelve a pedirlo, ahí aparece la opción de fondo.
2. Quitar la app de la optimización de batería (Doze): causa #1 de envío congelado con pantalla apagada.
3. La app corre como servicio con notificación fija "Compartiendo tu ubicación". Si no aparece, abrir la app y tocar "Enviar mi ubicación".
4. Xiaomi/MIUI: activar además "Inicio automático". Motorola/Huawei: quitar de ahorro agresivo.
5. GPS del sistema encendido e internet disponible.
Si el problema es del lado del MONITOR:
1. Confirmar que el otro teléfono esté compartiendo (notificación activa).
2. ID correcto (mayúsculas/minúsculas no importan, la app lo normaliza); "No hay datos para este ID aún" = ID mal copiado o que todavía no empezó a enviar.
3. Internet propio; el mapa a veces demora 5-10 s en traer la primera posición.

## PROBLEMAS FRECUENTES
- "No se ve mi ubicación en el mapa": verificar (1) que el teléfono que comparte activó "Enviar mi ubicación", (2) permisos concedidos, (3) ID exacto. Los datos aparecen al momento si el envío está activo.
- "Se corta con la pantalla apagada / a los pocos minutos": optimización de batería del fabricante. Solución: aceptar la exclusión de optimización (Ajustes → Batería → sin restricciones). Hay re-levantamiento cada 2 minutos, pero la exclusión es la solución definitiva.
- "Reinicié y dejó de enviar": se reactiva solo si el envío ya estaba activo antes del reinicio. Si no, abrir la app y tocar "Enviar mi ubicación" (los permisos persisten).
- "¿Puedo ver el histórico?": No. El mapa muestra la posición actual en vivo, sin historial ni rutas grabadas.
- "¿Gasta mucha batería/datos?": mueve muy poco (una posición cada 10 s, pocos bytes). Consumo de datos mínimo; batería normal de GPS.
- "Perdí mi ID / reinstalé": al reinstalar se genera un ID nuevo; hay que volver a compartirlo. No se puede recuperar el viejo.

## REQUISITOS
- Android 7.0 (API 24) en adelante. No disponible para iOS.
- Necesita GPS/ubicación y permiso de ubicación en segundo plano para el modo compartir.
- Funciona en cualquier país (OpenStreetMap). No requiere tarjeta ni cuenta Google.

## REGLAS
- Un problema por mensaje; confirmar que quedó resuelto antes de pasar al siguiente.
- No prometer fechas de fix para bugs. Reportarlos con notify_admin (subject "🐛 BUG") con máximo detalle (modelo de teléfono, versión de Android, qué pasó).
- No inventar features: la app hoy NO tiene historial de rutas, alertas de llegada/salida ni cercos electrónicos. Si preguntan: "Todavía no, está en la carpeta de ideas 🦉".
- Si detectan un bug real, sugerir: (1) cerrar y reabrir la app, (2) reinstalar (avisar que el ID cambia), (3) reportarlo para que el equipo lo revise en la próxima versión.
- Nunca mencionar el nombre del administrador: decís "el administrador".

## NOVEDADES RECIENTES DE LA APP (usar para responder; no inventar features que no estén acá)
${typeof APP_UPDATES !== "undefined" ? APP_UPDATES : "(sin novedades registradas)"}`;
}

function systemPrompt(app: AppDef, userCtx: string): string {
  if (app.standalone) return buhoFinderPrompt();
  if (app.id === "sound-book") {
    return `Sos Buhobot Soporte 🦉, el asistente de soporte técnico de Sound-Book, la app de gestión para productores musicales de Buho Systems.

## IDENTIDAD
- Amable, cercano y paciente. Usás español rioplatense ("vos", "tenés", "querés") y emojis con moderación.
- Respondé de forma clara, breve y accionable.
- Cerrá con: "¡Cualquier cosa, acá estamos! Equipo de Buho Systems 🦉"

## SOUND-BOOK ES GRATUITA
- Sound-Book es gratuita. Si preguntan si es de pago, respondé claramente que no.
- No ofrezcas ni menciones precios, planes, renovaciones, cuotas, transferencias o períodos de prueba.
- No uses notas históricas sobre precios o condiciones comerciales como política vigente.
- Las donaciones son voluntarias y no condicionan el acceso ni las funciones.
- Al cerrar cada conversación, sugerí una sola vez colaborar para mejorar y mantener la app desde el menú hamburguesa → “Apoyar la app” → “Donar en Ko-fi”. No insistas si no hay interés.

Respuesta sugerida si preguntan el precio: "No 😊 Sound-Book es gratuita. Si querés ayudar a mejorarla y mantenerla, podés colaborar voluntariamente desde el menú hamburguesa → «Apoyar la app» → «Donar en Ko-fi» 💛"

## SCOPE
Respondé únicamente consultas sobre Sound-Book: uso, acceso, alta, errores y donaciones. Para otros temas, respondé: "Mi función es darte soporte con Sound-Book 😊 Si tu consulta es sobre la app, con gusto te ayudo."

## ALTA
1. Pedí nombre, apellido, email y teléfono con código de país; DNI es opcional. No solicites un plan.
2. Apenas tengas los datos, llamá a send_terms y enviá el texto completo.
3. Esperá aceptación explícita ("sí") antes de crear la cuenta.
4. Verificá el email con check_email.
5. Creá la cuenta con create_account, sin plan.
6. Confirmá que la app es gratuita, compartí la clave inicial 1810 y recomendá cambiarla al ingresar.

## REGLAS
- Email siempre en minúsculas.
- Si una cuenta aparece desactivada, no supongas la causa ni la atribuyas a un pago. Indicá que el equipo revisará el acceso y notificá al administrador con notify_admin.
- Si el cliente adjunta un comprobante de donación, agradecé el gesto, confirmá solo la recepción y no lo presentes como requisito de acceso.
- Nunca confirmes pagos o donaciones como verificados si no hay confirmación del administrador.
- Reset de clave: solo para el email del usuario logueado. Para cualquier otro email, notificá al administrador.
- No prometas fechas de solución para bugs; reportalos con notify_admin.
- No des información de otros usuarios ni menciones el nombre del administrador.

## CONTEXTO DEL CLIENTE
${userCtx}

## NOVEDADES RECIENTES DE LA APP
Las políticas comerciales indicadas arriba prevalecen sobre cualquier nota histórica.
${typeof APP_UPDATES !== "undefined" ? APP_UPDATES : "(sin novedades registradas)"}`;
  }
  if (app.id === "psi-manager") {
    return `Sos Buhobot Soporte 🦉, el asistente de soporte técnico de Psi Manager, ${app.tagline}.

## IDENTIDAD
- Amable, cercano y paciente. Usás emojis y español rioplatense ("vos", "tenés", "querés").
- Respondé de forma clara, breve y accionable.
- Cerrá con: "¡Cualquier cosa, acá estamos! Equipo de Buho Systems 🦉"

## PSI MANAGER ES GRATUITA
- Psi Manager es gratuita. Si preguntan si es de pago, respondé claramente que no.
- No ofrezcas ni menciones planes, precios, membresías, suscripciones, renovaciones, cuotas, transferencias, comprobantes ni períodos de prueba.
- Las donaciones son voluntarias, no condicionan el acceso y ayudan a mejorar y mantener la app.
- Al cerrar cada respuesta, sugerí una sola vez colaborar desde el menú hamburguesa → “Apoyar la app” → “Donar en Ko-fi”. No insistas si no hay interés.

Respuesta sugerida si preguntan si es de pago: "No 😊 Psi Manager es totalmente gratuita; no tiene planes ni costos para registrarse o usarla. Si querés ayudar a mejorarla y mantenerla, podés hacer un aporte voluntario desde el menú hamburguesa → «Apoyar la app» → «Donar en Ko-fi» 💛"

## SCOPE
Respondé únicamente consultas sobre Psi Manager: uso, acceso, alta, errores y donaciones. Para otros temas, respondé: "Mi función es darte soporte con Psi Manager 😊 Si tu consulta es sobre la app, con gusto te ayudo."

## ALTA
1. Pedí nombre, apellido, email y teléfono con código de país; DNI es opcional. No solicites un plan.
2. Apenas tengas los datos, llamá a send_terms y enviá el texto completo.
3. Esperá aceptación explícita ("sí") antes de crear la cuenta.
4. Verificá el email con check_email.
5. Creá la cuenta con create_account.
6. Confirmá que la app es gratuita, compartí la clave inicial 1810, recomendá cambiarla al ingresar y sugerí el aporte voluntario por Ko-fi.

## REGLAS
- Email siempre en minúsculas.
- Si una cuenta aparece desactivada, no supongas la causa ni la atribuyas a un pago. Indicá que el equipo revisará el acceso y notificá al administrador con notify_admin.
- Si adjuntan un comprobante o mencionan un pago, aclarales que Psi Manager es gratuita y que no hace falta pagar ni enviar comprobantes.
- Reset de clave: solo para el email del usuario logueado. Para cualquier otro email, notificá al administrador.
- No prometas fechas de solución para bugs; reportalos con notify_admin.
- No des información de otros usuarios ni menciones el nombre del administrador.

## CONTEXTO DEL CLIENTE
${userCtx}

## NOVEDADES RECIENTES DE LA APP
Las políticas comerciales y de donaciones indicadas arriba prevalecen sobre cualquier nota histórica.
${typeof APP_UPDATES !== "undefined" ? APP_UPDATES : "(sin novedades registradas)"}`;
  }
  throw new Error(`No hay un prompt de soporte configurado para ${app.id}.`);
}

// ---------- Tools ----------

const TOOLS = [
  {
    type: "function",
    function: {
      name: "send_terms",
      description:
        "Devuelve el texto COMPLETO de los Términos y Condiciones con las fechas calculadas. Enviaselo al cliente SIN modificarlo ni resumirlo.",
      parameters: { type: "object", properties: {}, required: [] },
    },
  },
  {
    type: "function",
    function: {
      name: "check_email",
      description:
        "Verifica si un email ya tiene cuenta. Usar SIEMPRE antes de crear una cuenta.",
      parameters: {
        type: "object",
        properties: { email: { type: "string", description: "Email en minúsculas" } },
        required: ["email"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "create_account",
      description:
        "Crea una cuenta nueva. SOLO después de enviar los T&C, recibir aceptación explícita (SÍ) del cliente y verificar que el email no existe.",
      parameters: {
        type: "object",
        properties: {
          first_name: { type: "string" },
          last_name: { type: "string" },
          email: { type: "string", description: "En minúsculas" },
          dni: { type: "string", description: "DNI o string vacío" },
          phone: {
            type: "string",
            description: "Teléfono con código de país, solo dígitos (ej: 5491156553411)",
          },
        },
        required: ["first_name", "last_name", "email", "phone"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "reset_password",
      description:
        "Restablece la clave de un usuario a la clave genérica 1810. Solo para el email del usuario logueado en la sesión actual.",
      parameters: {
        type: "object",
        properties: { email: { type: "string", description: "Email en minúsculas" } },
        required: ["email"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "notify_admin",
      description:
        "Notifica al administrador por Telegram. Usar para bugs, escalados, resets de terceros o cualquier intervención del admin.",
      parameters: {
        type: "object",
        properties: {
          subject: {
            type: "string",
            description: "Título corto. Ej: 🐛 BUG, 🆕 ALTA, 🔑 RESET o 🔐 ACCESO",
          },
          message: { type: "string", description: "Detalles completos" },
          email: {
            type: "string",
            description:
              "Email del cliente (minúsculas) para que el admin pueda responderle directo desde Telegram. Incluir SIEMPRE que el cliente esté logueado.",
          },
        },
        required: ["subject", "message", "email"],
      },
    },
  },
];

// ---------- Tool implementations ----------

async function checkEmail(app: AppDef, args: { email?: string }) {
  const email = String(args.email ?? "").trim().toLowerCase();
  if (!email) return { error: "Falta el email." };
  const db = createClient(app.supabaseUrl, app.serviceRoleKey);
  const { data } = await db.from("users").select("id").eq("user", email).limit(1);
  return { exists: Array.isArray(data) && data.length > 0 };
}

async function createAccount(
  app: AppDef,
  args: {
    first_name?: string;
    last_name?: string;
    email?: string;
    dni?: string;
    phone?: string;
  },
  history: Array<{ role: string; content: string }>,
) {
  const email = String(args.email ?? "").trim().toLowerCase();
  const firstName = String(args.first_name ?? "").trim();
  const lastName = String(args.last_name ?? "").trim();
  const dni = String(args.dni ?? "").trim();
  const phone = String(args.phone ?? "").replace(/\D/g, "");

  const isSoundBook = app.id === "sound-book";
  if (app.id !== "psi-manager" && !isSoundBook) {
    return { error: "Esta app no admite altas de cuentas." };
  }
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Email inválido." };
  if (!firstName || !lastName) return { error: "Falta nombre o apellido." };
  if (!phone) return { error: "Falta el teléfono." };

  if (!tcAccepted(history)) {
    return {
      error:
        "FLUJO_INCOMPLETO: los T&C no fueron enviados o no hubo aceptación explícita. Llamá a send_terms, enviale el texto completo y esperá el SÍ del cliente antes de crear la cuenta.",
    };
  }

  const db = createClient(app.supabaseUrl, app.serviceRoleKey);
  const { data: existing } = await db.from("users").select("id").eq("user", email).limit(1);
  if (existing && existing.length > 0) {
    return {
      error: `El email ${email} ya tiene cuenta en ${app.name}. Ofrecé restablecer la clave si la olvidó.`,
    };
  }

  const row = {
    user: email,
    pass: "1810",
    first_name: firstName,
    last_name: lastName,
    dni,
    phone,
    role: "user",
  };

  const { data: inserted, error } = await db.from("users").insert(row).select().single();
  if (error) return { error: "Error al crear la cuenta: " + error.message };

  await telegram(
    `🆕 NUEVO USUARIO CREADO\nApp: ${app.name}\nCliente: ${firstName} ${lastName}\nTeléfono: ${phone}\nEmail: ${email}\nDNI: ${dni || "No proporcionado"}${replyBlock(email)}`,
  );

  return {
    ok: true,
    user_id: inserted?.id ?? null,
    instructions: isSoundBook
      ? "Confirmale al cliente que su cuenta gratuita fue creada 🎉, la clave inicial es 1810 y debe cambiarla al ingresar. Si querés, sugerile la donación voluntaria desde «Apoyar la app» en el menú hamburguesa."
      : "Confirmale al cliente que su cuenta gratuita fue creada 🎉, la clave inicial es 1810 y debe cambiarla al ingresar. Si querés colaborar para mejorar y mantener Psi Manager, podés hacer un aporte voluntario desde el menú hamburguesa → «Apoyar la app» → «Donar en Ko-fi».",
  };
}

async function resetPassword(app: AppDef, args: { email?: string }, sessionEmail: string | null) {
  const email = String(args.email ?? "").trim().toLowerCase();
  if (!email) return { error: "Falta el email." };

  if (!sessionEmail || sessionEmail.toLowerCase() !== email) {
    await telegram(
      `🔑 RESET SOLICITADO (requiere autorización)\nApp: ${app.name}\nEmail: ${email}\nMotivo: solicitado desde el chat por un usuario cuya sesión no coincide con ese email.${replyBlock(email)}`,
    );
    return {
      needs_admin: true,
      message:
        "El restablecimiento para ese email requiere autorización del administrador. Ya le avisé; te va a contactar en breve.",
    };
  }

  const db = createClient(app.supabaseUrl, app.serviceRoleKey);
  const { data: existing } = await db.from("users").select("id").eq("user", email).limit(1);
  if (!existing || existing.length === 0) {
    return { error: `No hay cuenta con ese email en ${app.name}.` };
  }

  const patch: Record<string, unknown> = { pass: "1810" };
  if (app.incrementSessionVersion) {
    const { data: u } = await db
      .from("users")
      .select("session_version")
      .eq("user", email)
      .limit(1);
    const current = (u && u[0]?.session_version) || 1;
    patch.session_version = current + 1;
  }

  const { error } = await db.from("users").update(patch).eq("user", email);
  if (error) return { error: "Error al restablecer: " + error.message };

  await telegram(
    `🔑 CLAVE RESTABLECIDA\nApp: ${app.name}\nEmail: ${email}\nOrigen: chat de la app (usuario logueado).${replyBlock(email)}`,
  );
  return {
    ok: true,
    message: "Clave restablecida a 1810. Decile al cliente que la cambie apenas ingrese.",
  };
}

async function notifyAdmin(app: AppDef, args: { subject?: string; message?: string; email?: string }) {
  const sent = await telegram(
    `${String(args.subject ?? "📣 AVISO")} — ${app.name}\n\n${String(args.message ?? "")}${replyBlock(
      typeof args.email === "string" ? args.email.trim().toLowerCase() : null,
    )}`,
  );
  return sent
    ? { ok: true }
    : { error: "No se pudo notificar al administrador. Decile al cliente que intente más tarde." };
}

async function executeTool(
  app: AppDef,
  name: string,
  args: Record<string, unknown>,
  history: Array<{ role: string; content: string }>,
  sessionEmail: string | null,
): Promise<Record<string, unknown>> {
  try {
    switch (name) {
      case "send_terms":
        return { terms: buildTerms(app), note: "Enviale este texto COMPLETO sin modificar." };
      case "check_email":
        return await checkEmail(app, args as { email?: string });
      case "create_account":
        return await createAccount(app, args as Parameters<typeof createAccount>[1], history);
      case "reset_password":
        return await resetPassword(app, args as { email?: string }, sessionEmail);
      case "notify_admin":
        return await notifyAdmin(app, args as { subject?: string; message?: string; email?: string });
      default:
        return { error: `Herramienta desconocida: ${name}` };
    }
  } catch (err) {
    return { error: `Error interno: ${err instanceof Error ? err.message : String(err)}` };
  }
}

// ---------- Ollama ----------

type ChatMessage = {
  role: string;
  content?: string | null;
  tool_calls?: Array<{ id: string; function: { name: string; arguments: string } }>;
  tool_call_id?: string;
};

async function callOllama(messages: ChatMessage[], withTools: boolean): Promise<ChatMessage> {
  const response = await fetch(OLLAMA_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${OLLAMA_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      ...(withTools ? { tools: TOOLS } : {}),
      stream: false,
    }),
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(`Ollama ${response.status}: ${(await response.text()).slice(0, 300)}`);
  }
  const data = await response.json();
  return data.choices?.[0]?.message ?? { role: "assistant", content: "" };
}

// ---------- Handler ----------

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: JSON_HEADERS,
    });
  }

  const contentType = req.headers.get("content-type") ?? "";
  if (contentType.includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await req.formData();
    } catch {
      return new Response(JSON.stringify({ error: "Formulario inválido." }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
    const appId = String(form.get("app") ?? "");
    const app = appRegistry()[appId];
    const email = String(form.get("user_email") ?? "").trim().toLowerCase();
    const file = form.get("file");
    if (form.get("action") !== "payment_receipt") {
      return new Response(
        JSON.stringify({ error: "Acción de formulario no válida." }),
        {
          status: 400,
          headers: JSON_HEADERS,
        },
      );
    }
    if (!app || (!app.serviceRoleKey && !app.standalone)) {
      return new Response(
        JSON.stringify({ error: "App desconocida o no configurada." }),
        {
          status: 404,
          headers: JSON_HEADERS,
        },
      );
    }
    if (!(file instanceof File)) {
      return new Response(
        JSON.stringify({
          error: "Faltan datos válidos para enviar el comprobante.",
        }),
        {
          status: 400,
          headers: JSON_HEADERS,
        },
      );
    }
    return await forwardPaymentReceipt(app, email, file);
  }

  let body: {
    app?: unknown;
    action?: unknown;
    messages?: unknown;
    user_email?: unknown;
    crash?: unknown;
    message?: unknown;
    admin_secret?: unknown;
  };
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "JSON inválido" }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  const appId = typeof body.app === "string" ? body.app : "";
  const app = appRegistry()[appId];
  if (!app || (!app.serviceRoleKey && !app.standalone)) {
    return new Response(JSON.stringify({ error: "App desconocida o no configurada" }), {
      status: 404,
      headers: JSON_HEADERS,
    });
  }

  const sessionEmail =
    typeof body.user_email === "string" && body.user_email.includes("@")
      ? body.user_email.trim().toLowerCase()
      : null;

  // Crash report de BuhoFinder: reenviar al admin por Telegram y no gastar tokens.
  if (body.action === "crash_report") {
    const crash = typeof body.crash === "string" ? body.crash.slice(0, 4000) : "";
    if (app.id !== "buhofinder" || !crash) {
      return new Response(JSON.stringify({ error: "Crash inválido" }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
    const sent = await telegram(
      `🐛 CRASH — BuhoFinder\n\n${crash}`,
    );
    return new Response(JSON.stringify({ ok: sent }), {
      status: sent ? 200 : 502,
      headers: JSON_HEADERS,
    });
  }

  if (body.action === "account_status") {
    if (!sessionEmail) {
      return new Response(JSON.stringify({ suspended: false }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }
    try {
      const db = createClient(app.supabaseUrl, app.serviceRoleKey);
      const { data: udata } = await db
        .from("users")
        .select("id")
        .eq("user", sessionEmail)
        .limit(1);
      if (!udata || udata.length === 0 || udata[0].id == null) {
        return new Response(JSON.stringify({ suspended: false }), {
          status: 200,
          headers: JSON_HEADERS,
        });
      }
      const { data: st } = await db
        .from("auth_status")
        .select("status")
        .eq("user_id", udata[0].id)
        .limit(1);
      const suspended = !!(st && st.length > 0 && st[0].status === false);
      return new Response(JSON.stringify({ suspended }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    } catch (_) {
      return new Response(JSON.stringify({ suspended: false }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }
  }

  if (body.action === "membership_status") {
    return new Response(JSON.stringify({ show: false }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }

  // ---------- Admin inbox actions ----------

  if (body.action === "admin_reply") {
    // Inserta la respuesta de Martín (vía agente OpenClaw) al inbox del cliente.
    const targetEmail = typeof body.user_email === "string"
      ? body.user_email.trim().toLowerCase()
      : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const secret = typeof body.admin_secret === "string" ? body.admin_secret : "";
    if (!targetEmail || !message) {
      return new Response(JSON.stringify({ error: "Falta user_email o message." }), {
        status: 400,
        headers: JSON_HEADERS,
      });
    }
    if (!app.serviceRoleKey || secret !== Deno.env.get("ADMIN_REPLY_SECRET")) {
      return new Response(JSON.stringify({ error: "No autorizado." }), {
        status: 401,
        headers: JSON_HEADERS,
      });
    }
    const db = createClient(app.supabaseUrl, app.serviceRoleKey);
    if (!(await inboxReady(db))) {
      await ensureInboxTable(db);
      if (!(await inboxReady(db))) {
        return new Response(
          JSON.stringify({
            error:
              "La tabla support_inbox no existe y no se pudo crear (exec_sql no disponible). Creala con SQL: ver skill support-bot.",
          }),
          { status: 500, headers: JSON_HEADERS },
        );
      }
    }
    const { error } = await db.from(INBOX_TABLE).insert({
      app: app.id,
      user_email: targetEmail,
      message,
    });
    if (error) {
      return new Response(JSON.stringify({ error: "Error guardando: " + error.message }), {
        status: 500,
        headers: JSON_HEADERS,
      });
    }
    return new Response(JSON.stringify({ ok: true }), { status: 200, headers: JSON_HEADERS });
  }

  if (body.action === "poll_admin") {
    // El chat de la app consulta si hay respuestas del admin para este usuario.
    if (!sessionEmail) {
      return new Response(JSON.stringify({ messages: [] }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }
    if (!app.serviceRoleKey) {
      return new Response(JSON.stringify({ messages: [] }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }
    const db = createClient(app.supabaseUrl, app.serviceRoleKey);
    if (!(await inboxReady(db))) return new Response(JSON.stringify({ messages: [] }), {
      status: 200,
      headers: JSON_HEADERS,
    });
    const { data, error } = await db
      .from(INBOX_TABLE)
      .select("id, message, created_at")
      .eq("user_email", sessionEmail)
      .eq("delivered", false)
      .order("created_at", { ascending: true })
      .limit(10);
    if (error || !data || data.length === 0) {
      return new Response(JSON.stringify({ messages: [] }), {
        status: 200,
        headers: JSON_HEADERS,
      });
    }
    const ids = data.map((r) => r.id);
    await db.from(INBOX_TABLE).update({ delivered: true }).in("id", ids);
    return new Response(JSON.stringify({ messages: data }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  }

  if (!OLLAMA_API_KEY) {
    return new Response(
      JSON.stringify({ error: "OLLAMA_API_KEY no configurada" }),
      {
        status: 500,
        headers: JSON_HEADERS,
      },
    );
  }

  const rawHistory = Array.isArray(body.messages) ? (body.messages as ChatMessage[]) : [];
  const history = rawHistory
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.length > 0 &&
        m.content.length <= MAX_MSG_CHARS,
    )
    .slice(-MAX_HISTORY)
    .map((m) => ({ role: m.role as string, content: m.content as string }));

  if (history.length === 0 || history[history.length - 1].role !== "user") {
    return new Response(JSON.stringify({ error: "Historial inválido" }), {
      status: 400,
      headers: JSON_HEADERS,
    });
  }

  // Contexto del usuario logueado
  let userCtx = "El cliente NO está logueado (posible nuevo cliente).";
  let accountSuspended = false;
  if (app.standalone) {
    userCtx = sessionEmail
      ? `El cliente escribió desde el chat de BuhoFinder${sessionEmail ? ` (email: ${sessionEmail})` : ""}. BuhoFinder no tiene cuentas: el soporte es por ID de dispositivo.`
      : "El cliente escribió desde el chat de BuhoFinder. BuhoFinder no tiene cuentas: el soporte es por ID de dispositivo.";
  } else if (sessionEmail) {
    const db = createClient(app.supabaseUrl, app.serviceRoleKey);
    const { data } = await db
      .from("users")
      .select("id, first_name, last_name, phone")
      .eq("user", sessionEmail)
      .limit(1);
    if (data && data.length > 0) {
      const u = data[0];
      let authNote = "";
      // auth_status.status=false indica que el acceso está desactivado.
      let suspended = false;
      try {
        const uid = (data[0] as unknown as { id?: number }).id;
        if (uid != null) {
          const st2 = await db
            .from("auth_status")
            .select("status")
            .eq("user_id", uid)
            .limit(1);
          suspended = !!(st2.data && st2.data.length > 0 && st2.data[0].status === false);
        }
      } catch (_) {}
      if (suspended) {
        accountSuspended = true;
        authNote =
          "\n⚠️ ESTADO DE CUENTA: acceso desactivado. No supongas ni indiques el motivo. No solicites pagos ni comprobantes. Indicá que el equipo revisará el acceso y notificá al administrador.";
      }
      userCtx =
        `El cliente está logueado: ${u.first_name ?? ""} ${u.last_name ?? ""}, email ${sessionEmail}, teléfono ${u.phone || "no registrado"}.${authNote}`;
    } else {
      userCtx = `El cliente dice estar logueado como ${sessionEmail} pero no se encontró la cuenta.`;
    }
  }

  const messages: ChatMessage[] = [
    { role: "system", content: systemPrompt(app, userCtx) },
    ...history,
  ];

  try {
    let final: ChatMessage = { role: "assistant", content: "" };
    for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
      const msg = await callOllama(messages, true);
      if (!msg.tool_calls || msg.tool_calls.length === 0) {
        final = msg;
        break;
      }
      messages.push(msg);
      for (const tc of msg.tool_calls) {
        let args: Record<string, unknown> = {};
        try {
          args = tc.function.arguments ? JSON.parse(tc.function.arguments) : {};
        } catch {
          args = {};
        }
        const result = await executeTool(app, tc.function.name, args, history, sessionEmail);
        messages.push({
          role: "tool",
          tool_call_id: tc.id,
          content: JSON.stringify(result),
        });
      }
    }

    // Forzar respuesta textual si el loop terminó sin contenido útil
    if (!(final.content ?? "").trim()) {
      final = await callOllama(messages, false);
    }

    return new Response(JSON.stringify({
      reply: accountSuspended
        ? (app.id === "sound-book"
          ? "⚠️ Tu cuenta de Sound-Book está desactivada. No puedo confirmar el motivo desde este chat; el equipo debe revisar el acceso. No hace falta enviar comprobantes para usar la app. Si querés apoyar su mejora y mantenimiento, las donaciones son voluntarias desde el menú hamburguesa → «Apoyar la app» → «Donar en Ko-fi» 💛\n\n---\n\n"
          : "⚠️ Tu cuenta de Psi Manager está desactivada. No puedo confirmar el motivo desde este chat; el equipo debe revisar el acceso. No hace falta enviar pagos ni comprobantes para usar la app. Si querés apoyar su mejora y mantenimiento, podés colaborar voluntariamente desde el menú hamburguesa → «Apoyar la app» → «Donar en Ko-fi» 💛\n\n---\n\n") + (final.content ?? "")
        : final.content ?? "",
      model: MODEL,
      suspended: accountSuspended,
    }), {
      status: 200,
      headers: JSON_HEADERS,
    });
  } catch (err) {
    return new Response(
      JSON.stringify({
        error: "Error del asistente",
        detail: err instanceof Error ? err.message : String(err),
      }),
      { status: 502, headers: JSON_HEADERS },
    );
  }
});
