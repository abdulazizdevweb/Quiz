// Netlify Function: test natijasini Telegram botga yuboradi.
// Token va chat ID faqat serverda (Netlify Environment variables) turadi,
// brauzerga hech qachon chiqmaydi.
//
// Netlify -> Site configuration -> Environment variables:
//   TELEGRAM_BOT_TOKEN = BU_YERGA_BOT_TOKEN
//   TELEGRAM_CHAT_ID   = BU_YERGA_CHAT_ID

const json = (statusCode, body) => ({
    statusCode,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
});

function formatTime(sec) {
    if (sec >= 60) {
        const m = Math.floor(sec / 60);
        const s = Math.round(sec - m * 60);
        return `${m} daq ${s} s`;
    }
    return `${sec.toFixed(1)} s`;
}

exports.handler = async (event) => {
    if (event.httpMethod !== "POST") {
        return json(405, { ok: false, error: "Faqat POST so'rov qabul qilinadi" });
    }

    const token = process.env.TELEGRAM_BOT_TOKEN;
    const chatId = process.env.TELEGRAM_CHAT_ID;
    if (!token || !chatId) {
        return json(500, { ok: false, error: "Server sozlanmagan" });
    }

    let data;
    try {
        data = JSON.parse(event.body || "{}");
    } catch (e) {
        return json(400, { ok: false, error: "Noto'g'ri so'rov" });
    }

    // Kelgan ma'lumotni tekshirish (begona qiymatlar o'tib ketmasligi uchun)
    const name = String(data.name || "").replace(/[\r\n\t]+/g, " ").trim().slice(0, 40);
    const total = Number(data.total);
    const score = Number(data.score);
    const seconds = Number(data.totalSeconds);

    const valid =
        name.length > 0 &&
        Number.isInteger(total) && total >= 1 && total <= 100 &&
        Number.isInteger(score) && score >= 0 && score <= total &&
        Number.isFinite(seconds) && seconds >= 0 && seconds <= 86400;

    if (!valid) {
        return json(400, { ok: false, error: "Ma'lumotlar noto'g'ri" });
    }

    const percent = Math.round((score / total) * 100);
    const date = new Date().toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" });

    const text = [
        "Yangi test natijasi",
        `Ism: ${name}`,
        `To'g'ri javoblar: ${score} / ${total} (${percent}%)`,
        `Umumiy vaqt: ${formatTime(seconds)}`,
        `Sana: ${date}`
    ].join("\n");

    try {
        const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chat_id: chatId, text })
        });
        const result = await res.json();
        if (!result.ok) {
            console.error("Telegram xatosi:", result.description);
            return json(502, { ok: false, error: "Telegramga yuborib bo'lmadi" });
        }
        return json(200, { ok: true });
    } catch (err) {
        console.error("Tarmoq xatosi:", err.message);
        return json(502, { ok: false, error: "Telegramga ulanib bo'lmadi" });
    }
};
