<?php

namespace App\Http\Controllers;

use App\Models\CTQuizAttemptsModel;
use App\Http\Requests\StoreCTQuizAttemptsModelRequest;
use App\Http\Requests\UpdateCTQuizAttemptsModelRequest;
use Illuminate\Support\Facades\DB;

class CTQuizAttemptsModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return CTQuizAttemptsModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreCTQuizAttemptsModelRequest $request)
    {
        $data = CTQuizAttemptsModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("CT_quiz_attempts")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateCTQuizAttemptsModelRequest $request, $id)
    {
        DB::table("CT_quiz_attempts")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("CT_quiz_attempts")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
