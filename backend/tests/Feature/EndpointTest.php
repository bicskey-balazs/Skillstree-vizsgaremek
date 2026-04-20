<!-- 15 db végpont teszt -->

<?php

use App\Models\User;
use App\Models\UserModel;
use Illuminate\Foundation\Testing\RefreshDatabase;

uses(RefreshDatabase::class);

beforeEach(function () {
    $this->user = UserModel::factory()->create([
        'name' => 'igjwpo2',
        'email' => 'f@d.jjjhhhh',
        'password' => bcrypt('NagyonTitkos'),
        'profile_picture' => 'asd',
        'isadmin' => true,
        'coursecreatenumber' => 0
    ]);

    \Laravel\Sanctum\Sanctum::actingAs(
        $this->user,
        ['*'] // Grants all token abilities
    );
});

// --- 1. Users Endpoint ---
it('can fetch the users list', function () {
    $response = $this->getJson('/api/users');
    
    $response->assertStatus(200);
});

// --- 2. Categories Endpoint ---
it('can fetch the categories list', function () {
    $response = $this->getJson('/api/categories');
    
    $response->assertStatus(200);
});

// --- 3. Subscriptions Endpoint ---
it('can fetch the subscriptions list', function () {
    $response = $this->getJson('/api/subscriptions');
    
    $response->assertStatus(200);
});

// --- 4. Text Channels Endpoint ---
it('can fetch the text channels list', function () {
    $response = $this->getJson('/api/text_channels');
    
    $response->assertStatus(200);
});

// --- 5. CT Progressions Endpoint ---
it('can fetch the ct progressions list', function () {
    $response = $this->getJson('/api/ct_progressions');
    
    $response->assertStatus(200);
});

// --- 6. Achievements Endpoint ---
it('can fetch the achievements list', function () {
    $response = $this->getJson('/api/achievements');
    
    $response->assertStatus(200);
});

// --- 7. Achievement Types Endpoint ---
it('can fetch the achievement types list', function () {
    $response = $this->getJson('/api/achievement_types');
    
    $response->assertStatus(200);
});

// --- 8. Transactions Endpoint ---
it('can fetch the transactions list', function () {
    $response = $this->getJson('/api/transactions');
    
    $response->assertStatus(200);
});

// --- 9. Subcourses Endpoint ---
it('can fetch the subcourses list', function () {
    $response = $this->getJson('/api/subcourses');
    
    $response->assertStatus(200);
});

// --- 10. Direct Chats Endpoint ---
it('can fetch the direct chats list', function () {
    $response = $this->getJson('/api/direct_chats');
    
    $response->assertStatus(200);
});

// --- 11. Messages Endpoint ---
it('can fetch the messages list', function () {
    $response = $this->getJson('/api/messages');
    
    $response->assertStatus(200);
});

// --- 12. Message Attachments Endpoint ---
it('can fetch the message attachments list', function () {
    $response = $this->getJson('/api/message_attachments');
    
    $response->assertStatus(200);
});

// --- 13. Emojis Endpoint ---
it('can fetch the emojis list', function () {
    $response = $this->getJson('/api/emojis');
    
    $response->assertStatus(200);
});

// --- 14. Feeds Endpoint ---
it('can fetch the feeds list', function () {
    $response = $this->getJson('/api/feeds');
    
    $response->assertStatus(200);
});

// --- 15. Posts Endpoint ---
it('can fetch the posts list', function () {
    $response = $this->getJson('/api/posts');
    
    $response->assertStatus(200);
});