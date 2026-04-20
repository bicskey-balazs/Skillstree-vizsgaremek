<?php

namespace App\Http\Controllers;

use App\Models\DirectChatModel;
use App\Http\Requests\StoreDirectChatModelRequest;
use App\Http\Requests\UpdateDirectChatModelRequest;
use Illuminate\Support\Facades\DB;

class DirectChatModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return DirectChatModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreDirectChatModelRequest $request)
    {
        $data = DirectChatModel::create($request->validated());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("direct_chats")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateDirectChatModelRequest $request, $id)
    {
        DB::table("direct_chats")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("direct_chats")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
