<?php

namespace App\Http\Controllers;

use App\Models\InputQuestionModel;
use App\Http\Requests\StoreInputQuestionModelRequest;
use App\Http\Requests\UpdateInputQuestionModelRequest;
use Illuminate\Support\Facades\DB;

class InputQuestionModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return InputQuestionModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreInputQuestionModelRequest $request)
    {
        $data = InputQuestionModel::create($request->validate());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("input_questions")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateInputQuestionModelRequest $request, $id)
    {
        DB::table("input_questions")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("input_questions")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
