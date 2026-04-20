CREATE TABLE "users" (
  "id" integer PRIMARY KEY,
  "profile_picture" varchar,
  "password" varchar,
  "email" varchar,
  "name" varchar,
  "updated_at" timestamp,
  "created_at" timestamp,
  "isadmin" bool,
  "coursecreatenumber" integer
);

CREATE TABLE "courses" (
  "id" integer PRIMARY KEY,
  "category_id" integer,
  "owner_id" integer,
  "course_name" varchar,
  "created_at" datetime,
  "updated_at" datetime,
  "primary_color" varchar,
  "secondary_color" varchar,
  "description" varchar,
  "preview_video_url" varchar,
  "course_logo" varchar,
  "banner_img" varchar,
  "max_level" integer,
  "design_img" varchar,
  "side_img" varchar,
  "price" double,
  "pay_interval" varchar,
  "membercount" integer
);

CREATE TABLE "categories" (
  "id" integer PRIMARY KEY,
  "name" varchar
);

CREATE TABLE "subscriptions" (
  "id" integer PRIMARY KEY,
  "transaction_id" integer,
  "user_id" integer,
  "duration" integer,
  "created_date" date,
  "expiry_date" date,
  "type" varchar,
  "course_id" integer,
  "available_course_to_create_number" integer
);

CREATE TABLE "text_channels" (
  "id" integer PRIMARY KEY,
  "course_id" integer,
  "unlock_lesson_id" integer,
  "channel_name" varchar,
  "restrictions" varchar,
  "write_permission" varchar
);

CREATE TABLE "ct_progressions" (
  "id" integer PRIMARY KEY,
  "user_course_profile_id" integer,
  "lesson_id" integer,
  "isfinished" bool
);

CREATE TABLE "achievements" (
  "id" integer PRIMARY KEY,
  "user_course_profile_id" integer,
  "achievement_type_id" integer,
  "name_color" varchar,
  "name_icon_url" varchar
);

CREATE TABLE "achievement_types" (
  "id" integer PRIMARY KEY,
  "type" varchar,
  "value" integer
);

CREATE TABLE "transactions" (
  "id" integer PRIMARY KEY,
  "user_id" integer,
  "amount" decimal(10,2),
  "currency" varchar,
  "status" varchar,
  "created_at" timestamp
);

CREATE TABLE "subcourses" (
  "id" integer PRIMARY KEY,
  "unlock_lesson_id" integer,
  "index" integer,
  "course_id" integer,
  "image_url" varchar,
  "name" varchar
);

CREATE TABLE "direct_chats" (
  "id" integer PRIMARY KEY,
  "sender_id" integer,
  "reciever" integer
);

CREATE TABLE "messages" (
  "id" integer PRIMARY KEY,
  "textcontent" varchar,
  "sender_id" integer,
  "direct_chat_id" integer,
  "text_channel_id" integer
);

CREATE TABLE "message_attachments" (
  "id" integer PRIMARY KEY,
  "message_id" integer,
  "type" varchar,
  "url" varchar
);

CREATE TABLE "emojis" (
  "id" integer PRIMARY KEY,
  "course_id" integer,
  "url" varchar
);

CREATE TABLE "feeds" (
  "id" integer PRIMARY KEY,
  "course_id" integer,
  "unlock_lesson_id" integer,
  "name" varchar,
  "write_permission" varchar
);

CREATE TABLE "posts" (
  "id" integer PRIMARY KEY,
  "sender_id" integer,
  "feed_id" integer,
  "text_content" varchar,
  "content_type" varchar,
  "content_url" varchar
);

CREATE TABLE "lessons" (
  "id" integer PRIMARY KEY,
  "index" integer,
  "subcourse_id" integer,
  "name" varchar,
  "description" varchar,
  "xp" integer
);

CREATE TABLE "video_lessons" (
  "id" integer PRIMARY KEY,
  "lesson_id" integer,
  "video_url" varchar
);

CREATE TABLE "lesson_resources" (
  "id" integer PRIMARY KEY,
  "lesson_id" integer,
  "format_type" varchar,
  "resource_url" varchar
);

CREATE TABLE "course_resources" (
  "id" integer PRIMARY KEY,
  "course_id" integer,
  "format_type" varchar,
  "resource_url" varchar
);

CREATE TABLE "video_course_elements" (
  "id" integer PRIMARY KEY,
  "user_course_profile_id" integer,
  "video_lesson_id" integer,
  "resume_point" time
);

CREATE TABLE "quizes" (
  "id" integer PRIMARY KEY,
  "lesson_id" integer,
  "name" varchar,
  "pass_score" integer
);

CREATE TABLE "ct_quiz_attempts" (
  "id" integer PRIMARY KEY,
  "quiz_id" integer,
  "user_course_profile_id" integer,
  "max_questions" integer,
  "correct_questions" integer
);

CREATE TABLE "multichoice_questions" (
  "id" integer PRIMARY KEY,
  "question" varchar,
  "correct_answer" varchar,
  "quiz_id" integer,
  "explanation" varchar
);

CREATE TABLE "multichoice_options" (
  "id" integer PRIMARY KEY,
  "multichoice_question_id" integer,
  "option_string" varchar
);

CREATE TABLE "input_questions" (
  "id" integer PRIMARY KEY,
  "question" varchar,
  "quiz_id" integer,
  "correct_answer" varchar,
  "explanation" varchar
);

CREATE TABLE "user_course_profiles" (
  "id" integer PRIMARY KEY,
  "user_id" integer,
  "course_id" integer,
  "nickname" varchar,
  "created_at" timestamp
);

CREATE UNIQUE INDEX ON "users" ("email");

CREATE INDEX ON "users" ("username");

CREATE INDEX ON "courses" ("owner_id");

CREATE UNIQUE INDEX ON "ct_progressions" ("user_course_profile_id", "lesson_id");

CREATE UNIQUE INDEX ON "direct_chat" ("sender_id", "reciever");

CREATE INDEX ON "messages" ("direct_chat_id");

CREATE INDEX ON "messages" ("text_channel_id");

CREATE INDEX ON "posts" ("feed_id");

CREATE UNIQUE INDEX ON "user_course_profiles" ("user_id", "course_id");

ALTER TABLE "courses" ADD FOREIGN KEY ("owner_id") REFERENCES "users" ("id");

ALTER TABLE "user_course_profiles" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id");

ALTER TABLE "user_course_profiles" ADD FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "courses" ADD FOREIGN KEY ("category_id") REFERENCES "categories" ("id");

ALTER TABLE "subscriptions" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id");

ALTER TABLE "subscriptions" ADD FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "transactions" ADD FOREIGN KEY ("id") REFERENCES "subscriptions" ("transaction_id");

ALTER TABLE "transactions" ADD FOREIGN KEY ("user_id") REFERENCES "users" ("id");

ALTER TABLE "subcourses" ADD FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

-- ALTER TABLE "subcourses" ADD FOREIGN KEY ("unlock_lesson_id") REFERENCES "lessons" ("id");

ALTER TABLE "lessons" ADD FOREIGN KEY ("subcourse_id") REFERENCES "subcourses" ("id");

ALTER TABLE "text_channels" ADD FOREIGN KEY ("unlock_lesson_id") REFERENCES "lessons" ("id");

ALTER TABLE "lesson_resources" ADD FOREIGN KEY ("lesson_id") REFERENCES "lessons" ("id");

ALTER TABLE "course_resources" ADD FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "lessons" ADD FOREIGN KEY ("id") REFERENCES "video_lessons" ("lesson_id");

ALTER TABLE "emojis" ADD FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "direct_chat" ADD FOREIGN KEY ("sender_id") REFERENCES "users" ("id");

ALTER TABLE "direct_chat" ADD FOREIGN KEY ("reciever") REFERENCES "users" ("id");

ALTER TABLE "messages" ADD FOREIGN KEY ("sender_id") REFERENCES "users" ("id");

ALTER TABLE "messages" ADD FOREIGN KEY ("direct_chat_id") REFERENCES "direct_chat" ("id");

ALTER TABLE "messages" ADD FOREIGN KEY ("text_channel_id") REFERENCES "text_channels" ("id");

ALTER TABLE "message_attachments" ADD FOREIGN KEY ("message_id") REFERENCES "messages" ("id");

ALTER TABLE "text_channels" ADD FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "feeds" ADD FOREIGN KEY ("course_id") REFERENCES "courses" ("id");

ALTER TABLE "feeds" ADD FOREIGN KEY ("unlock_lesson_id") REFERENCES "lessons" ("id");

ALTER TABLE "posts" ADD FOREIGN KEY ("feed_id") REFERENCES "feeds" ("id");

ALTER TABLE "posts" ADD FOREIGN KEY ("sender_id") REFERENCES "user_course_profiles" ("id");

ALTER TABLE "ct_progressions" ADD FOREIGN KEY ("user_course_profile_id") REFERENCES "user_course_profiles" ("id");

ALTER TABLE "ct_progressions" ADD FOREIGN KEY ("lesson_id") REFERENCES "lessons" ("id");

ALTER TABLE "video_course_elements" ADD FOREIGN KEY ("user_course_profile_id") REFERENCES "user_course_profiles" ("id");

ALTER TABLE "video_course_elements" ADD FOREIGN KEY ("video_lesson_id") REFERENCES "video_lessons" ("id");

ALTER TABLE "achievements" ADD FOREIGN KEY ("user_course_profile_id") REFERENCES "user_course_profiles" ("id");

ALTER TABLE "achievements" ADD FOREIGN KEY ("achievement_type_id") REFERENCES "achievement_types" ("id");

ALTER TABLE "quizes" ADD FOREIGN KEY ("lesson_id") REFERENCES "lessons" ("id");

ALTER TABLE "ct_quiz_attempts" ADD FOREIGN KEY ("quiz_id") REFERENCES "quizes" ("id");

ALTER TABLE "ct_quiz_attempts" ADD FOREIGN KEY ("user_course_profile_id") REFERENCES "user_course_profiles" ("id");

ALTER TABLE "multichoice_questions" ADD FOREIGN KEY ("quiz_id") REFERENCES "quizes" ("id");

ALTER TABLE "multichoice_options" ADD FOREIGN KEY ("multichoice_question_id") REFERENCES "multichoice_questions" ("id");

ALTER TABLE "input_questions" ADD FOREIGN KEY ("quiz_id") REFERENCES "quizes" ("id");
