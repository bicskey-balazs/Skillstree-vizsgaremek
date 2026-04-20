<?php

namespace App\Http\Controllers;

use App\Models\AchievementModel;
use App\Http\Requests\StoreAchievementModelRequest;
use App\Http\Requests\UpdateAchievementModelRequest;
use Illuminate\Support\Facades\DB;

class AchievementModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return AchievementModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreAchievementModelRequest $request)
    {
        $data = AchievementModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("achievements")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateAchievementModelRequest $request, $id)
    {
        DB::table("achievements")->where("id", "=", $id)->update($request->validated());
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
