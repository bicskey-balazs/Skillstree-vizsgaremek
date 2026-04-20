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
        Schema::create('courses', function (Blueprint $table) {
            $table->id();
            $table->string("course_name", 255);
            $table->timestamps();
            $table->integer("category_id",false,true);
            $table->integer("owner_id",false,true);
            $table->integer("max_level",false,true);
            $table->integer("membercount",false,true);
            $table->double("price");
            $table->string("primary_color",7);
            $table->string("secondary_color",7);
            $table->string("description",1024);
            $table->string("preview_video_url",512);
            $table->string("course_logo",255);
            $table->string("banner_img",255);
            $table->string("design_img",255);
            $table->string("side_img",255);
            $table->string("pay_interval",255);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('courses');
    }
};
