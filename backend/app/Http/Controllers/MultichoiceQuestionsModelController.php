<?php

namespace App\Http\Controllers;

use App\Models\MultichoiceQuestionsModel;
use App\Http\Requests\StoreMultichoiceQuestionsModelRequest;
use App\Http\Requests\UpdateMultichoiceQuestionsModelRequest;
use Illuminate\Support\Facades\DB;

class MultichoiceQuestionsModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return MultichoiceQuestionsModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreMultichoiceQuestionsModelRequest $request)
    {
        $data = MultichoiceQuestionsModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("multichoice_questions")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateMultichoiceQuestionsModelRequest $request, $id)
    {
        DB::table("multichoice_questions")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("multichoice_questions")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
