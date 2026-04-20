<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('text_channels', function (Blueprint $table) {
            $table->id();
            $table->integer("course_id",false,true);
            $table->integer("unlock_lesson_id", false, true);
            $table->string("channel_name",255);
            $table->string("restrictions",255);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('text_channels');
    }
};
