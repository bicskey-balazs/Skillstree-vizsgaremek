<?php

namespace App\Providers;

use App\Http\Controllers\UserModelController;
use App\Http\Requests\StoreAchievementModelRequest;
use App\Http\Requests\UpdateAchievementModelRequest;
use App\Models\UserModel;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\ServiceProvider;


class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void{}

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Route::model("users",UserModel::class);
    }
}
