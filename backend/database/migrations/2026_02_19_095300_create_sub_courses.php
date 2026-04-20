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
        Schema::create('subcourses', function (Blueprint $table) {
            $table->id();
            $table->integer("unlock_lesson_id",false,true);
            $table->integer("index",false,true);
            $table->integer("course_id",false,true);
            $table->string("image_url",512);
            $table->string("name",255);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subcourses');
    }
};
