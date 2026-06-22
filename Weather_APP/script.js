// Button click event
document.getElementById("searchBtn")
.addEventListener("click", handleSearch);

// Convert weather code to icon and text
function getWeatherDescription(code){

    if(code === 0)
        return {text:"Clear Sky", icon:"☀️"};

    if([1,2,3].includes(code))
        return {text:"Partly Cloudy", icon:"⛅"};

    if([45,48].includes(code))
        return {text:"Foggy", icon:"🌫️"};

    if([51,53,55].includes(code))
        return {text:"Drizzle", icon:"🌦️"};

    if([61,63,65].includes(code))
        return {text:"Rain", icon:"🌧️"};

    if([71,73,75].includes(code))
        return {text:"Snow", icon:"❄️"};

    if([80,81,82].includes(code))
        return {text:"Rain Showers", icon:"🌦️"};

    if(code === 95)
        return {text:"Thunderstorm", icon:"⛈️"};

    return {text:"Unknown", icon:"❓"};
}


// Get city coordinates
async function getCoordinates(city){

    const url =
    `https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1&language=en&format=json`;

    const response = await fetch(url);

    const data = await response.json();

    if(!data.results){
        throw new Error("City not found");
    }

    return data.results[0];
}

// Get weather using coordinates
async function getWeather(lat, lon){

    const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&timezone=auto`;

    const response = await fetch(url);

    return await response.json();
}

// Display current weather
function displayCurrentWeather(data, city, country){

    let weather =
    getWeatherDescription(data.current.weather_code);

    document.getElementById("weatherIcon")
    .textContent = weather.icon;

    document.getElementById("cityName")
    .textContent = `${city}, ${country}`;

    document.getElementById("temperature")
    .textContent =
    `${data.current.temperature_2m}°C`;

    document.getElementById("description")
    .textContent = weather.text;

    document.getElementById("humidity")
    .textContent =
    `${data.current.relative_humidity_2m}%`;

    document.getElementById("wind")
    .textContent =
    `${data.current.wind_speed_10m} km/h`;
}


// Display forecast
function displayForecast(daily){

    const forecastDiv =
    document.getElementById("forecast");

    forecastDiv.innerHTML = "";

    for(let i=0;i<5;i++){

        let weather =
        getWeatherDescription(daily.weather_code[i]);

        forecastDiv.innerHTML += `
        <div class="forecast-card">

            <h4>${daily.time[i]}</h4>

            <p>${weather.icon}</p>

            <p>High: ${daily.temperature_2m_max[i]}°C</p>

            <p>Low: ${daily.temperature_2m_min[i]}°C</p>

        </div>
        `;
    }
}


// Main search function
async function handleSearch(){

    const city =
    document.getElementById("cityInput").value;

    const loading =
    document.getElementById("loading");

    const error =
    document.getElementById("error");

    try{

        error.textContent = "";

        loading.textContent = "Loading...";

        const location =
        await getCoordinates(city);

        const weatherData =
        await getWeather(
            location.latitude,
            location.longitude
        );

        displayCurrentWeather(
            weatherData,
            location.name,
            location.country
        );

        displayForecast(
            weatherData.daily
        );

        loading.textContent = "";

    }catch(err){

        loading.textContent = "";

        error.textContent = err.message;
    }
}