<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Log;

class WeatherService
{
    protected $baseUrl;
    protected $geocodingUrl;

    public function __construct()
    {
        $this->baseUrl = env('WEATHER_API_URL', 'https://api.open-meteo.com/v1/forecast');
        $this->geocodingUrl = 'https://geocoding-api.open-meteo.com/v1/search';
    }

    public function getWeather(string $city)
    {
        $cacheKey = 'weather_' . strtolower($city);

        return Cache::remember($cacheKey, 600, function () use ($city) {
            // 1. Get Coordinates for the city
            $coords = $this->getCoordinates($city);
            
            if (!$coords) {
                // Return null if city not found
                return null;
            }

            // 2. Fetch Weather Data using Coordinates
            return $this->getWeatherByCoordinates(
                $coords['lat'], 
                $coords['lon'], 
                $coords['name'], 
                $coords['country'],
                $coords['admin1']
            );
        });
    }

    public function getWeatherByCoordinates(float $lat, float $lon, $cityName = null, $countryName = null, $admin1 = null)
    {
        $cacheKey = "weather_lat_{$lat}_lon_{$lon}";

        return Cache::remember($cacheKey, 600, function () use ($lat, $lon, $cityName, $countryName, $admin1) {
            $response = Http::get($this->baseUrl, [
                'latitude' => $lat,
                'longitude' => $lon,
                'current' => 'temperature_2m,relative_humidity_2m,weather_code,surface_pressure,wind_speed_10m',
                'timezone' => 'auto'
            ]);

            if ($response->successful()) {
                $data = $response->json();
                // Map to OpenWeatherMap format
                return $this->mapToOpenWeatherFormat($data, $cityName, $countryName, $admin1);
            }

            Log::error('Open-Meteo API Error', [
                'status' => $response->status(),
                'body' => $response->body(),
            ]);

            return null;
        });
    }

    protected function getCoordinates($city)
    {
        // Try to fetch from Geocoding API
        try {
            $response = Http::get($this->geocodingUrl, [
                'name' => $city,
                'count' => 1,
                'language' => 'en',
                'format' => 'json'
            ]);

            if ($response->successful() && isset($response['results'][0])) {
                $result = $response['results'][0];
                return [
                    'lat' => $result['latitude'],
                    'lon' => $result['longitude'],
                    'name' => $result['name'],
                    'country' => $result['country'] ?? 'Unknown',
                    'admin1' => $result['admin1'] ?? ''
                ];
            }
        } catch (\Exception $e) {
            Log::error('Geocoding Error: ' . $e->getMessage());
        }

        // Fallback for "Solo" testing as requested, or defaults
        if (strtolower($city) === 'solo' || strtolower($city) === 'surakarta') {
             return [
                'lat' => -7.5666,
                'lon' => 110.8166,
                'name' => 'Surakarta',
                'country' => 'Indonesia',
                'admin1' => 'Jawa Tengah'
            ];
        }

        return null;
    }

    protected function mapToOpenWeatherFormat($data, $cityName, $countryName, $admin1 = null)
    {
        $current = $data['current'];
        $weatherCode = $current['weather_code'];
        
        // Map WMO codes to OpenWeatherMap-like structure
        $weatherId = 800;
        $main = "Clear";
        $description = "Clear sky";

        if ($weatherCode >= 1 && $weatherCode <= 3) {
            $weatherId = 802; $main = "Clouds"; $description = "Partly cloudy";
        } elseif (in_array($weatherCode, [45, 48])) {
            $weatherId = 741; $main = "Fog"; $description = "Fog";
        } elseif (in_array($weatherCode, [51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82])) {
            $weatherId = 500; $main = "Rain"; $description = "Rain";
        } elseif (in_array($weatherCode, [71, 73, 75, 77, 85, 86])) {
            $weatherId = 600; $main = "Snow"; $description = "Snow";
        } elseif ($weatherCode >= 95) {
            $weatherId = 200; $main = "Thunderstorm"; $description = "Thunderstorm";
        }

        // Format Name: City, Province (if available)
        $formattedName = $cityName ?? 'Unknown Location';
        if (!empty($admin1)) {
            $formattedName .= ", " . $admin1;
        }

        return [
            'name' => $formattedName,
            'sys' => ['country' => $countryName ?? ''],
            'main' => [
                'temp' => $current['temperature_2m'],
                'humidity' => $current['relative_humidity_2m'],
                'pressure' => $current['surface_pressure'],
            ],
            'weather' => [
                [
                    'id' => $weatherId,
                    'main' => $main,
                    'description' => $description,
                    'icon' => '' // We handle icons on frontend based on ID
                ]
            ],
            'wind' => [
                'speed' => $current['wind_speed_10m']
            ]
        ];
    }
}
