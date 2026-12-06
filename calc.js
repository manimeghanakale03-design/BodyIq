// BMI rules. Values are handled as whole numbers (BigInt),
// so category boundaries are exact and not affected by decimal rounding errors.

const SCALE = 1000000n; // six decimal places

// [upper limit x 10, key, label, tips]

const CATEGORIES = [
    [
        185n,
        "under",
        "Underweight",
        [
            "Eat regular meals with enough protein, such as dal, eggs, milk, paneer or nuts.",
            "Add strength exercises two or three days a week.",
            "Talk to a doctor if you have lost weight without trying.",
        ]
    ],

    [
        250n,
        "normal",
        "Normal weight",
        [
            "Keep a balanced diet with vegetables and fruit every day.",
            "Aim for at least 150 minutes of activity a week.",
            "Check your weight now and then to notice changes early.",
        ]
    ],

    [
        300n,
        "over",
        "Overweight",
        [
            "Cut down on sugary drinks and deep-fried snacks.",
            "Start with a brisk 30 minute walk on most days.",
            "Ask a doctor to check blood pressure and blood sugar.",
        ]
    ],

    [
        350n,
        "obese",
        "Obese",
        [
            "See a doctor or dietitian for a plan that suits you.",
            "Begin with gentle activity such as walking and build up slowly.",
            "Get blood pressure and blood sugar checked.",
        ]
    ],

    [
        null,
        "severe",
        "Severely obese",
        [
            "Please consult a doctor for a health check and a safe plan.",
            "Do not start crash diets or hard exercise on your own.",
            "Get blood pressure and blood sugar checked.",
        ]
    ],
];


const LIMITS = {
    height: {
        min: 100000000n,
        max: 250000000n,
        message: "Height must be between 100 and 250 cm."
    },

    weight: {
        min: 30000000n,
        max: 200000000n,
        message: "Weight must be between 30 and 200 kg."
    },
};


function readNumber(text, field) {
    const { min, max, message } = LIMITS[field];

    const match = /^(\d{0,6})(?:\.(\d{0,6}))?$/.exec(
        String(text).trim()
    );

    if (!match || !(match[1] || match[2])) {
        throw new Error(message);
    }

    const value =
        BigInt(match[1] || "0") * SCALE +
        BigInt((match[2] || "").padEnd(6, "0"));

    if (value < min || value > max) {
        throw new Error(message);
    }

    return value;
}


// Is (top / bottom) below (limit / 10)?

function categoryFor(top, bottom) {
    return CATEGORIES.find(
        ([limit]) => limit === null || top * 10n < limit * bottom
    );
}


function fixed(value, places) {
    const text = value.toString().padStart(places + 1, "0");

    return `${text.slice(0, -places)}.${text.slice(-places)}`;
}


const roundUp = (a, b) => (a + b - 1n) / b;


function calculateBMI(heightText, weightText) {
    const height = readNumber(heightText, "height");
    const weight = readNumber(weightText, "weight");

    // Height is in cm.
    // BMI = weight / (height / 100)^2 = top / bottom

    const top = weight * SCALE * 10000n;
    const bottom = height * height;

    const [, key, category, tips] = categoryFor(top, bottom);

    // Round to 2 places, but never show a value
    // that belongs to another category.

    let shown = (top * 200n + bottom) / (bottom * 2n);

    if (categoryFor(shown, 100n)[1] !== key) {
        shown = (top * 100n) / bottom;
    }

    // Healthy weight range in tenths of a kg.

    const square = SCALE * SCALE * 10000n;

    const low = roundUp(185n * bottom, square);
    const high = roundUp(250n * bottom, square) - 1n;

    return {
        bmi: fixed(shown, 2),
        key,
        category,
        tips,
        healthy_low: fixed(low, 1),
        healthy_high: fixed(high, 1)
    };
}


// Export function for tests.

if (typeof module !== "undefined") {
    module.exports = { calculateBMI };
}