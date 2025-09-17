export function createStars(numStars = 200) {
    const body = document.body;

    const starsContainer = document.createElement('div');
    starsContainer.style.position = 'fixed';
    starsContainer.style.top = '0';
    starsContainer.style.left = '0';
    starsContainer.style.width = '100%';
    starsContainer.style.height = '100%';
    starsContainer.style.pointerEvents = 'none';
    starsContainer.classList.add('stars');

    for (let i = 0; i < numStars; i++) {
        const star = document.createElement('div');
        const size = Math.random() * 2 + 1; // gwiazdki od 1px do 3px
        const top = Math.random() * 100;
        const left = Math.random() * 100;
        const opacity = Math.random() * 0.8 + 0.2;

        star.style.position = 'absolute';
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.borderRadius = '50%';
        star.style.background = 'white';
        star.style.top = `${top}%`;
        star.style.left = `${left}%`;
        star.style.opacity = opacity;
        star.style.animation = `twinkle ${Math.random() * 3 + 2}s infinite alternate`;

        starsContainer.appendChild(star);
    }

    body.appendChild(starsContainer);
}

export function removeStars() {
    const starsContainer = document.querySelector('.stars');
    if (starsContainer) starsContainer.remove();
}

// export function createCloud(initial = false) {
//     const cloud = document.createElement("img");
//     cloud.src = `./img/${cloudImages[Math.floor(Math.random() * cloudImages.length)]}`;
//     cloud.classList.add("cloud");

//     // pion: top 0-25% ekranu
//     cloud.style.top = `${Math.random() * 25}%`;

//     // rozmiar
//     cloud.style.width = `${100 + Math.random() * 180}px`;

//     // prędkość: wolniej
//     const speed = 80 + Math.random() * 40;
//     cloud.style.setProperty("--speed", `${speed}s`);

//     if (initial) {
//         // startowe chmury pojawiają się w losowym miejscu w środku ekranu (20%-80%)
//         cloud.style.left = `${20 + Math.random() * 60}%`;
//         cloud.classList.add("spawn");
//         setTimeout(() => cloud.classList.remove("spawn"), 50);
//     } else {
//         // wszystkie nowe chmury startują **z lewej**, nie w środku
//         cloud.style.left = `-300px`;
//         cloud.classList.add("spawn");
//         setTimeout(() => cloud.classList.remove("spawn"), 200 + Math.random() * 500);
//     }

//     cloudsContainer.appendChild(cloud);

//     cloud.addEventListener("animationend", () => cloud.remove());
// }

export function createClouds(cloudsNumber = 10) {
    const body = document.body;
    if (document.querySelector(".clouds-container")) return;

    const cloudsContainer = document.createElement("div");
    cloudsContainer.classList.add("clouds-container");

    const cloudImages = ["cloud1.png", "cloud2.png", "cloud3.png", "cloud4.png"];

    function spawnCloud(fromLeft = false) {
        const cloud = document.createElement("img");
        cloud.src = `./img/${cloudImages[Math.floor(Math.random() * cloudImages.length)]}`;
        cloud.classList.add("cloud");

        // pion: top 0-25% ekranu
        cloud.style.top = `${-10 + Math.random() * 40}%`;

        // rozmiar
        cloud.style.width = `${150 + Math.random() * 200}px`;

        // prędkość: wolniej
        const speed = 80 + Math.random() * 40;
        cloud.style.setProperty("--speed", `${speed}s`);

        if (fromLeft) {
            // start z lewej
            cloud.style.left = `-300px`;
        } else {
            // startowe chmury w losowych miejscach ekranu
            cloud.style.left = `${0 + Math.random() * 100}%`;
            cloud.classList.add("spawn");
            setTimeout(() => cloud.classList.remove("spawn"), 50);
        }

        cloudsContainer.appendChild(cloud);

        cloud.addEventListener("animationend", () => cloud.remove());
    }

    // 3/4 startowych chmur od razu w losowych miejscach
    const preClouds = Math.floor((cloudsNumber * 3) / 4);
    for (let i = 0; i < preClouds; i++) {
        spawnCloud(false);
    }

    // 1/4 startowych chmur od lewej, lecących od razu
    const leftClouds = cloudsNumber - preClouds;
    for (let i = 0; i < leftClouds; i++) {
        spawnCloud(true);
    }

    // cykliczne dorzucanie nowych chmur
    setInterval(() => {
        spawnCloud(true);
    }, 6000);

    body.appendChild(cloudsContainer);
}



function removeCloud(cloud) {
  cloud.style.transition = "opacity 1s ease, transform 1s ease";
  cloud.style.opacity = "0";
  cloud.style.transform = "scale(0.8)";
  setTimeout(() => {
    if (cloud.parentElement) cloud.parentElement.removeChild(cloud);
  }, 1000);
}

// usuwa wszystkie chmury
export function removeClouds() {
  const clouds = document.querySelectorAll(".cloud");
  clouds.forEach(cloud => removeCloud(cloud));
}
