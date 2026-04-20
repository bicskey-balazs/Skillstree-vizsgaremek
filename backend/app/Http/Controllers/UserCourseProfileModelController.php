<?php

namespace App\Http\Controllers;

use App\Models\UserCourseProfileModel;
use App\Http\Requests\StoreUserCourseProfileModelRequest;
use App\Http\Requests\UpdateUserCourseProfileModelRequest;
use Illuminate\Support\Facades\DB;

class UserCourseProfileModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return UserCourseProfileModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserCourseProfileModelRequest $request)
    {
        $data = UserCourseProfileModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("user_course_profiles")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserCourseProfileModelRequest $request,$id)
    {
        DB::table("user_course_profiles")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("user_course_profiles")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }

    public function DeleteByUserAndCourseID($user_id, $course_id){
        $Result = DB::table("user_course_profiles")->where("user_id", "=", $user_id)->where("course_id", "=", $course_id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
