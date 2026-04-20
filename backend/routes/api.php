<?php

use App\Http\Controllers\AchievementModelController;
use App\Http\Controllers\AchievementTypeModelController;
use App\Http\Controllers\CategoryModelController;
use App\Http\Controllers\CourseModelController;
use App\Http\Controllers\CourseResourceModelController;
use App\Http\Controllers\CTProgressionModelController;
use App\Http\Controllers\CTQuizAttemptsModelController;
use App\Http\Controllers\DirectChatModelController;
use App\Http\Controllers\EmojiModelController;
use App\Http\Controllers\FeedModelController;
use App\Http\Controllers\InputQuestionModelController;
use App\Http\Controllers\LessonModelController;
use App\Http\Controllers\LessonResourceModelController;
use App\Http\Controllers\MessageAttachmentModelController;
use App\Http\Controllers\MessageModelController;
use App\Http\Controllers\MultichoiceOptionsModelController;
use App\Http\Controllers\MultichoiceQuestionsModelController;
use App\Http\Controllers\PostModelController;
use App\Http\Controllers\QuizModelController;
use App\Http\Controllers\SubcourseModelController;
use App\Http\Controllers\SubscriptionModelController;
use App\Http\Controllers\TextChannelModelController;
use App\Http\Controllers\TransactionModelController;
use App\Http\Controllers\UserCourseProfileModelController;
use App\Http\Controllers\UserModelController;
use App\Http\Controllers\VideoCourseElementModelController;
use App\Http\Controllers\VideoLessonModelController;
use App\Http\Controllers\AuthController;
use App\Models\UserModel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\File;
use App\Http\Controllers\ImageUploadController;

use App\Http\Controllers\VideoUploadController;

Route::post('register', [AuthController::class, 'register']);
Route::post('login', [AuthController::class, 'login']);

Route::apiResource('courses', CourseModelController::class);
Route::apiResource('categories', CategoryModelController::class);

Route::get("courses/search/{name}/{category}", [CourseModelController::class, "Search"]);

Route::group(['middleware' => ['auth:sanctum']], function() {
    Route::apiResource('users', UserModelController::class);
    Route::apiResource('subscriptions', SubscriptionModelController::class);
    Route::apiResource('text_channels', TextChannelModelController::class);
    Route::apiResource('ct_progressions', CTProgressionModelController::class);
    Route::apiResource('achievements', AchievementModelController::class);
    Route::apiResource('achievement_types', AchievementTypeModelController::class);
    Route::apiResource('transactions', TransactionModelController::class);
    Route::apiResource('subcourses', SubcourseModelController::class);
    Route::apiResource('direct_chats', DirectChatModelController::class);
    Route::apiResource('messages', MessageModelController::class);
    Route::apiResource('message_attachments', MessageAttachmentModelController::class);
    Route::apiResource('emojis', EmojiModelController::class);
    Route::apiResource('feeds', FeedModelController::class);
    Route::apiResource('posts', PostModelController::class);
    Route::apiResource('lessons', LessonModelController::class);
    Route::apiResource('video_lessons', VideoLessonModelController::class);
    Route::apiResource('lesson_resources', LessonResourceModelController::class);
    Route::apiResource('course_resources', CourseResourceModelController::class);
    Route::apiResource('video_course_elements', VideoCourseElementModelController::class);
    Route::apiResource('quizes', QuizModelController::class);
    Route::apiResource('ct_quiz_attempts', CTQuizAttemptsModelController::class);
    Route::apiResource('multichoice_questions', MultichoiceQuestionsModelController::class);
    Route::apiResource('multichoice_options', MultichoiceOptionsModelController::class);
    Route::apiResource('input_questions', InputQuestionModelController::class);
    Route::apiResource('user_course_profiles', UserCourseProfileModelController::class);
    Route::post('logout', [AuthController::class, 'logout']);

    Route::post('users/{user}/pfp', [UserModelController::class, 'UploadPfp']);
    Route::get('users/{id}/courses', [UserModelController::class, "UserCourses"]);
    Route::get('courses/{id}/users', [CourseModelController::class, "CourseUsers"]);
    Route::get('users/{id}/in_courses', [UserModelController::class, "GetCoursesJoinedByUser"]);

    Route::get('text_channels/{id}/messages/{page}', [TextChannelModelController::class, "GetMessagesSortedByTime"]);
    Route::get('courses/{id}/text_channels', [CourseModelController::class, "GetTextChannel"]);
    Route::get('courses/{id}/subcourses', [CourseModelController::class, "GetSubCourses"]);
    Route::get('subcourses/{id}/lessons', [SubcourseModelController::class, "GetLessons"]);
    Route::get('messages/{id}/sender', [MessageModelController::class, "GetSender"]);
    Route::get('lessons/{id}/lesson_resources', [LessonModelController::class, "GetLessonResources"]);

    Route::delete('user_course_profiles/{user_id}/{course_id}', [UserCourseProfileModelController::class, "DeleteByUserAndCourseID"]);

    Route::post('/upload/generate-video-url', [VideoUploadController::class, 'generateUrl']);
    Route::post('/users/update-profile-picture', [UserModelController::class, 'updateProfilePicture']);
    Route::post('/upload/image-upload', [ImageUploadController::class, 'upload']);
    //Route::get('categories/{category}/products', [CategoryController::class, 'productsOfCategory']);
});

Route::get('/super-secret-logs-8899', function () {
    $path = storage_path('logs/laravel.log');
    
    if (!File::exists($path)) {
        return "Log file does not exist yet!";
    }
    
    // Returns the raw text of the log file
    return response()->file($path, [
        'Content-Type' => 'text/plain'
    ]);
});

Route::get('/aws-secret-logs-8899', function () {
    return response()->json([
        // 1. Is Laravel blinding us by caching the config?
        'is_config_cached' => app()->configurationIsCached() ? 'YES' : 'NO',
        
        // 2. What does Laravel THINK the region is?
        'laravel_env_region' => env('AWS_DEFAULT_REGION', 'NOT_FOUND'),
        
        // 3. What does the raw Linux server / PHP know about the region?
        'pure_php_region' => getenv('AWS_DEFAULT_REGION') ?: 'NOT_FOUND',
        
        // 4. Can the server see the Database password? (Testing if K8s secrets work at all)
        'can_see_db_password' => getenv('DB_PASSWORD') ? 'YES' : 'NO',
    ]);
});