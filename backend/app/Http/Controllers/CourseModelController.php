<?php

namespace App\Http\Controllers;

use App\Models\CourseModel;
use App\Http\Requests\StoreCourseModelRequest;
use App\Http\Requests\UpdateCourseModelRequest;
use App\Http\Resources\ExtendedCourseResource;
use App\Http\Resources\ExtendedUserResource;
use App\Models\TextChannelModel;
use App\Models\UserCourseProfileModel;
use App\Models\UserModel;
use Exception;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class CourseModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return ExtendedCourseResource::collection(CourseModel::with("owner","category")->get());
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCourseModelRequest $request)
    {
        // 1. Grab all the validated data (including the files) as an array
        $validatedData = $request->validated();

        // 2. Check for each file, upload it to S3, and overwrite the array value with the S3 path
        if ($request->hasFile('course_logo')) {
            $validatedData['course_logo'] = $request->file('course_logo')->store('course_images/logos', 's3');
        }
        
        if ($request->hasFile('banner_img')) {
            $validatedData['banner_img'] = $request->file('banner_img')->store('course_images/banners', 's3');
        }
        
        if ($request->hasFile('design_img')) {
            $validatedData['design_img'] = $request->file('design_img')->store('course_images/designs', 's3');
        }
        
        if ($request->hasFile('side_img')) {
            $validatedData['side_img'] = $request->file('side_img')->store('course_images/sides', 's3');
        }

        // 3. Create the course using the updated array (which now has S3 text paths instead of files)
        $data = CourseModel::create($validatedData);
        
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {

        // $Target = CourseModel::find($id);
        // if ($Target == null) {
        //     return response(["message" => "Target not found"],404);
        // }
        // $Target->owner_name = $Target->owner["name"];
        // $Target->owner_profile_picture = $Target->owner["profile_picture"];
        // $Target->course_category = $Target->category["name"];
        // $Target->owner = null;
        // $Target->category = null;
        // return $Target;
        // Fetch the course with the Category relationship loaded
        // This matches the "CourseModel::with('Category')" logic in your Search
        $Target = CourseModel::with("Category")->find($id);

        // Standard 404 check
        if ($Target == null) {
            return response(["message" => "Target not found"], 404);
        }

        // Returning the object directly includes all DB columns (like course_logo)
        // and the nested Category object, exactly like your Search function does.
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCourseModelRequest $request, $id)
    {
        DB::table("courses")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;

    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("courses")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }

    public function Search($name, $category){
        $AllCourses = CourseModel::with("Category")->get();
        $FilteredCourses = [];
        foreach($AllCourses as $course){
            $MeetsCriteria = true;
            if ($name != "*") {
                if (!str_contains(strtolower($course->course_name), strtolower($name))) {
                    $MeetsCriteria = false;
                }
            }
            if ($category != "*") {
                if (!str_contains(strtolower($course->category->name), strtolower($category))) {
                    $MeetsCriteria = false;
                }
            }
            if ($MeetsCriteria) {
                $FilteredCourses[] = $course;
            }
        }
        return $FilteredCourses;
    }

    public function CourseUsers($id){
        $AllUCP = UserCourseProfileModel::all();
        $TargetUCPs = [];
        foreach($AllUCP as $UCP){
            if ($UCP->course_id == $id) {
                $TargetUCPs[] = $UCP;
            }
        }
        $AllUsers = UserModel::with("UserCourseProfiles")->get();

        $UsersInCourse = [];
        foreach($TargetUCPs as $TUCP){
            foreach($AllUsers as $User){
                if ($User->id == $TUCP->user_id) {
                    $UsersInCourse[] = $User;
                }
            }
        }
        // foreach($TargetUCPs as $TUCP){
        //     foreach($AllUsers as $User){
        //         if ($User->id == $TUCP->user_id) {
        //             $UsersInCourse[] = $User->all();
        //         }
        //     }    
        // }
        return $UsersInCourse;
    }

    public function GetTextChannel($id){
        $Target = CourseModel::with("textchannel")->where("id", "=", $id)->get();
        try{
            $Target->findOrFail($id); // 404 check
        }catch(Exception $e){
            return response()->json(["message" => "No Such Course"],404);
        }
        return $Target[0]->textchannel;
    }

    public function GetSubCourses($id){
        $Target = CourseModel::with("subcourses")->where("id", "=", $id)->get();
        try{
            $Target->findOrFail($id); // 404 check
        }catch(Exception $e){
            return response()->json(["message" => "No Such Course"],404);
        }
        return $Target[0]->subcourses;
    }
}
