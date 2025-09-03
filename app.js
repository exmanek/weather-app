const API_KEY = "8798c8788cea690c6fe633ab57ff68ab"

const form = document.querySelector("#selectCity")
const cityInput = document.querySelector("#cityInput")
const todayWeather = document.querySelector("#todayWeather")
const forecast = document.querySelector("#forecast")
const windbox = document.querySelector("#windbox")

async function showWeather(){
  const city = cityInput.value.trim()
    if (!city) return

      try {
        const res = await fetch(
          `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric&lang=pl`
        );

        if (!res.ok) {
            todayWeather.innerHTML = "<p>Nie znaleziono miasta!</p>"
            return
        }

        const data = await res.json()
        let currentTemp = Math.round(data.main.temp)
        let tempMax = Math.round(data.main.temp_max)
        let tempMin = Math.round(data.main.temp_min)
        let windSpeed = Math.round(data.wind.speed * 10)/10
        let windGust = Math.round(data.wind.gust)

        console.log(data)

        todayWeather.innerHTML = `
          <p id="currentCity">${data.name}</p>
          <p id="currentTemp">${currentTemp}</p>
          <p id="weatherDesc">${data.weather[0].description}</p>
          <p id="weatherSecondDesc">Od ${tempMin}° do ${tempMax}°</p>
        `;

        windbox.innerHTML += `<p id="windSpeed">${windSpeed}</p>
        <p>m/s</p>`;
    } catch (err) {
        todayWeather.innerHTML += "<p>Wystąpił błąd!</p>"
        windbox.innerHTML += "<p>Wystąpił błąd!</p>"
        console.log(err)
    }
    
}

async function getLocation(city){
    try {
    const res = await fetch(`http://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=5&appid=${API_KEY}`)

    const data = await res.json()

    const lat = data[0].lat
    const lon = data[0].lon
    return { lat, lon }
  }

  catch (err) {
    forecast.innerHTML = "<p>Wystąpił błąd!</p>"
  }

}

async function showForecast(city){

  const { lat, lon } = await getLocation(city)

  console.log(lat, lon)

  try{
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}`)

    const data = await res.json()

    const today = new Date().getDate()
    const dailyWeather = data.list.filter(item => item.dt_txt.includes("12:00:00"))

    console.log(dailyWeather);
    
    for(let i = 0; i<5; i++){
      forecast.innerHTML += `<p>${dailyWeather[i].dt_txt} - ${(Math.round(dailyWeather[i].main.temp - 273.15))}°</p><hr>`
    }
  }

  catch (err) {
    forecast.innerHTML = "<p>Wystąpił błąd!</p>"
  }
}

function setBackground() {
  const time = new Date();
  const hour = time.getHours();

  if(hour <= 6 && hour >= 22) {
    document.body.style.backgroundImage = `url("../img/night.jpg");`
  }
}

form.addEventListener("submit", async function(e){
    e.preventDefault()
    const city = cityInput.value.trim()
    showWeather(city)
    showForecast(city)
})

setBackground()