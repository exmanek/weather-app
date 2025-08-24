const API_KEY = "8798c8788cea690c6fe633ab57ff68ab"

const form = document.querySelector("#selectCity")
const cityInput = document.querySelector("#cityInput")
const todayWeather = document.querySelector("#todayWeather")
const forecast = document.querySelector("#forecast")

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

        todayWeather.innerHTML = `
        <img src="https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png">
          <h2>${data.name}, ${data.sys.country}</h2>
          <p>🌡️ Temperatura: ${data.main.temp}°C</p>
          <p>☁️ ${data.weather[0].description}</p>
        `;
    } catch (err) {
        todayWeather.innerHTML = "<p>Wystąpił błąd!</p>"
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
      forecast.innerHTML += `<p>${dailyWeather[i].dt_txt} - ${(dailyWeather[i].main.temp - 273.15).toFixed(2)}°C</p>`
    }
  }

  catch (err) {
    forecast.innerHTML = "<p>Wystąpił błąd!</p>"
  }
}

form.addEventListener("submit", async function(e){
    e.preventDefault()
    const city = cityInput.value.trim()
    showWeather(city)
    showForecast(city)
})