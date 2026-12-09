// Wire sizes: AWG label -> circular mils (CM)
const AWG = [
    { label: "14 AWG", cm: 4110 },
    { label: "12 AWG", cm: 6530 },
    { label: "10 AWG", cm: 10380 },
    { label: "8 AWG", cm: 16510 },
    { label: "6 AWG", cm: 26240 },
    { label: "4 AWG", cm: 41740 },
    { label: "3 AWG", cm: 52630 },
    { label: "2 AWG", cm: 66360 },
    { label: "1 AWG", cm: 83690 },
    { label: "1/0 AWG", cm: 105600 },
    { label: "2/0 AWG", cm: 133100 },
    { label: "3/0 AWG", cm: 167800 },
    { label: "4/0 AWG", cm: 211600 },
];

const K = { cu: 12.9, al: 21.2 }; // ohm-cmil per foot, NEC chapter 9 table 8

function fillWireSelect() {
    const sel = document.getElementById("wire");
    AWG.forEach(function (w, i) {
        const opt = document.createElement("option");
        opt.value = String(i);
        opt.textContent = w.label;
        if (w.label === "12 AWG") opt.selected = true;
        sel.appendChild(opt);
    });
}

function num(id) {
    return parseFloat(document.getElementById(id).value);
}

function fmt(n, digits) {
    return n.toLocaleString("en-US", {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
    });
}

function dropVolts(circuit, material, cm, amps, lengthFt) {
    const factor = circuit === "3ph" ? Math.sqrt(3) : 2; // DC also uses both conductors
    return (factor * K[material] * amps * lengthFt) / cm;
}

function smallestWire(circuit, material, amps, lengthFt, voltage) {
    for (let i = 0; i < AWG.length; i++) {
        const vd = dropVolts(circuit, material, AWG[i].cm, amps, lengthFt);
        if ((vd / voltage) * 100 <= 3) return AWG[i].label;
    }
    return "larger than 4/0 AWG";
}

function calculate() {
    const circuit = document.getElementById("circuit").value;
    const material = document.getElementById("material").value;
    const cm = AWG[parseInt(document.getElementById("wire").value, 10)].cm;
    const amps = num("amps");
    const voltage = num("voltage");
    const lenRaw = num("length");
    const lenFt = document.getElementById("lenunit").value === "m" ? lenRaw * 3.28084 : lenRaw;

    const vd = dropVolts(circuit, material, cm, amps, lenFt);
    const pct = (vd / voltage) * 100;

    document.getElementById("vdResult").textContent = "Voltage drop = " + fmt(vd, 2) + " V";
    document.getElementById("pctResult").textContent = "Drop percent = " + fmt(pct, 2) + " %";
    document.getElementById("loadResult").textContent =
        "Voltage at load = " + fmt(voltage - vd, 2) + " V";
    document.getElementById("minResult").textContent =
        "Smallest wire for \u2264 3 %: " + smallestWire(circuit, material, amps, lenFt, voltage);
}

fillWireSelect();
document.getElementById("calcBtn").addEventListener("click", calculate);
