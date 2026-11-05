<?php

use Illuminate\Support\Facades\Route;

Route::view('/', 'welcome')->name('home');

Route::view('/login', 'auth')->name('login');

Route::view('/petani', 'dashboard')->name('farmer.dashboard');

Route::view('/admin', 'admin-dashboard')->name('admin.dashboard');

Route::redirect('/dashboard', '/petani')->name('dashboard');
