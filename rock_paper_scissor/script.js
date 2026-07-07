const OPTIONS = ['rock', 'paper', 'scissors'];
const ICONS = {
    rock: '🪨',
    paper: '📄',
    scissors: '✂️'
};

let playerScore = 0;
let computerScore = 0;

const playerScoreEl = document.getElementById('player-score');
const computerScoreEl = document.getElementById('computer-score');
const playerIconEl = document.getElementById('player-icon');
const computerIconEl = document.getElementById('computer-icon');
const resultTextEl = document.getElementById('result-text');
const choiceButtons = document.querySelectorAll('.choice-btn');
const resetButton = document.getElementById('reset-btn');

function getComputerChoice() {
    const randomIndex = Math.floor(Math.random() * OPTIONS.length);
    return OPTIONS[randomIndex];
}
function getWinner(playerChoice, computerChoice) {
    if (playerChoice === computerChoice) {
        return 'draw';
    }
    const playerWinsAgainst = {
        rock: 'scissors',
        paper: 'rock',
        scissors: 'paper'
    };
    if (playerWinsAgainst[playerChoice] === computerChoice) {
        return 'player';
    }
    return 'computer';
}

function capitalize(word) {
    return word.charAt(0).toUpperCase() + word.slice(1);
}

function updateResultText(message, className) {
    resultTextEl.textContent = message;
    resultTextEl.className = 'result-text ' + className;
}

function playRound(playerChoice) {
    const computerChoice = getComputerChoice();

    playerIconEl.textContent = ICONS[playerChoice];
    computerIconEl.textContent = ICONS[computerChoice];

    const winner = getWinner(playerChoice, computerChoice);

    if (winner === 'draw') {
        updateResultText(
            `It's a draw — both picked ${playerChoice}.`,
            'draw'
        );
    } else if (winner === 'player') {
        playerScore++;
        playerScoreEl.textContent = playerScore;
        updateResultText(
            `${capitalize(playerChoice)} beats ${computerChoice} — you win!`,
            'win'
        );
    } else {
        computerScore++;
        computerScoreEl.textContent = computerScore;
        updateResultText(
            `${capitalize(computerChoice)} beats ${playerChoice} — computer wins.`,
            'lose'
        );
    }
}

function resetGame() {
    playerScore = 0;
    computerScore = 0;
    playerScoreEl.textContent = '0';
    computerScoreEl.textContent = '0';
    playerIconEl.textContent = '❓';
    computerIconEl.textContent = '❓';
    updateResultText('Scores reset. Choose rock, paper, or scissors to start.', '');
}

choiceButtons.forEach((button) => {
    button.addEventListener('click', () => {
        const choice = button.getAttribute('data-choice');
        playRound(choice);
    });
});

resetButton.addEventListener('click', resetGame);