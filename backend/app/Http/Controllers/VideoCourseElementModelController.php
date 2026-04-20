<?php

namespace App\Http\Controllers;

use App\Models\VideoCourseElementModel;
use App\Http\Requests\StoreVideoCourseElementModelRequest;
use App\Http\Requests\UpdateVideoCourseElementModelRequest;
use Illuminate\Support\Facades\DB;

class VideoCourseElementModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
       return VideoCourseElementModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreVideoCourseElementModelRequest $request)
    {
        $data = VideoCourseElementModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("video_course_elements")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateVideoCourseElementModelRequest $request, $id)
    {
        DB::table("video_course_elements")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("users")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
