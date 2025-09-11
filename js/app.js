import weatherCodes from "./weatherCodes.js";

// const API_KEY = "8798c8788cea690c6fe633ab57ff68ab"

const form = document.querySelector("#selectCity")
const cityInput = document.querySelector("#cityInput")
const todayWeather = document.querySelector("#todayWeather")
const forecastData = document.querySelector("#forecastData")
const windSectionData = document.querySelector("#windSectionData")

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

// fetch weather api
async function fetchWeatherData(lat, lon){
  try {
    const apiUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&hourly=temperature_2m,windspeed_2m&timezone=auto`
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
  // const city = cityInput.value.trim()
  //   if (!city) return

  //     try {
  //       const res = await fetch(
  //         `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=pl`
  //       );

  //       if (!res.ok) {
  //           todayWeather.innerHTML = "<p>Nie znaleziono miasta!</p>"
  //           return
  //       }

  //       const data = await res.json()
  //       let currentTemp = Math.round(data.main.temp)
  //       let tempMax = Math.round(data.main.temp_max)
  //       let tempMin = Math.round(data.main.temp_min)
  //       let windSpeed = Math.round(data.wind.speed * 10)/10
  //       let windGust = Math.round(data.wind.gust)

  //       todayWeather.innerHTML = `
  //         <p id="currentCity">${data.name}</p>
  //         <p id="currentTemp">${currentTemp}</p>
  //         <p id="weatherDesc">${data.weather[0].description}</p>
  //         <p id="weatherSecondDesc">Od ${tempMin}° do ${tempMax}°</p>
  //       `;

  //       windSectionData.innerHTML += `<p id="windSpeed">${windSpeed}</p>
  //       <p>m/s</p>`;
  //   } catch (err) {
  //       todayWeather.innerHTML += "<p>Wystąpił błąd!</p>"
  //       windSectionData.innerHTML += "<p>Wystąpił błąd!</p>"
  //       console.log(err)
  //   }

  let currentTemp = Math.round(data.current_weather.temperature)
  let tempMin = Math.round(data.daily.temperature_2m_min[0])
  let tempMax = Math.round(data.daily.temperature_2m_max[0])
  let windSpeed = (data.current_weather.windspeed / 3.6).toFixed(1);
  let weatherDesc = weatherCodes[data.current_weather.weathercode] || "Brak danych";

  todayWeather.innerHTML = `
    <p id="currentCity">${cityName}</p>
    <p id="currentTemp">${currentTemp}</p>
    <p id="weatherDesc">${weatherDesc}</p>
    <p id="weatherSecondDesc">Od ${tempMin}° do ${tempMax}°</p>
  `;

  windSectionData.innerHTML = `
    <p id="windSpeed">${windSpeed}</p>
    <p>m/s</p>
  `;
}


async function showForecast(data){
  forecastData.innerHTML = ""
    for (let i = 0; i < 5; i++) {
    forecastData.innerHTML += `
      <p>${data.daily.time[i]} - ${data.daily.temperature_2m_min[i]}° / ${data.daily.temperature_2m_max[i]}°</p>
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
  todayWeather.innerHTML = ""
  forecastData.innerHTML = ""
  windSectionData.innerHTML = ""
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
  showForecast(city)
})

setBackground()