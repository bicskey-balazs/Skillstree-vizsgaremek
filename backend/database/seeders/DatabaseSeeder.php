<?php

namespace Database\Seeders;

use App\Models\AchievementModel;
use App\Models\AchievementTypeModel;
use App\Models\CategoryModel;
use App\Models\CourseModel;
use App\Models\CourseResourceModel;
use App\Models\CTProgressionModel;
use App\Models\CTQuizAttemptsModel;
use App\Models\DirectChatModel;
use App\Models\EmojiModel;
use App\Models\FeedModel;
use App\Models\InputQuestionModel;
use App\Models\LessonModel;
use App\Models\LessonResourceModel;
use App\Models\MessageAttachmentModel;
use App\Models\MessageModel;
use App\Models\MultichoiceOptionsModel;
use App\Models\MultichoiceQuestionsModel;
use App\Models\PostModel;
use App\Models\QuizModel;
use App\Models\SubcourseModel;
use App\Models\SubscriptionModel;
use App\Models\TextChannelModel;
use App\Models\TransactionModel;
use App\Models\User;
use App\Models\UserCourseProfileModel;
use App\Models\UserModel;
use App\Models\VideoCourseElementModel;
use App\Models\VideoLessonModel;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        UserModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        UserModel::factory()->create([
            "profile_picture" => "default.png",
            "name" => "admin",
            "email" => "ad@m.in",
            "password" => "admin123",
            "isadmin" => true,
            "coursecreatenumber" => 5
        ]);
        UserModel::factory()->create([
            "profile_picture" => "default.png",
            "name" => "user",
            "email" => "us@e.r",
            "password" => "useruser",
            "isadmin" => true,
            "coursecreatenumber" => 5
        ]);

        CategoryModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        CourseModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        UserCourseProfileModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        
        AchievementTypeModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        AchievementModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        
        CourseResourceModel::factory($_ENV["FACTORY_ITEM_DB"])->create();

        SubcourseModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        LessonModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        LessonResourceModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        
        CTProgressionModel::factory($_ENV["FACTORY_ITEM_DB"])->create();

        QuizModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        CTQuizAttemptsModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        DirectChatModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        EmojiModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        FeedModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        InputQuestionModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        
        TextChannelModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        MessageModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        MessageAttachmentModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        
        MultichoiceOptionsModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        MultichoiceQuestionsModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        PostModel::factory($_ENV["FACTORY_ITEM_DB"])->create();

        
        SubscriptionModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        
        VideoLessonModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
        VideoCourseElementModel::factory($_ENV["FACTORY_ITEM_DB"])->create();

        TransactionModel::factory($_ENV["FACTORY_ITEM_DB"])->create();
    }
}
