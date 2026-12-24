<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    'nine_router' => [
        'base_url' => env('NINEROUTER_BASE_URL', 'http://127.0.0.1:20128/v1'),
        'api_key' => env('NINEROUTER_API_KEY'),
        'model' => env('NINEROUTER_MODEL', 'tier-mid'),
        'timeout' => (int) env('NINEROUTER_TIMEOUT', 25),
    ],

    'ollama' => [
        'enabled' => filter_var(env('OLLAMA_ENABLED', false), FILTER_VALIDATE_BOOLEAN),
        'base_url' => env('OLLAMA_BASE_URL', 'http://127.0.0.1:11434/v1'),
        'model' => env('OLLAMA_MODEL', 'qwen3:4b-instruct'),
        'timeout' => (int) env('OLLAMA_TIMEOUT', 25),
    ],

    'tts' => [
        'local_url' => env('TTS_LOCAL_URL', 'http://127.0.0.1:8020/v1/tts'),
        'default_preset' => env('TTS_DEFAULT_PRESET', 'ono_anna'),
        'python_bin' => env('TTS_PYTHON_BIN', 'python'),
        'timeout' => (int) env('TTS_TIMEOUT', 20),
        'cache_enabled' => filter_var(env('TTS_CACHE_ENABLED', true), FILTER_VALIDATE_BOOLEAN),
    ],

];
