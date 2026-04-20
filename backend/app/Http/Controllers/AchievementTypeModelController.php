<?php

namespace App\Http\Controllers;

use App\Models\AchievementTypeModel;
use App\Http\Requests\StoreAchievementTypeModelRequest;
use App\Http\Requests\UpdateAchievementTypeModelRequest;
use Illuminate\Support\Facades\DB;

class AchievementTypeModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return AchievementTypeModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreAchievementTypeModelRequest $request)
    {
        $data = AchievementTypeModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("achievement_types")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateAchievementTypeModelRequest $request, $id)
    {
        DB::table("achievement_types")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("achievement_types")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
