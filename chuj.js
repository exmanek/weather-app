const form = document.querySelector("#selectCity");
const cityInput = document.querySelector("#cityInput");
const todayWeather = document.querySelector("#todayWeather");
const forecastData = document.querySelector("#forecastData");
const windSectionData = document.querySelector("#windSectionData");

// 1. Pobranie współrzędnych miasta z Nominatim (OpenStreetMap)
async function getLocation(city) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${city}&format=json&limit=1`
    );
    const data = await res.json();

    if (!data || data.length === 0) {
      throw new Error("Nie znaleziono miasta");
    }

    return {
      lat: data[0].lat,
      lon: data[0].lon,
      name: data[0].display_name.split(",")[0], // np. "Warsaw"
    };
  } catch (err) {
    forecastData.innerHTML = "<p>Wystąpił błąd przy geolokalizacji!</p>";
    console.error(err);
  }
}

// 2. Pobranie pogody z Open-Meteo
async function fetchWeatherData(lat, lon) {
  try {
    const res = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min&hourly=temperature_2m,windspeed_10m&timezone=auto`
    );

    const data = await res.json();
    return data;
  } catch (err) {
    console.error("Błąd pobierania danych pogodowych", err);
  }
}

// 3. Wyświetlanie bieżącej pogody
function showWeather(cityName, data) {
  let currentTemp = Math.round(data.current_weather.temperature);
  let windSpeed = (Math.round(data.current_weather.windspeed * 10) / 10).toFixed(1);

  const weatherCodes = {
    0: "Bezchmurnie",
    1: "Przeważnie bezchmurnie",
    2: "Częściowe zachmurzenie",
    3: "Pochmurno",
    45: "Mgła",
    48: "Mgła osadzająca szron",
    51: "Lekka mżawka",
    53: "Mżawka",
    55: "Silna mżawka",
    61: "Lekki deszcz",
    63: "Deszcz",
    65: "Ulewny deszcz",
    71: "Lekki śnieg",
    73: "Umiarkowany śnieg",
    75: "Obfity śnieg",
    95: "Burza",
    96: "Burza z lekkim gradem",
    99: "Burza z silnym gradem",
  };

  let weatherDesc = weatherCodes[data.current_weather.weathercode] || "Brak danych";

  todayWeather.innerHTML = `
    <p id="currentCity">${cityName}</p>
    <p id="currentTemp">${currentTemp}</p>
    <p id="weatherDesc">${weatherDesc}</p>
    <p id="weatherSecondDesc">Od ${data.daily.temperature_2m_min[0]}° do ${data.daily.temperature_2m_max[0]}°</p>
  `;

let windSpeedMS = (data.current_weather.windspeed / 3.6).toFixed(1);
windSectionData.innerHTML = `
  <p id="windSpeed">${windSpeedMS}</p>
  <p>m/s</p>
`;
}

// 4. Wyświetlanie prognozy dziennej (5 dni)
function showForecast(data) {
  forecastData.innerHTML = "";
  for (let i = 0; i < 5; i++) {
    forecastData.innerHTML += `
      <p>${data.daily.time[i]} - ${data.daily.temperature_2m_min[i]}° / ${data.daily.temperature_2m_max[i]}°</p>
      <hr>
    `;
  }
}

// 5. Reset sekcji
function resetSections() {
  todayWeather.innerHTML = "";
  forecastData.innerHTML = "";
  windSectionData.innerHTML = "";
}

// 6. Obsługa formularza
form.addEventListener("submit", async function (e) {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  resetSections();

  const location = await getLocation(city);
  if (!location) return;

  const data = await fetchWeatherData(location.lat, location.lon);

  showWeather(location.name, data);
  showForecast(data);
});
