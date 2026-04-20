<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    // key names use the laravel naming convention (field_foreign)
    public function up(): void
    {
        Schema::table("courses", function (Blueprint $table) {
            $table->foreign("owner_id")->references("id")->on("users")->onDelete("cascade");
            $table->foreign("category_id")->references("id")->on("categories")->onDelete("cascade");
        });

        Schema::table("user_course_profiles", function (Blueprint $table) {
            $table->foreign("user_id")->references("id")->on("users")->onDelete("cascade");
            $table->foreign("course_id")->references("id")->on("courses")->onDelete("cascade");
        });

        Schema::table("subscriptions", function (Blueprint $table) {
            $table->foreign("user_id")->references("id")->on("users")->onDelete("cascade");
            $table->foreign("course_id")->references("id")->on("courses")->onDelete("cascade");
        });

        Schema::table("transactions", function (Blueprint $table) {
            $table->foreign("user_id")->references("id")->on("users")->onDelete("cascade");
        });

        Schema::table("subcourses", function (Blueprint $table) {
            $table->foreign("course_id")->references("id")->on("courses")->onDelete("cascade");
            // $table->foreign("unlock_lesson_id")->references("id")->on("lessons");
        });

        Schema::table("lessons", function (Blueprint $table) {
            $table->foreign("subcourse_id")->references("id")->on("subcourses")->onDelete("cascade");
        });

        Schema::table("video_lessons", function (Blueprint $table) {
            $table->foreign("lesson_id")->references("id")->on("lessons")->onDelete("cascade");
        });

        Schema::table("text_channels", function (Blueprint $table) {
            $table->foreign("unlock_lesson_id")->references("id")->on("lessons")->onDelete("cascade");
        });

        Schema::table("lesson_resources", function (Blueprint $table) {
            $table->foreign("lesson_id")->references("id")->on("lessons")->onDelete("cascade");
        });

        Schema::table("course_resources", function (Blueprint $table) {
            $table->foreign("course_id")->references("id")->on("courses")->onDelete("cascade");
        });

        Schema::table("emojis", function (Blueprint $table) {
            $table->foreign("course_id")->references("id")->on("courses")->onDelete("cascade");
        });

        Schema::table("direct_chats", function (Blueprint $table) {
            $table->foreign("sender_id")->references("id")->on("users")->onDelete("cascade");
            $table->foreign("receiver")->references("id")->on("users")->onDelete("cascade");
        });

        Schema::table("messages", function (Blueprint $table) {
            $table->foreign("sender_id")->references("id")->on("users")->onDelete("cascade");
            $table->foreign("direct_chat_id")->references("id")->on("direct_chats")->onDelete("cascade");
            $table->foreign("text_channel_id")->references("id")->on("text_channels")->onDelete("cascade");
        });

        Schema::table("message_attachments", function (Blueprint $table) {
            $table->foreign("message_id")->references("id")->on("messages")->onDelete("cascade");
        });

        Schema::table("text_channels", function (Blueprint $table) {
            $table->foreign("course_id")->references("id")->on("courses")->onDelete("cascade");
        });

        Schema::table("feeds", function (Blueprint $table) {
            $table->foreign("course_id")->references("id")->on("courses")->onDelete("cascade");
            $table->foreign("unlock_lesson_id")->references("id")->on("lessons")->onDelete("cascade");
        });

        Schema::table("posts", function (Blueprint $table) {
            $table->foreign("feed_id")->references("id")->on("feeds")->onDelete("cascade");
            $table->foreign("sender_id")->references("id")->on("user_course_profiles")->onDelete("cascade");
        });

        Schema::table("ct_progressions", function (Blueprint $table) {
            $table->foreign("user_course_profile_id")->references("id")->on("user_course_profiles")->onDelete("cascade");
            $table->foreign("lesson_id")->references("id")->on("lessons")->onDelete("cascade");
        });

        Schema::table("video_course_elements", function (Blueprint $table) {
            $table->foreign("user_course_profile_id")->references("id")->on("user_course_profiles")->onDelete("cascade");
            $table->foreign("video_lesson_id")->references("id")->on("video_lessons")->onDelete("cascade");
        });

        Schema::table("achievements", function (Blueprint $table) {
            $table->foreign("user_course_profile_id")->references("id")->on("user_course_profiles")->onDelete("cascade");
            $table->foreign("achievement_type_id")->references("id")->on("achievement_types")->onDelete("cascade");
        });

        Schema::table("quizes", function (Blueprint $table) {
            $table->foreign("lesson_id")->references("id")->on("lessons")->onDelete("cascade");
        });

        Schema::table("ct_quiz_attempts", function (Blueprint $table) {
            $table->foreign("quiz_id")->references("id")->on("quizes")->onDelete("cascade");
            $table->foreign("user_course_profile_id")->references("id")->on("user_course_profiles")->onDelete("cascade");
        });

        Schema::table("multichoice_questions", function (Blueprint $table) {
            $table->foreign("quiz_id")->references("id")->on("quizes")->onDelete("cascade");
        });

        Schema::table("multichoice_options", function (Blueprint $table) {
            $table->foreign("multichoice_question_id")->references("id")->on("quizes")->onDelete("cascade");
        });

        Schema::table("input_questions", function (Blueprint $table) {
            $table->foreign("quiz_id")->references("id")->on("quizes")->onDelete("cascade");
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table("courses", function (Blueprint $table) {
            $table->dropForeign("courses_owner_id_foreign");
            $table->dropForeign("courses_category_id_foreign");
        });

        Schema::table("user_course_profiles", function (Blueprint $table) {
            $table->dropForeign("user_course_profiles_user_id_foreign");
            $table->dropForeign("user_course_profiles_course_id_foreign");
        });

        Schema::table("subscriptions", function (Blueprint $table) {
            $table->dropForeign("subscriptions_user_id_foreign");
            $table->dropForeign("subscriptions_course_id_foreign");
        });

        Schema::table("transactions", function (Blueprint $table) {
            $table->dropForeign("transactions_user_id_foreign");
        });

        Schema::table("subcourses", function (Blueprint $table) {
            $table->dropForeign("subcourses_course_id_foreign");
            $table->dropForeign("subcourses_unlock_lesson_id_foreign");
        });

        Schema::table("lessons", function (Blueprint $table) {
            $table->dropForeign("lessons_subcourse_id_foreign");
        });

        Schema::table("video_lessons", function (Blueprint $table) {
            $table->dropForeign("video_lessons_lesson_id_foreign");
        });

        Schema::table("text_channels", function (Blueprint $table) {
            $table->dropForeign("text_channels_unlock_lesson_id_foreign");
        });

        Schema::table("lesson_resources", function (Blueprint $table) {
            $table->dropForeign("lesson_resources_lesson_id_foreign");
        });

        Schema::table("course_resources", function (Blueprint $table) {
            $table->dropForeign("course_resources_course_id_foreign");
        });

        Schema::table("emojis", function (Blueprint $table) {
            $table->dropForeign("emojis_course_id_foreign");
        });

        Schema::table("direct_chats", function (Blueprint $table) {
            $table->dropForeign("direct_chats_sender_id_foreign");
            $table->dropForeign("direct_chats_receiver_foreign");
        });

        Schema::table("messages", function (Blueprint $table) {
            $table->dropForeign("messages_sender_id_foreign");
            $table->dropForeign("messages_direct_chat_id_foreign");
            $table->dropForeign("messages_text_channel_id_foreign");
        });

        Schema::table("message_attachments", function (Blueprint $table) {
            $table->dropForeign("message_attachments_message_id_foreign");
        });

        Schema::table("text_channels", function (Blueprint $table) {
            $table->dropForeign("text_channels_course_id_foreign");
        });

        Schema::table("feeds", function (Blueprint $table) {
            $table->dropForeign("feeds_course_id_foreign");
            $table->dropForeign("feeds_unlock_lesson_id_foreign");
        });

        Schema::table("posts", function (Blueprint $table) {
            $table->dropForeign("posts_feed_id_foreign");
            $table->dropForeign("posts_sender_id_foreign");
        });

        Schema::table("ct_progressions", function (Blueprint $table) {
            $table->dropForeign("ct_progressions_user_course_profile_id_foreign");
            $table->dropForeign("ct_progressions_lesson_id_foreign");
        });

        Schema::table("video_course_elements", function (Blueprint $table) {
            $table->dropForeign("video_course_elements_user_course_profile_id_foreign");
            $table->dropForeign("video_course_elements_video_lesson_id_foreign");
        });

        Schema::table("achievements", function (Blueprint $table) {
            $table->dropForeign("achievements_user_course_profile_id_foreign");
            $table->dropForeign("achievements_achievement_type_id_foreign");
        });

        Schema::table("quizes", function (Blueprint $table) {
            $table->dropForeign("quizes_lesson_id_foreign");
        });

        Schema::table("ct_quiz_attempts", function (Blueprint $table) {
            $table->dropForeign("ct_quiz_attempts_quiz_id_foreign");
            $table->dropForeign("ct_quiz_attempts_user_course_profile_id_foreign");
        });

        Schema::table("multichoice_questions", function (Blueprint $table) {
            $table->dropForeign("multichoice_questions_quiz_id_foreign");
        });

        Schema::table("multichoice_options", function (Blueprint $table) {
            $table->dropForeign("multichoice_options_multichoice_question_id_foreign");
        });

        Schema::table("input_questions", function (Blueprint $table) {
            $table->dropForeign("input_questions_quiz_id_foreign");
        });
    }
};
