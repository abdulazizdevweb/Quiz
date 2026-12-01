// ---------- Sozlama ----------
// Bu faylda TOKEN YO'Q. Natija serverdagi funksiyaga yuboriladi,
// Telegram token esa faqat Netlify'dagi Environment variables ichida turadi.
const RESULT_ENDPOINT = "/.netlify/functions/send-result";

// ---------- Savollar ----------
// answer — to'g'ri variantning indeksi (0 = A, 1 = B, 2 = C, 3 = D)
// Mavzular: kompyuter savodxonligi (6 ta), HTML (5 ta), CSS (5 ta), JavaScript (4 ta)
const QUESTIONS = [
    // ----- Kompyuter savodxonligi -----
    {
        q: "Kompyuterning \"miyasi\" deb qaysi qurilma hisoblanadi?",
        options: ["Operativ xotira", "Markaziy protsessor (CPU)", "Qattiq disk", "Video karta"],
        answer: 1
    },
    {
        q: "Operativ xotira (RAM) haqida qaysi fikr to'g'ri?",
        options: [
            "Ma'lumotlarni doimiy saqlaydi",
            "Faqat rasmlarni saqlaydi",
            "Kompyuter o'chganda undagi ma'lumotlar o'chib ketadi",
            "Internetga ulanish uchun kerak"
        ],
        answer: 2
    },
    {
        q: "1 bayt necha bitga teng?",
        options: ["4 bit", "8 bit", "16 bit", "1024 bit"],
        answer: 1
    },
    {
        q: "Ctrl + C klavishalar birikmasi nima qiladi?",
        options: ["Kesib olish", "Joylashtirish", "Saqlash", "Nusxa olish"],
        answer: 3
    },
    {
        q: "Fishing (phishing) hujumi nima?",
        options: [
            "Aldov orqali shaxsiy ma'lumotlarni o'g'irlash",
            "Kompyuterni tezlashtirish usuli",
            "Fayllarni arxivlash",
            "Dasturni o'chirib tashlash"
        ],
        answer: 0
    },
    {
        q: "Ikkilik sanoq tizimida qaysi raqamlar ishlatiladi?",
        options: ["1 va 2", "0 dan 9 gacha", "0 va 1", "0 dan 7 gacha"],
        answer: 2
    },

    // ----- HTML -----
    {
        q: "HTML nima?",
        options: [
            "Operatsion tizim",
            "Veb-sahifalarni belgilash tili",
            "Ma'lumotlar bazasi",
            "Antivirus dasturi"
        ],
        answer: 1
    },
    {
        q: "Eng katta sarlavha yaratish uchun qaysi teg ishlatiladi?",
        options: ["<h6>", "<head>", "<title>", "<h1>"],
        answer: 3
    },
    {
        q: "Havola (link) yaratish uchun qaysi teg ishlatiladi?",
        options: ["<a>", "<link>", "<href>", "<url>"],
        answer: 0
    },
    {
        q: "Sahifaga rasm qo'yish uchun qaysi teg to'g'ri?",
        options: ["<picture src=\"rasm.png\">", "<image href=\"rasm.png\">", "<img src=\"rasm.png\">", "<src img=\"rasm.png\">"],
        answer: 2
    },
    {
        q: "Tartibsiz (nuqtali) ro'yxat yaratish uchun qaysi teg ishlatiladi?",
        options: ["<ol>", "<ul>", "<li>", "<list>"],
        answer: 1
    },

    // ----- CSS -----
    {
        q: "CSS nima uchun ishlatiladi?",
        options: [
            "Sahifaning mantiqini yozish uchun",
            "Serverga so'rov yuborish uchun",
            "Sahifaning ko'rinishini (rang, o'lcham, joylashuv) bezash uchun",
            "Ma'lumotlarni saqlash uchun"
        ],
        answer: 2
    },
    {
        q: "Matn rangini o'zgartirish uchun qaysi CSS xossasi ishlatiladi?",
        options: ["color", "font-color", "text-style", "background"],
        answer: 0
    },
    {
        q: "Elementni class nomi bo'yicha tanlash uchun CSS'da qaysi belgi ishlatiladi?",
        options: ["#nomi", ".nomi", "*nomi", "@nomi"],
        answer: 1
    },
    {
        q: "Elementning chegarasi bilan ichidagi mazmuni orasidagi bo'sh joyni qaysi xossa belgilaydi?",
        options: ["margin", "border", "gap", "padding"],
        answer: 3
    },
    {
        q: "Elementni flex konteynerga aylantirish uchun qaysi yozuv to'g'ri?",
        options: ["display: flex;", "flex: container;", "position: flex;", "layout: flex;"],
        answer: 0
    },

    // ----- JavaScript -----
    {
        q: "Brauzer konsoliga yozuv chiqarish uchun qaysi buyruq ishlatiladi?",
        options: ["print(\"Salom\")", "console.log(\"Salom\")", "echo(\"Salom\")", "write.console(\"Salom\")"],
        answer: 1
    },
    {
        q: "Qiymati keyin o'zgarmaydigan o'zgaruvchi qaysi kalit so'z bilan e'lon qilinadi?",
        options: ["var", "let", "const", "static"],
        answer: 2
    },
    {
        q: "id si \"title\" bo'lgan elementni JavaScript orqali qanday olinadi?",
        options: [
            "document.getElement(\"title\")",
            "document.find(\"#title\")",
            "document.id(\"title\")",
            "document.getElementById(\"title\")"
        ],
        answer: 3
    },
    {
        q: "JavaScript'da 5 + \"5\" ifodasining natijasi nima bo'ladi?",
        options: ["\"55\"", "10", "5", "Xato (error)"],
        answer: 0
    }
];

const LETTERS = ["A", "B", "C", "D"];

// ---------- Yordamchi funksiyalar ----------
const $ = (id) => document.getElementById(id);

let order = [];      // aralashtirilgan savollar
let current = 0;     // joriy savol raqami
let answers = [];    // foydalanuvchi tanlagan variantlar
let times = [];      // har bir savolga sarflangan vaqt (soniya)
let startTime = 0;
let tick = null;
let playerName = "";
let lastResult = null; // { score, total, totalSeconds }

function shuffle(list) {
    const arr = [...list];
    for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function formatTime(sec) {
    if (sec >= 60) {
        const m = Math.floor(sec / 60);
        const s = Math.round(sec - m * 60);
        return `${m} daq ${s} s`;
    }
    return `${sec.toFixed(1)} s`;
}

function showScreen(id) {
    ["start-screen", "quiz-screen", "result-screen"].forEach((screenId) => {
        $(screenId).hidden = screenId !== id;
    });
    window.scrollTo(0, 0);
}

// ---------- Test jarayoni ----------
function startQuiz() {
    order = shuffle(QUESTIONS);
    current = 0;
    answers = new Array(order.length).fill(null);
    times = new Array(order.length).fill(0);
    showScreen("quiz-screen");
    renderQuestion();
}

function updateTimer() {
    $("timer").textContent = formatTime((performance.now() - startTime) / 1000);
}

function renderQuestion() {
    const item = order[current];

    $("counter").textContent = `${current + 1} / ${order.length}`;
    $("progress-bar").style.width = `${(current / order.length) * 100}%`;
    $("question").textContent = item.q;

    const box = $("options");
    box.innerHTML = "";

    item.options.forEach((text, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option";
        btn.dataset.index = i;

        const letter = document.createElement("span");
        letter.className = "letter";
        letter.textContent = LETTERS[i];

        const label = document.createElement("span");
        label.textContent = text;

        btn.append(letter, label);
        btn.addEventListener("click", () => selectOption(i));
        box.appendChild(btn);
    });

    $("next-btn").disabled = true;
    $("next-btn").textContent = current === order.length - 1 ? "Yakunlash" : "Keyingisi";

    startTime = performance.now();
    clearInterval(tick);
    tick = setInterval(updateTimer, 100);
    updateTimer();
}

function selectOption(index) {
    answers[current] = index;
    document.querySelectorAll("#options .option").forEach((btn) => {
        btn.classList.toggle("selected", Number(btn.dataset.index) === index);
    });
    $("next-btn").disabled = false;
}

function nextQuestion() {
    if (answers[current] === null) return;

    times[current] = (performance.now() - startTime) / 1000;

    if (current < order.length - 1) {
        current++;
        renderQuestion();
    } else {
        finishQuiz();
    }
}

// ---------- Natija ----------
function finishQuiz() {
    clearInterval(tick);

    let correctCount = 0;
    order.forEach((item, i) => {
        if (answers[i] === item.answer) correctCount++;
    });

    const total = order.length;
    const percent = Math.round((correctCount / total) * 100);
    const totalSeconds = times.reduce((sum, t) => sum + t, 0);

    lastResult = { score: correctCount, total, totalSeconds: Math.round(totalSeconds * 10) / 10 };

    $("score").textContent = `${correctCount} / ${total}`;
    $("percent").textContent = `${percent}%`;
    $("total-time").textContent = formatTime(totalSeconds);

    let verdict;
    if (percent >= 85) verdict = "Ajoyib natija! Kompyuter savodxonligingiz yuqori.";
    else if (percent >= 60) verdict = "Yaxshi natija. Xato qilgan savollarni qayta ko'rib chiqing.";
    else verdict = "Hali o'rganadigan narsalar bor. Quyidagi tahlilni ko'rib chiqing va qayta urinib ko'ring.";
    $("verdict").textContent = verdict;

    renderReview();
    showScreen("result-screen");
    sendResult();
}

function renderReview() {
    const list = $("review");
    list.innerHTML = "";

    order.forEach((item, i) => {
        const isCorrect = answers[i] === item.answer;

        const li = document.createElement("li");
        li.className = `review-item ${isCorrect ? "correct" : "wrong"}`;

        const q = document.createElement("p");
        q.className = "review-q";
        q.textContent = `${i + 1}. ${item.q}`;
        li.appendChild(q);

        const yours = document.createElement("p");
        yours.className = "review-line";
        yours.textContent = `Sizning javobingiz: ${LETTERS[answers[i]]}) ${item.options[answers[i]]}`;
        li.appendChild(yours);

        if (!isCorrect) {
            const right = document.createElement("p");
            right.className = "review-line";
            right.textContent = `To'g'ri javob: ${LETTERS[item.answer]}) ${item.options[item.answer]}`;
            li.appendChild(right);
        }

        const foot = document.createElement("div");
        foot.className = "review-foot";

        const badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = isCorrect ? "To'g'ri" : "Noto'g'ri";

        const time = document.createElement("span");
        time.textContent = `Sarflangan vaqt: ${formatTime(times[i])}`;

        foot.append(badge, time);
        li.appendChild(foot);

        list.appendChild(li);
    });
}

// ---------- Natijani serverga yuborish ----------
async function sendResult() {
    const status = $("send-status");
    const retry = $("retry-btn");
    retry.hidden = true;
    status.textContent = "Natija yuborilmoqda...";

    try {
        const res = await fetch(RESULT_ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: playerName, ...lastResult })
        });

        if (res.status === 404 || res.status === 405) {
            throw new Error("server funksiyasi topilmadi (Live Server'da ishlamaydi, Netlify'ga joylangach ishlaydi)");
        }

        let data = null;
        try {
            data = await res.json();
        } catch (e) {
            // javob JSON emas
        }

        if (!res.ok || !data || !data.ok) {
            throw new Error((data && data.error) || `xato kodi ${res.status}`);
        }
        status.textContent = "Natija yuborildi.";
    } catch (err) {
        status.textContent = `Yuborib bo'lmadi: ${err.message}`;
        retry.hidden = false;
    }
}

// ---------- Hodisalar ----------
function handleStart() {
    const name = $("name-input").value.trim();
    if (!name) {
        $("name-error").hidden = false;
        $("name-input").focus();
        return;
    }
    $("name-error").hidden = true;
    playerName = name;
    startQuiz();
}

$("start-btn").addEventListener("click", handleStart);
$("name-input").addEventListener("keydown", (e) => {
    if (e.key === "Enter") handleStart();
});
$("retry-btn").addEventListener("click", sendResult);
$("next-btn").addEventListener("click", nextQuestion);
$("restart-btn").addEventListener("click", startQuiz);

document.addEventListener("keydown", (e) => {
    if ($("quiz-screen").hidden) return;

    const idx = ["a", "b", "c", "d"].indexOf(e.key.toLowerCase());
    if (idx !== -1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
        selectOption(idx);
    } else if (e.key === "Enter" && !$("next-btn").disabled) {
        e.preventDefault();
        nextQuestion();
    }
});
