<p align="center"><a href="https://laravel.com" target="_blank"><img src="https://raw.githubusercontent.com/laravel/art/master/logo-lockup/5%20SVG/2%20CMYK/1%20Full%20Color/laravel-logolockup-cmyk-red.svg" width="400" alt="Laravel Logo"></a></p>

<p align="center">
<a href="https://github.com/laravel/framework/actions"><img src="https://github.com/laravel/framework/workflows/tests/badge.svg" alt="Build Status"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/dt/laravel/framework" alt="Total Downloads"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/v/laravel/framework" alt="Latest Stable Version"></a>
<a href="https://packagist.org/packages/laravel/framework"><img src="https://img.shields.io/packagist/l/laravel/framework" alt="License"></a>
</p>

## About Laravel

Laravel is a web application framework with expressive, elegant syntax. We believe development must be an enjoyable and creative experience to be truly fulfilling. Laravel takes the pain out of development by easing common tasks used in many web projects, such as:

- [Simple, fast routing engine](https://laravel.com/docs/routing).
- [Powerful dependency injection container](https://laravel.com/docs/container).
- Multiple back-ends for [session](https://laravel.com/docs/session) and [cache](https://laravel.com/docs/cache) storage.
- Expressive, intuitive [database ORM](https://laravel.com/docs/eloquent).
- Database agnostic [schema migrations](https://laravel.com/docs/migrations).
- [Robust background job processing](https://laravel.com/docs/queues).
- [Real-time event broadcasting](https://laravel.com/docs/broadcasting).

Laravel is accessible, powerful, and provides tools required for large, robust applications.

## Learning Laravel

Laravel has the most extensive and thorough [documentation](https://laravel.com/docs) and video tutorial library of all modern web application frameworks, making it a breeze to get started with the framework.

In addition, [Laracasts](https://laracasts.com) contains thousands of video tutorials on a range of topics including Laravel, modern PHP, unit testing, and JavaScript. Boost your skills by digging into our comprehensive video library.

You can also watch bite-sized lessons with real-world projects on [Laravel Learn](https://laravel.com/learn), where you will be guided through building a Laravel application from scratch while learning PHP fundamentals.

## Agentic Development

Laravel's predictable structure and conventions make it ideal for AI coding agents like Claude Code, Cursor, and GitHub Copilot. Install [Laravel Boost](https://laravel.com/docs/ai) to supercharge your AI workflow:

```bash
composer require laravel/boost --dev

php artisan boost:install
```

Boost provides your agent 15+ tools and skills that help agents build Laravel applications while following best practices.

## Contributing

Thank you for considering contributing to the Laravel framework! The contribution guide can be found in the [Laravel documentation](https://laravel.com/docs/contributions).

## Code of Conduct

In order to ensure that the Laravel community is welcoming to all, please review and abide by the [Code of Conduct](https://laravel.com/docs/contributions#code-of-conduct).

## Security Vulnerabilities

If you discover a security vulnerability within Laravel, please send an e-mail to Taylor Otwell via [taylor@laravel.com](mailto:taylor@laravel.com). All security vulnerabilities will be promptly addressed.

## License

The Laravel framework is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

## PADI-MIKRO dashboard

The home page is the PADI-MIKRO sign-in and registration screen. Petani accounts are created with Firebase Email/Password Authentication; accounts with the Firebase `admin: true` custom claim enter the separate admin dashboard. Admin registration is not public. To run it locally, configure the Firebase Web App values in `.env` using `.env.example` as a reference, then start Laravel and Vite:

```powershell
php artisan serve
```

In another terminal:

```powershell
npm run dev
```

In the Firebase Console, enable Email/Password under Authentication and create a Firestore document at `sensor_data/current`. The farmer dashboard reads `soil_moisture`, `temperature`, `air_humidity`, `status`, `mode`, and `pump_status`. The ESP32 contract stores `updated_at` as a UTC ISO-8601 string (for example, `2026-12-07T15:48:37Z`), and uses uppercase `AMAN`, `WASPADA`, or `KERING` status values and uppercase `OTOMATIS` or `MANUAL` mode values.

The admin dashboard requires a trusted Firebase custom claim (`admin: true`); assign it only through a trusted server or the Firebase Admin SDK. The role switch on the sign-in screen checks this claim, and the admin dashboard sends non-admin accounts back to the farmer dashboard. These browser redirects are for navigation only: configure Firestore Security Rules to enforce which users and devices may read or write `sensor_data/current` and `device_controls/current`. Never enable public write access.

The manual pump button is shown only when a user is signed in and the sensor document reports `mode: "Manual"`. It sets `pump_command: true` in `device_controls/current`. Firebase Web App configuration is visible to browsers by design; Firestore Rules, not a hidden web API key, must enforce access.
