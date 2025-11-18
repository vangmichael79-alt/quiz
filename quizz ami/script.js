const socket = io();

// Éléments HTML
const joinDiv = document.getElementById("joinDiv");
const quizDiv = document.getElementById("quizDiv");
const nameInput = document.getElementById("nameInput");
const joinBtn = document.getElementById("joinBtn");
const questionEl = document.getElementById("question");
const answersEl = document.getElementById("answers");
const timerEl = document.getElementById("timer");
const nextBtn = document.getElementById("nextBtn");
const playersEl = document.getElementById("players");

let timer = 15;
let timerInterval = null;

// Quand le joueur clique sur rejoindre
joinBtn.onclick = () => {
    const name = nameInput.value.trim();
    if(!name) return alert("Entrez un prénom !");
    socket.emit('join', name);
    joinDiv.classList.add("hidden");
    quizDiv.classList.remove("hidden");
};

// Afficher la question reçue du serveur
socket.on('newQuestion', (q) => {
    questionEl.textContent = q.q;
    answersEl.innerHTML = "";
    q.options.forEach(opt => {
        const btn = document.createElement("button");
        btn.textContent = opt;
        btn.onclick = () => {
            socket.emit('vote', opt);
        };
        answersEl.appendChild(btn);
    });

    // Timer
    clearInterval(timerInterval);
    timer = 15;
    timerEl.textContent = timer;
    timerInterval = setInterval(() => {
        timer--;
        timerEl.textContent = timer;
        if(timer <= 0) {
            clearInterval(timerInterval);
            socket.emit('nextQuestion');
        }
    }, 1000);
});

// Mettre à jour la liste des joueurs
socket.on('updatePlayers', (players) => {
    playersEl.textContent = "Joueurs : " + players.map(p => p.name).join(", ");
});

// Pour avancer à la prochaine question depuis le bouton
nextBtn.onclick = () => {
    clearInterval(timerInterval);
    socket.emit('nextQuestion');
};
