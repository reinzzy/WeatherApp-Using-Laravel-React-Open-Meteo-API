<?php

namespace App\Http\Controllers;

use App\Models\SearchLog;
use App\Services\WeatherService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class WeatherController extends Controller
{
    protected $weatherService;

    public function __construct(WeatherService $weatherService)
    {
        $this->weatherService = $weatherService;
    }

    public function getWeather(Request $request)
    {
        $request->validate([
            'city' => 'nullable|string',
            'lat' => 'nullable|numeric',
            'lon' => 'nullable|numeric',
        ]);

        $city = $request->input('city');
        $lat = $request->input('lat');
        $lon = $request->input('lon');

        if ($city) {
            $weatherData = $this->weatherService->getWeather($city);
        } elseif ($lat && $lon) {
            $weatherData = $this->weatherService->getWeatherByCoordinates($lat, $lon);
        } else {
             return response()->json(['error' => 'Please provide a city or coordinates'], 400);
        }

        if (!$weatherData) {
            return response()->json(['error' => 'Location not found or API error'], 404);
        }

        // Log search
        SearchLog::create([
            'user_id' => Auth::id(), // Nullable if not logged in
            'city_name' => $weatherData['name'] ?? $city ?? 'Unknown',
            'ip_address' => $request->ip(),
        ]);

        return response()->json($weatherData);
    }
}
