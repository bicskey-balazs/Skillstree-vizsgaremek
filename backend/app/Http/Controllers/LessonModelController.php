<?php

namespace App\Http\Controllers;

use App\Models\LessonModel;
use App\Http\Requests\StoreLessonModelRequest;
use App\Http\Requests\UpdateLessonModelRequest;
use Exception;
use Illuminate\Support\Facades\DB;

class LessonModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */ 
    public function index()
    {
        return LessonModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreLessonModelRequest $request)
    {
        $CurrentMaxIndex = 0;
        $AllLessons = LessonModel::all();
        foreach($AllLessons as $Lesson){
            if ($Lesson->index > $CurrentMaxIndex) {
                $CurrentMaxIndex = $Lesson->index;
            }
        }
        $EditedRequest = $request->validated();
        $EditedRequest["index"] = $CurrentMaxIndex + 1;
        $data = LessonModel::create($EditedRequest);
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("lessons")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateLessonModelRequest $request, $id)
    {
        DB::table("lessons")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("lessons")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }

    public function GetLessonResources($id){
        $Target = LessonModel::with("lessonresources")->where("id", "=", $id)->get();
        try{
            $Target->findOrFail($id);
        }catch(Exception){
            return response()->json(["message" => "No Such Lesson"], 404);
        }
        return $Target[0];
    }
}
