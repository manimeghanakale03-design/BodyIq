const $ = (id) => document.getElementById(id);
const all = (selector) => document.querySelectorAll(selector);

const FIELDS = {
    weight: {
        min: 30,
        max: 200,
        step: 0.5,
        start: "60",
        title: "Weight in kg"
    },

    height: {
        min: 100,
        max: 250,
        step: 1,
        start: "165",
        title: "Height in cm"
    },
};

const LOOK = {
    under: {
        color: "#2b8fd0",
        width: 15,
        say: "Time to build up",
        text: "Your BMI is below the healthy range."
    },

    normal: {
        color: "#25985a",
        width: 19,
        say: "Looking good",
        text: "You have a healthy BMI. Keep it up."
    },

    over: {
        color: "#d99000",
        width: 25,
        say: "Small steps help",
        text: "Your BMI is a little above the healthy range."
    },

    obese: {
        color: "#e06a1b",
        width: 31,
        say: "Start today",
        text: "Your BMI is well above the healthy range."
    },

    severe: {
        color: "#c93535",
        width: 37,
        say: "Please see a doctor",
        text: "Your BMI is far above the healthy range."
    },
};

let idleTimer;
let editing = null;
let typed = "";


function paintFigure(color, width) {
    const svg = document.querySelector("#figure svg");
    const body = svg.querySelector(".body");

    body.setAttribute("fill", color);
    body.setAttribute("rx", width);

    svg.querySelectorAll("path")[1].setAttribute(
        "d",
        `M${64 - width} 92l-9 38M${56 + width} 92l9 38`
    );
}


function hideResult() {
    $("needle").setAttribute("hidden", "");

    $("bmi").textContent = "--";
    $("category").textContent = "Press Calculate BMI";
    $("category").style.color = "";

    $("range").textContent = "";

    $("message").textContent = "Set your weight and height to begin.";
    $("message").style.borderColor = "";

    $("say").textContent = "Ready when you are";

    $("error").textContent = "";

    $("tips").replaceChildren();

    paintFigure("#2b8fd0", 19);

    all(".guide li").forEach((li) => {
        li.classList.remove("current");
    });
}


function setValue(name, value) {
    $(name).value = value;

    const number = Number(value);

    if (Number.isFinite(number)) {
        $(`${name}-range`).value = number;
    }

    hideResult();
}


function format(name, number) {
    return String(Math.round(number * 100) / 100);
}


function step(name, direction) {
    const f = FIELDS[name];

    const current = Number($(name).value) || Number(f.start);

    const next = Math.min(
        f.max,
        Math.max(f.min, current + direction * f.step)
    );

    setValue(name, format(name, next));
}


function openPad(name) {
    editing = name;
    typed = "";

    $("pad-title").textContent = FIELDS[name].title;
    $("pad-value").textContent = "";
    $("pad-error").textContent = "";

    $("pad").hidden = false;
}


function closePad() {
    $("pad").hidden = true;
    editing = null;
}


function press(key) {
    if (key === "back") {
        typed = typed.slice(0, -1);
    } else if (!(key === "." && typed.includes("."))) {
        typed = (typed + key).slice(0, 6);
    }

    $("pad-value").textContent = typed;
    $("pad-error").textContent = "";
}


function acceptPad() {
    const f = FIELDS[editing];
    const number = Number(typed);

    if (
        !typed ||
        !Number.isFinite(number) ||
        number < f.min ||
        number > f.max
    ) {
        $("pad-error").textContent =
            `Enter a value from ${f.min} to ${f.max}.`;

        return;
    }

    setValue(editing, typed);
    closePad();
}


function showResult(data) {
    const look = LOOK[data.key];

    // The meter runs from BMI 10 (left) to 45 (right).
    const angle =
        ((Math.min(45, Math.max(10, Number(data.bmi))) - 10) / 35) * 180 - 90;

    $("needle").style.transform = `rotate(${angle}deg)`;
    $("needle").removeAttribute("hidden");

    $("bmi").textContent = data.bmi;

    $("category").textContent = data.category;
    $("category").style.color = `var(--${data.key})`;

    $("range").textContent =
        `Healthy weight: ${data.healthy_low} to ${data.healthy_high} kg`;

    $("message").textContent = look.text;
    $("message").style.borderColor = look.color;

    $("say").textContent = look.say;

    $("tips").replaceChildren(
        ...data.tips.map((tip) => {
            const li = document.createElement("li");

            li.textContent = tip;

            return li;
        })
    );

    paintFigure(look.color, look.width);

    document
        .querySelector(`.guide li[data-cat="${data.key}"]`)
        .classList.add("current");
}


function calculate() {
    hideResult();

    try {
        showResult(
            calculateBMI(
                $("height").value,
                $("weight").value
            )
        );
    } catch (err) {
        $("error").textContent = err.message;
    }
}


function reset() {
    closePad();

    Object.entries(FIELDS).forEach(([name, f]) => {
        setValue(name, f.start);
    });
}


// Phones use their own keyboard.
// Large touch screens use the built-in number pad.

const isPhone = window.matchMedia(
    "(max-width: 800px), (max-height: 500px)"
);

isPhone.addEventListener("change", () => {
    closePad();

    Object.keys(FIELDS).forEach((name) => {
        $(name).inputMode = isPhone.matches ? "decimal" : "none";
    });
});


Object.keys(FIELDS).forEach((name) => {
    const input = $(name);

    input.inputMode = isPhone.matches ? "decimal" : "none";

    input.addEventListener("click", () => {
        if (isPhone.matches) {
            input.select();
        } else {
            openPad(name);
        }
    });

    input.addEventListener("input", () => {
        setValue(name, input.value.replace(",", "."));
    });

    $(name).addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            calculate();
        }
    });

    $(`${name}-range`).addEventListener("input", (e) => {
        setValue(
            name,
            format(name, Number(e.target.value))
        );
    });
});


all("[data-step]").forEach((b) => {
    b.addEventListener("click", () => {
        step(
            b.dataset.for,
            Number(b.dataset.step)
        );
    });
});


all("[data-key]").forEach((b) => {
    b.addEventListener("click", () => {
        press(b.dataset.key);
    });
});


$("pad-ok").addEventListener("click", acceptPad);
$("pad-cancel").addEventListener("click", closePad);

$("calculate").addEventListener("click", calculate);


$("fullscreen").addEventListener("click", () => {
    if (document.fullscreenElement) {
        document.exitFullscreen();
    } else {
        document.documentElement.requestFullscreen?.();
    }
});


document.addEventListener("keydown", (e) => {
    if (!editing) return;

    if (/^[0-9.]$/.test(e.key)) {
        press(e.key);
    } else if (e.key === "Backspace") {
        press("back");
    } else if (e.key === "Escape") {
        closePad();
    } else if (e.key === "Enter") {
        acceptPad();
    } else {
        return;
    }

    e.preventDefault();
});


function showThemeLabel() {
    $("theme").textContent =
        document.documentElement.dataset.theme === "dark"
            ? "Light mode"
            : "Dark mode";
}


$("theme").addEventListener("click", () => {
    const root = document.documentElement;

    const next =
        root.dataset.theme === "dark"
            ? "light"
            : "dark";

    root.dataset.theme = next;

    try {
        localStorage.setItem("theme", next);
    } catch {}

    showThemeLabel();
});


showThemeLabel();


// Reset after 60 seconds without a touch
// so the next person starts fresh.

["pointerdown", "keydown", "input"].forEach((type) => {
    document.addEventListener(type, () => {
        clearTimeout(idleTimer);

        idleTimer = setTimeout(reset, 60000);
    });
});