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
        Schema::create('ct_quiz_attempts', function (Blueprint $table) {
            $table->id();
            $table->string("correct_answer",4);
            $table->integer("quiz_id",false,true);
            $table->integer("user_course_profile_id",false,true);
            $table->string("explanation",512);
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('ct_quiz_attempts');
    }
};
