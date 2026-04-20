<?php

namespace App\Http\Controllers;

use App\Models\LessonResourceModel;
use App\Http\Requests\StoreLessonResourceModelRequest;
use App\Http\Requests\UpdateLessonResourceModelRequest;
use App\Models\LessonModel;
use Exception;
use Illuminate\Support\Facades\DB;

class LessonResourceModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return LessonResourceModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreLessonResourceModelRequest $request)
    {
        $data = LessonResourceModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("lesson_resources")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateLessonResourceModelRequest $request, $id)
    {
        DB::table("lesson_resources")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("lesson_resources")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
