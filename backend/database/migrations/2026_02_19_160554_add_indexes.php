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
        Schema::table("users", function (Blueprint $table) {
            $table->unique("email","users_email_uindex");
            $table->index("name","users_name_index");
        });

        Schema::table("courses", function (Blueprint $table) {
            $table->index("owner_id","courses_owner_id_index");
        });

        Schema::table("ct_progressions", function (Blueprint $table) {
            $table->unique(["user_course_profile_id","lesson_id"],"ct_progressions_user_course_profile_id_uindex");
        });

        Schema::table("direct_chats", function (Blueprint $table) {
            $table->unique(["sender_id","receiver"],"direct_chats_sender_id_uindex");
        });

        Schema::table("messages", function (Blueprint $table) {
            $table->index("direct_chat_id","messages_direct_chat_id_index");
            $table->index("text_channel_id","messages_text_channel_id_index");
        });

        Schema::table("posts", function (Blueprint $table) {
            $table->index("feed_id","posts_feed_id_index");
        });

        Schema::table("user_course_profiles", function (Blueprint $table) {
            $table->unique(["user_id","course_id"],"user_course_profiles_user_id_uindex");
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table("users", function (Blueprint $table) {
            $table->dropUnique("users_email_uindex");
            $table->dropIndex("users_name_index");
        });

        Schema::table("courses", function (Blueprint $table) {
            $table->dropIndex("courses_owner_id_index");
        });

        Schema::table("ct_progressions", function (Blueprint $table) {
            $table->dropUnique("ct_progressions_user_course_profile_id_uindex");
            $table->dropUnique("ct_progressions_lesson_id_uindex");

        });

        Schema::table("direct_chats", function (Blueprint $table) {
            $table->dropUnique("direct_chats_sender_id_uindex");
            $table->dropUnique("direct_chats_receiver_uindex");
        });

        Schema::table("messages", function (Blueprint $table) {
            $table->dropIndex("messages_direct_chat_id_index");
            $table->dropIndex("messages_text_channel_id_index");
        });

        Schema::table("posts", function (Blueprint $table) {
            $table->dropIndex("posts_feed_id_index");
        });

        Schema::table("user_course_profiles", function (Blueprint $table) {
            $table->dropUnique("user_course_profiles_user_id_uindex");
            $table->dropUnique("user_course_profiles_course_id_uindex");
        });
    }
};
