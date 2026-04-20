<?php

use App\Models\UserModel;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

it('can register a new user', function () {
    $response = $this->postJson('/api/register', [
        'name' => 'Test User',
        'email' => 'test@example.com',
        'password' => 'NagyonTitkos123',
        'isadmin' => false,
        'coursecreatenumber' => 1,
    ]);

    $response->assertStatus(200);

    $this->assertDatabaseHas('users', [
        'email' => 'test@example.com',
        'name' => 'Test User',
    ]);
});

it('can login with correct credentials', function () {
    $user = UserModel::factory()->create([
        'email' => 'f@d.jjjhhhh',
        'password' => 'NagyonTitkos',
        'isadmin' => false,
        'coursecreatenumber' => 1,
    ]);

    dump('Password in DB is: ' . $user->password);

    $response = $this->postJson('/api/login', [
        'email' => 'f@d.jjjhhhh',
        'password' => 'NagyonTitkos',
    ]);

    $response->dump();

    $response->assertStatus(200);
});


it('cannot login with an incorrect password', function () {
    $user = UserModel::factory()->create([
        'email' => 'f@d.jjjhhhh',
        'password' => bcrypt('NagyonTitkos'),
    ]);

    $response = $this->postJson('/api/login', [
        'email' => 'f@d.jjjhhhh',
        'password' => 'WrongPasswordOops',
    ]);

    $response->assertStatus(401); 
});