// Importer Express et Socket.io
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);

// Servir les fichiers du dossier public (HTML, CSS, JS)
app.use(express.static('public'));

// Variables pour gérer les joueurs et les questions
let players = []; // tableau des joueurs {id, name}
let currentQuestion = 0;
let questions = [
  {q:"Qui est le plus drôle ?", options:["Alice","Max","Leo"]},
  {q:"Qui est le plus intelligent ?", options:["Alice","Max","Leo"]}
];

// Quand un joueur se connecte
io.on('connection', (socket) => {
    console.log('Un joueur connecté :', socket.id);

    // Quand le joueur rejoint en donnant son prénom
    socket.on('join', (name) => {
        players.push({id: socket.id, name});
        io.emit('updatePlayers', players); // informer tout le monde
    });

    // Quand un joueur vote pour une option
    socket.on('vote', (option) => {
        io.emit('vote', {id: socket.id, option}); // envoyer à tous
    });

    // Passer à la question suivante
    socket.on('nextQuestion', () => {
        currentQuestion++;
        if(currentQuestion >= questions.length) currentQuestion = 0;
        io.emit('newQuestion', questions[currentQuestion]);
    });

    // Quand un joueur se déconnecte
    socket.on('disconnect', () => {
        players = players.filter(p => p.id !== socket.id);
        io.emit('updatePlayers', players);
    });

    // Envoyer la première question à ce joueur
    socket.emit('newQuestion', questions[currentQuestion]);
});

// Lancer le serveur sur le port 3000
http.listen(3000, () => console.log('Serveur lancé sur http://localhost:3000'));

