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
        Schema::create('subscriptions', function (Blueprint $table) {
            $table->id();
            $table->integer("transaction_id",false,true);
            $table->integer("user_id",false,true);
            $table->integer("duration",false,true);
            $table->dateTime("created_date"); // remove this if the laravel timestamp is a good format
            $table->dateTime("expiry_date");
            $table->string("type",255);
            $table->integer("course_id",false,true);
            $table->integer("available_course_to_create_number",false,true);

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('subscriptions');
    }
};
