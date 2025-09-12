import weatherCodes from "./weatherCodes.js";

// const API_KEY = "8798c8788cea690c6fe633ab57ff68ab"

const form = document.querySelector("#selectCity")
const cityInput = document.querySelector("#cityInput")
const currentWeather = document.querySelector("#currentWeather")
const forecastData = document.querySelector("#forecastData")
const windSectionData = document.querySelector("#windSectionData")
const pressureSectionData = document.querySelector("#pressureSectionData")
// Get current location

async function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Geolokalizacja nie jest wspierana przez tę przeglądarkę."));
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        resolve({ lat, lon });
      },
      (err) => {
        reject(new Error("Nie udało się pobrać lokalizacji: " + err.message));
      }
    );
  });
}


// Get city location
async function getLocation(city){
  try {
    const apiUrl = `https://nominatim.openstreetmap.org/search?q=${city}&format=json&limit=1`
    const res = await fetch(apiUrl);
    const data = await res.json();


    const lat = data[0].lat
    const lon = data[0].lon
    const name = data[0].display_name.split(",")[0]

    return { lat, lon, name }
  }

  catch (err) {
    forecastData.innerHTML = "<p>Wystąpił błąd!</p>"
  }

}

// Get city name from coords

async function getCityName(lat, lon) {
  const res = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`
  );
  const data = await res.json();
  return data.address.city || data.address.town || data.address.village || "Twoja lokalizacja";
}

// fetch weather api
async function fetchWeatherData(lat, lon){
  try {
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode&hourly=temperature_2m,windspeed_2m,pressure_msl&timezone=auto`
    const res = await fetch(apiUrl)
    const data = await res.json()
    return data
  }
  catch(err){
    console.log(err)
  }

}

//show current weather

async function showWeather(cityName, data){

  let currentTemp = Math.round(data.current_weather.temperature)
  let tempMin = Math.round(data.daily.temperature_2m_min[0])
  let tempMax = Math.round(data.daily.temperature_2m_max[0])
  let windSpeed = (data.current_weather.windspeed / 3.6).toFixed(1)
  let weatherDesc = weatherCodes[data.current_weather.weathercode] || "Brak danych"

  //pressure
  let now = new Date();
  let nowISO = now.toISOString().slice(0, 13); // np. "2025-09-11T20"

  let index = data.hourly.time.findIndex(t => t.startsWith(nowISO));

  let pressure = Math.round(data.hourly.pressure_msl[index]);


  
  currentWeather.innerHTML = `
  <p id="currentCity">${cityName}</p>
  <p id="currentTemp">${currentTemp}</p>
  <p id="weatherDesc">${weatherDesc}</p>
  <p id="weatherSecondDesc">Od ${tempMin}° do ${tempMax}°</p>
  `;
  
  windSectionData.innerHTML = `
  <p id="windSpeed">${windSpeed}</p>
  <p>m/s</p>
  `;

  pressureSectionData.innerHTML = `
    <p id="pressureValue">${pressure}</p>
    <p>hPa</p>
  `;
}

function formatDate(dateStr, index) {
  const date = new Date(dateStr);

  if (index === 0) return "Dzisiaj";
  if (index === 1) return "Jutro";

  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}.${month}`;
}



async function showForecast(data) {
  forecastData.innerHTML = "";
  for (let i = 0; i < 7; i++) {
    const dateText = formatDate(data.daily.time[i], i);
    const tempMin = Math.round(data.daily.temperature_2m_min[i]);
    const tempMax = Math.round(data.daily.temperature_2m_max[i]);
    const code = data.daily.weathercode[i];
    const iconPath = `./img/icons/${code}.png`;

    forecastData.innerHTML += `
      <div class="forecastItem">
        <img src="${iconPath}" alt="weather icon">
        <p>${dateText}</p>
        <p class="forecastTemp"> ${tempMin}° - ${tempMax}°</p>
      </div>
      <hr>
    `;
  }
}

function setBackground() {
  const time = new Date();
  const hour = time.getHours();

  if(hour <= 6 && hour >= 22) {
    document.body.style.backgroundImage = `url("../img/night.jpg");`
  }
}

function resetSections() {
  currentWeather.innerHTML = ""
  forecastData.innerHTML = ""
  windSectionData.innerHTML = ""
  pressureSectionData.innerHTML = ""
}

async function loadWeather(){
  try {
    const location = await getCurrentLocation()
    const data = await fetchWeatherData(location.lat, location.lon)
    const city = await getCityName(location.lat, location.lon)
    showWeather(city, data)
    showForecast(data)
    setBackground()
  }
  catch(err){
    console.log(err)
  }
}

// form handling

form.addEventListener("submit", async function(e){
  e.preventDefault()
  const city = cityInput.value.trim()
  if(!city) return
  
  resetSections()

  const location = await getLocation(city)

  fetchWeatherData(location.lat, location.lon)

  const data = await fetchWeatherData(location.lat, location.lon);
  showWeather(location.name, data)
  showForecast(data)
})

addEventListener("DOMContentLoaded", loadWeather)
