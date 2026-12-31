// ГЕНЕРИРУЕТСЯ из omobonus-autoreset/web-core/bridge.ts (tools/sync-web-core.mjs). НЕ ПРАВИТЬ.
(function(){var exports={};var process={env:{}};
"use strict";
var _a;
Object.defineProperty(exports, "__esModule", { value: true });
exports.wastePercent = exports.startReset = exports.post = exports.BRIDGE = void 0;
exports.getStatus = getStatus;
// ИСТОЧНИК AR-009 (omobonus-autoreset/web-core/bridge.ts). Общий клиент локального моста AutoReset (127.0.0.1:47831): единая логика для служебного и клиентского режима.
exports.BRIDGE = (_a = process.env.NEXT_PUBLIC_AUTORESET_BRIDGE) !== null && _a !== void 0 ? _a : "http://127.0.0.1:47831";
async function getStatus() {
    try {
        const r = await fetch(`${exports.BRIDGE}/status`, { cache: "no-store" });
        const d = (await r.json());
        return d.app === "AutoReset" ? d : null;
    }
    catch {
        return null;
    }
}
const post = (path, body) => fetch(`${exports.BRIDGE}${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
exports.post = post;
// Поля absorber/consent — технические проверки программы; у сотрудника отдельного окна согласия нет.
const startReset = (model, flags = { absorber: true, consent: true }) => (0, exports.post)("/reset", { model, ...flags });
exports.startReset = startReset;
const wastePercent = (v) => {
    const n = parseFloat(String(v !== null && v !== void 0 ? v : "").replace(",", "."));
    return Number.isFinite(n) ? Math.round(n) : null;
};
exports.wastePercent = wastePercent;

window.ARCore=exports})();
