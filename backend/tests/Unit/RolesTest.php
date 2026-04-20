<?php

use App\Models\UserModel;
use Tests\TestCase;

uses(TestCase::class);

it('correctly identifies an admin user', function () {
    $adminUser = UserModel::factory()->make([
        'isadmin' => true,
    ]);

    expect($adminUser->isadmin)->toBeTrue();
    
});

it('correctly identifies a regular user', function () {
    $regularUser = UserModel::factory()->make([
        'isadmin' => false,
    ]);

    expect($regularUser->isadmin)->toBeFalse();
});
