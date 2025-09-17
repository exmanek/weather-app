import weatherCodes from "./weatherCodes.js";
import { createStars, removeStars, createClouds, removeClouds} from "./weatherAnimations.js";

const form = document.querySelector("#selectCity")
const cityInput = document.querySelector("#cityInput")
const currentWeather = document.querySelector("#currentWeather")
const forecastData = document.querySelector("#forecastData")
const windSectionData = document.querySelector("#windSectionData")
const pressureSectionData = document.querySelector("#pressureSectionData")
const humiditySectionData = document.querySelector("#humiditySectionData")
const precipitationSectionData = document.querySelector("#precipitationSectionData")

// Get current location

async function getCurrentLocation() {
  try {
    const res = await fetch("https://ipapi.co/json/");
    const data = await res.json();
    console.log(data)
    // dokładność ~1-2 km
    return { lat: data.latitude, lon: data.longitude };
  } catch (err) {
    console.log("Nie udało się pobrać lokalizacji po IP:", err);
    return null;
  }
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
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,weathercode,sunrise,sunset&hourly=temperature_2m,windspeed_2m,pressure_msl,relative_humidity_2m,precipitation&timezone=auto`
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
  let weatherCode = data.current_weather.weathercode
  let weatherDesc = weatherCodes[weatherCode] || "Brak danych"
  
  //pressure
  let now = new Date();
  let nowISO = now.toISOString().slice(0, 13); // np. "2025-09-11T20"
  let index = data.hourly.time.findIndex(t => t.startsWith(nowISO));
  if (index === -1) {
    index = 0; // fallback: pierwsza godzina
  }
  let pressure = Math.round(data.hourly.pressure_msl[index]);
  
  //wind
  let windSpeed = (data.current_weather.windspeed / 3.6).toFixed(1)

  //humidity
  let humidity = data.hourly.relative_humidity_2m[index]

  //precipitation - opady
  let precipitation = data.hourly.precipitation[index]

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

  humiditySectionData.innerHTML = `
  <p id="humidityValue">${humidity}%</p>
  `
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
    console.log(code, dateText)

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

function setBackground(data) {
  const time = new Date(data.current_weather.time).getTime();
  const sunrise = new Date(data.daily.sunrise[0]).getTime();
  const sunset = new Date(data.daily.sunset[0]).getTime();
  const sunsetStart = sunset - 60 * 60 * 1000;
  const sunsetEnd = sunset + 60 * 60 * 1000;

  document.body.className = "";
  removeStars();
  removeClouds();

  if (time <= sunrise || time >= sunsetEnd) {
    document.body.classList.add("night");
    createStars();
  } else if (time >= sunsetStart && time < sunset) {
    document.body.classList.add("sunsetStart");
  } else if (time >= sunset && time < sunsetEnd) {
    document.body.classList.add("sunsetEnd");
  }

  // Pogoda i chmury
  const weatherCode = data.current_weather.weathercode;
  if ([3, 51, 53, 55, 61, 63, 65].includes(weatherCode)) {
    document.body.classList.add("clouds");
    createClouds(50);
  } else if (weatherCode == 2) {
    createClouds(30);
  } else if (weatherCode == 1) {
    createClouds(5);
  } else {
    removeClouds();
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
    console.log("Lokalizacja OK:", location)
    const data = await fetchWeatherData(location.lat, location.lon)
    console.log("Pobrano dane pogodowe:", data)
    const city = await getCityName(location.lat, location.lon)
    showWeather(city, data)
    showForecast(data)
    setBackground(data)
  }
  catch(err){
    console.log("Błąd w loadWeather:", err)
  }
}

// form handling

form.addEventListener("submit", async function(e){
  e.preventDefault()
  const city = cityInput.value.trim()
  if(!city) return
  
  resetSections()

  const location = await getLocation(city)

  const data = await fetchWeatherData(location.lat, location.lon);
  showWeather(location.name, data)
  showForecast(data)
  setBackground(data)
})

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await loadWeather();
  } catch (err) {
    console.log("Nie udało się załadować pogody przy starcie:", err);
  }
});
