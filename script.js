// Configuration
const CIRCLE_SIZE = 200; // Taille des ronds (doit correspondre au CSS)
const SPEED = 1; // Vitesse de déplacement (pixels par frame) - ajuste selon tes besoins

// Tableau pour stocker les données de chaque cercle
const circles = [];

// Fonction d'initialisation
function init() {
    const container = document.getElementById('circlesContainer');
    const circleElements = document.querySelectorAll('.circle');
    
    // Récupère les dimensions du container
    const containerRect = container.getBoundingClientRect();
    
    // Initialise chaque cercle avec une position et direction aléatoire
    circleElements.forEach((element, index) => {
        const circle = {
            element: element,
            x: Math.random() * (containerRect.width - CIRCLE_SIZE),
            y: Math.random() * (containerRect.height - CIRCLE_SIZE),
            vx: (Math.random() - 0.5) * SPEED * 2, // Vitesse X aléatoire
            vy: (Math.random() - 0.5) * SPEED * 2, // Vitesse Y aléatoire
            radius: CIRCLE_SIZE / 2,
            link: element.getAttribute('data-page')
        };
        
        // Position initiale
        element.style.left = circle.x + 'px';
        element.style.top = circle.y + 'px';
        
        circles.push(circle);
    });
    
    // Ajoute l'événement de clic pour chaque cercle, mais ça mène pas a jeux sgdf
    //circleElements.forEach((element, index) => {
        //element.addEventListener('click', (e) => {
            //e.preventDefault();
            //window.location.href = circles[index].link;
        //});
    //});
    
    // Lance l'animation
    animate();
}

// Fonction de détection de collision entre deux cercles
function checkCollision(circle1, circle2) {
    const dx = circle2.x - circle1.x;
    const dy = circle2.y - circle1.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    
    return distance < (circle1.radius + circle2.radius);
}

// Fonction pour gérer la collision entre deux cercles
function handleCollision(circle1, circle2) {
    // Calcule l'angle de collision
    const dx = circle2.x - circle1.x;
    const dy = circle2.y - circle1.y;
    const angle = Math.atan2(dy, dx);
    
    // Inverse les vitesses en fonction de l'angle
    const speed1 = Math.sqrt(circle1.vx * circle1.vx + circle1.vy * circle1.vy);
    const speed2 = Math.sqrt(circle2.vx * circle2.vx + circle2.vy * circle2.vy);
    
    circle1.vx = -Math.cos(angle) * speed1;
    circle1.vy = -Math.sin(angle) * speed1;
    
    circle2.vx = Math.cos(angle) * speed2;
    circle2.vy = Math.sin(angle) * speed2;
    
    // Sépare légèrement les cercles pour éviter qu'ils restent collés
    const overlap = (circle1.radius + circle2.radius) - Math.sqrt(dx * dx + dy * dy);
    circle1.x -= Math.cos(angle) * overlap / 2;
    circle1.y -= Math.sin(angle) * overlap / 2;
    circle2.x += Math.cos(angle) * overlap / 2;
    circle2.y += Math.sin(angle) * overlap / 2;
}

// Fonction d'animation
function animate() {
    const container = document.getElementById('circlesContainer');
    const containerRect = container.getBoundingClientRect();
    
    circles.forEach((circle) => {
        // Déplace le cercle
        circle.x += circle.vx;
        circle.y += circle.vy;
        
        // Détection des bords et rebond
        if (circle.x <= 0 || circle.x >= containerRect.width - CIRCLE_SIZE) {
            circle.vx = -circle.vx;
            circle.x = Math.max(0, Math.min(circle.x, containerRect.width - CIRCLE_SIZE));
        }
        
        if (circle.y <= 0 || circle.y >= containerRect.height - CIRCLE_SIZE) {
            circle.vy = -circle.vy;
            circle.y = Math.max(0, Math.min(circle.y, containerRect.height - CIRCLE_SIZE));
        }
        
        // Met à jour la position visuelle
        circle.element.style.left = circle.x + 'px';
        circle.element.style.top = circle.y + 'px';
    });
    
    // Vérifie les collisions entre tous les cercles
    for (let i = 0; i < circles.length; i++) {
        for (let j = i + 1; j < circles.length; j++) {
            if (checkCollision(circles[i], circles[j])) {
                handleCollision(circles[i], circles[j]);
            }
        }
    }
    
    // Continue l'animation
    requestAnimationFrame(animate);
}

// Lance l'initialisation quand la page est chargée
window.addEventListener('load', init);




/******************************************************
 *     0. PROTECTION : ACTIVER LE CODEUR SEULEMENT
 *     SI LA PAGE CONTIENT inputText
 ******************************************************/
document.addEventListener("DOMContentLoaded", () => {

const input = document.getElementById("inputText");
if (!input) return;  // ⛔ PAS DE CODEUR SUR CETTE PAGE

console.log("Codeur chargé !");

/******************************************************
 *     1. RÉFÉRENCES DOM
 ******************************************************/
const output = document.getElementById("outputText");
const codeSelect = document.getElementById("codeType");
const convertBtn = document.getElementById("convertBtn");
const copyBtn = document.getElementById("copyBtn");
const modeButtons = document.querySelectorAll("input[name='mode']");

const cesarBlock = document.getElementById("cesar-shift-block");
const vigenereBlock = document.getElementById("vigenere-key-block");

/******************************************************
 *     2. AFFICHAGE OPTIONS (CÉSAR, VIGENERE)
 ******************************************************/
codeSelect.addEventListener("change", () => {
    cesarBlock.classList.add("hidden");
    vigenereBlock.classList.add("hidden");

    if (codeSelect.value === "cesar") cesarBlock.classList.remove("hidden");
    if (codeSelect.value === "vigenere") vigenereBlock.classList.remove("hidden");
});

/******************************************************
 *     3. OUTILS GÉNÉRAUX
 ******************************************************/
function mode() { return [...modeButtons].find(b => b.checked).value; }

/******************************************************
 *     4. CÉSAR
 ******************************************************/
function cesar(text, shift, decode=false) {
    if (decode) shift = 26 - shift;
    return text.replace(/[a-z]/gi, c => {
        const base = c === c.toUpperCase() ? 65 : 97;
        return String.fromCharCode(
            ((c.charCodeAt(0) - base + shift) % 26) + base
        );
    });
}

/******************************************************
 *     5. CODES SIMPLES (AVOCETTE, CASSIS, CASSETTE)
 ******************************************************/
function simpleNumberCode(text, offset, decode=false) {
    if (!decode)
        return text.replace(/[a-z]/gi, c => (c.toLowerCase().charCodeAt(0) - offset));
    return text.replace(/[0-9]+/g, n => String.fromCharCode(Number(n) + offset));
}

/******************************************************
 *     6. VIGENERE
 ******************************************************/
function vigenere(text, key, decode=false) {
    key = key.toLowerCase();
    let out = "";
    let j = 0;

    for (let c of text) {
        if (!/[a-z]/i.test(c)) { out += c; continue; }
        const shift = key[j % key.length].charCodeAt(0) - 97;
        out += cesar(c, shift, decode);
        j++;
    }
    return out;
}

/******************************************************
 *     7. MORSE
 ******************************************************/
const morseMap = {
    "a":".-","b":"-...","c":"-.-.","d":"-..","e":".","f":"..-.",
    "g":"--.","h":"....","i":"..","j":".---","k":"-.-","l":".-..",
    "m":"--","n":"-.","o":"---","p":".--.","q":"--.-","r":".-.",
    "s":"...","t":"-","u":"..-","v":"...-","w":".--","x":"-..-",
    "y":"-.--","z":"--.."," ":"/"
};
const morseRev = {};
Object.entries(morseMap).forEach(([k,v]) => morseRev[v]=k);

function morse(text, decode=false) {
    if (!decode)
        return text.toLowerCase().split("").map(c => morseMap[c] || c).join(" ");
    return text.split(" ").map(c => morseRev[c] || c).join("");
}

/******************************************************
 *     8. TEMPLIER
 ******************************************************/
const templar = {
    "a":"🜁","b":"✠","c":"✚","d":"✢","e":"✶","f":"✧","g":"✦",
    "h":"☩","i":"☥","j":"†","k":"卍","l":"※","m":"⌬",
    "n":"☯","o":"⚔","p":"✵","q":"✺","r":"✹","s":"✸",
    "t":"✷","u":"★","v":"☆","w":"✦","x":"✳︎","y":"✴︎","z":"✱"
};
const templarRev = {};
Object.entries(templar).forEach(([k,v]) => templarRev[v]=k);

function templier(text, decode=false) {
    if (!decode)
        return text.toLowerCase().replace(/[a-z]/g, c => templar[c]);
    return text.replace(/./g, c => templarRev[c] || c);
}

/******************************************************
 *     9. PIGPEN
 ******************************************************/
const pigpen = {
    "a":"⌗","b":"╳","c":"╬","d":"╫","e":"╪","f":"╧","g":"╨",
    "h":"⍟","i":"⍣","j":"✜","k":"✚","l":"✛","m":"✖",
    "n":"✢","o":"✤","p":"✣","q":"✥","r":"✦","s":"✧",
    "t":"✩","u":"✪","v":"✫","w":"✬","x":"✭","y":"✮","z":"✯"
};
const pigpenRev = {};
Object.entries(pigpen).forEach(([k,v]) => pigpenRev[v]=k);

function pig(text, decode=false) {
    if (!decode) return text.toLowerCase().replace(/[a-z]/g, c => pigpen[c]);
    return text.replace(/./g, c => pigpenRev[c] || c);
}

/******************************************************
 *     10. SÉMAPHORE
 ******************************************************/
const semaphore = {
    "a":"🚩↖","b":"🚩⬆","c":"🚩↗","d":"🚩➡️","e":"🚩↘","f":"🚩⬇","g":"🚩↙",
    "h":"🚩←","i":"🚩↖↗","j":"🚩⬆➡️","k":"🚩↘⬇","l":"🚩↙←","m":"🚩↖⬆",
    "n":"🚩↗➡️","o":"🚩↘⬇","p":"🚩↙←","q":"🚩⬆↘","r":"🚩➡️⬇","s":"🚩←↙",
    "t":"🚩↖←","u":"🚩⬆↖","v":"🚩↗⬆","w":"🚩➡️↗","x":"🚩⬇➡️","y":"🚩↙⬇","z":"🚩←↙"
};
const semaphoreRev = {};
Object.entries(semaphore).forEach(([k,v]) => semaphoreRev[v]=k);

function semap(text, decode=false) {
    if (!decode) return text.toLowerCase().replace(/[a-z]/g, c => semaphore[c]);
    return text.replace(/🚩[⬆⬇↖↘↗↙←➡️]{1,2}/g, c => semaphoreRev[c] || c);
}

/******************************************************
 *     11. BOUTON CONVERTIR
 ******************************************************/
convertBtn.addEventListener("click", () => {
    const txt = input.value;
    const decode = mode() === "decode";
    let out = "";

    switch (codeSelect.value) {
        case "cesar": out = cesar(txt, parseInt(document.getElementById("cesarShift").value), decode); break;
        case "avocette": out = simpleNumberCode(txt, 90, decode); break;
        case "cassis": out = simpleNumberCode(txt, 107, decode); break;
        case "cassette": out = simpleNumberCode(txt, 96, decode); break;
        case "vigenere": out = vigenere(txt, document.getElementById("vigenereKey").value, decode); break;
        case "morse": out = morse(txt, decode); break;
        case "templier": out = templier(txt, decode); break;
        case "pigpen": out = pig(txt, decode); break;
        case "semaphore": out = semap(txt, decode); break;
    }

    output.value = out;
});

/******************************************************
 *     12. COPIER
 ******************************************************/
copyBtn.addEventListener("click", () => {
    navigator.clipboard.writeText(output.value);
    copyBtn.textContent = "✔ Copié !";
    setTimeout(() => copyBtn.textContent = "Copier le résultat", 1200);
});

});

