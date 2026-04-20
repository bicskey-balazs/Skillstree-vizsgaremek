<?php

namespace App\Http\Controllers;

use App\Models\MultichoiceOptionsModel;
use App\Http\Requests\StoreMultichoiceOptionsModelRequest;
use App\Http\Requests\UpdateMultichoiceOptionsModelRequest;
use Illuminate\Support\Facades\DB;

class MultichoiceOptionsModelController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return MultichoiceOptionsModel::all();
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreMultichoiceOptionsModelRequest $request)
    {
        $data = $request->validated($request->validate());
        return $data;
    }

    /**
     * Display the specified resource.
     */
    public function show($id)
    {
        $Target = DB::table("multichoice_options")->where("id", "=", $id)->get();
        if ($Target->isEmpty()) {
            return response(["message" => "Target not found"],404);
        }
        return $Target;
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateMultichoiceOptionsModelRequest $request, $id)
    {
        DB::table("multichoice_options")->where("id", "=", $id)->update($request->validated());
        $Updated = $this->show($id);
        return $Updated;
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy($id)
    {
        $Result = DB::table("multichoice_options")->where("id", "=", $id)->delete();
        if ($Result == 0) {
            return response(["message" => "Target for Deletion not found"],404);
        }
        return response()->noContent();
    }
}
