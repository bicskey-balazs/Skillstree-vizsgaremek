<?php

namespace App\Http\Controllers;

use App\Models\PostModel;
use App\Http\Requests\StorePostModelRequest;
use App\Http\Requests\UpdatePostModelRequest;
use Illuminate\Support\Facades\DB;

class PostModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return PostModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StorePostModelRequest $request)
    {
        $data = PostModel::all($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("posts")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }


    /**
     * Update the specified resource in storage.
     */
    public function update(UpdatePostModelRequest $request, $id)
    {
        DB::table("posts")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("posts")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
