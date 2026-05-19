const homeBtn = document.getElementById("backBtn");
homeBtn?.addEventListener("click", function () {
  window.location.href = "pages/start.html";
});

// _____________________________________________________ GAME PLAY ___________________________________________________

async function loadWords() {
  const response = await fetch("words.txt");
  const text = await response.text();

  return text.split("\n");
}

let words = [];
let answer = "";

async function init() {
  words = await loadWords();
  console.log(loadWords());
  const answerNum = Math.floor(Math.random() * words.length);

  answer = words[answerNum].toUpperCase();
  console.log("answer:", answer);
}

init();

const maxGuesses = 6;
let currRow = 0;
let currCol = 0;
let currGuess = [];
let gameOver = false;

const rows = document.querySelectorAll(".word");

function getBox(row, col) {
  return rows[row].querySelectorAll(".letter")[col];
}

document.addEventListener("keydown", (e) => handleKey(e.key));

function handleKey(key) {
  if (gameOver) return;
  if (!answer) return; // wait until word is loaded
  if (key === "Backspace") {
    deleteLetter();
  } else if (key === "Enter") {
    submitGuess();
  } else if (/^[A-Za-z]$/.test(key)) {
    addLetter(key.toUpperCase());
  }
}

function addLetter(letter) {
  if (currCol >= 5) return;
  const tile = getBox(currRow, currCol);
  tile.textContent = letter;
  currGuess.push(letter);
  currCol++;
}

function deleteLetter() {
  // removed unused "letter" parameter
  if (currCol <= 0) return;
  currCol--;
  const tile = getBox(currRow, currCol);
  tile.textContent = "";
  currGuess.pop();
}

function submitGuess() {
  if (currCol < 5) {
    showMessage("Not enough letters");
    return;
  }
  const guess = currGuess.join("");
  if (!words.includes(guess.toLowerCase())) {
    showMessage("This is not a valid word");
    return;
  }
  colorTiles(guess, currRow); // pass currRow here before it changes

  if (guess === answer) {
    gameOver = true;
    console.log(guess);
    console.log(answer);
    console.log("check here");
    popUpMessage(true);
    return;
  }
  currRow++; // now safe to increment
  currCol = 0;
  currGuess = [];
  if (currRow >= 6) {
    gameOver = true;
    popUpMessage(false);
    // return;
  }
}

function colorTiles(guess, row) {
  // add row as a parameter
  const answerArr = answer.toUpperCase().split("");
  const guessArr = guess.split("");
  const result = Array(5).fill("absent");
  console.log(guessArr);

  // first pass — greens
  guessArr.forEach((letter, index) => {
    console.log(letter);
    console.log(answerArr[index]);
    if (letter === answerArr[index]) {
      result[index] = "correct";
      answerArr[index] = null;
      guessArr[index] = null;
    }
  });

  // second pass — yellows
  guessArr.forEach((letter, index) => {
    if (letter === null) return;
    const foundIndex = answerArr.indexOf(letter);
    if (foundIndex !== -1) {
      result[index] = "present";
      answerArr[foundIndex] = null;
    }
  });

  console.log(result);
  // apply colors with stagger — use passed row not currRow
  result.forEach((status, index) => {
    setTimeout(() => {
      const tile = getBox(row, index); // use row parameter
      console.log(status);
      tile.classList.add(status);
    }, index * 150);
  });
}

function popUpMessage(status) {
  const bg = document.createElement("div");
  bg.classList.add("background");

  const popup = document.createElement("div");
  popup.classList.add("popup");

  const msg = document.createElement("div");
  msg.textContent = status
    ? "You won! Good Work!"
    : `Game Over. The word was ${answer}.`;
  popup.appendChild(msg);

  const buttonsBox = document.createElement("div");
  buttonsBox.classList.add("buttons");

  const playAgainBtn = document.createElement("button");
  playAgainBtn.textContent = "Play Again?";
  playAgainBtn?.addEventListener("click", function () {
    bg.remove();
    currRow = 0;
    currCol = 0;
    currGuess = [];
    gameOver = false;

    // clear all tiles
    rows.forEach((row) => {
      row.querySelectorAll(".letter").forEach((tile) => {
        tile.textContent = "";
        tile.className = "letter"; // removes correct/present/absent classes
      });
    });

    init();
  });
  buttonsBox.appendChild(playAgainBtn);

  const goBackBtn = document.createElement("button");
  goBackBtn.textContent = "Home Page";
  goBackBtn?.addEventListener("click", function () {
    window.location.href = "#"; //open the home page
  });
  buttonsBox.appendChild(goBackBtn);

  popup.appendChild(buttonsBox);
  bg.appendChild(popup);
  document.body.appendChild(bg);
}

function showMessage(msg) {
  const bg = document.createElement("div");
  bg.classList.add("background");

  const err = document.createElement("div");
  err.textContent = msg;
  err.classList.add("errorMessage");

  bg.appendChild(err);

  document.body.appendChild(bg);
  setTimeout(() => {
    document.body.removeChild(bg);
  }, 900);
}
