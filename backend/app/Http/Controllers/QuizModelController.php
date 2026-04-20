<?php

namespace App\Http\Controllers;

use App\Models\QuizModel;
use App\Http\Requests\StoreQuizModelRequest;
use App\Http\Requests\UpdateQuizModelRequest;
use Illuminate\Support\Facades\DB;

class QuizModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return QuizModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreQuizModelRequest $request)
    {
        $data = QuizModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("quizes")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateQuizModelRequest $request, $id)
    {
        DB::table("quizes")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("quizes")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
