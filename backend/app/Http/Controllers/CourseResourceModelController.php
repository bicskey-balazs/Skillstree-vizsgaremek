<?php

namespace App\Http\Controllers;

use App\Models\CourseResourceModel;
use App\Http\Requests\StoreCourseResourceModelRequest;
use App\Http\Requests\UpdateCourseResourceModelRequest;
use Illuminate\Support\Facades\DB;

class CourseResourceModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return CourseResourceModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCourseResourceModelRequest $request)
    {
        $data = CourseResourceModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("course_resources")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCourseResourceModelRequest $request, $id)
    {
        DB::table("course_resources")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("course_resources")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
