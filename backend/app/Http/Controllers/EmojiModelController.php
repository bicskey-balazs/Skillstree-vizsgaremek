<?php

namespace App\Http\Controllers;

use App\Models\EmojiModel;
use App\Http\Requests\StoreEmojiModelRequest;
use App\Http\Requests\UpdateEmojiModelRequest;
use Illuminate\Support\Facades\DB;

class EmojiModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return EmojiModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreEmojiModelRequest $request)
    {
        $data = EmojiModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("emojis")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateEmojiModelRequest $request, $id)
    {
        DB::table("emojis")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("emojis")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
