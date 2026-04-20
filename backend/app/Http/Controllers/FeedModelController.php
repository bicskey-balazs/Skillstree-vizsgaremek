<?php

namespace App\Http\Controllers;

use App\Models\FeedModel;
use App\Http\Requests\StoreFeedModelRequest;
use App\Http\Requests\UpdateFeedModelRequest;
use Illuminate\Support\Facades\DB;

class FeedModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return FeedModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreFeedModelRequest $request)
    {
        $data = FeedModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("feeds")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateFeedModelRequest $request, $id)
    {
        DB::table("feeds")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;

    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("feeds")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
