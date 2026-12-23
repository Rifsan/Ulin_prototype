<?php

use Illuminate\Support\Facades\Route;

Route::get('/{any?}', function () {
    return view('resiligov');
})->where('any', '^(?!api).*$');
