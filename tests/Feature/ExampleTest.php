<?php

namespace Tests\Feature;

use Tests\TestCase;

class ExampleTest extends TestCase
{
    public function test_the_authentication_screen_is_the_homepage(): void
    {
        $response = $this->get('/');

        $response->assertOk()
            ->assertViewIs('auth')
            ->assertSee('PADI-MIKRO')
            ->assertSee('Petani')
            ->assertSee('Admin')
            ->assertDontSee('Daftar di sini')
            ->assertDontSee('register-form');
    }

    public function test_farmer_and_admin_have_separate_dashboard_pages(): void
    {
        $this->get('/petani')
            ->assertOk()
            ->assertViewIs('dashboard')
            ->assertSee('Kelembapan tanah')
            ->assertSee('soil-value')
            ->assertSee('temperature-value')
            ->assertSee('air-humidity-value')
            ->assertSee('water-percent-value')
            ->assertSee('pump-value')
            ->assertSee('href="#sensors"', false)
            ->assertSee('href="#pump"', false)
            ->assertSee('data-dashboard-section="sensors"', false)
            ->assertSee('data-dashboard-section="pump"', false)
            ->assertSee('sensor-chart')
            ->assertSee('sensor-chart-refresh')
            ->assertSee('toast-dismiss')
            ->assertSee('danger-modal')
            ->assertSee('danger-modal-dismiss')
            ->assertSee('Riwayat');

        $this->get('/admin')
            ->assertOk()
            ->assertViewIs('admin-dashboard')
            ->assertSee('Dashboard')
            ->assertSee('Administrator')
            ->assertSee('Kelola pengaturan perangkat')
            ->assertSee('Tambah Petani')
            ->assertSee('Total Petani Terdaftar')
            ->assertSee('admin-farmer-count')
            ->assertSee('admin-farmer-dialog')
            ->assertSee('admin-farmer-name')
            ->assertSee('admin-farmer-email')
            ->assertSee('admin-farmer-password')
            ->assertSee('Daftar Petani')
            ->assertSee('admin-farmer-table-body')
            ->assertSee('admin-farmer-action-feedback')
            ->assertSee('admin-soil-value')
            ->assertSee('admin-temp-value')
            ->assertSee('admin-hum-value')
            ->assertSee('custom-success-modal')
            ->assertSee('custom-success-continue')
            ->assertSee('Oke, Mengerti');
    }

    public function test_legacy_dashboard_url_redirects_to_the_farmer_dashboard(): void
    {
        $this->get('/dashboard')
            ->assertRedirect('/petani');
    }
}
