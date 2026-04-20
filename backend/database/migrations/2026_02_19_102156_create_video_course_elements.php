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
        Schema::create('video_course_elements', function (Blueprint $table) {
            $table->id();
            $table->integer("user_course_profile_id",false,true);
            $table->integer("video_lesson_id",false,true);
            $table->time("resume_point");
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('video_course_elements');
    }
};
