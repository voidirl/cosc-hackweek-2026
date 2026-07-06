const soundboard = document.getElementById("soundboard");
const volumeSlider = document.getElementById("volumeSlider");
const stopAllBtn = document.getElementById("stopAllBtn");

let allAudios = [];

for (let i = 1; i <= 12; i++) {
  let filename = `sounds/sound${i}.mp3`;
  let audio = new Audio(filename);
  allAudios.push(audio);

  let btn = document.createElement("button");
  btn.textContent = `Sound ${i}`;

  btn.addEventListener("click", function () {
    audio.currentTime = 0;
    audio.volume = volumeSlider.value;
    audio.play();
  });

  soundboard.appendChild(btn);
}

volumeSlider.addEventListener("input", function () {
  for (let i = 0; i < allAudios.length; i++) {
    allAudios[i].volume = volumeSlider.value;
  }
});

stopAllBtn.addEventListener("click", function () {
  for (let i = 0; i < allAudios.length; i++) {
    allAudios[i].pause();
    allAudios[i].currentTime = 0;
  }
});