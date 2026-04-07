/* ===================================
   Weather App - JavaScript
   =================================== */

// ===================================
// API CONFIGURATION
// ===================================
// IMPORTANT: Replace 'YOUR_API_KEY' with your actual WeatherAPI.com API key
// Get your free API key at: https://www.weatherapi.com/
const API_KEY = '9fdda336d8be4403b0c80803260604';

// API base URL for weather forecast
const API_URL = 'https://api.weatherapi.com/v1/forecast.json';

// ===================================
// DOM ELEMENTS
// ===================================
// Get references to all HTML elements we need to manipulate
const cityInput = document.getElementById('cityInput');
const getWeatherBtn = document.getElementById('getWeatherBtn');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const errorMessage = document.getElementById('errorMessage');
const weatherResult = document.getElementById('weatherResult');
const forecastContainer = document.getElementById('forecastContainer');

// Weather display elements
const cityName = document.getElementById('cityName');
const dateTime = document.getElementById('dateTime');
const weatherIcon = document.getElementById('weatherIcon');
const temperature = document.getElementById('temperature');
const condition = document.getElementById('condition');
const humidity = document.getElementById('humidity');
const windSpeed = document.getElementById('windSpeed');
const feelsLike = document.getElementById('feelsLike');
const uvIndex = document.getElementById('uvIndex');

// ===================================
// EVENT LISTENERS
// ===================================

// Add click event listener to the "Get Weather" button
getWeatherBtn.addEventListener('click', handleGetWeather);

// Add 'Enter' key support for the input field
cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        handleGetWeather();
    }
});

// ===================================
// MAIN FUNCTIONS
// ===================================

/**
 * Handle the "Get Weather" button click
 * Validates input and initiates weather fetch
 */
async function handleGetWeather() {
    // Get city name from input and trim whitespace
    const city = cityInput.value.trim();
    
    // Validate that city name is provided
    if (!city) {
        showError('Please enter a city name');
        return;
    }

    // Check if API key is configured
    if (API_KEY === 'YOUR_API_KEY') {
        showError('Please configure your API key in script.js');
        return;
    }

    // Fetch weather data for the city
    await fetchWeather(city);
}

/**
 * Fetch weather data from WeatherAPI.com
 * Uses async/await for clean asynchronous code
 * 
 * @param {string} city - City name to fetch weather for
 */
async function fetchWeather(city) {
    try {
        // Show loading state
        showLoading();
        
        // Construct API URL with query parameters
        const url = `${API_URL}?key=${API_KEY}&q=${encodeURIComponent(city)}&days=3`;
        
        // Make API request using fetch
        const response = await fetch(url);
        
        // Parse JSON response
        const data = await response.json();
        
        // Check if API returned an error
        if (!response.ok) {
            throw new Error(data.error ? data.error.message : 'Failed to fetch weather data');
        }
        
        // Process and display weather data
        displayWeather(data);
        
    } catch (error) {
        // Handle network errors and API errors
        showError(error.message || 'Network error. Please check your connection.');
    } finally {
        // Hide loading spinner
        hideLoading();
    }
}

/**
 * Display weather data on the UI
 * Updates all weather information elements
 * 
 * @param {Object} data - Weather data from API
 */
function displayWeather(data) {
    // Hide error message if visible
    hideError();
    
    // Extract current weather data
    const current = data.current;
    const location = data.location;
    const forecast = data.forecast.forecastday;
    
    // Update city name and date/time
    cityName.textContent = `${location.name}, ${location.country}`;
    dateTime.textContent = `${location.localtime}`;
    
    // Update weather icon and condition
    weatherIcon.src = current.condition.icon;
    weatherIcon.alt = current.condition.text;
    condition.textContent = current.condition.text;
    
    // Update temperature (round to nearest integer)
    temperature.textContent = Math.round(current.temp_c);
    
    // Update weather details
    humidity.textContent = `${current.humidity}%`;
    windSpeed.textContent = `${current.wind_kph} km/h`;
    feelsLike.textContent = `${Math.round(current.feelslike_c)}°C`;
    uvIndex.textContent = current.uv;
    
    // Update background theme based on weather condition
    updateBackgroundTheme(current.condition.text);
    
    // Display 3-day forecast
    displayForecast(forecast);
    
    // Show weather results with animation
    weatherResult.classList.remove('hidden');
    
    // Add fade-in animation
    weatherResult.style.animation = 'none';
    weatherResult.offsetHeight; // Trigger reflow
    weatherResult.style.animation = 'fadeIn 0.6s ease-in-out';
}

/**
 * Display 3-day forecast on the UI
 * Creates forecast cards for each day
 * 
 * @param {Array} forecast - Array of forecast day objects
 */
function displayForecast(forecast) {
    // Clear existing forecast cards
    forecastContainer.innerHTML = '';
    
    // Loop through forecast days (skip today, show next 3 days)
    forecast.forEach((day, index) => {
        // Skip the first day (today) if needed, or show all 3 days
        const forecastDay = day;
        
        // Create forecast card element
        const card = document.createElement('div');
        card.className = 'forecast-card';
        
        // Format the date nicely
        const date = new Date(forecastDay.date);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const fullDate = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        // Set card content
        card.innerHTML = `
            <div class="forecast-date">${dayName}, ${fullDate}</div>
            <img class="forecast-icon" src="${forecastDay.day.condition.icon}" alt="${forecastDay.day.condition.text}">
            <div class="forecast-temp">${Math.round(forecastDay.day.avgtemp_c)}°C</div>
            <div class="forecast-condition">${forecastDay.day.condition.text}</div>
        `;
        
        // Add card to forecast container
        forecastContainer.appendChild(card);
    });
}

/**
 * Update background theme based on weather condition
 * Applies different CSS classes for different weather types
 * 
 * @param {string} condition - Weather condition text
 */
function updateBackgroundTheme(condition) {
    // Remove all weather-related classes
    document.body.classList.remove('sunny', 'cloudy', 'rainy', 'snowy', 'clear-night', 'stormy');
    
    // Convert condition to lowercase for comparison
    const conditionLower = condition.toLowerCase();
    
    // Apply appropriate theme based on weather condition
    if (conditionLower.includes('sunny') || conditionLower.includes('clear')) {
        document.body.classList.add('sunny');
    } else if (conditionLower.includes('cloud') || conditionLower.includes('overcast') || conditionLower.includes('mist')) {
        document.body.classList.add('cloudy');
    } else if (conditionLower.includes('rain') || conditionLower.includes('drizzle') || conditionLower.includes('shower')) {
        document.body.classList.add('rainy');
    } else if (conditionLower.includes('snow') || conditionLower.includes('sleet') || conditionLower.includes('blizzard')) {
        document.body.classList.add('snowy');
    } else if (conditionLower.includes('thunder') || conditionLower.includes('storm')) {
        document.body.classList.add('stormy');
    } else {
        // Default to cloudy if condition doesn't match any theme
        document.body.classList.add('cloudy');
    }
}

// ===================================
// UI STATE MANAGEMENT
// ===================================

/**
 * Show loading spinner
 */
function showLoading() {
    hideError();
    hideWeatherResult();
    loading.classList.remove('hidden');
}

/**
 * Hide loading spinner
 */
function hideLoading() {
    loading.classList.add('hidden');
}

/**
 * Show error message
 * 
 * @param {string} message - Error message to display
 */
function showError(message) {
    hideLoading();
    hideWeatherResult();
    errorMessage.textContent = message;
    error.classList.remove('hidden');
    
    // Add shake animation
    error.style.animation = 'none';
    error.offsetHeight; // Trigger reflow
    error.style.animation = 'shake 0.5s ease-in-out';
}

/**
 * Hide error message
 */
function hideError() {
    error.classList.add('hidden');
}

/**
 * Hide weather results
 */
function hideWeatherResult() {
    weatherResult.classList.add('hidden');
}

// ===================================
// INITIALIZATION
// ===================================

// Add Enter key support when page loads
document.addEventListener('DOMContentLoaded', () => {
    // Focus on city input field for better UX
    cityInput.focus();
});

// ===================================
// ADDITIONAL UTILITY FUNCTIONS
// ===================================

/**
 * Debounce function to limit API calls
 * Useful for implementing search suggestions later
 * 
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Get weather icon URL based on condition code
 * Alternative method using WeatherAPI icons
 * 
 * @param {number} code - Weather condition code
 * @returns {string} Icon URL
 */
function getWeatherIconUrl(code) {
    return `https://cdn.weatherapi.com/weather/128x128/${code}.png`;
}
