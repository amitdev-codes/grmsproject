<?php

namespace Modules\Frontend\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Http;

class GeminiDictationController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'audio' => ['required', 'file', 'max:10240', 'mimes:webm,wav,mp3,m4a,aac,ogg,mp4'],
            'language' => ['required', 'string', 'in:en,st,en-ZA,st-LS,English,Sesotho'],
        ]);
        $key = config('services.gemini.key');
        $model = config('services.gemini.model');

        if (! $key || ! $model) {
            return response()->json([
                'message' => 'Speech transcription is not configured. Please type your grievance description.',
            ], 503);
        }

        $audio = $validated['audio'];
        $prompt = 'Transcribe the attached recording verbatim in '.$validated['language']
            .'. Return only the spoken words as plain text. Do not summarize, translate, or add commentary.';

        try {
            $response = Http::withHeaders(['x-goog-api-key' => $key])
                ->timeout(60)
                ->post("https://generativelanguage.googleapis.com/v1beta/models/{$model}:generateContent", [
                    'contents' => [[
                        'parts' => [
                            ['text' => $prompt],
                            ['inline_data' => [
                                'mime_type' => $audio->getMimeType() ?: 'audio/webm',
                                'data' => base64_encode($audio->get()),
                            ]],
                        ],
                    ]],
                ]);
        } catch (ConnectionException) {
            return response()->json([
                'message' => 'Speech transcription is temporarily unavailable. Please try again or type your description.',
            ], 502);
        }

        if (! $response->successful()) {
            return response()->json([
                'message' => 'Speech transcription failed. Please try again or type your description.',
            ], 502);
        }

        $transcript = trim((string) $response->json('candidates.0.content.parts.0.text'));

        if ($transcript === '') {
            return response()->json([
                'message' => 'No speech could be recognized. Please try again or type your description.',
            ], 422);
        }

        return response()->json(['transcript' => $transcript]);
    }
}
